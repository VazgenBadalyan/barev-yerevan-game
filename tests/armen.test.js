import { dinnerPerformance } from '../src/armenPerformance.js'
import { dialogue } from '../src/lavashDialogue.js'
import { readFileSync } from 'node:fs'

import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import * as T from 'three'
import { arms, bendArm, seatedPose, tableFrame } from '../src/armenArms.js'
import { dress, wardrobe } from '../src/armenShirt.js'

const V = (...args) => new T.Vector3(...args)

// Reproduce the seated hierarchy without loading the outdoor scene or WebGL.
function rig() {
  const group = new T.Group(),
    bones = {}
  group.scale.setScalar(0.944)
  group.position.y = 0.038
  const root = new T.Group()
  group.add(root)
  root.position.y = 0.597 / group.scale.y
  let parent = root
  for (const [name, h, z] of [
    ['Hips', -0.065, -0.025],
    ['Spine', 0.175, -0.001],
    ['Chest', 0.24, 0.002],
    ['Head', 0.282, 0.014],
  ]) {
    const bone = new T.Bone()
    bone.position.set(0, h, z)
    parent.add(bone)
    parent = bones[name] = bone
  }
  const outfit = new T.Group()
  outfit.position.set(0, -0.35, 0.024)
  bones.Chest.add(outfit)
  return { bones, root, group, outfit }
}

test('Armen leans without sliding either wrist or moving the plate', () => {
  const r = rig()
  for (const lean of [0, 0.07, 0.112, 0.18]) {
    r.bones.Spine.rotation.set(lean, 0, -0.036)
    r.bones.Chest.rotation.set(0.053, 0.102, 0.008)
    const { tableQ, toChest, mouth } = tableFrame(r, r.outfit)
    const plate = V(-0.054, 0.904, 0.428),
      left = V(0.357, 0.842, 0.343),
      right = V(-0.331, 0.844, 0.268)
    const pose = seatedPose({
      lift: 0,
      rest: 1,
      gesture: 0,
      nod: 0,
      tableQ,
      mouth,
      plate: toChest(...plate),
      leftRest: toChest(...left),
      rightRest: toChest(...right),
    })
    for (const [actual, expected] of [
      [pose.left, left],
      [pose.right, right],
      [pose.knot, plate],
    ]) {
      assert.ok(r.outfit.localToWorld(actual.clone()).distanceTo(expected) < 1e-7)
    }
    assert.ok(
      r.outfit.getWorldQuaternion(new T.Quaternion()).multiply(pose.foodQ).angleTo(new T.Quaternion()) < 1e-6,
    )
  }
})

test('both elbows remain in reach and the khinkali stays between the fingertips', () => {
  const r = rig()
  for (let i = 0; i <= 50; i++) {
    const u = i / 50
    r.bones.Spine.rotation.x = 0.051 + 0.065 * u
    r.bones.Chest.rotation.y = -0.076 * u
    r.bones.Head.rotation.x = 0.128 * u
    const { tableQ, toChest, mouth } = tableFrame(r, r.outfit)
    for (const [lift, rest, gesture] of [
      [u, 0, 0],
      [0, u, 1],
      [0, 1, u],
    ]) {
      const pose = seatedPose({
        lift,
        rest,
        gesture,
        nod: Math.sin(i),
        tableQ,
        mouth,
        plate: toChest(-0.054, 0.904, 0.428),
        leftRest: toChest(0.357, 0.842, 0.343),
        rightRest: toChest(-0.331, 0.844, 0.268),
      })
      if (!rest) {
        const grip = V(0.046, -0.04, 0.134).applyQuaternion(pose.rightQ).add(pose.right)
        assert.ok(grip.distanceTo(pose.knot) < 1e-7)
      }
      for (const [wrist, side] of [
        [pose.right, -1],
        [pose.left, 1],
      ]) {
        const shoulder = V(0.194 * side, 0.53, -0.032)
        const elbow = bendArm(shoulder, wrist, side)
        assert.ok(Math.abs(shoulder.distanceTo(elbow) - 0.3) < 1e-6)
        assert.ok(Math.abs(elbow.distanceTo(wrist) - 0.275) < 1e-6)
        assert.ok(elbow.y < shoulder.y)
      }
    }
  }
})

