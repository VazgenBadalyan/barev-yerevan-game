// Which tree stands where. The heights and places of mapped and surveyed trees
// come from elsewhere, here they get their species. The map names none, so it
// follows the photos: planes on the avenues, elms on Tumanyan, mulberry, ash and
// elm on the smaller streets, fruit in private yards, poplar and willow by the river.
// How green a street really is comes from the summer picture of the satellite.
// No browser code, so the tests can walk along the rows.
import { vegetation, treeHeight } from './vegetation.js'
import { insidePolygon, size, east, south } from './streets.js'
import { kinds } from './treeShapes.js'
import { aprons, forecourts, isStreet, lawns as lawnsOf, look, middleOf, oldLane } from './roadPlan.js'
import { keys } from './groundCover.js'
import { elevation } from './elevation.js'
import { isWatered } from './watered.js'
import { designed } from './yardPlan.js'
import { onAsphalt } from './openLandGround.js'
import { onPlot } from './openLand.js'
import { openSurface } from './openLandMap.js'
import { onAlley, onApproach, onBank, onLakeStone } from './sightcentreReserve.js'

const K = kinds
export const chance = (n) => {
  const x = Math.sin(n * 91.73 + 2.17) * 28411.63
  return x - Math.floor(x)
}
const spot = (x, z, n = 0) => chance(Math.round(x * 5) * 0.137 + Math.round(z * 5) * 0.731 + n * 3.77)
const hash = (text) => {
  let h = 7
  for (let i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) >>> 0
  return h
}
function draw(list, r) {
  for (const [kind, w] of list) if ((r -= w) <= 0) return kind
  return list[0][0]
}
// Seen in photos. All other streets draw their own main tree from the name.
const known = new Map([
  ...['Mesrop Mashtots Avenue', 'Marshal Baghramyan Avenue', 'Abovyan Street', 'Sayat-Nova Avenue', 'Tigran Mets Avenue', 'Komitas Avenue',
    'Khanjyan Street', 'Nalbandyan Street', 'Moskovyan Street', 'Isahakyan Street', 'Azatutyan Avenue', 'Alek Manoukyan Street', 'Koryun Street',
    'Vazgen Sargsyan Street', 'Charents Street', 'Kievyan Street'].map((n) => [n, K.plane]),
  ...['Tumanyan Street', 'Pushkin Street', 'Teryan Street', 'Aram Street', 'Admiral Isakov Avenue'].map((n) => [n, K.elm]),
  ...['Saryan Street', 'Amiryan Street'].map((n) => [n, K.ash]),
])
const others = [[K.elm, 0.27], [K.ash, 0.24], [K.mulberry, 0.2], [K.plane, 0.17], [K.maple, 0.12]]
const highway = [[K.poplar, 0.28], [K.elm, 0.32], [K.pine, 0.14], [K.ash, 0.26]]
export function streetTree(street) {
  const name = street.en || ''
  if (known.has(name)) return known.get(name)
  const p = street.pts?.[0] ?? { x: 0, z: 0 },
    r = chance((hash(name) % 9973) + (name ? 0 : Math.round(p.x + p.z * 3)))
  return draw(/Highway|Riverbank|Tunnel/.test(name) ? highway : others, r)
}
// The long roads to the west. The photo "Isakov Avenue at sanset" by Armineaghayan
// (CC BY-SA 4.0) shows close rows of limed trees on both sides, however dry the land
// behind them looks from above.
const alley = (street) => street.en === 'Admiral Isakov Avenue' || street.en === 'Tsitsernakaberd Highway'
// Whole streets are limed in spring, others not at all.
export const limed = (street) => alley(street) || street.w < 16 && chance((hash(street.en || '') % 7919) + Math.round(street.pts?.[0]?.x ?? 0) * (street.en ? 0 : 1)) < (/Tumanyan|Mashtots|Abovyan/.test(street.en || '') ? 1 : 0.4)

