// Lamps, signs, bins and trees that a car knocks over. breakables.js says what can fall,
// tumble.js how it moves. The city brings its things tile by tile and takes them back.
//
// What has fallen is remembered on the thing itself, as q.down. Whoever draws it or stops at
// it looks there, so a fallen lamp stays fallen when the pavements are drawn anew. Nothing
// is kept for later: far away and out of sight a thing simply stands again.
import { breakables, corners, heightOf, sets, worth } from './breakables.js'
import { body, feel, finish, floorAt, gives, kick, letGo, point, shift, speedOf, step, tick, tip } from './tumble.js'

const { abs, asin, cos, exp, floor, hypot, max, min, random, sign, sin, sqrt } = Math
// The city around it: the ground, the way out of a wall like streets.contact(), whether
// cars drive there, how many things move at once, whether winter lights hang in a tree, and
// who wants to know that one fell or that a tall one has come down.
export const world = { ground: () => 0, wall: () => null, lane: () => false, most: 24, hung: () => false, fell: () => {}, landed: () => {}, shook: () => {}, lights: () => {} }

const clamp = (v, most) => max(-most, min(most, v))
const size = 8,
  margin = 1.1,
  cell = (x, z) => floor(x / size) * 65536 + floor(z / size)
const cells = new Map(),
  tiles = new Map()
// Those that move, those that lie, and those whose picture must be set again.
export const moving = [],
  lying = [],
  touched = new Set()
// mark goes up when a row of posts comes apart or a thing goes away: then all are drawn
// anew. signals goes up when a traffic light falls or stands again, trees when a tree does.
export const drawn = { mark: 0, signals: 0, trees: 0 }

function around({ q, w, d }, use) {
  const far = hypot(w, d) + margin
  for (let i = floor((q.x - far) / size); i <= floor((q.x + far) / size); i++) for (let j = floor((q.z - far) / size); j <= floor((q.z + far) / size); j++) use(i * 65536 + j)
}
const entry = (q, rule, row) => {
  const [w, d] = rule.foot
  q.down = q.bent = q.split = undefined
  return { q, rule, row, w, d, c: cos(q.angle ?? 0), s: sin(q.angle ?? 0) }
}
// A thing is { kind, x, y, z, angle, roll }. rule: when it is not in the table, like a tree.
// Whatever nothing is known about stays where it is.
export function bring(key, list) {
  take(key)
  const mine = []
  for (const q of list) {
    const rule = q.rule ?? breakables[q.kind]
    if (rule) mine.push(entry(q, rule))
    else if (sets[q.kind]) {
      q.split = undefined
      const c = cos(q.angle),
        s = sin(q.angle)
      const parts = sets[q.kind].map(([kind, u, v, turn]) => ({ kind, x: q.x + u * c + v * s, y: q.y, z: q.z - u * s + v * c, angle: q.angle + turn, tint: q.tint }))
      for (const p of parts) mine.push(entry(p, breakables[p.kind], { q, parts }))
    }
  }
  tiles.set(key, mine)
  for (const e of mine)
    around(e, (k) => {
      if (cells.has(k)) cells.get(k).push(e)
      else cells.set(k, [e])
    })
}
export function take(key) {
  const gone = new Set(tiles.get(key)),
    left = new Set()
  if (!tiles.delete(key)) return
  for (const e of gone) {
    around(e, (k) => left.add(k))
    if (e.q.down) forget(e)
    swaying.delete(e)
    e.q.bent = undefined
    if (e.row) e.row.q.split = undefined
    // Its wall stays on the map and knows it. Its drawing is gone, and through that it would
    // keep the whole block that was taken away.
    if (e.q.parts) e.q.parts = []
  }
  for (const k of left) {
    const rest = cells.get(k)?.filter((e) => !gone.has(e))
    if (rest?.length) cells.set(k, rest)
    else cells.delete(k)
  }
}
export const all = () => [...tiles.values()].flat()

// A drawn bench can survive its old collision grid. Attach the replacement
// walls to the same object, including its fallen state. No old grid survives.
export function reclaim(net, cars) {
  for (const list of tiles.values()) for (const { q } of list) {
    if (q.claimWidth === undefined && q.carClaimWidth === undefined) continue
    if (!net.resident(q.x, q.z)) continue
    if (q.claimWidth !== undefined) net.claim(q, q.claimWidth, q.claimDepth)
    if (q.carClaimWidth !== undefined) cars.claim(q, q.carClaimWidth, q.carClaimDepth)
  }
}
// The tree that stands or stood there.
export const treeAt = (x, z) => cells.get(cell(x, z))?.find(({ q, rule }) => rule.what === 'tree' && hypot(q.x - x, q.z - z) < 0.6)?.q

