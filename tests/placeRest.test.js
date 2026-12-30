import assert from 'node:assert/strict'
import test from 'node:test'
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial, Texture } from 'three'
import { placeRest, returns } from '../src/placeRest.js'

const heard = (thing) => {
  let count = 0
  thing.addEventListener('dispose', function gone() {
    count++
    thing.removeEventListener('dispose', gone)
  })
  return () => count
}
function city() {
  const common = new BoxGeometry(),
    commonPicture = new Texture(),
    pictures = [],
    rest = placeRest({ picture: (q) => pictures.push(q), every: 2, patience: 3 }),
    from = rest.begin(),
    group = new Group(),
    own = new BoxGeometry(),
    sign = new Texture(),
    wall = new Mesh(own, new MeshBasicMaterial({ map: sign })),
    lamps = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial({ map: commonPicture }), 3),
    bench = new Mesh(common, wall.material)
  group.add(wall, lamps, bench)
  rest.add(group, from)
  const look = (times) => {
    for (let i = 0; i < times; i++) rest.look()
  }
  return { rest, common, commonPicture, pictures, group, own, sign, lamps, look, went: [own, lamps, lamps.geometry, common].map(heard) }
}

test('A place that is out of sight for a while leaves the graphics card, with its signs', () => {
  const { group, look, went, pictures, sign } = city()
  look(20)
  assert.deepEqual(went.map((q) => q()), [0, 0, 0, 0])
  group.visible = false
  look(5)
  assert.deepEqual(went.map((q) => q()), [0, 0, 0, 0])
  look(3)
  assert.deepEqual(went.map((q) => q()), [1, 1, 1, 0], 'and never a shape that others share')
  assert.deepEqual(pictures, [sign])
})

test('Somebody who comes back in time finds it as it was', () => {
  const { group, look, went, pictures } = city()
  group.visible = false
  look(5)
  group.visible = true
  look(2)
  group.visible = false
  look(5)
  assert.deepEqual([...went.map((q) => q()), pictures.length], [0, 0, 0, 0, 0])
})

test('It rests again after every visit, and only once in between', () => {
  const { group, look, pictures } = city()
  for (let visit = 1; visit < 4; visit++) {
    group.visible = false
    look(40)
    assert.equal(pictures.length, visit)
    group.visible = true
    look(4)
  }
})

test('Whoever leaves the city makes room at once, and what was in sight is there on the way back', () => {
  const { rest, group, look, went, pictures, sign } = city()
  rest.now()
  assert.deepEqual([...went.map((q) => q()), pictures.length], [0, 0, 0, 0, 0])
  group.visible = false
  look(1)
  rest.now()
  assert.deepEqual(went.map((q) => q()), [1, 1, 1, 0])
  assert.deepEqual(pictures, [sign])
  // Once is enough, until somebody has been there again.
  rest.now()
  look(20)
  assert.equal(pictures.length, 1)
  group.visible = true
  look(1)
  group.visible = false
  rest.now()
  assert.equal(pictures.length, 2)
})

test('A place inside a hidden one rests as well', () => {
  const { group, look, went } = city(),
    outer = new Group().add(group)
  outer.visible = false
  look(8)
  assert.equal(went[0](), 1)
})

test('What only lives on the graphics card stays there', () => {
  const g = new BoxGeometry()
  assert.equal(returns(g), true)
  g.attributes.normal.array = new Float32Array(0)
  assert.equal(returns(g), false)
  assert.equal(returns(new BufferGeometry()), false)
  const watched = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3))
  watched.addEventListener('dispose', () => {})
  assert.equal(returns(watched), true)
  watched.addEventListener('dispose', () => {})
  assert.equal(returns(watched), false, 'somebody else takes this for its end')
})

test('A short look between two counts starts the wait anew, also when a reflection leaves the place out', () => {
  const { group, look, went } = city()
  const pass = (seen) => {
    group.visible = seen
    look(1)
  }
  // Every second picture is a reflection without it, and those are the ones that count.
  for (let i = 0; i < 20; i++) [true, false].forEach(pass)
  assert.equal(went[0](), 0)
  group.visible = false
  look(7)
  assert.equal(went[0](), 1)
  // Away for longer, then back for a single picture that is not counted.
  look(5)
  group.visible = true
  look(1)
  group.visible = false
  let again = 0
  group.children[0].geometry.addEventListener('dispose', () => again++)
  look(8)
  assert.equal(again, 1)
})
