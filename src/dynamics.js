// Positions are in metres. A vehicle's origin is the tyre contact plane at rest.
// +Z is the local nose and +X the left side. Pitch raises the rear.
const G = 9.81
const limit = (x, max) => Math.max(-max, Math.min(max, x))
const approach = (a, b, rate, h) => b + (a - b) * Math.exp(-rate * h)
export const stepCount = (dt) => Math.max(1, Math.ceil(dt * 120))

export function chassis() {
  return {
    grade: 0,
    gradeX: 0,
    vertical: 0,
    pitchRate: 0,
    rollRate: 0,
    yawRate: 0,
    load: 1,
    hang: 0,
    lastFlight: 0,
    clearance: 0,
    // After a crash the tyres slide for a moment, 1 is not to hold anything. See skidOn().
    skid: 0,
    // A hard stop chokes the engine for this many seconds, so the car rolls back a little.
    stall: 0,
    // See landedAmong() in impacts.js.
    jumped: false,
    among: false,
  }
}

// A hard knock turns a car and throws it aside. For up to a second its tyres hardly hold it.
export const skidOn = (body, closing) => {
  body.skid = Math.max(body.skid ?? 0, Math.min(1, (closing - 1.5) / 7))
}

// Wood and steel posts bend and push the car back, a tree more than the metal can take up.
export const recoil = (closing) => 0.13 * limit((closing - 2) / 5, 1) * (closing > 2)
export const stallOn = (body, closing) => {
  if (closing > 4) body.stall = Math.max(body.stall ?? 0, Math.min(0.55, closing * 0.035))
}

// Resolve longitudinal speed and side-slip separately. Steering and motor torque
// require tyre contact. A free vehicle retains its world-space velocity.
export function propel(body, velocity, yaw, steer, throttle, boost, drift, h, gt = false) {
  const grip = body.load,
    skid = body.skid ?? 0,
    hold = grip * (1 - 0.86 * skid)
  if (skid) body.skid = Math.max(0, skid - h)
  if (body.stall > 0) {
    body.stall -= h
    throttle = 0
  }
  if (grip === 0) {
    body.yawRate = approach(body.yawRate, 0, 0.32, h)
    return yaw + body.yawRate * h
  }
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  let forward = velocity.x * s - velocity.z * c
  const braking = throttle * forward < 0
  const limitSpeed = gt ? (boost ? 60 : 44) : boost ? 40 : 26
  const steerAngle = (steer * (drift ? 0.73 : 0.57)) / (1 + Math.abs(forward) * 0.084)
  const turning = (forward * Math.tan(steerAngle)) / 2.81
  const target = limit(turning, drift ? 2.45 : 1.86)
  body.yawRate = approach(body.yawRate, target, hold * (drift ? 6.6 : 10), h)
  const next = yaw + body.yawRate * h
  const nx = Math.sin(next),
    nz = -Math.cos(next)
  forward = velocity.x * nx + velocity.z * nz
  const lateral = -velocity.x * nz + velocity.z * nx
  const traction = grip * h
  let engine =
    throttle * (braking ? (gt ? 21 : 17) : gt && throttle > 0 ? (boost ? 24 : 14.8) : boost ? 19.5 : 10.7)
  if (forward > limitSpeed && throttle > 0) engine = 0
  if (forward < -10 && throttle < 0) engine = 0
  const drag = forward * (0.061 + (gt ? 0.00325 : 0.0045) * Math.abs(forward))
  const resistance =
    Math.sign(forward) * Math.min(Math.abs(forward) / traction, (throttle ? 0.36 : 1.63) + (drift ? 8.4 : 0))
  const slopeX = body.gradeX || 0
  const force = G / (1 + body.grade * body.grade + slopeX * slopeX)
  const downhill = force * body.grade,
    lateralGravity = force * slopeX
  const parked = !throttle && Math.abs(forward) < 0.25 && Math.abs(lateral) < 0.4
  const accel = engine - drag - resistance + downhill * nz + lateralGravity * nx
  forward = parked ? 0 : forward + accel * traction
  if (forward > limitSpeed) forward = Math.max(limitSpeed, forward - 6 * traction)
  if (forward < -10) forward = Math.min(-10, forward + 5 * traction)
  // The handbrake lets the rear tyres slide without rotating the velocity instantly.
  const side = parked
    ? 0
    : approach(lateral + (downhill * nx - lateralGravity * nz) * traction, 0, (drift ? 2.1 : 14) * hold, h)
  velocity.x = nx * forward - nz * side
  velocity.z = nz * forward + nx * side
  body.pitchRate -= limit(accel, 16) * 0.27 * traction
  body.rollRate += limit(forward * body.yawRate, 18) * 0.47 * traction
  return next
}

