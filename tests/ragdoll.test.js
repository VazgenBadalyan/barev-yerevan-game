import test from 'node:test'
import assert from 'node:assert/strict'
import { Bone, Group, Vector3 } from 'three'
import { canFall, ragdoll } from '../src/ragdoll.js'
import { falling } from '../src/falling.js'

// The joints of residents.js, standing.
function person(scale = 0.95, yaw = 0) {
  const group = new Group(), root = new Group(), bones = {}, rest = []
  group.add(root)
  const joint = (name, parent, x, y, z) => {
    const b = (bones[name] = new Bone())
    b.position.set(x, y, z)
    rest.push(b.position.clone())
    if (parent >= 0) b.position.sub(rest[parent])
    ;(parent < 0 ? root : Object.values(bones)[parent]).add(b)
  }
  joint('Hips', -1, 0, -0.065, -0.025)
  joint('Spine', 0, 0, 0.11, -0.026)
  joint('Chest', 1, 0, 0.35, -0.024)
  joint('Head', 2, 0, 0.632, -0.01)
  for (const [s, f] of [['L', 1], ['R', -1]]) {
    joint('UpperArm_' + s, 2, f * 0.204, 0.515, -0.025)
    joint('LowerArm_' + s, rest.length - 1, f * 0.264, 0.24, -0.025)
  }
  for (const [s, f] of [['L', 1], ['R', -1]]) {
    joint('UpperLeg_' + s, 0, f * 0.099, -0.073, -0.027)
    joint('LowerLeg_' + s, rest.length - 1, f * 0.107, -0.485, -0.021)
    joint('Foot_' + s, rest.length - 1, f * 0.11, -0.85, -0.037)
  }
  group.scale.setScalar(scale)
  group.rotation.y = yaw
  const stand = () => {
    for (const b of Object.values(bones)) b.quaternion.identity()
    root.position.set(0, 0.935, 0)
  }
  stand()
  return { group, root, bones, stand }
}
// The falls use chance. Give every test the same luck each time.
let seed = 1
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const heights = (p, floor) =>
  Object.values(p.bones).map((b) => {
    const at = b.getWorldPosition(new Vector3())
    return at.y - floor(at)
  })
function knock({ yaw = 0, hz = 60, speed = 6, floor = () => 0, wall = () => null } = {}) {
  const p = person(0.95, yaw), doll = ragdoll(p, new Vector3(0, 0, speed))
  const out = { p, fallen: 0, risen: 0, low: 9, far: 0, high: 0, up: 1 }
  for (let i = 0; i < hz * 7 && !out.fallen; i++) {
    if (doll.fall(1 / hz, floor, wall)) out.fallen = i / hz
    p.group.updateMatrixWorld(true)
    out.low = Math.min(out.low, ...heights(p, floor))
    out.far = Math.max(out.far, p.group.position.z)
    out.high = Math.max(out.high, p.bones.Hips.getWorldPosition(new Vector3()).y)
    out.up = Math.min(out.up, new Vector3(0, 1, 0).transformDirection(p.bones.Chest.matrixWorld).y)
  }
  p.group.updateMatrixWorld(true)
  out.lying = Math.max(...heights(p, floor))
  for (let i = 0; i < hz * 5 && !out.risen; i++) {
    p.stand()
    if (doll.rise(1 / hz, floor)) out.risen = i / hz
    p.group.updateMatrixWorld(true)
    out.low = Math.min(out.low, ...heights(p, floor))
  }
  out.standing = p.bones.Head.getWorldPosition(new Vector3()).y - floor(p.group.position)
  return out
}

