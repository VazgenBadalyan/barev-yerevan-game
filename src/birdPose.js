// How a bird stands, walks and flies: the numbers of a posture become a place and a turn
// for each joint of twoWings, as animalPose.js does it for dogs and cats. A wing is there
// twice: closed along the body ("fold") and open ("wing", "wrist", "hand"). While it opens
// the closed one sinks into the body and the open one grows out of the same place, still
// folded. The legs find by themselves how to bend, so that a foot stays where it stands.
import { twoWings } from './animalRig.js'
import { write as writeJoints } from './animalPose.js'

const { sin, cos, sqrt, hypot, abs, atan2 } = Math
const J = twoWings.at, parents = twoWings.parents, n = twoWings.names.length
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const soft = (t) => ((t = t < 0 ? 0 : t > 1 ? 1 : t), t * t * (3 - 2 * t))

// Lengths are shares of the height of the body joint, turns are radians. Positive turns:
// nose down, to the left, top over to the right. x = left, y = up, z = forward.
const list = [
  // The trunk: where it is against standing, how it is turned, how much the feathers are fluffed.
  'x', 'y', 'z', 'pitch', 'yaw', 'roll', 'puff',
  // The neck, "reach" makes it longer (0.3 = a third) or shorter; the head; the lower beak.
  'neck', 'neckYaw', 'neckRoll', 'reach', 'head', 'headYaw', 'headRoll', 'beak',
  // The tail: raised, swung, and how many times wider than closed ("fan" 1 = twice).
  'tail', 'tailYaw', 'fan',
  // Legs drawn into the feathers of the belly.
  'hide',
  // Each wing: 0 closed to 1 open; raised; swept back; front edge down; bent at elbow and
  // wrist as on the way up; the hand bent upwards.
  ...['L', 'R'].flatMap((k) => ['open', 'flap', 'sweep', 'twist', 'flex', 'bend'].map((q) => q + k)),
  // Each foot: where it is against standing, its toes up or down, turned sideways, and how
  // far it goes with the body instead of the ground.
  ...['L', 'R'].flatMap((k) => ['x', 'y', 'z', 'tip', 'turn', 'limp'].map((q) => q + k)),
]
export const at = Object.fromEntries(list.map((name, i) => [name, i]))
export const numbers = list.length
// { pitch: 0.2, open: 1 }: a name without L or R means both sides.
export function posture(values = {}, out = new Float32Array(numbers)) {
  for (const [name, v] of Object.entries(values)) {
    if (name in at) out[at[name]] = v
    if (/^(open|flap|sweep|twist|flex|bend|tip|turn|limp)$/.test(name)) out[at[name + 'L']] = out[at[name + 'R']] = v
    else if (/^foot[YZ]$/.test(name)) out[at[name[4].toLowerCase() + 'L']] = out[at[name[4].toLowerCase() + 'R']] = v
    else if (name === 'footX') out[at.xR] = -(out[at.xL] = v)
    else if (!(name in at)) throw new Error('no such number: ' + name)
  }
  return out
}
export function blend(out, a, b, t) {
  for (let i = 0; i < numbers; i++) out[i] = a[i] + (b[i] - a[i]) * t
  return out
}

// ------------------------------------------------------------------ small algebra

const M = () => new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
function euler(out, x, y, z) {
  // About z (lean), then x (nose), then y (side).
  const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z)
  out[0] = c * e + d * b * f; out[1] = -c * f + d * b * e; out[2] = d * a
  out[3] = a * f; out[4] = a * e; out[5] = -b
  out[6] = -d * e + c * b * f; out[7] = d * f + c * b * e; out[8] = c * a
  return out
}
// About x (front edge down), then y (back), then z (up): the order of a shoulder.
function shoulder(out, x, y, z) {
  const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z)
  out[0] = e * c; out[1] = e * d * b - f * a; out[2] = e * d * a + f * b
  out[3] = f * c; out[4] = f * d * b + e * a; out[5] = f * d * a - e * b
  out[6] = -d; out[7] = c * b; out[8] = c * a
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
function stretch(m, x, y, z) {
  m[0] *= x; m[3] *= x; m[6] *= x
  m[1] *= y; m[4] *= y; m[7] *= y
  m[2] *= z; m[5] *= z; m[8] *= z
}
// A frame along a bone: its direction, the axis of its hinge and the third one.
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
const local = M(), carry = M(), foot = M(), bone = M(), trunk = M()

// ------------------------------------------------------------------ the body

