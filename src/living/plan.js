// Which stretch draws what. No browser code, so tests can load every stretch.
// The city asks three things: is this wall taken, is this shop front taken, and
// what stands on this tile. Without stretches every answer is the old one.
import { arcadeBlock } from '../sites.js'
import { civicIds } from '../civicPlan.js'
import { elevation } from '../elevation.js'
import { westWing } from '../kentronWorksPlan.js'
import { libraryId } from '../metroCourt.js'
import { northBuildings } from '../northPlan.js'
import { lanterns } from '../oldStreet.js'
import { observatoryID } from '../observatory.js'
import { plotId } from '../plotVisit.js'
import { abovyanHeights, facades } from '../republicPlan.js'
import { east, insidePolygon, size, south } from '../streets.js'
import { metronomeId } from '../upperPlan.js'
import { Kit, Wall } from './kit.js'
import { Pen } from './pen.js'

// These are built once for the whole game in files of their own, not with the
// city tiles. A stretch cannot switch them off.
const landmarks = new Set([westWing, libraryId, metronomeId, observatoryID, 446861635, 1267677, 15806889, 32804175])
export function fixed(b) {
  if (landmarks.has(b.id) || civicIds.has(b.id)) return 'a landmark with a model of its own'
  if (facades.has(b.id) || abovyanHeights.has(b.id)) return 'part of Republic Square and lower Abovyan (republicBuildings.js, abovyan.js)'
  if (northBuildings.has(b.id)) return 'part of Northern Avenue (northBuildings.js)'
  if (b.custom || b.curb || b.yardUse?.pavilion) return 'an open structure without ordinary walls'
}
export const nameOf = (b) => plotId(b, east, south)
const tileOf = (x, z) => Math.floor(x / size) * 2000 + Math.floor(z / size)

// The houses by number: going through all 40,000 of them for every wall took
// about a second of the time in which the city opens.
const numbered = new WeakMap()
function housesOf(net, id) {
  // The network object survives a jump, but the old blocks must not.
  let all = numbered.get(net.blocks)
  if (all?.size !== net.blocks.length) {
    all = { size: net.blocks.length, by: new Map() }
    for (const b of net.blocks) {
      const list = all.by.get(String(b.id))
      list ? list.push(b) : all.by.set(String(b.id), [b])
    }
    numbered.set(net.blocks, all)
  }
  return all.by.get(id) ?? []
}
export function findBlock(net, id) {
  const exact = typeof id === 'string'
  const found = housesOf(net, exact ? id.split(',')[0] : String(id)).filter((b) => (exact ? nameOf(b) === id : b.id === id))
  if (!found.length) throw new Error('No building ' + id + ' on the map')
  if (found.length > 1) throw new Error('Several buildings are called ' + id + '. Use one of ' + found.map((b) => "'" + nameOf(b) + "'").join(', '))
  return found[0]
}
// The two ends of a wall, left to right as seen from outside.
export function wallEnds(b, k) {
  const a = b.pts[k],
    d = b.pts[(k + 1) % b.pts.length]
  if (!a || !Number.isInteger(k)) throw new Error('Building ' + nameOf(b) + ' has no wall ' + k + '. It has ' + b.pts.length)
  const l = Math.hypot(d.x - a.x, d.z - a.z) || 1,
    x = (a.x + d.x) / 2 - ((d.z - a.z) / l) * 0.05,
    z = (a.z + d.z) / 2 + ((d.x - a.x) / l) * 0.05
  return insidePolygon(b.pts, x, z) ? { left: d, right: a, turned: true } : { left: a, right: d, turned: false }
}
export function buildWall(kit, id, k) {
  const b = findBlock(kit.net, id)
  const { left, right, turned } = wallEnds(b, k)
  if (b.passageWalls?.has(k)) throw new Error('Wall ' + k + ' of ' + nameOf(b) + ' is the inside of a drive. Leave it as it is')
  const base = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
  const l = Math.hypot(right.x - left.x, right.z - left.z),
    dx = (right.x - left.x) / l,
    dz = (right.z - left.z) / l
  // Cornices may run round a free corner, not into the house next door.
  const free = (p, s) => (kit.net.solid(p.x + dx * s * 0.5 + dz * 0.4, p.z + dz * s * 0.5 - dx * 0.4) ? 0 : 0.8)
  const holes = (b.footway?.openings.get(k) ?? []).map(([s, e]) => ({
    l: turned ? l - e : s,
    r: turned ? l - s : e,
    lo: -2,
    hi: b.footway.ceiling - base,
    depth: 0,
    arch: 0,
    passage: true,
  }))
  const height = b.upperWing?.base ?? (b.watch ? 10.6 : b.h)
  const w = new Wall(kit, left, right, { base, height, ends: [free(left, -1), free(right, 1)], holes })
  w.passages = holes.map(({ l, r, hi }) => ({ from: l, to: r, top: hi }))
  w.building = b
  w.number = k
  return w
}
export const newKit = (net, pen) => new Kit({ net, elevation, pen, find: buildWall })
// Runs one place. Used for the first dry look, for drawing and in the tests.
export function run(module, place, kit) {
  if (!place.wall === !place.spot) throw new Error('A place needs either "wall" or "spot"')
  const at = place.wall ? kit.wall(...place.wall) : kit.ground(place.spot[0], place.spot[1], place.look ?? 0)
  module.build(at, place, kit)
  kit.finish()
  return at
}

