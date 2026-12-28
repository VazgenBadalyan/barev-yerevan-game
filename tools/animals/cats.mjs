// The cats of the yards of Yerevan, kneaded from clay (clay.mjs): a slim street cat, an
// old tom, a long-haired one and a kitten. One plan for all four (sizes), so that what is
// learned on one helps the others. Forward +z, left +x, metres.
import { Clay } from './clay.mjs'
import { stuff } from '../../src/animalRig.js'
import { clamp, named } from './kit.mjs'

const { abs, min, max, hypot, sin, cos, atan2, PI, sqrt, sign, floor } = Math
const mix = (a, b, t) => a + (b - a) * t
const step = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v))
const add = (p, q, s = 1) => [p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s]
const norm = (p) => { const l = hypot(...p) || 1; return p.map((v) => v / l) }

// ------------------------------------------------------------------ nets

// The skin inside a box, finer or coarser than elsewhere. Boxes overlap a little: the same
// skin twice shows no seam, because both are painted alike.
function region(clay, lo, hi, cell, keep) {
  const part = Object.create(clay)
  part.bounds = () => ({ lo, hi })
  const { pos, index } = part.skin(cell), faces = [], known = new Map(), out = []
  for (let i = 0; i < index.length; i += 3) {
    const f = [index[i], index[i + 1], index[i + 2]], q = [0, 1, 2].map((k) => (pos[f[0] * 3 + k] + pos[f[1] * 3 + k] + pos[f[2] * 3 + k]) / 3)
    if (keep && !keep(q)) continue
    for (const v of f) {
      if (!known.has(v)) known.set(v, out.push(pos.slice(v * 3, v * 3 + 3)) - 1)
      faces.push(known.get(v))
    }
  }
  return { pos: Float32Array.from(out.flatMap((p) => [...p])), index: Uint32Array.from(faces) }
}
// Walks from a point against a direction until it meets the skin.
function touch(clay, p, dir, far = 0.03) {
  let q = add(p, dir, far)
  for (let i = 0; i < 60; i++) {
    const d = clay.distance(...q)
    if (d < 0.00005) break
    q = add(q, dir, -d * 0.8)
  }
  return q
}
// Small nets laid by hand: eyes, nose, mouth, ears, whiskers. "points" are [place, normal, extra].
function patch(points, faces, joint, what, { soft, zone, light } = {}) {
  const P = points.map((q) => q[0]), at = (p) => {
    let best = 0, least = 1e9
    P.forEach((q, i) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < least) (least = d), (best = i) })
    return points[best]
  }
  return {
    net: { pos: Float32Array.from(P.flat()), index: Uint32Array.from(faces.flat()) },
    normals: points.flatMap((q) => q[1]), stuff: what, ...(joint ? { joint } : { clay: soft }),
    around: { shade: (p) => (light ? light(p, at(p)[2]) : 1) },
    paint: (p, n, held) => ({ normal: at(p)[1], ...(zone ? zone(p, at(p)[2], held) : { zone: [at(p)[2]?.ring ?? 0, clamp(0.5 + 0.5 * (at(p)[2]?.top ?? -1)), 0, 0] }) }),
  }
}
const mirrorPart = (points, faces) => [points.map(([p, n, x]) => [[-p[0], p[1], p[2]], [-n[0], n[1], n[2]], x]), faces.map(([a, b, c]) => [a, c, b])]

// An eye: a leaf-shaped window with a bulge, laid onto the face. The rings are drawn around
// an upright slit, so the pupil of the shader (ring < 0.36) becomes that of a cat.
function eye(clay, { at, look, wide, high, tilt, slit, bulge }, round, rings, lift) {
  const f = norm(look), side = norm([f[2], 0, -f[0]]), up = [f[1] * side[2] - f[2] * side[1], f[2] * side[0] - f[0] * side[2], f[0] * side[1] - f[1] * side[0]]
  const points = [], faces = [], ball = add(at, f, -0.011)
  const spot = (a, b) => add(add(at, side, a), up, b)
  const put = (a, b, ring, rise) => {
    const skin = touch(clay, spot(a, b), f), p = add(skin, f, lift + rise), n = norm(add(p, ball, -1))
    points.push([p, n, { ring, top: b / high }])
  }
  const c = cos(tilt), s = sin(tilt)
  for (const [t, ring] of rings)
    for (let i = 0; i < round; i++) {
      const w = (i / round) * 2 * PI, x = cos(w), y = sin(w)
      // Pointed at both corners, fuller above.
      const lid = y * (1 - 0.3 * x * x) * (y > 0 ? 0.80 : 1), ex = x * wide, ey = lid * high
      const a = mix(0, ex * c - ey * s, t), b = mix(y * slit * high, ex * s + ey * c, t)
      put(a, b, ring, bulge * (1 - t * t))
    }
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < round; i++) {
      const j = (i + 1) % round, a = r * round + i, b = r * round + j, d = a + round, e = b + round
      if (r === 0 && rings[0][0] === 0) { faces.push([a, d, e]); if (abs(points[a][0][1] - points[b][0][1]) > 1e-5) faces.push([a, e, b]) } else faces.push([a, d, e], [a, e, b])
    }
  // The middle, when the pupil is a slit, is closed by its own points: left and right meet.
  return [points, faces]
}

