// The body on skates. A pose says where the hips are, where each blade stands and where the
// hands are. The joints between are solved, so that a blade stands on the ice and never in
// it, for the hero and for everybody else, whatever the length of their legs.
//
// The rules (skating.js) say what goes on and how strongly. Every pose here is a list of
// numbers, and poses are mixed by weight: nothing ever jumps from one to the next.
//
// Own frame of a body: x to its left, y up, z where it looks. Metres of a body with legs
// of 77 cm; other legs make everything larger or smaller.
import * as T from 'three'
import { lift, middle } from './skateBoots.js'

const { PI, sin, cos, abs, min, max, exp, hypot, sign, sqrt } = Math
const TAU = PI * 2
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const ease = (t) => t * t * (3 - 2 * t)
const step = (a, b, x) => ease(clamp((x - a) / (b - a)))

// h: height of the hips, 1 with straight legs. px, pz: the hips beside and before the foot
// that carries. hp: the pelvis tips forward. sp: the back bends forward on top of that.
// side: bent to the left. hy, tw: hips and shoulders turned to the left. nod, look: the head
// against level, and turned to the left. lean: how much of the lean the body takes.
const trunk = ['h', 'px', 'pz', 'hp', 'sp', 'side', 'hy', 'tw', 'nod', 'look', 'lean', 'back', 'roll', 'drop']
// x outwards, z forwards, y over the ice. out: toes out. toe: toes down. edge: the blade on
// its inner edge. on: whether it carries.
const foot = ['x', 'z', 'y', 'out', 'toe', 'edge', 'on']
// Outwards, up and forwards from the shoulder in lengths of the arm. e: elbow outwards.
// ice: how much the hand reaches for a point near the ice instead.
const hand = ['ax', 'ay', 'az', 'e', 'ice']
const names = [...trunk, ...['L', 'R'].flatMap((s) => [...foot, ...hand].map((k) => k + s))]
const at = Object.fromEntries(names.map((k, i) => [k, i])), count = names.length
const plain = { h: 0.96, lean: 1, xL: 0.09, xR: 0.09, outL: 0.12, outR: 0.12, onL: 1, onR: 1, axL: 0.36, ayL: -0.86, azL: 0.1, axR: 0.36, ayR: -0.86, azR: 0.1 }

// A pose as numbers. Leg and arm that carry the name "a" and "b" are left and right, or the
// other way round for the mirrored one.
function pose(q) {
  const out = new Float32Array(count)
  for (const [k, v] of Object.entries({ ...plain, ...q })) {
    if (!(k in at)) throw new Error('No such part: ' + k)
    out[at[k]] = v
  }
  return out
}
const odd = new Set(['px', 'side', 'hy', 'tw', 'look', 'roll'])
function mirror(p) {
  const out = new Float32Array(count)
  for (const k of trunk) out[at[k]] = odd.has(k) ? -p[at[k]] : p[at[k]]
  for (const k of [...foot, ...hand]) {
    out[at[k + 'L']] = p[at[k + 'R']]
    out[at[k + 'R']] = p[at[k + 'L']]
  }
  return out
}
const both = (q) => {
  const left = pose(q)
  return { 1: left, [-1]: mirror(left) }
}

