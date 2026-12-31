import levels from './yerazLevels.json' with { type: 'json' }
import blocks from './yerazBlocks.json' with { type: 'json' }
import { yard, homeBlock, entrance, inCourt, sideStreet } from './sites.js'
import { elevation } from './elevation.js'
import { deck } from './yerazGround.js'
import { yardWalls, trees } from './yerazYards.js'

// The ten ring houses between 6/1 and the business centre, plus everything a
// walker can bump into on the building site and in Yeraz park. Outlines and
// passages come from the map. Which house is finished, topped out or still a
// bare frame follows the satellite photo of September 2025.
export const level = (x, z) => {
  const p = yard.world(x, z)
  return elevation(p.x, p.z)
}
export const clearance = 4.2
export const storey = 3.12
export const roofHeight = floors => +(4.25 + (floors - 1) * storey + 0.8).toFixed(2)
export const eaves = roofHeight(9)
// The lobby of Aram's stair is a real room in the north wing of No. 6.
export const lobby = { x: 208, front: 26.42, back: 20.12, half: 4.7 }
const homes = [
  // map id, number, stage, plan of the four lawns
  [16234424, '6/1', 'home'],
  [homeBlock, '6', 'home'],
  [16234425, '4', 'home'],
  [151533341, '6/2', 'home'],
  [1201358637, '4/3', 'home'],
  [21178595, '2/4', 'home'],
  [21178596, '2/5', 'home'],
  [19850173, '2/6', 'new'],
  [19850174, '2/7', 'shell'],
  [19850175, '2/3', 'frame'],
]
// Mapped twice: the Locator wing of 4/3, and the outlines of 2/7 and 2/3.
export const doubled = new Set([1357691302, 1451403212, 1451403214])
function notch(ring) {
  // Cut the lobby into the wall that faces the garden.
  const i = ring.findIndex(([x, z], j) => {
    const [u, v] = ring[(j + 1) % ring.length]
    return z < 28 && v < 28 && z > 24 && v > 24 && x < 190 && u > 230
  })
  if (i < 0) return ring
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]],
    wall = (x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
  const l = lobby.x - lobby.half,
    r = lobby.x + lobby.half
  return [...ring.slice(0, i + 1), [l, wall(l)], [l, lobby.back], [r, lobby.back], [r, wall(r)], ...ring.slice(i + 1)]
}
// Cuts are fractions along the existing outer and garden edges. The part
// rings reference their vertices first, then the cut points. Keep the ground
// plan intact so a roof step never moves a shop front or a passage opening.
function steppedRoof(id, plan) {
  const data = levels[id]
  if (!data) return
  const outer = plan.outer, garden = plan.garden ?? []
  const vertices = outer.concat(garden)
  const extra = new Map()
  for (const [i, t] of data.cuts) {
    const ring = i < outer.length ? outer : garden
    const j = i < outer.length ? i : i - outer.length
    const a = ring[j], b = ring[(j + 1) % ring.length]
    const p = a.map((x, k) => x + (b[k] - x) * t)
    vertices.push(p)
    if (!extra.has(a)) extra.set(a, [])
    extra.get(a).push({ t, p })
  }
  const expand = ring => ring.flatMap(a => {
    const cuts = extra.get(a)
    return cuts ? [a, ...cuts.sort((l, r) => l.t - r.t).map(v => v.p)] : [a]
  })
  const sections = data.sections.map(([id, floors, indices]) => ({
    id, floors, h: roofHeight(floors), ring: indices.map(i => vertices[i]),
  }))
  return { outer: expand(outer), garden: expand(garden), sections }
}
export const houses = homes.map(([id, number, stage]) => {
  const plan = blocks[id],
    around = [...plan.outer, ...(plan.garden ?? [])].map(([x, z]) => level(x, z))
  // One floor level per house, on its high side. Lower down the slope the
  // stone base grows into another row of shop windows.
  const base = Math.max(...around)
  const roof = steppedRoof(id, plan)
  const cornice = roof ? Math.min(...roof.sections.map(s => s.h)) : eaves
  const portals = plan.portals.map((g, i) => {
    const line = [0, 0.25, 0.5, 0.75, 1].map((t) => level(g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t))
    return { ...g, low: Math.min(...line), ceiling: Math.max(...line) + clearance, roof: plan.ceilings[i] }
  })
  const xs = plan.outer.map((p) => p[0]),
    zs = plan.outer.map((p) => p[1])
  return {
    id,
    number,
    stage,
    outer: plan.outer,
    garden: plan.garden,
    wings: id === homeBlock ? plan.wings.map(notch) : plan.wings,
    portals,
    base,
    low: Math.min(...around),
    roof,
    cornice,
    top: base + cornice,
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    z: (Math.min(...zs) + Math.max(...zs)) / 2,
  }
})
export const houseAt = new Map(houses.map((q) => [q.id, q]))
// Shops with a lit interior around Adonts 6, from the west corner to the bank:
// x, z, direction, name, room, width.
export const venues = [
  [171.2, 95, 0, 'YEREVAN CITY', 13, 13.2],
  [184.9, 95, 0, 'ԱՄԵՆ ԻՆՉ ՏԱՆ ՀԱՄԱՐ', 17, 12.4],
  [197.6, 95, 0, '1001', 15, 10.6],
  [222.4, 95, 0, 'Telcell', 20, 8.6],
  [243.4, 95, 0, 'ԱՐԴՇԻՆԲԱՆԿ', 20, 14.8],
  [164.1, 21.4, Math.PI / 2, 'Mayis', 14, 13.1],
  [164, 45.6, Math.PI / 2, 'MIX   •   ՀԱՑԱՏՈՒՆ', 13, 9],
  [164, 58.6, Math.PI / 2, 'YUME', 15, 9.7],
  [163.9, 83.6, Math.PI / 2, 'Vanilla', 13, 9.15],
  [252.1, 21, -Math.PI / 2, 'Danieljan   •   ART', 18, 12.4],
  [252, 45, -Math.PI / 2, 'Be Friends', 14, 11.8],
  [252, 59.4, -Math.PI / 2, 'THE COFFEE', 12, 11.4],
  [251.9, 84, -Math.PI / 2, 'Peter Marker', 15, 12.4],
]
// Smaller shops: house, x, z, name, board, lettering, width, room.
export const signs = [
  ['6/1', 73, 96.4, 'LUMO  BAKERY & CAFE', '#33291f', '#f7dfb0', 9.4, 13],
  ['6/1', 97, 96.5, 'NERO BEAN', '#1d1a19', '#ffffff', 6.4, 12],
  ['6/1', 121, 96.5, 'EcoSense', '#e9efe0', '#2d6a3b', 6.4, 18],
  ['6/1', 134.8, 55, 'FIX MOBILE', '#22334d', '#ffffff', 6.4, 20],
  ['4', 290, 96.8, 'GENTILE', '#2b2523', '#f0dcc0', 9.4, 15],
  ['4', 309, 96.8, '2SWEET', '#d6597f', '#fff3ea', 6.4, 13],
  ['4', 328, 96.8, 'RUZI CAKES', '#f0dfd4', '#8a3a52', 6.4, 13],
  ['4', 354, 96.8, 'KEAN  ՄԵԴ. ԿԵՆՏՐՈՆ', '#e9f1f3', '#1f6f8b', 9.4, 20],
  ['4', 277.1, 52, 'THE DREAM  RESTO BAR', '#241f26', '#f2c46c', 9.4, 14],
  ['2/4', 432, 94, 'MG  ՍՈՒՊԵՐՄԱՐԿԵՏ', '#c1272d', '#ffffff', 12.6, 13],
]
// Rooms above an open ground floor: the passages and Aram's lobby.
const l = lobby.x - lobby.half,
  r = lobby.x + lobby.half