export function skeleton(joints) {
  const rest = joints.map((p) => [...p])
  const span = (a, b) => hypot(rest[a][0] - rest[b][0], rest[a][1] - rest[b][1], rest[a][2] - rest[b][2])
  const along = (a, b) => rest[b].map((v, k) => (v - rest[a][k]) / (span(a, b) || 1e-6))
  const legs = ['L', 'R'].map((k) => {
    const top = J['thigh' + k], mid = J['shin' + k], low = J['foot' + k]
    const line = along(top, low), l = span(top, low)
    const share = rest[mid].reduce((s, v, i) => s + (v - rest[top][i]) * line[i], 0)
    const aside = rest[mid].map((v, i) => v - rest[top][i] - line[i] * share), size = hypot(...aside)
    // Where the heel points to: backwards.
    const pole = size > 1e-4 ? aside.map((v) => v / size) : [0, 0, -1]
    const hinge = [line[1] * pole[2] - line[2] * pole[1], line[2] * pole[0] - line[0] * pole[2], line[0] * pole[1] - line[1] * pole[0]]
    return {
      top, mid, low, pole, line, l,
      upper: span(top, mid), lower: span(mid, low),
      restUpper: frame(M(), ...along(top, mid), ...hinge), restLower: frame(M(), ...along(mid, low), ...hinge),
      from: at['x' + k], below: [mid, low], all: [top, mid, low],
    }
  })
  const wings = ['L', 'R'].map((k, i) => ({ side: i ? -1 : 1, fold: J['fold' + k], wing: J['wing' + k], wrist: J['wrist' + k], hand: J['hand' + k], from: at['open' + k] }))
  return { rest, legs, wings, high: rest[J.body][1], turn: Array.from({ length: n }, M), place: rest.map((p) => [...p]) }
}
// The place of a joint that hangs on another one.
function hang(s, joint, k = 1, q = s.turn[parents[joint]]) {
  const parent = parents[joint], a = s.rest[joint], b = s.rest[parent], p = s.place[parent], o = s.place[joint]
  const x = (a[0] - b[0]) * k, y = (a[1] - b[1]) * k, z = (a[2] - b[2]) * k
  o[0] = p[0] + q[0] * x + q[1] * y + q[2] * z
  o[1] = p[1] + q[3] * x + q[4] * y + q[5] * z
  o[2] = p[2] + q[6] * x + q[7] * y + q[8] * z
}
function follow(s, joint, x, y, z, k = 1) {
  hang(s, joint, k)
  times(s.turn[joint], s.turn[parents[joint]], euler(local, x, y, z))
}

// Moves the head by some metres up and forward and keeps it looking the same way: the neck
// bends and gets longer or shorter.
export function shiftHead(s, p, up, ahead) {
  const a = s.rest[J.neck], b = s.rest[J.head], y = b[1] - a[1], z = b[2] - a[2], l0 = hypot(y, z)
  const bent = p[at.pitch] + p[at.neck], l = l0 * (1 + p[at.reach]), now = atan2(z, y) + bent
  const v = cos(now) * l + up, w = sin(now) * l + ahead
  const change = atan2(w, v) - now
  p[at.neck] += change
  p[at.head] -= change
  p[at.reach] = clamp(hypot(v, w) / l0 - 1, -0.55, 0.7)
}

