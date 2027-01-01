// What stands between the houses: parked cars, garages, benches, washing lines,
// playgrounds, fences and gas pipes. A plan of one city tile, worked out when the
// tile is made. No browser code, so the tests can walk through the yards too.
//
// The free ground comes from the map: a grid of 80 cm squares knows houses, roads,
// pavements, paths, doors, water, parks, trees and everything the game has built by
// hand (yardKeep.json, made by tools/yardKeep.mjs). Every choice is drawn from the
// number of the tile, the street or the house, so a yard is the same on each visit.
import kept from './yardKeep.json' with { type: 'json' }
import { elevation } from './elevation.js'
import { inRavine as inGorge } from './gorgePlan.js'
import { lanes } from './junctions.js'
import { isStreet } from './roadPlan.js'
import { insidePolygon, size } from './streets.js'
import { calm } from './sightsouthGround.js'
import { cutClear, cutsAt } from './metroCuts.js'
import { lotsOf } from './sightsouthLots.js'
import { kerbPlan } from './carKerb.js'
import { bodies } from './carBodies.js'
import { lookOf, paintOf, pickCar, zoneAt } from './carMix.js'
import { simpleOf } from './yardCars.js'
import { inTheWay, lot as gameLot, toLot, toWorld } from './parkingGuyPlan.js'
import { grounds, inGrounds } from './weddingDay/places.js'
import { planLand } from './openLand.js'
import { openSurface } from './openLandMap.js'
import { onAsphalt } from './openLandGround.js'
import { yardThings } from './saryanStairPlan.js'

const step = 0.8,
  margin = 12,
  count = Math.round((size + 2 * margin) / step)
export const bits = {
  house: 1,
  road: 2,
  path: 4,
  keep: 8,
  mine: 16,
  // Where the game's pedestrians walk: up to 2.6 m beside every road.
  walk: 32,
  // The street side of a main street belongs to the pavement.
  front: 64,
  lot: 128,
  tree: 256,
  door: 512,
  // Paved by hand (src/living): no beds, sand or blocks lie there.
  slabs: 1024,
}
const { house, road, path, keep, mine, walk, front, lot, tree, door, slabs } = bits
const anything = house | road | path | keep | mine | walk | front | lot | tree | door

// Repeatable numbers between 0 and 1.
export function dice(a, b = 0) {
  let s = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const at = (x, z, n = 0) => dice(Math.round(x * 7) + n * 7919, Math.round(z * 7))()
const chance = (list, r) => {
  let total = 0
  for (const [, w] of list) total += w
  r *= total
  for (const [value, w] of list) if ((r -= w) <= 0) return value
  return list[0][0]
}

const keepRows = new Map(
  kept.rows.map(([z, ...runs]) => {
    const spans = []
    let u = kept.west
    for (let k = 0; k < runs.length; k += 2) {
      u += runs[k]
      spans.push([u * kept.cell, (u + runs[k + 1]) * kept.cell])
      u += runs[k + 1]
    }
    return [z, spans]
  }),
)
// Tiles whose courts, sand boxes and garages have just been put on the map. The grass
// that was sown there before must look again, see streetTrees.js.
export const furnished = []
export function designed(x, z) {
  // The five spaces of the parking guy, his own place and the drivers' way in.
  if (Math.abs(x - gameLot.x) < 20 && Math.abs(z - gameLot.z) < 20 && inTheWay(toLot(x, z))) return true
  // The metro: its stairs, and the open line south of the centre.
  if (cutClear(x, z, 0)) return true
  if (inGrounds(x, z)) return true
  return (keepRows.get(Math.floor(z / kept.cell)) ?? []).some(([a, b]) => x >= a && x < b)
}

const homes = new Set(['yes', 'house', 'detached', 'semidetached_house', 'terrace', 'residential', 'outbuilding', undefined])
const flats = new Set(['yes', 'apartments', 'apartment', 'residential', 'dormitory', 'house', undefined])
const area = (pts) => {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    s += a.x * b.z - b.x * a.z
  }
  return Math.abs(s / 2)
}
// No sand heaps beside a church or a school.
const quiet = new Set(['church', 'cathedral', 'chapel', 'religious', 'monastery', 'school', 'kindergarten', 'university', 'college', 'hospital', 'clinic', 'theatre', 'museum', 'hotel', 'government', 'public', 'civic', 'stadium', 'train_station'])
const kinds = new WeakMap()
// 'flats', 'home', 'garage' or 'other'.
export function kindOf(b) {
  let kind = kinds.get(b)
  if (kind) return kind
  const use = b.profile?.use,
    a = area(b.pts)
  kind =
    b.custom || b.curb
      ? 'other'
      : use === 'garage' || use === 'garages'
        ? 'garage'
        : flats.has(use) && b.h >= 10.4 && a > 140
          ? 'flats'
          : homes.has(use) && b.h < 9.6 && a > 24 && a < 420
            ? 'home'
            : 'other'
  kinds.set(b, kind)
  return kind
}
export const isMain = (street) => street.w >= 7 || (street.w >= 6 && !!street.en && /Avenue|Highway|Ring Road|Tunnel/.test(street.en))

const shopRows = new WeakMap()
function shopsOf(net, key, east, south) {
  let rows = shopRows.get(net.blocks ?? net)
  if (!rows) {
    shopRows.set(net.blocks ?? net, (rows = new Map()))
    for (const [, x, z, nx, nz, width] of net.data?.shops ?? []) {
      const q = { x: east + x / 10, z: south + z / 10, nx, nz, width }
      const k = Math.floor(q.x / size) * 2000 + Math.floor(q.z / size)
      if (!rows.has(k)) rows.set(k, [])
      rows.get(k).push(q)
    }
  }
  return rows.get(key) ?? []
}

