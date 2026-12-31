// Car parks of the whole map: one field of asphalt with painted bays, kerbed
// islands with trees, lamps and places for cars. The map knows 476 of them and
// the lanes between the rows. Where only the lanes are known, two and more that
// run side by side make a car park too. No browser code here.
import { elevation } from './elevation.js'
import { hash, isStreet } from './roadPlan.js'
import { insidePolygon, size } from './streets.js'
import { designed } from './yardPlan.js'

export const bay = { wide: 2.5, deep: 5 }
const lanes = new WeakMap(),
  parks = new WeakMap()
const key = (x, z) => Math.floor(x / size) * 2000 + Math.floor(z / size)
const isLane = (f) => f.type === 'road' && !isStreet(f) && !f.en && f.w < 5.6
export const area = (pts) => {
  let s = 0
  for (const [k, a] of pts.entries()) {
    const b = pts[(k + 1) % pts.length]
    s += a.x * b.z - b.x * a.z
  }
  return s / 2
}
// The distance to the edge of the nearest carriageway, below 0 on it.
export function roadRoom(net, x, z, skip) {
  let best = 40
  for (const e of net.near(x, z)) {
    if (skip?.(e.street)) continue
    const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    best = Math.min(best, Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2)
  }
  return best
}

// Survey before filling yards. A retained car or shed from the previous
// road must not turn a parking area back into an empty patch on the next visit.
// Lanes side by side with nothing between them: [{ pts }], corners of the field.
function found(net) {
  let list = lanes.get(net.blocks ?? net)
  if (list) return list
  lanes.set(net.blocks ?? net, (list = []))
  const all = net.edges.filter((e) => isLane(e.street) && e.length > 26)
  const grid = new Map()
  for (const e of all) {
    const x = (e.a.x + e.b.x) / 2,
      z = (e.a.z + e.b.z) / 2,
      k = Math.floor(x / 120) * 5000 + Math.floor(z / 120)
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push(e)
    Object.assign(e, { mx: x, mz: z })
  }
  const root = new Map(all.map((e) => [e, e]))
  const top = (e) => {
    while (root.get(e) !== e) e = root.get(e)
    return e
  }
  const range = (e, o) => {
    const at = [o.a, o.b].map((p) => (p.x - e.a.x) * e.nx + (p.z - e.a.z) * e.nz)
    return [Math.max(0, Math.min(...at)), Math.min(e.length, Math.max(...at))]
  }
  for (const e of all)
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const o of grid.get((Math.floor(e.mx / 120) + i) * 5000 + Math.floor(e.mz / 120) + j) ?? []) {
          if (o === e || Math.abs(e.nx * o.nx + e.nz * o.nz) < 0.985) continue
          const d = (o.mz - e.a.z) * e.nx - (o.mx - e.a.x) * e.nz
          if (Math.abs(d) < 7 || Math.abs(d) > 19) continue
          const [lo, hi] = range(e, o)
          if (hi - lo < 24) continue
          let free = true
          for (let s = lo + 2; free && s < hi - 1; s += 3)
            for (const t of [0.35, 0.5, 0.65]) {
              const x = e.a.x + e.nx * s - e.nz * d * t,
                z = e.a.z + e.nz * s + e.nx * d * t
              if ((net.parkingContact ?? net.contact)(x, z, 1.2) || designed(x, z) || inGreen(net, x, z)) free = false
            }
          if (free) root.set(top(e), top(o))
        }
  const groups = new Map()
  for (const e of all) {
    const t = top(e)
    if (!groups.has(t)) groups.set(t, [])
    groups.get(t).push(e)
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue
    const { nx, nz } = group.reduce((a, b) => (a.length > b.length ? a : b))
    const u = [],
      v = []
    for (const e of group)
      for (const p of [e.a, e.b]) {
        u.push(p.x * nx + p.z * nz)
        v.push(p.z * nx - p.x * nz)
      }
    const point = (s, d) => ({ x: s * nx - d * nz, z: s * nz + d * nx })
    let u0 = Math.min(...u) - 2.3,
      u1 = Math.max(...u) + 2.3,
      v0 = Math.min(...v),
      v1 = Math.max(...v)
    // A row outside the last lane, if nothing stands there.
    const wide = (d) => {
      let bad = 0,
        n = 0
      for (let s = u0 + 3; s < u1 - 2; s += 3, n++) {
        const p = point(s, d)
        if ((net.parkingContact ?? net.contact)(p.x, p.z, 2) || inGreen(net, p.x, p.z) || roadRoom(net, p.x, p.z, isLane) < 2.6) bad++
      }
      return bad < n * 0.25
    }
    v0 -= wide(v0 - 5) ? 7.6 : 2.4
    v1 += wide(v1 + 5) ? 7.6 : 2.4
    list.push({ pts: [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)] })
  }
  return list
}
function inGreen(net, x, z) {
  return net.features(Math.floor(x / size), Math.floor(z / size)).some((f) => (f.type === 'park' || (f.type === 'surface' && f.kind !== 'gravel')) && insidePolygon(f.pts, x, z))
}

