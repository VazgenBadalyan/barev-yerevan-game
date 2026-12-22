import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { linkKochari } from '../src/kochariLine.js'
import { kochariStep } from '../src/kochari.js'

// Performers aren't in lateral order. The dhol player has both hands on the drum.
test('five pairs stay linked through the dipped, turning and stamping beats', () => {
  const floor = new Group()
  floor.position.set(2, 0.2, 8)
  floor.rotation.y = .27
  const group = [0, -1, 1, -2, 3, -3, 2].map((x, i) => {
    const body = new Group(), chest = new Group()
    floor.add(body)
    body.add(chest)
    body.scale.setScalar(.95 + (i % 4) * .019)
    body.rotation.y = -.082 * x
    const rig = { group: body, bones: { Chest: chest } }
    const grips = {}
    const target = side => (u, v, w) => {
      const local = new Vector3(u, v - .35, w + .024)
      grips[side] = floor.worldToLocal(chest.localToWorld(local))
    }
    return { x, drum: i === 4, rig, left: target('left'), right: target('right'), grips }
  })
  const join = linkKochari(group)
  const line = group.filter(d => !d.drum).sort((a, b) => a.x - b.x)
  for (let j = 0; j < 240; j++) {
    const rhythm = kochariStep(j / 30)
    for (const [i, d] of group.entries()) {
      const { group: body, bones: { Chest: chest } } = d.rig
      const sway = Math.sin(j / 6 + i * .03)
      body.position.set(d.x + rhythm.shift + .1 * sway, rhythm.hop, 4.39 - .046 * d.x ** 2 + rhythm.forward)
      chest.position.y = 1.28 - .07 * rhythm.dip
      chest.rotation.set(.1 * rhythm.dip, .11 * sway, -.06 * sway)
      d.height = body.position.y + chest.position.y * body.scale.y
    }
    join()
    for (const [i, a] of line.slice(0, -1).entries()) {
      const b = line[i + 1]
      const gap = a.grips.left.distanceTo(b.grips.right)
      assert.ok(gap < .036 && gap > .035)
      const middle = a.grips.left.clone().lerp(b.grips.right, .5)
      assert.ok(Math.abs(middle.x - (a.rig.group.position.x + b.rig.group.position.x) / 2) < .0001)
    }
    assert.equal(line[0].grips.right, undefined)
    assert.equal(line.at(-1).grips.left, undefined)
    assert.deepEqual(group[4].grips, {})
  }
})