// The ground of one tile and 12 m around it.
export class Ground {
  constructor(i, j) {
    this.x = i * size - margin
    this.z = j * size - margin
    this.left = i * size + 0.45
    this.right = (i + 1) * size - 0.45
    this.top = j * size + 0.45
    this.bottom = (j + 1) * size - 0.45
    this.cells = new Uint16Array(count * count)
  }
  at(x, z) {
    const i = Math.floor((x - this.x) / step),
      j = Math.floor((z - this.z) / step)
    return i < 0 || j < 0 || i >= count || j >= count ? anything : this.cells[j * count + i]
  }
  owns(x, z) {
    return x > this.left && x < this.right && z > this.top && z < this.bottom
  }
  row(j, from, to, bit) {
    const a = Math.max(0, Math.ceil((from - this.x) / step - 0.5)),
      b = Math.min(count - 1, Math.floor((to - this.x) / step - 0.5))
    for (let k = j * count + a, end = j * count + b; k <= end; k++) this.cells[k] |= bit
  }
  rows(z0, z1) {
    return [Math.max(0, Math.ceil((z0 - this.z) / step - 0.5)), Math.min(count - 1, Math.floor((z1 - this.z) / step - 0.5))]
  }
  fill(pts, bit) {
    let lo = Infinity,
      hi = -Infinity
    for (const p of pts) {
      if (p.z < lo) lo = p.z
      if (p.z > hi) hi = p.z
    }
    const [from, to] = this.rows(lo, hi)
    const cuts = []
    for (let j = from; j <= to; j++) {
      const z = this.z + (j + 0.5) * step
      cuts.length = 0
      for (let k = 0, l = pts.length - 1; k < pts.length; l = k++) {
        const a = pts[k],
          b = pts[l]
        if (a.z > z !== b.z > z) cuts.push(((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x)
      }
      cuts.sort((a, b) => a - b)
      for (let k = 1; k < cuts.length; k += 2) this.row(j, cuts[k - 1], cuts[k], bit)
    }
  }
  // A straight band with square ends, r to either side.
  band(ax, az, bx, bz, r, bit, extend = r) {
    if (
      Math.max(ax, bx) + r < this.x ||
      Math.min(ax, bx) - r > this.x + count * step ||
      Math.max(az, bz) + r < this.z ||
      Math.min(az, bz) - r > this.z + count * step
    )
      return
    const l = Math.hypot(bx - ax, bz - az)
    if (l < 0.01) return this.disc(ax, az, r, bit)
    const nx = (bx - ax) / l,
      nz = (bz - az) / l
    const reach = Math.abs(nx) * r + Math.abs(nz) * extend
    const [from, to] = this.rows(Math.min(az, bz) - reach, Math.max(az, bz) + reach)
    for (let j = from; j <= to; j++) {
      const dz = this.z + (j + 0.5) * step - az
      let lo = -Infinity,
        hi = Infinity
      // along = dx*nx + dz*nz between -extend and l + extend, across = dx*nz - dz*nx
      if (Math.abs(nx) > 1e-6) {
        const p = (-extend - dz * nz) / nx,
          q = (l + extend - dz * nz) / nx
        lo = Math.min(p, q)
        hi = Math.max(p, q)
      } else if (dz * nz < -extend || dz * nz > l + extend) continue
      if (Math.abs(nz) > 1e-6) {
        const p = (-r + dz * nx) / nz,
          q = (r + dz * nx) / nz
        lo = Math.max(lo, Math.min(p, q))
        hi = Math.min(hi, Math.max(p, q))
      } else if (Math.abs(dz * nx) > r) continue
      if (hi > lo) this.row(j, ax + lo, ax + hi, bit)
    }
  }
  disc(x, z, r, bit) {
    const [from, to] = this.rows(z - r, z + r)
    for (let j = from; j <= to; j++) {
      const dz = this.z + (j + 0.5) * step - z,
        w = Math.sqrt(Math.max(0, r * r - dz * dz))
      this.row(j, x - w, x + w, bit)
    }
  }
  // Is a rectangle free of these bits? Its middle, half sizes and the turn of its
  // long side, as three.js turns a thing around Y.
  fits(x, z, hw, hd, c, s, mask, need = 0) {
    const n = Math.max(1, Math.ceil((2 * hw) / 0.75)),
      m = Math.max(1, Math.ceil((2 * hd) / 0.75))
    for (let k = 0; k <= n; k++) {
      const u = -hw + (2 * hw * k) / n
      for (let l = 0; l <= m; l++) {
        const v = -hd + (2 * hd * l) / m
        const X = x + u * c + v * s,
          Z = z - u * s + v * c
        if (!this.owns(X, Z)) return false
        const g = this.at(X, Z)
        if (g & mask || (g & need) !== need) return false
      }
    }
    return true
  }
  take(x, z, hw, hd, c, s, bit = mine) {
    this.band(x - (hw - 0.01) * c, z + (hw - 0.01) * s, x + (hw - 0.01) * c, z - (hw - 0.01) * s, hd, bit, 0.01)
  }
}

// The nearest house of every free square, spread outwards from the walls.
function neighbours(g, blocks) {
  const label = new Int16Array(count * count).fill(-1),
    far = new Float32Array(count * count).fill(99)
  const seen = new Ground(0, 0)
  for (const [n, b] of blocks.entries()) {
    seen.x = g.x
    seen.z = g.z
    let lo = Infinity,
      hi = -Infinity
    for (const p of b.pts) {
      lo = Math.min(lo, p.z)
      hi = Math.max(hi, p.z)
    }
    const [from, to] = seen.rows(lo, hi)
    const row = seen.row
    seen.row = (j, a, c) => {
      const i0 = Math.max(0, Math.ceil((a - g.x) / step - 0.5)),
        i1 = Math.min(count - 1, Math.floor((c - g.x) / step - 0.5))
      for (let k = j * count + i0; k <= j * count + i1; k++) {
        label[k] = n
        far[k] = 0
      }
    }
    if (to >= from) seen.fill(b.pts, 0)
    seen.row = row
  }
  const q = step,
    r = step * Math.SQRT2
  for (let k = count + 1; k < count * count; k++) {
    let d = far[k],
      n = label[k]
    if (d === 0) continue
    if (far[k - 1] + q < d) (d = far[k - 1] + q), (n = label[k - 1])
    if (far[k - count] + q < d) (d = far[k - count] + q), (n = label[k - count])
    if (far[k - count - 1] + r < d) (d = far[k - count - 1] + r), (n = label[k - count - 1])
    if (far[k - count + 1] + r < d) (d = far[k - count + 1] + r), (n = label[k - count + 1])
    far[k] = d
    label[k] = n
  }
  for (let k = count * count - count - 2; k >= 0; k--) {
    let d = far[k],
      n = label[k]
    if (d === 0) continue
    if (far[k + 1] + q < d) (d = far[k + 1] + q), (n = label[k + 1])
    if (far[k + count] + q < d) (d = far[k + count] + q), (n = label[k + count])
    if (far[k + count + 1] + r < d) (d = far[k + count + 1] + r), (n = label[k + count + 1])
    if (far[k + count - 1] + r < d) (d = far[k + count - 1] + r), (n = label[k + count - 1])
    far[k] = d
    label[k] = n
  }
  return (x, z) => {
    const i = Math.floor((x - g.x) / step),
      j = Math.floor((z - g.z) / step)
    if (i < 0 || j < 0 || i >= count || j >= count) return { d: 99, b: null }
    const k = j * count + i
    return { d: far[k], b: blocks[label[k]] ?? null }
  }
}

// The cars that stand at the kerbs of a tile.
const rows = new WeakMap()
export function kerbCars(net, i, j) {
  if (!rows.has(net.blocks ?? net)) rows.set(net.blocks ?? net, kerbPlan(net))
  const plan = rows.get(net.blocks ?? net),
    edges = new Set()
  for (let x = 0; x <= size; x += 48) for (let z = 0; z <= size; z += 48) for (const e of net.near(i * size + x, j * size + z)) edges.add(e)
  return [...edges].flatMap((e) => plan.spots(e)).filter((q) => q.x > i * size - margin && q.x < (i + 1) * size + margin && q.z > j * size - margin && q.z < (j + 1) * size + margin)
}

// The first layout uses the trees and street furniture actually present.
// A radius of at most 1.1 m covers at most three rows and columns on
// this 0.8 m grid. Save the first cell and nine bits per disc, without
// retaining the models, geometry, or a reference to the street network.
export function yardSpace(g, wood, stuff) {
  const records = []
  function disc(x, z, radius, kind) {
    const [first,last] = g.rows(z - radius, z + radius)
    const origin = Math.max(0, Math.ceil((x - radius - g.x) / step - 0.5))
    let mask = 0
    for (let j = first; j <= last; j++) {
      const dz = g.z + (j + 0.5) * step - z
      const w = Math.sqrt(Math.max(0, radius * radius - dz * dz))
      const a = Math.max(0, Math.ceil((x - w - g.x) / step - 0.5))
      const b = Math.min(count - 1, Math.floor((x + w - g.x) / step - 0.5))
      for (let i = a; i <= b; i++) mask |= 1 << (3 * (j - first) + i - origin)
    }
    if (mask) records.push((first * count + origin) | (mask << 16) | (kind === keep ? 1 << 25 : 0))
  }
  for (const [x,z] of wood) disc(x,z,1.1,tree)
  for (const [x,z] of wood.low ?? []) disc(x,z,1.1,tree)
  for (const q of stuff) disc(q.x,q.z,1,keep)
  return new Uint32Array(records)
}

export function coverYard(g, records) {
  for (const record of records) {
    const start = record & 65535
    const kind = record & (1 << 25) ? keep : tree
    let mask = (record >>> 16) & 511
    for (let k = 0; mask; k++, mask >>>= 1)
      if (mask & 1) g.cells[start + (k % 3) + Math.floor(k / 3) * count] |= kind
  }
}

// wood: trees, with hedges and bushes in wood.low. stuff: lamps, benches, poles.
export function survey(net, i, j, wood, stuff, east, south, strips = []) {
  const g = new Ground(i, j)
  const items = net.features(i, j)
  const blocks = items.filter((f) => f.type === 'block' && f.pts?.length > 2)
  const streets = items.filter((f) => f.type === 'road')
  // Car parks known only by their lanes, and the islands of all of them.
  for (const l of lotsOf(net, i, j)) {
    if (!l.mapped) g.fill(l.pts, lot)
    for (const q of l.islands) g.band(q.x - l.nx * q.hu, q.z - l.nz * q.hu, q.x + l.nx * q.hu, q.z + l.nz * q.hu, q.hv, keep, 0)
  }
  for (const f of items) {
    if (f.type === 'surface' && f.kind === 'walk' && openSurface(f)) continue
    if (f.type === 'surface') g.fill(f.pts, f.kind === 'lot' ? lot : keep)
    // Small lawns between houses are part of the yard, real parks are not.
    else if (f.type === 'park' && (f.w === 2 || area(f.pts) > 2200)) g.fill(f.pts, keep)
    else if (f.type === 'path' || f.type === 'driveway')
      for (let k = 1; k < f.pts.length; k++)
        g.band(f.pts[k - 1].x, f.pts[k - 1].z, f.pts[k].x, f.pts[k].z, f.w / 2 + 0.75, path)
  }
  for (const f of streets) {
    const main = isMain(f)
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k]
      if (main) g.band(a.x, a.z, b.x, b.z, f.w / 2 + 9, front)
      g.band(a.x, a.z, b.x, b.z, f.w / 2 + 2.6, walk)
      g.band(a.x, a.z, b.x, b.z, f.w / 2 + 0.3, road)
    }
  }
  // The strips of the streets rebuilt from photos: their courts and gardens stay
  // free, unless a strip keeps the furniture that stood there before.
  for (const { from, to, width, pave, keep: stay = [] } of strips) {
    if (pave) g.band(...from, ...to, width / 2, slabs, 0)
    if (stay.includes('furniture')) continue
    g.band(...from, ...to, width / 2, keep, 0)
    for (const end of [from, to]) g.disc(...end, width / 2, keep)
  }
  // Where a car stands at the kerb there is no room for a second one.
  for (const q of kerbCars(net, i, j)) {
    const l = bodies[q.body].long / 2 + 0.3,
      dx = Math.sin(q.yaw) * l,
      dz = Math.cos(q.yaw) * l
    g.band(q.x - dx, q.z - dz, q.x + dx, q.z + dz, 1.15, keep, 0)
  }
  for (const [u, v, r] of calm) if (Math.abs(u - g.x - 84) < r + 90 && Math.abs(v - g.z - 84) < r + 90) g.disc(u, v, r, keep)
  for (const q of grounds) if (Math.abs(q.x - g.x - 84) < q.reach + 90 && Math.abs(q.z - g.z - 84) < q.reach + 90) g.disc(q.x, q.z, q.reach, keep)
  if (Math.abs(gameLot.x - g.x - 84) < 120 && Math.abs(gameLot.z - g.z - 84) < 120) {
    const a = toWorld(0, -6),
      b = toWorld(0, 15)
    g.band(a.x, a.z, b.x, b.z, 9.5, keep, 0)
  }
  const zone = Math.floor((g.z + 1) / kept.cell)
  for (let k = zone; k * kept.cell < g.z + count * step; k++)
    for (const [a, b] of keepRows.get(k) ?? []) {
      if (b < g.x || a > g.x + count * step) continue
      const [from, to] = g.rows(k * kept.cell, (k + 1) * kept.cell)
      for (let r = from; r <= to; r++) g.row(r, a, b, keep)
    }
  // Nobody's yard: the stairs of the metro and its open line. Hardly any tile has them.
  if (cutsAt(g.x + 84, g.z + 84, 120))
    for (let n = 0; n < g.cells.length; n++) if (cutClear(g.x + ((n % count) + 0.5) * step, g.z + (Math.floor(n / count) + 0.5) * step, 0.4)) g.cells[n] |= keep
  const out = ({ x, z, nx, nz }, length, r) => g.band(x, z, x + nx * length, z + nz * length, r, door, 0)
  for (const b of blocks) {
    g.fill(b.pts, house)
    const p = b.profile
    for (const q of p?.entrances ?? []) if (Number.isFinite(q.nx)) out(q, 8, 1.4)
    if (p?.gate) out(p.gate, 9, 1.4)
    if (p?.door) out(p.door, 9, 1.4)
  }
  for (const q of shopsOf(net, i * 2000 + j, east, south)) out(q, 6, q.width / 2)
  for (const q of net.fixtures(i, j))
    g.disc(q.x, q.z, q.kind === 'crossing' ? 5 : q.kind === 'bus_stop' ? 6 : q.kind === 'tree' ? 1.1 : 1.7, q.kind === 'tree' ? tree : keep)
  if (net.placements) {
    const key = 'yard:' + (i * 2000 + j)
    let hint = net.placements.take(key)
    if (!hint) {
      const cells = yardSpace(g, wood, stuff)
      hint = { cells, byteLength: 192 + cells.byteLength }
      net.placements.put(key, hint)
    }
    coverYard(g, hint.cells)
  } else {
    for (const [x, z] of wood) g.disc(x, z, 1.1, tree)
    for (const [x, z] of wood.low ?? []) g.disc(x, z, 1.1, tree)
    for (const q of stuff) g.disc(q.x, q.z, 1, keep)
  }
  return { g, items, blocks, streets, near: neighbours(g, blocks) }
}