// An ear: a thin cup, open to the front and to the side. t goes up, s from the inner edge
// over the back to the outer edge. The root is narrower and lies inside the head.
function ear({ inner, back, outer, tip, thick, nick }, high, around, inside, from = 0, to = around) {
  const points = [], faces = [], middle = inner.map((v, k) => (v + outer[k]) / 2)
  const place = (s, t) => {
    // The edges bow outwards, the point is round.
    const w = 1 - s, narrow = (1 - t) ** 0.62 * mix(0.80, 1.06, step(0, 0.3, t)), deep = narrow * (1 - 0.3 * t), sink = 0.10 * step(0.2, 0, t)
    return middle.map((v, k) => mix(v, tip[k], t - sink) + (w * w * (inner[k] - middle[k]) + s * s * (outer[k] - middle[k])) * narrow + 2 * w * s * (back[k] - middle[k]) * deep)
  }
  const e = 0.01, normal = (s, t) => {
    const u = add(place(min(1, s + e), t), place(max(0, s - e), t), -1), v = add(place(s, min(0.97, t + e)), place(s, max(0, min(0.97, t) - e)), -1)
    return norm([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]])
  }
  // Outside the skin goes once round the edge, so that the rim is closed.
  const row = around + 1 + (inside ? 0 : 2)
  for (let j = 0; j <= high; j++)
    for (let i = 0; i < row; i++) {
      const t = (1 - (1 - j / high) ** 1.35) * 0.995, m = inside ? i : max(0, min(around, i - 1)), rim = !inside && (i === 0 || i === row - 1)
      // An old fight has left a notch in the edge.
      const s = nick && j === Math.round(high * 0.6) ? (m === around ? 0.72 : m === around - 1 ? 0.70 : m / around) : m / around
      const n = normal(m / around, t).map((v) => -v), p = place(s, t), q = add(p, n, -thick * (1 - 0.6 * t))
      points.push([inside || rim ? q : p, inside ? n.map((v) => -v) : rim ? norm(add(p, place(0.5, t), -1)) : n, { t, s, edge: abs(s - 0.5) * 2 }])
    }
  for (let j = 0; j < high; j++)
    for (let i = 0; i + 1 < row; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1
      if (inside && (i < from || i >= to)) continue
      if (inside) faces.push([a, b, d], [a, d, c])
      else faces.push([a, d, b], [a, c, d])
    }
  return [points, faces]
}

// A smooth hose through points [x, y, z, radius]: legs and tails without knots at the joints.
// "wide" stretches it sideways. Pieces from..to of a longer line can hang on different joints.
function hose(line, from, to, wide = 1) {
  const spot = (i) => line[max(0, min(line.length - 1, i))], fine = 6, list = []
  for (let i = from; i < to; i++)
    for (let k = i === from ? 0 : 1; k <= fine; k++) {
      const [a, b, c, d] = [spot(i - 1), spot(i), spot(i + 1), spot(i + 2)], t = k / fine
      list.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)))
    }
  const big = max(1, wide)
  return {
    lo: [0, 1, 2].map((k) => min(...list.map((p) => p[k] - p[3] * big))), hi: [0, 1, 2].map((k) => max(...list.map((p) => p[k] + p[3] * big))),
    far(x, y, z) {
      let d = 1e3
      for (let i = 0; i + 1 < list.length; i++) {
        const a = list[i], b = list[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]
        const t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz || 1e-9))
        d = min(d, hypot((px - ux * t) / wide, py - uy * t, pz - uz * t) - (a[3] + (b[3] - a[3]) * t))
      }
      return wide < 1 ? d * wide : d
    },
    flipped: () => hose(line.map(([x, ...rest]) => [-x, ...rest]), from, to, wide),
  }
}

// ------------------------------------------------------------------ the plan of a cat

// Numbers of the street cat; the others change some of them.
//   size, head (against the body), limb (how thick the legs are), neck, broad (the trunk),
//   jowl (cheeks), ears, eyes (how wide open), gaze (how large), tail (how long), brush
//   (how thick), stretch (length of the trunk), snout (length of the muzzle), face (how far
//   nose and mouth lie below, metres), lift (of the
//   head), drop (shorter legs, metres), hair (0 short, 1 long), nick (a torn ear)
// Shorter legs: everything above the wrists comes down, the shins get shorter.
const lower = (y, drop) => (y < 0.03 ? y : y < 0.13 ? y - (drop * (y - 0.03)) / 0.1 : y - drop)
const higher = (y, drop) => (y < 0.03 ? y : y < 0.13 - drop ? 0.03 + ((y - 0.03) * 0.1) / (0.1 - drop) : y + drop)
const usual = { size: 1.05, head: 1.06, limb: 1, neck: 1, broad: 1, jowl: 1, ears: 1, eyes: 1, gaze: 1, tail: 1, brush: 1, stretch: 1.06, snout: 1, face: 0.0048, lift: 0, drop: 0.012, hair: 0, nick: false }

