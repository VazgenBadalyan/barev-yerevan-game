import { look, tipOf } from './roadPlan.js'
import { crossings } from './groundMesh.js'
import { plazaPoint } from './republicPlan.js'
import { avenueCoords } from './northPlan.js'

// Kerb stones along the outline of all streets. Only for the eye: people and
// cars go on as before. 15 cm wide, 12 cm high, a gentle ramp in paving behind
// the stone leads down to the level people walk on. They walk from 85 cm on.
export const stone = { width: 0.15, height: 0.12, low: 0.022, ramp: 0.62 }

// Squares with a ground of their own design keep their own edges.
function designed(x, z) {
  const [u, v] = plazaPoint({ x, z })
  if (Math.abs(u) < 126 && Math.abs(v) < 92) return true
  const [cross, along] = avenueCoords({ x, z })
  return Math.abs(cross) < 14 && along > -8 && along < 556
}

// Parts of a straight line, from s0 to s1, that lie inside a street.
function inside(x, z, dx, dz, s0, s1, e, h, out) {
  const px = x - e.a.x,
    pz = z - e.a.z
  let lo = s0,
    hi = s1
  const limit = (at, slope, min, max) => {
    if (Math.abs(slope) < 1e-6) {
      if (at < min || at > max) hi = lo - 1
      return
    }
    const p = (min - at) / slope,
      q = (max - at) / slope
    lo = Math.max(lo, Math.min(p, q))
    hi = Math.min(hi, Math.max(p, q))
  }
  limit(px * e.nx + pz * e.nz, dx * e.nx + dz * e.nz, 0, e.l)
  if (hi > lo) limit(pz * e.nx - px * e.nz, dz * e.nx - dx * e.nz, -h, h)
  if (hi > lo) out.push([lo, hi])
  // The round ends.
  for (const p of [e.a, e.b]) {
    const u = x - p.x,
      v = z - p.z
    const b = u * dx + v * dz,
      c = u * u + v * v - h * h
    const root = b * b - c
    if (root <= 0) continue
    const r = Math.sqrt(root)
    if (Math.min(s1, -b + r) > Math.max(s0, -b - r)) out.push([Math.max(s0, -b - r), Math.min(s1, -b + r)])
  }
}
export function without(s0, s1, gaps) {
  gaps.sort((a, b) => a[0] - b[0])
  const out = []
  let at = s0
  for (const [lo, hi] of gaps) {
    if (lo > at + 0.05) out.push([at, lo])
    at = Math.max(at, hi)
  }
  if (s1 > at + 0.05) out.push([at, s1])
  return out
}
export function segments(list) {
  const out = []
  for (const f of list)
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l < 0.05) continue
      const w = f.w / 2 + stone.ramp
      out.push({
        f, k, a, b, l, nx: (b.x - a.x) / l, nz: (b.z - a.z) / l,
        west: Math.min(a.x, b.x) - w, east: Math.max(a.x, b.x) + w, north: Math.min(a.z, b.z) - w, south: Math.max(a.z, b.z) + w,
      })
    }
  return out
}

