// Shop fronts from Overture Maps, written by tools/openPlaces.py. When one of these
// fails after a change to a street, run the tool again instead of editing the rows.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import daily from '../src/dailyShops.json' with { type: 'json' }
import places from '../src/openPlaces.json' with { type: 'json' }
import { shopColor } from '../src/dailyShops.js'
import { elevation } from '../src/elevation.js'
import { accept, fixed, reset, shopTaken, survey, wallEnds } from '../src/living/plan.js'
import { shopAlignment } from '../src/shopAlignment.js'
import { drawFront } from '../src/shopFronts.js'
import { makers } from '../src/shopSheet.js'
import { dailySigns, streetExtras, streetSigns } from '../src/shopPlan.js'
import { distance, east, makeNetwork, south } from '../src/streets.js'

const net = makeNetwork(data)
const first = (b) => [b.id, Math.round((b.pts[0].x - east) * 10), Math.round((b.pts[0].z - south) * 10)].join()
const blocks = new Map(net.blocks.map((b) => [first(b), b]))
const label = (row) => row[8] + ' ' + row[0]
const others = streetSigns(data.shops).concat(dailySigns)

// The wall a front hangs on: its number, how far along it the middle is, and its length.
function wallOf([id, u, v, nx, nz, , , , , , , , x0, z0]) {
  const b = blocks.get([id, x0, z0].join()),
    x = east + u / 10,
    z = south + v / 10
  for (const [k, a] of b?.pts.entries() ?? []) {
    const d = b.pts[(k + 1) % b.pts.length],
      length = distance(a, d),
      at = ((x - a.x) * (d.x - a.x) + (z - a.z) * (d.z - a.z)) / length
    const out = (x - a.x) * nx + (z - a.z) * nz,
      faces = ((d.x - a.x) * nz - (d.z - a.z) * nx) * b.profile.sign > length * 0.999
    if (faces && at > 0 && at < length && Math.abs(out) < 0.081) return { b, k, at, length, out }
  }
}

