// A small ragdoll for people knocked down in the street, and the way back up.
// Points at the joints are held together by the lengths of the bones. They fall,
// bend, slide and settle on the ground. The bones then follow the points.
import { Matrix4, Quaternion, Vector3 } from 'three'

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
// Bones in the order of residents.js. Each row is a bone and its parent.
const names = [
  'Hips', 'Spine', 'Chest', 'Head',
  'UpperArm_L', 'LowerArm_L', 'UpperArm_R', 'LowerArm_R',
  'UpperLeg_L', 'LowerLeg_L', 'Foot_L', 'UpperLeg_R', 'LowerLeg_R', 'Foot_R',
]
const parent = [-1, 0, 1, 2, 2, 4, 2, 6, 0, 8, 9, 0, 11, 12]
// Points: pelvis, waist, neck, head, then shoulder, elbow, hand, hip, knee, foot.
const PELVIS = 0, WAIST = 1, NECK = 2, HEAD = 3
const SHOULDER = [4, 5], ELBOW = [6, 7], HAND = [8, 9], HIP = [10, 11], KNEE = [12, 13], FOOT = [14, 15]
const radius = [0.12, 0.12, 0.1, 0.11, 0.09, 0.09, 0.05, 0.05, 0.045, 0.045, 0.11, 0.11, 0.065, 0.065, 0.075, 0.075]
// How readily each point gives way. The trunk is heavy.
const give = [0.5, 0.5, 0.6, 1, 0.8, 0.8, 1.5, 1.5, 2, 2, 0.7, 0.7, 1.1, 1.1, 1.6, 1.6]
// Two points, how stiff, and whether the bone only stops them coming too close
// (as a part of the resting distance).
const links = [
  [PELVIS, WAIST, 1], [WAIST, NECK, 1], [NECK, HEAD, 1], [PELVIS, NECK, 0.008], [WAIST, HEAD, 0.02],
  [PELVIS, NECK, 1, 0.8], [WAIST, HEAD, 1, 0.8],
  [HIP[0], HIP[1], 1], [SHOULDER[0], SHOULDER[1], 1],
  [KNEE[0], KNEE[1], 0.5, 0.7], [FOOT[0], FOOT[1], 0.4, 0.6],
]
for (const s of [0, 1]) {
  links.push(
    [PELVIS, HIP[s], 1], [WAIST, HIP[s], 0.25], [NECK, SHOULDER[s], 1], [WAIST, SHOULDER[s], 0.35], [HEAD, SHOULDER[s], 0.5],
    [HIP[s], SHOULDER[s], 1, 0.78], [HIP[s], SHOULDER[1 - s], 1, 0.84],
    [SHOULDER[s], ELBOW[s], 1], [ELBOW[s], HAND[s], 1], [SHOULDER[s], HAND[s], 1, 0.42],
    [HIP[s], KNEE[s], 1], [KNEE[s], FOOT[s], 1], [HIP[s], FOOT[s], 1, 0.57],
    [NECK, KNEE[s], 0.6, 0.5], [WAIST, ELBOW[s], 0.6, 0.55], [WAIST, HAND[s], 0.5, 0.45],
  )
}
// The push of a bumper on each point, and how much of it goes upwards.
const share = [0.88, 0.66, 0.5, 0.42, 0.5, 0.5, 0.4, 0.4, 0.5, 0.5, 0.9, 0.9, 1.12, 1.12, 1.04, 1.04]
// At speed the push spreads over the whole body, so it is thrown along instead of
// wheeling round its hips.
const whip = [0, 0.1, 0.2, 0.24, 0.2, 0.2, 0.2, 0.2, 0.14, 0.14, 0, 0, -0.12, -0.12, -0.1, -0.1]
const upward = [1, 0.8, 0.55, 0.45, 0.6, 0.6, 1.1, 1.1, 1.7, 1.7, 1, 1, 1.15, 1.15, 1.1, 1.1]
export const canFall = (body) => !!body.root && names.every((name) => body.bones?.[name])

