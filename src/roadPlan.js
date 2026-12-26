import { keys } from './groundCover.js'
import { vegetation } from './vegetation.js'
import { east, south } from './streets.js'
import { elevation } from './elevation.js'

// What a street looks like and where its kerb runs. No browser code here, so
// that tests can walk along every kerb of the city.

export const hash = (text) => {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619)
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296
}
// Lanes with a ground of their own: no kerb, no paint, the old colours.
export const oldLane = (f) => /^(Simeon Yerevantsi|Noragyugh|Kond|Rustaveli)/.test(f.en)
// A street has kerbs and footways, also a narrow one-way street with a name.
// Service lanes, dead ends and yard drives do not. Emin Street is drawn by
// eminStreet.js.
const alley = /lane|deadlock|lines|bridge|sari tagh?|hovsep emin|նրբանցք/i
export const isStreet = (f) =>
  f.type === 'road' && f.en !== 'Republic Square' && !oldLane(f) && (f.w >= 6 || (!!f.en && (f.w >= 5.5 || (f.w >= 4.4 && !alley.test(f.en)))))
export const central = (x, z) => Math.hypot(x + 6150, z - 3300) < 1280
// The same paving goes on in the south, down to Agatangeghos and Kochar Street.
const paved = (x, z) => central(x, z) || Math.hypot(x + 5900, z - 4050) < 950

// An avenue can be on the map as two or three one-way roads of two lanes each.
const large = (f) => f.w >= 9 || (!!f.one && !!f.en && f.w >= 7)

// Seen in photos: grey wave pavers on Mashtots and Nalbandyan, red tuff slabs
// on Tumanyan. The other streets are dealt out by their name.
const seen = { 'Mesrop Mashtots Avenue': 'wave', 'Nalbandyan Street': 'wave', 'Tumanyan Street': 'tuff', 'Abovyan Street': 'basalt' }
const looks = new Map()
export function look(f) {
  const { x, z } = f.pts[0]
  // The middle of the street decides, its first point can lie across the river.
  const mid = f.pts[f.pts.length >> 1]
  // Upper Abovyan begins in the centre and leaves it: its slabs go on to the end.
  const inner = paved(mid.x, mid.z) || (central(x, z) && x > -6900)
  const key = f.en + f.w + inner
  let found = looks.get(key)
  if (found) return found
  const chance = hash(f.en || Math.round(x) + '/' + Math.round(z))
  // New asphalt is dark, after twenty summers it is light and full of cracks.
  // The large streets of the centre are mended most often.
  const grey = Math.round(93 + (inner && f.w >= 9 ? 15 : 25) * hash(f.en + 'tone' + f.w))
  const walk = !inner
    ? f.w >= 9 && chance < 0.35 ? 'concrete' : 'footway'
    : (seen[f.en] ?? (chance < 0.32 ? 'basalt' : chance < 0.48 ? 'wave' : chance < 0.72 ? 'concrete' : chance < 0.88 ? 'tuff' : 'footway'))
  found = {
    inner,
    chance,
    road: `rgb(${grey},${grey + 3},${grey + 10})`,
    walk: keys[walk],
    // The old game left 2.3 m on each side for people. Avenues get more.
    reach: f.w >= 12 ? 4.4 : f.w >= 9 ? 3.6 : 2.3,
    stone: 0.23 + 0.2 * hash(f.en + 'kerb'),
    // Small streets have no lines in reality.
    lines: f.w >= 12 ? 2 : f.w >= 7 && (f.en || f.marking?.mapped) ? 1 : 0,
  }
  if (f.en) looks.set(key, found)
  return found
}

