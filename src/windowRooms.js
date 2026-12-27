import * as T from 'three'
import { shopRooms } from './shopRooms.js'

// Shop windows that belong to a building rather than to a named shop on the map.
// They are placed as single panes, twelve to twenty in the masonry atlas. Panes
// next to each other on a front look into one shop. This takes them out of the
// finished wall and gives each group a room, see shopRooms.js.
const goods = [1, 2, 3, 0, 0, 7, 8, 9, 10]
const longest = 9.6

// Quads are lists of four corners [x, y, z]. Returns one group per shop.
export function groupPanes(panes) {
  const groups = []
  for (const pane of panes.slice().sort((a, b) => a.lo - b.lo || a.x - b.x || a.z - b.z)) {
    const s = pane.x * pane.nz - pane.z * pane.nx
    const depth = pane.x * pane.nx + pane.z * pane.nz
    groups.push({ ...pane, l: s - pane.w / 2, r: s + pane.w / 2, depth, panes: [pane] })
  }
  const fits = (a, b) =>
    a.nx * b.nx + a.nz * b.nz > 0.9995 &&
    Math.abs(a.depth - b.depth) < 0.35 &&
    Math.abs(a.lo - b.lo) < 0.45 &&
    Math.abs(a.hi - b.hi) < 1.3 &&
    Math.max(a.l, b.l) - Math.min(a.r, b.r) < 1.6 &&
    Math.max(a.r, b.r) - Math.min(a.l, b.l) < longest
  // Join along the wall, so that a long arcade splits into shops of similar size.
  groups.sort((a, b) => a.l - b.l)
  const done = []
  for (const g of groups) {
    const other = done.findLast((q) => fits(q, g))
    if (!other) {
      done.push(g)
      continue
    }
    other.l = Math.min(other.l, g.l)
    other.r = Math.max(other.r, g.r)
    other.lo = Math.min(other.lo, g.lo)
    other.hi = Math.max(other.hi, g.hi)
    other.panes.push(...g.panes)
  }
  return done
}

function describe(corners, kind) {
  const [a, b, c] = corners
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  let nx = u[1] * v[2] - u[2] * v[1],
    ny = u[2] * v[0] - u[0] * v[2],
    nz = u[0] * v[1] - u[1] * v[0]
  const l = Math.hypot(nx, ny, nz)
  if (l < 1e-6 || Math.abs(ny / l) > 0.04) return null
  const flat = Math.hypot(nx, nz)
  nx /= flat
  nz /= flat
  const along = corners.map((p) => p[0] * nz - p[2] * nx),
    ys = corners.map((p) => p[1])
  const lo = Math.min(...ys),
    hi = Math.max(...ys),
    w = Math.max(...along) - Math.min(...along)
  // Narrow lights and strips above a door keep their picture.
  if (w < 0.45 || hi - lo < 0.85) return null
  const middle = (Math.max(...along) + Math.min(...along)) / 2,
    depth = a[0] * nx + a[2] * nz
  return { corners, kind, nx, nz, lo, hi, w, x: middle * nz + depth * nx, z: -middle * nx + depth * nz }
}

// Removes the shop panes from a wall of quads and returns them. `step` is the
// number of vertices in a quad: four with an index, six without.
export function takePanes(wall, count, step) {
  const at = step === 4 ? [0, 1, 2, 3] : [0, 1, 2, 5],
    panes = []
  let kept = 0
  for (let n = 0; n < count; n += step) {
    const kind = Math.round(wall.ids[n])
    const pane =
      kind >= 12 && kind <= 20
        ? describe(at.map((j) => [0, 1, 2].map((k) => wall.pos[(n + j) * 3 + k])), kind)
        : null
    if (pane) {
      panes.push(pane)
      continue
    }
    if (kept !== n)
      for (const [list, size] of [[wall.pos, 3], [wall.colors, 3], [wall.tex, 2], [wall.ids, 1]])
        for (let i = 0; i < step * size; i++) list[kept * size + i] = list[n * size + i]
    kept += step
  }
  if (step === 6 && kept < count)
    for (const [list, size] of [[wall.pos, 3], [wall.colors, 3], [wall.tex, 2], [wall.ids, 1]]) list.length = kept * size
  return { panes, count: kept }
}

