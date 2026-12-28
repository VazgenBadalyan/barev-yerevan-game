import * as T from 'three'
import { winter } from './season.js'
import { coat as tailored, hemOf, keepsAll } from './peopleCoats.js'
import data from './peopleData.json' with { type: 'json' }

// The figure of one person: which things are worn (the last number of _zone),
// the winter coat, and less detail the farther away somebody is.
export const names = ['local-23', 'local-40', 'local-30', 'local-12', 'local-15', 'local-43', 'local-41', 'local-20', 'local-21', 'local-34']
export const figure = (n) => data[n === 'hero' ? 'aram' : names[n]]
const near = 11, middle = 32
const plan = [['position', 3], ['normal', 3], ['uv', 2], ['skinIndex', 4], ['skinWeight', 4], ['_zone', 4], ['_face', 4]]

// Join the corners that share a cell. Cells are smaller in the face, and never
// join different cloth or distant parts of the picture.
export function thin(at, index, size = 0.04) {
  const { position: p, uv, _zone: zone } = at, cells = new Map(), to = new Map()
  for (const i of index) {
    if (to.has(i)) continue
    to.set(i, i)
    const y = p.getY(i), q = y > 0.63 ? size * 0.7 : y < -0.82 || Math.abs(p.getX(i)) > 0.24 ? size * 0.8 : size
    const key = Math.round(p.getX(i) / q) + ',' + Math.round(y / q) + ',' + Math.round(p.getZ(i) / q)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push(i)
  }
  const island = (i) => zone.getX(i) + '|' + Math.round(uv.getX(i) * 9) + ',' + Math.round(uv.getY(i) * 9)
  const seam = (i) => Math.round(p.getX(i) * 5000) + ',' + Math.round(p.getY(i) * 5000) + ',' + Math.round(p.getZ(i) * 5000)
  const gap = (i, x, y, z) => Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z)
  for (const own of cells.values()) {
    if (own.length < 2) continue
    // All meet at one spot of the cell, best on a seam: else the seams gape.
    const shared = new Map()
    let x = 0, y = 0, z = 0
    for (const i of own) {
      x += p.getX(i)
      y += p.getY(i)
      z += p.getZ(i)
      const key = seam(i)
      shared.set(key, (shared.get(key) ?? 0) + 1)
    }
    x /= own.length
    y /= own.length
    z /= own.length
    let best = own[0], least = Infinity
    for (const i of own) {
      const far = gap(i, x, y, z) - (shared.get(seam(i)) > 1 ? size : 0)
      if (far < least) { least = far; best = i }
    }
    const lead = new Map()
    for (const i of own) {
      const k = island(i), d = gap(i, p.getX(best), p.getY(best), p.getZ(best))
      if (!lead.has(k) || d < lead.get(k)[1]) lead.set(k, [i, d])
    }
    for (const i of own) to.set(i, lead.get(island(i))[0])
  }
  const out = [], seen = new Set()
  for (let i = 0; i < index.length; i += 3) {
    const a = to.get(index[i]), b = to.get(index[i + 1]), c = to.get(index[i + 2])
    if (a === b || b === c || a === c) continue
    const lo = Math.min(a, b, c), hi = Math.max(a, b, c)
    const key = lo + ',' + (a + b + c - lo - hi) + ',' + hi
    if (seen.has(key)) continue
    seen.add(key)
    out.push(a, b, c)
  }
  return out
}
// Loose hair lets the light through between its strands, and that makes a surface slow to
// draw. So the hair comes last at every distance, and only the hair is drawn that way.
const HAIR = 4
export function hairLast(zone, list) {
  const firm = [], hair = []
  for (let i = 0; i < list.length; i += 3) {
    const a = list[i], b = list[i + 1], c = list[i + 2]
    const u = zone.getX(a), v = zone.getX(b), w = zone.getX(c)
    const part = Math.max(u, v, w) > HAIR - 0.5 && Math.min(u, v, w) < HAIR + 0.5 ? hair : firm
    part.push(a, b, c)
  }
  return [firm, hair]
}
// near, middle and far, one after the other in a single index
function levels(g, index) {
  const { _zone: zone } = g.attributes
  let calm = []
  // The outer strands of the hair are only seen from close by.
  for (let i = 0; i < index.length; i += 3) if (zone.getX(index[i]) !== 4 || zone.getY(index[i]) < 100) calm.push(index[i], index[i + 1], index[i + 2])
  // Aram is modelled finer than the others, but not from afar.
  const fine = calm.length > 45000
  let size = fine ? 0.061 : 0.04, far = thin(g.attributes, calm, size)
  // Pleats, open hair and quilted coats are finer than a cell: wider cells for them.
  for (let i = 0; i < 4 && far.length > 12000; i++) far = thin(g.attributes, calm, size *= 1.1)
  if (fine) calm = thin(g.attributes, calm, 0.026)
  const all = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(index.length + calm.length + far.length)
  const steps = []
  let at = 0
  for (const list of [index, calm, far]) {
    const [firm, hair] = hairLast(zone, list)
    all.set(firm, at); all.set(hair, at + firm.length)
    // Where it begins, how long it is, and how much of that is not hair.
    steps.push([at, list.length, firm.length])
    at += list.length
  }
  g.setIndex(new T.BufferAttribute(all, 1))
  g.userData.levels = steps
  g.userData.of = g.index
  g.setDrawRange(0, index.length)
  return g
}
const isHere = (g) => g.attributes.position.count > 0
// Every file holds two people: 10 and 11 are their heads of hair (a headscarf counts as hair).
export const second = 11
function chosen(source, wear) {
  const zone = source.attributes._zone, all = source.index.array, out = [], hair = wear.includes(second) ? second : 10
  for (let i = 0; i < all.length; i += 3) { const a = zone.getW(all[i]); if (!a || a === hair || (a < 10 && wear.includes(a))) out.push(all[i], all[i + 1], all[i + 2]) }
  return out
}
function fill(g, source, wear) {
  for (const [key] of plan) g.setAttribute(key, source.attributes[key])
  return levels(g, chosen(source, wear))
}
const summer = new Map(), cold = new WeakMap()
// A phone on Mount Aragats empties the shapes of the city, see cityGone.js. Whoever is
// made after that starts from the files again and not from one of those.
export const forgetBodies = () => summer.clear()
// arrive(callback) is asked when the figure is still on its way.
export function summerBody(n, source, wear = [], arrive) {
  const key = n + '|' + wear.join()
  if (summer.has(key)) return summer.get(key)
  const g = new T.BufferGeometry()
  g.userData = { n }
  summer.set(key, g)
  if (isHere(source)) return fill(g, source, wear)
  for (const [name, size] of plan) g.setAttribute(name, new T.BufferAttribute(new Float32Array(0), size))
  g.setIndex(new T.BufferAttribute(new Uint16Array(0), 1))
  arrive?.((real) => { fill(g, real, wear); cold.delete(g); g.dispose() })
  return g
}