// The nearest standing thing of this kind within r metres (up to one and a half), and what
// takes it away for a while: it comes back like everything that fell.
export function closest(kind, x, z, r, y) {
  let best = null
  for (const e of cells.get(cell(x, z)) ?? []) {
    const far = hypot(e.q.x - x, e.q.z - z)
    if (e.q.kind !== kind || e.q.down || far >= r || abs(e.q.y - y) > 1) continue
    best = e
    r = far
  }
  return best
}
export function borrow(e) {
  e.q.down = { body: lies(e), time: 9, still: 0, lane: false, gone: true }
  lying.push(e)
  drawn.mark++
  touched.add(e.q)
}

// Somebody rides a scooter from (x0, z0) to (x, z), looking to (hx, hz) at this speed: what is
// in the way there? On foot one steps over such things, on two small wheels nobody does.
// A light one that stands falls over, the others hold. true: there is no way on.
const light = 22
// How deep a wheel at (x, z) is in it. Inside, further in is deeper, so one can always get out.
function inside(e, x, y, z) {
  const { q, rule } = e,
    b = q.down?.body
  let u = x - q.x,
    v = z - q.z,
    w = e.w,
    d = e.d
  if (b) {
    // The way back into the thing as it lies there: the turn the other way round.
    const [X, Y, Z] = [x - b.x, y + 0.15 - b.y, z - b.z],
      { qx, qy, qz, qw } = b,
      a = 2 * (qz * Y - qy * Z),
      c = 2 * (qx * Z - qz * X),
      g = 2 * (qy * X - qx * Y)
    u = X + qw * a + qz * c - qy * g
    v = Z + qw * g + qy * a - qx * c
    const h = Y + qw * c + qx * g - qz * a + b.middle
    if (h < -wheel || h > rule.size[1] + wheel) return 0
    w = rule.size[0]
    d = rule.size[2]
  } else {
    if (y > q.y + rule.size[1] || y < q.y - 1) return 0
    ;[u, v] = [u * e.c - v * e.s, u * e.s + v * e.c]
  }
  const gap = hypot(max(0, abs(u) - w), max(0, abs(v) - d))
  return gap >= wheel ? 0 : gap ? wheel - gap : wheel + 9 - min(9, hypot(u, v))
}
const wheel = 0.2
export function blocks(x0, z0, x, z, y, hx, hz, speed) {
  let stop = false
  const way = sign(speed) || 1
  const meet = (e) => {
    for (const s of [0.46 * way, 0]) {
      const deep = inside(e, x + hx * s, y, z + hz * s)
      if (!deep || deep <= inside(e, x0 + hx * s, y, z0 + hz * s)) continue
      if (!e.q.down && e.rule.mass <= light && !e.rule.tall && abs(speed) > 2) {
        const X = x + hx * s,
          Z = z + hz * s
        fall(e, hx * way, hz * way, abs(speed) * 0.6, X, Z, { x: 0, z: 0, much: 0 })
        world.fell(e, abs(speed), X, Z)
      }
      return (stop = true)
    }
  }
  for (const e of cells.get(cell(x, z)) ?? []) if (e.rule.soft && !e.q.down) meet(e)
  for (const list of [lying, moving])
    for (const e of list) if (!e.q.down.gone && abs(e.q.down.body.x - x) < 7 && abs(e.q.down.body.z - z) < 7) meet(e)
  return stop
}
// The same for somebody on foot: he walks around what stands there, and over what lies.
export function standsInWay(x0, z0, x, z, y) {
  for (const e of cells.get(cell(x, z)) ?? []) {
    if (!e.rule.soft || e.q.down) continue
    const deep = inside(e, x, y, z)
    if (deep && deep > inside(e, x0, y, z0)) return true
  }
  return false
}

