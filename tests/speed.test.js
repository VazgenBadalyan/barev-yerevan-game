import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { quarter, skylines, wallOf, within } from '../src/perfSight.js'
import { spotOf } from '../src/perfShadow.js'
import { Welcome } from '../src/perfFirst.js'
import { builder } from '../src/perfBuild.js'

const house = (x0, z0, x1, z1, top) => wallOf([{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }], top)
// The eye stands at 0, 1.7, 0 and looks along x. A street with one row of houses.
const front = house(20, -40, 34, 40, 15)
function from(eye, houses) {
  const sky = skylines()
  sky.look(0, Math.PI)
  sky.draw(...eye, houses)
  return (x0, y0, z0, x1, y1, z1) => sky.hides(x0, y0, z0, x1, y1, z1)
}

test('a yard behind a house is not drawn, the street in front of it is', () => {
  const hides = from([0, 1.7, 0], [front])
  assert.equal(hides(60, 0, -4, 64, 3, 4), true, 'a shed behind the house')
  assert.equal(hides(120, 0, -10, 130, 18, 10), true, 'a house of the same height further on')
  assert.equal(hides(10, 0, -4, 14, 3, 4), false, 'a car in the street')
  assert.equal(hides(19, 0, -4, 21, 3, 4), false, 'a door in the front wall')
  assert.equal(hides(21, 0, -4, 24, 3, 4), false, 'a shop room behind the window')
})
test('what looks over the roof or through a gap is drawn', () => {
  const hides = from([0, 1.7, 0], [front])
  assert.equal(hides(120, 0, -10, 130, 90, 10), false, 'a tower')
  assert.equal(hides(1500, 0, -300, 1600, 1600, 300), false, 'a mountain')
  const gap = from([0, 1.7, 0], [house(20, -40, 34, -3, 15), house(20, 3, 34, 40, 15)])
  assert.equal(gap(60, 0, -4, 64, 3, 4), false, 'a shed at the end of a passage')
  assert.equal(gap(60, 0, -34, 64, 3, -26), true, 'one beside the passage')
})
test('from a roof or a hill one sees over the houses', () => {
  const hides = from([0, 60, 0], [front])
  assert.equal(hides(120, 0, -10, 130, 18, 10), false)
})
test('somebody inside a house sees out of its windows', () => {
  const hides = from([27, 1.7, 0], [front])
  assert.equal(hides(60, 0, -4, 64, 3, 4), false)
})
test('a thing that begins beside the last house is drawn as a whole', () => {
  const hides = from([0, 1.7, 0], [front])
  // Seen at the edge of the house: one end is behind it, the other is free.
  assert.equal(hides(60, 0, 60, 62, 3, 200), false)
})
test('hidden means hidden: no line of sight ends on a thing that is left out', () => {
  // Chance streets, and rays through them as the honest way to find out.
  let seed = 7
  const chance = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  let left = 0
  for (let round = 0; round < 40; round++) {
    const houses = Array.from({ length: 25 }, () => {
      const a = chance() * Math.PI * 2,
        d = 14 + chance() * 200,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d
      return house(x - 4 - chance() * 14, z - 4 - chance() * 14, x + 4 + chance() * 14, z + 4 + chance() * 14, 4 + chance() * 26)
    }).filter((h) => !within(h.line, 0, 0, 1))
    const hides = from([0, 1.7, 0], houses)
    for (let k = 0; k < 60; k++) {
      const a = chance() * Math.PI * 2,
        d = 20 + chance() * 330,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        w = 0.5 + chance() * 8,
        h = 0.5 + chance() * 25
      if (!hides(x - w, 0, z - w, x + w, h, z + w)) continue
      left++
      // Corners and middle of the top, where it would show first.
      for (const [px, pz] of [[x - w, z - w], [x + w, z - w], [x - w, z + w], [x + w, z + w], [x, z]]) {
        let free = true
        for (let t = 0; t < 1 && free; t += 0.002) {
          const y = 1.7 + (h - 1.7) * t
          if (houses.some((q) => y < q.top && within(q.line, px * t, pz * t, 0))) free = false
        }
        assert.equal(free, false, `round ${round}: a thing at ${x.toFixed(1)}, ${z.toFixed(1)} can be seen`)
      }
    }
  }
  assert.ok(left > 400, 'and a good part of the city is left out: ' + left)
})
test('only houses within reach are asked for, and the list stays the same on the spot', () => {
  const near = house(30, 0, 40, 10, 9),
    far = house(3000, 0, 3010, 10, 9)
  const nearby = quarter([near, far])
  assert.deepEqual(nearby(0, 0), [near])
  assert.equal(nearby(1, 1), nearby(0, 0))
  assert.deepEqual(nearby(3000, 40), [far])
})

test('the place put back on the shadow picture covers the thing with some room', () => {
  const lens = new T.OrthographicCamera(-47, 47, 47, -47, 1, 260)
  lens.position.set(60, 90, 40)
  lens.lookAt(0, 0, 0)
  lens.updateMatrixWorld()
  const m = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(lens.projectionMatrix).multiply(lens.matrixWorldInverse)
  const centre = new T.Vector3(8, 1, -5),
    r = 1.66
  const [u0, v0, u1, v1] = spotOf(m.elements, ...centre, r, 94, 3072)
  for (let k = 0; k < 200; k++) {
    const p = new T.Vector3().setFromSphericalCoords(r, (k / 200) * Math.PI, k * 2.4).add(centre).applyMatrix4(m)
    assert.ok(p.x > u0 && p.x < u1 && p.y > v0 && p.y < v1)
  }
  assert.ok(u1 - u0 < 0.05, 'but not much more')
})