// How far a street goes on in nearly the same direction from point k.
function reach(pts, k, step) {
  let a = pts[k],
    b = pts[k + step],
    total = Math.hypot(b.x - a.x, b.z - a.z)
  const ux = (b.x - a.x) / total,
    uz = (b.z - a.z) / total
  for (let i = k + step; total < 30 && pts[i + step]; i += step) {
    const p = pts[i],
      q = pts[i + step],
      l = Math.hypot(q.x - p.x, q.z - p.z)
    if (!l) continue
    if (((q.x - p.x) * ux + (q.z - p.z) * uz) / l < 0.985) break
    total += l
  }
  return total
}
// Where the kerbs of the streets meet. "bends" are the rounded corners: each
// one says where the stone leaves the straight kerb (from, to), the middle of
// the arc and its radius. "arms" gives for a street, a point k of it and a
// direction (1 or -1) how far from the point its kerb starts: "after" on the
// side of growing angles, "before" on the other side. "turns" are the outer sides
// of sharp bends, where the stone runs in an arc round the node.
export function joints(streets, posts = []) {
  const nodes = new Map(),
    arms = new Map()
  for (const f of streets) {
    const list = []
    arms.set(f, list)
    for (const [k, node] of f.pts.entries())
      for (const step of [-1, 1]) {
        const next = f.pts[k + step]
        if (!next) continue
        const l = Math.hypot(next.x - node.x, next.z - node.z)
        if (l < 0.05) continue
        const around = nodes.get(node) ?? nodes.set(node, []).get(node)
        const arm = { f, k, node, step, l, dx: (next.x - node.x) / l, dz: (next.z - node.z) / l, h: f.w / 2, length: reach(f.pts, k, step), after: 0, before: 0, others: around }
        around.push(arm)
        list[2 * k + (step > 0 ? 1 : 0)] = arm
      }
  }
  // The way along an arm to the asphalt of the next crossing. The islands
  // between two carriageways are narrow, their corners share that space.
  function clear(arm) {
    let at = 0
    for (let k = arm.k; at < 30 && arm.f.pts[k + arm.step]; k += arm.step) {
      const p = arm.f.pts[k],
        q = arm.f.pts[k + arm.step]
      at += Math.hypot(q.x - p.x, q.z - p.z)
      const cross = nodes.get(q).filter((o) => o.f !== arm.f && Math.abs(o.dx * arm.dx + o.dz * arm.dz) < 0.9)
      if (cross.length) return at - Math.max(...cross.map((o) => o.h))
    }
    return Infinity
  }
  const bends = [],
    turns = []
  for (const [node, around] of nodes) {
    if (around.length < 2) continue
    for (const a of around) a.angle = Math.atan2(a.dz, a.dx)
    around.sort((a, b) => a.angle - b.angle)
    for (const [i, a] of around.entries()) {
      const b = around[(i + 1) % around.length]
      let gap = b.angle - a.angle
      if (gap <= 0) gap += Math.PI * 2
      const s = Math.sin(gap),
        c = Math.cos(gap)
      // Where the two kerb lines would cross, measured along both streets.
      const along = Math.abs(s) < 0.03 ? 0 : (b.h + a.h * c) / s,
        other = Math.abs(s) < 0.03 ? 0 : (a.h + b.h * c) / s
      a.after = Math.max(-2.5, along)
      b.before = Math.max(-2.5, other)
      if (gap > 2.75) {
        a.after = Math.min(2.5, a.after)
        b.before = Math.min(2.5, b.before)
      }
      if (gap > Math.PI + 0.25 && Math.abs(a.h - b.h) < 0.35) {
        a.after = b.before = 0
        turns.push({ node, a, r: (a.h + b.h) / 2, start: a.angle + Math.PI / 2, turn: gap - Math.PI })
        continue
      }
      if (gap < 0.45 || gap > 2.75 || along < -1 || other < -1) continue
      const lean = 1 / Math.tan(gap / 2)
      const room = Math.min(a.length * 0.8 - along, b.length * 0.8 - other, (clear(a) - along) / 2, (clear(b) - other) / 2)
      const wide = Math.min(a.f.w, b.f.w)
      let r = Math.min(wide >= 9 ? 5 : wide >= 7 ? 4.4 : 3.6, room / lean)
      if (r < 0.4) continue
      const corner = { x: node.x + a.dx * along - a.dz * a.h, z: node.z + a.dz * along + a.dx * a.h }
      const middle = () => ({ x: corner.x + a.dx * r * lean - a.dz * r, z: corner.z + a.dz * r * lean + a.dx * r })
      let o = middle()
      // A lamp, a tree or a sign keeps its place on the footway.
      const near = posts.filter((p) => Math.abs(p.x - corner.x) < 7 && Math.abs(p.z - corner.z) < 7)
      while (r > 1 && near.some((p) => {
        const u = p.x - corner.x,
          v = p.z - corner.z
        const da = -u * a.dz + v * a.dx,
          db = u * b.dz - v * b.dx
        return da > -0.4 && db > -0.4 && da < r && db < r && Math.hypot(p.x - o.x, p.z - o.z) > r - 0.35
      })) {
        r -= 0.5
        o = middle()
      }
      const t = r * lean
      a.after = along + t
      b.before = other + t
      bends.push({
        node, a, b, r, o, corner,
        from: { x: corner.x + a.dx * t, z: corner.z + a.dz * t },
        to: { x: corner.x + b.dx * t, z: corner.z + b.dz * t },
        turn: Math.PI - gap,
      })
    }
  }
  return { bends, arms, turns }
}
export function cornerPath(c, q) {
  c.beginPath()
  c.moveTo(q.node.x, q.node.z)
  c.lineTo(q.from.x, q.from.z)
  const start = Math.atan2(q.from.z - q.o.z, q.from.x - q.o.x)
  // Walking from a to b the arc bends towards the crossing.
  c.arc(q.o.x, q.o.z, q.r, start, start - q.turn, true)
  c.closePath()
}