const without = (list, e) => {
  const i = list.indexOf(e)
  if (i >= 0) list.splice(i, 1)
}
function forget(e) {
  const { q } = e
  without(moving, e)
  without(lying, e)
  swaying.delete(e)
  home(q)
  bulbs(q, true)
  q.down = undefined
  toldLights(e)
}
function toldLights({ q, rule }) {
  if (rule.what === 'lamp') world.lights()
  if (rule.what === 'signal') drawn.signals++
  // Or a bush that grows in it.
  if (rule.what === 'tree' || q.bush) drawn.trees++
}
// It stands again as if nothing had happened.
function restore(e) {
  forget(e)
  touched.add(e.q)
  if (e.row && !e.row.parts.some((p) => p.down)) {
    e.row.q.split = undefined
    drawn.mark++
  }
}

// ---------------------------------------------------------------- the hit

// How the thing is turned while it stands: around the vertical, and a scooter leans a little.
function upright(q) {
  const a = (q.angle ?? 0) / 2,
    b = (q.roll ?? 0) / 2
  return [sin(a) * sin(b), sin(a) * cos(b), cos(a) * sin(b), cos(a) * cos(b)]
}
const lost = { x: 0, z: 0, w: 0, hard: 0 }
// A circle of a car, s metres before its middle, wants to be at (X, Z) with its floor at y.
// Whatever cannot withstand it falls now, before anybody asks what is solid there. Returns
// what this costs the car: its change of speed and of turning, or nothing.
export function hit(X, Z, r, y, s, nose, velocity, mass, twist = 2) {
  const list = cells.get(cell(X, Z))
  if (!list) return null
  let any = false
  // A little more than the solid parts, so that nothing stops a car that should break it.
  const reach = r + 0.06
  for (const e of list) {
    const { q, rule } = e
    // Down a steep bank a car meets a trunk or a pole well above its foot. It stops cars up
    // there as well, see postAt() in posts.js, so it has to be able to break there.
    if (q.down || y > q.y + max(1.3, min(3.1, rule.size[1])) || y < q.y - 1.6) continue
    const dx = X - q.x,
      dz = Z - q.z
    if (abs(dx) > 3 || abs(dz) > 3) continue
    const u = dx * e.c - dz * e.s,
      v = dx * e.s + dz * e.c,
      a = max(-e.w, min(e.w, u)),
      b = max(-e.d, min(e.d, v)),
      // From the circle to what it touches.
      ox = (a - u) * e.c + (b - v) * e.s,
      oz = (b - v) * e.c - (a - u) * e.s,
      gap = hypot(ox, oz)
    if (gap >= reach) continue
    // The front of a car is flat: what is before it is hit with the whole speed.
    const ahead = velocity.x * nose.x + velocity.z * nose.z,
      beside = oz * nose.x - ox * nose.z
    let nx, nz
    if (s && ahead * s > 0 && (ox * nose.x + oz * nose.z) * s > 0 && abs(beside) < 0.78) {
      nx = nose.x * sign(s)
      nz = nose.z * sign(s)
    } else if (gap > 1e-6) {
      nx = ox / gap
      nz = oz / gap
    } else {
      const l = hypot(velocity.x, velocity.z) || 1
      nx = velocity.x / l
      nz = velocity.z / l
    }
    const closing = velocity.x * nx + velocity.z * nz
    if (closing < 0.5) continue
    const energy = worth(rule),
      held = q.cabled || (rule.what === 'tree' && world.hung(q))
    if (held || (!rule.soft && mass * closing * closing < 2 * energy)) {
      if ((rule.tall || rule.rocks) && closing > 1.8) shaken(e, nx, nz, closing, held)
      continue
    }
    // Part of the energy breaks it, and the rest pushes both on.
    const spent = min(2 * energy, rule.soft ? 0.3 * mass * closing * closing : Infinity),
      weight = rule.mass / (rule.tall ? 4 : 1),
      after = (sqrt(closing * closing - spent / mass) * mass) / (mass + weight),
      hard = closing - after
    lost.x = -nx * hard + (any ? lost.x : 0)
    lost.z = -nz * hard + (any ? lost.z : 0)
    const rx = nose.x * s + ox,
      rz = nose.z * s + oz
    lost.w = (rz * nx - rx * nz) * (hard / twist) + (any ? lost.w : 0)
    // Where the hardest of them touched the car, for its dent.
    if (!any || hard > lost.hard) (lost.px = X + ox), (lost.pz = Z + oz)
    lost.hard = max(hard, any ? lost.hard : 0)
    any = true
    fall(e, nx, nz, after, X + ox, Z + oz, { x: -nose.z * sign(-beside), z: nose.x * sign(-beside), much: min(1, abs(beside) / 0.93) })
    world.fell(e, closing, X + ox, Z + oz)
  }
  return any ? lost : null
}
const outlines = new Map()
export function lies(e, at = e.q) {
  const { q, rule } = e
  if (!outlines.has(rule)) outlines.set(rule, corners(rule))
  const b = body({ mass: rule.mass, points: outlines.get(rule), spine: rule.spine?.at, thick: rule.spine?.thick, middle: heightOf(rule) * rule.middle, x: at.x, y: at.y, z: at.z, turn: upright(q) })
  b.floor = at.y
  feel(b, world.ground)
  return b
}
function fall(e, nx, nz, speed, x, z, side) {
  const { q, rule } = e,
    b = lies(e)
  if (e.row && !e.row.q.split) {
    e.row.q.split = e.row.parts
    drawn.mark++
  }
  q.down = { body: b, time: 0, still: 0, lane: false, gone: false }
  q.bent = undefined
  swaying.delete(e)
  // Struck beside the middle it goes to that side.
  nx += side.x * side.much * 0.28
  nz += side.z * side.much * 0.28
  const l = hypot(nx, nz)
  nx /= l
  nz /= l
  const high = heightOf(rule)
  if (rule.rooted) {
    // A tree breaks above its roots and falls over, however fast the car is.
    const way = clearWay(q, nx, nz, high)
    tip(b, way.x, way.z, { rate: 0.4 + min(0.9, speed * 0.05), slide: min(1.6, speed * 0.1), most: way.most })
  } else if (rule.tall && speed < (high > 5 ? 11 : 8)) {
    // Slowly: it breaks at the foot, bends forward and the car takes the foot along.
    const way = clearWay(q, nx, nz, high)
    tip(b, way.x, way.z, { rate: 0.42 + speed * 0.1, slide: speed * 0.42, most: way.most })
  } else {
    // Fast: it is torn off. The car pushes it low, so the foot shoots ahead and the top
    // stays behind. Small things fly.
    const at = min(0.5, high * 0.5),
      rx = x - b.x,
      ry = q.y + at - b.y,
      rz = z - b.z,
      lift = rule.tall ? 0.04 : min(0.32, 2.4 / speed),
      // A bit faster than the car, but at 200 km/h it does not fly over the houses.
      away = 1 / (1 / (speed * 1.2) + 1 / 70),
      push = away / gives(b, nx, 0, nz, rx, ry, rz)
    kick(b, nx * push, lift * push, nz * push, rx, ry, rz)
    b.wy = clamp(b.wy, 6)
    b.wy += (random() - 0.5) * min(4, speed * 0.25)
  }
  keepHome(q)
  bulbs(q, false)
  moving.push(e)
  touched.add(q)
  toldLights(e)
  // Not more at once than a phone can take. The oldest is on the ground in this moment.
  while (moving.length > world.most) {
    const first = moving[0]
    finish(first.q.down.body, world.ground)
    settle(first)
  }
}
// Where there is room for a falling pole: ahead, or a bit to the side. Against a wall it leans.
function clearWay(q, x, z, high) {
  let best = { x, z, most: Infinity },
    far = 0
  for (const turn of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
    const a = x * cos(turn) - z * sin(turn),
      b = x * sin(turn) + z * cos(turn)
    let k = 1.2
    while (k < high && !world.wall(q.x + a * k, q.z + b * k, 0.25, q.y + 0.5)) k += 0.6
    if (k >= high) return { x: a, z: b, most: Infinity }
    if (k > far) [far, best] = [k, { x: a, z: b, most: asin(min(1, k / high)) }]
  }
  return best
}