const park = [[K.plane, 0.2], [K.elm, 0.2], [K.ash, 0.15], [K.maple, 0.14], [K.pine, 0.14], [K.thuja, 0.08], [K.mulberry, 0.05], [K.spruce, 0.04]]
const bank = [[K.willow, 0.3], [K.poplar, 0.32], [K.elm, 0.38]]
const river = [[K.poplar, 0.5], [K.elm, 0.32], [K.ash, 0.18]]
const yard = [[K.mulberry, 0.27], [K.elm, 0.22], [K.fruit, 0.23], [K.ash, 0.14], [K.poplar, 0.1], [K.thuja, 0.04]]
const garden = [[K.fruit, 0.66], [K.mulberry, 0.16], [K.thuja, 0.08], [K.poplar, 0.04], [K.ash, 0.06]]
// The height a species may have in the city.
const tallest = [18, 18, 21, 17, 13, 9.5, 14.5, 14, 6.5, 15, 5.6, 11.5, 5.8]

// Trees next to each other often are of one kind: they were planted together.
const grove = (x, z) => spot(Math.floor(x / 34), Math.floor(z / 34), 5)
export function species(x, z, place) {
  const { street, water, ground } = place
  const own = spot(x, z)
  // The road along the Hrazdan has poplars in long groups. Willows would hang into it.
  if (street && /Riverbank/.test(street.en ?? '')) return draw(river, own < 0.8 ? grove(x, z) : spot(x, z, 2))
  if (street) return own < 0.8 ? streetTree(street) : draw(others, spot(x, z, 1))
  if (water) return draw(bank, own)
  const list = ground === 'park' ? park : ground === 'garden' ? garden : yard
  return draw(list, own < 0.55 ? grove(x, z) : spot(x, z, 2))
}
export const capped = (kind, h) => Math.min(h, tallest[kind] ?? h)

// Kind 1 in the older plans means "some leafy tree". Give it a species.
// Everything that names one keeps it. Adds a fifth value: limed or not.
export function assign(trees, net, items) {
  const parks = items.filter((f) => f.type === 'park' && f.w !== 2),
    waters = items.filter((f) => f.type === 'park' && f.w === 2)
  const wet = (x, z) =>
    waters.length > 0 && [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9], [17, 0], [-17, 0], [0, 17], [0, -17]].some(([a, b]) => waters.some((w) => insidePolygon(w.pts, x + a, z + b)))
  for (const t of trees) {
    const [x, z, , kind] = t
    // Those of openLandTrees.js know their kind and stand away from every street.
    if (t.wild) {
      t[4] = 0
      continue
    }
    const q = net.nearest(x, z),
      beside = q.d - q.edge.street.w / 2
    const street = beside < 4.5 && q.edge.street.w > 4 ? q.edge.street : null
    if (kind === 1) {
      const water = !street && wet(x, z)
      const ground = t.ground ?? (parks.some((p) => insidePolygon(p.pts, x, z)) ? 'park' : 'yard')
      // The second row on the pavement of a large street is a street tree too. Apricots
      // full of fruit stand in the yards behind the houses.
      const second = !street && ground === 'yard' && beside < 9 && q.edge.street.w >= 7 && q.edge.street.en ? q.edge.street : null
      t[3] = species(x, z, { street: street ?? second, water, ground })
      t[2] = capped(t[3], t[2])
      // A young plane is a thin thing with a stake, not a small old one.
      if (street && t[2] < 5.2 && t[3] !== K.fruit) t[3] = K.young
    }
    t[4] = t[4] ?? (street && t[3] !== K.poplar && t[3] !== K.spruce && t[3] !== K.thuja && limed(street) && spot(x, z, 9) < 0.86 ? 1 : 0)
  }
  return trees
}

