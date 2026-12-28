import test from 'node:test'
import assert from 'node:assert/strict'
import { Bone, Vector3 } from 'three'
import { gaitHeight, gaitMix, gaitPose, gaitStride } from '../src/runMotion.js'

// Joint offsets of the hero, from hero.js. Hips, trunk and head, arms, legs.
const parent = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14]
const rest = [
  [0, -0.067, -0.038], [0, 0.144, -0.028], [0, 0.377, -0.032], [0, 0.657, -0.013],
  [0.205, 0.534, -0.034], [0.262, 0.248, -0.054], [0.285, -0.005, -0.013],
  [-0.205, 0.534, -0.034], [-0.262, 0.248, -0.054], [-0.285, -0.005, -0.013],
  [0.099, -0.079, -0.035], [0.114, -0.483, -0.026], [0.119, -0.85, -0.051],
  [-0.099, -0.079, -0.035], [-0.114, -0.483, -0.026], [-0.119, -0.85, -0.051],
].map((p) => new Vector3(...p))
function skeleton() {
  const bones = rest.map(() => new Bone())
  bones.forEach((b, i) => {
    b.position.copy(rest[i])
    if (parent[i] >= 0) {
      b.position.sub(rest[parent[i]])
      bones[parent[i]].add(b)
    }
  })
  return bones
}
const frames = (name, n = 160) =>
  Array.from({ length: n }, (_, i) => {
    const bones = skeleton()
    gaitPose(name, bones, i / n, 1)
    bones[0].updateMatrixWorld(true)
    const y = gaitHeight(name, i / n)
    const shoes = [12, 15].map((l) => {
      const at = (z) => new Vector3(0, -0.096, z).applyMatrix4(bones[l].matrixWorld)
      const heel = at(-0.067), toe = at(0.239)
      return { low: y + Math.min(heel.y, toe.y), z: at(0.15).z }
    })
    const up = new Vector3(0, 1, 0).transformDirection(bones[2].matrixWorld)
    return { bones, y, shoes, lean: Math.atan2(up.z, up.y) }
  })
const gaits = [['walk', 2.2], ['brisk', 3.86], ['jog', 5], ['sprint', 7.5]]

test('shoes on the ground travel back at the speed of the run', () => {
  for (const [name, speed] of gaits) {
    const all = frames(name), step = gaitStride(speed) / all.length
    let on = 0, off = 0
    for (let i = 1; i < all.length; i++)
      for (const side of [0, 1]) {
        const a = all[i - 1].shoes[side], b = all[i].shoes[side]
        assert.ok(b.low > -0.03)
        if (a.low > 0.004 || b.low > 0.004) continue
        on++
        if (Math.abs(a.z - b.z - step) > step * 0.2) off++
      }
    assert.ok(on > 20 && off < on * 0.15, `${name}: ${off} of ${on} slip`)
  }
})
test('walking always keeps a foot down, running leaves the ground', () => {
  const airborne = (name) => frames(name).filter((f) => f.shoes.every((s) => s.low > 0.02)).length
  assert.equal(airborne('walk'), 0)
  assert.equal(airborne('brisk'), 0)
  assert.ok(airborne('jog') > 20 && airborne('sprint') > 20)
})
test('he stays upright', () => {
  for (const [name] of gaits) {
    const all = frames(name), mean = all.reduce((sum, f) => sum + f.lean, 0) / all.length
    assert.ok(mean > 0 && mean < 0.25, name + ' leans ' + mean)
  }
})
for (const [gait, least] of [['jog', 12], ['brisk', 4]]) test('the body stays calm at a ' + gait + ', and he looks ahead', () => {
  const all = frames(gait), range = (of) => {
    const list = all.map(of)
    return Math.max(...list) - Math.min(...list)
  }
  const ahead = (bone) => (f) => {
    const v = new Vector3(0, 0, 1).transformDirection(f.bones[bone].matrixWorld)
    return (Math.atan2(v.x, v.z) * 180) / Math.PI
  }
  assert.ok(range(ahead(2)) > least && range(ahead(2)) < 25, 'the chest turns ' + range(ahead(2)))
  assert.ok(range(ahead(3)) < 5)
  assert.ok(range((f) => f.y) < 0.06)
  assert.ok(range((f) => new Vector3().setFromMatrixPosition(f.bones[3].matrixWorld).x) < 0.06)
})
test('W walks briskly, a light push of the stick strolls, Shift sprints, and the loops close without a jolt', () => {
  assert.deepEqual(gaitMix(3.86), { walk: 1, brisk: 1, jog: 0, sprint: 0 })
  assert.deepEqual(gaitMix(2.2), { walk: 1, brisk: 0, jog: 0, sprint: 0 })
  assert.deepEqual(gaitMix(7.5), { walk: 1, brisk: 1, jog: 1, sprint: 1 })
  for (const [name] of gaits) {
    const all = frames(name)
    all.forEach((f, i) => {
      const last = all.at(i - 1)
      f.bones.forEach((b, j) => assert.ok(b.quaternion.angleTo(last.bones[j].quaternion) < 0.2))
      assert.ok(Math.abs(f.y - last.y) < 0.012)
    })
  }
})
test('no weight, no change', () => {
  const bones = skeleton()
  for (const [name] of gaits) gaitPose(name, bones, 0.6, 0)
  for (const b of bones) assert.equal(b.quaternion.w, 1)
})