// Too slow to break it: the pole swings, and one without cables stays a little crooked. A
// tree that no car can fell trembles for a moment and then stands as before.
const swaying = new Set()
function shaken(e, nx, nz, speed, held) {
  const { q } = e
  if (q.bent?.time < 0.25) return
  // Its picture, or that of the bush in it, is made anew once to move along.
  if ((e.rule.what === 'tree' || q.bush) && !q.bent) drawn.trees++
  const was = q.bent ?? { x: 0, z: 0 },
    firm = e.rule.from === Infinity,
    more = held || firm ? 0 : min(0.022, speed * 0.0022),
    x = was.x + nx * more,
    z = was.z + nz * more,
    k = min(1, 0.075 / (hypot(x, z) || 1))
  q.bent = { x: x * k, z: z * k, time: 0, far: firm ? min(0.028, speed * 0.0016) : min(0.045, speed * 0.004), nx, nz }
  swaying.add(e)
  keepHome(q)
  world.shook(e, speed)
}

// ---------------------------------------------------------------- where it is now

const quat = [0, 0, 0, 1]
// The place and turn of a thing that fell or leans, as the 16 numbers of a matrix.
export function poseOf(q, m) {
  let x = q.x,
    y = q.y,
    z = q.z
  if (q.down) {
    const b = q.down.body
    quat[0] = b.qx
    quat[1] = b.qy
    quat[2] = b.qz
    quat[3] = b.qw
    // The foot of it, and the picture is drawn from there.
    x = b.x - 2 * (b.qx * b.qy - b.qw * b.qz) * b.middle
    y = b.y - (1 - 2 * (b.qx * b.qx + b.qz * b.qz)) * b.middle
    z = b.z - 2 * (b.qy * b.qz + b.qw * b.qx) * b.middle
  } else {
    const [a, b, c, d] = upright(q),
      { x: u, z: v, time, far, nx, nz } = q.bent,
      swing = time < 1.6 ? far * exp(-time * 3.2) * sin(time * 13) : 0,
      // Half the angle around the axis (z, 0, -x), small enough to be its own sine.
      ax = (v + nz * swing) / 2,
      az = -(u + nx * swing) / 2,
      w = sqrt(1 - ax * ax - az * az)
    quat[0] = w * a + ax * d - az * b
    quat[1] = w * b + az * a - ax * c
    quat[2] = w * c + az * d + ax * b
    quat[3] = w * d - ax * a - az * c
  }
  const [a, b, c, d] = quat
  m[0] = 1 - 2 * (b * b + c * c)
  m[1] = 2 * (a * b + d * c)
  m[2] = 2 * (a * c - d * b)
  m[4] = 2 * (a * b - d * c)
  m[5] = 1 - 2 * (a * a + c * c)
  m[6] = 2 * (b * c + d * a)
  m[8] = 2 * (a * c + d * b)
  m[9] = 2 * (b * c - d * a)
  m[10] = 1 - 2 * (a * a + b * b)
  m[3] = m[7] = m[11] = 0
  m[12] = x
  m[13] = y
  m[14] = z
  m[15] = 1
  return m
}

