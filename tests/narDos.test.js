import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, distance, east, south } from '../src/streets.js'
import { ground } from '../src/terrain.js'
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

import { narDos, narHeights, stairs, parking75 } from '../src/narDosPlan.js'
import { narApartments, narGates } from '../src/narDosHomes.js'
import { storeFrame as f, shoppingBasket, shopLevel, groceries, storePoint } from '../src/cityShopPlan.js'
import { printHouse } from '../src/southernBlocks.js'
import { civicIds } from '../src/civicPlan.js'

test('Nar-Dos and its lanes keep their plot records, street walls and building assignments', () => {
  const plots = net.blocks.filter((b) => ['n', 'v'].includes(b.profile?.southPlot?.[0]))
  assert.equal(plots.length, 263)
  const streets = ['Nar-Dos Street', 'Nar-Dos Street 1st lane', 'Nar-Dos Street 2nd lane']
  assert.deepEqual(
    streets.map((s) => plots.filter((b) => b.profile.en === s).length),
    [129, 51, 18],
  )
  const assignments = new Set([...narHeights.keys(), ...narGates.keys(), ...narApartments.keys()])
  assert.equal(assignments.size, 38)
  for (const b of plots) {
    const { profile: p, id, h } = b
    assignments.delete(id)
    if (narHeights.has(id)) {
      assert.ok(civicIds.has(id))
      assert.equal(h, narHeights.get(id))
    }
    if (civicIds.has(id)) continue
    const house = printHouse(id, p, h)
    assert.equal(house.edges.length, b.pts.length)
    if (p.floors) assert.equal(house.floors, p.floors)
    if (narApartments.has(id)) assert.equal(house.style, 'narBlock')
    if (narGates.has(id)) assert.equal(house.paint, narGates.get(id)[1])
  }
  assert.deepEqual([...assignments], [])
})

test('Every Nar-Dos stop has a two-way road route and a clear walk from the road', () => {
  assert.equal(narDos.length, 48)
  for (const q of narDos) {
    const a = q.walk[0],
      d = net.nearest(a.x, a.z, false)
    assert.ok(net.route(pins[2], d).length && net.route(d, pins[2]).length, q.name)
    clear([d, ...q.walk], q.name)
  }
  for (const { f, rise, run, depth, count } of stairs) {
    for (let i = 0; i < count; i++) {
      const p = f.world(0, depth - run * (i + 0.5))
      assert.equal(ground(p.x, p.z), rise * (i + 1))
    }
  }
})
test('Nar-Dos 75 has clear parking, stairs, a pedestrian entrance and aisles to the four displays and till', () => {
  for (const [x, z] of parking75) {
    const p = f.world(x, z)
    assert.ok(!net.contact(p.x, p.z, 0.96, 0) && !net.solid(p.x, p.z))
  }
  const door = f.world(0, 0)
  assert.ok(net.contact(door.x, door.z, 0.94, shopLevel))
  assert.ok(!net.contact(door.x, door.z, 0.45, shopLevel))
  const aisle = f.world(0, -1.64)
  assert.equal(clear([f.world(0, 10.35), aisle, f.world(0, -8.37)], 'Front to till'), shopLevel)
  for (let s of [-1, 1]) {
    const bakery = f.world(s * 7.25, -5.44)
    clear(
      [
        aisle,
        f.world(s * 7.25, -1.64),
        bakery,
        f.world(s * 5.33, -5.44),
        f.world(s * 5.33, -5.99),
        f.world(0, -5.99),
        f.world(0, -8.37),
      ],
      'Bakery',
    )
    clear([aisle, f.world(s * 1.26, -3.9), f.world(0, -6.19)], 'Fruit')
    assert.match(shoppingBasket().hint(bakery), s < 0 ? /Lavash/ : /Gata/)
  }
  assert.equal(storePoint(f.world(0, 0.1)), null)
})
test('Take, put back, pay once, handle insufficient funds and abandon unpaid goods', () => {
  const basket = shoppingBasket(),
    fruit = f.world(0, -3.9),
    red = f.world(1.27, -3.9),
    pay = f.world(0, -8.21)
  assert.equal(basket.act(f.world(0, 2), 2500), null)
  assert.match(basket.hint(fruit), /Take Apricots/)
  assert.equal(basket.act(fruit, 2500).price, undefined)
  assert.match(basket.hint(fruit), /Put back/)
  basket.act(fruit, 2500)
  assert.equal(basket.size, 0)
  basket.act(red, 2500)
  basket.act(fruit, 2500)
  assert.equal(basket.total, 1000)
  assert.match(basket.act(pay, 972).text, /Short by 28/)
  assert.equal(basket.size, 2)
  assert.match(basket.hint(pay), /Pay ֏1000/)
  const order = basket.act(pay, 1000)
  assert.equal(order.price, 1000)
  assert.equal(order.boost, groceries[0].seconds + groceries[1].seconds)
  assert.equal(basket.act(pay, 1000).price, undefined)
  basket.act(fruit, 1000)
  basket.clear()
  assert.equal(basket.total, 0)
})