// For each patch of 2.25 m the direction of the nearest street and the place
// of its kerb, so that slabs run along the kerb. Two bytes of angle, one byte
// of offset. Goes into a small picture without blending.
export const frameSide = 64
export function frames(x, z, span, roads) {
  const cell = span / frameSide
  const best = new Float32Array(frameSide * frameSide).fill(60)
  const out = new Uint8Array(frameSide * frameSide * 4).fill(255)
  for (let i = 0; i < out.length; i += 4) out[i] = out[i + 1] = out[i + 2] = 0
  for (const f of roads) {
    const h = f.w / 2,
      pad = h + (isStreet(f) ? 16 : 5)
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l < 0.3) continue
      const nx = (b.x - a.x) / l,
        nz = (b.z - a.z) / l
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - pad - x) / cell)),
        i1 = Math.min(frameSide - 1, Math.floor((Math.max(a.x, b.x) + pad - x) / cell))
      const j0 = Math.max(0, Math.floor((Math.min(a.z, b.z) - pad - z) / cell)),
        j1 = Math.min(frameSide - 1, Math.floor((Math.max(a.z, b.z) + pad - z) / cell))
      if (i0 > i1 || j0 > j1) continue
      let turn = Math.atan2(nz, nx)
      if (turn < 0) turn += Math.PI
      const code = Math.min(65535, Math.round((turn / Math.PI) * 65535)),
        exact = (code / 65535) * Math.PI
      const sx = -Math.sin(exact),
        sz = Math.cos(exact)
      const middle = (a.x + 6000) * sx + (a.z - 3000) * sz
      const phase = [-1, 1].map((side) => Math.round((((((middle + side * h) % 1.2) + 1.2) % 1.2) / 1.2) * 255))
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const u = x + (i + 0.5) * cell - a.x,
            v = z + (j + 0.5) * cell - a.z
          const t = Math.max(0, Math.min(l, u * nx + v * nz))
          const d = Math.hypot(u - t * nx, v - t * nz) - h
          const n = j * frameSide + i
          if (d >= best[n] || d > pad - h) continue
          best[n] = d
          out[n * 4] = code >> 8
          out[n * 4 + 1] = code & 255
          out[n * 4 + 2] = phase[u * sx + v * sz > 0 ? 1 : 0]
        }
    }
  }
  return out
}

// The narrow end between two carriageways that run together is asphalt, a tip
// with stones needs this much room.
export const tip = 0.9
// The two halves of these avenues lie up to 6 m apart on the map. The real streets
// have no paved strip there: a double white line on Baghramyan, and a row of painted
// concrete blocks on Arshakuniats (photos of 2019, see CREDITS.md).
const joined = new Set(['Marshal Baghramyan Avenue', 'Arshakuniats Avenue']),
  widest = 6.2