// Ways of getting up. Each stage is a pose in the plane of the body: the pitch of
// the hips, spine, chest and head, then arms and legs. Thighs, shins and shoes are
// angles in the world, so they stay sensible while the trunk turns. Left and right
// may differ. `keep` names what stays where it is on the ground.
const upFromBack = [
  { for: 0.62, keep: 'seat', hips: -0.5, spine: 0.4, chest: 0.35, head: 0.25, arm: [0.75, 0.6], out: 0.3, elbow: [-0.25, -0.35], thigh: [-2.2, -1.75], shin: [-0.5, -1.05], shoe: [0, 0.05] },
  { for: 0.5, keep: 'feet', hips: 0.62, spine: 0.32, chest: 0.2, head: -0.45, arm: [-0.75, -0.35], out: 0.16, elbow: [-0.5, -0.6], thigh: [-1.72, -1.5], shin: [0.52, 0.72], shoe: [0.12, 0.5] },
  { for: 0.42, keep: 'feet', hips: 0.5, spine: 0.22, chest: 0.12, head: -0.4, arm: [-0.45, -0.3], out: 0.1, elbow: [-0.4, -0.45], thigh: [-0.85, -0.68], shin: [0.42, 0.52], shoe: [0, 0.12] },
]
const upFromFront = [
  { for: 0.6, keep: 'knees', hips: 1.3, spine: 0.06, chest: 0.06, head: -0.5, arm: [-1.4, -1.5], out: 0.12, elbow: [-0.15, -0.2], thigh: [-0.12, 0.08], shin: [1.5, 1.52], shoe: [1.35, 1.35] },
  { for: 0.55, keep: 'knees', hips: 0.42, spine: 0.2, chest: 0.15, head: -0.35, arm: [-0.85, -0.2], out: 0.12, elbow: [-0.55, -0.4], thigh: [-1.5, 0.16], shin: [0.08, 1.5], shoe: [0, 0.95] },
  { for: 0.45, keep: 'feet', hips: 0.42, spine: 0.2, chest: 0.1, head: -0.35, arm: [-0.6, -0.2], out: 0.1, elbow: [-0.45, -0.4], thigh: [-0.95, -0.35], shin: [0.4, 0.75], shoe: [0, 0.4] },
]
const rest = 0.55

