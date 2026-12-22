import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { splashPose, sleeveWeights, canLift } from '../src/sleeves.js'
import { updateLights, bindLamps, drivingLight, lightsChanged } from '../src/streetLighting.js'
import { evening } from '../src/squareShow.js'

function readMesh(n) {
  const data = readFileSync(new URL('../public/models/local-' + n + '.glb', import.meta.url))
  const length = data.readUInt32LE(12)
  const json = JSON.parse(data.subarray(20, 20 + length))
  const mesh = json.meshes[0].primitives[0]
  function attribute(k) {
    const a = json.accessors[k],
      v = json.bufferViews[a.bufferView]
    const start = data.byteOffset + 28 + length + (v.byteOffset || 0) + (a.byteOffset || 0)
    const type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
    return new type(data.buffer, start, a.count * (a.type === 'VEC3' ? 3 : 1))
  }
  return [new T.BufferAttribute(attribute(mesh.attributes.POSITION), 3), attribute(mesh.indices)]
}
test('free sleeves move with the wrists without collecting trouser vertices on any resident scan', () => {
  for (const [style, id] of [23, 40, 30, 12, 15, 43, 41, 20, 21, 34].entries()) {
    const [v, index] = readMesh(id)
    const weights = sleeveWeights(style, v, index)
    let left = 0,
      right = 0
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        w = weights[i]
      assert.ok(w >= 0 && w <= 1)
      if (Math.abs(x) < 0.15 && y < 0.22) assert.equal(w, 0)
      if (style === 0 && (x > 0 || y > 0.12)) assert.equal(w, 0)
      if (y < 0 && w > 0.99) x > 0 ? left++ : right++
    }
    if (canLift(style)) assert.ok(left > 20 && right > 20, 'missing hand ' + id)
    if (style === 0) assert.equal(left, 0)
  }
})
test('the white blouse does not raise a welded sleeve, free arms shield the face and settle', () => {
  for (const style of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    for (const t of [0, 0.1, 0.25, 0.44, 0.78, 1.43, 1.8]) {
      const bones = Object.fromEntries(
        ['Spine', 'Chest', 'Head', 'UpperArm_R', 'LowerArm_R', 'UpperArm_L', 'LowerArm_L'].map((name) => [
          name,
          new T.Bone(),
        ]),
      )
      splashPose({ bones, canLift: canLift(style), expression: new T.Vector2() }, 1.8 - t)
      if (t === 0.25) assert.ok(bones.Head.rotation.x > 0.23)
      for (const [key, b] of Object.entries(bones)) {
        if (t === 0 || t === 1.8 || (!canLift(style) && key.includes('Arm')))
          assert.ok(b.quaternion.angleTo(new T.Quaternion()) < 1e-6)
      }
      if (t === 0.78 && canLift(style)) assert.ok(bones.LowerArm_R.rotation.x < -1)
    }
  }
})
test('headlights follow the chassis, turn off on foot and avoid adding lights when switching cars', () => {
  const scene = new T.Scene(),
    update = drivingLight(scene)
  const car = { pos: new T.Vector3(25, 2, -13), group: new T.Group() }
  car.group.rotation.set(0.13, 1.8, -0.05)
  evening.value = 1
  update(car)
  const lamp = scene.children.find((o) => o.isSpotLight)
  assert.ok(lamp.intensity > 100)
  const relative = lamp.target.position
    .clone()
    .sub(car.pos)
    .applyQuaternion(car.group.quaternion.clone().invert())
  assert.ok(Math.abs(relative.z - 14) < 1e-6 && relative.y < 0)
  update(null)
  assert.equal(lamp.intensity, 0)
  evening.value = 0
  update(car)
  assert.equal(lamp.intensity, 0)
  assert.equal(scene.children.length, 2)
})
test('lamp spill covers the pavement across tile seams and drops out when a tile unloads', () => {
  const s = { uniforms: {} }
  bindLamps(s)
  const field = s.uniforms.lightField.value
  const p = { x: 0, z: 0 }
  evening.value = 1
  const tiles = new Map([[1, { lamps: [p] }]])
  updateLights(p, tiles)
  const i = 128 * 256 + 128,
    version = field.version
  assert.ok(field.image.data[i] > 200 && field.image.data[i - 3] > 0)
  assert.equal(field.image.data[i + 11], 0)
  updateLights({ x: 12, z: 17 }, tiles)
  assert.equal(field.version, version)
  tiles.clear()
  lightsChanged()
  updateLights(p, tiles)
  assert.equal(field.image.data[i], 0)
  evening.value = 0
})
