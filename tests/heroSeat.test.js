// Our player at the wheel of the Niva: hands on the rim, arms not longer than they are.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { figure } from '../src/peopleBody.js'
import { heroSeat } from '../src/heroSeat.js'
import { nivaWheel } from '../src/niva.js'

const above = { Spine: 'Hips', Chest: 'Spine', Head: 'Chest', UpperArm: 'Chest', LowerArm: 'UpperArm', Hand: 'LowerArm', Fingers: 'Hand', Tips: 'Fingers', UpperLeg: 'Hips', LowerLeg: 'UpperLeg', Foot: 'LowerLeg', Toes: 'Foot' }
function skeleton() {
  const { joints } = figure('hero'), root = new T.Group(), named = {}
  for (const [name, at] of Object.entries(joints)) (named[name] = new T.Bone()).position.fromArray(at)
  for (const [name, b] of Object.entries(named)) {
    const [part, side] = name.split('_'), up = above[part] && (named[above[part] + '_' + side] ? above[part] + '_' + side : above[part])
    if (up) b.position.sub(new T.Vector3().fromArray(joints[up]))
    ;(up ? named[up] : root).add(b)
  }
  return { root, named }
}

test('the player sits at the wheel of the Niva with both hands on the rim', () => {
  const { root, named } = skeleton()
  heroSeat({ root, named })
  const at = (name) => named[name].getWorldPosition(new T.Vector3()), [x, y, z] = nivaWheel
  for (const [side, s] of [['_L', 1], ['_R', -1]]) {
    const hand = at('Hand' + side), elbow = at('LowerArm' + side), shoulder = at('UpperArm' + side)
    assert.ok(hand.distanceTo(new T.Vector3(x + s * 0.175, y, z - 0.08)) < 0.05, `hand ${side} ${hand.toArray().map((q) => q.toFixed(2))}`)
    assert.ok(elbow.y < shoulder.y && Math.abs(elbow.x - x) < 0.36, 'the elbow hangs down, inside the door')
    assert.ok(at('LowerLeg' + side).y < y - 0.1 && at('Foot' + side).y > 0.2, 'knees under the wheel, feet above the floor')
  }
  const head = at('Head')
  assert.ok(head.y > y + 0.1 && head.y < 1.4 && head.z < z - 0.3, 'the head is below the roof and behind the wheel')
})
