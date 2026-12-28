// How a four-legged body stands, sits, lies, walks and drinks. A posture is a list of
// numbers; two postures mix into every one in between. bones() turns the numbers into a
// place and a turn for each joint: the back follows its bends, and each leg finds by
// itself how to bend so that the paw comes to where it belongs.
import { fourLegs } from './animalRig.js'

const { sin, cos, sqrt, hypot, max, min, acos, PI, abs } = Math
const J = fourLegs.at
const n = fourLegs.names.length
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (t) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t))

// ------------------------------------------------------------------ the numbers

// Lengths are shares of the height of the back, turns are radians. Positive turns: nose
// down, to the left, top over to the right. x = left, y = up, z = forward.
const list = [
  // Where the hips are, against standing, and how the whole body is turned.
  'x', 'y', 'z', 'pitch', 'yaw', 'roll',
  // The back: bent up or down, sideways and twisted, shared by its joints.
  'arch', 'bend', 'twist', 'front',
  'neck', 'neckYaw', 'neckRoll', 'head', 'headYaw', 'headRoll', 'jaw',
  // The tail: raised at its root, curled further on, swung sideways.
  'tail', 'curl', 'tailYaw', 'tailSway',
  // The ears: turned back, laid out sideways, tip folded over.
  'earL', 'outL', 'foldL', 'earR', 'outR', 'foldR',
  // For each paw: where it is, against standing, how far its last part is tipped, how far
  // elbow or knee point outwards, and how far the paw follows the body instead of the ground.
  ...['FL', 'FR', 'HL', 'HR'].flatMap((k) => ['x', 'y', 'z', 'tip', 'out', 'limp'].map((q) => q + k)),
]
export const at = Object.fromEntries(list.map((name, i) => [name, i]))
export const numbers = list.length
export const posture = (values = {}) => {
  const p = new Float32Array(numbers)
  for (const [name, v] of Object.entries(values)) {
    if (name in at) p[at[name]] = v
    // "xF" sets both front paws, "xH" both hind paws, mirrored where left and right differ.
    else if (/^(x|y|z|tip|out|limp)[FH]$/.test(name)) {
      const q = name.slice(0, -1), k = name.at(-1)
      p[at[q + k + 'L']] = v
      p[at[q + k + 'R']] = q === 'x' ? -v : v
    } else if (['ear', 'out', 'fold'].includes(name)) p[at[name + 'L']] = p[at[name + 'R']] = v
    else throw new Error('no such number: ' + name)
  }
  return p
}
export function blend(out, a, b, t) {
  for (let i = 0; i < numbers; i++) out[i] = a[i] + (b[i] - a[i]) * t
  return out
}

// The same posture seen in a mirror: a dog lies on its right hip as often as on the left one.
const pairs = Object.keys(at).filter((name) => name.endsWith('L')).map((name) => [name, name.slice(0, -1) + 'R'])
const sideways = ['x', 'yaw', 'roll', 'bend', 'twist', 'neckYaw', 'neckRoll', 'headYaw', 'headRoll', 'tailYaw', 'tailSway']
export function mirrored(p) {
  const q = Float32Array.from(p)
  for (const name of sideways) q[at[name]] = -p[at[name]]
  for (const [l, r] of pairs) {
    const way = l[0] === 'x' ? -1 : 1
    q[at[l]] = way * p[at[r]]
    q[at[r]] = way * p[at[l]]
  }
  return q
}

// ------------------------------------------------------------------ small algebra
// A turn is nine numbers, row by row.

const M = () => new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
function euler(out, x, y, z) {
  // About z (lean), then x (nose), then y (side).
  const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z)
  out[0] = c * e + d * b * f; out[1] = -c * f + d * b * e; out[2] = d * a
  out[3] = a * f; out[4] = a * e; out[5] = -b
  out[6] = -d * e + c * b * f; out[7] = d * f + c * b * e; out[8] = c * a
  return out
}
function times(out, a, b) {
  for (let r = 0; r < 9; r += 3) {
    const x = a[r], y = a[r + 1], z = a[r + 2]
    out[r] = x * b[0] + y * b[3] + z * b[6]
    out[r + 1] = x * b[1] + y * b[4] + z * b[7]
    out[r + 2] = x * b[2] + y * b[5] + z * b[8]
  }
  return out
}
const local = M(), carry = M()