// Fills s.place and s.turn from the numbers.
export function bones(s, p) {
  const h = s.high, o = s.place[J.body], r = s.rest[J.body], body = s.turn[J.body]
  o[0] = r[0] + p[at.x] * h
  o[1] = r[1] + p[at.y] * h
  o[2] = r[2] + p[at.z] * h
  euler(body, p[at.pitch], p[at.yaw], p[at.roll])
  trunk.set(body)
  follow(s, J.neck, p[at.neck], p[at.neckYaw], p[at.neckRoll])
  follow(s, J.head, p[at.head], p[at.headYaw], p[at.headRoll], 1 + p[at.reach])
  follow(s, J.beak, p[at.beak], 0, 0)
  follow(s, J.tail, p[at.tail], p[at.tailYaw], 0)
  stretch(s.turn[J.tail], 1 + p[at.fan], 1, 1)
  const puff = p[at.puff]
  for (const w of s.wings) {
    const i = w.from, open = p[i], side = w.side
    // Closed: it sinks into the body as the other one appears.
    const shut = 1 - soft(open / 0.45)
    hang(s, w.fold)
    const f = s.turn[w.fold]
    f.set(body)
    if (shut < 0.999) stretch(f, shut, 0.35 + 0.65 * shut, 0.35 + 0.65 * shut)
    if (shut < 0.001) f.fill(0)
    else if (puff) s.place[w.fold][0] += side * puff * 0.12 * h
    hang(s, w.wing)
    const q = s.turn[w.wing], e = s.turn[w.wrist], g = s.turn[w.hand]
    if (open < 0.04) {
      q.fill(0); e.fill(0); g.fill(0)
      for (let k = 0; k < 3; k++) s.place[w.wrist][k] = s.place[w.hand][k] = s.place[w.wing][k]
      continue
    }
    const size = 0.45 + 0.55 * soft((open - 0.04) / 0.5), flex = p[i + 4] + (1 - soft(open)) * 0.9, bend = p[i + 5]
    times(q, body, shoulder(local, p[i + 3], side * (p[i + 2] + flex * 0.62), side * p[i + 1]))
    if (size < 0.999) stretch(q, size, size, size)
    hang(s, w.wrist)
    times(e, q, shoulder(local, 0, -side * flex * 0.95, side * bend * 0.35))
    hang(s, w.hand)
    times(g, e, shoulder(local, p[i + 3] * 0.6, side * flex * 1.75, side * bend * 0.75))
  }
  if (puff) stretch(body, 1 + puff, 1 + puff * 0.55, 1 + puff * 0.1)
  const hide = p[at.hide], small = 1 - hide
  for (const leg of s.legs) {
    const i = leg.from, limp = p[i + 5], a = s.place[leg.top], low = s.rest[leg.low]
    const b = s.rest[leg.top], q = trunk
    const x = b[0] - r[0], y = b[1] - r[1], z = b[2] - r[2]
    a[0] = o[0] + q[0] * x + q[1] * y + q[2] * z
    a[1] = o[1] + q[3] * x + q[4] * y + q[5] * z
    a[2] = o[2] + q[6] * x + q[7] * y + q[8] * z
    let gx = low[0] + p[i] * h, gy = low[1] + p[i + 1] * h, gz = low[2] + p[i + 2] * h
    euler(foot, p[i + 3], p[i + 4], 0)
    // The thigh inside the feathers swings along and makes the step longer.
    if (limp < 1) {
      const go = clamp(p[i + 2] * h * 0.4, -h * 0.16, h * 0.16) * (1 - limp)
      a[0] += q[2] * go
      a[1] += q[5] * go
      a[2] += q[8] * go
    }
    if (limp > 0) {
      const u = gx - r[0], v = gy - r[1], w = gz - r[2]
      gx += (o[0] + q[0] * u + q[1] * v + q[2] * w - gx) * limp
      gy += (o[1] + q[3] * u + q[4] * v + q[5] * w - gy) * limp
      gz += (o[2] + q[6] * u + q[7] * v + q[8] * w - gz) * limp
      times(carry, q, foot)
      for (let k = 0; k < 9; k++) foot[k] += (carry[k] - foot[k]) * limp
      tidy(foot)
    }
    const l1 = leg.upper, l2 = leg.lower
    let dx = gx - a[0], dy = gy - a[1], dz = gz - a[2], d = hypot(dx, dy, dz) || 1e-6
    dx /= d; dy /= d; dz /= d
    d = clamp(d, abs(l1 - l2) + h * 0.01, (l1 + l2) * 0.9995)
    const [ux, uy, uz] = leg.pole
    let px = q[0] * ux + q[1] * uy + q[2] * uz, py = q[3] * ux + q[4] * uy + q[5] * uz, pz = q[6] * ux + q[7] * uy + q[8] * uz
    const k = px * dx + py * dy + pz * dz
    px -= dx * k; py -= dy * k; pz -= dz * k
    const pl = hypot(px, py, pz) || 1e-6
    px /= pl; py /= pl; pz /= pl
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), e = sqrt(1 - c * c)
    const kx = dx * c + px * e, ky = dy * c + py * e, kz = dz * c + pz * e
    const hx = dy * pz - dz * py, hy = dz * px - dx * pz, hz = dx * py - dy * px
    against(s.turn[leg.top], frame(bone, kx, ky, kz, hx, hy, hz), leg.restUpper)
    const m = s.place[leg.mid], t = s.place[leg.low]
    m[0] = a[0] + kx * l1; m[1] = a[1] + ky * l1; m[2] = a[2] + kz * l1
    t[0] = a[0] + dx * d; t[1] = a[1] + dy * d; t[2] = a[2] + dz * d
    against(s.turn[leg.mid], frame(bone, (t[0] - m[0]) / l2, (t[1] - m[1]) / l2, (t[2] - m[2]) / l2, hx, hy, hz), leg.restLower)
    s.turn[leg.low].set(foot)
    if (hide > 0) {
      // Everything below the belly shrinks towards the hip.
      for (const j of leg.below) for (let v = 0; v < 3; v++) s.place[j][v] = a[v] + (s.place[j][v] - a[v]) * small
      for (const j of leg.all) stretch(s.turn[j], small, small, small)
    }
  }
  return s
}
// Three cells for each joint, what moves a point of the body at rest to its place.
export const write = writeJoints