// Standing on the left leg everywhere here, or turning to the left: the other is mirrored.
const stand = pose({ h: 0.955, sp: 0.05, axL: 0.42, axR: 0.42, ayL: -0.8, ayR: -0.8, azL: 0.16, azR: 0.16 })
const roll2 = pose({ h: 0.915, hp: 0.1, sp: 0.12, xL: 0.1, xR: 0.1, zL: 0.05, zR: -0.05, outL: 0.03, outR: 0.03, axL: 0.74, ayL: -0.52, azL: 0.2, axR: 0.74, ayR: -0.52, azR: 0.2 })
const glide = both({
  h: 0.945, px: 0, hp: 0.14, sp: 0.1, tw: -0.08, nod: -0.02,
  xL: 0.0, zL: 0, outL: 0, onL: 1, xR: 0.07, zR: -0.46, yR: 0.15, outR: 0.5, toeR: 0.75, onR: 0,
  axL: 0.93, ayL: -0.16, azL: 0.2, axR: 0.92, ayR: -0.12, azR: -0.06,
})
// On a long edge to the left, on the left foot: the free leg behind, the shoulders open
// into the circle.
const edge = both({
  h: 0.93, px: 0, hp: 0.16, sp: 0.1, side: 0.05, hy: 0.1, tw: 0.38, look: 0.26, nod: 0,
  xL: 0.0, zL: 0, outL: 0, onL: 1, xR: 0.0, zR: -0.56, yR: 0.2, outR: 0.62, toeR: 0.8, onR: 0,
  axL: 0.95, ayL: -0.08, azL: -0.1, axR: 0.88, ayR: 0.0, azR: 0.42,
})
const spiral = both({
  h: 0.985, px: 0, pz: -0.03, hp: 1.24, sp: -0.3, nod: -0.12, tw: 0, hy: -0.1, lean: 0.75,
  xL: 0.0, zL: 0, outL: 0, onL: 1, xR: 0.1, zR: -0.86, yR: 1.16, outR: 0.55, toeR: 1.9, onR: 0,
  axL: 0.93, ayL: 0.2, azL: -0.1, axR: 0.9, ayR: 0.18, azR: -0.28, eL: 0.2, eR: 0.2,
})
// Deep on the inner foot, turning left. The other leg reaches out over the ice behind it,
// one hand almost on the ice, the other high.
const hydro = both({
  h: 0.6, px: 0.02, pz: -0.12, hp: 0.82, sp: 0.44, side: 0.58, hy: 0.25, tw: 0.42, look: 0.22, nod: 0.24, lean: 0.62,
  xL: 0.0, zL: 0.02, outL: 0, onL: 1, xR: 0.52, zR: -0.52, yR: 0.085, outR: 0.75, toeR: 0.35, onR: 0,
  axL: 0.45, ayL: -0.8, azL: 0.35, iceL: 1, axR: 0.72, ayR: 0.66, azR: -0.12, eR: 0.3,
})
const duck = both({
  h: 0.4, px: 0, pz: -0.17, hp: 0.32, sp: 0.62, nod: 0.02, lean: 0.7,
  xL: 0.0, zL: 0, outL: 0.04, onL: 1, xR: 0.09, zR: 0.76, yR: 0.13, outR: 0.12, toeR: -0.32, onR: 0,
  axL: 0.16, ayL: -0.02, azL: 0.95, axR: 0.16, ayR: -0.06, azR: 0.95,
})
// The picture on their own page: one leg straight up in front, leaning back, thumbs up.
const clown = both({
  h: 0.93, px: 0, pz: -0.03, hp: -0.24, sp: -0.02, hy: 0.1, tw: -0.22, side: 0.06, nod: 0.02,
  xL: 0.0, zL: 0, outL: 0.05, onL: 1, xR: 0.1, zR: 0.74, yR: 0.62, outR: 0.25, toeR: -0.62, onR: 0,
  axL: 0.2, ayL: 0.02, azL: 0.56, eL: 0.35, axR: 0.34, ayR: -0.34, azR: 0.6, eR: 0.4,
})
const bend = pose({
  h: 0.76, pz: -0.06, hp: 0.36, sp: 0.24, nod: 0.02, xL: 0.09, xR: 0.09, zL: 0.05, zR: -0.03, outL: 0.02, outR: 0.02,
  axL: 0.42, ayL: -0.62, azL: -0.6, axR: 0.42, ayR: -0.62, azR: -0.6,
})
// A small jump without a turn, and the open half turn of the waltz jump.
const hop = pose({
  h: 0.985, hp: 0.03, sp: 0.02, xL: 0.07, xR: 0.09, zL: 0.12, zR: -0.16, yL: 0.03, yR: 0.1, toeL: 0.7, toeR: 0.85, onL: 0, onR: 0,
  axL: 0.7, ayL: 0.1, azL: 0.55, axR: 0.7, ayR: 0.1, azR: 0.5,
})
// Turning to the left it lands on the right foot, so the right leg swings through.
const waltz = both({
  h: 0.99, hp: 0.02, sp: 0.0, nod: -0.03, xL: 0.1, zL: -0.32, yL: 0.16, toeL: 0.95, outL: 0.5, onL: 0, xR: 0.09, zR: 0.42, yR: 0.26, toeR: 0.4, outR: 0.3, onR: 0,
  axL: 0.62, ayL: 0.22, azL: 0.6, axR: 0.62, ayR: 0.22, azR: 0.6,
})
// Tight: legs crossed, fists at the chest, the body one straight line.
const tight = both({
  h: 1, hp: -0.02, sp: 0.03, nod: 0.0, tw: 0.12, look: 0.3, xL: -0.045, zL: 0.1, yL: 0.0, toeL: 0.75, outL: 0.05, onL: 0, xR: 0.0, zR: -0.02, yR: -0.015, toeR: 0.8, outR: 0.05, onR: 0,
  axL: -0.3, ayL: -0.2, azL: 0.33, eL: 0.34, axR: -0.3, ayR: -0.3, azR: 0.37, eR: 0.34,
})
// Backwards on the right foot after a turn to the left: chest up, the free leg long behind.
const landed = both({
  h: 0.85, px: 0, pz: -0.05, hp: 0.3, sp: 0.02, nod: -0.06, hy: 0.12, tw: 0.16, look: 0.1,
  xR: 0.0, zR: 0, outR: 0, onR: 1, xL: 0.16, zL: -0.74, yL: 0.3, outL: 0.7, toeL: 0.95, onL: 0,
  axL: 0.95, ayL: 0.04, azL: 0.12, axR: 0.9, ayR: 0.06, azR: 0.36,
})
const backward = both({
  h: 0.91, px: 0, hp: 0.16, sp: 0.06, nod: -0.02, tw: 0.4, look: 1.05,
  xR: 0.0, zR: 0, outR: 0, onR: 1, xL: 0.11, zL: -0.54, yL: 0.17, outL: 0.55, toeL: 0.8, onL: 0,
  axL: 0.95, ayL: -0.1, azL: -0.14, axR: 0.88, ayR: -0.06, azR: 0.34,
})
const spinOpen = both({
  h: 0.93, hp: 0.04, sp: 0.08, tw: 0.14, look: 0.1, xL: 0.15, xR: 0.15, zL: 0.03, zR: -0.03, outL: -0.05, outR: -0.05, edgeL: 0.06, edgeR: 0.06,
  axL: 0.9, ayL: 0.02, azL: 0.34, axR: 0.9, ayR: 0.02, azR: 0.34,
})
const spinIn = both({
  h: 0.985, hp: -0.02, sp: 0.0, nod: -0.03, look: 0.08, xL: 0.075, xR: 0.075, zL: 0.02, zR: -0.02, outL: -0.04, outR: -0.04,
  axL: -0.3, ayL: -0.2, azL: 0.33, eL: 0.34, axR: -0.3, ayR: -0.3, azR: 0.37, eR: 0.34,
})
// On the left foot, the other foot lifted to the side of the knee.
const spinOne = both({
  h: 0.992, px: 0, hp: -0.03, sp: 0.0, nod: -0.04, look: 0.08, xL: 0.0, zL: 0, outL: -0.03, onL: 1, xR: -0.02, zR: 0.15, yR: 0.4, outR: 0.75, toeR: 0.62, onR: 0,
  axL: -0.3, ayL: -0.2, azL: 0.33, eL: 0.34, axR: -0.3, ayR: -0.3, azR: 0.37, eR: 0.34,
})
// Sideways to the way it goes, which lies to the left: both blades bite, the body leans
// away, the shoulders still look ahead.
const stop = both({
  h: 0.76, pz: -0.05, hp: 0.3, sp: 0.2, tw: 0.62, look: 0.66, hy: 0.12, back: 0.3, nod: 0.02, xL: 0.2, xR: 0.17, zL: 0.07, zR: -0.05, outL: 0, outR: 0.02,
  axL: 0.76, ayL: -0.3, azL: 0.3, axR: 0.8, ayR: -0.16, azR: 0.3,
})
// The fall, one picture after the other: feet away, on the bottom, sitting and laughing,
// over one knee, up.
const falls = [
  [0, pose({ h: 0.86, hp: -0.2, sp: 0.1, xL: 0.14, xR: 0.12, zL: 0.24, zR: 0.14, yL: 0.02, yR: 0.03, axL: 0.75, ayL: 0.5, azL: 0.3, axR: 0.75, ayR: 0.55, azR: 0.2 })],
  [0.2, pose({ h: 0.6, pz: -0.3, hp: -0.42, sp: 0.18, xL: 0.18, xR: 0.13, zL: 0.36, zR: 0.44, yL: 0.12, yR: 0.3, toeL: -0.4, toeR: -0.6, onL: 0, onR: 0, axL: 0.72, ayL: 0.42, azL: 0.42, axR: 0.8, ayR: 0.3, azR: -0.3 })],
  [0.42, pose({ h: 0.075, drop: 1, pz: -0.4, hp: -0.36, sp: 0.26, xL: 0.2, xR: 0.14, zL: 0.38, zR: 0.44, yL: 0.12, yR: 0.34, toeL: -0.3, toeR: -0.7, onL: 0, onR: 0, axL: 0.5, ayL: -0.72, azL: -0.46, axR: 0.5, ayR: -0.72, azR: -0.46 })],
  [0.8, pose({ h: 0.075, drop: 1, pz: -0.4, hp: -0.2, sp: 0.24, xL: 0.22, xR: 0.2, zL: 0.28, zR: 0.34, toeL: -0.15, toeR: -0.2, onL: 0, onR: 0, yL: 0.02, yR: 0.03, axL: 0.5, ayL: -0.76, azL: -0.4, axR: 0.5, ayR: -0.76, azR: -0.4, nod: -0.05 })],
  [1.15, pose({ h: 0.075, drop: 1, pz: -0.4, hp: 0.0, sp: 0.3, xL: 0.2, xR: 0.22, zL: 0.2, zR: 0.26, onL: 0, onR: 0, yL: 0.0, yR: 0.0, axL: 0.55, ayL: 0.05, azL: 0.62, axR: 0.55, ayR: 0.1, azR: 0.6, nod: -0.1 })],
  [1.6, pose({ h: 0.36, drop: 0.7, pz: -0.14, hp: 0.5, sp: 0.4, side: -0.1, xL: 0.1, xR: 0.13, zL: 0.2, zR: -0.24, yR: 0.03, toeR: 0.95, onR: 0, axL: 0.25, ayL: -0.72, azL: 0.5, axR: 0.45, ayR: -0.8, azR: 0.35, nod: 0.1 })],
  [2.05, pose({ h: 0.68, drop: 0.2, pz: -0.05, hp: 0.5, sp: 0.36, xL: 0.09, xR: 0.13, zL: 0.12, zR: -0.12, axL: 0.3, ayL: -0.76, azL: 0.42, axR: 0.5, ayR: -0.66, azR: 0.3, nod: 0.05 })],
  [2.5, stand],
]

