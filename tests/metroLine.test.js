import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ride, routes, stops, ways } from '../src/metroLine.js'
import { journey, services, timetable, times } from '../src/metroService.js'

test('the ten stations lie on the line, in their real order', () => {
  assert.equal(stops.length, 10)
  const s = routes.main.stops.map((q) => q.s)
  assert.deepEqual(s, [...s].sort((a, b) => a - b))
  for (const route of Object.values(routes))
    for (const { i, s } of route.stops) {
      const p = route.way.at(s)
      assert.ok(Math.hypot(p.x - stops[i].at[0], p.z - stops[i].at[1]) < 15, stops[i].name)
    }
})
test('the trains come out into the open where they really do', () => {
  const kind = (id) => ways.main.at(routes.main.stops[stops.findIndex((q) => q.id === id)].s).kind
  for (const id of ['david', 'gortsaranain']) assert.equal(kind(id), 'open', id)
  for (const id of ['barekamutyun', 'baghramyan', 'yeritasardakan', 'republic', 'andranik', 'shengavit', 'nzhdeh']) assert.equal(kind(id), 'tunnel', id)
})
test('the way has no jumps and no sharp corners', () => {
  for (const way of Object.values(ways)) {
    let last = way.at(0)
    for (let s = 4; s < way.length; s += 4) {
      const p = way.at(s)
      assert.ok(Math.abs(Math.hypot(p.x - last.x, p.z - last.z) - 4) < 0.6, 'at ' + s)
      assert.ok(Math.abs(Math.atan2(Math.sin(p.yaw - last.yaw), Math.cos(p.yaw - last.yaw))) < 0.12, 'bend at ' + s)
      last = p
    }
  }
})
test('a train starts and stops without a jolt and ends exactly at the stop', () => {
  let last = 0
  const { whole } = ride(700, 0)
  for (let t = 0; t <= whole + 1; t += 0.05) {
    const { s, v } = ride(700, t)
    assert.ok(s >= last - 1e-9 && v >= 0 && v <= 20)
    last = s
  }
  assert.equal(ride(700, whole).s, 700)
})
test('a ride takes half a minute to two minutes and shows the whole open part', () => {
  for (const [name, route] of Object.entries(routes))
    for (let n = 1; n < route.calls.length; n++)
      for (const [a, b] of [[n - 1, n], [n, n - 1]]) {
        const q = journey(name, route.calls[a], route.calls[b])
        assert.ok(q.whole > 25 && q.whole < 135, `${stops[q.from].name} to ${stops[q.to].name}: ${q.whole}`)
        assert.ok(Math.abs(q.at(q.whole).s - route.stops[b].s) < 1e-6)
        if (q.cut) for (let d = q.cut[0]; d <= q.cut[1]; d += 16) assert.equal(route.way.at(route.stops[a].s + q.dir * d).kind, 'tunnel')
      }
})
test('every station has trains, and a train that ends there lets you stay in', () => {
  for (let i = 0; i < stops.length; i++) {
    const list = services(i)
    assert.ok(list.some((q) => q.next !== null), stops[i].name)
  }
  const list = timetable(services(0).filter((q) => q.dir < 0))
  assert.ok(list.now.ends)
  let seen = []
  for (let t = 0; t < 90; t += 0.1) {
    const phase = list.tick(0.1, true)
    if (phase) seen.push(phase)
  }
  assert.deepEqual(seen, ['coming', 'open'], 'the doors wait for you')
  for (let t = 0; t < 60; t += 0.1) {
    const phase = list.tick(0.1)
    if (phase) seen.push(phase)
  }
  assert.deepEqual(seen.slice(2, 6), ['closing', 'going', 'away', 'coming'])
  assert.ok(list.door === 0)
})
test('doors open and close all the way', () => {
  const list = timetable(services(3).filter((q) => q.dir > 0))
  list.stands()
  list.tick(times.opens)
  assert.equal(list.door, 1)
  list.tick(times.dwell)
  list.tick(times.closes - 0.01)
  assert.ok(list.door < 0.02)
})