// Rows in the strip beside the road, without the checks that need the plans of
// the city: those are done by the caller, one tree after the other.
const strip = 0.95
export function streetRows(net, i, j, items) {
  const result = []
  const x0 = i * size,
    z0 = j * size
  const stops = net.fixtures(i, j).filter((q) => ['crossing', 'bus_stop', 'traffic_signals', 'drinking_water'].includes(q.kind)),
    onDrive = drives(items)
  for (const item of items) {
    if (item.type !== 'road' || item.w < 4.3 || item.en === 'Davtashen bridge' || item.en === 'Republic Square') continue
    const lane = item.w < 6.4,
      main = item.w >= 7 && !!item.en
    const gap = main ? 7.4 : lane ? 11.5 : 8.8
    for (const side of [-1, 1]) {
      const from = item.pts[0]
      let next = gap * (0.35 + 0.6 * spot(from.x, from.z, side)),
        run = 0
      for (let k = 1; k < item.pts.length; k++) {
        const a = item.pts[k - 1],
          b = item.pts[k],
          len = Math.hypot(b.x - a.x, b.z - a.z)
        const start = run
        run += len
        if (
          len < 0.01 ||
          Math.max(a.x, b.x) < x0 - 12 || Math.min(a.x, b.x) > x0 + size + 12 ||
          Math.max(a.z, b.z) < z0 - 12 || Math.min(a.z, b.z) > z0 + size + 12
        ) {
          // Keep the rhythm of the row over the tiles.
          while (next < run) next += gap * (0.86 + 0.28 * chance(next + side))
          continue
        }
        const dx = (b.x - a.x) / len,
          dz = (b.z - a.z) / len
        // Where a footpath of the map runs along the kerb of a long road, the row
        // stands behind it.
        const offs = alley(item) ? [strip, 3.1, 4.3] : [strip]
        for (; next < run; next += gap * (0.86 + 0.28 * chance(next + side))) for (const off of offs) {
          const u = next - start,
            out = (item.w / 2 + off) * side
          const x = a.x + dx * u - dz * out,
            z = a.z + dz * u + dx * out
          if (Math.floor(x / size) !== i || Math.floor(z / size) !== j) break
          if (stops.some((q) => Math.hypot(q.x - x, q.z - z) < (q.kind === 'crossing' ? 4.2 : q.kind === 'bus_stop' ? 5.5 : 2.6))) continue
          // Narrow dividers and the mouths of side streets stay open.
          let free = true
          for (const e of net.near(x, z)) {
            const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
            // The next piece of the same street is no side street.
            const room = e.street === item || (e.street.en && e.street.en === item.en) ? strip - 0.2 : isStreet(e.street) ? 3.2 : 1.6
            if (Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w / 2 + room) {
              free = false
              break
            }
          }
          // Two metres to the wall, or there is no room for a trunk and a person.
          if (!free || onDrive(x, z, 0.7) || middleOf(x, z, net) || net.contact(x, z, main ? 1.9 : 1.35)) continue
          if (off > strip && paving(net, i, j, items)(x, z, 0.3)) continue
          const index = vegetation(x - east, z - south)
          if (spot(x, z, 4) > (alley(item) ? 0.9 : lane ? (index - 0.17) * 3.4 : (index - 0.07) * 6.4)) break
          const tall = main ? 10.5 + 5 * spot(x, z, 6) : lane ? 6 + 5 * spot(x, z, 6) : 7.6 + 5 * spot(x, z, 6)
          const h = treeHeight(index, tall, 'row', 0)
          // Every tenth tree was replaced not long ago.
          result.push([x, z, spot(x, z, 7) < 0.09 ? 3.6 + spot(x, z, 8) : h, 1])
          break
        }
      }
    }
  }
  return result
}