function sculpt(own = {}) {
  const o = { ...usual, ...own }, S = o.size
  // Places of the body and of the head, from the plan of a cat of 25 cm.
  const B = (x, y, z) => [x * S, lower(y, o.drop) * S, z * S * o.stretch]
  const skull = [0, 0.290 + o.lift - o.drop, 0.186 * o.stretch], hs = S * o.head
  const H = (x, y, z) => [x * hs, skull[1] * S + y * hs, skull[2] * S + (z > 0.02 ? 0.02 + (z - 0.02) * o.snout : z) * hs]
  // The tail keeps its bends when it is shorter.
  const A = (x, y, z) => B(x, 0.231 + (y - 0.231) * o.tail, -0.172 + (z + 0.172) * o.tail)
  const r = (v, k = 1) => (Array.isArray(v) ? v.map((q) => q * S * k) : v * S * k)
  const hr = (v) => (Array.isArray(v) ? v.map((q) => q * hs) : v * hs)

  const joints = {
    hips: B(0, 0.212, -0.128), spine: B(0, 0.219, -0.035), chest: B(0, 0.212, 0.062), neck: B(0, 0.226, 0.120), head: B(0, 0.278 + o.lift * 0.6, 0.158), jaw: H(0, -0.012, 0.004),
    tail1: B(0, 0.219, -0.158), tail2: A(0, 0.192, -0.229), tail3: A(0, 0.133, -0.273), tail4: A(0, 0.078, -0.316),
    ear: H(0.0245, 0.022, -0.006), tip: H(0.0245 + 0.007 * o.ears, 0.022 + 0.023 * o.ears, -0.008),
    blade: B(0.026, 0.236, 0.084), arm: B(0.030, 0.178, 0.124), fore: B(0.036, 0.131, 0.068), paw: B(0.034, 0.040, 0.078),
    thigh: B(0.026, 0.205, -0.134), shin: B(0.044, 0.136, -0.080), heel: B(0.037, 0.067, -0.176), toe: B(0.037, 0.019, -0.152),
  }
  const at = (name) => joints[name]
  const c = new Clay()
  const trunk = { reach: 0.028 * S, k: 0.040 * S }, w = o.broad
  // Ribs, breast, belly, loin, rump. A cat is slim: deeper than wide, the back a soft bow.
  c.ball(B(0, 0.187, 0.045), r([0.045 * w, 0.058, 0.080]), { joint: 'chest', ...trunk })
  c.ball(B(0, 0.184, 0.090), r([0.038 * w, 0.049, 0.041]), { joint: 'chest', ...trunk })
  c.ball(B(0, 0.188, -0.035), r([0.045 * w, 0.055, 0.082]), { joint: 'spine', ...trunk })
  c.ball(B(0, 0.202, -0.104), r([0.041 * w, 0.045, 0.057]), { joint: 'hips', ...trunk })
  c.limb(B(0, 0.231, 0.075), B(0, 0.2325, -0.110), r(0.010), r(0.0115), { joint: 'spine', reach: 0.026 * S, k: 0.03 * S })
  // The loose skin of the belly in front of the knees.
  c.ball(B(0, 0.143, -0.050), r([0.024 * w, 0.013, 0.050]), { joint: 'spine', ...trunk })
  // Neck: as deep as the head, running into back and breast without a step.
  c.limb(B(0, 0.203, 0.094), B(0, 0.272 + o.lift * 0.8, 0.157), r(0.043, o.neck), r(0.0335, o.neck), { wide: 0.88, joint: 'neck', k: 0.040 * S, reach: 0.02 * S })
  c.limb(B(0, 0.187, 0.102), B(0, 0.255 + o.lift * 0.8, 0.159), r(0.027, o.neck), r(0.0240, o.neck), { wide: 0.88, joint: 'neck', k: 0.030 * S, reach: 0.02 * S })

  // Head: a short round skull, cheeks, a small muzzle with two cushions and a chin.
  const h = { joint: 'head', reach: 0.012 * S }, d = o.face
  c.ball(H(0, 0.0015, -0.006), hr([0.0325, 0.0300, 0.0345]), { ...h, k: 0.022 * hs })
  c.ball(H(0, 0.0120, -0.0060), hr([0.0220, 0.0212, 0.0240]), { ...h, k: 0.012 * hs })
  c.ball(H(0, 0.0095, 0.0130), hr([0.0250, 0.0165, 0.0180]), { ...h, k: 0.014 * hs })
  c.ball(H(0.0195 * o.jowl, -0.0095 - (o.jowl - 1) * 0.012, 0.0060), hr([0.0165 * o.jowl, 0.0160 * o.jowl, 0.0200]), { ...h, k: 0.016 * hs, mirror: true })
  c.ball(H(0, -0.0130 - d, 0.0275), hr([0.0175, 0.0120, 0.0160]), { ...h, k: 0.012 * hs })
  c.limb(H(0, 0.0065, 0.0225), H(0, -0.0060 - d, 0.0425), hr(0.0098), hr(0.0056), { ...h, k: 0.009 * hs })
  c.ball(H(0.0078, -0.0155 - d, 0.0368), hr([0.0100, 0.0078, 0.0098]), { ...h, k: 0.005 * hs, mirror: true })
  c.limb(H(0.0120, -0.0225 - d * 0.6, 0.0100), H(0.002, -0.0250 - d, 0.0295), hr(0.0090), hr(0.0074), { joint: 'jaw', reach: 0.004 * S, k: 0.009 * hs, mirror: true })
  c.ball(H(0, -0.0252 - d, 0.0345), hr([0.0078, 0.0060, 0.0078]), { joint: 'jaw', reach: 0.004 * S, k: 0.004 * hs })
  c.ball(H(0.0168, 0.0030, 0.0350), hr([0.0088, 0.0072, 0.0060]), { k: 0.008 * hs, cut: true, mirror: true })
  // The low root of the ears.
  c.ball(H(0.0225, 0.0165, -0.0085), hr([0.0135, 0.0105, 0.0085]), { joint: 'earL', reach: 0.010 * S, k: 0.012 * hs, mirror: true, turn: [0, 20, -30] })

  // Front legs: a shoulder blade that shows, elbow at the chest, thin straight forearm.
  const leg = (line, list, joint, ks, reach) => list.forEach(([from, to], i) => c.put(hose(line, from, to), { joint: joint[i], k: i ? 0.0015 * S : ks * S, reach: reach * S, mirror: true }))
  const m = o.limb
  c.limb(B(0.021, 0.239, 0.080), B(0.029, 0.184, 0.116), r(0.013), r(0.0180), { joint: 'bladeL', mirror: true, k: 0.022 * S, reach: 0.018 * S, deep: 1.15 })
  c.limb(B(0.030, 0.180, 0.108), at('fore'), r(0.0190), r(0.0150), { joint: 'armL', mirror: true, k: 0.022 * S, reach: 0.014 * S })
  leg([[...at('fore'), r(0.0155 * m)], [...B(0.0358, 0.095, 0.0722), r(0.0130 * m)], [...B(0.0342, 0.055, 0.0766), r(0.0100 * m)], [...at('paw'), r(0.0096 * m)], [...B(0.034, 0.018, 0.0868), r(0.0100 * m)]], [[0, 3], [3, 4]], ['foreL', 'pawL'], 0.012, 0.008)
  c.ball(B(0.034, 0.0098, 0.0923), r([0.0118, 0.0098, 0.0140]), { joint: 'pawL', mirror: true, k: 0.007 * S, reach: 0.006 * S })
  for (const [dx, dz] of [[-0.0074, 0.0978], [-0.0026, 0.1018], [0.0028, 0.1018], [0.0077, 0.0974]])
    c.ball(B(0.034 + dx, 0.0076, dz), r([0.0041, 0.0074, 0.0080]), { joint: 'pawL', mirror: true, k: 0.0018 * S, reach: 0.006 * S })

  // Hind legs: a broad thigh, the knee at the belly, the heel high and bent.
  c.ball(B(0.026, 0.186, -0.118), r([0.022, 0.048, 0.047]), { joint: 'thighL', mirror: true, k: 0.026 * S, reach: 0.018 * S, turn: [-28, 0, -6] })
  c.limb(B(0.030, 0.180, -0.106), B(0.040, 0.142, -0.083), r(0.033), r(0.0215), { joint: 'thighL', mirror: true, k: 0.022 * S, reach: 0.015 * S, wide: 0.78 })
  // The back of the thigh, from the seat down into the calf.
  c.limb(B(0.029, 0.196, -0.140), B(0.037, 0.130, -0.122), r(0.024), r(0.0190), { joint: 'thighL', mirror: true, k: 0.022 * S, reach: 0.015 * S, wide: 0.8 })
  leg([[...at('shin'), r(0.0195 * m)], [...B(0.040, 0.105, -0.124), r(0.0165 * m)], [...at('heel'), r(0.0092 * m)], [...B(0.037, 0.040, -0.168), r(0.0092 * m)], [...at('toe'), r(0.0100 * m)]], [[0, 2], [2, 4]], ['shinL', 'heelL'], 0.014, 0.009)
  c.ball(B(0.037, 0.0090, -0.1430), r([0.0108, 0.0090, 0.0150]), { joint: 'toeL', mirror: true, k: 0.006 * S, reach: 0.006 * S })
  for (const [dx, dz] of [[-0.0068, -0.1370], [-0.0025, -0.1332], [0.0026, -0.1332], [0.0071, -0.1374]])
    c.ball(B(0.037 + dx, 0.0072, dz), r([0.0039, 0.0070, 0.0078]), { joint: 'toeL', mirror: true, k: 0.0018 * S, reach: 0.006 * S })

  // Tail.
  const q = o.brush, tail = [[...B(0, 0.224, -0.152), r(0.0165)], [...B(0, 0.222, -0.172), r(0.0140 * q ** 0.35)], [...at('tail2'), r(0.0118 * q)], [...at('tail3'), r(0.0112 * q * (1 + 0.18 * o.hair))], [...at('tail4'), r(0.0102 * q * (1 + 0.10 * o.hair))], [...A(0, 0.047, -0.374), r(0.0062 * q)]]
  ;['tail1', 'tail2', 'tail3', 'tail4'].forEach((joint, i) => c.put(hose(tail, i ? i + 1 : 0, i + 2), { joint, k: i ? 0.001 * S : 0.016 * S, reach: (i ? 0.014 : 0.007) * S, hold: i ? 1 : 2.6 }))

  if (o.hair) fluff(c, o, { S, hs, B, H, r, hr, skull })
  // The face is bone: it goes with the head alone, or eyes and nose, which do, would come
  // off when the neck bends.
  const pull = c.pull.bind(c), bone = { head: 1, jaw: 1, earL: 1, earR: 1 }
  c.pull = (x, y, z) => {
    const held = pull(x, y, z), f = step(-0.016, 0.006, (z - skull[2] * S) / hs) * step(-0.046, -0.030, (y - skull[1] * S) / hs)
    if (!f) return held
    const on = Object.fromEntries(held)
    let loose = 0
    for (const j in on) if (!bone[j]) { loose += on[j] * f; on[j] *= 1 - f }
    on.head = (on.head ?? 0) + loose
    return Object.entries(on).filter(([, w]) => w > 0.003).sort((a, b) => b[1] - a[1]).slice(0, 4)
  }
  return { o, S, hs, B, H, r, hr, joints, clay: c, tail, skull }
}