// ------------------------------------------------------------------ the body

// What bones() needs to know about a body, worked out once from its joints at rest.
export function skeleton(joints) {
  const rest = joints.map((p) => [...p])
  const span = (a, b) => hypot(rest[a][0] - rest[b][0], rest[a][1] - rest[b][1], rest[a][2] - rest[b][2])
  const legs = ['L', 'R'].flatMap((s) => [
    { front: true, top: J['arm' + s], mid: J['fore' + s], low: J['paw' + s], root: J['blade' + s], key: 'F' + s },
    { front: false, top: J['thigh' + s], mid: J['shin' + s], low: J['heel' + s], root: J.hips, key: 'H' + s, toe: J['toe' + s] },
  ])
  for (const leg of legs) {
    leg.upper = span(leg.top, leg.mid)
    leg.lower = span(leg.mid, leg.low)
    // The paw touches the ground below its last joint, a little further forward.
    const last = rest[leg.toe ?? leg.low]
    leg.ground = [last[0], 0, last[2] + (leg.toe ? 0.3 : 0.45) * (leg.toe ? last[1] : last[1] * 0.5)]
    leg.side = Math.sign(rest[leg.top][0]) || 1
    leg.base = [at['x' + leg.key], at['y' + leg.key], at['z' + leg.key], at['tip' + leg.key], at['out' + leg.key], at['limp' + leg.key]]
    // Where elbow or knee point to when it just stands, and the hinge that goes with it.
    const [a, b, c] = [rest[leg.top], rest[leg.mid], rest[leg.low]], line = c.map((v, k) => v - a[k]), l = hypot(...line)
    const along = b.reduce((sum, v, k) => sum + ((v - a[k]) * line[k]) / l, 0), aside = b.map((v, k) => v - a[k] - (line[k] / l) * along), k = hypot(...aside) || 1
    const [px, py, pz] = (leg.pole = aside.map((v) => v / k)), [dx, dy, dz] = line.map((v) => v / l)
    const hinge = [dy * pz - dz * py, dz * px - dx * pz, dx * py - dy * px], sign = hinge[0] < 0 ? -1 : 1
    leg.way = sign
    leg.restUpper = frameOf(a, b, ...hinge.map((v) => v * sign))
    leg.restLower = frameOf(b, c, ...hinge.map((v) => v * sign))
    // How far the shoulder blade reaches when the animal just stands.
    leg.far = span(leg.root, leg.low) / rest[J.chest][1]
    leg.ahead = (rest[leg.low][2] - rest[leg.root][2]) / rest[J.chest][1]
  }
  return { rest, legs, high: rest[J.chest][1], turn: Array.from({ length: n }, M), place: rest.map((p) => [...p]) }
}
// A frame along a bone: its direction, a sideways axis and the third one.
function frameOf(a, b, hx = 1, hy = 0, hz = 0) {
  const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1e-6
  return frame(new Float32Array(9), (b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l, hx, hy, hz)
}
function frame(out, dx, dy, dz, hx, hy, hz) {
  const k = hx * dx + hy * dy + hz * dz
  hx -= dx * k; hy -= dy * k; hz -= dz * k
  const l = hypot(hx, hy, hz) || 1e-6
  hx /= l; hy /= l; hz /= l
  out[0] = dx; out[3] = dy; out[6] = dz
  out[1] = hx; out[4] = hy; out[7] = hz
  out[2] = dy * hz - dz * hy; out[5] = dz * hx - dx * hz; out[8] = dx * hy - dy * hx
  return out
}
// out = a * transposed(b)
function against(out, a, b) {
  for (let r = 0; r < 9; r += 3)
    for (let c = 0; c < 3; c++) out[r + c] = a[r] * b[c * 3] + a[r + 1] * b[c * 3 + 1] + a[r + 2] * b[c * 3 + 2]
  return out
}

function follow(s, joint, x = 0, y = 0, z = 0) {
  const parent = fourLegs.parents[joint], q = s.turn[parent]
  hang(s, joint, parent)
  if (x || y || z) times(s.turn[joint], q, euler(local, x, y, z))
  else s.turn[joint].set(q)
}
function hang(s, joint, parent) {
  const a = s.rest[joint], b = s.rest[parent], q = s.turn[parent], p = s.place[parent], o = s.place[joint]
  const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]
  o[0] = p[0] + q[0] * x + q[1] * y + q[2] * z
  o[1] = p[1] + q[3] * x + q[4] * y + q[5] * z
  o[2] = p[2] + q[6] * x + q[7] * y + q[8] * z
}
const new9 = M(), goal = [0, 0, 0], footTurn = M(), knee = [0, 0, 0]