// Head, hands and legs of the summer figure and the coat, scarf and sleeves of
// peopleCoats.js in one piece.
export function winterBody(base, n) {
  if (!isHere(base)) return base
  if (cold.has(base)) return cold.get(base)
  const g = new T.BufferGeometry(), v = base.attributes
  const coat = tailored(n, v, figure(n)), extra = coat.attributes.position.count
  const [start, length] = base.userData.levels[0], kept = [], map = new Map()
  const hem = hemOf(n) + 0.03, all = keepsAll(n)
  const stays = (i) => {
    if (all) return true
    const y = v.position.getY(i), kind = v._zone.getX(i)
    if (kind === 1 || kind === 8 || (kind === 7 && (y < 0.6 || n === 9))) return false
    if (kind === 0 && y > 0.2 && y < 0.6) return false
    if (kind === 9 || kind === 2) return y < hem
    return kind !== 4 || y > 0.55
  }
  for (let i = start; i < start + length; i += 3) {
    const t = [0, 1, 2].map((c) => base.index.array[i + c])
    if (!t.some(stays)) continue
    for (const c of t) { if (!map.has(c)) map.set(c, map.size); kept.push(map.get(c)) }
  }
  const from = [...map.keys()]
  for (const [key, size] of plan) {
    const a = new Float32Array((from.length + extra) * size), own = v[key], add = coat.attributes[key]
    from.forEach((i, k) => { for (let c = 0; c < size; c++) a[k * size + c] = own.getComponent(i, c) })
    if (add) for (let i = 0; i < extra * size; i++) a[from.length * size + i] = add.array[i]
    g.setAttribute(key, new T.BufferAttribute(a, size))
  }
  // The neck is slimmer inside the collar than in the open air.
  const p = g.attributes.position
  for (let k = 0; k < from.length && !all; k++) {
    const x = p.getX(k), y = p.getY(k), z = p.getZ(k)
    if (v._zone.getX(from[k]) < 5 && y > 0.45 && y < 0.62) { const t = 0.7 + 0.3 * T.MathUtils.smoothstep(y, 0.55, 0.615); p.setXYZ(k, x * t, y, z * t) }
  }
  for (const i of coat.index.array) kept.push(i + from.length)
  g.userData = { n }
  levels(g, kept)
  cold.set(base, g)
  return g
}