// Long hair: a ruff round the neck, a bib, a fringe below the belly, breeches, a plume.
function fluff(c, o, { S, hs, B, H, r, hr, skull }) {
  const f = o.hair, soft = { k: 0.030 * S, reach: 0.022 * S }
  c.ball(B(0, 0.206, 0.112), r([0.064, 0.066, 0.046]), { joint: 'chest', ...soft, turn: [-38, 0, 0] })
  c.ball(B(0, 0.224, 0.146), r([0.057, 0.053, 0.034]), { joint: 'neck', ...soft, turn: [-45, 0, 0] })
  c.ball(B(0, 0.176, 0.132), r([0.030, 0.046, 0.026]), { joint: 'chest', ...soft, turn: [-14, 0, 0] })
  c.ball(H(0.0300, -0.0190, -0.0050), hr([0.0155, 0.0190, 0.0180]), { joint: 'head', k: 0.014 * hs, reach: 0.012 * S, mirror: true })
  c.ball(B(0, 0.180, 0.000), r([0.054, 0.062, 0.115]), { joint: 'spine', ...soft })
  c.ball(B(0, 0.133, -0.020), r([0.022, 0.018, 0.078]), { joint: 'spine', ...soft })
  c.ball(B(0, 0.202, -0.104), r([0.051, 0.052, 0.058]), { joint: 'hips', ...soft })
  c.limb(B(0.038, 0.115, -0.135), B(0.037, 0.075, -0.168), r(0.0215), r(0.0140), { joint: 'shinL', mirror: true, k: 0.012 * S, reach: 0.010 * S })
  c.limb(B(0.027, 0.200, -0.146), B(0.037, 0.112, -0.160), r(0.034 * f), r(0.018 * f), { joint: 'thighL', mirror: true, k: 0.030 * S, reach: 0.018 * S, wide: 0.9 })
  c.limb(B(0.038, 0.140, 0.058), B(0.037, 0.070, 0.070), r(0.022), r(0.0135), { joint: 'foreL', mirror: true, k: 0.012 * S, reach: 0.010 * S })
  // The skin itself is laid in soft locks that run with the hair.
  const plain = c.distance.bind(c), hash = (i, j, k) => { const v = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - floor(v) }
  const cloud = (x, y, z) => {
    const i = floor(x), j = floor(y), k = floor(z), e = (t) => t * t * (3 - 2 * t), a = e(x - i), b = e(y - j), d = e(z - k)
    const row = (q, w) => mix(hash(i, j + q, k + w), hash(i + 1, j + q, k + w), a)
    return mix(mix(row(0, 0), row(1, 0), b), mix(row(0, 1), row(1, 1), b), d)
  }
  c.distance = (x, y, z, list) => {
    const d = plain(x, y, z, list)
    if (abs(d) > 0.02 * S) return d
    // None on the face and the paws.
    const face = step(0.044 * hs, 0.062 * hs, hypot(x, y - skull[1] * S, z - (skull[2] + 0.026) * S)), foot = step(0.05 * S, 0.10 * S, y)
    const along = (y * 0.75 + z * 0.65) / S, across = (y * 0.65 - z * 0.75) / S
    return d - ((cloud(abs(x / S) * 85 + 9, across * 95, along * 26) - 0.5) * 0.0075 + (cloud(x / S * 40 + 5, across * 44, along * 17 + 7) - 0.5) * 0.006) * S * f * face * max(foot, z < -0.17 * S ? 1 : 0)
  }
}