// Rows of bays between the lanes of one field.
function layout(net, { pts, rings = [pts], mapped }, inferred) {
  const first = pts[0],
    luck = (n) => hash(Math.round(first.x) + '/' + Math.round(first.z) + n)
  const holes = rings.slice(1)
  const inside = (x, z) => insidePolygon(pts, x, z) && !holes.some((h) => insidePolygon(h, x, z))
  const xs = pts.map((p) => p.x),
    zs = pts.map((p) => p.z)
  const box = { west: Math.min(...xs), east: Math.max(...xs), north: Math.min(...zs), south: Math.max(...zs) }
  const lot = { pts, rings, mapped, box, area: Math.abs(area(pts)), stalls: [], lines: [], islands: [], lamps: [], share: 0.42 + 0.4 * luck('full'), grey: luck('grey') }
  // Lanes inside, and the way most of them run.
  const near = new Set()
  for (let i = Math.floor(box.west / size); i <= Math.floor(box.east / size); i++)
    for (let j = Math.floor(box.north / size); j <= Math.floor(box.south / size); j++) for (const f of net.features(i, j)) near.add(f)
  // Neighbouring sets of parallel lanes can suggest two fields on the
  // same apron. Give the larger field priority. Use every tile
  // touched by the lot so approaching from another side gives the same
  // answer. Mapped lots take precedence over inferred ones in crowded().
  const shared = new Set()
  const consider = (other) => {
    if (other.pts === pts || shared.has(other)) return
    const q = other.pts
    if (q.every(p=>p.x<=box.west) || q.every(p=>p.x>=box.east) ||
        q.every(p=>p.z<=box.north) || q.every(p=>p.z>=box.south)) return
    if (!mapped) {
      const otherArea = Math.abs(area(q))
      if (otherArea < lot.area || (otherArea === lot.area &&
          (q[0].x < first.x || (q[0].x === first.x && q[0].z < first.z)))) return
    }
    shared.add(other)
  }
  if (mapped) {
    for (const f of near) if (f.type === 'surface' && f.kind === 'lot') consider(f)
  } else {
    for (let i = Math.floor(box.west / size); i <= Math.floor(box.east / size); i++)
      for (let j = Math.floor(box.north / size); j <= Math.floor(box.south / size); j++)
        for (const f of inferred.get(i * 2000 + j) ?? []) consider(f)
  }
  const ways = [],
    paths = []
  for (const f of near) {
    if (f.type === 'path')
      for (let k = 1; k < f.pts.length; k++) paths.push([f.pts[k - 1], f.pts[k], f.w / 2])
    if (!isLane(f)) continue
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l < 3 || !inside((a.x + b.x) / 2, (a.z + b.z) / 2)) continue
      ways.push({ a, b, l, nx: (b.x - a.x) / l, nz: (b.z - a.z) / l, w: f.w })
    }
  }
  let nx = 1,
    nz = 0,
    best = 0
  for (const e of ways) {
    const sum = ways.reduce((s, o) => s + (Math.abs(e.nx * o.nx + e.nz * o.nz) > 0.985 ? o.l : 0), 0)
    if (sum > best) [best, nx, nz] = [sum, e.nx, e.nz]
  }
  const known = best > 20
  if (!known) {
    best = 0
    for (const [k, a] of pts.entries()) {
      const b = pts[(k + 1) % pts.length],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l > best) [best, nx, nz] = [l, (b.x - a.x) / l, (b.z - a.z) / l]
    }
  }
  const U = (p) => p.x * nx + p.z * nz,
    V = (p) => p.z * nx - p.x * nz
  const point = (u, v) => ({ x: u * nx - v * nz, z: u * nz + v * nx })
  const u0 = Math.min(...pts.map(U)),
    u1 = Math.max(...pts.map(U)),
    v0 = Math.min(...pts.map(V)),
    v1 = Math.max(...pts.map(V)),
    wide = v1 - v0
  Object.assign(lot, { nx, nz, wide, long: u1 - u0 })
  if (wide > 260 || u1 - u0 > 340 || lot.area < 40) return lot
  // Rows: the middle of the bays, their depth, and whether cars stand along.
  const rows = [],
    strips = []
  if (known) {
    // Lanes on nearly the same line are one lane.
    const list = []
    for (const e of ways.filter((o) => Math.abs(o.nx * nx + o.nz * nz) > 0.985)) {
      const v = (V(e.a) + V(e.b)) / 2,
        lo = Math.min(U(e.a), U(e.b)),
        hi = Math.max(U(e.a), U(e.b))
      const same = list.find((o) => Math.abs(o.v - v) < 3)
      if (same) {
        same.lo = Math.min(same.lo, lo)
        same.hi = Math.max(same.hi, hi)
      } else list.push({ v, lo, hi, h: e.w / 2 })
    }
    list.sort((a, b) => a.v - b.v)
    for (const [k, a] of list.entries()) {
      const b = list[k + 1]
      if (!k) rows.push([a.v - a.h - 2.6, a.lo, a.hi])
      if (!b) {
        rows.push([a.v + a.h + 2.6, a.lo, a.hi])
        continue
      }
      const gap = b.v - b.h - a.v - a.h
      const lo = Math.max(a.lo, b.lo),
        hi = Math.min(a.hi, b.hi)
      if (gap >= 10) {
        rows.push([a.v + a.h + 2.6, a.lo, a.hi], [b.v - b.h - 2.6, b.lo, b.hi])
        if (gap > 11.4) strips.push([(a.v + a.h + b.v - b.h) / 2, Math.min(4, gap - 10.4), lo, hi])
      } else if (gap >= 5) {
        rows.push([a.v + a.h + 2.6, a.lo, a.hi])
        if (gap > 6.4) strips.push([b.v - b.h - (gap - 5.2) / 2, gap - 5.4, lo, hi])
      } else if (gap > 1.2) strips.push([(a.v + a.h + b.v - b.h) / 2, gap - 0.3, lo, hi])
    }
    // Often the map knows one lane of a wide field. The field goes on beyond the
    // outer lanes: a row back to back with the first, an aisle, two rows more.
    const outer = [list[0], list.at(-1)]
    for (const [s, edge, v] of [[-1, v0, outer[0].v - outer[0].h - 2.6], [1, v1, outer[1].v + outer[1].h + 2.6]])
      for (let r = v + s * 5.1, n = 1; (edge - r) * s > (n % 2 ? 8 : 2.3); n++) {
        rows.push([r, u0, u1])
        r += s * (n % 2 ? 11.2 : 5.1)
      }
    // More places, hardly more cars.
    if (rows.some((q) => q[1] === u0 && q[2] === u1)) lot.share *= 0.68
  } else if (wide < 5) rows.push([(v0 + v1) / 2, u0, u1, true])
  else if (wide < 16) {
    // One row, away from the street, and a second one where there is room.
    const middle = point((u0 + u1) / 2, 0)
    const at = (v) => roadRoom(net, middle.x - v * nz, middle.z + v * nx)
    const far = at(v0) > at(v1) ? v0 + 2.6 : v1 - 2.6
    rows.push([far, u0, u1])
    if (wide > 14.4) rows.push([v0 + v1 - far, u0, u1])
  } else
    for (let v = v0 + 2.6, n = 0; v < v1 - 2.3; n++) {
      rows.push([v, u0, u1])
      v += n % 2 ? 5.1 : 11.2
    }
  const busy = (x, z) => paths.some(([a, b, w]) => {
    const l2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1
    const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / l2))
    return Math.hypot(x - a.x - t * (b.x - a.x), z - a.z - t * (b.z - a.z)) < w + 0.3
  })
  // Nothing may stand on a lane, in a house, on a footpath or on ground that
  // the game has designed by hand.
  const free = (u, v, hu, hv) => {
    for (const s of [-1, 0, 1])
      for (const t of [-1, -0.33, 0.33, 1]) {
        const p = point(u + s * hu, v + t * hv)
        if (shared.size) for (const f of shared)
          if (insidePolygon(f.pts,p.x,p.z) && !f.rings?.some((r,i)=>i>0 && insidePolygon(r,p.x,p.z))) return false
        if (!inside(p.x, p.z) || roadRoom(net, p.x, p.z) < 0.02 || designed(p.x, p.z) || busy(p.x, p.z)) return false
      }
    const p = point(u, v)
    return !(net.parkingSolid ?? net.solid)(p.x, p.z) && !(net.parkingContact ?? net.contact)(p.x, p.z, Math.min(hu, hv) + 0.5)
  }
  const taken = []
  const large = lot.area > 1400
  for (const [v, lo, hi, along] of rows.sort((a, b) => a[0] - b[0])) {
    const step = along ? 5.8 : bay.wide,
      hu = along ? 2.8 : bay.wide / 2 - 0.05,
      hv = along ? Math.min(1.1, wide / 2 - 0.1) : bay.deep / 2
    const n = Math.floor((hi - lo - 0.6) / step),
      start = lo + (hi - lo - n * step) / 2
    let last = null
    for (let k = 0; k < n; k++) {
      const u = start + (k + 0.5) * step
      if (!free(u, v, hu, hv) || taken.some(([a, b, c, d]) => Math.abs(a - u) < c + hu - 0.12 && Math.abs(b - v) < d + hv - 0.12)) {
        last = null
        continue
      }
      taken.push([u, v, hu, hv])
      const p = point(u, v)
      // In a large field every twelfth place is an island with a tree.
      if (large && !along && k % 12 === 5) {
        lot.islands.push({ ...p, hu: 1.05, hv: 2.35, tree: true })
        last = null
        continue
      }
      lot.stalls.push({ ...p, along: !!along })
      for (const side of last === k - 1 ? [1] : [-1, 1]) {
        const q = point(u + (side * step) / 2, v)
        lot.lines.push({ ...q, half: hv - 0.1 })
      }
      last = k
    }
  }
  // Planted strips between the backs of two rows, cut where a lane crosses.
  for (const [v, w, lo, hi] of strips) {
    const h = w / 2
    let from = null
    const close = (to) => {
      if (from !== null && to - from > 3.5) lot.islands.push({ ...point((from + to) / 2, v), hu: (to - from) / 2 - 0.3, hv: h, strip: true })
      from = null
    }
    for (let u = lo + 1; u <= hi - 1; u += 1) {
      if (free(u, v, 0.5, h + 0.02) && !taken.some(([a, b, c, d]) => Math.abs(a - u) < c + 0.5 && Math.abs(b - v) < d + h - 0.15)) from ??= u - 0.5
      else close(u - 0.5)
    }
    close(hi - 1)
  }
  // Lamps with two arms on the islands, about one for thirty metres.
  for (const q of lot.islands) {
    if (q.strip) for (let s = -q.hu + 5; s < q.hu; s += 32) lamp(q.x + nx * s, q.z + nz * s)
    else lamp(q.x - nz * 1.5, q.z + nx * 1.5)
  }
  function lamp(x, z) {
    if (!lot.lamps.some((p) => Math.hypot(p.x - x, p.z - z) < 28)) lot.lamps.push({ x, z, angle: Math.atan2(-nz, nx) })
  }
  return lot
}