export const openMiddle = (f) => joined.has(f.en) && f.w > 10
export const tipOf = (a, b) => (a.en === b.en && openMiddle(a) && openMiddle(b) ? widest : tip)
// For a place between two such halves: the point halfway between their kerbs, how far
// these lie apart, and the edge on one side. Else nothing.
export function middleOf(x, z, net) {
  const sides = []
  for (const e of net.near(x, z)) {
    if (!e.street.one || !openMiddle(e.street)) continue
    const t = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz,
      off = (x - e.a.x) * e.nz - (z - e.a.z) * e.nx - e.street.w / 2
    // The middle is on the left of everybody who drives there.
    if (t > -0.5 && t < e.length + 0.5 && off > -0.4 && off < widest) sides.push({ e, off })
  }
  sides.sort((p, q) => p.off - q.off)
  const p = sides[0],
    q = p && sides.find((o) => o.e.street.en === p.e.street.en && o.e.nx * p.e.nx + o.e.nz * p.e.nz < -0.9)
  if (!q || p.off + q.off > widest) return null
  const step = (q.off - p.off) / 2
  return { x: x + p.e.nz * step, z: z - p.e.nx * step, gap: p.off + q.off, edge: p.e }
}
export function narrows(streets) {
  const list = edgesOf(streets),
    out = []
  // From both sides: they lean a little against each other.
  for (const e of list)
    for (const o of list) {
      if (o.f === e.f || Math.abs(e.nx * o.nx + e.nz * o.nz) < 0.92) continue
      const tip = tipOf(e.f, o.f),
        reach = e.f.w / 2 + o.f.w / 2 + tip
      if (Math.min(o.a.x, o.b.x) > Math.max(e.a.x, e.b.x) + reach || Math.max(o.a.x, o.b.x) < Math.min(e.a.x, e.b.x) - reach) continue
      if (Math.min(o.a.z, o.b.z) > Math.max(e.a.z, e.b.z) + reach || Math.max(o.a.z, o.b.z) < Math.min(e.a.z, e.b.z) - reach) continue
      // Where o begins and ends along e, and how far beside it lies there.
      const at = [o.a, o.b].map((p) => ({ s: (p.x - e.a.x) * e.nx + (p.z - e.a.z) * e.nz, d: (p.z - e.a.z) * e.nx - (p.x - e.a.x) * e.nz }))
      at.sort((p, q) => p.s - q.s)
      const [p, q] = at,
        side = p.d + q.d > 0 ? 1 : -1,
        gap = (s) => side * (p.d + ((q.d - p.d) * (s - p.s)) / (q.s - p.s || 1)) - e.f.w / 2 - o.f.w / 2
      let lo = Math.max(0, p.s),
        hi = Math.min(e.l, q.s)
      if (hi - lo < 0.2) continue
      const [g, h] = [gap(lo), gap(hi)]
      if ((g > tip && h > tip) || (g < 0.02 && h < 0.02)) continue
      const cross = lo + ((tip - g) / (h - g || 1)) * (hi - lo)
      if (g > tip) lo = Math.max(lo, cross - 0.45)
      if (h > tip) hi = Math.min(hi, cross + 0.45)
      const corner = (s, d) => ({ x: e.a.x + e.nx * s - e.nz * d * side, z: e.a.z + e.nz * s + e.nx * d * side })
      const near = e.f.w / 2 - 0.2,
        far = (s) => Math.max(near, e.f.w / 2 + gap(s) + 0.2)
      out.push({ f: e.f.w > o.f.w ? e.f : o.f, pts: [corner(lo, near), corner(hi, near), corner(hi, far(hi)), corner(lo, far(lo))] })
    }
  return out
}
function edgesOf(streets) {
  const edges = []
  for (const f of streets)
    for (let k = 1; k < f.pts.length; k++) {
      const a = f.pts[k - 1],
        b = f.pts[k],
        l = Math.hypot(b.x - a.x, b.z - a.z)
      if (l > 0.5) edges.push({ f, a, b, l, nx: (b.x - a.x) / l, nz: (b.z - a.z) / l })
    }
  return edges
}

