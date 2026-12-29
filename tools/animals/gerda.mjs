// The bronze of Gerda for the memorial in the park at Mashtots Avenue: a very large, calm dog
// with the blood of the Armenian gampr, as people knew her: lying, her chin on her forepaw
// over the edge of a stone. Kneaded like the living dogs, the fur worked in broad strokes.
//   node tools/animals/gerda.mjs           writes public/models/gerda.glb and gerda-near.glb (the careful shape)
//   DRAFT=1 node tools/animals/gerda.mjs   coarse and quick, for trying (TRY=1: fine, but not into the game)
// Metres; y = 0 is the top of the stone, +z looks at the visitor, she faces him with her
// body going away to the right. The front edge of the stone is at z = 0.40.
import { writeFileSync } from 'node:fs'
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer'
import { Clay } from './clay.mjs'
import { loft, cones } from './dogs.mjs'
import { file, unit as steps } from './pack.mjs'

const { hypot, abs, min, max, exp, sin, cos, PI, sqrt } = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub = (a, b) => add(a, b, -1)
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l) }
function dice(seed) {
  let s = seed
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

// A frame of its own for the trunk, the head and each paw: x left, y up, z forward.
function frame(at, forward, roll = 0) {
  const Z = unit(forward), X0 = unit(cross([0, 1, 0], Z)), Y0 = cross(Z, X0)
  const X = add(X0.map((v) => v * cos(roll)), Y0, sin(roll)), Y = cross(Z, X)
  const out = (p) => add(add(add(at, X, p[0]), Y, p[1]), Z, p[2]), way = (d) => add(add(add([0, 0, 0], X, d[0]), Y, d[1]), Z, d[2])
  return {
    out, way,
    in: (p) => { const d = sub(p, at); return [dot(d, X), dot(d, Y), dot(d, Z)] },
    // Puts a piece that was made in this frame into the world.
    piece(q) {
      const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3]
      for (let i = 0; i < 8; i++) out([0, 1, 2].map((k) => ((i >> k) & 1 ? q.hi[k] : q.lo[k]))).forEach((v, k) => ((lo[k] = min(lo[k], v)), (hi[k] = max(hi[k], v))))
      return { ...q, lo, hi, far(x, y, z) { const a = x - at[0], b = y - at[1], c = z - at[2]; return q.far(X[0] * a + X[1] * b + X[2] * c, Y[0] * a + Y[1] * b + Y[2] * c, Z[0] * a + Z[1] * b + Z[2] * c) } }
    },
  }
}

const draft = !!process.env.DRAFT, all = new Clay()
const move = (clay, F, into = all) => clay.pieces.forEach((q) => into.pieces.push(F.piece(q)))
// Which way the hair lies and how long it is: lines with a radius, and what grows there.
const streams = []
const stream = (points, r, fur, o = {}) => points.slice(1).forEach((b, i) => streams.push({ a: points[i], b, r: Array.isArray(r) ? r[i] : r, fur, ...o }))

// ---------------------------------------------------------------- trunk, heavy and relaxed
const B = frame([0.125, 0, -0.045], [-0.925, 0, 0.38]), trunk = new Clay(), M = { mirror: true }
const hull = loft([0, 0], [0, 1], [
  // z, back, belly, half width, middle, squareness, height of the widest place
  [-0.385, 0.215, 0.060, 0.060, 0, 2, 0.5],
  [-0.350, 0.285, 0.010, 0.118, 0, 2.1, 0.45],
  [-0.280, 0.334, -0.022, 0.158, 0, 2.2, 0.42],
  [-0.180, 0.346, -0.026, 0.172, 0, 2.3, 0.38],
  [-0.060, 0.336, -0.026, 0.180, 0, 2.3, 0.36],
  [0.060, 0.340, -0.022, 0.186, 0, 2.3, 0.36],
  [0.160, 0.348, -0.022, 0.180, 0, 2.3, 0.38],
  [0.235, 0.340, -0.014, 0.158, 0, 2.2, 0.42],
  [0.300, 0.300, 0.020, 0.124, 0, 2, 0.45],
  [0.350, 0.240, 0.070, 0.078, 0, 2, 0.45],
  // Its end lies deep in the neck, where it cannot leave a seam.
  [0.420, 0.170, 0.120, 0.024, 0, 2, 0.5],
])
{
  // Beyond its end the distance grows evenly, so that nothing is cut off there.
  const { far } = hull, end = 0.400
  hull.far = (x, y, z) => { if (z <= end) return far(x, y, z); const d = far(x, y, end); return hypot(max(d, 0), z - end) + min(d, 0) }
}
trunk.put(hull, { k: 0.05 })
// Shoulder blades, the haunch on her left that one sees, the other one lower behind.
trunk.ball([0.092, 0.232, 0.180], [0.070, 0.108, 0.098], { k: 0.05, turn: [-18, 0, 8], mirror: true })
trunk.ball([0.142, 0.158, -0.232], [0.082, 0.138, 0.146], { k: 0.035, turn: [10, 0, 12] })
trunk.ball([-0.135, 0.130, -0.230], [0.080, 0.118, 0.140], { k: 0.045 })
move(trunk, B)
stream([B.out([0, 0.2, 0.34]), B.out([0, 0.2, 0.1]), B.out([0, 0.2, -0.36])], 0.16, 1, { down: 0.75 })