export const overhead = [
  // Match the 4 cm top tolerance of solid() so there is no gap where
  // a taller section meets the common floors below it.
  ...houses.flatMap(q => (q.roof?.sections ?? [])
    .filter(s => s.h > q.cornice)
    .map(s => ({ ring: s.ring, top: q.base + s.h, ceiling: q.top - 0.04 }))),
  ...houses.flatMap((q) => q.portals.map((g) => ({ ring: g.roof, top: q.top, ceiling: g.ceiling }))),
  { ring: [[l, lobby.back], [r, lobby.back], [r, lobby.front], [l, lobby.front]], top: deck + eaves, ceiling: deck + 3.9 },
]

// The building site. Green corrugated sheets all round, open at two gates.
export const gates = [
  [645.5, 94.6, 10],
  [645.5, -137, 10],
]
const fenceLine = [
  [540.4, 94.6], [688.4, 94.6], [688.4, 3], [711, 3], [708, -118], [690, -137], [583, -137], [583, 0.6], [540.4, 0.6],
]
const fenceTop = 2.35
export const fence = fenceLine.flatMap(([a, b], i) => {
  const [u, v] = fenceLine[(i + 1) % fenceLine.length],
    len = Math.hypot(u - a, v - b),
    n = Math.ceil(len / 3)
  return Array.from({ length: n }, (_, k) => {
    const t = (k + 0.5) / n
    return { x: a + (u - a) * t, z: b + (v - b) * t, len: len / n, angle: Math.atan2(v - b, u - a) }
  }).filter((q) => !gates.some(([x, z, w]) => Math.hypot(q.x - x, q.z - z) < w / 2))
})
export const cranes = [
  // x, z, height of the jib above the ground, colour, direction of the jib
  { x: 600, z: -4.2, h: 47, paint: 0xb8402c, turn: 0.62 },
  { x: 641, z: -108.5, h: 52, paint: 0xd09a25, turn: 2.35 },
]
// Strip foundations of the last house, between 2/3 and the business centre.
export const footings = [
  // x, z, width, depth, height
  [646.6, 30, 0.4, 14, 2.3], [646.6, 57, 0.4, 28, 2.5], [654.4, 27, 0.4, 8, 2.2], [654.4, 52, 0.4, 30, 2.6],
  [650.5, 23, 8.2, 0.4, 2.3], [650.5, 44.5, 5.2, 0.4, 2.2], [650.5, 71, 8.2, 0.4, 2.5],
  [664, 34, 0.4, 24, 2.3], [664, 66, 0.4, 22, 2.6], [676, 45, 0.4, 46, 2.4], [670, 22, 12.4, 0.4, 2.2],
  [671.5, 50, 9, 0.4, 2.4], [670, 77, 12.4, 0.4, 2.5],
]
export const cabins = [
  [659.5, 88.6, 6.1, 2.5, 0xdcd8cc],
  [667.2, 88.6, 6.1, 2.5, 0x49708c],
  [625.5, -128, 6.1, 2.5, 0xd6d1c4],
]
export const stacks = [
  // Pallets of blocks and dressed tuff, taller than a jump.
  [636.4, 14, 1.5, 6.4, 0x9d9a93], [636.4, 24, 1.5, 6.4, 0xcf9c86], [595, -118, 7, 1.6, 0x9d9a93],
  [575.5, 60, 5.2, 1.6, 0xcf9c86], [604, 66.5, 1.6, 5.2, 0x9d9a93], [668, -124, 6.4, 1.6, 0xcf9c86],
]
// The white podium between the new houses, with the two garage stairs.
export const podium = { x: 520, z: -30, w: 56, d: 20 }
export const stairs = [
  [498, -30, 7.4, 6.4],
  [542, -31, 7.4, 6.4],
]
// Ramps to the garage below the gardens, in the streets beside No. 6.
export const ramps = [
  [150, 34, 4.6, 13, 1],
  [264.8, 40, 4.6, 13, 1],
  [521, 76, 4.6, 13, 1],
]
// Yeraz park. Photo positions, matched to the mapped lake and paths.
export const park = {
  deck: [[748.6, -190.4], [759.3, -193], [765.6, -176], [763.2, -162.4], [757.9, -163], [753.2, -171.2]],
  heart: [803.8, -100.6],
  tree: [781, -134],
  piano: [789, -88],
  pavilion: [766.8, -118.2],
  plaza: [773.3, -158.5],
  neon: [765.6, -212],
}
// The timber café house by the promenade, and the white sail over the terrace
// behind the business centre: map id, wall height. Nobody walls in the sail.
export const chalet = { id: 1159433793, h: 6.4 }
export const sail = 942667501
const parkSolids = [
  [...park.heart, 2.8, 2, 4.4, 0.4],
  [...park.tree, 4.4, 4.4, 11],
  [...park.piano, 2, 2.7, 2.3, 0.5],
]
const box = ([x, z, w, d, top, angle = 0]) => ({ x, z, w: w / 2, d: d / 2, y: 0, top, angle })
export const yerazWalls = [
  ...fence.map((q) => ({ x: q.x, z: q.z, w: q.len / 2, d: 0.09, y: 0, top: fenceTop, angle: q.angle })),
  ...cranes.map((q) => box([q.x, q.z, 5, 5, 6])),
  ...footings.map(box),
  ...cabins.map(([x, z, w, d]) => box([x, z, w, d, 2.7])),
  ...stacks.map(([x, z, w, d]) => box([x, z, w, d, 2.1])),
  ...stairs.map(([x, z, w, d]) => box([x, z, w, d, 3.2])),
  ...ramps.map(([x, z, w, d]) => box([x, z, w, d, 2.6])),
  ...parkSolids.map(box),
  ...yardWalls,
]
export const near = (p, q, r) => {
  const s = yard.world(q.x, q.z)
  return Math.hypot(p.x - s.x, p.z - s.z) < r
}