// Fills s.place and s.turn from the numbers.
export function bones(s, p) {
  const h = s.high, hips = J.hips
  const o = s.place[hips], r = s.rest[hips]
  o[0] = r[0] + p[at.x] * h
  o[1] = r[1] + p[at.y] * h
  o[2] = r[2] + p[at.z] * h
  euler(s.turn[hips], p[at.pitch], p[at.yaw], p[at.roll])
  const arch = p[at.arch], bend = p[at.bend], twist = p[at.twist]
  follow(s, J.spine, arch * 0.5, bend * 0.45, twist * 0.5)
  follow(s, J.chest, arch * 0.5 + p[at.front], bend * 0.55, twist * 0.5)
  follow(s, J.neck, p[at.neck], p[at.neckYaw], p[at.neckRoll])
  follow(s, J.head, p[at.head], p[at.headYaw], p[at.headRoll])
  follow(s, J.jaw, p[at.jaw])
  const curl = p[at.curl], sway = p[at.tailSway]
  follow(s, J.tail1, p[at.tail], p[at.tailYaw])
  follow(s, J.tail2, curl * 0.8, p[at.tailYaw] * 0.3 + sway * 0.6)
  follow(s, J.tail3, curl, sway * 0.9)
  follow(s, J.tail4, curl, sway)
  for (const [k, side] of [['L', 1], ['R', -1]]) {
    follow(s, J['ear' + k], -p[at['ear' + k]], 0, -side * p[at['out' + k]])
    follow(s, J['tip' + k], p[at['fold' + k]] * 0.55, 0, -side * p[at['fold' + k]] * 0.8)
  }
  const body = s.turn[hips], breast = s.turn[J.chest]
  for (const leg of s.legs) {
    const [bx, by, bz, bt, bo, bl] = leg.base
    const limp = p[bl], home = leg.front ? breast : body
    // Where the paw belongs, and how its last part is turned there.
    const gx = leg.ground[0] + p[bx] * h, gy = p[by] * h, gz = leg.ground[2] + p[bz] * h
    euler(footTurn, p[bt], 0, 0)
    if (limp > 0) {
      times(carry, home, footTurn)
      for (let i = 0; i < 9; i++) footTurn[i] += (carry[i] - footTurn[i]) * limp
      tidy(footTurn)
    }
    const low = s.rest[leg.low], ux = low[0] - leg.ground[0], uy = low[1], uz = low[2] - leg.ground[2]
    goal[0] = gx + footTurn[0] * ux + footTurn[1] * uy + footTurn[2] * uz
    goal[1] = gy + footTurn[3] * ux + footTurn[4] * uy + footTurn[5] * uz
    goal[2] = gz + footTurn[6] * ux + footTurn[7] * uy + footTurn[8] * uz
    if (leg.front) {
      // The shoulder blade glides over the ribs and helps the leg to reach.
      hang(s, leg.root, J.chest)
      const b = s.place[leg.root]
      const reach = hypot(goal[0] - b[0], goal[1] - b[1], goal[2] - b[2]) / h
      const dz = ((goal[0] - b[0]) * breast[2] + (goal[1] - b[1]) * breast[5] + (goal[2] - b[2]) * breast[8]) / h
      follow(s, leg.root, clamp((leg.ahead - dz) * 0.75, -0.6, 0.6) + clamp((leg.far - reach) * 0.5, -0.1, 0.3))
    }
    hang(s, leg.top, leg.root)
    const a = s.place[leg.top], l1 = leg.upper, l2 = leg.lower
    let dx = goal[0] - a[0], dy = goal[1] - a[1], dz = goal[2] - a[2]
    let d = hypot(dx, dy, dz) || 1e-6
    dx /= d; dy /= d; dz /= d
    d = clamp(d, abs(l1 - l2) + 0.002, (l1 + l2) * 0.999)
    // Elbows bend backwards, knees forwards, as the body is turned.
    const [qx, qy, qz] = leg.pole, wx = qx + p[bo] * leg.side
    let px = home[0] * wx + home[1] * qy + home[2] * qz, py = home[3] * wx + home[4] * qy + home[5] * qz, pz = home[6] * wx + home[7] * qy + home[8] * qz
    const k = px * dx + py * dy + pz * dz
    px -= dx * k; py -= dy * k; pz -= dz * k
    const pl = hypot(px, py, pz) || 1e-6
    px /= pl; py /= pl; pz /= pl
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), si = sqrt(1 - c * c)
    knee[0] = a[0] + (dx * c + px * si) * l1
    knee[1] = a[1] + (dy * c + py * si) * l1
    knee[2] = a[2] + (dz * c + pz * si) * l1
    // The hinge of the knee: across the leg.
    const hx = (dy * pz - dz * py) * leg.way, hy = (dz * px - dx * pz) * leg.way, hz = (dx * py - dy * px) * leg.way
    const ex = a[0] + dx * d, ey = a[1] + dy * d, ez = a[2] + dz * d
    frame(new9, (knee[0] - a[0]) / l1, (knee[1] - a[1]) / l1, (knee[2] - a[2]) / l1, hx, hy, hz)
    against(s.turn[leg.top], new9, leg.restUpper)
    set(s.place[leg.mid], knee[0], knee[1], knee[2])
    frame(new9, (ex - knee[0]) / l2, (ey - knee[1]) / l2, (ez - knee[2]) / l2, hx, hy, hz)
    against(s.turn[leg.mid], new9, leg.restLower)
    set(s.place[leg.low], ex, ey, ez)
    s.turn[leg.low].set(footTurn)
    if (leg.toe) {
      hang(s, leg.toe, leg.low)
      // The toes stay flat on the ground while the heel is up.
      const flat = mix(-p[bt] * 0.85, 0, clamp(limp, 0, 1))
      times(s.turn[leg.toe], footTurn, euler(local, flat, 0, 0))
    }
  }
  return s
}
const set = (o, x, y, z) => ((o[0] = x), (o[1] = y), (o[2] = z))
function tidy(m) {
  let l = hypot(m[0], m[3], m[6]) || 1
  m[0] /= l; m[3] /= l; m[6] /= l
  const k = m[0] * m[1] + m[3] * m[4] + m[6] * m[7]
  m[1] -= m[0] * k; m[4] -= m[3] * k; m[7] -= m[6] * k
  l = hypot(m[1], m[4], m[7]) || 1
  m[1] /= l; m[4] /= l; m[7] /= l
  m[2] = m[3] * m[7] - m[6] * m[4]
  m[5] = m[6] * m[1] - m[0] * m[7]
  m[8] = m[0] * m[4] - m[3] * m[1]
}
// Writes three cells for each joint: what moves a point of the body at rest to its place.
export function write(out, from, s) {
  for (let j = 0; j < s.rest.length; j++) {
    const q = s.turn[j], p = s.place[j], r = s.rest[j]
    for (let k = 0; k < 3; k++) {
      const a = q[k * 3], b = q[k * 3 + 1], c = q[k * 3 + 2]
      out[from++] = a
      out[from++] = b
      out[from++] = c
      out[from++] = p[k] - a * r[0] - b * r[1] - c * r[2]
    }
  }
}
void max, min, acos, PI