const extent = (pts) => {
  let x = 0,
    z = 0,
    s = 0
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k],
      b = pts[(k + 1) % pts.length]
    s += a.x * b.z - b.x * a.z
    x += a.x / pts.length
    z += a.z / pts.length
  }
  let r = 0
  for (const p of pts) r = Math.max(r, Math.hypot(p.x - x, p.z - z))
  return { x, z, r, area: Math.abs(s / 2), turn: Math.sign(s) || 1 }
}
const house = (b) => b.type === 'block' && !b.custom && !b.curb && b.h > 2.5
// Apricots, cherries and mulberries behind the walls of private houses.
export function gardenTrees(net, i, j, items) {
  const result = []
  for (const b of items) {
    if (!house(b) || b.h > 8.4) continue
    const { x, z, r, area } = extent(b.pts)
    if (area > 260 || area < 32 || Math.floor(x / size) !== i || Math.floor(z / size) !== j) continue
    const index = vegetation(x - east, z - south)
    for (let k = 0; k < 3; k++) {
      if (spot(x, z, k + 11) > (index - 0.1) * 2.6) continue
      const a = spot(x, z, k + 20) * 6.283,
        d = r + 0.6 + 3.6 * spot(x, z, k + 30),
        u = x + Math.cos(a) * d,
        v = z + Math.sin(a) * d
      if (Math.floor(u / size) !== i || Math.floor(v / size) !== j) continue
      if (net.solid(u, v) || net.contact(u, v, 1.3)) continue
      const q = net.nearest(u, v)
      if (q.d < q.edge.street.w / 2 + 2.9 || paving(net, i, j, items)(u, v, 0.3)) continue
      const t = [u, v, 3.4 + 2.6 * spot(u, v, 3), 1]
      t.ground = 'garden'
      result.push(t)
    }
  }
  return result
}

// Is a point nearer than "room" to a line of the map?
function beside(pts, x, z, room) {
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k]
    if ((a.x < x - room && b.x < x - room) || (a.x > x + room && b.x > x + room) ||
        (a.z < z - room && b.z < z - room) || (a.z > z + room && b.z > z + room)) continue
    const dx = b.x - a.x, dz = b.z - a.z
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    if (Math.hypot(x - a.x - t * dx, z - a.z - t * dz) < room) return true
  }
  return false
}
// Drives and garden paths of one tile. Not even a street tree stands on them.
const drives = (items) => {
  const list = items.filter((f) => f.type === 'path' || f.type === 'driveway')
  return (x, z, room) => list.some((f) => beside(f.pts, x, z, f.w / 2 + room))
}

// Asphalt, slabs and water of one tile: nothing green grows there. Says true for
// a place that is nearer than "room" to them.
const hardOf = new WeakMap()
export function paving(net, i, j, items = net.features(i, j)) {
  if (hardOf.has(items)) return hardOf.get(items)
  const roads = items.filter((f) => f.type === 'road'),
    network = roads.filter(isStreet),
    blocks = items.filter((b) => b.type === 'block')
  const lines = [
    // Old lanes have slabs of 2.3 m on both sides, see kentron.js.
    ...roads.map((f) => [f.pts, f.w / 2 + (isStreet(f) ? look(f).reach : oldLane(f) ? 2.3 : 0.35)]),
    ...items.filter((f) => f.type === 'path' || f.type === 'driveway').map((f) => [f.pts, f.w / 2 + 0.2]),
  ]
  const areas = [
    ...items.filter((f) => (f.type === 'surface' && f.kind !== 'campus' && !openSurface(f)) || (f.type === 'park' && f.w === 2)).map((f) => f.pts),
    ...forecourts(blocks, network, items.filter((f) => f.type === 'path')).map((f) => f.pts),
  ]
  // The slabs beside the streets of the centre. Lawns and parks are painted over them.
  const frame = (pts) => [Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)), Math.min(...pts.map((p) => p.z)), Math.max(...pts.map((p) => p.z))]
  const within = (list) => (x, z) => list.some(([pts, [x0, x1, z0, z1]]) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && insidePolygon(pts, x, z))
  const near = ([, [x0, x1, z0, z1]]) => x1 > i * size - 9 && x0 < (i + 1) * size + 9 && z1 > j * size - 9 && z0 < (j + 1) * size + 9
  const stones = aprons(network).map(({ key, pts }) => [pts, frame(pts), key]).filter(near).reverse(),
    grass = within([...lawnsOf(blocks, network), ...items.filter((f) => f.type === 'park').map((f) => f.pts)].map((pts) => [pts, frame(pts)]))
  // The last one painted is the one to see.
  const slab = (x, z) => {
    const top = stones.find(([pts, [x0, x1, z0, z1]]) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && insidePolygon(pts, x, z))
    return !!top && top[2] !== keys.lawn && !grass(x, z)
  }
  const hard = (x, z, room = 0) => {
    for (let k = 0; k < lines.length; k++)
      if (beside(lines[k][0], x, z, lines[k][1] + room)) return true
    for (let k = 0; k < areas.length; k++)
      if (insidePolygon(areas[k], x, z)) return true
    return slab(x, z) || !!middleOf(x, z, net)
  }
  hardOf.set(items, hard)
  return hard
}