// Trees go into the game's shared tree batches: x, z, height.
export const yerazTrees = [
  ...trees,
  // Young street trees along Adonts, leaving the corners and gates open.
  ...Array.from({ length: 45 }, (_, i) => [24 + i * 11.5, 97.3, 4.4 + (i % 4) * 0.6]).filter(
    ([x]) => ![82, 142, 208, 264].some((v) => Math.abs(v - x) < 8) && x < 536,
  ),
  // The groves of the park: west bank, promenade and south side.
  ...[[668, -258], [677, -243], [684, -229], [693, -214], [700, -200], [709, -184], [716, -170], [724, -157], [731, -146],
    [741, -132], [747, -128], [735, -134], [757, -141], [764, -144], [752, -135], [752, -122], [751, -112], [757, -103],
    [780, -166], [776, -178], [772, -193], [768, -221], [764, -234], [758, -250], [752, -267], [782, -205], [779, -196],
    [797, -138], [803, -131], [808, -142], [813, -128], [801, -119], [816, -116], [809, -90],
    [775, -98], [771, -91], [781, -84], [795, -96], [765, -73], [772, -62], [784, -58], [757, -62], [751, -74],
  ].map(([x, z], i) => [x, z, 7 + ((i * 7) % 6) * 0.9]),
].filter(([x, z]) => Math.hypot(x - 277, z - 97) > 2)
// Ground of the building site inside the fence, and the paved rest.
export const siteGround = fenceLine
export const paved = [
  [[6, 2], [346, 2], [338, 99], [47, 99]],
  [[335, 2], [513, 2], [513, 96], [335, 96]],
  [[338, -106], [470, -106], [470, 2], [338, 2]],
  [[108, -90], [330, -90], [346, 2], [108, 2]],
  [[470, -140], [583, -140], [583, 0], [540, 0], [540, 96], [513, 96], [513, 2], [470, 2]],
]