const eye = new T.Vector3(), own = new T.Vector3()
// Somebody (photographer.js) took a copy and left out triangles. What remains
// of the near ones comes first and in the old order.
function refit(g, source) {
  const now = g.index.array, was = source.index.array, [start, length] = source.userData.levels[0]
  let k = 0
  for (let i = start; i < start + length && k < now.length; i += 3) if (now[k] === was[i] && now[k + 1] === was[i + 1] && now[k + 2] === was[i + 2]) k += 3
  g.userData = { ...g.userData }
  levels(g, Array.from(now.slice(0, k)))
}
function level(body, camera, less) {
  const g = body.geometry
  if (!g.userData.levels) return
  if (g.userData.of !== g.index) refit(g, body.first)
  const steps = g.userData.levels
  const d = eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(own.setFromMatrixPosition(body.matrixWorld)) * (camera.fov ? camera.fov / 60 : 1)
  const k = Math.min(2, (d < near ? 0 : d < middle ? 1 : 2) + less)
  g.setDrawRange(steps[k][0], steps[k][1])
  return steps[k]
}
// The geometry is shared, so the detail is chosen right before each drawing.
export class PersonBody extends T.SkinnedMesh {
  constructor(...all) { super(...all); this.first = this.geometry }
  onBeforeRender(renderer, scene, camera, geometry, material = this.material) {
    const step = (this.step = level(this, camera, 0))
    if (step && material.userData.strands) this.geometry.setDrawRange(step[0], step[2])
  }
  // The hair follows right away, with its own surface.
  onAfterRender(renderer, scene, camera, geometry, material = this.material) {
    const { step } = this, { strands } = material.userData
    if (!step || !strands) return
    const [start, count, firm] = step
    if (count > firm) {
      this.geometry.setDrawRange(start + firm, count - firm)
      renderer.renderBufferDirect(camera, scene, this.geometry, strands, this, null)
    }
    this.geometry.setDrawRange(start, count)
  }
  onBeforeShadow(renderer, object, camera) { level(this, camera, 1) }
  updateMatrixWorld(force) {
    if (this.outside && this.season !== winter.value) {
      this.season = winter.value
      this.base ??= this.geometry
      const g = this.season ? winterBody(this.base, this.style) : this.base
      // A figure that is still on its way has no coat yet.
      if (this.season && g === this.base) this.season = undefined
      this.geometry = g
    }
    super.updateMatrixWorld(force)
  }
}
// The legs alone, for somebody whose upper part is modelled elsewhere.
export function legsOnly(n, source, arrive) {
  const g = new T.BufferGeometry()
  const run = (real) => {
    const { position: p, _zone: zone } = real.attributes, out = [], all = real.index.array
    for (let i = 0; i < all.length; i += 3) { const z = zone.getX(all[i]); if (!zone.getW(all[i]) && (z === 2 || z === 3) && Math.max(p.getY(all[i]), p.getY(all[i + 1]), p.getY(all[i + 2])) < 0.036) out.push(all[i], all[i + 1], all[i + 2]) }
    for (const [key] of plan) g.setAttribute(key, real.attributes[key])
    levels(g, out)
  }
  g.userData = { n }
  if (isHere(source)) run(source)
  else {
    for (const [name, size] of plan) g.setAttribute(name, new T.BufferAttribute(new Float32Array(0), size))
    g.setIndex(new T.BufferAttribute(new Uint16Array(0), 1))
    arrive?.((real) => { run(real); g.dispose() })
  }
  return g
}