// ---------------------------------------------------------------- legs
const limb = (points, k = 0.022, wide = 1) => { all.rope(points, { k, wide }); }
const paws = [], claws = []
// Four toes with claws, in a frame that looks where the paw points.
function paw(at, forward, { wide = 0.088, long = 0.120, high = 0.052, roll = 0 } = {}) {
  const F = frame(at, forward, roll), c = new Clay()
  c.ball([0, high * 0.52, -long * 0.08], [wide * 0.43, high * 0.52, long * 0.38], { k: wide * 0.19 })
  for (const [dx, dz, s] of [[-0.355, 0.10, 0.9], [-0.125, 0.235, 1], [0.125, 0.235, 1], [0.355, 0.10, 0.9]]) {
    c.ball([dx * wide, high * 0.42 * s, dz * long], [wide * 0.142, high * 0.44 * s, long * 0.235], { k: wide * 0.045, turn: [14, dx * 34, 0] })
    claws.push({ at: F.out([dx * wide * 1.06, high * 0.30, (dz + 0.215) * long]), way: unit(F.way([dx * 0.5, -0.62, 0.8])), long: long * 0.058, wide: wide * 0.060 })
  }
  move(c, F)
  paws.push({ F, wide, long })
}
// Her left foreleg comes round in front, the paw over the edge, under her chin. The forearm and
// the paw are kneaded last of all, so that the chin rests on them and does not grow into them.
const elbowL = [0.040, 0.052, 0.165], wristL = [-0.282, 0.033, 0.315]
limb([[...B.out([0.125, 0.200, 0.215]), 0.066], [...elbowL, 0.048]], 0.055)
const foreleg = () => {
  limb([[...elbowL, 0.047], [-0.140, 0.034, 0.228, 0.0355], [...wristL, 0.0335], [-0.314, 0.031, 0.338, 0.034]], 0.007)
  paw([-0.336, -0.002, 0.368], [-0.46, -0.02, 0.88], { wide: 0.106, long: 0.128, high: 0.047 })
}
stream([B.out([0.125, 0.2, 0.215]), elbowL], 0.06, 0.8, { down: 0.4 })
stream([elbowL, wristL, [-0.36, 0.03, 0.385]], 0.04, 0.62)
// The right one lies stretched out to the side.
const elbowR = [-0.200, 0.080, -0.040], wristR = [-0.500, 0.050, 0.052]
limb([[...B.out([-0.105, 0.190, 0.240]), 0.072], [...elbowR, 0.056]], 0.045)
limb([[...elbowR, 0.053], [-0.360, 0.066, 0.004, 0.044], [...wristR, 0.0365], [-0.548, 0.042, 0.066, 0.033]], 0.024)
paw([-0.602, 0.0, 0.084], [-0.95, 0, 0.30], { wide: 0.090, long: 0.124 })
stream([elbowR, wristR, [-0.60, 0.03, 0.08]], 0.04, 0.62)
// Hind leg on her left: folded, the knee beside the belly, the long foot flat on the stone.
const knee = B.out([0.198, 0.128, -0.085]), hock = B.out([0.222, 0.052, -0.330]), toes = B.out([0.236, 0.0, -0.105])
limb([[...B.out([0.150, 0.170, -0.215]), 0.092], [...knee, 0.062]], 0.04)
limb([[...knee, 0.056], [...B.out([0.215, 0.088, -0.225]), 0.043], [...hock, 0.030]], 0.026)
limb([[...hock, 0.029], [...B.out([0.228, 0.040, -0.225]), 0.029], [...B.out([0.234, 0.034, -0.140]), 0.029]], 0.014)
paw(toes, B.way([0.10, 0, 1]), { wide: 0.082, long: 0.112, high: 0.048 })
stream([B.out([0.16, 0.24, -0.2]), knee, B.out([0.2, 0.06, -0.09])], 0.08, 0.8, { down: 0.3 })
stream([knee, hock], 0.045, 0.6)
stream([hock, toes], 0.03, 0.25)

// ---------------------------------------------------------------- the bushy tail, laid round
const tail = [[0.473, 0.190, -0.187, 0.054], [0.543, 0.112, -0.183, 0.060], [0.613, 0.068, -0.113, 0.064], [0.641, 0.060, -0.005, 0.066], [0.611, 0.054, 0.100, 0.060], [0.547, 0.044, 0.178, 0.044], [0.485, 0.032, 0.224, 0.020]]
all.rope(tail, { k: 0.03 })
stream(tail.map((p) => p.slice(0, 3)), 0.055, 1.5)

// ---------------------------------------------------------------- neck and ruff
// Her head: big, broad and heavy, as wide as the chest behind it.
const H = frame([-0.262, 0.065, 0.150], [-0.215, -0.020, 0.97], -0.095)
const withers = B.out([0, 0.200, 0.235]), nape = H.out([0, 0.040, -0.045])
all.limb(withers, nape, 0.134, 0.108, { k: 0.06 })
all.limb(B.out([0.03, 0.140, 0.290]), H.out([0, 0.01, 0.0]), 0.120, 0.095, { k: 0.05 })
// The thick collar of hair behind the ears.
const ruff = new Clay()
ruff.ball([0, 0.072, -0.036], [0.152, 0.120, 0.046], { k: 0.030 })
ruff.ball([0.098, 0.002, -0.030], [0.060, 0.078, 0.046], { k: 0.03, mirror: true })
move(ruff, H)
stream([nape, withers], 0.12, 1.0, { down: 0.95 })
// It stands out like a wreath.
for (const [x, y] of [[0, 1], [0.6, 0.8], [-0.6, 0.8], [0.95, 0.2], [-0.95, 0.2], [0.85, -0.5], [-0.85, -0.5]]) stream([H.out([x * 0.10, 0.045 + y * 0.075, 0.0]), H.out([x * 0.165, 0.045 + y * 0.125, -0.055])], 0.03, 0.95)

