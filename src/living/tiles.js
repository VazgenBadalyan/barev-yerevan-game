// Turns the places of one city tile into meshes, a little at a time, and lets
// go of them again when the tile is left behind.
import * as T from 'three'
import { phone, scene } from '../engine.js'
import { handOver } from '../smallNumbers.js'
import { size, streets } from '../streets.js'
import { materials, paintSigns, signMaterial } from './materials.js'
import { fillIndex, layoutTexts, Pen, stateAt } from './pen.js'
import { newKit, run } from './plan.js'
import { bring, take } from '../breaking.js'
import { carWall } from '../carWalls.js'
import { ruleOf } from '../madeThings.js'

const sheets = ['stone', 'glass', 'sign', 'leaf']
export class LivingTile {
  constructor(key, pieces) {
    this.j = ((key % 2000) + 2000) % 2000
    if (this.j > 1000) this.j -= 2000
    this.i = Math.round((key - this.j) / 2000)
    this.name = 'living ' + key
    this.props = []
    this.waiting = [...pieces]
    this.pen = new Pen()
    this.parts = []
    this.meshes = []
    this.ready = false
  }
  // How far the tile is from the player, along the ground.
  away(p) {
    const gap = (v, i) => Math.max(0, i * size - v, v - (i + 1) * size)
    return Math.hypot(gap(p.x, this.i), gap(p.z, this.j))
  }
  // One place, or the meshes at the end.
  step() {
    const piece = this.waiting.shift()
    if (!piece) return this.finish()
    const { pen } = this
    const first = sheets.map((s) => [pen[s].count, pen[s].levels.length])
    try {
      const kit = newKit(streets, pen)
      run(piece.module, piece.place, kit)
      this.props.push(...kit.props)
    } catch (e) {
      // The walls are already missing from the houses. Put up plain ones.
      if (!piece.module) (this.missing ??= []).push(piece)
      else console.error('Living street "' + piece.name + '", place ' + (piece.place?.name ?? '') + ' is drawn plain:', e)
      for (const [n, s] of sheets.entries()) {
        pen[s].count = first[n][0]
        pen[s].levels.length = first[n][1]
      }
      const kit = newKit(streets, pen)
      for (const [id, k] of piece.walls) kit.wall(id, k).stone()
      if (!piece.module) for (const {x,z,w,d,high,angle} of piece.fallback)
        kit.ground(x, z, (angle || 0) * 180 / Math.PI).box({w:2*w, d:2*d, h:high, z:-d})
      kit.finish()
    }
    const part = { state: undefined, lo: [Infinity, Infinity], hi: [-Infinity, -Infinity] }
    for (const [n, s] of sheets.entries()) {
      const sheet = pen[s]
      part[s] = { first: first[n][0], levels: Uint8Array.from(sheet.levels.slice(first[n][1])) }
      for (let v = first[n][0]; v < sheet.count; v++)
        for (const k of [0, 1]) {
          const q = sheet.pos[v * 3 + k * 2]
          part.lo[k] = Math.min(part.lo[k], q)
          part.hi[k] = Math.max(part.hi[k], q)
        }
    }
    this.parts.push(part)
  }
  finish() {
    this.ready = true
    const { pen } = this,
      shared = materials()
    this.group = new T.Group()
    this.group.name = 'Living streets'
    for (const s of sheets) {
      const sheet = pen[s],
        n = sheet.count
      if (!n) continue
      let material = shared[s]
      if (s === 'sign') {
        this.map = this.signs(sheet, n)
        material = this.signMaterial = signMaterial(this.map)
      }
      const g = new T.BufferGeometry()
      const put = (name, data, width, whole) => g.setAttribute(name, new T.BufferAttribute(data.slice(0, n * width), width, whole))
      put('position', sheet.pos, 3)
      put('normal', sheet.normal, 4, true)
      put('uv', sheet.uv, 2)
      put(s === 'glass' ? 'room' : 'kind', sheet.kind, sheet.extra)
      if (s === 'stone' || s === 'leaf') put('color', sheet.color, 4, true)
      const index = new T.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)((n / 4) * 6), 1)
      index.setUsage(T.DynamicDrawUsage)
      g.setIndex(index)
      g.computeBoundingSphere()
      // What a car can knock over moves later, so its corners have to stay.
      const moves = this.props.some(({ from, to }) => to[s] > from[s])
      if (phone) handOver(g, index, ...(moves ? [g.attributes.position, g.attributes.normal] : []))
      const mesh = new T.Mesh(g, material)
      mesh.name = 'Living ' + s
      mesh.castShadow = s !== 'sign'
      mesh.receiveShadow = s !== 'glass'
      if (s === 'leaf') mesh.customDepthMaterial = shared.leafShade
      mesh.matrixAutoUpdate = false
      const drawn = { mesh, sheet: s, count: 0, shadow: 0 }
      // Bars, handles and twigs throw no shadow of their own.
      mesh.onBeforeShadow = () => g.setDrawRange(0, drawn.shadow)
      mesh.onAfterShadow = () => g.setDrawRange(0, drawn.count)
      this.group.add(mesh)
      this.meshes.push(drawn)
    }
    this.pen = null
    scene.add(this.group)
    this.things()
  }
  // Benches, tables and the like can be knocked over by a car.
  things() {
    const list = this.props.flatMap(({ kind, wall: { x, z, w, d, high, top, angle }, from, to }) => {
      const parts = this.meshes.map(({ mesh, sheet }) => ({ skin: mesh.geometry, from: from[sheet], count: to[sheet] - from[sheet] })).filter((p) => p.count)
      const rule = ruleOf(kind, w, high, d)
      return rule && parts.length ? [{ kind, rule, x, y: top - high, z, angle: -angle, parts }] : []
    })
    this.props = null
    bring(this.name, list)
    for (const q of list) {
      const { size: [w, , d] } = q.rule
      streets.claim(q, w + 0.1, d + 0.1)
      carWall.claim(q, w + 0.3, d + 0.3)
    }
  }
  signs(sheet, n) {
    const { texts } = this.pen
    const { width, height } = layoutTexts(texts)
    for (let v = 0; v < n; v++) {
      const code = sheet.kind[v],
        i = Math.floor(code),
        { px, py, pw, ph } = texts[i]
      // Half a dot in from the edge, so that no neighbour shines through.
      sheet.uv[v * 2] = (px + 0.5 + sheet.uv[v * 2] * (pw - 1)) / width
      sheet.uv[v * 2 + 1] = 1 - (py + 0.5 + (1 - sheet.uv[v * 2 + 1]) * (ph - 1)) / height
      sheet.kind[v] = code - i > 0.25 ? 1 : 0
    }
    return paintSigns(texts, width, height)
  }
  // Fine parts near the player, plain ones further away.
  look(p, scale) {
    let changed = false
    for (const part of this.parts) {
      const x = Math.max(0, part.lo[0] - p.x, p.x - part.hi[0]),
        z = Math.max(0, part.lo[1] - p.z, p.z - part.hi[1])
      const state = stateAt(Math.hypot(x, z), part.state, scale)
      if (state === part.state) continue
      part.state = state
      changed = true
    }
    if (!changed) return
    for (const drawn of this.meshes) {
      const { mesh, sheet } = drawn,
        { index } = mesh.geometry
      const { count, shadow } = fillIndex(
        index.array,
        this.parts.map((part) => ({ ...part[sheet], state: part.state })),
      )
      drawn.count = count
      drawn.shadow = shadow
      index.clearUpdateRanges()
      index.addUpdateRange(0, count)
      index.needsUpdate = true
      mesh.geometry.setDrawRange(0, count)
      mesh.visible = count > 0
    }
  }
  dispose() {
    if (!this.group) return
    take(this.name)
    scene.remove(this.group)
    for (const { mesh } of this.meshes) mesh.geometry.dispose()
    this.signMaterial?.dispose()
    if (this.map) {
      this.map.dispose()
      this.map.image.width = this.map.image.height = 1
    }
  }
}

// Has the graphics card prepare the materials while the game still loads.
export function sample() {
  const group = new T.Group(),
    shared = materials()
  const map = new T.DataTexture(new Uint8Array(4).fill(255), 1, 1)
  for (const s of sheets) {
    const g = new T.BufferGeometry()
    for (const [name, width] of [['position', 3], ['normal', 4], ['uv', 2], ['kind', 1], ['room', 4], ['color', 4]]) g.setAttribute(name, new T.BufferAttribute(new Float32Array(width * 3), width))
    const mesh = new T.Mesh(g, s === 'sign' ? signMaterial(map) : shared[s])
    mesh.receiveShadow = s !== 'glass'
    group.add(mesh)
  }
  return group
}
