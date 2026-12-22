import {
  musicDoor,
  musicSteps,
  musicBase,
  atMusic,
  recital,
  schoolView,
  youthView,
  posterView,
} from '../src/moskovyanPlan.js'
import { walkingLeg } from '../src/driveRoute.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  artsWalk,
  moskovyan,
  pins,
  distance,
  insidePolygon,
  east,
  south,
} from '../src/streets.js'
import { museumShops, museumSites } from '../src/museumPlan.js'
import { museumHouse, museumFace } from '../src/museumHomes.js'
import { ground } from '../src/terrain.js'
import { monuments, artists, easels, marketWalkers } from '../src/museumPlan.js'
import { frame } from '../src/sites.js'
import { civicIds } from '../src/civicPlan.js'
import { checkFront } from './checkFront.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name, y = ground(path[0].x, path[0].z)) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.093) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n,
        h = ground(x, z, y)
      const here = name + ' at ' + [x - east, z - south, h]
      assert.ok(!net.solid(x, z, h) && !net.contact(x, z, 0.452, h), here)
      assert.ok(Math.abs(h - y) < 0.325, here)
      y = h
    }
  }
  return y
}
test('museum district houses use their mapped fronts and recorded levels', () => {
  let count = 0
  for (const b of net.blocks) {
    const plan = museumHouse(b.id, b.profile, b.h)
    if (!plan || civicIds.has(b.id)) continue
    count++
    if (b.profile.floors) assert.equal(plan.floors, b.profile.floors)
    checkFront(b, (id, primary, w) => museumFace(plan, primary, w))
  }
  assert.ok(count > 350)
})
test('four museum district buildings face outwards from their original walls', () => {
  assert.equal(museumSites.length, 4)
  for (const q of museumSites) {
    const pieces = net.blocks.filter((b) => b.id === q.id)
    for (const b of pieces) assert.equal(b.h, q.height, q.name)
    const site = frame(east + q.x, south + q.z, q.angle)
    for (const sign of [-1, 1]) {
      const p = site.world(0, 0.674 * sign)
      assert.equal(
        pieces.some((b) => insidePolygon(b.pts, p.x, p.z)),
        sign < 0,
        q.name,
      )
    }
  }
})
test('the Cascade connects to Moskovyan, the painters’ market and cafe doors', () => {
  const stops = [...artsWalk, ...moskovyan]
  assert.equal(stops.length, 77)
  assert.ok(moskovyan.some(q => q.name === 'Moskovyan 35' && q.id === 1013678619))
  for (const q of stops) {
    const p = q.lookout || q.walk.at(-1)
    const anchor = q.curb || (q.viaView ? p : q.entrance) || q.walk[0]
    const drop = net.nearest(anchor.x, anchor.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    const path = q.entrance ? (q.viaView ? [p, q.entrance] : [q.entrance, p]) : q.walk
    clear([drop, ...path], q.name)
    if (q.cafe && !q.cafe.craft) {
      assert.ok(q.cafe.items.length >= 2)
      assert.ok(distance(q.cafe, q.entrance ?? q.walk.at(-1)) < 0.01)
    }
  }
  for (const q of museumShops)
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
})

test('statues and easels block movement but leave the market aisle clear', () => {
  assert.equal(monuments.length, 5)
  for (const q of monuments) {
    const { x, z } = q.site.world(0, 0)
    assert.ok(net.solid(x, z, ground(x, z)), q.name)
  }
  assert.equal(easels.length, 16)
  for (const easel of easels) {
    const { x, z } = artists.site.world(easel.x, easel.z)
    assert.ok(net.solid(x, z, ground(x, z)))
  }
  clear([artists.site.world(0, 3.3), artists.site.world(0, 27)], 'Market aisle')
  assert.equal(artsWalk[0].walk[0], artsWalk[0].lookout)
  assert.equal(artsWalk[0].walk.at(-1), artsWalk[9].walk.at(-1))
  assert.equal(artsWalk[10].cafe.craft, 'saryan')
})

test('market shoppers use valid resident models and stay on the open path', () => {
  for (const [id, x, z, u, v, speed] of marketWalkers) {
    assert.ok(Number.isInteger(id) && id >= 0 && id < 7 && speed > 0)
    clear([artists.site.world(x, z), artists.site.world(u, v)], 'Market shoppers')
  }
})

test('following the Cascade art walk keeps the next crossing ahead of you', () => {
  const { walk, curb } = artsWalk[0]
  const drop = net.nearest(curb.x, curb.z, true)
  for (let i = 0; i < walk.length - 1; i++) {
    const leg = walkingLeg(walk[i], drop, walk)
    assert.equal(leg[1], walk[i + 1], String(i))
    assert.equal(leg.at(-1), artsWalk[9].walk.at(-1))
  }
})

test('Moskovyan visit points reach the theatre and the piano lesson on the curved school steps', () => {
  for (const s of [schoolView, recital, youthView, posterView]) assert.ok(moskovyan.includes(s))
  assert.ok(atMusic(recital.lookout))
  assert.ok(!atMusic(schoolView.lookout))
  let prev = 0
  for (const step of musicSteps) {
    const p = musicDoor.world(0, (prev + step.end) / 2)
    assert.ok(!net.solid(p.x, p.z))
    assert.ok(Math.abs(ground(p.x, p.z) - musicBase - step.top) < 0.006)
    prev = step.end
  }
  const p = musicDoor.world(0, -0.55)
  assert.ok(net.solid(p.x, p.z))
})
