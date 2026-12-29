// How a thing falls, tumbles and comes to rest. One small solver for everything that a car
// knocks over: a stiff body with a few points at its outside that can touch the ground.
// Plain numbers in flat fields and nothing new in memory while it moves. No picture here, so
// tests can throw bins.
const { abs, cos, exp, hypot, max, min, sin, sqrt } = Math
const G = 9.81
export const tick = 1 / 120

// points: x, y, z of the outside, from the foot of the thing. middle: height of its centre of
// mass. The body starts standing at (x, y, z) with the turn [x, y, z, w] of the picture.
// spine: more points along the middle of a trunk, for cars only, and how thick it is there.
export function body({ mass, points, spine = [], thick = [], middle = 0, x, y, z, turn }) {
  const b = {
    mass, middle, points: new Float64Array(points.length + spine.length), n: points.length / 3, all: (points.length + spine.length) / 3, thick,
    x, y, z, qx: turn[0], qy: turn[1], qz: turn[2], qw: turn[3],
    vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0,
    // One divided by how hard it is to turn around each of its own axes.
    ix: 0, iy: 0, iz: 0,
    // The ground below it, as a plane.
    floor: y, slopeX: 0, slopeZ: 0, atX: x, atZ: z, known: false,
    reach: 0, quiet: 0, age: 0, hinge: null, touches: 0, leans: 0,
  }
  let w = 0.02, h = 0.02, d = 0.02
  for (let i = 0; i < points.length; i += 3) {
    b.points[i] = points[i]
    b.points[i + 1] = points[i + 1] - middle
    b.points[i + 2] = points[i + 2]
    w = max(w, abs(points[i]))
    h = max(h, abs(points[i + 1] - middle))
    d = max(d, abs(points[i + 2]))
    b.reach = max(b.reach, hypot(points[i], points[i + 1] - middle, points[i + 2]))
  }
  for (let i = 0; i < spine.length; i++) b.points[points.length + i] = spine[i] - (i % 3 === 1 ? middle : 0)
  // Like a box, only lighter at its ends than one: nothing here is made of solid wood.
  b.ix = 3 / (mass * (h * h + d * d))
  // A bare pole would spin around itself like a pencil. Real ones have a foot and a head.
  b.iy = 3 / (mass * max(min(0.3, h * 0.12), w * w + d * d))
  b.iz = 3 / (mass * (w * w + h * h))
  move(b, 0, middle, 0)
  return b
}
// The middle of the body goes this far, in its own directions.
function move(b, x, y, z) {
  rotate(b, x, y, z)
  b.x += out[0]
  b.y += out[1]
  b.z += out[2]
}
const out = [0, 0, 0]
function rotate(b, x, y, z) {
  const { qx, qy, qz, qw } = b,
    tx = 2 * (qy * z - qz * y),
    ty = 2 * (qz * x - qx * z),
    tz = 2 * (qx * y - qy * x)
  out[0] = x + qw * tx + qy * tz - qz * ty
  out[1] = y + qw * ty + qz * tx - qx * tz
  out[2] = z + qw * tz + qx * ty - qy * tx
}
// What a turning push (x, y, z) does to the spin: into out.
function yields(b, x, y, z) {
  const { qx, qy, qz, qw } = b
  b.qx = -qx
  b.qy = -qy
  b.qz = -qz
  rotate(b, x, y, z)
  b.qx = qx
  b.qy = qy
  b.qz = qz
  rotate(b, out[0] * b.ix, out[1] * b.iy, out[2] * b.iz)
}
// A push (jx, jy, jz) at the place (rx, ry, rz) from the middle.
export function kick(b, jx, jy, jz, rx = 0, ry = 0, rz = 0) {
  b.vx += jx / b.mass
  b.vy += jy / b.mass
  b.vz += jz / b.mass
  yields(b, ry * jz - rz * jy, rz * jx - rx * jz, rx * jy - ry * jx)
  b.wx += out[0]
  b.wy += out[1]
  b.wz += out[2]
  b.quiet = 0
}
// How much that place gives way to a push of one in the direction (nx, ny, nz).
export function gives(b, nx, ny, nz, rx, ry, rz) {
  yields(b, ry * nz - rz * ny, rz * nx - rx * nz, rx * ny - ry * nx)
  const [x, y, z] = out
  return 1 / b.mass + (y * rz - z * ry) * nx + (z * rx - x * rz) * ny + (x * ry - y * rx) * nz
}
// Point i of the outside, from the middle of the body, into at.
export function point(b, i, at) {
  rotate(b, b.points[3 * i], b.points[3 * i + 1], b.points[3 * i + 2])
  at[0] = out[0]
  at[1] = out[1]
  at[2] = out[2]
}
export const floorAt = (b, x, z) => b.floor + (x - b.atX) * b.slopeX + (z - b.atZ) * b.slopeZ
// Asks for the ground below only when it has moved on. ground(x, z, y) gives a height.
export function feel(b, ground) {
  if (b.known && abs(b.x - b.atX) < 0.4 && abs(b.z - b.atZ) < 0.4) return
  const far = max(0.5, b.reach * 0.6),
    // A thing in the air is above the ground that it came from.
    y = b.known ? min(b.y, b.floor + 0.6) : b.floor
  const h = ground(b.x, b.z, y),
    steep = (v) => max(-0.5, min(0.5, v))
  b.slopeX = steep((ground(b.x + far, b.z, y) - ground(b.x - far, b.z, y)) / (2 * far))
  b.slopeZ = steep((ground(b.x, b.z + far, y) - ground(b.x, b.z - far, y)) / (2 * far))
  b.floor = h
  b.atX = b.x
  b.atZ = b.z
  b.known = true
}

