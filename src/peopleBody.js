import * as T from 'three'
import { winter } from './season.js'
import { coat as tailored, hemOf, keepsAll, quilted } from './peopleCoats.js'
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
  const { position: p, uv, _zone: zone } = at, count = p.count
  // Dozens of figures are thinned while the city opens. So everything here is a plain
  // number in one long list, and not an object that somebody has to clear away.
  const to = new Int32Array(count).fill(-1), next = new Int32Array(count).fill(-1), cells = new Map()
  const first = [], last = [], sizes = []
  for (let n = 0; n < index.length; n++) {
    const i = index[n]
    if (to[i] >= 0) continue
    to[i] = i
    const x = p.getX(i), y = p.getY(i), q = y > 0.63 ? size * 0.7 : y < -0.82 || Math.abs(x) > 0.24 ? size * 0.8 : size
    const key = triple(Math.round(x / q) + 4096, Math.round(y / q) + 4096, Math.round(p.getZ(i) / q) + 4096)
    const c = cells.get(key)
    if (c === undefined) {
      cells.set(key, first.length)
      first.push(i)
      last.push(i)
      sizes.push(1)
    } else {
      next[last[c]] = i
      last[c] = i
      sizes[c]++
    }
  }
  const own = [], spots = [], islands = [], slot = [], leader = [], nearest = []
  for (let c = 0; c < first.length; c++) {
    const n = sizes[c]
    if (n < 2) continue
    // All meet at one spot of the cell, best on a seam: else the seams gape.
    let mx = 0, my = 0, mz = 0
    for (let i = first[c], k = 0; i >= 0; i = next[i], k++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      own[k] = i
      spots[k] = triple(Math.round(x * 5000) + 65536, Math.round(y * 5000) + 65536, Math.round(z * 5000) + 65536)
      islands[k] = triple(Math.round(zone.getX(i) * 64) + 65536, Math.round(uv.getX(i) * 9) + 65536, Math.round(uv.getY(i) * 9) + 65536)
      mx += x
      my += y
      mz += z
    }
    mx /= n
    my /= n
    mz /= n
    let best = own[0], least = Infinity
    for (let k = 0; k < n; k++) {
      const i = own[k]
      let shared = false
      for (let j = 0; j < n && !shared; j++) shared = j !== k && spots[j] === spots[k]
      const far = Math.hypot(p.getX(i) - mx, p.getY(i) - my, p.getZ(i) - mz) - (shared ? size : 0)
      if (far < least) { least = far; best = i }
    }
    const x = p.getX(best), y = p.getY(best), z = p.getZ(best)
    // Everyone on the same texture island aims for the same point. Find
    // its closest corner once, keeping the first corner in a tie.
    for (let k = 0; k < n; k++) {
      let j = 0
      while (j < k && islands[j] !== islands[k]) j++
      slot[k] = j
      const i = own[k], d = Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z)
      if (j === k || d < nearest[j]) { nearest[j] = d; leader[j] = i }
    }
    for (let k = 0; k < n; k++) to[own[k]] = leader[slot[k]]
  }
  // Reuse the cell links as heads of short lists of faces at the lowest
  // corner. The first appearance determines the original winding.
  const out = new Uint32Array(index.length), heads = next.fill(-1), links = new Int32Array(index.length / 3)
  let length = 0
  face: for (let i = 0; i < index.length; i += 3) {
    const a = to[index[i]], b = to[index[i + 1]], c = to[index[i + 2]]
    if (a === b || b === c || a === c) continue
    const low = Math.min(a, b, c), high = Math.max(a, b, c), sum = a + b + c
    for (let j = heads[low]; j >= 0; j = links[j / 3]) {
      if (out[j] + out[j + 1] + out[j + 2] === sum && Math.max(out[j], out[j + 1], out[j + 2]) === high) continue face
    }
    links[length / 3] = heads[low]
    heads[low] = length
    out[length++] = a
    out[length++] = b
    out[length++] = c
  }
  return out.slice(0, length)
}
// Three whole numbers below 131072 as one, which a computer still counts exactly.
const triple = (a, b, c) => (a * 131072 + b) * 131072 + c
// Loose hair lets the light through between its strands, and that makes a surface slow to
// draw. So the hair comes last at every distance, and only the hair is drawn that way.
const HAIR = 4
export function hairLast(zone, list) {
  const firm = new Uint32Array(list.length), hair = []
  let n = 0
  for (let i = 0; i < list.length; i += 3) {
    const a = list[i], b = list[i + 1], c = list[i + 2],
      x = zone.getX(a), y = zone.getX(b), z = zone.getX(c)
    if (Math.max(x, y, z) > HAIR - 0.5 && Math.min(x, y, z) < HAIR + 0.5) hair.push(a, b, c)
    else {
      firm[n++] = a
      firm[n++] = b
      firm[n++] = c
    }
  }
  return [firm.subarray(0, n), hair]
}
// near, middle and far, one after the other in a single index
function levels(g, index, padded = false) {
  const { _zone: zone } = g.attributes
  let calm = new Uint32Array(index.length), kept = 0
  // The outer strands of the hair are only seen from close by.
  for (let i = 0; i < index.length; i += 3) {
    if (zone.getX(index[i]) === 4 && !(zone.getY(index[i]) < 100)) continue
    calm[kept++] = index[i]
    calm[kept++] = index[i + 1]
    calm[kept++] = index[i + 2]
  }
  calm = calm.slice(0, kept)
  // Aram is modelled finer than the others, but not from afar.
  const fine = calm.length > 45000
  // Quilted coats always need the fourth enlargement. Skip four discarded
  // meshes when a new pedestrian first enters the driver's view.
  let size = fine ? 0.061 : 0.04
  if (padded) for (let i = 0; i < 4; i++) size *= 1.1
  let far = thin(g.attributes, calm, size)
  for (let i = 0; !padded && i < 4 && far.length > 12000; i++) far = thin(g.attributes, calm, size *= 1.1)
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
  const zone = source.attributes._zone, all = source.index.array, out = new Uint32Array(all.length), hair = wear.includes(second) ? second : 10
  let n = 0
  for (let i = 0; i < all.length; i += 3) {
    const a = zone.getW(all[i])
    if (a && a !== hair && !(a < 10 && wear.includes(a))) continue
    out[n++] = all[i]
    out[n++] = all[i + 1]
    out[n++] = all[i + 2]
  }
  return out.slice(0, n)
}
// Clothes hidden by the coat can differ between two summer outfits. Share
// only within an original mesh and discard the table with its last user.
const outfits = new WeakMap()
let wardrobes = new WeakMap()
function fill(g, source, wear) {
  let wardrobe = wardrobes.get(source)
  if (!wardrobe) wardrobes.set(source, wardrobe = new Map())
  outfits.set(g, wardrobe)
  for (const [key] of plan) g.setAttribute(key, source.attributes[key])
  return levels(g, chosen(source, wear))
}
const summer = new Map(), cold = new WeakMap()
// A phone on Mount Aragats empties the shapes of the city, see cityGone.js. Whoever is
// made after that starts from the files again and not from one of those.
export const forgetBodies = () => {
  summer.clear()
  wardrobes = new WeakMap()
}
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
  const v = base.attributes
  const [start, length] = base.userData.levels[0]
  const wardrobe = outfits.get(base)
  const indices = base.index.array
  const hem = hemOf(n) + 0.03, all = keepsAll(n)
  const stays = (i) => {
    if (all) return true
    const y = v.position.getY(i), kind = v._zone.getX(i)
    if (kind === 1 || kind === 8 || (kind === 7 && (y < 0.6 || n === 9))) return false
    if (kind === 0 && y > 0.2 && y < 0.6) return false
    if (kind === 9 || kind === 2) return y < hem
    return kind !== 4 || y > 0.55
  }
  // chosen() selects whole clothing zones by the first corner. A zone
  // either contributes exactly the same surviving faces or none at all.
  const visible = i => stays(indices[i]) || stays(indices[i + 1]) || stays(indices[i + 2])
  let key
  if (wardrobe) {
    let mask = 0
    for (let i = start; i < start + length; i += 3) {
      const bit = 1 << v._zone.getW(indices[i])
      if (!(mask & bit) && visible(i)) mask |= bit
    }
    key = n + '|' + mask
    const same = wardrobe.get(key)
    if (same) {
      cold.set(base, same)
      return same
    }
  }
  const g = new T.BufferGeometry()
  const coat = tailored(n, v, figure(n)), extra = coat.attributes.position.count
  const kept = new Uint32Array(length + coat.index.count)
  const map = new Int32Array(v.position.count).fill(-1)
  const from = new Uint32Array(v.position.count)
  let vertices = 0, used = 0
  for (let i = start; i < start + length; i += 3) {
    if (!visible(i)) continue
    for (let k = i; k < i + 3; k++) {
      const c = indices[k]
      if (map[c] < 0) {
        map[c] = vertices
        from[vertices++] = c
      }
      kept[used++] = map[c]
    }
  }
  for (const [key, size] of plan) {
    const a = new Float32Array((vertices + extra) * size), own = v[key], add = coat.attributes[key]
    for (let k = 0; k < vertices; k++)
      for (let c = 0; c < size; c++) a[k * size + c] = own.getComponent(from[k], c)
    if (add) a.set(add.array, vertices * size)
    g.setAttribute(key, new T.BufferAttribute(a, size))
  }
  // The neck is slimmer inside the collar than in the open air.
  const p = g.attributes.position
  for (let k = 0; k < vertices && !all; k++) {
    const x = p.getX(k), y = p.getY(k), z = p.getZ(k)
    if (v._zone.getX(from[k]) < 5 && y > 0.45 && y < 0.62) { const t = 0.7 + 0.3 * T.MathUtils.smoothstep(y, 0.55, 0.615); p.setXYZ(k, x * t, y, z * t) }
  }
  for (const i of coat.index.array) kept[used++] = i + vertices
  g.userData = { n }
  levels(g, kept.subarray(0, used), quilted(n))
  wardrobe?.set(key, g)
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