export function suspension(car, yaw, velocity, h, sample) {
  const {
    pos: p,
    group: { rotation: r },
    body: b,
    axles,
  } = car
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  const cp = Math.cos(r.x),
    sp = Math.sin(r.x),
    cr = Math.cos(r.z),
    sr = Math.sin(r.z)
  const invPitch = 0.57,
    invRoll = 1.65
  let accel = -G,
    pitchTorque = 0,
    rollTorque = 0,
    pressure = 0,
    grade = 0,
    gradeX = 0,
    nearest = Infinity,
    shock = 0
  for (const wheel of axles) {
    const left = wheel.x * cr,
      front = wheel.z * cp + sp * wheel.x * sr
    const x = p.x + front * s - left * c,
      z = p.z - front * c - left * s
    sample(x, z, wheel, p.y)
    const gap = p.y + cp * wheel.x * sr - wheel.z * sp - wheel.floor
    nearest = Math.min(nearest, gap)
    const vs =
      b.vertical -
      b.pitchRate * front +
      b.rollRate * left +
      wheel.grade * velocity.z +
      (wheel.gradeX || 0) * velocity.x
    wheel.front = front
    wheel.left = left
    wheel.gap = gap
    if (gap > 0.145) continue
    const push = Math.min(93, Math.max(0, G - 169 * gap - 17 * vs)) * 0.25
    if (push <= 0) continue
    if (b.hang > 0.085) shock = Math.max(shock, -vs)
    pressure += push
    grade += push * wheel.grade
    gradeX += push * (wheel.gradeX || 0)
    accel += push
    pitchTorque -= front * push * invPitch
    rollTorque += left * push * invRoll
  }
  b.gradeX = pressure > 0 ? gradeX / pressure : 0
  b.grade = pressure > 0 ? grade / pressure : 0
  b.load = Math.min(1, pressure / G)
  b.vertical += accel * h
  b.pitchRate = limit((b.pitchRate + pitchTorque * h) * Math.exp(-h * (pressure ? 2.6 : 1.35)), 3.8)
  b.rollRate = limit((b.rollRate + rollTorque * h) * Math.exp(-h * (pressure ? 3.6 : 1.35)), 3.5)
  p.y += b.vertical * h
  r.x = limit(r.x + b.pitchRate * h, 0.82)
  r.z = limit(r.z + b.rollRate * h, 0.68)
  // Suspension bump stops. Resolve a fast landing at the actual contacting
  // corner, including the angular impulse. Two passes support split landings.
  for (let pass = 0; pass < 2; pass++) {
    for (const w of axles) {
      const gap = p.y + Math.cos(r.x) * w.x * Math.sin(r.z) - w.z * Math.sin(r.x) - w.floor
      const travel = limit(-gap, 0.128)
      if (w.mount) w.mount.position.y = w.rest + travel / (w.scale || 1)
      if (gap >= -0.111) continue
      const effective = 1 + invPitch * w.front * w.front + invRoll * w.left * w.left
      const vs =
        b.vertical -
        b.pitchRate * w.front +
        b.rollRate * w.left +
        w.grade * velocity.z +
        (w.gradeX || 0) * velocity.x
      if (vs < 0) {
        const kick = (-(vs < -3 ? 1.18 : 1) * vs) / effective
        shock = Math.max(shock, -vs)
        b.vertical += kick
        b.pitchRate -= kick * w.front * invPitch
        b.rollRate += kick * w.left * invRoll
      }
      const lift = (-gap - 0.111) / effective
      p.y += lift
      r.x -= lift * w.front * invPitch
      r.z += lift * w.left * invRoll
    }
  }
  b.clearance = Math.max(0, nearest)
  if (!pressure) b.hang += h
  else {
    if (b.hang > 0.085) b.lastFlight = b.hang
    b.hang = 0
  }
  return shock
}

// A car that touches a wall slides along it and can turn away from it, also where a hill
// presses it against the wall. touches(x, z, s, d) gives the ways out of everything the circle
// s metres ahead of the middle is in, with the nose at d. Returns where the car gets to, or
// nothing if it would end up deeper in a wall.
export function slideAlong(p, velocity, dir, before, h, probes, radius, touches) {
  let x = p.x + velocity.x * h,
    z = p.z + velocity.z * h
  const deep = (x, z, d, push) => {
    let most = 0
    for (const s of probes)
      for (const wall of touches(x + d.x * s, z + d.z * s, s, d)) {
        if (!wall) continue
        const far = Math.hypot(wall.x, wall.z)
        most = Math.max(most, radius - far)
        // Out of a wall it goes two centimetres at a time, so that it does not jump.
        if (far > 0) push?.((wall.x / far) * Math.min(radius - far + 0.001, 0.02), (wall.z / far) * Math.min(radius - far + 0.001, 0.02))
      }
    return most
  }
  for (let round = 0; round < 4; round++) {
    let a = 0,
      b = 0
    const most = deep(x, z, dir, (dx, dz) => {
      a += dx
      b += dz
    })
    if (!most) break
    x += a
    z += b
  }
  if (deep(x, z, dir) > Math.max(0, deep(p.x, p.z, before) - 0.0005)) return null
  return { x, z }
}