// ---------------------------------------------------------------- the head, measured in her photographs
const head = new Clay(), jaw = new Clay(), MM = { mirror: true }
head.put(loft([0, 0], [0, 1], [
  // z, top, below, half width, middle, squareness, height of the widest place
  [-0.060, 0.080, -0.010, 0.055, 0, 2, 0.4],
  [0.000, 0.113, -0.046, 0.092, 0, 2, 0.36],
  [0.045, 0.126, -0.058, 0.106, 0, 2.05, 0.34],
  [0.085, 0.128, -0.060, 0.107, 0, 2.1, 0.33],
  [0.118, 0.124, -0.054, 0.098, 0, 2.2, 0.34],
  [0.142, 0.115, -0.044, 0.084, 0, 2.3, 0.36],
  [0.163, 0.100, -0.032, 0.067, 0, 2.4, 0.40],
  [0.186, 0.085, -0.021, 0.049, 0, 2.5, 0.42],
  [0.220, 0.074, -0.010, 0.040, 0, 2.6, 0.44],
  [0.248, 0.069, -0.002, 0.0365, 0, 2.6, 0.46],
  [0.270, 0.060, 0.006, 0.031, 0, 2.4, 0.5],
  [0.284, 0.047, 0.018, 0.022, 0, 2, 0.5],
]), { k: 0.03 })
// Full cheeks, thick with hair, and the soft roll of the brow.
head.ball([0.074, -0.006, 0.082], [0.044, 0.050, 0.056], { k: 0.035, ...MM })
head.ball([0.050, 0.100, 0.138], [0.024, 0.0085, 0.012], { k: 0.034, turn: [18, 24, -20], ...MM })
// The furrow between the eyes, and the hollows beside the bridge of the nose.
head.limb([0, 0.139, 0.105], [0, 0.112, 0.170], 0.0035, 0.004, { cut: true, k: 0.020 })
head.ball([0.043, 0.082, 0.188], [0.012, 0.012, 0.018], { cut: true, k: 0.024, ...MM })
// The upper lips: full pads under the nose, then heavy folds down to the corner of the mouth.
head.ball([0.0190, 0.027, 0.262], [0.0195, 0.0215, 0.0225], { k: 0.010, ...MM })
head.ball([0.0315, 0.012, 0.222], [0.0120, 0.0195, 0.0400], { k: 0.014, turn: [6, -10, -6], ...MM })
const eye = { at: [0.0470, 0.0862, 0.16], r: 0.0118, look: unit([0.36, -0.03, 0.92]), slant: -0.26, deep: 0.93 }
{
  let p = add(eye.at, eye.look, 0.03)
  for (let i = 0; i < 40; i++) p = add(p, eye.look, -head.distance(...p) * 0.8)
  eye.at = add(p, eye.look, -eye.r * eye.deep)
}
head.ball(eye.at, eye.r * 1.02, { cut: true, k: 0.003, mirror: true })
const socket = head.pieces.at(-1)
// A shallow bed for the lids, and the loose skin under the eye.
{
  const { at, r, look } = eye, soft = (up, out, size, turn, o) => head.ball(add(add(at, look, out * r), [0, 1, 0], up * r), size.map((v) => v * r), { turn, mirror: true, ...o })
  soft(-0.1, 1.55, [1.7, 1.0, 0.75], [0, 22, -15], { cut: true, k: 0.010 })
  soft(-1.95, 0.35, [1.5, 0.30, 0.55], [0, 24, -22], { k: 0.012 })
}
const N = { at: [0, 0.0470, 0.2790], r: 0.0230 }
// The line of the mouth: down from the nose, then to both sides under the lips.
{
  const onto = (p, way) => { let q = add(p, unit(way), 0.04); for (let i = 0; i < 40; i++) q = add(q, unit(way), -head.distance(...q) * 0.8); return q }
  const middle = onto([0, 0.022, 0.26], [0, -0.05, 1]), low = onto([0, 0.010, 0.255], [0, -0.35, 1])
  const line = [low, onto([0.020, 0.004, 0.250], [0.25, -0.7, 0.9]), onto([0.034, -0.004, 0.228], [0.8, -0.8, 0.5]), onto([0.036, -0.010, 0.196], [1, -0.7, 0.1])]
  head.limb(middle, low, 0.0030, 0.0036, { cut: true, k: 0.005 })
  line.slice(1).forEach((q, i) => head.limb(line[i], q, 0.0036, i > 1 ? 0.002 : 0.0036, { cut: true, k: 0.005, mirror: true }))
}
head.ball(N.at, [0.7, 0.52, 0.8].map((q) => q * N.r), { cut: true, k: 0.002 })
jaw.put(loft([0, 0], [0, 1], [
  [0.070, 0.004, -0.040, 0.050, 0, 2, 0.4],
  [0.130, 0.004, -0.036, 0.042, 0, 2.2, 0.45],
  [0.190, 0.006, -0.024, 0.034, 0, 2.4, 0.5],
  [0.228, 0.010, -0.012, 0.028, 0, 2.5, 0.5],
  [0.250, 0.010, -0.004, 0.018, 0, 2.2, 0.5],
]), { k: 0.01 })
move(head, H)
// Her ears: triangles of soft hide, set high and wide. They rise a little, fold over and hang
// with the flat side to the front, only as far down as the corner of the mouth.
// t runs from the root to the tip, w across from the front edge (-1) to the back edge (1).
const earFront = [[0.044, 0.104, 0.082], [0.062, 0.120, 0.090], [0.080, 0.102, 0.102], [0.093, 0.074, 0.110], [0.104, 0.044, 0.113], [0.114, 0.020, 0.110], [0.123, 0.004, 0.102]]
const earBack = [[0.056, 0.108, 0.026], [0.098, 0.130, 0.022], [0.140, 0.117, 0.028], [0.157, 0.087, 0.038], [0.154, 0.053, 0.054], [0.141, 0.021, 0.078], [0.128, 0.003, 0.098]]
const curve = (line, t) => {
  const q = clamp(t) * (line.length - 1), i = min(line.length - 2, Math.floor(q)), f = q - i, g = (k) => line[clamp(k, 0, line.length - 1)]
  return [0, 1, 2].map((k) => { const [a, b, c, d] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3) })
}
const earAt = (t, w) => {
  const a = curve(earFront, t), b = curve(earBack, t), q = (w + 1) / 2, bow = (1 - w * w) * 0.0045 * step(0, 0.35, t) * step(1.02, 0.6, t)
  // They hang free: a finger fits between them and the cheek.
  return add(add(add(a, sub(b, a), q), unit([0.55, 0.25, 0.80]), bow), [0.004, 0, 0.011], step(0.12, 0.42, t))
}
function flap(side) {
  const nu = 6, nv = 14, at = (i, j) => { const p = earAt(j / nv, -1 + (2 * i) / nu); return [p[0] * side, p[1], p[2]] }, tri = new Clay()
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); tri.leaf(a, b, c, 0).leaf(b, d, c, 0) }
  const { lo, hi } = tri.bounds(), thick = 0.0036
  return {
    lo: lo.map((v) => v - thick), hi: hi.map((v) => v + thick),
    far(x, y, z) {
      const out = hypot(max(lo[0] - x, x - hi[0], 0), max(lo[1] - y, y - hi[1], 0), max(lo[2] - z, z - hi[2], 0))
      if (out > 0.03) return out
      let least = 1e3
      for (const p of tri.pieces) { const d = p.far(x, y, z); if (d < least) least = d }
      return least - thick * (1 + 0.8 * step(0.095, 0.130, y))
    },
  }
}
const earNet = []
for (let j = 0; j <= 30; j++) for (let i = 0; i <= 16; i++) { const t = j / 30, w = i / 8 - 1; earNet.push([earAt(t, w), t, w]) }
const ears = []
for (const s of [1, -1]) {
  const ear = new Clay().put(flap(s), { k: 0.0015 })
  ears.push(ear.pieces[0])
  // Only at the root they grow out of the skull, with a soft fold.
  ear.limb([0.050 * s, 0.113, 0.080], [0.078 * s, 0.121, 0.030], 0.0085, 0.0095, { k: 0.012 })
  move(ear, H)
  stream([earAt(0.05, 0), earAt(0.35, 0), earAt(1, 0)].map(([x, y, z]) => H.out([x * s, y, z])), 0.026, 0.05)
}
foreleg()
const O = H.out, muzzleTo = [[0, 0.05, 0.280], [0, 0.07, 0.17], [0, 0.10, 0.03]].map(O)
stream(muzzleTo.slice(0, 2), 0.035, 0.05)
stream(muzzleTo.slice(1), 0.06, 0.34)
for (const s of [1, -1]) stream([[0.044 * s, 0.02, 0.215], [0.090 * s, 0.01, 0.13], [0.125 * s, -0.02, 0.0]].map(O), 0.035, 0.42, { down: 0.35 })