// Straight and round pieces of kerb. (dx, dz) is the way along the stone, the
// street lies to the left of it when side is 1, "low" lists the stretches that
// are lowered for prams, wheelchairs and cars.
// With a box only the streets of that tile are looked at.
export function kerbRuns(network, { bends, arms, turns = [] }, others, zebras = [], box) {
  const runs = []
  const touch = (p, q) => p.west < q.east && p.east > q.west && p.north < q.south && p.south > q.north
  const here = box ? { west: box.x - 1, east: box.x + box.size + 1, north: box.z - 1, south: box.z + box.size + 1 } : null
  const walls = segments(network),
    lanes = segments(others)
  for (const e of walls) {
    if (here && !touch(e, here)) continue
    const near = walls.filter((o) => o !== e && touch(e, o))
    const list = arms.get(e.f),
      start = list[2 * (e.k - 1) + 1],
      end = list[2 * e.k]
    if (!start || !end) continue
    const h = e.f.w / 2,
      { stone: tone } = look(e.f)
    for (const side of [1, -1]) {
      // On the side of growing angles the start uses "after", the end, which
      // looks back, uses "before".
      const s0 = side > 0 ? start.after : start.before,
        s1 = e.l - (side > 0 ? end.before : end.after)
      if (s1 - s0 < 0.1) continue
      const x = e.a.x - e.nz * h * side,
        z = e.a.z + e.nx * h * side
      const gaps = [],
        beside = []
      for (const o of near) {
        inside(x, z, e.nx, e.nz, s0, s1, o, o.f.w / 2 - 0.06, gaps)
        // Between two streets that nearly touch there is no room for a stone.
        const level = Math.abs(o.nx * e.nx + o.nz * e.nz) > 0.92,
          room = level ? tipOf(e.f, o.f) : stone.ramp,
          found = level ? beside : gaps
        inside(x - e.nz * side * room, z + e.nx * side * room, e.nx, e.nz, s0, s1, o, o.f.w / 2, found)
      }
      gaps.push(...beside)
      const low = []
      for (const o of lanes) {
        const across = o.nx * -e.nz + o.nz * e.nx
        if (Math.abs(across) < 0.25) continue
        // Where the middle of the lane crosses the line of the stone.
        const d = (x - o.a.x) * -e.nz + (z - o.a.z) * e.nx,
          t = d / across
        if (t < -0.6 || t > o.l + 0.6) continue
        const s = (o.a.x + o.nx * t - x) * e.nx + (o.a.z + o.nz * t - z) * e.nz
        const half = (o.f.type === 'path' ? Math.min(1.2, o.f.w / 2) : o.f.w / 2) / Math.abs(across) + 0.35
        if (s + half > s0 && s - half < s1) low.push([s - half, s + half])
      }
      for (const q of zebras) {
        const u = q.x - x,
          v = q.z - z
        if (Math.abs(v * e.nx - u * e.nz) > h + 2 || Math.abs(q.dx * e.nx + q.dz * e.nz) < 0.8) continue
        const s = u * e.nx + v * e.nz
        if (s > s0 - 3 && s < s1 + 3) low.push([s - q.depth / 2 - 0.2, s + q.depth / 2 + 0.2])
      }
      const ox = -e.nz * side,
        oz = e.nx * side
      for (const [from, to] of without(s0, s1, gaps)) {
        runs.push({ x, z, dx: e.nx, dz: e.nz, ox, oz, from, to, low, stone: tone })
        // Across the tip of an island. One of the two sides draws it.
        if (to - from < 1.5) continue
        for (const [s, back] of [[from, 1], [to, -1]]) {
          if (!beside.some(([lo, hi]) => (back > 0 ? Math.abs(hi - s) : Math.abs(lo - s)) < 0.02)) continue
          const px = x + e.nx * s,
            pz = z + e.nz * s
          let other,
            wide = tipOf(e.f, e.f) + 0.35
          for (const o of near) {
            if (Math.abs(o.nx * e.nx + o.nz * e.nz) < 0.92) continue
            const t = (px - o.a.x) * o.nx + (pz - o.a.z) * o.nz
            if (t < -1.5 || t > o.l + 1.5) continue
            const d = Math.abs((pz - o.a.z) * o.nx - (px - o.a.x) * o.nz) - o.f.w / 2
            if (d > 0.3 && d < wide) [wide, other] = [d, o]
          }
          if (other && (e.f.w > other.f.w || (e.f.w === other.f.w && e.a.x + e.a.z > other.a.x + other.a.z)))
            runs.push({ x: px, z: pz, dx: ox, dz: oz, ox: e.nx * back, oz: e.nz * back, from: 0.02, to: wide - 0.02, low: [], stone: tone })
        }
      }
    }
  }
  // Round corners bend towards the crossing, the outside of a bend away from it.
  const arcs = [
    ...bends.map((q) => ({ ...q, start: Math.atan2(q.from.z - q.o.z, q.from.x - q.o.x), way: -1 })),
    ...turns.map((q) => ({ ...q, o: q.node, corner: q.node, way: 1 })),
  ]
  for (const q of arcs) {
    if (here && (q.corner.x < here.west - 9 || q.corner.x > here.east + 9 || q.corner.z < here.north - 9 || q.corner.z > here.south + 9)) continue
    const { stone: tone } = look(q.a.f)
    const near = walls.filter((o) => o.west < q.node.x + 30 && o.east > q.node.x - 30 && o.north < q.node.z + 30 && o.south > q.node.z - 30)
    const flat = q.way < 0 && zebras.some((p) => Math.hypot(p.x - q.node.x, p.z - q.node.z) < Math.max(q.a.h, q.b.h) + 6 && (Math.abs(p.dx * q.a.dx + p.dz * q.a.dz) > 0.9 || Math.abs(p.dx * q.b.dx + p.dz * q.b.dz) > 0.9))
    const n = Math.max(2, Math.ceil((q.turn * q.r) / 0.8))
    let before = null
    let along = 0
    for (let i = 0; i <= n; i++) {
      const a = q.start + (q.way * q.turn * i) / n
      const p = { x: q.o.x + Math.cos(a) * q.r, z: q.o.z + Math.sin(a) * q.r, ox: q.way * Math.cos(a), oz: q.way * Math.sin(a) }
      if (before) {
        const l = Math.hypot(p.x - before.x, p.z - before.z)
        const mx = (p.x + before.x) / 2,
          mz = (p.z + before.z) / 2
        const hidden = near.some((o) => {
          const t = Math.max(0, Math.min(o.l, (mx - o.a.x) * o.nx + (mz - o.a.z) * o.nz))
          return Math.hypot(mx - o.a.x - t * o.nx, mz - o.a.z - t * o.nz) < o.f.w / 2 - 0.08
        })
        if (!hidden)
          runs.push({ x: before.x, z: before.z, dx: (p.x - before.x) / l, dz: (p.z - before.z) / l, ox: before.ox, oz: before.oz, ex: p.ox, ez: p.oz, from: 0, to: l, along, low: flat ? [[-1, l + 1]] : [], stone: tone })
        along += l
      }
      before = p
    }
  }
  return runs.filter((q) => !designed(q.x + (q.dx * (q.from + q.to)) / 2, q.z + (q.dz * (q.from + q.to)) / 2))
}