// Hedges and bushes: [x, z, height, kind, angle]. They stand along the walls of
// blocks of flats, behind the pavement of green streets and in the parks.
export function lowPlants(net, i, j, items, { entries = [], taken = () => false, trees = [] } = {}) {
  const result = []
  const x0 = i * size,
    z0 = j * size
  const parks = items.filter((f) => f.type === 'park' && f.w !== 2)
  const hard = paving(net, i, j, items)
  const crossings = net.fixtures(i, j).filter((q) => q.kind !== 'tree')
  function fits(x, z, wall) {
    if (Math.floor(x / size) !== i || Math.floor(z / size) !== j) return false
    if (entries.some((e) => Math.abs((x - e.x) * e.nz - (z - e.z) * e.nx) < 2 && Math.abs((x - e.x) * e.nx + (z - e.z) * e.nz) < 7)) return false
    if (crossings.some((q) => Math.hypot(q.x - x, q.z - z) < (q.kind === 'crossing' ? 5 : 2.2))) return false
    return !net.solid(x, z) && !net.contact(x, z, wall) && !hard(x, z, 0.45)
  }
  // Under the balconies the ground floor plants what it likes.
  for (const b of items) {
    if (!house(b) || b.h < 10.5) continue
    const { area, turn } = extent(b.pts)
    if (area < 170) continue
    for (let k = 0; k < b.pts.length; k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length],
        len = Math.hypot(q.x - p.x, q.z - p.z)
      if (len < 9 || len > 160 || spot(p.x, p.z, 41) > 0.62 || taken(b, k)) continue
      if (Math.max(p.x, q.x) < x0 - 2 || Math.min(p.x, q.x) > x0 + size + 2 || Math.max(p.z, q.z) < z0 - 2 || Math.min(p.z, q.z) > z0 + size + 2) continue
      const dx = (q.x - p.x) / len,
        dz = (q.z - p.z) / len,
        nx = dz * turn,
        nz = -dx * turn
      const mx = (p.x + q.x) / 2 + nx * 1.5,
        mz = (p.z + q.z) / 2 + nz * 1.5
      const near = net.nearest(mx, mz)
      // Shop fronts are on the main streets.
      if (near.d < near.edge.street.w / 2 + 9 && near.edge.street.w >= 6.6 && near.edge.street.en) continue
      if (vegetation(mx - east, mz - south) < 0.1) continue
      const cut = spot(p.x, p.z, 42) < 0.3,
        off = cut ? 1.75 : 1.55
      let left = 0
      for (let u = 1.6; u < len - 1.4; u += cut ? 2 : 1.5 + 1.7 * spot(p.x + u, p.z, 43)) {
        // Rests of a hedge, then a gap.
        const x = p.x + dx * u + nx * off,
          z = p.z + dz * u + nz * off
        if (cut ? chance(Math.floor(u / 9) + p.x) < 0.25 : spot(x, z, 44) < 0.3) continue
        if (!fits(x, z, 0.85)) continue
        if (cut) result.push([x, z, 0.8 + 0.14 * spot(p.x, p.z, 45), K.hedge, -Math.atan2(dz, dx)])
        else {
          const r = spot(x, z, 46)
          result.push([x, z, r < 0.18 ? 0.95 : 1 + 1.1 * spot(x, z, 47), r < 0.18 ? K.roses : K.bush, r * 6.28])
        }
        if (++left > 60) break
      }
    }
  }
  // A low hedge between the pavement and the lawn, and shrubs in groups along the
  // long roads, where the land behind the pavement is dry.
  for (const item of items) {
    // Under a bridge there is no pavement.
    if (item.type !== 'road' || item.w < 6.6 || !item.en || /bridge/i.test(item.en)) continue
    const long = alley(item)
    for (let k = 1; k < item.pts.length; k++) {
      const a = item.pts[k - 1],
        b = item.pts[k],
        len = Math.hypot(b.x - a.x, b.z - a.z)
      if (len < 8 || Math.max(a.x, b.x) < x0 - 12 || Math.min(a.x, b.x) > x0 + size + 12 || Math.max(a.z, b.z) < z0 - 12 || Math.min(a.z, b.z) > z0 + size + 12) continue
      const dx = (b.x - a.x) / len,
        dz = (b.z - a.z) / len
      if (long)
        for (const side of [-1, 1])
          for (let u = 1; u < len - 1; u += 2.1) {
            const s = u + 1.6 * spot(a.x + u, a.z, side + 55),
              deep = spot(a.x + u, a.z, side + 56),
              off = (item.w / 2 + look(item).reach + 1 + 2.4 * deep) * side
            const x = a.x + dx * s - dz * off,
              z = a.z + dz * s + dx * off
            // Groups of 10 to 20 metres with gaps between them.
            if (Math.sin(x * 0.19 + 1.7 * Math.sin(z * 0.11)) + Math.sin(z * 0.17) < 0.2 || !fits(x, z, 2.2)) continue
            const r = spot(x, z, 57)
            result.push([x, z, r < 0.14 ? 0.95 : 0.9 + 0.9 * r, r < 0.14 ? K.roses : K.bush, r * 40])
          }
      for (const side of [-1, 1])
        for (let u = 4; u < len - 4; u += 2) {
          if (spot(a.x + Math.floor(u / 24) * 7, a.z, side + 51) > 0.34 || u % 24 > 20) continue
          const off = (item.w / 2 + look(item).reach + 0.6) * side,
            x = a.x + dx * u - dz * off,
            z = a.z + dz * u + dx * off
          if (vegetation(x - east, z - south) < 0.2 || !fits(x, z, 2.6)) continue
          result.push([x, z, 0.72 + 0.16 * spot(a.x, a.z, side + 53), K.hedge, -Math.atan2(dz, dx)])
        }
    }
  }
  for (const [n, p] of parks.entries()) {
    const xs = p.pts.map((q) => q.x),
      zs = p.pts.map((q) => q.z)
    const u0 = Math.max(x0, Math.min(...xs)),
      u1 = Math.min(x0 + size, Math.max(...xs)),
      v0 = Math.max(z0, Math.min(...zs)),
      v1 = Math.min(z0 + size, Math.max(...zs))
    if (u1 <= u0 || v1 <= v0) continue
    const many = Math.min(26, ((u1 - u0) * (v1 - v0)) / 260)
    for (let k = 0; k < many; k++) {
      // Bushes stand in groups of three.
      const g = Math.floor(k / 3),
        x = u0 + chance(g + n * 31 + i) * (u1 - u0) + (chance(k + 0.4) - 0.5) * 4.6,
        z = v0 + chance(g + n * 17 + j + 0.7) * (v1 - v0) + (chance(k + 0.9) - 0.5) * 4.6
      if (!insidePolygon(p.pts, x, z) || !fits(x, z, 1.2)) continue
      const roses = chance(g + 0.2 + i) < 0.3
      result.push([x, z, roses ? 0.9 : 1.1 + 1.2 * chance(k + g), roses ? K.roses : K.bush, k])
    }
  }
  return result.filter(([x, z], k) => !trees.some((t) => Math.abs(t[0] - x) < 0.9 && Math.abs(t[1] - z) < 0.9) && result.findIndex((q) => Math.hypot(q[0] - x, q[1] - z) < 0.8) === k)
}