// Looks a stretch over without drawing. Throws when anything is wrong, so a
// broken stretch is left out as a whole and the old street stays.
export function survey(name, module, net) {
  if (typeof module?.build !== 'function' || !Array.isArray(module.places)) throw new Error('needs "export const places = [...]" and "export function build(at, place, kit)"')
  const walls = new Map(),
    built = new Set(),
    pieces = []
  for (const [id, ...list] of module.takes ?? []) {
    const b = findBlock(net, id),
      why = fixed(b)
    if (why) throw new Error('cannot take ' + nameOf(b) + ', it is ' + why)
    for (const k of list.length ? list : b.pts.keys()) {
      const { left, right } = wallEnds(b, k)
      if (b.id === arcadeBlock || b.passageWalls?.has(k)) throw new Error('cannot take wall ' + k + ' of ' + nameOf(b) + ', people walk through it')
      walls.set(nameOf(b) + '/' + k, { b, k, left, right })
    }
  }
  const covers = (module.covers ?? []).map(([id, k, from, to]) => {
    const b = findBlock(net, id),
      { left, right } = wallEnds(b, k),
      name = nameOf(b) + '/' + k
    if (!(from >= 0 && to > from && to <= Math.hypot(right.x - left.x, right.z - left.z))) throw new Error('"covers" needs [building, wall, from, to] in metres along wall ' + name)
    if (walls.has(name)) throw new Error('"covers" is for walls that keep their old look, and ' + name + ' is taken')
    return [name, [from, to]]
  })
  const things = { solids: [], trees: [], lanterns: [], cars: [], doors: [] }
  for (const [i, place] of module.places.entries()) {
    const kit = newKit(net, new Pen(true))
    const original = kit.find,
      opened = []
    kit.find = (kit, id, k) => {
      const w = original(kit, id, k)
      built.add(nameOf(w.building) + '/' + k)
      opened.push([nameOf(w.building), k])
      return w
    }
    let at
    try {
      at = run(module, place, kit)
    } catch (e) {
      throw new Error('place ' + i + (place.name ? ' (' + place.name + ')' : '') + ': ' + e.message, { cause: e })
    }
    const p = place.wall ? at.at(at.length / 2, 0) : at.at(0)
    pieces.push({ name, module, place, key: tileOf(p.x, p.z), walls: opened })
    for (const kind in things) things[kind].push(...kit[kind])
  }
  for (const key of walls.keys()) if (!built.has(key)) throw new Error('takes wall ' + key + ' but no place builds it. The house would have a hole')
  for (const q of module.clear ?? []) if (!Array.isArray(q.from) || !Array.isArray(q.to) || !(q.width > 0)) throw new Error('"clear" needs from, to and width')
  return { name, module, walls, covers, pieces, clear: module.clear ?? [], ...things }
}

const taken = new Map(), // wall name -> { b, k, left, right }
  fronts = new Map(), // wall name -> [[from, to], ...] of new ground floors
  takenIds = new Set(),
  pieces = new Map(), // tile -> places to draw
  trees = new Map(),
  lamps = new Map(),
  doors = new Map(),
  zones = []