// Whatever is not drawn thing by thing is a part of something larger. q.parts is a list of
// { batch, from, count }, boxes in a batch, or { skin, from, count }, corners of a mesh. They
// move together, each from where it was at home. flat: a shadow painted on the ground, which
// goes when the thing does. q.frame: the matrix of what holds them, or nothing.
const lists = (p) => (p.batch ? [[p.batch.instanceMatrix, 16]] : [[p.skin.attributes.position, 3], [p.skin.attributes.normal, p.skin.attributes.normal.itemSize]])
function keepHome(q) {
  for (const p of q.parts ?? []) {
    p.home ??= lists(p).map(([list, size]) => list.array.slice(p.from * size, (p.from + p.count) * size))
  }
  widen(q, 12)
}
// It may come to lie outside of what it belongs to, far away when a car pushes it along, and
// must still be drawn there. The sphere can be a new one when something was added since.
function widen(q, far) {
  for (const p of q.parts ?? []) {
    const all = p.batch ?? p.skin
    if (!all.boundingSphere) all.computeBoundingSphere()
    const ball = all.boundingSphere
    if (all.ball !== ball) [all.ball, all.narrow] = [ball, ball.radius]
    if (ball.radius < all.narrow + far) ball.radius = all.narrow + far + 12
  }
}
// The bulbs of a lamp that was knocked over go out.
function bulbs(q, on) {
  for (const p of q.parts ?? []) {
    const tones = p.glow && p.batch.instanceColor
    if (!tones) continue
    if (!on) p.lit ??= tones.array.slice(p.from * 3, (p.from + p.count) * 3)
    if (!p.lit) continue
    for (let i = 0; i < p.lit.length; i++) tones.array[p.from * 3 + i] = p.lit[i] * (on ? 1 : 0.3)
    tones.addUpdateRange(p.from * 3, p.count * 3)
    tones.needsUpdate = true
  }
}
function home(q) {
  for (const p of q.parts ?? []) {
    if (!p.home) continue
    for (const [k, [list, size]] of lists(p).entries()) list.array.set(p.home[k], p.from * size)
    sent(p)
    p.home = null
  }
}
function sent(p) {
  for (const [list, size] of lists(p)) {
    list.addUpdateRange(p.from * size, p.count * size)
    list.needsUpdate = true
  }
}
// Matrices that turn and move, as 16 numbers by columns.
const times = (a, b, out) => {
  for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++) out[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3]
  return out
}
const back = (m, out) => {
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 3; r++) out[c * 4 + r] = m[r * 4 + c]
    out[c * 4 + 3] = 0
    out[12 + c] = -(m[c * 4] * m[12] + m[c * 4 + 1] * m[13] + m[c * 4 + 2] * m[14])
  }
  out[15] = 1
  return out
}
const pose = new Float32Array(16),
  way = new Float64Array(16),
  one = new Float64Array(16),
  two = new Float64Array(16)