// What grows by itself: thickets on the slopes and along the Hrazdan, single bushes
// and dry stalks on open ground that nobody uses. [x, z, height, kind, angle].
// How much there is comes from the slope and from the summer picture.
const rising = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function steepness(x, z) {
  return Math.hypot(elevation(x + 5, z) - elevation(x - 5, z), elevation(x, z + 5) - elevation(x, z - 5)) / 10
}
export function wildPlants(net, i, j, items, { trees = [], entries = [] } = {}) {
  const result = [],
    step = 4.8,
    many = Math.floor(size / step)
  const parks = items.filter((f) => f.type === 'park' && f.w !== 2),
    campus = items.filter((f) => f.type === 'surface' && f.kind === 'campus')
  let hard
  for (let a = 0; a < many; a++)
    for (let b = 0; b < many; b++) {
      const x = (i + (a + spot(i * 31 + a, j * 17 + b, 61)) / many) * size,
        z = (j + (b + spot(i * 13 + a, j * 37 + b, 62)) / many) * size
      const luck = spot(x, z, 63),
        index = vegetation(x - east, z - south)
      // Thickets have a middle and an end, they are no even pattern.
      const patch = 0.5 + 0.5 * Math.sin(x * 0.061 + 1.7 * Math.sin(z * 0.043)) * Math.sin(z * 0.057 + 1.3 * Math.sin(x * 0.039))
      if (luck > 0.62) continue
      const slope = steepness(x, z),
        wild = rising(0.1, 0.26, slope)
      const thicket = wild * rising(0.2, 0.62, index) * (0.1 + 0.62 * patch),
        open = (1 - wild) * (0.03 + 0.12 * patch)
      if (luck > thicket + open + 0.03) continue
      const watered = parks.some((p) => insidePolygon(p.pts, x, z))
      if ((watered && wild < 0.5) || campus.some((p) => insidePolygon(p.pts, x, z))) continue
      hard ??= paving(net, i, j, items)
      const q = net.nearest(x, z)
      if (q.d < q.edge.street.w / 2 + 4.2 || net.solid(x, z) || net.contact(x, z, 7.5) || hard(x, z, 1.4) || designed(x, z)) continue
      // Where cars drove and stood for years nothing stands higher than the grass of the cracks.
      if (wild < 0.5 && onAsphalt(net, x, z, east, south)) continue
      if (entries.some((e) => Math.hypot(e.x - x, e.z - z) < 7) || trees.some((t) => Math.abs(t[0] - x) < 1.2 && Math.abs(t[1] - z) < 1.2)) continue
      const own = spot(x, z, 64)
      if (luck < thicket && own < 0.86) result.push([x, z, (1.1 + 1.9 * own) * (0.8 + 0.5 * index), K.scrub, own * 40])
      else if (own < 0.24 + 0.9 * index) result.push([x, z, 0.8 + 0.9 * spot(x, z, 65), K.bush, own * 40])
      else result.push([x, z, 0.45 + 0.55 * spot(x, z, 65), K.weeds, own * 40])
    }
  return result
}