// ---- Strokes. One leg through a whole round: u 0 to 0.5 it carries, 0.55 to 0.85 it
// pushes to the side and back, then it comes home over the ice.
// [u, out, forward, up, toes out, toes down, inner edge]
const strokeLeg = [
  [0, 0.05, 0.05, 0, 0.05, 0, 0], [0.12, 0.02, 0.04, 0, 0.02, 0, -0.02], [0.35, 0.03, 0.02, 0, 0.04, 0, 0], [0.5, 0.08, -0.02, 0, 0.18, 0, 0.1], [0.66, 0.24, -0.16, 0, 0.55, 0.02, 0.22],
  [0.8, 0.38, -0.4, 0.012, 0.72, 0.2, 0.26], [0.88, 0.32, -0.52, 0.13, 0.62, 0.7, 0.12], [0.95, 0.16, -0.26, 0.1, 0.3, 0.5, 0],
]
// Over the other foot in a curve to the left. In: the leg nearer to the middle. Here x is
// to the left, towards the middle, for both.
const outerLeg = [
  [0, -0.09, 0.02, 0, 0.0, 0, 0], [0.14, -0.2, -0.03, 0, -0.18, 0, 0.12], [0.3, -0.4, -0.2, 0, -0.45, 0.05, 0.24], [0.4, -0.4, -0.3, 0.09, -0.4, 0.4, 0.1], [0.52, -0.12, 0.06, 0.13, -0.05, 0.1, 0], [0.64, 0.17, 0.19, 0.05, 0.1, 0, 0],
  [0.72, 0.17, 0.15, 0, 0.08, 0, 0], [0.88, 0.03, 0.05, 0, 0.02, 0, 0],
]
const innerLeg = [
  [0, -0.3, -0.24, 0.03, 0.1, 0.3, 0], [0.09, -0.2, -0.24, 0.1, 0.0, 0.4, 0], [0.2, 0.12, 0.02, 0.05, 0.05, 0, 0], [0.27, 0.13, 0.05, 0, 0.05, 0, 0], [0.45, 0.06, 0.02, 0, 0.03, 0, 0], [0.66, -0.01, -0.03, 0, 0.05, 0, 0], [0.82, -0.17, -0.12, 0, 0.12, 0, 0],
  [0.95, -0.32, -0.22, 0, 0.15, 0.15, 0],
]
// Round and round without a corner.
function around(rows, u, out) {
  u -= Math.floor(u)
  const n = rows.length
  let i = n - 1
  while (i > 0 && rows[i][0] > u) i--
  const a = rows[(i + n - 1) % n], b = rows[i], c = rows[(i + 1) % n], d = rows[(i + 2) % n]
  const tb = b[0], tc = c[0] + (i + 1 >= n ? 1 : 0), ta = a[0] - (i === 0 ? 1 : 0), td = d[0] + (i + 2 >= n ? 1 : 0)
  const t = (u - tb) / (tc - tb), t2 = t * t, t3 = t2 * t, w = tc - tb
  for (let k = 1; k < b.length; k++) {
    const mb = ((c[k] - a[k]) / (tc - ta)) * w, mc = ((d[k] - b[k]) / (td - tb)) * w
    out[k - 1] = (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * mb + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * mc
  }
  // On the ice is on the ice, also between two rows.
  out[2] = max(0, out[2])
  return out
}
const leg = [0, 0, 0, 0, 0, 0], live = new Float32Array(count)
const setLeg = (p, s, q, way = 1) => {
  p[at['x' + s]] = q[0] * way
  p[at['z' + s]] = q[1]
  p[at['y' + s]] = q[2]
  p[at['out' + s]] = q[3] * way
  p[at['toe' + s]] = q[4]
  p[at['edge' + s]] = q[5]
  p[at['on' + s]] = q[2] < 0.006 ? 1 : 0
}
function strokes(u) {
  const p = live.set(roll2) ?? live
  setLeg(p, 'L', around(strokeLeg, u, leg))
  setLeg(p, 'R', around(strokeLeg, u + 0.5, leg))
  // The weight goes over to the foot that carries: left first, then right.
  const w = cos(TAU * (u - 0.2)), beat = cos(2 * TAU * (u - 0.1))
  p[at.px] = 0.035 * w
  p[at.pz] = 0.02
  p[at.h] = 0.895 - 0.03 * beat
  p[at.hp] = 0.2 + 0.03 * beat
  p[at.sp] = 0.2 + 0.03 * beat
  p[at.nod] = 0.02
  p[at.side] = -0.05 * w
  p[at.hy] = -0.07 * w
  p[at.tw] = 0.2 * w
  p[at.look] = -0.05 * w
  // Low and wide, and against the legs.
  const swing = sin(TAU * (u - 0.02))
  for (const [s, k] of [['L', 1], ['R', -1]]) {
    const f = swing * k
    p[at['ax' + s]] = 0.66 - 0.1 * abs(f)
    p[at['ay' + s]] = -0.6 + 0.08 * f
    p[at['az' + s]] = 0.12 - 0.5 * f
  }
  return p
}
function crossing(u, way, back) {
  const p = live.set(roll2) ?? live, [inner, outer] = way > 0 ? ['L', 'R'] : ['R', 'L']
  setLeg(p, inner, around(innerLeg, u, leg))
  setLeg(p, outer, around(outerLeg, u, leg), -1)
  const beat = cos(TAU * (u - 0.2)), beat2 = cos(2 * TAU * (u - 0.05))
  p[at.h] = 0.865 - 0.018 * beat2
  p[at.px] = 0.03 * way * beat
  p[at.hp] = 0.24
  p[at.sp] = 0.16
  p[at.hy] = 0.08 * way
  p[at.tw] = 0.34 * way
  p[at.look] = (back ? 0.95 : 0.2) * way
  p[at.nod] = 0.02
  const [a, b] = [inner, outer]
  p[at['ax' + a]] = 0.93
  p[at['ay' + a]] = -0.18 + 0.05 * beat
  p[at['az' + a]] = -0.16
  p[at['ax' + b]] = 0.84
  p[at['ay' + b]] = -0.12 - 0.05 * beat
  p[at['az' + b]] = 0.44
  return p
}
function fishes(u) {
  const p = live.set(roll2) ?? live, k = 0.5 - 0.5 * cos(2 * TAU * u), turn = sin(2 * TAU * u)
  for (const s of ['L', 'R']) {
    p[at['x' + s]] = 0.08 + 0.2 * k
    p[at['z' + s]] = 0
    p[at['out' + s]] = -0.42 * turn
    p[at['edge' + s]] = 0.1 + 0.12 * k
    p[at['ax' + s]] = 0.86
    p[at['ay' + s]] = -0.34 - 0.06 * turn
    p[at['az' + s]] = 0.26
  }
  p[at.h] = 0.87 + 0.05 * k - 0.02 * turn
  p[at.hp] = 0.16
  p[at.tw] = 0.3
  p[at.look] = 0.9
  return p
}

// ---- Solving the joints
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const [dir, side3, knee, tmp, tmp2, hinge, third, hip, ankle, point, pole, shoulder, goal, up, travel, right] = Array.from({ length: 16 }, () => V())
const [qa, qb, qc, tilt, spineQ, chestQ, hipQ, headQ, footQ, armQ, parentQ] = Array.from({ length: 11 }, () => new T.Quaternion())
const m = new T.Matrix4(), euler = new T.Euler()
const turned = (q, x, y, z, order = 'YXZ') => q.setFromEuler(euler.set(x, y, z, order))
// A frame from the direction of the bone and the axis of its hinge.
function frame(q, along, axis) {
  side3.copy(axis).addScaledVector(along, -axis.dot(along)).normalize()
  third.crossVectors(along, side3)
  return q.setFromRotationMatrix(m.makeBasis(along, side3, third))
}

// body: the hero or somebody of outingPeople.js. sole: from the ankle down to the sole.
export function skatingBody(body, { sole = 0.1, booted = true } = {}) {
  const bones = body.named ?? body.bones, root = bones.Hips.parent, obj = root.parent
  const rest = {}, saved = {}
  for (const [k, b] of Object.entries(bones)) saved[k] = b.position.clone()
  for (const k of ['Hips', 'Spine', 'Chest', 'Head', 'UpperArm_L', 'LowerArm_L', 'Hand_L', 'UpperArm_R', 'LowerArm_R', 'Hand_R', 'UpperLeg_L', 'LowerLeg_L', 'Foot_L', 'UpperLeg_R', 'LowerLeg_R', 'Foot_R']) rest[k] = saved[k]
  saved.Hips.x = 0
  // For every hinge: its bones as they are at rest, seen from the hinge.
  const chain = (a, b, c, axis) => {
    const upper = rest[b].clone(), lower = rest[c].clone(), l1 = upper.length(), l2 = lower.length()
    return { a: bones[a], b: bones[b], at: rest[a], l1, l2, r1: frame(new T.Quaternion(), upper.clone().normalize(), axis).invert(), r2: frame(new T.Quaternion(), lower.clone().normalize(), axis).invert() }
  }
  const legs = { L: chain('UpperLeg_L', 'LowerLeg_L', 'Foot_L', V(1, 0, 0)), R: chain('UpperLeg_R', 'LowerLeg_R', 'Foot_R', V(1, 0, 0)) }
  const arms = { L: chain('UpperArm_L', 'LowerArm_L', 'Hand_L', V(-1, 0, 0)), R: chain('UpperArm_R', 'LowerArm_R', 'Hand_R', V(-1, 0, 0)) }
  const long = legs.L.l1 + legs.L.l2, reach = arms.L.l1 + arms.L.l2, unit = long / 0.771
  const world = {}
  for (const k of Object.keys(rest)) world[k] = new T.Quaternion()
  // From the hips down to the top of the leg.
  const socket = -rest.UpperLeg_L.y

  // Bends a chain from "from" so that it ends in "to". forward: where the hinge points.
  function solve(c, from, to, forward, parent, keyA, keyB) {
    dir.subVectors(to, from)
    const d = clamp(dir.length(), abs(c.l1 - c.l2) + 0.02, (c.l1 + c.l2) * 0.9995)
    dir.normalize()
    tmp.copy(forward).addScaledVector(dir, -forward.dot(dir))
    if (tmp.lengthSq() < 1e-6) tmp.set(0, 0, 1).addScaledVector(dir, -dir.z)
    tmp.normalize()
    const x = (c.l1 * c.l1 - c.l2 * c.l2 + d * d) / (2 * d), h = sqrt(max(0, c.l1 * c.l1 - x * x))
    hinge.crossVectors(tmp, dir)
    knee.copy(dir).multiplyScalar(x).addScaledVector(tmp, h)
    tmp2.copy(dir).multiplyScalar(d).sub(knee).normalize()
    knee.normalize()
    frame(world[keyA], knee, hinge).multiply(c.r1)
    frame(world[keyB], tmp2, hinge).multiply(c.r2)
    c.a.quaternion.copy(qa.copy(parent).invert()).multiply(world[keyA])
    c.b.quaternion.copy(qa.copy(world[keyA]).invert()).multiply(world[keyB])
  }

  const now = new Float32Array(stand), w = {}
  let time = Math.random() * 20, sup = 1, way = 1, first = true, sink = 0, sinkV = 0
  const weight = (key, goal, dt, quick) => (w[key] = first ? goal : (w[key] ?? 0) + (goal - (w[key] ?? 0)) * (1 - exp(-dt * quick)))
  const mix = (other, k) => {
    if (k <= 0.0005) return
    if (k > 0.9995) return now.set(other)
    for (let i = 0; i < count; i++) now[i] += (other[i] - now[i]) * k
  }
  const either = (pair, k) => {
    // Between the pose on the left and the one on the right, for k from 1 to -1.
    const t = (k + 1) / 2, a = pair[1], b = pair[-1]
    for (let i = 0; i < count; i++) own[i] = b[i] + (a[i] - b[i]) * t
    return own
  }
  const own = new Float32Array(count)

  function mixed(k, dt) {
    const { s } = k, v = s.speed, air = s.mode === 'air', spin = s.mode === 'spin'
    // Curves and turns to the right are negative here: x points to the left.
    const curve = -s.lean, quick = 11
    if (spin || air) {
      if (abs(s.whirl) > 0.5) way = s.whirl > 0 ? -1 : 1
    } else if (abs(curve) > 0.1 && s.landing < 0.05 && s.mode === 'skate') way += (sign(curve) - way) * (1 - exp(-dt * 6))
    // The foot that carries follows the last push, or the curve on a long edge.
    const wanted = s.mode !== 'skate' || s.landing > 0.05 ? (way > 0 ? -1 : 1) : abs(curve) > 0.16 && s.pushing < 0.3 ? sign(curve) : (s.stroke * 2) % 2 < 1 ? 1 : -1
    if (s.pushing < 0.5 || s.landing > 0) sup += (wanted - sup) * (1 - exp(-dt * 5.5))
    else sup += (cos(TAU * (s.stroke - 0.25)) - sup) * (1 - exp(-dt * 8))
    const settled = clamp(sup, -1, 1), sideOf = sign(way) || 1

    now.set(stand)
    mix(roll2, step(0.25, 1.6, v))
    // How much of a long edge: on one foot when it is fast enough.
    const one = weight('one', !s.back && v > 2.1 && s.pushing < 0.35 && s.snow < 0.5 ? 1 : 0, dt, 3.2)
    if (!s.back || w.back > 0) {
      mix(either(glide, settled), one * (1 - clamp(abs(curve) * 3)))
      mix(either(edge, settled), one * clamp(abs(curve) * 3))
    }
    const back = weight('back', s.back ? 1 : 0, dt, 9)
    if (back > 0.001) mix(either(backward, clamp(way, -1, 1)), back * step(0.5, 1.6, v))
    // Pushes.
    const pushing = clamp(s.pushing * 1.15) * (1 - s.landing)
    const cross = weight('cross', abs(curve) > 0.17 && v > 1.9 ? 1 : 0, dt, 5)
    if (pushing > 0.001) {
      if (cross < 0.999 && !(s.back && back > 0.9)) mix(strokes(s.stroke), pushing * (1 - cross) * (1 - back))
      if (back > 0.001) mix(crossing(s.stroke, sideOf, true), pushing * back)
      if (cross > 0.001) mix(crossing(s.stroke, sideOf, false), pushing * cross * (1 - back))
    }
    if (s.swizzle > 0.001) mix(fishes(s.stroke), s.swizzle)
    // Held poses.
    if (s.spiral > 0.001) mix(either(spiral, settled), ease(clamp(s.spiral)))
    if (s.clown > 0.001) mix(either(clown, settled), ease(clamp(s.clown)))
    if (s.low > 0.001) {
      const k1 = ease(clamp(s.low)), dk = clamp(s.duck)
      mix(either(hydro, clamp(way, -1, 1)), k1 * (1 - dk) + 0.0001)
      mix(either(duck, settled), k1 * dk)
    }
    mix(bend, ease(clamp(s.bend)) * (s.mode === 'skate' ? 1 : 0))
    const lands = weight('land', s.landing > 0 && s.mode === 'skate' ? 1 : 0, dt, s.landing > 0 ? 13 : 4) * step(0, 0.35, s.landing + (s.landing > 0 ? 0.35 : 0.1))
    if (lands > 0.001) {
      if (s.back || w.landBack > 0.5) mix(landed[sideOf], lands)
      else mix(bend, lands * 0.7 * step(0.3, 1, s.landing))
    }
    w.landBack = s.back ? 1 : (w.landBack ?? 0) * exp(-dt * 4)
    // In the air.
    const f = k.flight, up = weight('air', air ? 1 : 0, dt, air ? 16 : 15)
    if (up > 0.001) {
      const turning = weight('tight', air ? clamp((abs(s.whirl) - 3) / 5) * (f && f.free > 0.05 && f.share > 0.7 ? 0.35 : 1) : 0, dt, 13)
      const half = weight('half', air && abs(s.whirl) > 0.8 ? 1 : 0, dt, 10)
      own.set(hop)
      for (let i = 0; i < count; i++) {
        own[i] += (waltz[sideOf][i] - own[i]) * half
        own[i] += (tight[sideOf][i] - own[i]) * turning
      }
      mix(own, up)
    }
    // Spinning.
    const round = weight('spin', spin ? 1 : 0, dt, spin ? 7 : 6)
    if (round > 0.001) {
      own.set(spinOpen[sideOf])
      for (let i = 0; i < count; i++) {
        const a = own[i] + (spinIn[sideOf][i] - own[i]) * s.arms
        own[i] = a + (spinOne[sideOf][i] - a) * s.foot
      }
      if (s.foot > 0.01 && s.arms < 0.99) for (const q of ['axL', 'ayL', 'azL', 'axR', 'ayR', 'azR']) own[at[q]] += (spinOpen[sideOf][at[q]] - own[at[q]]) * (1 - s.arms)
      mix(own, round)
    }
    const stops = weight('stop', s.mode === 'stop' ? 1 : 0, dt, s.mode === 'stop' ? 12 : 7)
    if (stops > 0.001) {
      // The way it goes lies on the side the body has turned away from.
      const from = s.mode === 'stop' ? (sin(s.turned) > 0 ? 1 : -1) : w.from ?? 1
      w.from = from
      mix(stop[from], stops)
    }
    if (k.fallen || w.fall > 0.001) {
      const t = k.fallen || 2.5, i = max(0, falls.findLastIndex((q) => q[0] <= t)), a = falls[i], b = falls[min(falls.length - 1, i + 1)], u = b === a ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])))
      for (let n = 0; n < count; n++) own[n] = a[1][n] + (b[1][n] - a[1][n]) * u
      mix(own, weight('fall', k.fallen ? 1 : 0, dt, k.fallen ? 15 : 9))
    }
    // Off balance the arms row, and the body sways.
    const z = s.wobble
    if (z > 0.01) {
      const r = time * 10
      now[at.side] += 0.34 * z * sin(r)
      now[at.sp] += 0.22 * z * cos(r * 0.7)
      now[at.h] -= 0.1 * z
      now[at.ayL] += z * (0.3 + 0.8 * sin(r))
      now[at.ayR] += z * (0.3 - 0.8 * sin(r))
      now[at.azL] += z * 0.5 * cos(r)
      now[at.azR] -= z * 0.5 * cos(r)
      now[at.axL] += z * 0.2
      now[at.axR] += z * 0.2
    }
    // Breath, and small corrections nobody can leave away on ice.
    now[at.sp] += 0.012 * sin(time * 1.7)
    const calm = clamp(v / 2) * (1 - round) * (1 - up)
    now[at.ayL] += 0.022 * sin(time * 2.1) * calm
    now[at.ayR] += 0.022 * sin(time * 1.9 + 1) * calm
    now[at.side] += 0.012 * sin(time * 1.3) * calm
  }

  // Puts the numbers onto the joints. lean: to the right, turned: against the way it goes.
  function apply(lean, bodyTurned, high) {
    const p = now, g = (k) => p[at[k]]
    travel.set(sin(bodyTurned), 0, cos(bodyTurned))
    right.set(-cos(bodyTurned), 0, sin(bodyTurned))
    // The lean goes over the foot that carries, a stop leans back against the way.
    const a = lean * g('lean')
    up.set(0, 1, 0).addScaledVector(right, Math.tan(a)).addScaledVector(travel, -Math.tan(g('back'))).normalize()
    tilt.setFromUnitVectors(tmp.set(0, 1, 0), up)
    const onL = g('onL'), onR = g('onR'), sum = max(0.001, onL + onR)
    // Everything stands over this point.
    const cx = (g('xL') * onL - g('xR') * onR) / sum, cz = (g('zL') * onL + g('zR') * onR) / sum
    const air = clamp(1 - sum)
    const sx = cx * (1 - air), sz = cz * (1 - air)
    const stands = (sole + (booted ? lift : 0)) / unit
    const tall = stands + g('h') * 0.771 + socket / unit
    // On the ice he sits on his trousers, without the skates under him.
    const y = tall + (0.1 + g('h') * 0.8 - tall) * g('drop')
    hip.set(sx + g('px'), y, sz + g('pz'))
    hip.sub(tmp.set(sx, 0, sz)).applyQuaternion(tilt).add(tmp.set(sx, 0, sz))
    turned(hipQ, g('hp'), g('hy'), -g('side') * 0.35 + g('roll')).premultiply(tilt)
    // The hips come down as far as the standing leg needs.
    const feet = {}
    for (const [s, f] of [['L', 1], ['R', -1]]) {
      const on = g('on' + s), fy = g('y' + s)
      const q = (feet[s] = { on, spot: s === 'L' ? spotL : spotR, q: s === 'L' ? footL : footR })
      point.set(f * g('x' + s), fy, g('z' + s))
      tmp2.copy(point)
      tmp2.sub(tmp.set(sx, 0, sz)).applyQuaternion(tilt).add(tmp)
      // A blade that carries stands on the ice, whatever the body does over it.
      point.lerp(tmp2, 1 - on * 0.999)
      // High in the air the toes may hang lower than the ice would let them.
      const floor = (-high / unit) * air
      point.y = max(floor, point.y * (1 - on) + fy * on)
      turned(q.q, g('toe' + s), f * g('out' + s), 0)
      qb.setFromAxisAngle(tmp.set(0, 0, 1), -f * g('edge' + s))
      q.q.multiply(qb)
      // The blade leans with the body.
      q.q.premultiply(qc.identity().slerp(tilt, 1))
      // The lowest corner of a tipped blade must not go into the ice.
      const low = min(tmp.set(0, 0, 0.15).applyQuaternion(q.q).y, tmp.set(0, 0, -0.15).applyQuaternion(q.q).y)
      if (point.y < floor - low) point.y = (floor - low) * (1 - on) + point.y * on
      q.spot.copy(point)
      ankle.set(0, stands, -middle).applyQuaternion(q.q).add(point)
      q.ankle = (s === 'L' ? ankleL : ankleR).copy(ankle)
    }
    for (let n = 0; n < 2; n++)
      for (const [s] of sides) {
        if (feet[s].on < 0.5) continue
        tmp.copy(rest['UpperLeg_' + s]).multiplyScalar(1 / unit).applyQuaternion(hipQ).add(hip)
        const q = feet[s].ankle, flat = hypot(tmp.x - q.x, tmp.z - q.z), room = 0.771 * 0.994
        const most = q.y + sqrt(max(0.01, room * room - flat * flat))
        if (tmp.y > most) hip.y -= (tmp.y - most) * feet[s].on
      }
    // From here on in the size of this body.
    const y0 = high / unit / (root.scale.y * (body.group?.scale.y ?? 1))
    root.position.set(0, 0, 0)
    root.rotation.set(0, 0, 0)
    obj.position.y = 0
    const scale = root.scale.y
    bones.Hips.position.copy(hip).setY(hip.y + y0).multiplyScalar(unit / 1)
    bones.Hips.quaternion.copy(hipQ)
    world.Hips.copy(hipQ)
    // Back and shoulders.
    turned(qb, g('sp') * 0.5, g('tw') * 0.4, -g('side') * 0.45)
    spineQ.copy(hipQ).multiply(qb)
    bones.Spine.quaternion.copy(qb)
    turned(qb, g('sp') * 0.5, g('tw') * 0.6, -g('side') * 0.45)
    chestQ.copy(spineQ).multiply(qb)
    bones.Chest.quaternion.copy(qb)
    // The head stays level and looks where it wants, as far as a neck goes.
    turned(headQ, g('nod'), g('look') + (g('hy') + g('tw')) * 0.5, 0).premultiply(qc.identity().slerp(tilt, 0.45))
    qb.copy(chestQ).invert().multiply(headQ)
    const far = 2 * Math.acos(clamp(abs(qb.w), 0, 1)), limit = 1.12
    if (far > limit) qb.slerp(qa.identity(), 1 - limit / far)
    bones.Head.quaternion.copy(qb)
    for (const [s, f] of sides) {
      const c = legs[s], q = feet[s]
      tmp.copy(rest['UpperLeg_' + s]).applyQuaternion(hipQ).add(bones.Hips.position)
      shoulder.copy(tmp)
      goal.copy(q.ankle)
      goal.y += y0
      goal.multiplyScalar(unit)
      // Knees point where the toes point, and turn with the leg when it is lifted.
      pole.set(sin(f * g('out' + s) * 0.75), 0, cos(f * g('out' + s) * 0.75))
      tmp2.subVectors(goal, shoulder).normalize()
      pole.applyQuaternion(qa.setFromUnitVectors(tmp.set(0, -1, 0), tmp2))
      solve(c, shoulder, goal, pole, hipQ, 'UpperLeg_' + s, 'LowerLeg_' + s)
      bones['Foot_' + s].quaternion.copy(qa.copy(world['LowerLeg_' + s]).invert()).multiply(q.q)
      if (bones['Toes_' + s]) bones['Toes_' + s].quaternion.identity()
    }
    // Arms: from the shoulders, turned with them but not bent forward with the back.
    turned(armQ, 0, (g('hy') + g('tw')) * 0.9, -g('side') * 0.6).premultiply(tilt)
    for (const [s, f] of sides) {
      const c = arms[s]
      shoulder.copy(c.at).applyQuaternion(chestQ)
      tmp.copy(rest.Chest).applyQuaternion(spineQ).add(shoulder)
      shoulder.copy(rest.Spine).applyQuaternion(hipQ).add(tmp).add(bones.Hips.position)
      goal.set(f * g('ax' + s), g('ay' + s), g('az' + s)).multiplyScalar(reach).applyQuaternion(armQ).add(shoulder)
      const ice = g('ice' + s)
      if (ice > 0.01) {
        // Down beside the skate, a hand's breadth over the ice.
        tmp.set(sx + f * 0.44, 0.12 / unit + y0, sz + 0.3).multiplyScalar(unit)
        goal.lerp(tmp, ice)
      }
      // Never through the own chest.
      tmp2.subVectors(goal, shoulder)
      const e = g('e' + s)
      tmp2.normalize()
      pole.set(f * (0.12 + e * 1.2), -0.25 - e * 0.35, -1).normalize().applyQuaternion(armQ)
      tmp.set(0, -1, 0).applyQuaternion(armQ)
      qa.setFromUnitVectors(tmp, tmp2)
      pole.applyQuaternion(qb.identity().slerp(qa, 0.75))
      solve(c, shoulder, goal, pole, chestQ, 'UpperArm_' + s, 'LowerArm_' + s)
      bones['Hand_' + s].quaternion.identity()
    }
    body.fitSleeves?.()
    return scale
  }
  // What the arms do while one stands or rolls: clapping, waving, showing the way, and the
  // end of a programme. k: how strongly, t: since when.
  function arms2({ id, t = time, side = -1 }, k) {
    const set = (key, v) => (now[at[key]] += (v - now[at[key]]) * k), s = side > 0 ? 'L' : 'R'
    if (id === 'clap') {
      const open = 0.5 + 0.5 * cos(t * 21)
      for (const q of ['L', 'R']) {
        set('ax' + q, -0.3 + 0.24 * open)
        set('ay' + q, -0.2)
        set('az' + q, 0.62)
        set('e' + q, 0.6)
      }
    } else if (id === 'wave') {
      set('ax' + s, 0.4 + 0.16 * sin(t * 9))
      set('ay' + s, 0.84)
      set('az' + s, 0.16)
      set('e' + s, 0.4)
    } else if (id === 'show') {
      set('ax' + s, 0.42)
      set('ay' + s, 0.02)
      set('az' + s, 0.86)
    } else if (id === 'end') {
      // Arms up and open, then a small bow.
      const bow = step(2.1, 2.8, t) * (1 - step(3.6, 4.3, t)), high = 1 - bow
      for (const q of ['L', 'R']) {
        set('ax' + q, 0.7)
        set('ay' + q, 0.68 * high - 0.35 * bow)
        set('az' + q, 0.08 - 0.3 * bow)
        set('e' + q, 0.2)
      }
      set('hp', 0.62 * bow)
      set('sp', -0.06 + 0.24 * bow)
      set('nod', -0.12 + 0.5 * bow)
      set('xL', 0.05)
      set('xR', 0.03)
      set('zR', -0.13)
      set('outR', 0.8)
      set('outL', 0.15)
      set('h', 0.955)
    }
  }
  const sides = [['L', 1], ['R', -1]]
  const spotL = V(), spotR = V(), footL = new T.Quaternion(), footR = new T.Quaternion(), ankleL = V(), ankleR = V()

  return {
    now, weights: w,
    // One picture of somebody who skates by the rules k. gesture: { id, weight, t, side }.
    show(k, dt, gesture) {
      time += dt
      const { s, show } = k
      mixed(k, dt)
      // Knees give under a landing and under a hard edge, and come back.
      const push = s.landing > 0.8 && s.mode === 'skate' ? -0.55 : 0
      sinkV += (push - sinkV * 9 - sink * 70) * min(dt, 0.04)
      sink += sinkV * min(dt, 0.04)
      if (gesture?.weight > 0.002) arms2(gesture, gesture.weight)
      now[at.h] = clamp(now[at.h] + clamp(sink * 12, -0.12, 0.02), 0.06, 1)
      first = false
      apply(show.lean, show.turned, show.y)
    },
    // Any other pose, such as sitting on a chair: parts as in the lists above.
    put(q, k = 1) {
      const p = q instanceof Float32Array ? q : pose(q)
      mix(p, k)
      apply(0, 0, 0)
    },
    pose,
    // Where the blades are now: { x, z } in the own frame, and whether they touch.
    blades(visit) {
      for (const [s, f] of sides) visit(s === 'L' ? spotL.x * unit : spotR.x * unit, s === 'L' ? spotL.z * unit : spotR.z * unit, now[at['on' + s]], (s === 'L' ? spotL : spotR).y * unit, f)
    },
    // The body goes back to walking.
    release() {
      for (const [k, b] of Object.entries(bones)) b.position.copy(saved[k])
      for (const s of ['L', 'R']) bones['Foot_' + s].quaternion.identity()
      first = true
    },
  }
}