test('hit from any side he falls flat and gets back on his feet', () => {
  for (const hz of [20, 30, 60, 120])
    for (let i = 0; i < 12; i++) {
      const r = knock({ hz, yaw: (i * Math.PI) / 6, speed: 3 + i * 0.7 })
      assert.ok(r.fallen > 0.8 && r.fallen < 4.6, 'down after ' + r.fallen)
      assert.ok(r.lying < 0.75, 'still up at ' + r.lying)
      assert.ok(r.risen > 1 && r.risen < 3.2)
      assert.ok(Math.abs(r.standing - 1.489) < 0.02)
      assert.ok(r.low > -0.12, 'below the ground by ' + r.low)
      for (const b of Object.values(r.p.bones)) assert.ok(b.quaternion.toArray().every(Number.isFinite))
    }
})
test('a harder push carries him further, but never head over heels', () => {
  const far = (speed) => {
    let sum = 0
    for (let i = 0; i < 12; i++) {
      const r = knock({ speed, yaw: i })
      sum += r.far / 12
      assert.ok(r.high < 1.5, 'hips at ' + r.high)
      assert.ok(r.up > -0.8, 'upside down')
    }
    return sum
  }
  const [slow, town, fast] = [3.5, 7, 10.5].map(far)
  assert.ok(slow < 3 && town > slow * 1.4 && fast > town * 1.2 && fast < 11, [slow, town, fast].join(' '))
})
test('a wall stops him and a slope carries him', () => {
  const wall = (q) => (q.z > 1 ? new Vector3(0, 0, 1 - q.z) : null)
  for (let i = 0; i < 6; i++) {
    assert.ok(knock({ yaw: i, wall }).far < 1.01)
    const floor = (q) => q.z * 0.15
    assert.ok(knock({ yaw: i, floor }).low > -0.14)
  }
})
test('figures without these joints are left to stagger', () => {
  const p = person()
  assert.ok(canFall(p))
  delete p.bones.Foot_L
  assert.ok(!canFall(p))
  assert.ok(!canFall({ bones: [] }))
})

test('A car does not drive through somebody it hit', () => {
  for (const speed of [8, 14, 22]) {
    const p = person(), doll = ragdoll(p, new Vector3(0, 0, 2.6 + 8 * (1 - Math.exp(-speed / 11))))
    let nose = -0.4, through = 0, high = 0, done = false
    const car = (q, r) => {
      const ahead = nose + r - q.z, tail = q.z - nose + 4.5 + r, side = 0.88 + r - Math.abs(q.x)
      const up = (q.z > nose - 1.6 ? 0.85 : 1.45) + r - q.y
      if (ahead <= 0 || tail <= 0 || side <= 0 || up <= 0) return null
      const left = q.x < 0 ? -1 : 1
      return { ...(side < ahead ? { x: left * side, z: 0 } : { x: 0, z: ahead }), up, vx: 0, vz: speed, sx: left, sz: 0 }
    }
    for (let i = 0; i < 420 && !done; i++) {
      nose += speed / 60
      done = doll.fall(1 / 60, () => 0, () => null, car)
      const hips = doll.points[0]
      high = Math.max(high, hips.y)
      if (Math.abs(hips.x) < 0.6 && hips.z < nose - 0.35 && hips.z > nose - 4 && hips.y < 0.6) through++
    }
    assert.ok(done && through < 4, `${speed} m/s: ${through} pictures inside`)
    assert.ok(high < 2.8 && doll.points[0].y < 0.4)
  }
})

test('Getting up beside a wall never puts him inside it', () => {
  const shut = (z) => z > 0.4
  for (let i = 0; i < 12; i++) {
    const p = person(0.95, i * 0.52), at = p.group.position
    const player = { bones: Object.values(p.bones), named: p.bones, group: p.group, fitSleeves() {} }
    const faller = falling(player, { free: (x, z) => !shut(z), floor: () => 0 })
    assert.equal(faller.land(5, new Vector3(0, 0, 3)), 'crash')
    for (let k = 0; k < 720 && faller.down; k++) {
      p.stand()
      faller.pose(1 / 60, at)
      p.group.updateMatrixWorld(true)
    }
    assert.ok(!faller.down && !shut(at.z), 'ended at ' + at.z)
  }
})