// How green a lawn is under this point, from 0 to 1. For the tufts around the
// player. "patchy" makes the same thin places as the picture of the ground.
// "dry" says the same for the stalks on ground that nobody waters.
export function lawns(net, open = () => true) {
  const tiles = new Map()
  const at = (x, z) => {
    const i = Math.floor(x / size),
      j = Math.floor(z / size),
      key = i * 65536 + j
    let tile = tiles.get(key)
    if (!tile) {
      if (tiles.size > 12) tiles.clear()
      const items = net.features(i, j)
      const walls = []
      for (const b of items)
        if (b.type === 'block')
          for (let k = 0; k < b.pts.length; k++) {
            const p = b.pts[k],
              q = b.pts[(k + 1) % b.pts.length],
              dx = q.x - p.x,
              dz = q.z - p.z
            walls.push({
              x: p.x, z: p.z, dx, dz, length2: dx * dx + dz * dz || 1,
              x0: Math.min(p.x, q.x) - 2.4, x1: Math.max(p.x, q.x) + 2.4,
              z0: Math.min(p.z, q.z) - 2.4, z1: Math.max(p.z, q.z) + 2.4,
            })
          }
      tiles.set(key, (tile = { walls, hard: paving(net, i, j, items), parks: items.filter((f) => f.type === 'park' && f.w !== 2) }))
    }
    return tile
  }
  const inPark = (x, z) => at(x, z).parks.some((p) => insidePolygon(p.pts, x, z))
  const green = (x, z, patchy = 0) => {
    const tile = at(x, z)
    const index = Math.max(vegetation(x - east, z - south), onBank(x, z, net.lake) ? 0.4 : 0, onAlley(x, z) === 'lawn' || isWatered(x, z, false) || (isWatered(x, z) && inPark(x, z)) ? 0.46 : 0) + patchy
    if (index < 0.24 || onLakeStone(x, z, net.lake) || onAlley(x, z) === 'stone' || onApproach(x, z)) return 0
    const value = index + (tile.parks.some((p) => insidePolygon(p.pts, x, z)) ? 0.075 : 0)
    if (value < 0.315 || tile.hard(x, z, 0.12) || net.solid(x, z) || net.contact(x, z, 1.2) || !open(x, z) || onPlot(x, z) || onAsphalt(net, x, z, east, south)) return 0
    return Math.min(1, (value - 0.3) / 0.13)
  }
  green.dry = (x, z, patchy = 0) => {
    if (onAlley(x, z) || onApproach(x, z) || isWatered(x, z, false) || (isWatered(x, z) && inPark(x, z))) return 0
    // Nobody treads on the slopes, there the dry grass is thicker.
    const index = vegetation(x - east, z - south) + patchy + Math.min(0.14, steepness(x, z))
    if (index < 0.07 || onLakeStone(x, z, net.lake) || at(x, z).hard(x, z, 0.5) || net.solid(x, z) || net.contact(x, z, 2) || !open(x, z) || onPlot(x, z) || onAsphalt(net, x, z, east, south)) return 0
    return Math.min(1, (index - 0.05) / 0.3)
  }
  // Along the walls of a house the ground is trodden. Fences and
  // benches have walls too, but they do not make one.
  // Each patch tests thousands of points. Check bounds before doing
  // any projection and visit a second tile only within reach of its edge.
  function close(x, z, tile) {
    const walls = tile.walls
    for (let k = 0; k < walls.length; k++) {
      const w = walls[k]
      if (x < w.x0 || x > w.x1 || z < w.z0 || z > w.z1) continue
      const t = Math.max(0, Math.min(1, ((x - w.x) * w.dx + (z - w.z) * w.dz) / w.length2))
      if (Math.hypot(w.x + w.dx * t - x, w.z + w.dz * t - z) < 2.4) return true
    }
    return false
  }
  green.yard = (x, z) => {
    if (close(x, z, at(x, z))) return true
    const i = Math.floor(x / size), j = Math.floor(z / size)
    return (Math.floor((x + 2.4) / size) !== i && close(x, z, at(x + 2.4, z))) ||
      (Math.floor((x - 2.4) / size) !== i && close(x, z, at(x - 2.4, z))) ||
      (Math.floor((z + 2.4) / size) !== j && close(x, z, at(x, z + 2.4))) ||
      (Math.floor((z - 2.4) / size) !== j && close(x, z, at(x, z - 2.4)))
  }
  green.watered = (x, z) => onAlley(x, z) === 'lawn' || onBank(x, z, net.lake) || isWatered(x, z, false) || at(x, z).parks.some((p) => insidePolygon(p.pts, x, z)) && steepness(x, z) < 0.12
  return green
}
