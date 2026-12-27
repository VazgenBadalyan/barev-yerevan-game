import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Mesh } from 'three'
import { whenNear } from '../src/whenNear.js'

function place() {
  const group = new Group()
  let built = 0
  whenNear(group, () => {
    built++
    group.add(new Mesh())
  })
  return { group, built: () => built }
}

test('A far place is built when it is shown for the first time, and only once', () => {
  const { group, built } = place()
  assert.equal(group.visible, false)
  group.visible = false
  assert.deepEqual([built(), group.children.length], [0, 0])
  group.visible = true
  assert.deepEqual([group.visible, built(), group.children.length], [true, 1, 1])
  group.visible = false
  group.visible = true
  assert.equal(built(), 1)
})

test('A place can be prepared before somebody sees it, and finished afterwards', () => {
  const { group, built } = place(), seen = []
  group.userData.finish = () => seen.push(group.children.length)
  group.userData.arrive()
  assert.deepEqual([group.visible, built(), seen], [false, 1, [1]])
  group.visible = true
  assert.deepEqual([built(), seen], [1, [1]])
})

test('Nobody walks into an empty place while it hides', () => {
  const { group } = place(), root = new Group().add(group)
  let seen = 0
  root.traverseVisible(() => seen++)
  assert.equal(seen, 1)
  group.visible = true
  seen = 0
  root.traverseVisible(() => seen++)
  assert.equal(seen, 3)
})