const turn = (yaw) => [Math.cos(yaw), Math.sin(yaw)]
const rise = (x, z, hw, hd, c, s) => {
  const h = [
    elevation(x + hw * c + hd * s, z - hw * s + hd * c),
    elevation(x - hw * c + hd * s, z + hw * s + hd * c),
    elevation(x + hw * c - hd * s, z - hw * s - hd * c),
    elevation(x - hw * c - hd * s, z + hw * s - hd * c),
  ]
  return { low: Math.min(...h), high: Math.max(...h) }
}
// The direction of the wall nearest to a point, as a turn around Y in which the
// thing's back (-z) looks at the wall.
function wallTurn(b, x, z) {
  let best = Infinity,
    yaw = 0
  for (let k = 0; k < b.pts.length; k++) {
    const a = b.pts[k],
      d = b.pts[(k + 1) % b.pts.length]
    const dx = d.x - a.x,
      dz = d.z - a.z,
      l2 = dx * dx + dz * dz
    if (l2 < 9) continue
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2))
    const ox = x - a.x - t * dx,
      oz = z - a.z - t * dz,
      q = ox * ox + oz * oz
    if (q < best) {
      best = q
      const l = Math.sqrt(l2)
      let nx = dz / l,
        nz = -dx / l
      if (nx * ox + nz * oz < 0) (nx = -nx), (nz = -nz)
      yaw = Math.atan2(nx, nz)
    }
  }
  return yaw
}