// From where a corner of a part is at home to where it is now.
function moved(q) {
  poseOf(q, pose)
  poseOf({ x: q.x, y: q.y, z: q.z, angle: q.angle, roll: q.roll, bent: still }, one)
  times(pose, back(one, two), way)
  if (!q.frame) return way
  times(way, q.frame, one)
  return times(back(q.frame, two), one, way)
}
const still = { x: 0, z: 0, time: 9, far: 0, nx: 0, nz: 0 }
function carryPart(p, m, none, down) {
  if (p.batch) {
    const to = p.batch.instanceMatrix.array,
      from = p.home[0]
    for (let i = 0; i < p.count * 16; i += 4) {
      const [x, y, z, w] = [from[i], from[i + 1], from[i + 2], from[i + 3]],
        o = p.from * 16 + i
      for (let r = 0; r < 3; r++) to[o + r] = none || (p.flat && down) ? 0 : m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r] * w
    }
    return sent(p)
  }
  const [[places, three], [normals, size]] = lists(p),
    [from, turned] = p.home
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [from[i * 3], from[i * 3 + 1], from[i * 3 + 2]],
      [a, b, c] = [turned[i * size], turned[i * size + 1], turned[i * size + 2]]
    for (let r = 0; r < 3; r++) {
      places.array[(p.from + i) * three + r] = none ? 0 : m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]
      normals.array[(p.from + i) * size + r] = m[r] * a + m[4 + r] * b + m[8 + r] * c
    }
  }
  sent(p)
}
function carry(q) {
  if (q.down) widen(q, hypot(q.down.body.x - q.x, q.down.body.z - q.z) + 8)
  if (q.frame || q.parts[0].skin) {
    const m = moved(q)
    for (const p of q.parts) carryPart(p, m, q.down?.gone, !!q.down)
    return
  }
  poseOf(q, pose)
  const none = q.down?.gone
  for (const p of q.parts) {
    const to = p.batch.instanceMatrix.array
    for (let i = 0; i < p.count; i++) {
      const from = i * 16,
        o = p.from * 16 + from
      for (let c = 0; c < 16; c += 4) {
        // The thing stood at q without a turn of its own, see upright().
        const w = p.home[0][from + c + 3],
          x = p.home[0][from + c] - w * q.x,
          y = p.home[0][from + c + 1] - w * q.y,
          z = p.home[0][from + c + 2] - w * q.z
        for (let r = 0; r < 3; r++) to[o + c + r] = none ? 0 : pose[r] * x + pose[4 + r] * y + pose[8 + r] * z + pose[12 + r] * w
      }
    }
    sent(p)
  }
}

// ---------------------------------------------------------------- every frame