// ---------------------------------------------------------------- the skin
const start = Date.now(), cell = draft ? 0.006 : +(process.env.CELL ?? 0.0026)
const body = all.skin(cell), whole = new Clay()
whole.pieces = [...all.pieces]
move(jaw, H, whole)
console.log('skin', body.pos.length / 3, 'points', Date.now() - start, 'ms')

const far = (p, q) => { const d = sub(q.b, q.a), t = clamp(dot(sub(p, q.a), d) / dot(d, d)); return hypot(...sub(p, add(q.a, d, t))) }
// Which way the hair lies there, and how long it is.
function hair(p, n) {
  let least = 1e3
  const d = streams.map((q) => { const v = max(0, far(p, q) - q.r); least = min(least, v); return v })
  const f = [0, 0, 0]
  let fur = 0, sum = 0
  streams.forEach((q, i) => {
    const w = exp(-(d[i] - least) / 0.022)
    if (w < 0.01) return
    const way = unit(sub(q.b, q.a))
    for (let k = 0; k < 3; k++) f[k] += way[k] * w
    f[1] -= (q.down ?? 0) * w * (1 - abs(n[1]) * 0.6)
    fur += q.fur * w
    sum += w
  })
  const flat = add(f, n, -dot(f, n))
  // Where the hair comes straight towards one it lies closer.
  fur *= lerp(0.25, 1, step(0.35, 0.9, hypot(...flat) / (hypot(...f) || 1))) / sum
  for (const { F, wide, long } of paws) { const q = F.in(p); fur *= 1 - 0.97 * step(1.5, 0.95, hypot(q[0] / wide, q[2] / long, max(0, q[1] - 0.035) / 0.035)) }
  const q = H.in(p)
  // The face is short-haired.
  fur *= 1 - max(step(0.12, 0.165, q[2]), step(0.05, 0.09, q[1]) * step(0.0, 0.05, q[2])) * step(0.15, 0.11, hypot(q[0], q[1] - 0.04)) * 0.88
  return { way: unit(flat), fur }
}