// ------------------------------------------------------------------ the coat

const groupOf = { hips: 'trunk', spine: 'trunk', chest: 'trunk', blade: 'trunk', neck: 'neck', head: 'head', jaw: 'head', ear: 'head', tip: 'head', arm: 'arm', fore: 'front', paw: 'front', thigh: 'hind', shin: 'hind', heel: 'hind', toe: 'hind', tail1: 'tail', tail2: 'tail', tail3: 'tail', tail4: 'tail' }
// How far along the tail a point is (0 root, 1 tip), and which way the tail runs there.
function onTail(line, p) {
  let best = [1e9, 0, [0, -1, 0]], run = 0
  const long = line.slice(1).reduce((s, b, i) => s + hypot(b[0] - line[i][0], b[1] - line[i][1], b[2] - line[i][2]), 0)
  line.slice(1).forEach((b, i) => {
    const a = line[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d), e = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
    const t = clamp((d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (l * l)), far = hypot(e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t)
    if (far < best[0]) best = [far, (run + t * l) / long, d.map((v) => v / l)]
    run += l
  })
  return best
}
const bands = 17 // as many bands as "along" from 0 to 1 has, see animalStripes.js

function coat({ S, hs, tail, o, skull }) {
  return (p, n, held) => {
    const x = p[0] / S, y = higher(p[1] / S, o.drop), z = p[2] / S / o.stretch, ax = abs(x)
    const X = abs(p[0]) / hs, Y = (p[1] - skull[1] * S) / hs, ahead = (p[2] - skull[2] * S) / hs, Z = ahead > 0.02 ? 0.02 + (ahead - 0.02) / o.snout : ahead
    const w = { trunk: 0, neck: 0, head: 0, arm: 0, front: 0, hind: 0, tail: 0 }
    for (const [j, v] of held) w[groupOf[j.replace(/[LR]$/, '')]] += v
    const [, t, run] = w.tail > 0 ? onTail(tail, p) : [0, 0, [0, -1, 0]]
    const top = n[1] * 0.5 + 0.5
    // Bands: rings on the tail, bows over the flanks, rings on the legs, lines over the head.
    const flank = 6.5 + (z + 0.168 + (0.2 - y) * 0.12) / 0.0285 + (0.2 - y) * 26 * step(0.095, 0.135, z)
    const u = {
      tail: 6.5 * (1 - t), trunk: flank,
      hind: 8.6 + (z + 0.12) * 12 - (0.19 - y) / 0.023,
      front: 14.2 + (z - 0.06) * 10 - (0.185 - y) / 0.022, arm: 14.3 + (z - 0.06) * 26 - (0.185 - y) / 0.034,
      neck: 8.75 + atan2(ax, (y - 0.25) * 0.8 - (z - 0.15) * 0.6 + 0.012) / 0.36,
      head: 8.75 + atan2(X, Y + 0.012 - (Z - 0.03) * 0.3) / 0.27,
    }
    // Saddle: the line of the back first, then the flanks; the tail from its tip.
    const back = clamp(0.98 - ax * 9 - (0.245 - y) * 5.5)
    const saddle = {
      trunk: back, neck: clamp(0.35 + n[1] * 0.5), head: clamp(0.30 + n[1] * 0.35 - (Z > 0.02 ? 0.25 : 0)),
      front: clamp((y - 0.10) * 3.2), arm: clamp(0.2 + (y - 0.15) * 4), hind: clamp((y - 0.10) * 3.6), tail: max(clamp(0.55 + n[1] * 0.4), step(0.80, 0.90, t)),
    }
    // White: chin, chest and toes first, then belly, blaze, legs; the back, the crown and the tail last.
    const d = o.face, muzzle = step(0.030, 0.012, hypot(X * 0.95, (Y + 0.0185 + d) * 1.0, (Z - 0.040) * 0.9))
    const blaze = step(0.0095, 0.001, X - max(0, 0.004 - d - Y) * 0.7) * step(0.030, 0.0, Y) * step(0.0, 0.02, Z)
    const white = {
      head: max(0.10 + 0.55 * step(0.014, -0.022, Y + (X - 0.014) * 0.75) * step(-0.045, 0.02, Z), 0.94 * muzzle, 0.70 * blaze, 0.90 * step(-0.014 - d * 0.6, -0.030 - d * 0.6, Y)),
      neck: mix(0.12, 0.93, step(0.35, -0.75, n[1] - (n[2] > 0 ? n[2] * 0.6 : 0))),
      trunk: max(mix(0.16, 0.86, step(0.222, 0.142, y)), 0.95 * step(0.110, 0.140, z) * step(0.235, 0.20, y)),
      front: mix(0.985, 0.56, step(0.018, 0.150, y)) + 0.05 * step(0, 1, -n[0] * sign(x)), arm: mix(0.60, 0.30, step(0.14, 0.21, y)),
      hind: mix(0.97, 0.38, step(0.015, 0.170, y)) + 0.10 * step(0, 1, -n[0] * sign(x)),
      tail: mix(0.10, 0.34, step(0.86, 0.97, t)),
    }
    // Mask: muzzle, round the eyes, ears; a good deal of it also darkens paws and tail (points of a Siamese).
    const face = step(0.050, 0.010, hypot(X, Y + 0.008 + d * 0.7, Z - 0.040))
    const mask = { head: max(face, 0.86 * step(0.018, 0.030, Y) * step(0.018, 0.028, X)), neck: 0.12, trunk: 0.08, arm: 0.1, front: mix(0.72, 0.15, step(0.03, 0.10, y)), hind: mix(0.72, 0.15, step(0.03, 0.10, y)), tail: mix(0.5, 0.80, step(0, 0.4, t)) }
    // Pale: muzzle, chin, spectacles round the eyes, throat, belly, inner sides of the legs.
    const glasses = step(0.0145, 0.0095, hypot(X - 0.0166, (Y - 0.003) * 1.25)) * step(0.012, 0.02, Z)
    const inside = clamp(-n[0] * sign(x))
    const pale = {
      head: max(0.96 * muzzle, 0.72 * glasses, 0.85 * step(-0.010 - d * 0.6, -0.028 - d * 0.6, Y)), neck: clamp(0.35 - n[1] * 0.55),
      trunk: max(0.9 * step(0.165, 0.138, y), 0.25 * step(0.20, 0.16, y)), arm: 0.1, front: 0.12 + 0.55 * inside, hind: 0.12 + 0.6 * inside, tail: clamp(0.15 - n[1] * 0.3),
    }
    // Fur runs from the nose back, down the flanks and the legs, along the tail.
    const flow = {
      head: norm([x * 14 * (1 - step(0.02, 0.0, Z) * 0.5), Y * 12, -0.9 + step(0.03, 0.05, Z) * 0.4]), neck: norm([x * 4, -0.35, -0.8]),
      trunk: norm([n[0] * 0.15, -0.30 - abs(n[0]) * 0.45, -0.85]), arm: norm([n[0] * 0.1, -0.75, -0.6]), front: [0, -1, -0.12], hind: [0, -0.9, -0.35], tail: run,
    }
    const long = { head: 0.14, neck: 0.36, trunk: 0.34, arm: 0.26, front: 0.14, hind: 0.20, tail: 0.42 }
    const all = (f) => { let s = 0; for (const k in w) if (w[k]) s += f[k] * w[k]; return s }
    const f = [0, 1, 2].map((k) => { let s = 0; for (const g in w) if (w[g]) s += flow[g][k] * w[g]; return s })
    const out = f[0] * n[0] + f[1] * n[1] + f[2] * n[2]
    return {
      zone: [clamp(all(saddle)), clamp(all(white)), clamp(all(mask)), clamp(all(pale))],
      along: clamp(all(u) / bands), long: clamp(all(long) * (1 + o.hair * 1.2)),
      flow: f.map((v, k) => v - n[k] * out * 0.9), top,
    }
  }
}

// ------------------------------------------------------------------ all parts together

function cat(own) {
  const m = sculpt(own), { o, S, H, hs, clay, joints } = m, paint = coat(m), parts = []
  const box = clay.bounds(), rim = 0.02 * S
  const lo = box.lo.map((v) => v - rim), hi = box.hi.map((v) => v + rim)
  // The head gets a finer net and its own share of triangles: that is where people look.
  const cut = (0.134 * o.stretch + o.lift * 0.5) * S - (o.head - 1.06) * 0.02 * S, low = (0.235 - o.drop) * S
  const isHead = (p, more) => p[1] > low - more && p[2] + (p[1] - (0.265 + o.lift - o.drop) * S) * 0.75 > cut - more
  parts.push({ net: region(clay, [lo[0], low - 0.01, cut - 0.06 * S], hi, 0.0019 * hs, (p) => isHead(p, 0.0025 * S)), clay, cell: 0.0019 * hs, faces: [3400, o.hair ? 860 : 890, 170], stuff: stuff.fur, paint })
  parts.push({ net: region(clay, lo, hi, 0.0026 * S, (p) => !isHead(p, 0)), clay, cell: 0.0026 * S, faces: o.hair ? [4860, 1250, 462] : [5700, 1600, 462], stuff: stuff.fur, paint })

  // Eyes.
  const E = { at: H(0.0166, 0.0028, 0.027), look: [0.44, 0.06, 0.90], wide: 0.0074 * hs * o.gaze, high: 0.0056 * hs * o.gaze * o.eyes, tilt: 0.17, slit: 0.74, bulge: 0.0019 * hs }
  const rings = [[0, 0], [0.24, 0.36], [0.80, 0.84], [1, 1]]
  const lit = (p, q) => 1 - 0.55 * step(0.35, 0.95, q?.top ?? 0)
  for (const [level, round, ring, lift] of [[0, 16, rings, 0.0004], [1, 8, [[0, 0], [0.24, 0.36], [1, 1]], 0.0009], [2, 4, [[0, 0], [1, 1]], 0.0016]]) {
    const one = eye(clay, E, round, ring, lift * hs)
    for (const part of [one, mirrorPart(...one)]) parts.push({ ...patch(...part, 'head', stuff.eye, { light: lit }), faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)) })
  }
  // Upper lids: a small fold of skin that hangs a little over the eye.
  for (const [level, many, lift] of [[0, 8, 0.0016], [1, 5, 0.0021]]) {
    const f = norm(E.look), side = norm([f[2], 0, -f[0]]), up = [f[1] * side[2] - f[2] * side[1], f[2] * side[0] - f[0] * side[2], f[0] * side[1] - f[1] * side[0]]
    const points = [], faces = [], c = cos(E.tilt), s = sin(E.tilt)
    for (let i = 0; i <= many; i++) {
      const w = PI * (0.03 + (0.94 * i) / many), x = cos(w), y = sin(w) * (1 - 0.3 * x * x) * 0.80
      for (const [grow, out] of [[0.86, lift], [1.18, lift * 0.75], [1.62, -0.0004]]) {
        const a = x * E.wide * (1 + (grow - 1) * 0.25), b = y * E.high * grow
        const skin = touch(clay, add(add(E.at, side, a * c - b * s), up, a * s + b * c), f), n = clay.normal(...skin)
        points.push([add(skin, f, out * hs * sin(w) ** 0.5), grow > 1.5 ? n : norm(add(add(n, f, 0.4), up, grow < 1 ? -0.35 : 0.15)), {}])
      }
    }
    for (let i = 0; i < many; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, b = a + 3; faces.push([a, a + 1, b + 1], [a, b + 1, b]) }
    for (const part of [[points, faces.map(([a, b, q]) => [a, q, b])], mirrorPart(points, faces.map(([a, b, q]) => [a, q, b]))])
      parts.push({ ...patch(...part, null, stuff.fur, { soft: { pull: () => [['head', 1]], normal: () => [0, 0, 1] }, zone: (p, q, held) => { const { top, ...look } = paint(p, f, held); return look } }), faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)) })
  }
  // Ears: fur outside, thin skin inside.
  const L = { inner: H(0.0085, 0.0250, 0.0060), back: H(0.0270, 0.0250, -0.0460), outer: H(0.0375, 0.0045, -0.0110), tip: H(0.0260 + 0.0155 * o.ears, 0.0140 + 0.0410 * o.ears, -0.0085), thick: 0.0014 * hs, nick: o.nick }
  const base = joints.ear, hold = { pull: (x, y) => { const t = clamp((y - base[1]) / (0.045 * hs * o.ears)), s = x > 0 ? 'L' : 'R'; return [['ear' + s, 1 - 0.9 * t], ['tip' + s, 0.9 * t]].sort((a, b) => b[1] - a[1]) } }
  for (const [level, high, around, hairy] of [[0, 8, 7, 2], [1, 4, 4, 1], [2, 2, 2, 0]])
    // Outside; inside the bare skin; and the strip along the inner edge where pale hair grows.
    for (const [inside, from, to, hair] of [[false], [true, hairy, around], ...(hairy ? [[true, 0, hairy, true]] : [])]) {
      const one = ear(L, high, around, inside, from, to), other = o.nick ? ear({ ...L, nick: false }, high, around, inside, from, to) : one
      for (const part of [one, mirrorPart(...other)])
        parts.push({
          ...patch(...part, null, inside && !hair ? stuff.inner : stuff.fur, {
            soft: { ...hold, normal: () => [0, 1, 0] },
            light: (p, q) => (hair ? 0.9 : inside ? 0.55 + 0.45 * max(q.t, q.edge ** 2) : 0.75 + 0.25 * q.t),
            zone: (p, q, held) => {
              const { top, ...k } = paint(p, points0, held)
              if (!hair) return inside ? k : { ...k, zone: [k.zone[0], 0.08, 0.86, 0], flow: norm([p[0] * 6, 0.9, -0.2]), long: 0.05, along: 0.75 / bands }
              const pale = clamp(1 - (q.s * around) / hairy) * (1 - q.t * 0.6)
              return { ...k, zone: [0, 0.08 + 0.2 * pale, 0.86 - 0.5 * pale, 0.95 * pale], along: 0.75 / bands, long: 0.4, flow: [sign(p[0]), 0.6, 0] }
            },
          }),
          faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)),
        })
    }
  // Nose: a small leather triangle; the line of the mouth below it; whiskers.
  const ahead = [0, 0, 1], onFace = (x, y, lift) => { const [X, Y, Z] = H(x, y - o.face, 0.02); return add(touch(clay, [X, Y, Z], ahead, 0.05 * hs), ahead, lift * hs) }
  const leather = (rows, lift) => {
    const points = [], faces = []
    rows.forEach(([y, half, n], j) => { for (let i = 0; i <= n; i++) { const x = n ? (i / n - 0.5) * 2 * half : 0; points.push([onFace(x, y, lift), norm([x * 90, 0.25 - j * 0.25, 0.9]), { x: abs(x), j }]) } })
    let from = 0
    for (let j = 0; j + 1 < rows.length; j++) {
      const n = rows[j][2], m = rows[j + 1][2], a = from, b = from + n + 1
      for (let i = 0; i < n; i++) faces.push([a + i, b + min(m, i), a + i + 1])
      for (let i = 0; i < m; i++) faces.push([b + i, b + i + 1, a + min(n, i + 1)])
      from = b
    }
    return [points, faces]
  }
  const nostril = (p, q) => (q.j === 2 && q.x > 0.002 ? 0.1 : 1)
  parts.push({ ...patch(...leather([[-0.0032, 0.0040, 4], [-0.0053, 0.0048, 4], [-0.0077, 0.0037, 4], [-0.0100, 0.0009, 1]], 0.0005), 'head', stuff.nose, { light: nostril }), faces: [1e6, 0, 0] })
  parts.push({ ...patch(...leather([[-0.0032, 0.0043, 2], [-0.0062, 0.0048, 2], [-0.0100, 0, 0]], 0.0018), 'head', stuff.nose), faces: [0, 1e6, 0] })
  parts.push({ ...patch(...leather([[-0.0028, 0.0055, 1], [-0.0110, 0, 0]], 0.0030), 'head', stuff.nose), faces: [0, 0, 1e6] })
  const line = (dots, half) => {
    const points = [], faces = []
    dots.forEach(([x, y, k], i) => {
      const a = dots[max(0, i - 1)], b = dots[min(dots.length - 1, i + 1)], d = norm([-(b[1] - a[1]), b[0] - a[0], 0])
      for (const s of [-1, 1]) points.push([onFace(x + d[0] * half * k * s, y + d[1] * half * k * s, 0.0004), ahead, {}])
      if (i) faces.push([2 * i - 2, 2 * i, 2 * i - 1], [2 * i - 1, 2 * i, 2 * i + 1])
    })
    return [points, faces]
  }
  const smile = line([[0, -0.0102, 0.8], [0, -0.0165, 1], [0.0045, -0.0200, 1], [0.0095, -0.0214, 1], [0.0130, -0.0214, 0.4]], 0.00055)
  for (const part of [smile, mirrorPart(...smile)]) parts.push({ ...patch(...part, 'head', stuff.claw), faces: [1e6, 0, 0] })
  for (const side of [1, -1])
    [[0.0130, -0.0125, 0.35, 0.10], [0.0140, -0.0150, 0.15, -0.02], [0.0130, -0.0170, 0.30, -0.16], [0.0145, -0.0135, -0.10, 0.04], [0.0142, -0.0165, -0.05, -0.12]].forEach(([x, y, ahead, up], i) => {
      const from = onFace(x, y, -0.0005), dir = norm([1, up, ahead - 0.35]), long = (0.033 + 0.0045 * ((i * 3) % 4)) * hs, points = [], faces = []
      for (const [t, half] of [[0, 0.00042], [0.5, 0.00034], [1, 0]]) for (const s of [-1, 1]) {
        const p = add(add(from, dir, long * t), [0, -0.007 * hs, -0.004 * hs], t * t)
        points.push([[p[0] * side, p[1] + s * half * hs, p[2]], [0.3 * side, 0.7, 0.6], {}])
      }
      for (const [a, b, c] of [[0, 2, 1], [1, 2, 3], [2, 4, 3]]) faces.push([a, b, c], [a, c, b])
      parts.push({ ...patch(points, faces, 'head', stuff.tooth), faces: [1e6, 0, 0] })
    })
  if (o.hair) locks(parts, m, paint)
  return { joints: named(joints), parts, facts: { high: (0.25 - o.drop) * S, long: 0.46 * S * o.stretch, wide: 0.10 * S * o.broad * (1 + 0.2 * o.hair) } }
}
const points0 = [0, 1, 0]