// The walls that look at a street: wall from p to q, the street "hit", the
// room between them, and foot(r, d), the point d metres before the kerb.
const furthest = 22
function* fronts(blocks, streets, paths = []) {
  const edges = edgesOf(streets)
  for (const b of [...blocks, ...paths]) {
    const path = b.type === 'path'
    for (let k = 0; k < b.pts.length - (path ? 1 : 0); k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % b.pts.length]
      const l = Math.hypot(q.x - p.x, q.z - p.z)
      if (l < 2) continue
      const dx = (q.x - p.x) / l,
        dz = (q.z - p.z) / l,
        mx = (p.x + q.x) / 2,
        mz = (p.z + q.z) / 2
      let best = path ? 11 : furthest,
        hit
      for (const e of edges) {
        if (Math.abs(dx * e.nx + dz * e.nz) < (path ? 0.96 : 0.86)) continue
        const t = (mx - e.a.x) * e.nx + (mz - e.a.z) * e.nz
        if (t < -3 || t > e.l + 3) continue
        const d = Math.abs((mz - e.a.z) * e.nx - (mx - e.a.x) * e.nz) - e.f.w / 2
        if (d > 0.4 && d < best) {
          best = d
          hit = e
        }
      }
      if (!hit) continue
      const side = (mz - hit.a.z) * hit.nx - (mx - hit.a.x) * hit.nz > 0 ? 1 : -1
      const away = (r) => Math.abs((r.z - hit.a.z) * hit.nx - (r.x - hit.a.x) * hit.nz) - hit.f.w / 2
      const shift = (r, d) => ({ x: r.x + hit.nz * side * d, z: r.z - hit.nx * side * d })
      yield { b, p, q, hit, best, path, away, shift, foot: (r, d = -0.4) => shift(r, away(r) - d) }
    }
  }
}
// Houses far behind an avenue outside the centre: shops have a pavement of
// their own along the wall, trees and grass lie between it and the footway.
const shopWalk = 3.6
const lawnRoom = ({ b, hit, best, path }) => (path || b.custom || look(hit.f).inner || hit.f.w < 9 || best <= 7 ? 0 : best - look(hit.f).reach - shopWalk)
export function lawns(blocks, streets) {
  const out = []
  for (const q of fronts(blocks, streets)) if (lawnRoom(q) > 2.6) out.push([q.p, q.q, q.foot(q.q), q.foot(q.p)])
  return out
}
// Paving between a house and the kerb: from the wall straight to the street.
// A mapped footpath beside a street joins its footway in the same way.
export function forecourts(blocks, streets, paths = []) {
  const out = []
  for (const front of fronts(blocks, streets, paths)) {
    const { b, p, q, hit, best, path, away, shift, foot } = front,
      { walk, inner, reach } = look(hit.f)
    const room = lawnRoom(front)
    if (room > 2.6) {
      out.push({ key: walk, pts: [p, q, shift(q, shopWalk), shift(p, shopWalk)] })
      continue
    }
    // Special houses have a ground of their own, only a last gap is closed.
    const deep = path ? reach + b.w / 2 + 1.2 : b.custom ? reach + 1.9 : inner ? (large(hit.f) ? 17 : 11) : room > 0 ? furthest : 7
    if (best > deep || (path && Math.max(away(p), away(q)) > deep)) continue
    out.push({ key: walk, pts: [p, q, foot(q), foot(p)] })
  }
  return out
}
// In the centre nothing beside a street is bare earth: up to 13 m from the kerb
// of a large one and 6.5 m from others it is paved, or a bed of grass where the
// satellite sees green. [{ key, w, pts }], first the beds.
const bed = 9
export function aprons(streets) {
  const out = []
  for (const e of edgesOf(streets)) {
    const { inner, walk, reach } = look(e.f)
    if (!inner) continue
    const n = Math.max(1, Math.round(e.l / bed)),
      h = e.f.w / 2,
      wide = large(e.f)
    for (const side of [1, -1]) {
      const place = (s, d) => ({ x: e.a.x + e.nx * s - e.nz * d * side, z: e.a.z + e.nz * s + e.nx * d * side })
      const green = Array.from({ length: n }, (_, k) => {
        const p = place(((k + 0.5) * e.l) / n, h + reach + (wide ? 5 : 2.5))
        return vegetation(p.x - east, p.z - south)
      })
      for (let k = 0; k < n; k++) {
        const mean = (green[Math.max(0, k - 1)] + 2 * green[k] + green[Math.min(n - 1, k + 1)]) / 4,
          grass = mean > 0.3
        // No paving down the bank of the gorge.
        const top = place(((k + 0.5) * e.l) / n, h),
          far = place(((k + 0.5) * e.l) / n, h + (wide ? 11 : 6))
        if (Math.abs(elevation(top.x, top.z) - elevation(far.x, far.z)) > 1.6) continue
        // The ends overlap, so that no crack stays open between two pieces.
        const s0 = (k * e.l) / n - (k ? 0.05 : 2),
          s1 = ((k + 1) * e.l) / n + (k < n - 1 ? 0.05 : 2),
          d = h + (wide ? 13 : 6.5)
        out.push({ key: grass ? keys.lawn : walk, w: e.f.w, pts: [place(s0, 0), place(s1, 0), place(s1, d), place(s0, d)] })
      }
    }
  }
  // The large street has the last word.
  const rank = (q) => (q.key === keys.lawn ? 0 : 20) + q.w
  return out.sort((a, b) => rank(a) - rank(b))
}