const at = [0, 0, 0]
// The sheet metal of a car, seen from the side: its bonnet is lower than its roof.
const top = (car, f) => car.roof * (abs(f) > 1.15 ? 0.66 : 1)
// A car pushes away what flies or lies before it. What lands on it slides off, and what is
// flat on the ground goes under it.
function pushed(e, car, vx, vz) {
  const b = e.q.down.body,
    a = car.group.rotation.y,
    ux = sin(a),
    uz = cos(a),
    long = (car.long ?? 4.6) / 2,
    wide = (car.wide ?? 1.8) / 2
  let any = false
  for (let i = 0; i < b.all; i++) {
    point(b, i, at)
    const [rx, ry, rz] = at,
      // A trunk or a bough reaches this far around the point.
      r = i < b.n ? 0 : b.thick[i - b.n],
      x = b.x + rx - car.pos.x,
      y = b.y + ry - car.pos.y,
      z = b.z + rz - car.pos.z,
      f = x * ux + z * uz,
      l = x * uz - z * ux
    if (abs(f) >= long + r || abs(l) >= wide + r || y + r < 0.24) continue
    const roof = top(car, f)
    if (y - r >= roof) continue
    const down = roof - y + r
    let nx = 0,
      ny = 0,
      nz = 0,
      deep
    if (down < 0.4 && b.y > car.pos.y + roof * 0.7) {
      ny = 1
      deep = down
    } else if (long - abs(f) < wide - abs(l) + 0.35) {
      nx = ux * sign(f)
      nz = uz * sign(f)
      deep = long + r - abs(f)
    } else {
      nx = uz * sign(l)
      nz = -ux * sign(l)
      deep = wide + r - abs(l)
    }
    const speed = (b.vx + b.wy * rz - b.wz * ry - vx) * nx + (b.vy + b.wz * rx - b.wx * rz) * ny + (b.vz + b.wx * ry - b.wy * rx - vz) * nz
    any = true
    if (speed < 0) {
      // What only leans on a car that stands there may come to rest.
      const { quiet } = b,
        rests = speed > -0.4 && abs(vx) + abs(vz) < 0.1
      const push = ((rests ? -1 : -1.2) * speed) / gives(b, nx, ny, nz, rx, ry, rz)
      kick(b, nx * push, ny * push + (ny ? 0 : 0.12 * push), nz * push, rx, ry, rz)
      if (rests) (b.quiet = quiet), (b.leans = 0.1)
    }
    // A tree has to be out at once: it is large, and everybody sees it.
    const out = r ? min(0.4, deep * 0.8) : min(0.12, deep * 0.5)
    b.x += nx * out
    b.y += ny * out
    b.z += nz * out
  }
  return any
}
// While a tree tips over, its foot is loose. The bumper takes it along, a bit more to one
// side with every metre, so that it never comes into the car. If the tree comes down on a
// roof, it lies there like anything else.
function meets(e, car, vx, vz, dt) {
  const b = e.q.down.body,
    a = car.group.rotation.y,
    ux = sin(a),
    uz = cos(a),
    long = (car.long ?? 4.6) / 2,
    wide = (car.wide ?? 1.8) / 2,
    ahead = vx * ux + vz * uz,
    r = b.thick[0]
  let dx = 0,
    dz = 0
  for (let i = b.n; i < b.all; i++) {
    point(b, i, at)
    const x = b.x + at[0] + dx - car.pos.x,
      y = b.y + at[1] - car.pos.y,
      z = b.z + at[2] + dz - car.pos.z,
      f = x * ux + z * uz,
      l = x * uz - z * ux
    if (abs(f) >= long + r || abs(l) >= wide + r || y + r < 0.24 || y - r >= top(car, f)) continue
    // High up it touches the roof, or a car that stands under it.
    if (abs(ahead) < 0.8 || y > 1.3) {
      if (i - b.n < 3) continue
      shift(b, dx, dz)
      letGo(b)
      return
    }
    const way = sign(ahead),
      side = sign(l) || 1,
      front = long + r - f * way,
      flank = wide + r - abs(l)
    if (front < flank + 0.35) {
      const aside = min(flank, abs(ahead) * dt * 0.3) * side
      dx += ux * way * front + uz * aside
      dz += uz * way * front - ux * aside
    } else {
      dx += uz * side * flank
      dz -= ux * side * flank
    }
  }
  if (!dx && !dz) return
  shift(b, dx, dz)
  b.hinge.fy = floorAt(b, b.hinge.fx, b.hinge.fz)
}
function walls(b) {
  // The middle and two ends of it, others in the next picture.
  for (let k = 0; k < 3; k++) {
    if (k) point(b, (b.look = ((b.look ?? 0) + 3) % b.n), at)
    else at[0] = at[1] = at[2] = 0
    const [rx, ry, rz] = at,
      far = world.wall(b.x + rx, b.z + rz, 0.45, b.y + ry)
    if (!far) continue
    const l = hypot(far.x, far.z)
    if (l < 1e-6) continue
    const nx = far.x / l,
      nz = far.z / l,
      speed = (b.vx + b.wy * rz - b.wz * ry) * nx + (b.vz + b.wx * ry - b.wy * rx) * nz
    if (speed >= 0) continue
    const push = (-1.25 * speed) / gives(b, nx, 0, nz, rx, ry, rz)
    kick(b, nx * push, 0, nz * push, rx, ry, rz)
  }
}
function settle(e) {
  const { q } = e,
    { body: b } = q.down
  without(moving, e)
  if (!lying.includes(e)) lying.push(e)
  b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0
  q.down.time = 9
  q.down.still = 0
  q.down.lane = world.lane(b.x, b.z)
  touched.add(q)
}
let left = 0,
  round = 0