// All car parks that touch one tile, worked out when somebody comes near.
export function lotsOf(net, i, j) {
  let known = parks.get(net.blocks ?? net)
  if (!known) parks.set(net.blocks ?? net, (known = { plans: new Map(), tiles: null }))
  if (!known.tiles) {
    known.tiles = new Map()
    for (const f of found(net)) {
      const xs = f.pts.map((p) => p.x),
        zs = f.pts.map((p) => p.z)
      for (let a = Math.floor((Math.min(...xs) - 3) / size); a <= Math.floor((Math.max(...xs) + 3) / size); a++)
        for (let b = Math.floor((Math.min(...zs) - 3) / size); b <= Math.floor((Math.max(...zs) + 3) / size); b++) {
          const k = a * 2000 + b
          if (!known.tiles.has(k)) known.tiles.set(k, [])
          known.tiles.get(k).push(f)
        }
    }
  }
  const list = [
    ...net.features(i, j).filter((f) => f.type === 'surface' && f.kind === 'lot').map((f) => ({ f, mapped: true })),
    ...(known.tiles.get(i * 2000 + j) ?? []).map((f) => ({ f, mapped: false })),
  ]
  return list.flatMap(({ f, mapped }) => {
    let plan = known.plans.get(f)
    if (plan === undefined) {
      plan = layout(net, { pts: f.pts, rings: f.rings, mapped }, known.tiles)
      // Two lanes that only happen to run side by side are no car park.
      if (!mapped && (plan.stalls.length < 16 || plan.area > 58 * plan.stalls.length || crowded(net, plan))) plan = null
      known.plans.set(f, plan)
    }
    return plan ?? []
  })
}
// The map has a car park of its own in this place.
function crowded(net, lot) {
  const { west, east, north, south } = lot.box
  for (let i = Math.floor(west / size); i <= Math.floor(east / size); i++)
    for (let j = Math.floor(north / size); j <= Math.floor(south / size); j++)
      for (const f of net.features(i, j)) if (f.type === 'surface' && f.kind === 'lot' && lot.stalls.some((q) => insidePolygon(f.pts, q.x, q.z))) return true
  return false
}
export const owns = (i, j) => (p) => Math.floor(p.x / size) === i && Math.floor(p.z / size) === j