test('Every row has the format of dailyShops.json, a short name and a source we may credit', () => {
  assert.ok(places.length > 60)
  const roles = new Set(daily.map((row) => row[9])),
    nodes = new Set(daily.map((row) => row[10]))
  for (const row of places) {
    assert.equal(row.length, daily[0].length + 1, label(row))
    const [id, x, z, nx, nz, w, d, kind, name, role, node, en, x0, z0, source] = row
    assert.ok([id, x, z, x0, z0].every(Number.isInteger), label(row))
    assert.ok(Math.abs(Math.hypot(nx, nz) - 1) < 0.001 && w >= 3.6 && w <= 5.3 && d > 0.3 && d < 1.05, label(row))
    // A known role with a front of its own, or one of the nine pictures.
    assert.ok(role ? kind === 15 && roles.has(role) : role === '' && kind >= 12 && kind <= 20, label(row))
    assert.ok(name === name.trim() && name.length > 1 && name.length <= 22 && en === '', label(row))
    assert.doesNotMatch(name, /\+?\d{6}|@|www|https?:|\.(am|com|ru)\b|yerevan$|\b(llc|cjsc)\b/i)
    // Letters the game has a font for, and never two alphabets in one name.
    assert.match(name, /^[\p{Script=Latin}\d .,&'’-]+$|^[\p{Script=Armenian}\d .,&'’-]+$|^[\p{Script=Cyrillic}\d .,&'’-]+$/u)
    assert.match(node, /^[0-9a-f-]{36}$/)
    assert.ok(!nodes.has(node), label(row))
    nodes.add(node)
    // A place that only Foursquare knows would need two more licence files.
    for (const s of source.split('+')) assert.ok(['meta', 'Microsoft', 'AllThePlaces', 'Uberall', 'OpenTravel'].includes(s), s)
  }
})
test('Every front hangs on a wall of its own house, clear of doors, drives and corners, and on level ground', () => {
  const offset = shopAlignment(net.blocks, places)
  for (const row of places) {
    const [id, u, v, nx, nz, w] = row,
      wall = wallOf(row)
    assert.ok(wall, label(row))
    const { b, k, at, length } = wall,
      half = w / 2
    assert.ok(at > half + 0.3 && at < length - half - 0.3, label(row))
    assert.ok(b.h > 4 && !b.passageWalls?.has(k), label(row))
    assert.equal(offset(id, east + u / 10, south + v / 10, nx, nz, w), 0, label(row))
    for (const [lo, hi] of b.footway?.openings.get(k) ?? []) assert.ok(at - half > hi || at + half < lo, label(row))
    for (const q of b.profile.entrances ?? []) assert.ok(Math.hypot(east + u / 10 - q.x, south + v / 10 - q.z) > half + 1.05, label(row))
    const side = (s, out) => [east + u / 10 + nz * s + nx * out, south + v / 10 - nx * s + nz * out]
    const ground = [-half, 0, half].map((s) => elevation(...side(s, 0)))
    assert.ok(Math.abs(ground[0] - ground[2]) < 0.4, label(row) + ' stands on a slope')
    for (const [i, s] of [-half, 0, half].entries()) {
      assert.ok(Math.abs(elevation(...side(s, 1.2)) - ground[i]) < 0.25, label(row) + ' is not level with the pavement')
      assert.ok(!net.solid(...side(s * 0.95, 0.7), ground[i] + 1), label(row) + ' has something in front of it')
    }
  }
})
test('Landmarks and houses with fronts of their own get no row', () => {
  assert.equal(streetSigns(places).length, places.length)
  assert.equal(streetExtras.length, dailySigns.length + places.length)
  for (const row of places) assert.equal(fixed(wallOf(row).b), undefined, label(row))
})
test('No two fronts overlap', () => {
  const box = ([, u, v, nx, nz, w]) => ({ x: u / 10 + nx * 0.2, z: v / 10 + nz * 0.2, axes: [[nz, -nx, w / 2], [nx, nz, 0.2]] })
  const apart = (p, q) =>
    [...p.axes, ...q.axes].some(([x, z]) => {
      const reach = [...p.axes, ...q.axes].reduce((sum, [a, b, r]) => sum + Math.abs(a * x + b * z) * r, 0)
      return Math.abs((p.x - q.x) * x + (p.z - q.z) * z) > reach + 0.1
    })
  const all = others.concat(places).map((row) => [row, box(row)])
  for (const [i, [row, a]] of all.entries())
    if (i >= others.length)
      for (const [other, b] of all.slice(0, i))
        if (Math.hypot(a.x - b.x, a.z - b.z) < 14) assert.ok(apart(a, b), label(row) + ' and ' + label(other))
})
// Any alphabet in plain Latin letters, words apart.
const from = 'աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆабвгдеёжзийклмнопрстуфхцчшщъыьэюя',
  to = 'a b g d e z e y t zh i l kh ts k h dz gh ch m y n sh o ch p j r s v t r ts v p k o f a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh sh _ y _ e yu ya'.split(' ')
const latin = (name) =>
  [...name.toLowerCase().replaceAll('ու', 'u').replaceAll('և', 'ev').normalize('NFD')]
    .map((c) => (from.includes(c) ? to[from.indexOf(c)] : c))
    .join('')
    .replace(/[^a-z0-9 ]/g, '')
const flat = (name) => latin(name).replaceAll(' ', '')
test('No shop hangs twice, also not in another alphabet', () => {
  const names = (row) => [row[8], row[11]].filter(Boolean).map(flat)
  const all = data.shops.concat(daily, places)
  for (const [i, row] of all.entries())
    if (i >= all.length - places.length)
      for (const other of all.slice(0, i))
        if (Math.hypot(row[1] - other[1], row[2] - other[2]) < 1500) assert.ok(!names(other).includes(names(row)[0]), label(row) + ' and ' + label(other))
})
test('A shop that the map knows at one other house gets no second sign, unless it is a chain', () => {
  // "Yankee Pub" is Յանկի Փաբ, "007 Pub" is 007, and FEMME is Famme one street away.
  const trade = ([, , , , , , , kind, , role]) => (role === 'market' || kind < 15 ? 'food' : role || (kind < 18 ? 'wear' : kind))
  const own = (name) => {
    const every = latin(name).split(' ').filter(Boolean),
      left = every.filter((w) => !/^(the|bar|pub|pab|cafe|srcharan|restaurant|restoran|lounge|club|shop|store|yerevan)$/.test(w))
    return (left.length ? left : every).join('').replace(/ee|y/g, 'i')
  }
  const slip = (a, b) => a.length > 4 && a.length === b.length && a[0] === b[0] && [...a].filter((c, i) => c !== b[i]).length === 1
  const known = data.shops.concat(daily)
  assert.equal(own('Yankee Pub'), own('Յանկի Փաբ'))
  for (const row of places) {
    const twins = known.filter((q) => {
      const near = Math.hypot(row[1] - q[1], row[2] - q[2]) < 2500
      return [q[8], q[11]].filter(Boolean).some((name) => own(name) === own(row[8]) || (near && slip(latin(name), latin(row[8]))))
    })
    assert.ok(twins.length !== 1 || trade(twins[0]) !== trade(row), label(row) + ' is ' + label(twins[0] ?? row) + ' in the map')
  }
})
test('Shawarma, gyros and burgers are sold over a counter, not at laid tables', () => {
  for (const row of places) if (/sha\w*rma|gyros|burger/.test(latin(row[8]))) assert.equal(row[7], 13, label(row))
})
test('No row stays where a living street covers part of a wall, and the game drops those on walls it builds anew', async () => {
  const folder = new URL('../src/living/streets/', import.meta.url),
    covered = new Map()
  try {
    for (const file of readdirSync(folder)) {
      if (!file.endsWith('.js') || file === 'example.js') continue
      const s = survey(file, await import(new URL(file, folder)), net)
      accept(s)
      for (const [id, k, l, r] of s.module.covers ?? []) for (const b of net.blocks) if (b.id === id) covered.set(first(b) + '/' + k, [l, r])
    }
    // The game itself drops the rows of a wall that is built anew.
    for (const row of places.filter((q) => !shopTaken(q))) {
      const { b, k, at, length } = wallOf(row),
        span = covered.get(first(b) + '/' + k)
      if (!span) continue
      const x = wallEnds(b, k).turned ? length - at : at
      assert.ok(x + row[5] / 2 < span[0] || x - row[5] / 2 > span[1], label(row) + ' is covered. Run tools/openPlaces.py again')
    }
  } finally {
    reset()
  }
})
// That all names fit one picture of 4,096 pixels is checked in shops.test.js.
test('Drawn fronts stay inside their width', () => {
  for (const [, , , , , w, d, kind, name, role, node] of places) {
    let count = 0
    const accent = role ? shopColor(role, name) : null
    if (role) assert.match(accent, /^#[a-f0-9]{6}$/i)
    drawFront(
      makers((corners) => {
        count++
        for (const [a, h] of corners) assert.ok(a >= -w / 2 - 0.001 && a <= w / 2 + 0.001 && h > -0.13 && h < 3.23, name)
      }),
      { w, d, kind, name, role, node, accent, seed: 2 },
      () => ({ left: 0, right: 0.1, top: 1, bottom: 0.99, long: 5 }),
    )
    assert.ok(count >= 12)
  }
})