// Loose locks of long hair, thin leaves that stand off a little: they break the smooth edge
// of ruff, breeches, belly and tail.
function locks(parts, m, paint) {
  const { S, hs, B, clay, tail, o } = m
  let seed = 7
  const luck = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const grow = (many, long, half) => {
    const points = [], faces = []
    for (let tries = 0; points.length < many * 3 && tries < many * 40; tries++) {
      // A place near the body, brought to the skin.
      const plume = luck() < 0.45, t = luck()
      let p
      if (plume) {
        const i = min(tail.length - 2, 1 + floor(t * (tail.length - 1))), a = tail[i], b = tail[i + 1], q = luck(), w = luck() * 2 * PI
        p = [0, 1, 2].map((k) => mix(a[k], b[k], q) + (k ? (k === 1 ? sin(w) * 0.8 : sin(w) * 0.6) : cos(w)) * 0.03 * S)
      } else p = B((luck() - 0.5) * 0.15, 0.09 + luck() * 0.21, -0.20 + luck() * 0.40)
      for (let i = 0; i < 3; i++) { const d = clay.distance(...p), n = clay.normal(...p); p = add(p, n, -d) }
      const n = clay.normal(...p), held = clay.pull(...p), look = paint(p, n, held), zone = look.zone
      const x = p[0] / S, y = p[1] / S, z = p[2] / S / o.stretch
      // Most of them at the ruff, the bib, the breeches and the fringe; few on the smooth back.
      const head = hypot(p[0], p[1] - m.skull[1] * S, p[2] - (m.skull[2] + 0.026) * S) / hs, brow = p[1] > (m.skull[1] + 0.004) * S
      if (head < 0.046 || (brow && z > 0.13)) continue
      const want = plume ? 1 : max(z > 0.13 ? 0.9 : 0, step(0.09, 0.13, z) * step(0.25, 0.22, y), step(-0.13, -0.16, z), step(0.155, 0.135, y) * 0.9, 0.06)
      if (y < 0.085 && !plume) continue
      if (luck() > want) continue
      const l = long * S * (0.7 + 0.6 * luck()) * (plume ? 1.05 : z > 0.10 && y > 0.19 ? 0.62 : 1), f = norm(add(add(look.flow, n, plume ? 0.5 : 0.16), [0, plume ? -0.12 : -0.45, 0])), side = norm([f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]])
      const root = add(p, n, -0.0025 * S), i = points.length, h = half * S * (0.7 + 0.6 * luck()), extra = { held, look: { zone, along: look.along, long: look.long, flow: look.flow } }
      points.push([add(root, side, h), n, extra], [add(root, side, -h), n, extra], [add(root, f, l), norm(add(n, f, 0.3)), extra])
      faces.push([i, i + 1, i + 2], [i, i + 2, i + 1])
    }
    return [points, faces]
  }
  for (const [level, many, long, half] of [[0, 430, 0.027, 0.0052], [1, 190, 0.027, 0.0052], [2, 0]]) {
    if (!many) continue
    const [points, faces] = grow(many, long, half), at = new Map(points.map((q) => [Array.from(Float32Array.from(q[0])).join(), q[2]]))
    const mine = (p) => at.get(p.join())
    parts.push({
      net: { pos: Float32Array.from(points.flatMap((q) => q[0])), index: Uint32Array.from(faces.flat()) }, stuff: stuff.fur, faces: [0, 1, 2].map((l) => (l === level ? 1e6 : 0)),
      clay: { normal: () => [0, 1, 0], pull: (...p) => mine(p).held }, around: { shade: (p) => 0.9 },
      paint: (p) => { const i = [...at.keys()].indexOf(p.join()); return { ...mine(p).look, normal: points[i][1] } },
    })
  }
}

export const cats = {
  cat: () => cat({ head: 1.05, jowl: 0.95, limb: 0.94, broad: 0.95, ears: 1.04, gaze: 0.95, snout: 1.12 }),
  tom: () => cat({ size: 1.15, head: 1.15, jowl: 1.12, neck: 1.26, broad: 1.24, limb: 1.26, ears: 0.90, eyes: 0.88, gaze: 0.90, snout: 1.12, tail: 0.92, brush: 1.2, drop: 0.016, nick: true }),
  fluffy: () => cat({ size: 1.06, head: 1.12, jowl: 1.05, limb: 1.22, ears: 0.94, gaze: 0.98, face: 0.0036, brush: 2.5, hair: 1, lift: 0.006, drop: 0.014 }),
  kitten: () => cat({ size: 0.60, head: 1.44, jowl: 0.98, neck: 1.0, broad: 1.12, limb: 1.18, ears: 1.10, eyes: 1.18, gaze: 1.14, snout: 0.86, face: 0.0022, tail: 0.62, brush: 0.92, stretch: 0.84, lift: 0.016, drop: 0.034 }),
}