export function ragdoll(body, velocity) {
  const { group, root } = body,
    bones = names.map((name) => body.bones[name])
  group.updateMatrixWorld(true)
  const at = bones.map((b) => b.getWorldPosition(V()))
  const tip = (i, x, y, z) => bones[i].localToWorld(V(x, y, z))
  const points = [
    at[0], at[2], at[3], tip(3, 0, 0.13, 0.03), at[4], at[6], at[5], at[7],
    tip(5, 0.02, -0.24, 0.02), tip(7, -0.02, -0.24, 0.02), at[8], at[11], at[9], at[12], at[10], at[13],
  ].map((p) => p.clone())
  // A neat upright body gives the lengths, however it is standing now.
  const size = group.scale.y
  const span = (i, j) => bones[j].position.length() * size
  const armUp = span(4, 5), armLow = 0.242 * size, legUp = span(8, 9), legLow = span(9, 10)
  const wide = Math.abs(bones[4].position.x) * size, hip = Math.abs(bones[8].position.x) * size
  const flat = {
    [PELVIS]: [0, -0.065 * size], [WAIST]: [0, 0.35 * size], [NECK]: [0, 0.632 * size], [HEAD]: [0, 0.762 * size],
  }
  for (const s of [0, 1]) {
    const k = s ? -1 : 1
    flat[SHOULDER[s]] = [k * wide, 0.515 * size]
    flat[ELBOW[s]] = [k * wide, 0.515 * size - armUp]
    flat[HAND[s]] = [k * wide, 0.515 * size - armUp - armLow]
    flat[HIP[s]] = [k * hip, -0.073 * size]
    flat[KNEE[s]] = [k * hip, -0.073 * size - legUp]
    flat[FOOT[s]] = [k * hip, -0.073 * size - legUp - legLow]
  }
  const length = links.map(([a, b]) => Math.hypot(flat[a][0] - flat[b][0], flat[a][1] - flat[b][1]))
  // The bumper takes the legs. The head and the arms stay behind for a moment, so
  // the body folds. No two people fall alike: one leg goes first, and they twist.
  const chance = (spread) => (Math.random() * 2 - 1) * spread
  const speed = Math.hypot(velocity.x, velocity.z),
    // From a push at walking pace, 0, to a full hit at speed, 1.
    hard = smooth((speed - 5) / 6),
    // A faster car lifts people a little more. They stay close to the ground.
    lift = 1.5 + 0.06 * Math.max(0, speed - 5),
    first = Math.random() < 0.5 ? 0 : 1,
    twist = chance(0.32) * speed
  const last = points.map((p, i) => {
    const side = i > HEAD ? (i % 2 ? -1 : 1) : 0,
      leg = i >= KNEE[0] ? (i % 2 === first ? 1.12 : 0.8) : 1
    const across = i > HEAD ? (p.x - points[NECK].x) * velocity.z - (p.z - points[NECK].z) * velocity.x : 0
    const spin = (twist * across) / (speed * wide || 1)
    const go = (share[i] + hard * whip[i]) * leg * (1 + chance(0.08)) + (spin * (i < HIP[0] ? 1 : 0.4)) / speed
    // Who comes down from high up has his own speed, everybody else is lifted by the bumper.
    const up = velocity.y || lift * upward[i] * (side ? 1 + chance(0.35) : 1)
    return p.clone().sub(V(velocity.x * go, up, velocity.z * go).multiplyScalar(1 / 120))
  })
  const d = V(), x = V(), y = V(), z = V(), q = new Quaternion(), m = new Matrix4()
  const frames = names.map(() => new Quaternion())
  let time = 0, spare = 0, still = 0, up = null, worn = false
  const turn = new Quaternion(),
    falling = points.map(() => 0)

  // A body that meets the car does not pass through it. The bumper takes the legs along,
  // and what is above the bonnet comes to lie on it and slides off.
  // car(p, r) tells how far a ball at p is in it: { x, z } the way out in front or beside
  // it, up the way out on top, vx and vz how fast the car is there, sx and sz to its side.
  function carried(dt, car) {
    points.forEach((p, i) => {
      const hit = car(p, radius[i] * size)
      if (!hit) return
      const level = Math.hypot(hit.x, hit.z)
      if (hit.up < level * 1.4 + 0.02) {
        // Onto the bonnet. It lifts gently, and the sheet metal drags a little.
        p.y += Math.min(hit.up, 0.05)
        last[i].y = Math.max(last[i].y, p.y - 1.2 * dt)
        const drag = 1 - Math.exp(-(time < 0.9 ? 9 : 2) * dt)
        last[i].x += (p.x - last[i].x - hit.vx * dt) * drag
        last[i].z += (p.z - last[i].z - hit.vz * dt) * drag
        // Nobody rides along for long. He rolls off to the nearer side.
        if (time > 0.9) {
          last[i].x -= hit.sx * 5 * dt * dt
          last[i].z -= hit.sz * 5 * dt * dt
        }
        return
      }
      const nx = hit.x / (level || 1), nz = hit.z / (level || 1), by = Math.min(level, 0.12)
      p.x += nx * by
      p.z += nz * by
      // Pushed along at the speed of the car, not shot away by it.
      const now = ((p.x - last[i].x) * nx + (p.z - last[i].z) * nz) / dt, want = Math.max(0, hit.vx * nx + hit.vz * nz) + 0.3
      const more = (want - Math.min(now - by / dt, want)) * dt
      last[i].x = p.x - (p.x - last[i].x - nx * by) - nx * more * 0.7
      last[i].z = p.z - (p.z - last[i].z - nz * by) - nz * more * 0.7
    })
  }
  function step(dt, floor, wall, car) {
    points.forEach((p, i) => {
      d.subVectors(p, last[i]).multiplyScalar(0.9985)
      last[i].copy(p)
      p.add(d)
      p.y -= 9.81 * dt * dt
      falling[i] = p.y - last[i].y
    })
    for (let n = 0; n < 7; n++) {
      links.forEach(([a, b, stiff, least], i) => {
        const A = points[a], B = points[b]
        d.subVectors(B, A)
        const far = d.length() || 0.001,
          goal = length[i] * (least ?? 1)
        if (least && far > goal) return
        const move = ((far - goal) / far) * stiff
        A.addScaledVector(d, (move * give[a]) / (give[a] + give[b]))
        B.addScaledVector(d, (-move * give[b]) / (give[a] + give[b]))
      })
      hinge()
      points.forEach((p, i) => {
        const ground = floor(p) + radius[i] * size
        if (p.y < ground) p.y = ground
      })
    }
    // Clothes on asphalt. They slide, bounce a little when they land hard, and roll
    // on, instead of sticking to the spot.
    points.forEach((p, i) => {
      if (p.y > floor(p) + radius[i] * size + 0.004) return
      const vx = p.x - last[i].x, vz = p.z - last[i].z, pace = Math.hypot(vx, vz)
      const drag = i >= KNEE[0] || (i >= ELBOW[0] && i <= HAND[1]) ? 7.5 : 10.5
      const keep = pace > 0 ? Math.max(0, 1 - (drag * dt * dt) / pace) * (pace / dt < 1.2 ? 0.94 : 0.996) : 0
      last[i].x = p.x - vx * keep
      last[i].z = p.z - vz * keep
      last[i].y = p.y - (falling[i] < -1.6 * dt ? -falling[i] * 0.3 : (p.y - last[i].y) * 0.4)
    })
    if (car) carried(dt, car)
    const back = wall(points[PELVIS])
    if (back)
      points.forEach((p, i) => {
        p.x += back.x
        p.z += back.z
        last[i].x = p.x + (p.x - back.x - last[i].x) * 0.3
        last[i].z = p.z + (p.z - back.z - last[i].z) * 0.3
      })
  }
  // Axes of the hips or the chest: x across, y up the trunk, z out of the front.
  function facing(left, right, low, high, out) {
    x.subVectors(points[left], points[right])
    y.subVectors(points[high], points[low]).normalize()
    x.addScaledVector(y, -x.dot(y)).normalize()
    z.crossVectors(x, y)
    return out.setFromRotationMatrix(m.makeBasis(x, y, z))
  }
  // Knees bend backwards and elbows forwards, never the other way.
  function hinge() {
    // The back rounds easily and hardly arches. The head cannot fall far behind.
    for (const [low, mid, high, most] of [[PELVIS, WAIST, NECK, 0.035], [WAIST, NECK, HEAD, 0.05]]) {
      facing(low ? SHOULDER[0] : HIP[0], low ? SHOULDER[1] : HIP[1], low, high, q)
      const a = points[low], b = points[mid], c = points[high]
      const arch = (b.x - (a.x + c.x) / 2) * z.x + (b.y - (a.y + c.y) / 2) * z.y + (b.z - (a.z + c.z) / 2) * z.z - most * size
      if (arch > 0) {
        d.copy(z)
        b.addScaledVector(d, -arch * 0.45)
        a.addScaledVector(d, arch * 0.25)
        c.addScaledVector(d, arch * 0.3)
      }
    }
    // Shoulders turn about 50 degrees against the hips, no more.
    y.subVectors(points[NECK], points[PELVIS]).normalize()
    x.subVectors(points[HIP[0]], points[HIP[1]])
    x.addScaledVector(y, -x.dot(y)).normalize()
    d.subVectors(points[SHOULDER[0]], points[SHOULDER[1]])
    d.addScaledVector(y, -d.dot(y)).normalize()
    const wrung = Math.atan2(z.crossVectors(x, d).dot(y), x.dot(d)),
      over = Math.abs(wrung) - 0.85
    if (over > 0) {
      const back = -Math.sign(wrung) * Math.min(over, 0.5)
      z.crossVectors(y, d)
      for (const s of [0, 1]) points[SHOULDER[s]].addScaledVector(z, (s ? -1 : 1) * back * wide * 0.4)
      z.crossVectors(y, x)
      for (const s of [0, 1]) points[HIP[s]].addScaledVector(z, (s ? 1 : -1) * back * hip * 0.4)
    }
    for (const [top, mid, end, sign, l, r, low, high] of [
      [HIP, KNEE, FOOT, 1, HIP[0], HIP[1], PELVIS, WAIST],
      [SHOULDER, ELBOW, HAND, -1, SHOULDER[0], SHOULDER[1], WAIST, NECK],
    ]) {
      facing(l, r, low, high, q)
      for (const s of [0, 1]) {
        const a = points[top[s]], b = points[mid[s]], c = points[end[s]]
        // The front of a limb turns with it, from the front of the trunk.
        d.subVectors(c, a).normalize()
        // Straight up past the head, a limb has no front to speak of.
        if (d.dot(y) > 0.6) continue
        const front = V(0, 0, 1).applyQuaternion(q)
        const down = V(0, -1, 0).applyQuaternion(q)
        const lean = new Quaternion().setFromUnitVectors(down, d)
        front.applyQuaternion(lean)
        const off = (b.x - (a.x + c.x) / 2) * front.x + (b.y - (a.y + c.y) / 2) * front.y + (b.z - (a.z + c.z) / 2) * front.z
        const wrong = 0.012 - off * sign
        if (wrong > 0) {
          b.addScaledVector(front, sign * wrong * 0.5)
          a.addScaledVector(front, -sign * wrong * 0.12)
          c.addScaledVector(front, -sign * wrong * 0.38)
        }
      }
    }
  }
  const restWay = names.map((_, i) => {
    const child = { 4: 5, 6: 7, 8: 9, 9: 10, 11: 12, 12: 13 }[i]
    return child ? bones[child].position.clone().normalize() : V(0, -1, 0)
  })
  // World turns of all bones from the points.
  function read(dt = 1) {
    const before = worn && frames.map((f) => f.clone())
    facing(HIP[0], HIP[1], PELVIS, WAIST, frames[0])
    facing(SHOULDER[0], SHOULDER[1], WAIST, NECK, frames[2])
    frames[1].slerpQuaternions(frames[0], frames[2], 0.5)
    const swing = (i, from, a, b) => {
      d.subVectors(points[b], points[a]).normalize()
      x.copy(restWay[i]).applyQuaternion(from)
      const plain = x.dot(d)
      q.setFromUnitVectors(x, d).multiply(from)
      if (!worn) return frames[i].copy(q)
      // Carry the turn over from the last frame, then ease out the twist. Working
      // it out afresh would spin an arm that passes overhead.
      x.copy(restWay[i]).applyQuaternion(frames[i])
      frames[i].premultiply(turn.setFromUnitVectors(x, d))
      frames[i].slerp(q, (1 - Math.exp(-7 * dt)) * smooth((plain + 0.8) / 0.8))
      x.copy(restWay[i]).applyQuaternion(frames[i])
      frames[i].premultiply(turn.setFromUnitVectors(x, d)).normalize()
    }
    d.subVectors(points[HEAD], points[NECK]).normalize()
    x.set(0, 0.974, 0.225).applyQuaternion(frames[2])
    frames[3].copy(q.setFromUnitVectors(x, d)).multiply(frames[2])
    for (const s of [0, 1]) {
      swing(4 + s * 2, frames[2], SHOULDER[s], ELBOW[s])
      swing(5 + s * 2, frames[4 + s * 2], ELBOW[s], HAND[s])
      swing(8 + s * 3, frames[0], HIP[s], KNEE[s])
      swing(9 + s * 3, frames[8 + s * 3], KNEE[s], FOOT[s])
      frames[10 + s * 3].copy(frames[9 + s * 3]).multiply(q.setFromAxisAngle(V(1, 0, 0), 0.45))
    }
    // No joint spins faster than a hard throw could turn it.
    if (before)
      frames.forEach((f, i) => {
        const angle = f.angleTo(before[i]),
          most = (26 + 16 * hard) * dt
        if (angle > most) f.slerpQuaternions(before[i], q.copy(f), most / angle)
      })
    worn = true
  }
  const pocketed = body.canLift === false
  function wear() {
    const yaw = group.quaternion.clone().invert()
    bones.forEach((b, i) => {
      const local = q.copy(parent[i] < 0 ? yaw : frames[parent[i]].clone().invert()).multiply(frames[i])
      // Hands in pockets stay there.
      if (!pocketed || i < 4 || i > 7) b.quaternion.copy(local)
    })
    root.updateMatrix()
    d.copy(points[PELVIS]).sub(group.position).applyQuaternion(yaw).divide(group.scale)
    root.position.copy(d).sub(bones[0].position)
  }

  // Lowest part of the body, for a pose that is already on the bones.
  const skin = [
    [0, 0, 0, -0.02, 0.1], [2, 0, 0.1, -0.03, 0.1], [3, 0, 0.13, 0.02, 0.1],
    [5, 0, -0.25, 0, 0.03], [7, 0, -0.25, 0, 0.03], [8, 0, 0, 0, 0.1], [11, 0, 0, 0, 0.1],
    [9, 0, 0, 0.01, 0.055], [12, 0, 0, 0.01, 0.055],
    [10, 0, -0.085, -0.06, 0], [10, 0, -0.085, 0.17, 0], [13, 0, -0.085, -0.06, 0], [13, 0, -0.085, 0.17, 0],
  ]
  function lowest() {
    root.position.y = 0
    root.updateMatrixWorld(true)
    let low = Infinity
    for (const [i, a, b, c, r] of skin) {
      if (pocketed && (i === 5 || i === 7)) continue
      low = Math.min(low, (bones[i].localToWorld(d.set(a, b, c)).y - group.position.y) / group.scale.y - r)
    }
    return low
  }
  // The spot that stays put during a stage, across the ground.
  function anchor(keep, out) {
    root.updateMatrixWorld(true)
    if (keep === 'seat') return bones[0].getWorldPosition(out)
    const pair = keep === 'knees' ? [9, 12] : [10, 13]
    return bones[pair[0]].getWorldPosition(out).add(bones[pair[1]].getWorldPosition(d)).multiplyScalar(0.5)
  }
  const turnX = (a) => new Quaternion().setFromAxisAngle(V(1, 0, 0), a)
  function shape(stage) {
    const { hips, spine, chest, head, arm, out, elbow, thigh, shin, shoe } = stage
    const pose = [turnX(hips), turnX(spine), turnX(chest), turnX(head)]
    for (const s of [0, 1]) {
      const k = s ? -1 : 1
      pose[4 + s * 2] = new Quaternion().setFromAxisAngle(V(0, 0, 1), k * out).premultiply(turnX(arm[s]))
      pose[5 + s * 2] = turnX(elbow[s])
      pose[8 + s * 3] = new Quaternion().setFromAxisAngle(V(0, 0, 1), k * 0.09).premultiply(turnX(thigh[s] - hips))
      pose[9 + s * 3] = turnX(shin[s] - thigh[s])
      pose[10 + s * 3] = turnX(shoe[s] - shin[s])
    }
    return pose
  }
  function rise() {
    read()
    // On the back he sits up towards his feet. On the front he pushes himself up.
    const front = V(0, 0, 1).applyQuaternion(frames[0]),
      along = d.subVectors(points[NECK], points[PELVIS])
    const onBack = front.y > 0
    const yaw = onBack ? Math.atan2(-along.x, -along.z) : Math.atan2(along.x, along.z)
    group.rotation.y = yaw
    group.updateMatrixWorld(true)
    wear()
    up = {
      stages: onBack ? upFromBack : upFromFront,
      index: 0,
      time: 0,
      from: bones.map((b) => b.quaternion.clone()),
      height: root.position.y,
      spot: null,
    }
  }
  return {
    // One frame of falling. True once the body has come to rest.
    fall(dt, floor, wall, car) {
      time += dt
      spare = Math.min(0.05, spare + dt)
      while (spare >= 1 / 120) {
        step(1 / 120, floor, wall, car)
        spare -= 1 / 120
      }
      let speed = 0
      points.forEach((p, i) => (speed = Math.max(speed, p.distanceTo(last[i]) * 120)))
      still = speed < 0.45 ? still + dt : 0
      const { x: px, z: pz } = points[PELVIS]
      group.position.x = px
      group.position.z = pz
      group.position.y = floor(points[PELVIS])
      group.updateMatrixWorld(true)
      read(dt)
      wear()
      return (still > rest && time > 1.2) || time > 6
    },
    // One frame of getting up. The bones already hold the standing pose, which is
    // where the last stage ends. True when he is on his feet.
    rise(dt, floor) {
      const stand = bones.map((b) => b.quaternion.clone()),
        tall = root.position.y
      if (!up) rise()
      const stage = up.stages[up.index],
        span = stage?.for ?? 0.5
      up.time += dt
      const t = smooth(up.time / span)
      const goal = stage ? (stage.pose ??= shape(stage)) : stand
      bones.forEach((b, i) => {
        if (pocketed && i > 3 && i < 8) b.quaternion.copy(stand[i])
        else b.quaternion.slerpQuaternions(up.from[i], goal[i], t)
      })
      // Stand over the feet again, or stay on the seat or the knees.
      const keep = stage?.keep ?? 'feet'
      if (!stage) root.position.x = root.position.z = 0
      const high = -lowest()
      root.position.y = up.index ? high : Math.max(high, up.height + (high - up.height) * smooth(up.time / 0.22))
      if (up.spot && keep !== 'seat') {
        const now = anchor(keep, V())
        group.position.x += up.spot.x - now.x
        group.position.z += up.spot.z - now.z
      }
      group.position.y = floor(group.position)
      group.updateMatrixWorld(true)
      if (up.time >= span) {
        if (!stage) {
          root.position.set(0, tall, 0)
          return true
        }
        up.from = bones.map((b) => b.quaternion.clone())
        up.time = 0
        up.index++
        up.spot = anchor(up.stages[up.index]?.keep ?? 'feet', V())
      }
      return false
    },
    points,
  }
}