// cars: [car, speed to x, speed to z] of all cars nearby, the player's own first. unseen(x, z)
// says whether nobody looks there.
export function update(dt, eye, cars, unseen) {
  round++
  for (const e of swaying) {
    e.q.bent.time += dt
    if (e.q.bent.time > 1.6) swaying.delete(e)
    touched.add(e.q)
  }
  if (moving.length) {
    left = min(0.05, left + dt)
    const steps = floor(left / tick)
    left -= steps * tick
    for (let k = moving.length - 1; k >= 0; k--) {
      const e = moving[k],
        b = e.q.down.body
      feel(b, world.ground)
      const falling = b.hinge
      if (!b.hinge) {
        walls(b)
        for (const [car, vx, vz] of cars) if (abs(car.pos.x - b.x) < 9 && abs(car.pos.z - b.z) < 9 && pushed(e, car, vx, vz)) e.q.down.on = [car, car.pos.x, car.pos.z]
      } else if (b.all > b.n)
        for (const [car, vx, vz] of cars) if (b.hinge && abs(car.pos.x - b.x) < 12 && abs(car.pos.z - b.z) < 12) meets(e, car, vx, vz, dt)
      let done = false
      for (let i = 0; i < steps && !done; i++) done = step(b)
      e.q.down.time += dt
      touched.add(e.q)
      if (falling && !b.hinge) world.landed(e)
      // Down the gorge or into the river: gone.
      if (b.y < e.q.y - 12) {
        vanish(e)
        done = true
      }
      if (done) settle(e)
    }
  }
  for (let k = lying.length - 1; k >= 0; k--) {
    const e = lying[k],
      { q } = e,
      { body: b } = q.down
    // Three times a second is often enough to look whether somebody still sees it.
    const looked = floor(q.down.still * 3)
    q.down.still += dt
    if (floor(q.down.still * 3) !== looked && tidy(e, eye, unseen)) continue
    if (q.down.gone) continue
    // It leaned on a car that has left.
    const { on } = q.down
    if (on && b.all > b.n && hypot(on[0].pos.x - on[1], on[0].pos.z - on[2]) > 0.3) {
      q.down.on = null
      lying.splice(k, 1)
      moving.push(e)
      b.quiet = b.age = 0
      continue
    }
    for (let i = 0; i < cars.length; i++) {
      // The other cars take turns, there are many.
      if (i && (k + i + round) % 3) continue
      const [car, vx, vz] = cars[i]
      if (abs(car.pos.x - b.x) > 6.5 || abs(car.pos.z - b.z) > 6.5 || vx * vx + vz * vz < 0.6) continue
      if (!pushed(e, car, vx, vz) || speedOf(b) < 0.3) continue
      lying.splice(k, 1)
      moving.push(e)
      b.quiet = b.age = 0
      break
    }
  }
  for (const q of touched) if (q.parts?.[0]?.home) carry(q)
}
function vanish(e) {
  e.q.down.gone = true
  drawn.mark++
  if (e.rule.what === 'tree') drawn.trees++
  touched.add(e.q)
}
// Far away and out of sight it stands again. On a lane it is taken away before that.
function tidy(e, eye, unseen) {
  const { q } = e,
    { body: b, still, lane, gone } = q.down
  if (hypot(q.x - eye.x, q.z - eye.z) > 120 && hypot(b.x - eye.x, b.z - eye.z) > 120 && unseen(q.x, q.z) && unseen(b.x, b.z)) {
    restore(e)
    return true
  }
  if (lane && !gone && still > 10 && unseen(b.x, b.z)) vanish(e)
  return false
}