// Wavy strands: a grain that is drawn out along the way the hair lies, so far that it becomes
// strands, and that way swings to both sides, as in a coat that rain has combed.
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
function grain(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w)
  const line = (q, r) => lerp(hash(i, q, r), hash(i + 1, q, r), a)
  return lerp(lerp(line(j, k), line(j + 1, k), b), lerp(line(j, k + 1), line(j + 1, k + 1), b), c) * 2 - 1
}
function coat(net, normal) {
  const { pos } = net, n = pos.length / 3, cellSize = 0.010, field = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, long = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], m = normal(i), { way, fur } = hair(p, m), side = cross(m, way)
    // How far the strand swings here: quick waves on slow ones.
    const swing = 0.62 * grain(p[0] * 24, p[1] * 24, p[2] * 24) + 0.55 * grain(p[0] * 9 + 7, p[1] * 9, p[2] * 9), d = add(way.map((v) => v * cos(swing)), side, sin(swing))
    long[i] = fur
    const k = key(...p.map((v) => Math.floor(v / cellSize))), had = field.get(k)
    if (had) { for (let q = 0; q < 3; q++) had[q] += d[q]; had[3]++ }
    else field.set(k, [...d, 1])
  }
  // The neighbours have a say, and where hair comes from two sides it lies flat, without a seam.
  const plainField = new Map([...field].map(([k, d]) => [k, d.map((v) => v / d[3])])), calm = new Map()
  for (const k of field.keys()) {
    const sum = [0, 0, 0]
    let all = 0
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const d = plainField.get(k + a * 1048576 + b * 1024 + c); if (!d) continue; const w = exp(-(a * a + b * b + c * c) / 3); for (let q = 0; q < 3; q++) sum[q] += d[q] * w; all += w }
    calm.set(k, step(0.45, 0.86, hypot(...sum) / all))
    field.set(k, unit(sum))
  }
  for (let i = 0; i < n; i++) long[i] *= calm.get(key(...[0, 1, 2].map((q) => Math.floor(pos[i * 3 + q] / cellSize)))) ?? 1
  const wayAt = (x, y, z, was) => {
    const a = x / cellSize - 0.5, b = y / cellSize - 0.5, c = z / cellSize - 0.5, i = Math.floor(a), j = Math.floor(b), k = Math.floor(c), out = [0, 0, 0]
    for (let q = 0; q < 8; q++) {
      const d = field.get(key(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2)))
      if (!d) continue
      const w = (q & 1 ? a - i : 1 - a + i) * (q & 2 ? b - j : 1 - b + j) * (q & 4 ? c - k : 1 - c + k)
      for (let e = 0; e < 3; e++) out[e] += d[e] * w
    }
    return out[0] || out[1] || out[2] ? unit(out) : was
  }
  // Two sizes of locks. The single strands are drawn by the shader of the game, along _FLOW.
  const sizes = [{ fine: 1 / 0.0185, reach: 0.075, steps: 10 }, { fine: 1 / 0.0105, reach: 0.050, steps: 10 }], ways = new Float32Array(n * 3)
  const up = sizes.map(() => new Float32Array(n))
  for (let i = 0; i < n; i++) {
    const p0 = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], first = wayAt(...p0, [1, 0, 0])
    ways.set(first, i * 3)
    if (long[i] < 0.03) continue
    sizes.forEach(({ fine, reach, steps: many }, s) => {
      const l = (reach * lerp(0.45, 1, clamp(long[i]))) / many
      let sum = grain(p0[0] * fine, p0[1] * fine, p0[2] * fine), all = 1
      for (const back of [1, -1]) {
        let [x, y, z] = p0, d = first
        for (let q = 1; q <= many; q++) {
          x += d[0] * l * back; y += d[1] * l * back; z += d[2] * l * back
          d = wayAt(x, y, z, d)
          const w = 1 - (q / (many + 1)) ** 2
          sum += grain(x * fine, y * fine, z * fine) * w
          all += w
        }
      }
      // Rounded backs with a narrow furrow between them.
      up[s][i] = min(1.25, sqrt((sum / all) ** 2 + 0.0009) * 4.2) ** 0.8
    })
  }
  return { up, long, ways }
}
const { pos, index } = body, n = pos.length / 3, plain = new Float32Array(n * 3), wrinkled = Float32Array.from(pos)
for (let i = 0; i < n; i++) plain.set(all.normal(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], cell * 0.9, all.near(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], cell * 3 + 0.08)), i * 3)
const normalAt = (i) => [plain[i * 3], plain[i * 3 + 1], plain[i * 3 + 2]]
const { up: [big, fine], long: furAt, ways } = coat(body, normalAt)
// A thumb goes over them once, so that no edge is torn.
function smooth(up, times, wide = 1) {
  for (let t = 0; t < times; t++) {
    const sum = Float32Array.from(up), many = new Uint8Array(up.length / wide).fill(1)
    for (let f = 0; f < index.length; f += 3) for (let k = 0; k < 3; k++) { const a = index[f + k], b = index[f + ((k + 1) % 3)]; for (let q = 0; q < wide; q++) sum[a * wide + q] += up[b * wide + q]; many[a]++ }
    for (let i = 0; i < up.length; i++) up[i] = sum[i] / many[Math.floor(i / wide)]
  }
}
smooth(big, 3)
smooth(fine, 2)
console.log('strokes', Date.now() - start, 'ms')
for (let i = 0; i < n; i++) {
  const f = clamp(furAt[i], 0, 1.3), h = process.env.PLAIN ? 0 : (big[i] - 0.62) * 0.0066 * f + (fine[i] - 0.62) * 0.0024 * f
  for (let k = 0; k < 3; k++) wrinkled[i * 3 + k] += plain[i * 3 + k] * h
  // Nothing goes into the stone where she lies on it.
  if (pos[i * 3 + 2] < 0.395 && wrinkled[i * 3 + 1] < -0.012) wrinkled[i * 3 + 1] = -0.012
}
const rim = new Uint8Array(n), onEar = new Float32Array(n)
{
  // The edges of the ears run smoothly.
  const near = Float32Array.from({ length: n }, (_, i) => { const q = H.in([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]); return hypot(abs(q[0]) - 0.11, q[1] - 0.06, q[2] - 0.08) > 0.12 ? 0 : step(0.006, 0.002, min(...ears.map((e) => e.far(...q)))) * step(0.120, 0.100, q[1]) }), soft = Float32Array.from(wrinkled)
  smooth(soft, 5, 3)
  for (let i = 0; i < n; i++) if (near[i] > 0.4) {
    const q = H.in([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])
    let least = 1e3, t = 0, w = 0
    for (const [r, a, c] of earNet) { const d = hypot(abs(q[0]) - r[0], q[1] - r[1], q[2] - r[2]); if (d < least) [least, t, w] = [d, a, c] }
    if (abs(w) > 0.85 || t > 0.94) rim[i] = 1
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) wrinkled[i * 3 + k] = lerp(wrinkled[i * 3 + k], soft[i * 3 + k], near[i])
  onEar.set(near)
}
function normals(pos, index) {
  const out = new Float32Array(pos.length)
  for (let f = 0; f < index.length; f += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => { const i = index[f + k] * 3; return [pos[i], pos[i + 1], pos[i + 2]] }), m = cross(sub(b, a), sub(c, a))
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) out[index[f + k] * 3 + j] += m[j]
  }
  for (let i = 0; i < out.length; i += 3) { const l = hypot(out[i], out[i + 1], out[i + 2]) || 1; for (let j = 0; j < 3; j++) out[i + j] /= l }
  return out
}