export function paneGeometry(panes) {
  const position = [], normal = [], room = [], index = []
  for (const g of groupPanes(panes)) {
    const middle = (g.l + g.r) / 2,
      half = Math.max((g.r - g.l) / 2 + 0.45, 1.55),
      tall = g.hi - g.lo
    // A low window starts at a sill, so the floor lies below it.
    const sill = Math.min(0.8, Math.max(0, 2.3 - tall))
    const height = Math.max(2.92, Math.min(9, tall + sill + 0.12))
    const bays = Math.max(1, Math.min(3, Math.round((2 * half) / 3)))
    const first = g.panes[0]
    const seed = Math.abs(Math.round(first.x * 7) * 31 + Math.round(first.z * 7) * 17) % 1000
    // Many fronts take a different picture for every pane. One of them decides.
    const kind = goods[g.panes[seed % g.panes.length].kind - 12]
    // A door in place three means that the building has its own.
    const code = ((1 + seed) * 16 + kind) * 16 + 12 + bays
    const plan = half + 32 * Math.round(height * 10)
    for (const { corners, nx, nz } of g.panes) {
      const k = position.length / 3
      for (const [x, y, z] of corners) {
        position.push(x, y, z)
        normal.push(nx, 0, nz)
        room.push(x * nz - z * nx - middle, y - g.lo + sill, plan, code)
      }
      index.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  geo.setAttribute('room', new T.Float32BufferAttribute(room, 4))
  geo.setIndex(index)
  geo.computeBoundingSphere()
  return geo
}

// Set up like the material of the street shops, so both use one shader.
function paneMaterial(phone) {
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  white.colorSpace = T.SRGBColorSpace
  white.needsUpdate = true
  const glass = new T.MeshStandardMaterial({
    vertexColors: true, map: white, side: T.DoubleSide, roughness: 0.76, emissiveMap: white, emissive: 0x45362c,
  })
  return shopRooms(glass, new T.Vector4(0, 0, 1, 1), phone)
}

// A street has dozens of walls with shops. Their windows are only a few hundred
// panes, so those of all walls that are shown go into one mesh and one draw.
export class ShopWindows {
  constructor(scene, phone) {
    this.scene = scene
    this.walls = new Set()
    this.shown = []
    const mesh = (this.mesh = new T.Mesh(new T.BufferGeometry(), paneMaterial(phone)))
    mesh.name = 'shop windows'
    mesh.receiveShadow = true
    mesh.visible = false
    // Rooms are costly to draw, so whatever stands in front of them goes first.
    mesh.renderOrder = 1
    scene.add(mesh)
  }
  // The windows go wherever their wall goes, and leave the memory with it.
  add(wall, panes) {
    if (!panes.length) return
    const q = { wall, geometry: paneGeometry(panes), gone: false, at: [] }
    this.walls.add(q)
    wall.geometry.addEventListener('dispose', () => (q.gone = true))
  }
  // Runs before every picture. The mesh is only made again when a wall comes or goes.
  gather() {
    const { shown, scene } = this
    let n = 0, same = true
    for (const q of this.walls) {
      let o = q.wall, there = true
      for (; o.parent; o = o.parent) there &&= o.visible
      if (o !== scene) {
        if (q.gone) this.walls.delete(q)
        continue
      }
      if (!there) continue
      const e = q.wall.matrixWorld.elements
      if (shown[n] !== q || q.at[0] !== e[12] || q.at[1] !== e[13] || q.at[2] !== e[14]) same = false
      shown[n++] = q
    }
    if (same && shown.length === n) return
    shown.length = n
    this.mesh.geometry.dispose()
    this.mesh.geometry = joined(shown)
    this.mesh.visible = n > 0
  }
}

function joined(walls) {
  const corners = walls.reduce((sum, q) => sum + q.geometry.attributes.position.count, 0)
  const position = new Float32Array(corners * 3), normal = new Float32Array(corners * 3), room = new Float32Array(corners * 4)
  const index = new Uint32Array((corners / 4) * 6), v = new T.Vector3(), turn = new T.Matrix3()
  let k = 0, i = 0
  for (const { wall, geometry, at } of walls) {
    const { attributes } = geometry
    wall.updateWorldMatrix(true, false)
    const { matrixWorld } = wall
    turn.getNormalMatrix(matrixWorld)
    at.splice(0, 3, ...matrixWorld.elements.slice(12, 15))
    room.set(attributes.room.array, k * 4)
    for (const n of geometry.index.array) index[i++] = n + k
    for (let j = 0; j < attributes.position.count; j++, k++) {
      v.fromBufferAttribute(attributes.position, j).applyMatrix4(matrixWorld).toArray(position, k * 3)
      v.fromBufferAttribute(attributes.normal, j).applyNormalMatrix(turn).toArray(normal, k * 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(position, 3))
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3))
  geo.setAttribute('room', new T.BufferAttribute(room, 4))
  geo.setIndex(new T.BufferAttribute(index, 1))
  geo.computeBoundingSphere()
  return geo
}