function within(ring, x, z) {
  let inside = false
  ring.forEach(([a, b], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
  })
  return inside
}
// West of 6/1 the paving ends along the slanted house.
const westEdge = (z) => 6 + (41 * (z - 2)) / 97
// A mapped footway that only crosses the paved streets and houses needs no
// strip of its own on the pavement.
export const onPaving = (pts) =>
  pts.every((p) => {
    const { x, z } = yard.local(p.x, p.z)
    return x < 583 && z < 120 && (z > 2 ? x > Math.max(36, westEdge(z)) : x > 108 && z > -106)
  })
// The yards have their own trees. Nothing else is planted there. 6/2 and 4/3
// are open on one side, so the map has no ring for their gardens.
const openYards = [
  [[134, -56], [174, -56], [174, -8], [134, -8]],
  [[242, -56], [304, -56], [304, -12], [242, -12]],
]
export function inGarden(p) {
  if (Math.abs(p.x + 5100) > 640 || Math.abs(p.z) > 460) return false
  const { x, z } = yard.local(p.x, p.z)
  return openYards.some((q) => within(q, x, z)) || houses.some((q) => q.garden && within(q.garden, x, z))
}
// The lanes that end in a yard are paved like the yard itself.
export const yardLane = (pts) =>
  houses.some((q) => {
    const box = q.outer.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x), Math.min(b, z), Math.max(c, x), Math.max(d, z)], [1e9, 1e9, -1e9, -1e9])
    return pts.every((p) => {
      const { x, z } = yard.local(p.x, p.z)
      return x > Math.max(box[0] - 1, westEdge(z)) && x < box[2] + 1 && z > box[1] - 1 && z < box[3] + 1
    })
  })
// Where in Yeraz someone stands. The yard of No. 6 begins under its wings.
export function yerazPlace(p) {
  if (Math.abs(p.x + 5100) > 640 || Math.abs(p.z) > 460) return ''
  const { x, z } = yard.local(p.x, p.z)
  if (inCourt(p) || sideStreet(p)) {
    if (x > 166 && x < 250 && z < 90) return 'yard'
    return z > 90 && Math.abs(x - 208) < 46 ? 'street' : 'side'
  }
  if (x > 664 && x < 822 && z > -285 && z < -58) return 'park'
  return within(siteGround, x, z) ? 'site' : ''
}
// The next point to walk to on the way to Aram's door: a street corner, the
// mouth of the nearest tunnel, then the door itself.
const mouths = houses
  .find((q) => q.id === homeBlock)
  .portals.map(({ a, b }) => (Math.abs(a[0] - 208) > Math.abs(b[0] - 208) ? a : b))
export function wayHome(p) {
  const place = yerazPlace(p)
  if (place === 'yard') return entrance
  const { x, z } = yard.local(p.x, p.z),
    side = x < 208 ? -1 : 1
  if (place === 'street') return yard.world(208 + side * 58, 93)
  const [u, v] = mouths
    .filter(([m]) => (m - 208) * side > 0)
    .reduce((best, m) => (Math.abs(m[1] - z) < Math.abs(best[1] - z) ? m : best))
  return yard.world(u, v)
}