test('new programs come one per picture, close things at once and hidden ones last', () => {
  const door = new Welcome((m) => m.program)
  const draw = (list, { must = false, hidden = false, all = false } = {}) => {
    door.begin(all)
    const seen = list.filter((m) => door.ask(m, must, hidden)).length
    door.end()
    return seen
  }
  const plaster = {}
  const alike = (n) => Array.from({ length: n }, () => ({ program: plaster }))
  const special = (n) => Array.from({ length: n }, () => ({ program: {} }))
  const street = alike(200)
  let last = 0,
    pictures = 0
  while (last < 200 && pictures < 99) {
    const seen = draw(street)
    assert.ok(seen > last, 'those that were there stay, and more come')
    last = seen
    pictures++
  }
  assert.ok(pictures < 32, 'half a second for a street: ' + pictures)
  const mirror = special(12),
    came = []
  for (last = 0; last < 12; ) {
    const seen = draw(mirror)
    came.push(seen - last)
    last = seen
  }
  assert.deepEqual(came, [8, 1, 1, 1, 1])
  assert.equal(draw(special(9), { must: true }), 9, 'nothing close by may be missing')
  assert.equal(draw(special(900), { all: true }), 900, 'nor anything behind the title or after a jump')
  const yard = alike(3)
  assert.equal(draw(yard, { hidden: true }), 0, 'hidden things wait until it is calm')
  for (let k = 0; k < 4; k++) draw(street)
  assert.deepEqual([1, 2, 3, 4].map(() => draw(yard, { hidden: true })), [2, 1, 0, 0], 'and come two by two, each of them once')
})

test('far blocks are built in steps, one after the other, close ones at once', () => {
  const log = []
  let now = 0
  // Three steps of 6, 9 and 2 milliseconds.
  const steps = function* ({ i, j }) {
    log.push(`${i}/${j} ground`)
    now += 6
    yield
    log.push(`${i}/${j} walls`)
    now += 9
    yield
    log.push(`${i}/${j} trees`)
    now += 2
  }
  const create = builder(steps, 5, () => now)
  assert.equal(create({ i: 1, j: 0 }, false), false)
  // The player turned around: the block that was begun is finished first.
  assert.equal(create({ i: 5, j: 5 }, false), false)
  assert.equal(create({ i: 9, j: 9 }, true), true, 'the ground below the feet does not wait')
  assert.equal(create({ i: 5, j: 5 }, false), true)
  assert.deepEqual(log, ['1/0 ground', '1/0 walls', '9/9 ground', '9/9 walls', '9/9 trees', '1/0 trees'])
  log.length = 0
  create({ i: 5, j: 5 }, false)
  assert.equal(create({ i: 5, j: 5 }, true), true, 'nor does one that was begun')
  assert.deepEqual(log, ['5/5 ground', '5/5 walls', '5/5 trees'])
  assert.equal(create({ i: 6, j: 6 }, false), false)
  assert.equal(log.at(-1), '6/6 ground')
})
test('small steps share a frame, so a block does not take longer than it has to', () => {
  let now = 0,
    calls = 0
  const create = builder(function* () {
    for (let house = 0; house < 40; house++) {
      now += 0.5
      yield
    }
  }, 5, () => now)
  let longest = 0
  for (let done = false; !done; calls++) {
    const start = now
    done = create({ i: 0, j: 0 }, false)
    longest = Math.max(longest, now - start)
  }
  assert.ok(calls <= 5 && longest <= 5, `${calls} frames, ${longest} ms`)
})

test('a busy drive can postpone only two distant turns, even when the camera changes direction', () => {
  const log = []
  const create = builder(function* ({ i }) {
    try {
      log.push(i)
      yield
      log.push(i * 10)
    } finally {
      log.push(-i)
    }
  }, 0)
  const a = { i: 1, j: 1 }, b = { i: 2, j: 1 }
  const distant = () => true
  assert.equal(create.defer(undefined, distant), false)
  assert.equal(create.defer({ ...a, urgent: true }, distant), false)
  assert.equal(create.defer(a, () => false), false)
  assert.equal(create.defer(a, distant), true)
  assert.equal(create.defer(b, distant), true)
  assert.equal(create.defer(a, distant), false)
  assert.deepEqual(log, [])
  assert.equal(create(a, false), false)
  assert.equal(create.defer(b, distant), true)
  // The new request is far away but the unfinished block is now close.
  assert.equal(create.defer(b, m => m.i === 2), false)
  assert.equal(create(b, false), true)
  assert.deepEqual(log, [1, 10, -1])
  assert.equal(create.defer(b, distant), true)
  assert.equal(create.defer(b, distant), true)
  create.cancel()
  assert.equal(create.defer(b, distant), true)
  assert.equal(create(b, true), true)
  assert.deepEqual(log, [1, 10, -1, 2, 20, -2])
})
