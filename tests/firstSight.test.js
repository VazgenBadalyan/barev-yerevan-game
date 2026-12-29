import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { BoxGeometry, Mesh, MeshStandardMaterial, PerspectiveCamera } from 'three'
import { firstSight, solid } from '../src/firstSight.js'

function chip() {
  const drawn = [], programs = [], known = new Set()
  let target = null
  const gl = { createQuery: () => ({}), isContextLost: () => false, beginQuery() {}, endQuery() {}, deleteQuery() {}, getQueryParameter: () => true }
  const renderer = {
    getContext: () => gl, getRenderTarget: () => target, setRenderTarget: (q) => (target = q), clear() {}, info: { programs },
    render: (world) => world.children.forEach((q) => (q.onBeforeRender(), drawn.push(q.material), q.onAfterRender())),
    compile: (things) => things.traverse((q) => known.has(q.material) || (known.add(q.material), programs.push({ of: q.material }))),
  }
  return { renderer, drawn, programs }
}
const thing = (cut) => {
  const q = new Mesh(new BoxGeometry(), new MeshStandardMaterial())
  if (cut) q.material.userData.cut = cut
  return q
}

test('The ground is drawn with its openings, because one looks into them', () => {
  const { renderer, drawn, programs } = chip(), sight = firstSight(renderer, () => 0)
  const cut = 'if(length(streetUV)<3.)discard;', ground = thing(cut), house = thing()
  assert.equal(sight.prepare([house]).length, 0)
  assert.equal(sight.prepare([ground, house]).length, 1, 'its program is asked for early')
  const look = sight.look([house], new PerspectiveCamera(), 10, { all: [ground, house] })
  let last
  do last = look.next()
  while (!last.done)
  assert.deepEqual([...last.value.seen], [house])
  const open = drawn.filter((m) => m.fragmentShader.includes(cut))
  assert.equal(open.length, 2, 'on both sheets')
  assert.equal(open[0], programs[0].of)
  assert.match(open[0].vertexShader, /varying vec2 streetUV;[^]*streetUV = \(modelMatrix \* at\)\.xz;\s*}$/)
})

test('What cuts itself out in a way of its own hides nothing', () => {
  assert.equal(solid(thing()), true)
  assert.equal(solid(thing('if(false)discard;')), true)
  assert.equal(solid(thing(true)), false)
})