// Height of the stone at a place along a run.
export function stoneHeight(low, s) {
  let h = 1
  for (const [a, b] of low) h = Math.min(h, Math.max(0, Math.max(a - s, s - b) / 0.55))
  return stone.low + (stone.height - stone.low) * Math.min(1, h)
}
const behind = stone.ramp + 0.2
const profile = [
  // distance from the edge of the road, share of the height, extra, upwards, ramp
  [0, 0, -0.03, 0, 0],
  [0.006, 1, -0.02, 0, 0],
  [0.03, 1, 0, 1, 0],
  [stone.width, 1, 0, 1, 0],
  [stone.width, 1, -0.006, 1, 1],
  [stone.ramp, 0, 0.005, 1, 1],
]
// Places along a run where the ground bends by more than 6 mm.
function bendsOf(net, u, v, q, from, to) {
  if (net.flat) return [from, to]
  const all = crossings(net, u + q.dx * from, v + q.dz * from, q.dx, q.dz, to - from)
  const out = [from]
  let at = 0,
    h = net.height(u + q.dx * from, v + q.dz * from),
    lo = -Infinity,
    hi = Infinity,
    last = 0,
    lastH = h
  for (let n = 1; n < all.length; n++) {
    const s = all[n]
    if (s - last < 0.02) continue
    const g = net.height(u + q.dx * (from + s), v + q.dz * (from + s))
    let slope = (g - h) / (s - at)
    if (slope < lo || slope > hi) {
      out.push(from + last)
      at = last
      h = lastH
      lo = -Infinity
      hi = Infinity
      slope = (g - h) / (s - at)
    }
    lo = Math.max(lo, slope - 0.006 / (s - at))
    hi = Math.min(hi, slope + 0.006 / (s - at))
    last = s
    lastH = g
  }
  out.push(to)
  return out
}
// Numbers for one mesh in the frame of the ground plane of the tile. "mark" is
// [metres along, 0, shade] for the stone and [x, 1, z] for the ramp.
export function kerbArrays(runs, net, x, z) {
  const position = [],
    normal = [],
    mark = [],
    index = []
  const { size } = net,
    half = size / 2,
    up = [0, 0, 1]
  for (const q of runs) {
    // Only the part inside this tile. The neighbour draws the rest.
    const u0 = q.x - x,
      v0 = q.z - z
    let { from, to } = q
    for (const [start, slope] of [[u0, q.dx], [v0, q.dz]]) {
      if (Math.abs(slope) < 1e-6) {
        if (start < 0 || start >= size) to = from
        continue
      }
      from = Math.max(from, Math.min(-start / slope, (size - start) / slope))
      to = Math.min(to, Math.max(-start / slope, (size - start) / slope))
    }
    if (to - from < 0.01) continue
    const at = bendsOf(net, u0, v0, q, from, to)
    for (const [a, b] of q.low) for (const s of [a - 0.55, a, b, b + 0.55]) if (s > from + 0.02 && s < to - 0.02) at.push(s)
    at.sort((a, b) => a - b)
    const round = q.ex !== undefined,
      left = q.dx * q.oz - q.dz * q.ox > 0
    let last = -1,
      before = -9
    for (let n = 0; n < at.length; n++) {
      const s = at[n]
      if (last >= 0 && s - before < 0.005) continue
      const k = round ? (s - q.from) / (q.to - q.from) : 0
      const ox = round ? q.ox + (q.ex - q.ox) * k : q.ox,
        oz = round ? q.oz + (q.ez - q.oz) * k : q.oz
      const u = u0 + q.dx * s,
        v = v0 + q.dz * s
      const base = position.length / 3,
        h = stoneHeight(q.low, s),
        ground = net.height(u, v),
        along = s + (q.along ?? 0)
      net.light(u, v, up, 0)
      for (let c = 0; c < profile.length; c++) {
        const p = profile[c]
        const pu = u + ox * p[0],
          pv = v + oz * p[0]
        position.push(pu - half, half - pv, (c === 5 ? net.height(pu, pv) : ground) + p[1] * h + p[2])
        if (p[3]) normal.push(up[0], up[1], up[2])
        else normal.push(-ox, oz, 0.12)
        // The ramp looks like the ground just behind it: where that lies.
        if (p[4]) mark.push(x + u + ox * behind, 1, z + v + oz * behind)
        else mark.push(along, 0, q.stone)
      }
      if (last >= 0)
        for (const c of [0, 1, 2, 4])
          if (left) index.push(last + c, last + c + 1, base + c, base + c, last + c + 1, base + c + 1)
          else index.push(last + c, base + c, last + c + 1, base + c, base + c + 1, last + c + 1)
      last = base
      before = s
    }
  }
  return { position, normal, mark, index }
}
