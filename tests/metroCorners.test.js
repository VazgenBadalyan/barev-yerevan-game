// The game lets the first corner of a triangle speak for all three, a browser that cannot do
// that takes the last one. Beside the metro line and in its tunnels both have to say the same.
import assert from 'node:assert/strict'
import test from 'node:test'
import { writer } from '../src/metroYardsKit.js'
import { beside, chunk, paths } from '../src/metroYardsLand.js'
import { corridor, mouth, trackEnd } from '../src/metroYardsTrack.js'
import { distant, house } from '../src/metroYardsHouses.js'
import { cars, carsAt, masts, power, rails, station } from '../src/metroYardsTrains.js'
import { crossed, plant } from '../src/metroYardsPlants.js'
import { crossings, streams } from '../src/metroYardsRoads.js'
import { apron, things, thingsAt } from '../src/metroYardsThings.js'
import { piece } from '../src/metroTunnel.js'

function agree(g, name, of) {
  const a = g.getAttribute(name), { array: index } = g.index, n = a.itemSize
  let odd = 0
  for (let i = 0; i < index.length; i += 3) for (const k of of) {
    const v = a.array[index[i] * n + k]
    if (a.array[index[i + 1] * n + k] !== v || a.array[index[i + 2] * n + k] !== v) odd++
  }
  assert.equal(odd, 0)
  return index.length / 3
}

test('every triangle beside the line is of one kind, whichever corner speaks for it', () => {
  const how = { winter: false, phone: false }, marks = new Set(), ground = { taken: () => false, take: (x, z) => marks.add(x + z) }
  let count = 0
  for (const [key, q] of beside()) {
    const s0 = q.path.from + +key.split(':')[1] * chunk, s1 = Math.min(q.path.to, s0 + chunk), w = writer(q.x, 0, q.z)
    if (s1 > s0 + 1) {
      corridor(w, q.path, s0, s1, how)
      crossings(w, q.path, s0, s1, how)
      things(w, thingsAt(q.path, s0, s1, ground), how)
      masts(w, q.path, s0, s1)
    }
    for (const h of q.houses) apron(w, h, ground), house(w, h)
    rails(w, q.rails, how)
    cars(w, carsAt(key))
    for (const t of q.trees) plant(w, t, how)
    if (w.count) count += agree(w.done(), 'kind', [0, 1, 2, 3])
  }
  const w = writer(0, 0, 0)
  for (const path of paths) mouth(w, path, path.from, 1)
  trackEnd(w)
  station(w)
  power(w, () => true)
  for (const q of streams()) q.draw(w)
  distant(w, { x: 0, z: 0, w: 20, d: 12, yaw: 0.3, levels: 5, sort: 2 })
  crossed(w, 0, 0, 0, 8, false, 0xffffff, () => 0.4)
  count += agree(w.done(), 'kind', [0, 1, 2, 3])
  assert.ok(count > 200000)
})

// The number of the piece, vCell, is one for the whole piece anyway.
test('every triangle of a tunnel is of one kind', () => {
  for (const phone of [false, true]) assert.ok(agree(piece(phone), 'about', [0]) > 500)
})