// ---------------------------------------------------------------- the metal
// One brown patina for all of her. What the colour of a corner says: red, how open the place is
// (dark in the hollows); green, the colour of her coat there, 0 white, 1 ginger, which the metal
// only hints at; blue, how much it looks up without its locks, for the snow (0: an eye);
// alpha, how often hands touch it: nose, forehead, the top of the ears, the paw.
function metal(p, m, dark, what, up = m[1]) {
  const q = H.in(p), b = B.in(p), x = abs(q[0])
  const head = step(0.215, 0.180, hypot(q[0], q[1] - 0.055, max(0, -q[2] - 0.045) * 2.2 + max(0, q[2] - 0.3))) * step(-0.055, -0.025, q[1] + 0.02 * step(0.02, 0.06, x))
  const muzzle = step(0.150, 0.185, q[2]) * step(0.105, 0.09, q[1]), blaze = step(0.0165, 0.006, x - 0.006 * step(0.10, 0.08, q[1]) - 0.004 * step(0.115, 0.14, q[1])) * step(0.03, 0.06, q[2]) * step(0.06, 0.08, q[1])
  let coat = 0.35
  coat = lerp(coat, 0.8, head)
  coat = lerp(coat, 0, head * max(muzzle * 0.9, blaze))
  coat = lerp(coat, 1, 0.9 * step(0.034, 0.016, hypot(x - eye.at[0] + (q[1] - eye.at[1]) * 0.25, (q[1] - eye.at[1] - 0.006) * 0.75, (q[2] - eye.at[2]) * 0.6)))
  coat = lerp(coat, 0.8, step(-0.20, -0.29, b[2] + 0.03 * sin(b[0] * 40)) * step(0.17, 0.24, b[1]))
  let ear = 0
  if (what === 'fur' && min(...ears.map((e) => e.far(...q))) < 0.0035) {
    let least = 1e3, t = 0, w = 0
    for (const [r, a, c] of earNet) { const d = hypot(x - r[0], q[1] - r[1], q[2] - r[2]); if (d < least) [least, t, w] = [d, a, c] }
    // Between the points of the net, so that the worn rim has an even edge.
    for (let by = 0.5; by > 0.02; by /= 2) for (const [a, c] of [[by, 0], [-by, 0], [0, by], [0, -by]]) { const t1 = clamp(t + a / 30), w1 = clamp(w + c / 8, -1, 1), r = earAt(t1, w1), d = hypot(x - r[0], q[1] - r[1], q[2] - r[2]); if (d < least) [least, t, w] = [d, t1, w1] }
    coat = 1
    ear = max(0.62 * step(0.10, 0.20, t) * step(0.46, 0.26, t), 0.34 * max(step(0.80, 0.98, abs(w)), step(0.93, 1, t)) * step(0.15, 0.3, t)) * step(-0.1, 0.35, m[2] + m[1] * 0.8)
  }
  const own = paws.at(-1).F.in(p), stroked = max(ear,
    0.42 * step(0.036, 0.012, hypot(x, q[1] - 0.060, q[2] - 0.276)),
    0.34 * step(0.060, 0.010, hypot(x, (q[1] - 0.118) * 0.8, (q[2] - 0.140) * 0.8)),
    0.28 * step(0.045, 0.010, hypot(x, q[1] - 0.076, (q[2] - 0.215) * 0.6)),
    0.72 * step(0.060, 0.022, hypot(own[0], own[1] - 0.050, own[2] - 0.02)),
  ) * step(0.35, 0.8, dark) * step(-0.2, 0.4, m[1] + m[2] * 0.7)
  return { c: [clamp(dark / 1.1), clamp(coat), what === 'eye' ? 0 : clamp(0.5 + 0.5 * up, 0.12)], rub: what === 'nose' ? 0.36 * step(0.3, 0.9, dark) : what === 'tag' ? 0.4 : what === 'eye' || what === 'claw' ? 0 : stroked }
}
const byte = (v) => max(0, min(255, Math.round(v * 255)))