// Trees of the islands: [x, z, height, kind], see treeShapes.js for the kinds.
export function lotTrees(net, i, j) {
  const out = [],
    here = owns(i, j)
  for (const lot of lotsOf(net, i, j))
    for (const q of lot.islands) {
      const kind = lot.grey < 0.5 ? 1 : 4
      const spots = q.tree ? [[0, -1]] : Array.from({ length: Math.max(0, Math.floor((2 * q.hu) / 8)) }, (_, k) => [-q.hu + 4 + k * 8, 0])
      for (const [s, t] of spots) {
        const x = q.x + lot.nx * s - lot.nz * t,
          z = q.z + lot.nz * s + lot.nx * t
        if (!here({ x, z }) || lot.lamps.some((p) => Math.hypot(p.x - x, p.z - z) < 1.6)) continue
        out.push([x, z, 4.6 + 2.6 * hash(Math.round(x * 3) + 'tree' + Math.round(z * 3)), kind])
      }
    }
  return out
}
export function lotLamps(net, i, j) {
  const here = owns(i, j)
  return lotsOf(net, i, j).flatMap((lot) => lot.lamps.filter(here).map((p) => ({ ...p, y: elevation(p.x, p.z) })))
}

// Shapes for the road paint and stones for the kerbs of one tile.
export function lotPaint(net, i, j, white) {
  const shapes = []
  for (const lot of lotsOf(net, i, j)) {
    const { nx, nz } = lot
    for (const q of lot.lines) {
      const h = q.half,
        w = 0.055
      if (Math.abs(q.x - (i + 0.5) * size) > size / 2 + 4 || Math.abs(q.z - (j + 0.5) * size) > size / 2 + 4) continue
      const corner = (a, b) => [q.x + nx * a - nz * b, q.z + nz * a + nx * b, b, a]
      shapes.push({ kind: white, poly: [corner(-w, -h), corner(w, -h), corner(w, h), corner(-w, h)], seed: 0.35 + 0.5 * lot.grey })
    }
  }
  return shapes
}
export function lotStones(net, i, j) {
  const runs = [],
    tone = (lot) => 0.27 + 0.12 * lot.grey
  const cx = (i + 0.5) * size,
    cz = (j + 0.5) * size
  for (const lot of lotsOf(net, i, j)) {
    const { nx, nz } = lot
    for (const q of lot.islands) {
      if (Math.abs(q.x - cx) > size / 2 + q.hu + 3 || Math.abs(q.z - cz) > size / 2 + q.hu + 3) continue
      for (const [dx, dz, half, off] of [[nx, nz, q.hu, q.hv], [-nx, -nz, q.hu, q.hv], [-nz, nx, q.hv, q.hu], [nz, -nx, q.hv, q.hu]]) {
        // The stone looks out, the ramp behind it runs to the middle.
        const ox = dz,
          oz = -dx
        runs.push({ x: q.x - ox * off - dx * half, z: q.z - oz * off - dz * half, dx, dz, ox, oz, from: 0, to: 2 * half, low: [], stone: tone(lot) })
      }
    }
    if (lot.area < 260) continue
    // Round the field, open where a street, a lane or a house begins.
    const turn = area(lot.pts) > 0 ? 1 : -1
    for (const [k, a] of lot.pts.entries()) {
      const b = lot.pts[(k + 1) % lot.pts.length],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l < 1.5) continue
      const dx = (b.x - a.x) / l,
        dz = (b.z - a.z) / l,
        ox = dz * turn,
        oz = -dx * turn
      let from = null
      const n = Math.ceil(l / 0.75)
      const close = (s) => {
        if (from !== null && s - from > 1) runs.push({ x: a.x, z: a.z, dx, dz, ox, oz, from, to: s, low: [], stone: tone(lot) })
        from = null
      }
      for (let m = 0; m < n; m++) {
        const s = ((m + 0.5) * l) / n,
          x = a.x + dx * s,
          z = a.z + dz * s
        const open = Math.abs(x - cx) < size / 2 + 1 && Math.abs(z - cz) < size / 2 + 1 && roadRoom(net, x + ox * 0.3, z + oz * 0.3) > 0.7 && !net.contact(x + ox * 0.4, z + oz * 0.4, 0.5) && !designed(x, z)
        if (open) from ??= (m * l) / n
        else close((m * l) / n)
      }
      close(l)
    }
  }
  return runs
}