const at = [0, 0, 0]
const rub = 0.55
function turn(b, h) {
  const { wx, wy, wz, qx, qy, qz, qw } = b,
    k = h / 2
  b.qx = qx + k * (wx * qw + wy * qz - wz * qy)
  b.qy = qy + k * (wy * qw + wz * qx - wx * qz)
  b.qz = qz + k * (wz * qw + wx * qy - wy * qx)
  b.qw = qw - k * (wx * qx + wy * qy + wz * qz)
  const l = 1 / hypot(b.qx, b.qy, b.qz, b.qw)
  b.qx *= l
  b.qy *= l
  b.qz *= l
  b.qw *= l
}
function free(b, h) {
  // The air takes a little from everything, and more from what is light.
  const air = exp(-h * (0.12 + 11 / b.mass))
  b.vx *= air
  b.vz *= air
  b.vy = b.vy * air - G * h
  b.x += b.vx * h
  b.y += b.vy * h
  b.z += b.vz * h
  turn(b, h)
  let deepest = 0
  b.touches = 0
  for (let i = 0; i < b.n; i++) {
    point(b, i, at)
    const [rx, ry, rz] = at,
      deep = floorAt(b, b.x + rx, b.z + rz) - b.y - ry
    if (deep <= 0) continue
    b.touches++
    deepest = max(deepest, deep)
    const down = b.vy + b.wz * rx - b.wx * rz
    if (down >= 0) continue
    const push = (-down * (down < -1.2 ? 1.22 : 1)) / gives(b, 0, 1, 0, rx, ry, rz)
    kickQuietly(b, 0, push, 0, rx, ry, rz)
    // It scrapes over the ground, and one that lies does not glide away.
    const u = b.vx + b.wy * rz - b.wz * ry,
      v = b.vz + b.wx * ry - b.wy * rx,
      s = hypot(u, v)
    if (s < 1e-6) continue
    const hold = min(rub * push, s / gives(b, u / s, 0, v / s, rx, ry, rz))
    kickQuietly(b, (-u / s) * hold, 0, (-v / s) * hold, rx, ry, rz)
  }
  if (!b.touches) return
  b.y += max(0, deepest - 0.006) * 0.35
  // Rolling costs more than the points tell, or a bin would never stop.
  const k = exp(-h * (1.6 + b.age * 0.8))
  b.wx *= k
  b.wy *= k
  b.wz *= k
}
function kickQuietly(b, jx, jy, jz, rx, ry, rz) {
  const { quiet } = b
  kick(b, jx, jy, jz, rx, ry, rz)
  b.quiet = quiet
}