// Everything on one tile. wood and stuff already stand there.
export function planYard(net, i, j, wood = [], stuff = [], east = -6000, south = 3000, strips = []) {
  const plan = { i, j, cars: [], things: [], fences: [], pipes: [], solids: [], floors: [] }
  if (i * size > -1400) return plan
  const { g, items, blocks, streets, near } = survey(net, i, j, wood, stuff, east, south, strips)
  const roll = dice(i * 7919 + 13, j * 104729 + 7)
  const solid = (x, z, hw, hd, yaw, height) =>
    plan.solids.push({ x, z, w: hw, d: hd, angle: -yaw, top: elevation(x, z) + height })

  function car(x, z, yaw, mask, need = 0, pad = 0.18) {
    if (inGorge(x, z)) return false
    const [c, s] = turn(yaw)
    // The same rules as at the kerbs. A big car that does not fit gives way to a small one.
    const n = (Math.round(x * 20) * 7919 + Math.round(z * 20) * 104729) | 0,
      place = zoneAt(x, z)
    const room = (q) => g.fits(x, z, bodies[q.body].wide / 2 + pad, bodies[q.body].long / 2 + pad, c, s, mask, need)
    let look = pickCar(n, place, { parked: true })
    if (!room(look) && !room((look = lookOf(place === 'centre' || at(x, z, 3) < 0.5 ? 'tiida' : 'astra', n)))) return false
    const { wide: w, long: l, high } = bodies[look.body]
    const ground = rise(x, z, w / 2, l / 2, c, s)
    if (ground.high - ground.low > 0.95) return false
    // Nobody parks to the centimetre.
    const a = yaw + (at(x, z, 5) - 0.5) * 0.07 + (at(x, z, 6) < 0.28 ? Math.PI : 0)
    // Twins side by side look like a mistake.
    const twin = () => plan.cars.some((c) => c.look.body === look.body && c.look.color === look.color && Math.hypot(c.x - x, c.z - z) < 14)
    for (let k = 0; k < 30 && twin() && !look.cab && !look.music; k++) look.color = paintOf(look.body, at(x, z, 40 + k), at(x, z, 80 + k))
    plan.cars.push({ x, z, yaw: a, type: simpleOf(look.body), tone: look.color, look, solid: plan.solids.length })
    g.take(x, z, w / 2 + 0.3, l / 2 + 0.3, c, s)
    solid(x, z, w / 2 - 0.06, l / 2 - 0.08, yaw, high - 0.05)
    return true
  }

  // Another road crosses the kerb here.
  const crossed = (f, x, z) =>
    net.near(x, z).some((e) => {
      if (e.street === f) return false
      const q = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - q * e.nx, z - e.a.z - q * e.nz) < e.street.w / 2 + 3
    })

  // How far a place is from the middle of a road.
  const crossing = (o, x, z) => {
    const t = Math.max(0, Math.min(o.length, (x - o.a.x) * o.nx + (z - o.a.z) * o.nz))
    return Math.hypot(x - o.a.x - t * o.nx, z - o.a.z - t * o.nz)
  }

  // How far from the middle the last lane on this side runs. It stays free.
  const laneBeside = (f, side) => Math.max(0, ...lanes(f, 1).map((q) => q * side), ...(f.one ? [] : lanes(f, -1).map((q) => -q * side)))

  // 1. Car parks: some of the painted bays are taken.
  for (const l of lotsOf(net, i, j)) {
    const across = Math.atan2(-l.nz, l.nx),
      along = Math.atan2(l.nx, l.nz)
    for (const q of l.stalls) if (g.owns(q.x, q.z) && at(q.x, q.z, 1) < l.share) car(q.x, q.z, q.along ? along : across, house | road | path | keep | mine | tree | door, lot, -0.12)
  }

  // 2. The cars at the kerbs come from carKerb.js. Their places are taken already, see survey().

  // The free squares by the house they belong to.
  const yards = new Map()
  for (let z = g.top + 0.8; z < g.bottom; z += 1.6)
    for (let x = g.left + 0.8; x < g.right; x += 1.6) {
      if (g.at(x, z) & (anything & ~lot)) continue
      const { b, d } = near(x, z)
      if (!b || d > 30) {
        if (!yards.has(null)) yards.set(null, [])
        yards.get(null).push([x, z, d])
        continue
      }
      if (d < 1.2) continue
      if (!yards.has(b)) yards.set(b, [])
      yards.get(b).push([x, z, d])
    }
  const firm = anything & ~lot & ~walk

  const earthy = new Set(['bed', 'sand', 'flowers', 'blocks'])
  // One thing with its footprint. hw, hd: half sizes, room: free ground around it.
  function put(kind, x, z, yaw, hw, hd, { room = 0.5, mask = anything, height = 0, solids, floor, steep = 0.14, look = 0 } = {}) {
    if (inGorge(x, z)) return false
    const [c, s] = turn(yaw)
    if (!g.fits(x, z, hw + room, hd + room, c, s, earthy.has(kind) ? mask | slabs : mask)) return false
    const ground = rise(x, z, hw, hd, c, s)
    if (ground.high - ground.low > steep * 2 * Math.max(hw, hd) + 0.06) return false
    plan.things.push({ kind, x, z, yaw, hw, hd, look, low: ground.low, high: ground.high })
    g.take(x, z, hw + room * 0.6, hd + room * 0.6, c, s)
    const list = solids ?? (height ? [[0, 0, hw, hd, height]] : [])
    for (const [u, v, a, b, h] of list) solid(x + u * c + v * s, z - u * s + v * c, a, b, yaw, h)
    // A slab just below the ground. Nobody can bump into it, but the grass around the
    // player asks for solid ground at height 0 and leaves this place out. That helps only
    // where the city lies higher than 0: on its flat part a walker asks the same question.
    if (floor) {
      const [u, v, a, b] = floor
      plan.floors.push({ x: x + u * c + v * s, z: z - u * s + v * c, w: a, d: b, angle: -yaw, top: ground.low - 0.3 })
    }
    return true
  }
  // The yard above the Saryan steps is arranged by hand, see saryanStairPlan.js.
  for (const [kind, x, z, yaw] of yardThings) {
    if (!g.owns(x, z)) continue
    const mask = house | road | path | tree | door
    if (kind === 'car') car(x, z, yaw, mask, 0, 0.05)
    else if (kind === 'table') put(kind, x, z, yaw, 1.05, 1, { room: 0.1, mask, steep: 0.3, solids: [[0, 0, 0.85, 0.36, 0.76], [0, -0.8, 0.95, 0.17, 0.45], [0, 0.8, 0.95, 0.17, 0.45]] })
    else if (kind === 'line') put(kind, x, z, yaw, 1.9, 0.5, { room: 0.1, mask, steep: 0.3, look: 7, solids: [[-1.9, 0, 0.06, 0.06, 2.1], [1.9, 0, 0.06, 0.06, 2.1]] })
    else if (kind === 'bins') put(kind, x, z, yaw, 2, 0.95, { room: 0.05, mask, steep: 0.3, look: 3, height: 1.25 })
    else put(kind, x, z, yaw, 0.95, 0.28, { room: 0.1, mask, steep: 0.3, height: 0.45, look: 5 })
  }
  // A few tries on the free ground of one house.
  function search(list, tries, r, test) {
    for (let k = 0; k < tries; k++) {
      const q = list[Math.floor(r() * list.length)]
      if (q && test(q[0], q[1], q[2])) return true
    }
    return false
  }

  // A row of iron garages, doors to the open side, with room to drive in.
  function garages(list, r, facing, least) {
    return search(list, 10, r, (x, z, d) => {
      if (d < least) return false
      const yaw = facing(x, z) + (r() < 0.7 ? Math.PI : Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI))
      const [c, s] = turn(yaw)
      for (const n of [9, 7, 5, 4, 3]) {
        const hw = n * 1.56
        if (!g.fits(x, z, hw + 0.4, 3.1, c, s, anything)) continue
        if (!g.fits(x + 5.2 * s, z + 5.2 * c, hw, 2.2, c, s, house | keep | mine | tree)) continue
        const row = []
        for (let k = 0; k < n; k++) {
          const u = (k - (n - 1) / 2) * 3.12
          row.push({ X: x + u * c, Z: z - u * s, ...rise(x + u * c, z - u * s, 1.5, 2.8, c, s) })
        }
        if (row.some((q) => q.high - q.low > 1.3)) continue
        // Each stands level on its own, so the row can step up a slope.
        for (const { X, Z, low, high } of row) {
          plan.things.push({ kind: 'garage', x: X, z: Z, yaw, hw: 1.5, hd: 2.85, look: Math.floor(at(X, Z) * 997), low, high })
          solid(X, Z, 1.55, 2.85, yaw, high - elevation(X, Z) + 2.4)
        }
        g.take(x, z, hw + 0.5, 3.4, c, s)
        g.take(x + 5 * s, z + 5 * c, hw, 2, c, s, path)
        return true
      }
      return false
    })
  }

  // 3. Yards of the blocks of flats.
  for (const [b, list] of yards) {
    if (!b || kindOf(b) !== 'flats') continue
    const r = dice(b.id | 0, i * 31 + j)
    const free = list.length * 2.56
    const facing = (x, z) => wallTurn(b, x, z)
    // Carpets are beaten in the yard, never on the pavement of a street.
    const behind = (x, z) => net.near(x, z).every((o) => o.street.w < 6 || !o.street.en || crossing(o, x, z) > o.street.w / 2 + 9)
    if (free > 420 && r() < 0.62) for (let row = 0; row < (free > 1500 ? 2 : 1); row++) garages(list, r, facing, 7)
    // A cage for football, where the yard is large.
    if (free > 1300 && r() < 0.5)
      search(list, 14, r, (x, z, d) => d > 9 && put('cage', x, z, facing(x, z) + (r() < 0.5 ? 0 : Math.PI / 2), 6.6, 11.2, {
        room: 0.8, steep: 0.035, look: Math.floor(r() * 100),
        floor: [0, 0, 6.6, 11.2],
        // Open doors in the middle of one long side, on both ends of it.
        solids: [[0, 11.2, 6.6, 0.05, 3], [0, -11.2, 6.6, 0.05, 3], [6.6, 0, 0.05, 11.2, 3], [-6.6, 6.3, 0.05, 4.9, 3], [-6.6, -6.3, 0.05, 4.9, 3]],
      }))
    if (free > 260 && r() < 0.8)
      search(list, 12, r, (x, z, d) => d > 5 && put('playground', x, z, facing(x, z), 5.2, 3.7, {
        room: 0.7, steep: 0.09, look: Math.floor(r() * 100), floor: [1.9, 2.65, 1.3, 0.75],
        solids: [[-3.2, -0.2, 0.75, 1.7, 1.2], [-3.2, 1.6, 0.35, 0.9, 0.5], [0.6, 0, 0.07, 0.07, 2.2], [4.0, 0, 0.07, 0.07, 2.2], [1.9, 2.8, 1.3, 0.12, 0.45]],
      }))
    if (free > 160 && r() < 0.55)
      search(list, 10, r, (x, z, d) => d > 3.4 && put('pavilion', x, z, facing(x, z), 2.1, 1.7, {
        room: 0.8, look: Math.floor(r() * 100), steep: 0.09,
        solids: [[-1.9, -1.5, 0.08, 0.08, 2.4], [1.9, -1.5, 0.08, 0.08, 2.4], [-1.9, 1.5, 0.08, 0.08, 2.4], [1.9, 1.5, 0.08, 0.08, 2.4], [0, 0, 0.95, 0.42, 0.76], [0, -1.15, 1.1, 0.18, 0.46], [0, 1.15, 1.1, 0.18, 0.46]],
      }))
    for (let k = 0; k < 1 + free / 700 && k < 3; k++)
      search(list, 8, r, (x, z, d) => d > 3 && d < 16 && put('table', x, z, facing(x, z) + (r() - 0.5) * 0.3, 1.05, 1.0, {
        look: Math.floor(r() * 100), solids: [[0, 0, 0.85, 0.36, 0.76], [0, -0.8, 0.95, 0.17, 0.45], [0, 0.8, 0.95, 0.17, 0.45]],
      }))
    for (let k = 0; k < 1 + free / 420 && k < 4; k++)
      search(list, 8, r, (x, z, d) => {
        if (d < 2.4 || d > 16) return false
        const long = 2.6 + r() * 2.2
        return put('line', x, z, facing(x, z) + (r() < 0.75 ? 0 : Math.PI / 2), long, 0.62, {
          look: Math.floor(r() * 1000), steep: 0.2, room: 0.4,
          solids: [[-long, 0, 0.07, 0.07, 2.1], [long, 0, 0.07, 0.07, 2.1]],
        })
      })
    if (r() < 0.35)
      search(list, 6, r, (x, z, d) => d > 4 && d < 18 && behind(x, z) && put('beater', x, z, facing(x, z) + (r() - 0.5) * 0.4, 1.15, 0.1, {
        room: 0.8, look: Math.floor(r() * 100), solids: [[-1.1, 0, 0.06, 0.06, 1.9], [1.1, 0, 0.06, 0.06, 1.9]],
      }))
    for (let k = 0; k < 1 + free / 500 && k < 4; k++)
      search(list, 6, r, (x, z, d) => d > 2.2 && d < 14 && put('bench', x, z, facing(x, z), 0.95, 0.28, { height: 0.45, look: Math.floor(r() * 100) }))
    // Beds with tyres or low borders that a neighbour looks after.
    for (let k = 0; k < 2; k++)
      if (r() < 0.6)
        search(list, 5, r, (x, z, d) => d > 1.6 && d < 5 && put('flowers', x, z, facing(x, z), 1.3 + r(), 0.6, { room: 0.2, look: Math.floor(r() * 100), steep: 0.2 }))
    if (r() < 0.12)
      search(list, 5, r, (x, z, d) => d > 3 && put('sand', x, z, r() * 6.3, 1.7, 1.5, { room: 0.4, height: 0.7, look: Math.floor(r() * 100) }))
  }

  // 4. Containers stand where the lorry reaches them, at a yard drive.
  const bins = []
  // 5. Cars along the yard drives, on one side only: the other side stays for walking.
  for (const f of streets) {
    // Nobody stops on the avenues. Small streets are full on one side.
    if (f.w > 8.4 || (isMain(f) && /Avenue|Highway|Tunnel|Republic/.test(f.en ?? ''))) continue
    const seed = at(f.pts[0].x, f.pts[0].z, 9)
    const side = seed < 0.5 ? -1 : 1
    // On a street with kerbs one stands with two wheels up, half on the pavement.
    const kerb = isStreet(f),
      aside = kerb ? Math.max(f.w / 2 + 0.42, laneBeside(f, side) + 2.1) : f.w / 2 + 1.12
    const nose = !kerb && (seed * 7.3) % 1 < 0.55
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k]
      if (
        Math.max(a.x, b.x) < g.left - 8 || Math.min(a.x, b.x) > g.right + 8 ||
        Math.max(a.z, b.z) < g.top - 8 || Math.min(a.z, b.z) > g.bottom + 8
      )
        continue
      const l = Math.hypot(b.x - a.x, b.z - a.z),
        nx = (b.x - a.x) / l,
        nz = (b.z - a.z) / l
      const start = a.links?.length > 2 ? 6.5 : 2.6,
        end = l - (b.links?.length > 2 ? 6.5 : 2.6)
      // In a car park they stand in the bays, not beside its lanes.
      const own = road | path | house | keep | mine | tree | door | lot | (f.w >= 7 ? 0 : front),
        yaw = Math.atan2(nx, nz)
      // The outer side has to be free ground, the inner one touches the road.
      const stand = (t, off, turned, hw, hd, out) => {
        const x = a.x + nx * t - nz * off * side,
          z = a.z + nz * t + nx * off * side,
          [c, s] = turn(turned)
        return (
          !crossed(f, x, z) &&
          g.fits(x - nz * out * side, z + nx * out * side, hw, hd, c, s, own) &&
          car(x, z, turned, keep | mine | path | door | house | tree | lot)
        )
      }
      const beside = (t) => aside < f.w / 2 + 1.3 && stand(t, aside, yaw, 0.42, 2.5, 0.55)
      const nosed = (t) => stand(t, f.w / 2 + 2.72, Math.atan2(-nz * side, nx * side), 0.9, 2.0, 0.55)
      for (let t = start; t < end; ) {
        const spot = (off) => [a.x + nx * t - nz * off * side, a.z + nz * t + nx * off * side]
        const [px, pz] = spot(f.w / 2 + 3)
        if (!g.owns(px, pz)) {
          t += 2.65
          continue
        }
        const { b: next, d } = near(px, pz)
        const kind = next && d < 24 ? kindOf(next) : null
        const crowd = 0.45 + 0.55 * at(Math.floor(px / 22), Math.floor(pz / 22), 2)
        if (kind === 'flats' || kind === 'other') {
          const share = (kind === 'flats' ? 0.86 : 0.55) * crowd
          if (kind === 'flats' && bins.length < 2 && at(px, pz, 8) < 0.3 && bins.every(([u, v]) => Math.hypot(u - px, v - pz) > 45)) {
            const [x, z] = spot(f.w / 2 + 1.95)
            const yaw = Math.atan2(nz * side, -nx * side)
            if (put('bins', x, z, yaw, 2.0, 0.95, { room: 0.25, mask: own, look: Math.floor(at(x, z) * 100), height: 1.25 })) {
              bins.push([px, pz])
              t += 5.4
              continue
            }
          }
          // Nobody parks against a wall: the stairs of a block may come out there.
          if (nose && d > 3.6 && at(px, pz, 1) < share && nosed(t)) {
            t += 2.62
            continue
          }
          if (d > 0.9 && at(px, pz, 1) < share * 0.85 && beside(t)) {
            t += 5.7
            continue
          }
        } else if (kind === 'home' && at(px, pz, 1) < (kerb ? 0.34 : 0.22) * crowd && beside(t)) {
          t += 5.9
          continue
        }
        t += 2.65
      }
    }
  }

  // 6. Private plots: walls and gates along the lane, the gas pipe above them.
  const nearHome = (x, z) => {
    const { b, d } = near(x, z)
    return b && d < 14 && kindOf(b) === 'home' ? b : null
  }
  const wallHeight = (style, gate) => (gate ? 2.1 : style === 'mesh' ? 1.6 : 1.95)
  function stand(f) {
    const dx = f.bx - f.ax,
      dz = f.bz - f.az,
      l = Math.hypot(dx, dz),
      x = (f.ax + f.bx) / 2,
      z = (f.az + f.bz) / 2
    // Nobody builds a wall along the face of a cliff.
    if (Math.abs(elevation(x + f.ox, z + f.oz) - elevation(x - f.ox, z - f.oz)) > 1.5) return
    // The occupancy grid can miss a diagonal wall crossing the centre
    // of a fence. Check the exact outline before adding either model.
    const home = near(x,z).b
    if (home && insidePolygon(home.pts, x, z)) return
    plan.fences.push(f)
    solid(x, z, l / 2 + 0.05, 0.09, Math.atan2(-dz, dx), wallHeight(f.kind, f.gate))
    g.take(x, z, l / 2, 0.3, dx / l, -dz / l)
  }
  function mitre(p, q) {
    const x = p.ox + q.ox,
      z = p.oz + q.oz,
      k = 2 / (x * x + z * z)
    return k < 1.2 ? [x * k, z * k] : null
  }
  // The wall between two plots: from the lane back to the house.
  function border(x, z, f, nx, nz) {
    const { ox, oz } = f
    let long = 0
    while (long < 13) {
      const u = x + ox * (long + 0.7),
        v = z + oz * (long + 0.7)
      const c = g.owns(u, v) ? g.at(u, v) : keep
      if (c & (anything & ~lot & ~front)) {
        // Close the last hand's breadth when it is the house that is in the way.
        const { b } = near(u, v)
        if (c & house && b) for (long += 1.4; long > 0 && insidePolygon(b.pts, x + ox * long, z + oz * long); ) long -= 0.1
        break
      }
      long += 0.5
    }
    if (long < 1.4) return false
    const n = Math.max(1, Math.round(long / 2.5))
    for (let k = 0; k < n; k++) {
      const s = 0.1 + (long * k) / n,
        t = 0.1 + (long * (k + 1)) / n
      const ax = x + ox * s, az = z + oz * s, bx = x + ox * t, bz = z + oz * t
      if (Math.abs(elevation(ax, az) - elevation(bx, bz)) > 0.45 * (t - s)) return true
      stand({ kind: f.kind, ax, az, bx, bz, ox: nx, oz: nz, look: f.look, home: f.home, ends: k === n - 1 ? 2 : 0 })
    }
    return true
  }
  for (const f of streets) {
    if (f.w > 7.3 || (isMain(f) && f.w > 6.9)) continue
    const seed = at(f.pts[0].x, f.pts[0].z, 11)
    const pipeSide = seed < 0.36 ? -1 : seed < 0.72 ? 1 : 0
    for (const side of [-1, 1]) {
      const off = (f.w / 2 + 2.78) * side
      const line = offset(f.pts, off)
      let run = null, // the pipe that is being laid
        row = [] // walls and gaps that belong together
      const end = () => {
        if (run && run.at.length > 7) plan.pipes.push(run)
        run = null
        // One piece of wall alone in a field guards nothing.
        // Nor does a single panel on the far side of the way to the door.
        const trim = () => {
          while (row.length && row.at(-1).gap) row.pop()
          if (row.length > 3 && row.at(-2).gap) for (row.pop(); row.length && row.at(-1).gap; ) row.pop()
          if (row.length > 3 && row[1].gap) for (row.shift(); row[0]?.gap; ) row.shift()
        }
        trim()
        // A plot without a gap for the way to its door keeps its gate open.
        for (const q of row) if (q.gate && !row.some((o) => o.gap && o.home === q.home)) (q.gap = true), (q.gate = false)
        trim()
        if (row.filter((q) => !q.gap).length > 2) {
          let since = 9
          for (const [k, q] of row.entries()) {
            const before = row[k - 1],
              next = row[k + 1]
            if (q.gap) {
              // The way to the door: posts on both sides, one leaf stands open.
              if (!before?.gap) plan.fences.push({ kind: 'post', x: q.ax, z: q.az, yaw: Math.atan2(q.bx - q.ax, q.bz - q.az), ox: q.ox, oz: q.oz, home: q.home, look: q.look })
              continue
            }
            q.ends = (before ? 0 : 1) | (next ? 0 : 2)
            // Where the lane bends the two pieces share one cut, or a slit stands open between them.
            if (before && !before.gap) q.from = mitre(before, q)
            if (next && !next.gap) q.to = mitre(q, next)
            stand(q)
            const l = Math.hypot(q.bx - q.ax, q.bz - q.az),
              nx = (q.bx - q.ax) / l,
              nz = (q.bz - q.az) / l
            // Two such walls side by side would only make a corridor.
            if ((!before || before.home !== q.home) && since > 2) since = border(q.ax, q.az, q, nx, nz) ? 0 : since
            since++
            if (!next && since > 2) border(q.bx, q.bz, q, -nx, -nz)
          }
        }
        row = []
      }
      for (let k = 1; k < line.length; k++) {
        const a = line[k - 1],
          b = line[k]
        if (
          Math.max(a.x, b.x) < g.left - 3 || Math.min(a.x, b.x) > g.right + 3 ||
          Math.max(a.z, b.z) < g.top - 3 || Math.min(a.z, b.z) > g.bottom + 3
        ) {
          end()
          continue
        }
        const l = Math.hypot(b.x - a.x, b.z - a.z)
        if (l < 0.6) continue
        const n = Math.max(1, Math.round(l / 2.5)),
          nx = (b.x - a.x) / l,
          nz = (b.z - a.z) / l
        // Away from the road.
        const ox = -nz * side,
          oz = nx * side
        for (let q = 0; q < n; q++) {
          const p = { x: a.x + (nx * l * q) / n, z: a.z + (nz * l * q) / n },
            e = { x: a.x + (nx * l * (q + 1)) / n, z: a.z + (nz * l * (q + 1)) / n },
            mx = (p.x + e.x) / 2,
            mz = (p.z + e.z) / 2
          const inside = mx >= i * size && mx < (i + 1) * size && mz >= j * size && mz < (j + 1) * size
          const home = inside && !inGorge(mx, mz) ? nearHome(mx + ox * 1.4, mz + oz * 1.4) : null
          const cells = home ? g.at(p.x, p.z) | g.at((p.x + mx) / 2, (p.z + mz) / 2) | g.at(mx, mz) | g.at((e.x + mx) / 2, (e.z + mz) / 2) | g.at(e.x, e.z) | g.at(mx + ox * 0.9, mz + oz * 0.9) : 0
          const way = cells & (door | path)
          let open = home && !(cells & (house | road | keep | mine | tree))
          // No wall right in front of somebody's windows.
          // A house that stands so close to the lane is its own fence.
          if (open && [p, e].some((q) => [1.9, 3.4].some((d) => g.at((q.x + mx) / 2 + ox * d, (q.z + mz) / 2 + oz * d) & house))) open = false
          if (open) open = net.near(mx, mz).every((o) => crossing(o, mx, mz) > o.street.w / 2 + 2.68)
          const slope = open ? Math.abs(elevation(p.x, p.z) - elevation(e.x, e.z)) / Math.hypot(e.x - p.x, e.z - p.z) : 0
          if (!open || slope > 0.42) {
            end()
            continue
          }
          if (side === pipeSide) {
            const y = way ? 4.35 : 2.62
            run ??= { tone: at(f.pts[0].x, f.pts[0].z, 12) < 0.7 ? 0xc9a02a : 0x9a9c98, at: [] }
            // At an acute bend the lower span can overshoot into the gate.
            // Give the riser one foot, shared by the mesh and collisions.
            const start = [p.x + ox * 0.32, p.z + oz * 0.32, y]
            const last = run.at.at(-1)
            if (last && last[2] < y && (last[0] - start[0]) * nx + (last[1] - start[1]) * nz > 0.2) {
              last[0] = start[0]
              last[1] = start[1]
            }
            run.at.push(start, [e.x + ox * 0.32, e.z + oz * 0.32, y])
          }
          const r = dice(home.id | 0, side + 5)
          const kind = chance([['stone', 32], ['sheet', 30], ['block', 20], ['plaster', 10], ['mesh', 8]], r())
          const look = Math.floor(r() * 1000)
          const piece = { kind, ax: p.x, az: p.z, bx: e.x, bz: e.z, ox, oz, look, home }
          const same = row.filter((w) => w.home === home && !w.gap).length
          if (way) {
            if (row.length) row.push({ ...piece, gap: true })
            continue
          }
          // Every plot shows a gate of iron sheet, two or three metres from its corner.
          if (same === 1 && r() < 0.8) piece.gate = true
          row.push(piece)
        }
      }
      end()
    }
  }

  // Houses without a lane on the map fence a front garden, open in the middle.
  const fenced = new Set(plan.fences.map((f) => f.home))
  for (const [b, list] of yards) {
    if (!b || kindOf(b) !== 'home' || fenced.has(b) || list.length < 26) continue
    const r = dice(b.id | 0, 401)
    if (r() > 0.62) continue
    const sides = b.pts
      .map((p, k) => [p, b.pts[(k + 1) % b.pts.length]])
      .filter(([p, q]) => Math.hypot(q.x - p.x, q.z - p.z) > 6.5 && g.owns((p.x + q.x) / 2, (p.z + q.z) / 2))
    const kind = chance([['stone', 30], ['sheet', 26], ['block', 20], ['plaster', 8], ['mesh', 16]], r()),
      look = Math.floor(r() * 1000),
      deep = 3.6 + r() * 1.4
    for (let k = 0; k < 3 && sides.length; k++) {
      const [p, q] = sides.splice(Math.floor(r() * sides.length), 1)[0]
      const l = Math.hypot(q.x - p.x, q.z - p.z),
        nx = (q.x - p.x) / l,
        nz = (q.z - p.z) / l
      const out = insidePolygon(b.pts, (p.x + q.x) / 2 - nz * 0.4, (p.z + q.z) / 2 + nx * 0.4) ? -1 : 1
      const ox = -nz * out,
        oz = nx * out
      const yaw = Math.atan2(ox, oz),
        [c, s] = turn(yaw)
      if (!g.fits((p.x + q.x) / 2 + (ox * (deep + 0.9)) / 2, (p.z + q.z) / 2 + (oz * (deep + 0.9)) / 2, l / 2, deep / 2 - 0.3, c, s, anything)) continue
      const n = Math.max(3, Math.round(l / 2.5)),
        gap = 1 + Math.floor(r() * (n - 2)),
        row = []
      for (let u = 0; u < n; u++) {
        const f = 0.15 + ((l - 0.3) * u) / n,
          t = 0.15 + ((l - 0.3) * (u + 1)) / n
        const e = { kind, ax: p.x + nx * f + ox * deep, az: p.z + nz * f + oz * deep, bx: p.x + nx * t + ox * deep, bz: p.z + nz * t + oz * deep, ox: -ox, oz: -oz, look, home: b }
        row.push(e)
      }
      if (row.some((e) => Math.abs(elevation(e.ax, e.az) - elevation(e.bx, e.bz)) > 1.05)) continue
      const [way] = row.splice(gap, 1)
      plan.fences.push({ kind: 'post', x: way.ax, z: way.az, yaw: Math.atan2(nx, nz), ox: -ox, oz: -oz, home: b, look })
      row[0].ends = 1
      row.at(-1).ends = (row.length < 2 ? 1 : 0) | 2
      for (const e of row) stand(e)
      border(row[0].ax, row[0].az, row[0], nx, nz)
      border(row.at(-1).bx, row.at(-1).bz, row.at(-1), -nx, -nz)
      break
    }
  }

  // Plots, beds, car rows and allotments on the ground that is left, see openLand.js.
  // Nobody digs a bed into the old asphalt of a yard.
  const asphalt = (x, z) => onAsphalt(net, x, z, east, south)
  planLand(plan, { net, items, bits, dice, kindOf, designed, g, near, yards, put, car, stand, asphalt, seed: i * 7919 + j * 31 })

  // 7. Behind the fences: vines, beds, sheds, wood for the winter, water tanks.
  for (const [b, list] of yards) {
    if (!b || kindOf(b) !== 'home') continue
    const r = dice(b.id | 0, 77 + i * 31 + j)
    const free = list.length * 2.56
    if (free < 14) continue
    const facing = (x, z) => wallTurn(b, x, z)
    // What belongs to a house stands near it, not alone in the field behind.
    const some = [
      ['vine', 0.42, 6, (x, z, d) => d < 4.4 && put('vine', x, z, facing(x, z), 1.9, 1.35, {
        room: 0.15, mask: firm, steep: 0.2, look: Math.floor(r() * 100),
        solids: [[-1.85, -1.3, 0.05, 0.05, 2.2], [1.85, -1.3, 0.05, 0.05, 2.2], [-1.85, 1.3, 0.05, 0.05, 2.2], [1.85, 1.3, 0.05, 0.05, 2.2]],
      })],
      ['bed', 0.46, 6, (x, z, d) => d > 1.8 && d < 11 && !asphalt(x, z) && put('bed', x, z, facing(x, z) + (r() < 0.5 ? 0 : Math.PI / 2), 1.2 + r() * 1.3, 0.9 + r() * 1.2, { room: 0.2, steep: 0.3, look: Math.floor(r() * 100) })],
      ['shed', 0.24, 5, (x, z, d) => d > 1.9 && d < 14 && put('shed', x, z, facing(x, z) + Math.PI, 1.15, 1.0, { room: 0.35, height: 2.2, look: Math.floor(r() * 1000) })],
      ['wood', 0.26, 5, (x, z, d) => d < 5 && put('wood', x, z, facing(x, z), 1.1, 0.32, { room: 0.12, height: 1.2, look: Math.floor(r() * 100) })],
      ['tank', 0.2, 5, (x, z, d) => d < 6 && put('tank', x, z, facing(x, z), 0.62, 0.62, { room: 0.2, height: 2.6, look: Math.floor(r() * 100) })],
      ['line', 0.24, 5, (x, z, d) => d > 1.6 && d < 14 && put('line', x, z, facing(x, z), 1.9, 0.5, { room: 0.15, steep: 0.25, look: Math.floor(r() * 1000), solids: [[-1.9, 0, 0.06, 0.06, 2.1], [1.9, 0, 0.06, 0.06, 2.1]] })],
      ['blocks', 0.12, 4, (x, z) => put('blocks', x, z, facing(x, z), 0.7, 0.55, { room: 0.2, height: 0.8, look: Math.floor(r() * 100) })],
      ['sand', 0.08, 4, (x, z) => put('sand', x, z, r() * 6.3, 1.3, 1.1, { room: 0.2, height: 0.5, look: Math.floor(r() * 100) })],
      ['table', 0.14, 4, (x, z) => put('table', x, z, facing(x, z), 1.05, 1.0, { room: 0.3, solids: [[0, 0, 0.85, 0.36, 0.76], [0, -0.8, 0.95, 0.17, 0.45], [0, 0.8, 0.95, 0.17, 0.45]] })],
      ['grill', 0.1, 4, (x, z) => put('grill', x, z, facing(x, z), 0.45, 0.2, { room: 0.4, height: 0.8 })],
    ]
    let n = 0
    const most = 1 + Math.min(4, free / 45)
    for (const [, share, tries, test] of some) if (n < most && r() < share && search(list, tries, r, test)) n++
  }

  // 8. Spare ground around sheds and workshops and where no house is near: a row of
  // garages, a heap of sand, rings for a well, a car that has not moved for years.
  const spare = []
  for (const [b, list] of yards)
    if (!b) spare.push(...list.filter(([x, z, d]) => d < 58 && !inGorge(x, z)))
    else if (kindOf(b) === 'other' && !b.custom && !b.curb && !quiet.has(b.profile?.use)) spare.push(...list.filter((q) => q[2] > 3))
  const waste = spare.length * 2.56
  if (blocks.length > 2 && waste > 150) {
    const facing = (x, z) => {
      const { b } = near(x, z)
      return b ? wallTurn(b, x, z) : 0
    }
    if (waste > 1400 && roll() < 0.5) garages(spare, roll, facing, 6)
    for (let k = Math.min(8, waste / 420) * (0.4 + roll() * 0.8); k > 0; k--) {
      const pick = roll(),
        look = Math.floor(roll() * 100),
        lone = { room: 0.5, look }
      search(spare, 5, roll, (x, z) =>
        pick < 0.26
          ? put('sand', x, z, roll() * 6.3, 1.4 + roll() * 0.8, 1.2 + roll() * 0.6, { ...lone, height: 0.7 })
          : pick < 0.4
            ? put('rings', x, z, roll() * 6.3, 1.7, 1.3, { ...lone, height: 0.75 })
            : pick < 0.62
              ? put('blocks', x, z, facing(x, z), 0.75, 0.6, { ...lone, height: 0.8 })
              : pick < 0.72
                ? put('shed', x, z, facing(x, z), 1.15, 1, { ...lone, height: 2.2 })
                : car(x, z, facing(x, z) + (pick < 0.9 ? Math.PI / 2 : 0.3), anything & ~lot),
      )
    }
  }
  return plan
}

// A line beside a street, bends kept together.
export function offset(pts, d) {
  const out = []
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k - 1] ?? pts[k],
      b = pts[k],
      c = pts[k + 1] ?? pts[k]
    let ux = b.x - a.x,
      uz = b.z - a.z,
      vx = c.x - b.x,
      vz = c.z - b.z
    const ul = Math.hypot(ux, uz),
      vl = Math.hypot(vx, vz)
    if (ul) (ux /= ul), (uz /= ul)
    if (vl) (vx /= vl), (vz /= vl)
    if (!ul) (ux = vx), (uz = vz)
    if (!vl) (vx = ux), (vz = uz)
    let mx = -(uz + vz),
      mz = ux + vx
    const l = Math.hypot(mx, mz)
    if (l < 0.35) {
      out.push({ x: b.x - uz * d, z: b.z + ux * d }, { x: b.x - vz * d, z: b.z + vx * d })
      continue
    }
    mx /= l
    mz /= l
    const k2 = Math.min(1.6, 1 / Math.max(0.3, -uz * mx + ux * mz))
    out.push({ x: b.x + mx * d * k2, z: b.z + mz * d * k2 })
  }
  return out
}
export const inside = insidePolygon
