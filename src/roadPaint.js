import { hash, look, tipOf } from './roadPlan.js'
import { plazaPoint } from './republicPlan.js'
import { avenueCoords } from './northPlan.js'
import { segments, without } from './kerbs.js'
import { drape } from './groundMesh.js'

// Everything flat that lies on a street: lines, zebras, arrows, mended
// asphalt, covers, tree pits. First as a list of shapes in metres, without any
// browser code. Near the player they become one mesh with sharp edges, far
// away they are filled into the picture of the ground.
export const kinds = { white: 1, yellow: 2, red: 3, patch: 4, tar: 5, cover: 6, drain: 7, pit: 8, grate: 9, gutter: 10, hatch: 11 }

const line = 0.12
// Tidy random numbers for one street, the same in every tile it passes.
function dice(text) {
  let n = Math.floor(hash(text) * 4294967296)
  return () => {
    n = (n + 0x6d2b79f5) | 0
    let t = Math.imul(n ^ (n >>> 15), 1 | n)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// The green strip of Sayat-Nova Avenue: its trees stand in grass, not in paving.
const onLawn = (x, z) => Math.abs(0.829 * (x + 5898) - 0.559 * (z - 2877)) < 4.4 && z > 2775 && z < 2992
const quiet = (x, z) => {
  const [u, v] = plazaPoint({ x, z })
  if (Math.abs(u) < 119 && Math.abs(v) < 85) return true
  const [cross, along] = avenueCoords({ x, z })
  return Math.abs(cross) < 13 && along > -6 && along < 552
}

// A street as a line one can walk along: place(s, d) is the point s metres
// from its start and d metres beside the middle, with mitred corners.
export function track(f) {
  const pts = [],
    at = [0]
  for (const p of f.pts) if (!pts.length || Math.hypot(p.x - pts.at(-1).x, p.z - pts.at(-1).z) > 0.05) pts.push(p)
  const dir = []
  for (let k = 1; k < pts.length; k++) {
    const l = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z)
    dir.push([(pts[k].x - pts[k - 1].x) / l, (pts[k].z - pts[k - 1].z) / l])
    at.push(at[k - 1] + l)
  }
  const mitre = pts.map((_, k) => {
    const a = dir[Math.max(0, k - 1)],
      b = dir[Math.min(dir.length - 1, k)]
    const x = -(a[1] + b[1]),
      z = a[0] + b[0],
      q = Math.max(0.6, x * -a[1] + z * a[0])
    return [x / q, z / q]
  })
  const total = at.at(-1)
  function find(s) {
    let k = 1
    while (k < dir.length && at[k] < s) k++
    return k - 1
  }
  function place(s, d, k = find(s)) {
    const t = (s - at[k]) / (at[k + 1] - at[k])
    const p = pts[k],
      q = pts[k + 1],
      m = mitre[k],
      n = mitre[k + 1]
    return [p.x + m[0] * d + (q.x + n[0] * d - p.x - m[0] * d) * t, p.z + m[1] * d + (q.z + n[1] * d - p.z - m[1] * d) * t]
  }
  return { pts, at, dir, total, find, place }
}

// Where a street passes a crossing with one of similar size, counted from its
// start: the lines have a gap there. "stops" are the places where cars wait.
function passages(f, joint, signals) {
  const list = joint.arms.get(f) ?? []
  const gaps = [],
    stops = []
  let s = 0
  for (const [k, node] of f.pts.entries()) {
    if (k) s += Math.hypot(node.x - f.pts[k - 1].x, node.z - f.pts[k - 1].z)
    const ahead = list[2 * k + 1],
      behind = list[2 * k]
    const mine = ahead ?? behind
    if (!mine) continue
    const cross = mine.others.filter((q) => q.f !== f && Math.abs(q.dx * mine.dx + q.dz * mine.dz) < 0.76)
    const wide = Math.max(0, ...cross.map((q) => q.f.w))
    if (!wide) continue
    const signal = signals.some((q) => Math.hypot(q.node.x - node.x, q.node.z - node.z) < 0.2)
    if (wide < 9 && !(signal && wide >= 6) && wide < f.w) continue
    const back = Math.max(7.6, wide / 2 + 2.8)
    gaps.push([s - (behind ? back : 0), s + (ahead ? back : 0)])
    for (const [arm, sign] of [[ahead, 1], [behind, -1]])
      if (arm && arm.length >= 21) stops.push({ s: s + sign * back, node: s, sign, back, cross, wide, signal })
  }
  return { gaps, stops }
}
// At lights the painted zebra lies between the waiting cars and the crossing.
// The map often has it a few metres too far out, under the first car.
export function settle(mapped, signals) {
  return mapped.map((q) => {
    const dx = Math.cos(q.angle),
      dz = Math.sin(q.angle)
    const zebra = { x: q.x, z: q.z, dx, dz, half: q.value * 0.05, depth: q.value > 90 ? 3.6 : 3.2 }
    for (const a of signals) {
      const u = a.node.x - q.x,
        v = a.node.z - q.z
      const along = u * a.dx + v * a.dz
      if (along < a.back - 2 || along > a.back + 9 || Math.abs(dx * a.dx + dz * a.dz) < 0.8) continue
      if (Math.abs(u * a.dz - v * a.dx) > a.edge.street.w / 2 + 1) continue
      const move = along - a.back + 1.6
      return { ...zebra, x: q.x + a.dx * move, z: q.z + a.dz * move, depth: 2.4 }
    }
    return zebra
  })
}

// The map has one crossing for each carriageway, and both reach too far. The
// second one goes on in line with the first and begins where that ends.
export function join(q, others) {
  let { x, z, dx, dz, half } = q,
    chance = hash(Math.round(x) + ':' + Math.round(z))
  for (const o of others) {
    const same = dx * o.dx + dz * o.dz
    if (Math.abs(same) < 0.9) continue
    const u = x - o.x,
      v = z - o.z
    const along = u * o.dx + v * o.dz,
      across = -u * o.dz + v * o.dx
    if (Math.abs(along) > (q.depth + o.depth) / 2 + 0.4 || Math.abs(across) > half + o.half + 1.5) continue
    // From the free end of this one to the end of the other.
    const sign = across < 0 ? -1 : 1,
      far = Math.abs(across) + half,
      from = Math.max(o.half + 0.2, Math.abs(across) - half)
    if (far - from < 1.4) return null
    half = (far - from) / 2
    const d = sign * (far - half)
    dx = o.dx
    dz = o.dz
    x = o.x - o.dz * d
    z = o.z + o.dx * d
    chance = o.chance
  }
  return { x, z, dx, dz, half, depth: q.depth, chance }
}

export function paintPlan({ streets, joint, zebras: mapped = [], arms: signals = [], trees = [], runs, box }) {
  const out = [],
    zebras = []
  const seen = (x, z, r) => !box || (x > box.x - r && x < box.x + box.size + r && z > box.z - r && z < box.z + box.size + r)
  // poly: corners [x, z, s, t], s and t are metres inside the shape.
  const add = (kind, poly, seed = 0) => out.push({ kind, poly, seed })
  // A strip along a street from s0 to s1, d is the middle of the strip.
  function strip(way, kind, s0, s1, d, width, seed) {
    let s = Math.max(0, s0)
    const stop = Math.min(way.total, s1)
    while (stop - s > 0.03) {
      const k = way.find(s + 0.001),
        e = Math.min(stop, way.at[k + 1])
      const a = way.place(s, d - width / 2, k),
        b = way.place(e, d - width / 2, k),
        c = way.place(e, d + width / 2, k),
        g = way.place(s, d + width / 2, k)
      const reach = (e - s) / 2 + width
      if (seen((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, reach)) {
        const u = s - s0,
          v = e - s0
        const t = kind === kinds.tar ? 1 : width / 2
        add(kind, [[...a, u, -t], [...b, v, -t], [...c, v, t], [...g, u, t]], seed)
      }
      s = e
    }
  }
  function square(kind, x, z, dx, dz, w, h, seed) {
    if (!seen(x, z, w + h)) return
    const a = w / 2,
      b = h / 2
    add(kind, [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + dx * u - dz * v, z + dz * u + dx * v, u, v]), seed)
  }
  signals = signals.filter((a) => seen(a.x, a.z, 90))
  // In the same order for every tile that sees them.
  mapped = settle([...mapped].sort((a, b) => a.x - b.x || a.z - b.z), signals)
  function zebra(wanted) {
    const q = join(wanted, zebras)
    if (!q || quiet(q.x, q.z)) return
    zebras.push(q)
    const { x, z, dx, dz, half, depth } = q
    if (!seen(x, z, half + depth)) return
    // Many crossings of the city are white and yellow in turn.
    const chance = q.chance
    const n = Math.max(3, Math.round((half * 2 - 0.5) / 0.9))
    const first = -((n - 1) * 0.9) / 2
    for (let i = 0; i < n; i++) {
      const d = first + i * 0.9
      square(chance < 0.45 && i % 2 ? kinds.yellow : kinds.white, x - dz * d, z + dx * d, dx, dz, depth, 0.45, 0.35 + chance * 0.5)
    }
  }
  function arrow(x, z, dx, dz, mask, seed) {
    if (!seen(x, z, 5)) return
    const shape = (...pts) => add(kinds.white, pts.map(([u, v]) => [x + dx * u - dz * v, z + dz * u + dx * v, u, v]), seed)
    const back = -2.1
    if (mask & 1) {
      shape([back, -0.075], [1, -0.075], [1, 0.075], [back, 0.075])
      shape([1, -0.24], [2.4, 0], [1, 0.24])
    } else shape([back, -0.075], [0.35, -0.075], [0.35, 0.075], [back, 0.075])
    for (const side of [-1, 1]) {
      if (!(mask & (side < 0 ? 2 : 4))) continue
      const u = mask & 1 ? -0.9 : 0.2
      shape([u, side * 0.05], [u + 0.95, side * 0.6], [u + 0.8, side * 0.72], [u - 0.2, side * 0.06])
      shape([u + 0.5, side * 0.62], [u + 1.55, side * 0.98], [u + 0.42, side * 1.12])
    }
    if (mask & 8) {
      shape([0.2, 0], [0.55, -0.35], [0.45, -0.5], [0.05, -0.12])
      shape([0.55, -0.35], [0.55, -0.7], [0.42, -0.62], [0.42, -0.42])
      shape([0.55, -0.7], [0.2, -1], [0.12, -0.88], [0.42, -0.62])
      shape([0.2, -1.03], [-0.5, -1.03], [-0.5, -0.88], [0.2, -0.88])
      shape([-0.45, -1.2], [-0.45, -0.7], [-1.4, -0.95])
    }
  }

  // Zebras that somebody mapped.
  for (const q of mapped) zebra(q)
  // Stretches of an edge where a second carriageway runs right beside it (1) or
  // covers it (2). The line there is the middle of the street. The mouth of a
  // side street is a stretch without a line (3).
  const walls = segments(streets)
  function middle(f, way, from, to, side) {
    const near = walls.filter((e) => e.f !== f && f.pts.some((p) => p.x > e.west - 40 && p.x < e.east + 40 && p.z > e.north - 40 && p.z < e.south + 40))
    const out = []
    if (!near.length) return [[from, to, 0]]
    const n = Math.ceil((to - from) / 3)
    for (let i = 0; i < n; i++) {
      const s = from + ((i + 0.5) * (to - from)) / n,
        [ax, az] = way.dir[way.find(s)]
      const on = (beyond) => {
        return near.some((e) => {
          const [x, z] = way.place(s, side * (f.w / 2 + (beyond ?? tipOf(e.f, f))))
          if (Math.abs(ax * e.nx + az * e.nz) < 0.92) return false
          const t = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz
          return t > -0.5 && t < e.l + 0.5 && Math.abs((z - e.a.z) * e.nx - (x - e.a.x) * e.nz) < e.f.w / 2
        })
      }
      // Where a side street comes in, the line at the edge is left out (3).
      const mouth = () => {
        const [x, z] = way.place(s, side * (f.w / 2 + 1.2))
        return near.some((e) => {
          if (Math.abs(ax * e.nx + az * e.nz) > 0.85) return false
          const t = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz
          return t > -0.5 && t < e.l + 0.5 && Math.abs((z - e.a.z) * e.nx - (x - e.a.x) * e.nz) < e.f.w / 2 + 1
        })
      }
      const touch = !on() ? (mouth() ? 3 : 0) : on(-0.17) ? 2 : 1
      const last = out.at(-1),
        end = from + ((i + 1) * (to - from)) / n
      if (last?.[2] === touch) last[1] = end
      else out.push([last?.[1] ?? from, end, touch])
    }
    return out
  }

  // Where two carriageways run into each other their lines would cross. The
  // larger one keeps its paint. Gives the stretches of a line that are left.
  const start = (f) => f.pts[0]
  const larger = (a, b) => (a.w - b.w || start(a).x - start(b).x || start(a).z - start(b).z) > 0
  function shared(f, way) {
    const xs = f.pts.map((p) => p.x),
      zs = f.pts.map((p) => p.z)
    const west = Math.min(...xs) - f.w,
      east = Math.max(...xs) + f.w,
      north = Math.min(...zs) - f.w,
      south = Math.max(...zs) + f.w
    const near = walls.filter((e) => e.f !== f && e.west < east && e.east > west && e.north < south && e.south > north && larger(e.f, f))
    return (from, to, d) => {
      if (!near.length) return [[from, to]]
      const out = [],
        n = Math.ceil((to - from) / 1.5)
      for (let i = 0; i < n; i++) {
        const s = from + ((i + 0.5) * (to - from)) / n,
          [x, z] = way.place(s, d),
          [ax, az] = way.dir[way.find(s)]
        const hidden = near.some((e) => {
          if (Math.abs(ax * e.nx + az * e.nz) < 0.92) return false
          const t = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz
          return t > 0 && t < e.l && Math.abs((z - e.a.z) * e.nx - (x - e.a.x) * e.nz) < e.f.w / 2 - 0.05
        })
        if (hidden) continue
        const a = from + (i * (to - from)) / n,
          b = from + ((i + 1) * (to - from)) / n
        if (out.length && a - out.at(-1)[1] < 0.01) out.at(-1)[1] = b
        else out.push([a, b])
      }
      return out
    }
  }

  for (const f of streets) {
    const way = track(f)
    if (way.total < 2) continue
    const left = shared(f, way)
    const draw = (kind, from, to, d, width, seed) => {
      for (const [a, b] of left(from, to, d)) strip(way, kind, a, b, d, width, seed)
    }
    const { inner, lines, chance } = look(f),
      m = f.marking,
      h = f.w / 2
    const first = f.pts[0]
    const name = f.en + Math.round(first.x) + '/' + Math.round(first.z)
    const roll = dice(name)
    const wear = 0.25 + 0.6 * hash(f.en + 'wear')

    // Mended asphalt, tar in the seams, covers and drains.
    for (let s = 6 + roll() * 22; s < way.total - 5; s += 13 + roll() * 34) {
      const what = roll(),
        d = (roll() - 0.5) * (f.w - 2.6)
      const seed = roll()
      if (what < 0.30) {
        const wide = 1.7 + roll() * 1.3,
          end = s + 3 + seed * 13
        strip(way, kinds.patch, s, end, d, wide, seed)
        if (seed < 0.6) for (const side of [-0.5, 0.5]) strip(way, kinds.tar, s, end, d + side * wide, 0.05, seed)
      }
      else if (what < 0.40) strip(way, kinds.patch, s, s + 0.7 + roll() * 0.4, 0, f.w - 0.1, seed)
      else if (what < 0.62) {
        // One long seam of tar that wanders a little.
        let v = d
        for (let u = s; u < s + 5 + seed * 14; u += 1.4) {
          const next = v + (roll() - 0.5) * 0.16
          const a = way.place(Math.min(way.total, u), v),
            b = way.place(Math.min(way.total, u + 1.4), next)
          if (seen(a[0], a[1], 2)) {
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              nx = (-(b[1] - a[1]) / l) * 0.03,
              nz = ((b[0] - a[0]) / l) * 0.03
            add(kinds.tar, [[a[0] - nx, a[1] - nz, 0, -1], [b[0] - nx, b[1] - nz, 1.4, -1], [b[0] + nx, b[1] + nz, 1.4, 1], [a[0] + nx, a[1] + nz, 0, 1]], seed)
          }
          v = next
        }
      }
      if (seed < 0.75) {
        const p = way.place(s, (m.span ?? 3) * (roll() < 0.5 ? 0.5 : -0.5) + (roll() - 0.5) * 0.4),
          [dx, dz] = way.dir[way.find(s)]
        square(kinds.cover, p[0], p[1], dx, dz, 0.86, 0.86, seed)
      }
      if (roll() < 0.6) {
        const side = roll() < 0.5 ? -1 : 1,
          p = way.place(s, side * (h - 0.27)),
          [dx, dz] = way.dir[way.find(s)]
        square(kinds.drain, p[0], p[1], dx, dz, 0.62, 0.36, seed)
      }
      if (roll() < 0.4) {
        const side = roll() < 0.5 ? -1 : 1,
          p = way.place(s, side * (h + 1.75)),
          [dx, dz] = way.dir[way.find(s)]
        if (!quiet(p[0], p[1])) square(roll() < 0.6 ? kinds.cover : kinds.hatch, p[0], p[1], dx, dz, 0.72, 0.72, seed)
      }
    }
    if (!lines) continue

    // Lines stop where a street of similar size crosses, and at a zebra.
    const { gaps, stops } = passages(f, joint, signals)
    for (const q of stops) {
      const [x, z] = way.place(q.s, 0),
        [dx, dz] = way.dir[way.find(q.s)]
      q.line = q.signal && !quiet(x, z)
      const known = mapped.some((p) => Math.hypot(p.x - x, p.z - z) < 15) || zebras.some((p) => Math.hypot(p.x - x, p.z - z) < 9)
      const named = q.cross.some((p) => p.f.en && p.f.w >= 6.6)
      if (known || !named || f.w < 8 || !(q.signal || (inner && f.w >= 9 && q.wide >= 9)) || quiet(x, z)) continue
      const [u, v] = way.place(q.node + q.sign * (q.back - 1.6), 0)
      zebra({ x: u, z: v, dx, dz, half: h + 0.5, depth: 2.4 })
    }
    for (const q of mapped)
      for (const [k, d] of way.dir.entries()) {
        const u = q.x - way.pts[k].x,
          v = q.z - way.pts[k].z
        const s = u * d[0] + v * d[1]
        if (s < -1 || s > way.at[k + 1] - way.at[k] + 1 || Math.abs(v * d[0] - u * d[1]) > h + 1 || Math.abs(q.dx * d[0] + q.dz * d[1]) < 0.8) continue
        gaps.push([way.at[k] + s - q.depth / 2 - 0.8, way.at[k] + s + q.depth / 2 + 0.8])
        break
      }
    const free = without(0, way.total, gaps)
    for (const { s, sign, line: stop } of stops) {
      if (!stop) continue
      // Traffic keeps to the right. Those who arrive wait at the line.
      const arriving = sign < 0
      if (f.one && !arriving) continue
      const lo = f.one ? m.min : arriving ? m.min + m.split * m.span : m.min,
        hi = f.one ? m.max : arriving ? m.max : m.min + m.split * m.span
      const a = s + sign * 0.05,
        b = s + sign * 0.4
      strip(way, kinds.white, Math.min(a, b), Math.max(a, b), (lo + hi) / 2, hi - lo - 0.3, wear)
    }
    const ends = stops.map((q) => q.s)
    for (const [from, to] of free) {
      if (to - from < 5) continue
      const inland = !quiet(...way.place((from + to) / 2, 0))
      if (!inland) continue
      const waiting = (s) => ends.some((e) => Math.abs(e - s) < 1.2)
      for (let k = 1; k < m.count; k++) {
        const d = m.min + k * m.span
        if (!f.one && k === m.split) {
          if (m.count >= 4) for (const side of [-0.13, 0.13]) draw(kinds.white, from, to, d + side, line, wear)
          else if (m.count === 3 || chance < 0.5) draw(kinds.white, from, to, d, line, wear)
          else dashes(way, left, from, to, d, 3, 3, wear)
          continue
        }
        // Nobody may change the lane right before the lights.
        const a = waiting(from) && !f.one ? from + 14 : from,
          b = waiting(to) ? to - 18 : to
        if (b - a < 9) {
          draw(kinds.white, from, to, d, line, wear)
          continue
        }
        if (a > from) draw(kinds.white, from, a, d, line, wear)
        if (b < to) draw(kinds.white, b, to, d, line, wear)
        dashes(way, left, a, b, d, 3, 6, wear)
      }
      for (const [side, d, bay] of [[-1, -h, m.left], [1, h, m.right]]) {
        const luck = hash(f.en + 'edge' + side)
        const highway = /Highway|Riverbank|Isakov|Tunnel/.test(f.en) || (!inner && f.w >= 12),
          yellow = f.en === 'Sarmen Street' || (f.w < 12 && luck < 0.3)
        for (const [lo, hi, centre] of middle(f, way, from, to, side)) {
          if (centre === 3) continue
          if (centre) {
            draw(kinds.white, lo, hi, d - side * 0.12, line, wear)
            // The line of the other carriageway is covered, so this one has two.
            if (centre === 2) draw(kinds.white, lo, hi, d + side * 0.12, line, wear)
          }
          else if (bay === 1 && inner) {
            // Paid parking is framed in red.
            const edge = side < 0 ? m.min : m.max
            if (Math.abs(edge - d) > 1.7 && hi - lo > 7) {
              draw(kinds.red, lo + 1, hi - 1, edge, 0.1, wear)
              for (let s = lo + 1; s < hi - 1; s += 6) draw(kinds.red, s, s + 0.1, (edge + d) / 2, Math.abs(edge - d) - 0.1, wear)
            }
          } else if (highway) draw(kinds.white, lo, hi, d - side * 0.32, 0.1, wear)
          else if (yellow) draw(kinds.yellow, lo, hi, d - side * 0.24, line, wear)
        }
      }
    }
    // Arrows, twice before a large crossing.
    if (!(m.span >= 2.44)) continue
    for (const dir of [1, -1]) {
      const turns = dir === 1 ? m.forward : m.backward
      if (!turns) continue
      // The last free stretch before the end that the cars drive to.
      const [from, to] = (dir === 1 ? free.at(-1) : free[0]) ?? [0, 0]
      if (to - from < 13) continue
      for (const inset of [6, 32]) {
        if (inset > 6 && to - from < 46) continue
        const at = dir === 1 ? to - inset : from + inset
        const [dx, dz] = way.dir[way.find(at)]
        for (let i = 0; i < turns.length; i++) {
          const mask = parseInt(turns[i], 16)
          if (!mask) continue
          const lane = dir === 1 ? m.split + i : m.split - 1 - i
          const [x, z] = way.place(at, m.min + (lane + 0.5) * m.span)
          if (!quiet(x, z) && left(at - 1.5, at + 1.5, m.min + (lane + 0.5) * m.span).length === 1) arrow(x, z, dx * dir, dz * dir, mask, wear)
        }
      }
    }
  }
  function dashes(way, left, from, to, d, on, off, seed) {
    for (let s = from + (off - on) / 2 + 0.5; s + on * 0.6 < to; s += on + off)
      for (const [a, b] of left(s, Math.min(to, s + on), d)) if (b - a > on * 0.6) strip(way, kinds.white, a, b, d, line, seed)
  }

  // Dust collects along the stone.
  const edges = runs?.(zebras) ?? []
  for (const q of edges) {
    const a = [q.x + q.dx * q.from, q.z + q.dz * q.from],
      b = [q.x + q.dx * q.to, q.z + q.dz * q.to]
    if (!seen((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (q.to - q.from) / 2 + 1)) continue
    const w = 0.34,
      ex = q.ex ?? q.ox,
      ez = q.ez ?? q.oz
    add(kinds.gutter, [[...a, q.from, 0], [...b, q.to, 0], [b[0] - ex * w, b[1] - ez * w, q.to, w], [a[0] - q.ox * w, a[1] - q.oz * w, q.from, w]], 0)
  }
  // A square of open soil round each tree that stands in the paving.
  for (const [x, z] of trees) {
    let best = 4.6,
      hit
    for (const e of walls) {
      const t = Math.max(0, Math.min(e.l, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      const d = Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.f.w / 2
      if (d < best) {
        best = d
        hit = e
      }
    }
    if (!hit || best > look(hit.f).reach + 0.3 || best < 0.9 || quiet(x, z) || onLawn(x, z)) continue
    const grate = look(hit.f).inner && hash(hit.f.en + 'grate') < 0.3
    const side = Math.min(1.24, 2 * (best - 0.62))
    if (side > 0.55) square(grate ? kinds.grate : kinds.pit, x, z, hit.nx, hit.nz, side, side, side)
  }
  // Mended ground lies below the paint.
  const order = (q) => (q.kind === kinds.patch ? 0 : q.kind === kinds.tar || q.kind === kinds.gutter ? 1 : q.kind >= kinds.cover ? 2 : 3)
  out.sort((a, b) => order(a) - order(b))
  return { shapes: out, zebras, runs: edges }
}

// The tyres polish two soft darker bands into every lane, in some more than in
// others. Where cars wait, oil drips on the middle of the lane.
export function wheelTracks(c, streets, joint, signals) {
  c.lineCap = 'butt'
  for (const f of streets) {
    const m = f.marking,
      way = track(f)
    if (way.total < 2 || !m?.count) continue
    const { gaps, stops } = passages(f, joint, signals)
    const free = without(0, way.total, gaps)
    const band = (from, to, d, width, tone) => {
      c.strokeStyle = tone
      c.lineWidth = width
      c.beginPath()
      c.moveTo(...way.place(from, d))
      for (const [k, s] of way.at.entries()) if (s > from && s < to) c.lineTo(...way.place(s, d, Math.max(0, k - 1)))
      c.lineTo(...way.place(to, d))
      c.stroke()
    }
    for (let i = 0; i < m.count; i++) {
      const d = m.min + (i + 0.5) * m.span,
        used = hash(f.en + f.w + 'lane' + i)
      const tone = '#464a53' + Math.round(6 + 15 * used).toString(16).padStart(2, '0')
      for (const side of [-0.8, 0.74]) for (const [from, to] of free) for (const width of [1.05, 0.55]) band(from, to, d + side, width, tone)
      for (const q of stops) {
        if (!q.signal || (q.sign < 0 ? i < m.split && !f.one : i >= m.split || f.one)) continue
        const end = q.s + q.sign * 0.5
        for (const l of [24, 15, 8]) {
          const far = Math.max(0, Math.min(way.total, end + q.sign * l * (0.7 + 0.6 * used)))
          if (Math.abs(far - end) > 2) band(Math.min(end, far), Math.max(end, far), d + 0.1, 0.62, '#3a3c4212')
        }
      }
    }
  }
}
const tints = { 1: '#e6e4dc', 2: '#d8a93a', 3: '#b0493c', 4: '#5f6269' }
// Far tiles: the same shapes in the picture of the ground.
export function paintFar(c, shapes) {
  for (const { kind, poly } of shapes) {
    if (!tints[kind]) continue
    c.fillStyle = tints[kind]
    c.beginPath()
    for (const p of poly) c.lineTo(p[0], p[1])
    c.fill()
  }
}
// Near tiles: triangles that lie on the ground, in the frame of its plane.
export function paintArrays(shapes, net, x, z) {
  const position = [],
    normal = [],
    mark = [],
    half = net.size / 2
  const light = [0, 0, 1]
  for (const { kind, poly, seed } of shapes) {
    let turn = 0
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i],
        q = poly[(i + 1) % poly.length]
      turn += p[0] * q[1] - q[0] * p[1]
    }
    // Every triangle shows its front to the sky.
    const up = turn < 0
    drape(net, poly.map(([u, v, s, t]) => [u - x, v - z, s, t]), (part) => {
      for (let i = 2; i < part.length; i++)
        for (const p of up ? [part[0], part[i - 1], part[i]] : [part[0], part[i], part[i - 1]]) {
          position.push(p[0] - half, half - p[1], net.height(p[0], p[1]))
          net.light(p[0], p[1], light, 0)
          normal.push(light[0], light[1], light[2])
          mark.push(p[2], p[3], kind, seed)
        }
    })
  }
  return { position, normal, mark }
}