// Something that breaks at its foot and falls to one side. (x, z) is where to, one metre long.
// rate: how fast it tips at first, slide: how fast the car takes the foot along.
export function tip(b, x, z, { rate, slide = 0, most = Infinity }) {
  rotate(b, 0, -b.middle, 0)
  b.hinge = { x, z, rate, slide, most, a: 0, fx: b.x + out[0], fy: b.y + out[1], fz: b.z + out[2], q: [b.qx, b.qy, b.qz, b.qw] }
}
function hinged(b, h) {
  const j = b.hinge
  j.rate += ((1.5 * G) / (2 * b.middle)) * sin(j.a) * h
  j.a = min(j.most, j.a + j.rate * h)
  const go = j.slide * h
  j.slide *= exp(-h * 3.2)
  j.fx += j.x * go
  j.fz += j.z * go
  const s = sin(j.a / 2),
    c = cos(j.a / 2),
    [x, y, z, w] = j.q
  // The turn around the axis (z, 0, -x) comes after the one it stands with.
  const ax = j.z * s,
    az = -j.x * s
  b.qx = c * x + ax * w - az * y
  b.qy = c * y + az * x - ax * z
  b.qz = c * z + az * w + ax * y
  b.qw = c * w - ax * x - az * z
  rotate(b, 0, b.middle, 0)
  b.x = j.fx + out[0]
  b.y = j.fy + out[1]
  b.z = j.fz + out[2]
  // Against a wall it stays leaning.
  if (j.a >= j.most) {
    b.quiet = 9
    b.hinge = null
    return
  }
  // From the first touch of the ground on it is a body like any other.
  let lands = false
  for (let i = 0; i < b.n && !lands; i++) {
    if (b.points[3 * i + 1] + b.middle < 0.6) continue
    point(b, i, at)
    lands = b.y + at[1] < floorAt(b, b.x + at[0], b.z + at[2])
  }
  if (lands) letGo(b)
}
// The foot of a falling thing is pushed along.
export function shift(b, x, z) {
  const j = b.hinge
  b.x += x
  b.z += z
  if (j) (j.fx += x), (j.fz += z)
}
// From here on it is a body like any other, as fast as it was falling.
export function letGo(b) {
  const j = b.hinge
  rotate(b, 0, b.middle, 0)
  b.wx = j.z * j.rate
  b.wy = 0
  b.wz = -j.x * j.rate
  b.vx = b.wz * -out[1] + j.x * j.slide
  b.vy = b.wz * out[0] - b.wx * out[2]
  b.vz = b.wx * out[1] + j.z * j.slide
  b.hinge = null
}
// One step of a 120th of a second. True once it lies still.
export function step(b, h = tick) {
  b.age += h
  if (b.hinge) {
    hinged(b, h)
    return b.quiet > 0.3
  }
  free(b, h)
  // leans: for this long a car that stands there still counts as ground, see breaking.js.
  b.leans = max(0, b.leans - h)
  const slow = (b.touches || b.leans) && b.vx * b.vx + b.vy * b.vy + b.vz * b.vz < 0.05 && b.wx * b.wx + b.wy * b.wy + b.wz * b.wz < 0.09
  b.quiet = slow ? b.quiet + h : 0
  return b.quiet > 0.3 || b.age > 12
}
// To its rest at once, for things that nobody sees fall.
export function finish(b, ground) {
  for (let i = 0; i < 1500 && !step(b); i++) if (i % 4 === 0) feel(b, ground)
}
export const speedOf = (b) => sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz)