// ---------------------------------------------------------------- three shapes
await MeshoptSimplifier.ready
await MeshoptEncoder.ready
const pieces = [[], [], []]
function put(net, nor, what, budget, shade, more = {}) {
  // What the net must keep: how the surface looks, and where one colour ends.
  const keep = new Float32Array((nor.length / 3) * 7)
  for (let i = 0; i < nor.length; i += 3) { const m = [nor[i], nor[i + 1], nor[i + 2]], { c, rub } = metal([net.pos[i], net.pos[i + 1], net.pos[i + 2]], m, 1, what, more.up?.(i / 3)); keep.set([...m, c[0], c[1] * 0.3, c[2] * 1.5, rub], (i / 3) * 7) }
  budget.forEach((faces, level) => {
    if (!faces) return
    const want = faces * 3
    let list = net.index
    if (want < list.length) {
      // More of the faces for the head and the paws.
      const c = H.out([0, 0.03, 0.14]), warped = new Float32Array(net.pos.length)
      for (let i = 0; i < net.pos.length; i += 3) {
        const p = [net.pos[i], net.pos[i + 1], net.pos[i + 2]], much = 1 + 0.95 * step(0.30, 0.13, hypot(...sub(p, c))), q = add(c, sub(p, c), much)
        warped.set(q, i)
      }
      ;[list] = MeshoptSimplifier.simplifyWithAttributes(net.index, warped, 3, keep, 7, [0.03, 0.03, 0.03, 0.05, 0.05, 0.05, 0.03].map((v) => v * [1, 0.7, 0.3][level]), level ? null : more.lock ?? null, want, 1, [])
    }
    pieces[level].push({ pos: net.pos, nor, list, what, shade, ...more })
  })
}
const shadeAt = (p, m, i) => whole.shade(p, m) * (i == null ? 1 : lerp(1, lerp(0.50, 1.08, clamp(0.62 * big[i] + 0.36 * fine[i])), step(0.12, 0.62, furAt[i])))
const bodyNormals = normals(wrinkled, index)
smooth(bodyNormals, 1, 3)
for (let i = 0; i < n; i++) {
  // Where nothing was added the clay itself knows best where it looks.
  const f = step(0.25, 0.06, furAt[i]) * (1 - onEar[i]), m = unit(add([0, 1, 2].map((k) => bodyNormals[i * 3 + k]), sub(normalAt(i), [0, 1, 2].map((k) => bodyNormals[i * 3 + k])), f))
  bodyNormals.set(m, i * 3)
}
// For the snow: how much she looks up there, without the small bumps.
const upAt = Float32Array.from({ length: n }, (_, i) => plain[i * 3 + 1])
smooth(upAt, 14)
const flowAt = (i) => [0, 1, 2].map((k) => ways[i * 3 + k] * clamp(0.24 + furAt[i] * 0.62, 0, 1))
put({ pos: wrinkled, index }, bodyNormals, 'fur', draft ? [26000, 7000, 1800] : [76000, 20000, 2400], shadeAt, { flow: flowAt, up: (i) => upAt[i], lock: rim })
{
  const net = jaw.skin(draft ? 0.004 : 0.0028), out = Float32Array.from(net.pos), nor = new Float32Array(net.pos.length)
  for (let i = 0; i < out.length; i += 3) { const p = [net.pos[i], net.pos[i + 1], net.pos[i + 2]]; out.set(H.out(p), i); nor.set(H.way(jaw.normal(...p)), i) }
  put({ pos: out, index: net.index }, nor, 'fur', [1500, 400, 90], (p, m) => whole.shade(p, m))
}
// The nose with two nostrils and a furrow.
{
  const pad = new Clay(), r = N.r, nose = (u, v, x, q, o = {}) => pad.ball([x * r, N.at[1] + v * r, N.at[2] + u * r], [q[2] * r, q[1] * r, q[0] * r], { k: 0.18 * r, ...o })
  nose(0, 0, 0, [1.02, 0.74, 0.72]); nose(0.12, 0.2, 0.42, [0.52, 0.5, 0.56], M); nose(0.2, -0.42, 0, [0.42, 0.36, 0.4])
  nose(0.72, 0.02, 0.5, [0.24, 0.2, 0.5], { cut: true, k: 0.08 * r, mirror: true, turn: [0, 24, 0] })
  nose(0.5, -0.12, 0.92, [0.3, 0.1, 0.42], { cut: true, k: 0.08 * r, mirror: true, turn: [0, 50, 0] })
  pad.limb([0, N.at[1] + 0.1 * r, N.at[2] + 0.72 * r], [0, N.at[1] - 0.9 * r, N.at[2] + 0.66 * r], 0.07 * r, 0.09 * r, { cut: true, k: 0.08 * r })
  const net = pad.skin(r / 12), out = Float32Array.from(net.pos), nor = new Float32Array(net.pos.length)
  for (let i = 0; i < out.length; i += 3) { const p = [net.pos[i], net.pos[i + 1], net.pos[i + 2]]; out.set(H.out(p), i); nor.set(H.way(pad.normal(...p)), i) }
  put({ pos: out, index: net.index }, nor, 'nose', [1800, 260, 40], (p, m) => pad.shade(H.in(p), sub(H.in(add(p, m)), H.in(p))))
}
// Her eyes, half closed. The upper lid is heavy and covers more than half of the ball, the outer
// corner hangs, the lower lid is a little loose. Their edges sink into the head.
{
  const { r } = eye, E = frame(eye.at, eye.look, eye.slant), melt = (a, b, k) => { const h = max(0, k - abs(a - b)); return max(a, b) + (h * h) / (4 * k) }
  const skull = head.pieces.filter((q) => q !== socket), onHead = (x, y) => { let z = 0.03; for (let i = 0; i < 60 && z > -0.03; i++) z -= head.distance(...E.out([x, y, z]), skull) * 0.8; return z }
  const ball = (R, x, y) => { const q = R * R - x * x - y * y; return q > 0 ? sqrt(q) : -1 }
  for (const level of [0, 1]) {
    const round = level ? 16 : 36, lid = [], shade = [], faces = [], own = [], grow = [], rows = level ? [0, 0.02, 0.35, 0.62, 0.70] : [0, 0.01, 0.06, 0.16, 0.28, 0.40, 0.52, 0.64, 0.69]
    rows.forEach((s, j) => {
      for (let i = 0; i < round; i++) {
        const a = (i / round) * 2 * PI, c = cos(a), d = sin(a), top = d > 0
        const from = [c * 0.90 * r, (top ? 0.13 * d ** 0.8 : -0.40 * abs(d)) * r], to = [c * 1.7 * r, (top ? 1.6 : 1.4) * d * r], x = lerp(from[0], to[0], s), y = lerp(from[1], to[1], s)
        const thick = 1.10 + 0.10 * max(0, d), skin = onHead(x, y)
        let z = j === 0 ? ball(r * 0.985, x, y) : melt(ball(r * lerp(1.04, thick, step(0, 0.06, s)), x, y), skin, 0.45 * r)
        if (j) z = s > 0.65 ? skin - 0.003 : lerp(z, skin - 0.0003, step(0.30, 0.62, s))
        lid.push([x, y, z])
        const looks = head.normal(...E.out([x, y, skin]), 0.003, skull)
        own.push(E.in(add(E.out([0, 0, 0]), looks)))
        grow.push(step(0.30, 0.60, s))
        shade.push(j === 0 ? 0.12 : j === 1 ? 0.45 : lerp(0.80, whole.shade(H.out(E.out([x, y, skin])), H.way(looks)), step(0.05, 0.45, s)))
      }
    })
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < round; i++) { const a = j * round + i, b = j * round + ((i + 1) % round); faces.push(a, a + round, b, b, a + round, b + round) }
    // The ball with the pupil bored into it, looking at whoever stands before her.
    const eyeball = [[0, 0, r]], tone = [0.1], net = [], looks = unit([-0.10, -0.16, 1]), many = level ? 5 : 10, slices = level ? 12 : 28
    for (let j = 1; j <= many; j++) for (let i = 0; i < slices; i++) { const a = (i / slices) * 2 * PI, b = (j / many) * 1.35; eyeball.push([sin(b) * cos(a) * r, sin(b) * sin(a) * r, cos(b) * r]) }
    eyeball.forEach((p, i) => { const off = Math.acos(clamp(dot(unit(p), looks), -1, 1)); tone[i] = lerp(0.02, lerp(0.30, 0.20, step(0.66, 0.78, off)), step(0.34, 0.46, off)) })
    for (let i = 0; i < slices; i++) { const b = (i + 1) % slices; net.push(0, 1 + i, 1 + b); for (let j = 0; j < many - 1; j++) { const o = 1 + j * slices; net.push(o + i, o + slices + i, o + b, o + b, o + slices + i, o + slices + b) } }
    for (const side of [1, -1]) for (const [points, list, light, what] of [[lid, faces, shade, 'fur'], [eyeball, net, tone, 'eye']]) {
      const pos = Float32Array.from(points.flatMap((p) => { const q = E.out(p); return H.out([q[0] * side, q[1], q[2]]) })), turned = side < 0 ? list.map((_, i) => list[i - (i % 3) + [0, 2, 1][i % 3]]) : list
      // Towards the edge the lid looks and is combed like the skin around it.
      const nor = normals(pos, turned), out = (i) => { const w = E.way(own[i]); return H.way([w[0] * side, w[1], w[2]]) }
      if (what === 'fur') for (let i = 0; i < points.length; i++) nor.set(unit(add([0, 1, 2].map((k) => nor[i * 3 + k] * (1 - grow[i])), out(i), grow[i])), i * 3)
      pieces[level].push({ pos, nor, list: turned, what, shade: (p, m, i) => light[i], ...(what === 'fur' ? { flow: (i) => { const { way, fur } = hair([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], out(i)); return way.map((v) => v * clamp(0.24 + fur * 0.62) * grow[i]) } } : {}) })
    }
  }
}
// Claws like those of the living dogs.
function fromDog(part, what, level) {
  const p = part.net.pos, nor = new Float32Array(p.length)
  for (let i = 0; i < p.length; i += 3) nor.set(part.clay.normal(p[i], p[i + 1], p[i + 2]), i)
  pieces[level].push({ pos: Float32Array.from(p), nor, list: part.net.index, what, shade: () => 0.55 })
}
fromDog(cones(claws, 0, 0, 6), 'claw', 0)
fromDog(cones(claws, 1, 0, 3), 'claw', 1)
// The tag: a small round disc on the hanging ear.
{
  const [x0, y0, z0] = earAt(0.60, 0.25), a = [-x0, y0, z0], out = [-0.62, 0.05, 0.78], points = [], faces = [], X = unit(cross([0, 1, 0], out)), Y = cross(unit(out), X), seg = 18
  points.push(add(a, unit(out), 0.0068))
  for (const [r, h] of [[0.0088, 0.0066], [0.0104, 0.0055], [0.0104, 0.0005]]) for (let k = 0; k < seg; k++) { const t = (k / seg) * 2 * PI; points.push(add(add(add(a, X, cos(t) * r), Y, sin(t) * r * 1.15), unit(out), h)) }
  for (let k = 0; k < seg; k++) { const b = (k + 1) % seg; faces.push(0, 1 + k, 1 + b); for (const r of [0, 1]) { const o = 1 + r * seg; faces.push(o + k, o + seg + k, o + b, o + b, o + seg + k, o + seg + b) } }
  const pos = Float32Array.from(points.flatMap((p) => H.out(p))), first = normals(pos, faces), turned = dot([first[0], first[1], first[2]], H.way(unit(out))) < 0
  const index = turned ? faces.map((_, i) => faces[i - (i % 3) + [0, 2, 1][i % 3]]) : faces
  for (const level of [0, 1]) pieces[level].push({ pos, nor: normals(pos, index), list: index, what: 'tag', shade: () => 1 })
}