export const open = []
function add(map, key, value) {
  if (!map.has(key)) map.set(key, [])
  map.get(key).push(value)
}
export function accept(s) {
  for (const key of s.walls.keys()) if (taken.has(key)) throw new Error('wall ' + key + ' already belongs to another stretch')
  open.push(s.name)
  for (const [key, wall] of s.walls) {
    taken.set(key, wall)
    takenIds.add(wall.b.id)
  }
  for (const [key, span] of s.covers) add(fronts, key, span)
  for (const p of s.pieces) add(pieces, p.key, p)
  for (const t of s.trees) add(trees, tileOf(t[0], t[1]), t)
  for (const t of s.lanterns) add(lamps, tileOf(t[0], t[1]), t)
  for (const d of s.doors) add(doors, tileOf(d.x, d.z), d)
  zones.push(...s.clear)
}
export function reset() {
  for (const q of [taken, takenIds, fronts, pieces, trees, lamps, doors]) q.clear()
  zones.length = open.length = 0
}
// The trees that the stretches plant themselves on one tile.
export const livingTrees = (key) => trees.get(key) ?? []
export const piecesOn = (key) => pieces.get(key) ?? []
export const isTaken = (b, k) => takenIds.has(b.id) && taken.has(nameOf(b) + '/' + k)
// An old elevation asks this before it draws a door or window of its ground floor.
export const isCovered = (b, k, x) => fronts.size > 0 && (fronts.get(nameOf(b) + '/' + k) ?? []).some(([from, to]) => x > from && x < to)

// Shop line of the map: [id, x, z, nx, nz, width, ...], in decimetres.
export function shopTaken([id, x, z, nx, nz]) {
  if (!takenIds.has(id)) return false
  const u = east + x / 10,
    v = south + z / 10
  for (const { b, left, right } of taken.values()) {
    if (b.id !== id) continue
    const l = Math.hypot(right.x - left.x, right.z - left.z),
      dx = (right.x - left.x) / l,
      dz = (right.z - left.z) / l
    const along = (u - left.x) * dx + (v - left.z) * dz,
      out = (v - left.z) * dx - (u - left.x) * dz
    if (nz * dx - nx * dz > 0.9 && along > -1 && along < l + 1 && Math.abs(out) < 1.6) return true
  }
  return false
}
function cleared(x, z, what, paved = false) {
  return zones.some(({ from: [a, b], to: [c, d], width, keep = [], pave }) => {
    if (keep.includes(what) || (paved && !pave)) return false
    const dx = c - a,
      dz = d - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - a - t * dx, z - b - t * dz) < width / 2
  })
}
// Paints cleared strips with "pave" as pavement into the picture of the ground.
// Called after the lawns and before the roads, so a strip cannot cover a road.
export function paveLiving(c) {
  for (const { from, to, width, pave } of zones) {
    if (!pave) continue
    c.save()
    c.lineCap = 'butt'
    c.lineWidth = width
    c.strokeStyle = '#b8afa7'
    c.beginPath()
    c.moveTo(...from)
    c.lineTo(...to)
    c.stroke()
    c.restore()
  }
}
// All strips, for the plan of the yards: nobody parks, builds or hangs washing there.
export const sweptStrips = () => zones
// The doors of the stretches on one tile, as { x, z, nx, nz }.
export const livingDoors = (key) => doors.get(key) ?? []
// No grass grows through such paving.
export const pavedByHand = (x, z) => cleared(x, z, 'grass', true)
function drop(list, test) {
  let n = 0
  for (const q of list) if (!test(q)) list[n++] = q
  list.length = n
}
// Takes the ordinary trees, lamps and benches out of the cleared strips of one
// tile. Adds the lanterns and tree models of its stretches. Kerbs always stay.
export function furnish(i, j, wood, boxes, poles) {
  if (!open.length) return
  if (zones.length) {
    drop(wood, ([x, z]) => cleared(x, z, 'trees'))
    const near = ([x, , z], list) => list.some((p) => Math.hypot(p.x - x, p.z - z) < 1.1)
    const gone = poles.filter((p) => cleared(p.x, p.z, 'lamps'))
    const rest = poles.filter((p) => !gone.includes(p))
    drop(boxes, (q) => q[4] !== 0.122 && (near(q, gone) || (!near(q, rest) && cleared(q[0], q[2], 'furniture'))))
    drop(poles, (p) => gone.includes(p))
  }
  for (const t of trees.get(i * 2000 + j) ?? []) wood.push([...t])
  for (const [x, z, angle, style, bright] of lamps.get(i * 2000 + j) ?? []) {
    poles.push(bright ? { x, z, bright } : { x, z })
    if (style !== 'wheel') lanterns(boxes, x, z, angle)
  }
}
// ?living=0 switches everything off, ?living=<name> loads one stretch only.
export function wanted(names, search) {
  const ask = new URLSearchParams(search).get('living')
  if (ask === '0') return []
  if (ask) return names.filter((n) => n === ask)
  return names.filter((n) => n !== 'example')
}