test('the shirt, turning wrists and finger morphs produce valid geometry', () => {
  const m = wardrobe(),
    model = dress(new T.Group(), m),
    update = arms(model, m)
  for (const lift of [1, 0.5, 0]) {
    update(
      seatedPose({
        lift,
        rest: 1 - lift,
        gesture: 1 - lift,
        nod: 0.5,
        mouth: V(0, 0.72, 0.104),
        leftRest: V(0.35, 0.23, 0.35),
        rightRest: V(-0.33, 0.23, 0.27),
        plate: V(-0.054, 0.29, 0.428),
      }),
    )
    model.traverse((o) => {
      if (!o.isMesh) return
      const g = o.geometry
      for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite))
      for (const a of Object.values(g.morphAttributes).flat()) {
        assert.equal(a.count, g.attributes.position.count)
        assert.ok(a.array.every(Number.isFinite))
      }
      if (g.index) assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
    })
  }
})

test('the bite continues on approach and releasing the camera never respawns food', () => {
  const act = dinnerPerformance()
  const before = act(0.016, -1, true, 0),
    start = act(0.016, 0, true, 0)
  assert.equal(before.lift, start.lift)
  const catchPose = act(0.016, 2.27, true, 0)
  assert.equal(catchPose.lift, 1)
  assert.equal(catchPose.catchBroth, 1)
  const leaving = act(0.016, -1, true, 0)
  assert.ok(Math.abs(leaving.k - catchPose.k - 0.016) < 1e-5)
  let idle
  for (let i = 0; i < 800; i++) idle = act(0.016, -1, true, 0)
  assert.equal(idle.eaten, 1)
  assert.equal(idle.rest, 1)
  assert.equal(idle.gesture, 0)
  assert.equal(act(0.016, -1, false, 0).eaten, 0)
})
test('the host turns the palm towards the splash and keeps both arms within reach', () => {
  const r = rig(),
    act = dinnerPerformance()
  const last = {}
  for (let i = 0; i <= 480; i++) {
    const a = act(1 / 60, i / 60, true, 0)
    r.bones.Spine.rotation.x = 0.128 + 0.101 * a.lift - 0.054 * a.recoil
    r.bones.Chest.rotation.x = 0.052 + 0.044 * a.lift
    const { tableQ, toChest, mouth } = tableFrame(r, r.outfit)
    const p = seatedPose({
      ...a,
      tableQ,
      mouth,
      plate: toChest(-0.054, 0.904 - 0.039 * a.eaten, 0.428),
      leftRest: toChest(0.349, 0.842, 0.401),
      rightRest: toChest(-0.326, 0.844, 0.358),
    })
    for (const side of [-1, 1]) {
      const wrist = side === 1 ? p.left : p.right,
        shoulder = V(0.194 * side, 0.53, -0.032)
      const e = bendArm(shoulder, wrist, side)
      assert.ok(Math.abs(e.distanceTo(wrist) - 0.275) < 1e-5)
      if (last[side]) assert.ok(last[side].distanceTo(wrist) < 0.026)
      last[side] = wrist
    }
    if (a.catchBroth > 0.99) assert.ok(V(0, -1, 0).applyQuaternion(p.leftQ).y > 0.9)
  }
})
test('six dialogue cues have local audio and translated captions', () => {
  assert.equal(Object.keys(dialogue).length, 6)
  for (const [key, [caption, t]] of Object.entries(dialogue)) {
    assert.ok(caption.length > 0 && t > 1)
    assert.ok(readFileSync(new URL('../public/voice/' + key + '.mp3', import.meta.url)).length > 9000)
  }
})