const meshes = {}
let note = ''
pieces.forEach((parts, level) => {
  const rows = [], list = []
  for (const { pos, nor, list: faces, what, shade, flow, up } of parts) {
    const known = new Map()
    for (const i of faces) {
      let id = known.get(i)
      if (id == null) {
        known.set(i, (id = rows.length))
        const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], m = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], dark = shade(p, m, i), { c, rub } = metal(p, m, dark, what, up?.(i))
        rows.push({ p, m, c: [...c, rub], f: flow?.(i) ?? [0, 0, 0] })
      }
      list.push(id)
    }
  }
  const [order, unique] = MeshoptEncoder.reorderMesh(Uint32Array.from(list), true, true), sorted = new Array(unique), faces = Uint32Array.from(list, (i) => order[i])
  rows.forEach((r, i) => order[i] < unique && (sorted[order[i]] = r))
  const pos = new Int16Array(unique * 4), nor = new Int8Array(unique * 4), color = new Uint8Array(unique * 4), flow = new Int8Array(unique * 4)
  sorted.forEach((q, i) => { pos.set(q.p.map((v) => Math.round(v * steps)), i * 4); nor.set(q.m.map((v) => Math.round(v * 127)), i * 4); color.set(q.c.map(byte), i * 4); flow.set(q.f.map((v) => Math.round(v * 127)), i * 4) })
  const edge = (f) => [0, 1, 2].map((k) => sorted.reduce((a, q) => f(a, Math.round(q.p[k] * steps)), f === min ? Infinity : -Infinity))
  const code = (a, stride, mode = 'ATTRIBUTES', count = unique) => Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), count, stride, mode))
  meshes['gerda-' + level] = { n: unique, faces: faces.length, lo: edge(min), hi: edge(max), lists: { POSITION: code(pos, 8), NORMAL: code(nor, 4), COLOR_0: code(color, 4), _FLOW: code(flow, 4) }, index: code(new Uint16Array(faces), 2, 'TRIANGLES', faces.length) }
  note += ` | ${faces.length / 3} faces ${unique} corners`
})
// The careful one is a file of its own, which phones do not load.
const folder = draft || process.env.TRY ? '../../ideas/animals/build/' : '../../public/models/', { 'gerda-0': near, ...others } = meshes
for (const [name, what] of [['gerda-near.glb', { 'gerda-0': near }], ['gerda.glb', others]]) {
  const glb = file(what)
  writeFileSync(new URL(folder + name, import.meta.url), glb)
  note += ` | ${name} ${(glb.length / 1024).toFixed(0)} kB`
}
console.log(note, Date.now() - start, 'ms')
