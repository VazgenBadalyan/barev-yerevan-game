// Tumanyan 25, the yellow house at the corner of Koghbatsi. The general rules for all
// stretches are in livingStreets.test.js, here is what matters at this house.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen, visible } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/tumanyanhouse25.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('tumanyanhouse25', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const id = 133142441
const wall = (k) => newKit(net, new Pen(true)).wall(id, k)
const [koghbatsi, tumanyan, yard] = [0, 1, 2].map(wall)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const { heights, bays, koghBays } = street
const near = (a, b, by = 0.01) => Math.abs(a - b) <= by
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}
// Builds one place and keeps what was asked of the kit. taller: how much higher the
// house is meant to be than in the game.
function drawn(place, taller = 1) {
  const kit = newKit(net, new Pen()),
    get = kit.wall,
    texts = [],
    walls = []
  kit.wall = (...ask) => {
    const w = get.apply(kit, ask)
    if (taller !== 1) w.height *= taller
    for (const part of ['words', 'sign']) {
      const draw = w[part]
      w[part] = (...o) => (texts.push((part === 'words' ? o[1] : o[0]).text), draw.apply(w, o))
    }
    const spot = w.spot
    w.spot = (...o) => {
      const s = spot.apply(w, o),
        draw = s.words
      s.words = (...q) => (texts.push(q[1].text), draw.apply(s, q))
      return s
    }
    walls.push(w)
    return w
  }
  run(street, place, kit)
  return { kit, texts, w: walls[0], holes: walls.flatMap((w) => w.holes), panels: walls.flatMap((w) => w.panels) }
}
const all = street.places.map((place) => ({ place, ...drawn(place) }))
const on = (k) => all.filter(({ place }) => place.wall[1] === k && !place.ground)
const middle = (q) => (q.l + q.r) / 2
// The drawn faces of one wall as seen from close by (state 0) or far away (2). x runs
// along the wall, y is the height in metres of the real house, z how far it stands out.
function faces(k, state = 0, list = on(k), sheet = 'stone') {
  const w = [koghbatsi, tumanyan, yard][k],
    up = 8.9 / w.height
  return list.flatMap(({ kit }) => {
    const { pos, levels } = kit.pen[sheet]
    return levels.flatMap((level, i) => {
      if (!visible(level, state)) return []
      const c = [0, 1, 2, 3].map((j) => {
        const [X, Y, Z] = pos.slice((i * 4 + j) * 3, (i * 4 + j) * 3 + 3),
          [dx, dz] = [X - w.X, Z - w.Z]
        return [dx * w.cos + dz * w.sin, (Y - w.Y) * up, -dx * w.sin + dz * w.cos]
      })
      const [x, y, z] = [0, 1, 2].map((n) => c.map((q) => q[n]))
      return [{ l: Math.min(...x), r: Math.max(...x), lo: Math.min(...y), hi: Math.max(...y), back: Math.min(...z), out: Math.max(...z) }]
    })
  })
}

test('Takes the two streets and the yard side of number 25, and no other house', () => {
  assert.deepEqual(street.takes, [[id, 0, 1, 2]])
  assert.equal(stretch.walls.size, 3)
  reset()
  accept(stretch)
  const block = net.blocks.find((b) => b.id === id)
  for (const k of block.pts.keys()) assert.equal(isTaken(block, k), k < 3, 'wall ' + k)
  reset()
  assert.ok(!isTaken(block, 1), 'Without living streets the old wall must come back')
})
test('Every wall is closed from the ground to the roof', () => {
  for (const k of [0, 1, 2]) {
    const parts = on(k).flatMap((d) => [...d.panels, ...d.holes]),
      { length, height } = on(k)[0].w
    for (let x = 0.06; x < length; x += 0.2) for (let y = 0.06; y < height; y += 0.2) assert.ok(parts.some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Wall ' + k + ' is open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
  }
})
test('The whole house stays far below what one tile may have', () => {
  const sum = { near: 0, far: 0 }
  for (const { place, kit } of all) {
    const t = kit.pen.triangles
    assert.ok(t.near <= 4000 && t.far <= 950, place.name + ' has ' + t.near + ' and ' + t.far + ' triangles')
    sum.near += t.near
    sum.far += t.far
  }
  assert.ok(sum.near <= 23000 && sum.far <= 2900, sum.near + ' and ' + sum.far + ' triangles')
})
test('Windows and ledge are drawn at the heights measured in the pictures', () => {
  const list = Object.values(heights)
  for (let i = 1; i < list.length; i++) assert.ok(list[i] > list[i - 1], Object.keys(heights)[i])
  // Lower and upper edge in metres of the real house, without the doors
  const seen = [[1.28, 3.68], [5.77, 7.85]]
  for (const k of [0, 1]) {
    const up = 8.9 / tumanyan.height
    for (const q of on(k).flatMap((d) => d.holes)) {
      const [lo, hi] = [q.lo * up, q.hi * up],
        shop = k === 0 && q.r < 5.4 && lo < 1
      if (shop || lo < 0.1 || near(lo, 4.86, 0.05)) continue
      assert.ok(seen.some(([a, b]) => near(lo, a, 0.05) && near(hi, b, 0.05)), 'Wall ' + k + ' has a window from ' + lo.toFixed(2) + ' to ' + hi.toFixed(2))
    }
    // The dark top of the ledge parts the floors all along the wall.
    const { length } = on(k)[0].w,
      top = faces(k).filter((q) => q.out > 0.3 && near(q.hi, 4.8, 0.03))
    for (let x = 0.1; x < length; x += 0.2) if (!bays.pipes.some((p) => near(p, x, 0.2) || near(length - p, x, 0.2))) assert.ok(top.some((q) => x >= q.l && x <= q.r), 'No ledge at ' + x.toFixed(1))
  }
})
test('The foot is made of split stones of different size, without a gap', () => {
  for (const [k, doors] of [[0, [[3.9, 5.2]]], [1, [[11.3, 13.1]]]]) {
    const { length } = on(k)[0].w
    for (const y of [0.12, 0.4]) {
      const row = faces(k).filter((q) => q.lo < y && q.hi > y && q.out > 0.1 && q.out < 0.42 && q.hi < 0.6)
      for (let x = 0.05; x < length; x += 0.1) if (!doors.some(([a, b]) => x > a && x < b)) assert.ok(row.some((q) => x >= q.l - 0.05 && x <= q.r + 0.05), 'No stone at ' + x.toFixed(1) + ', ' + y)
      assert.ok(new Set(row.map((q) => q.out.toFixed(3))).size > 20, 'All stones stand out equally')
    }
    // Far away one plain slab stands for them.
    assert.ok(faces(k, 2).filter((q) => q.hi < 0.6 && q.r - q.l < 1 && q.out > 0.12).length < 12)
  }
})
test('To Tumanyan: two windows, two windows, the entrance, and the same again', () => {
  const k = tumanyan.height / 8.9,
    holes = on(1).flatMap((d) => d.holes)
  const row = (lo, hi) => holes.filter((q) => q.lo > lo * k && q.lo < hi * k).sort((a, b) => a.l - b.l)
  const low = row(1, 2),
    high = row(4.5, 6)
  assert.equal(low.length, 8)
  assert.equal(high.length, 9)
  assert.equal(holes.length, 18, 'Eight below, nine above and the entrance')
  for (const list of [low, high]) for (const [i, q] of list.entries()) assert.ok(near(middle(q), tumanyan.length - middle(list.at(-1 - i)), 0.02), 'Window ' + i + ' has no twin on the other side')
  // The second window from each end is the door of a balcony.
  assert.deepEqual(high.map((q) => q.lo < 5 * k), [0, 1, 0, 0, 0, 0, 0, 1, 0].map(Boolean))
  assert.deepEqual(bays.low.map(([x]) => x), bays.low.map(([x]) => x).sort((a, b) => a - b))
})
test('To Koghbatsi: one wide window on each floor between two strips', () => {
  const k = koghbatsi.height / 8.9,
    holes = on(0).flatMap((d) => d.holes)
  const at = (lo, hi) => holes.filter((q) => q.lo > lo * k && q.lo < hi * k).map(middle).sort((a, b) => a - b)
  const { windows, shop, strips } = koghBays
  assert.equal(at(1, 2).length, windows.length)
  for (const [i, x] of at(1, 2).entries()) assert.ok(near(x, windows[i]))
  for (const [i, x] of at(5, 6).entries()) assert.ok(near(x, [shop, ...windows][i]))
  for (const q of holes) for (const [l, r] of [...strips, [30.68, koghbatsi.length]]) assert.ok(q.r < l || q.l > r, 'A strip stands before the window at ' + middle(q).toFixed(1))
})
test('When the house gets its real height, all openings grow with it', () => {
  const place = street.places.find((p) => p.bays === 0),
    [a, b] = [drawn(place), drawn(place, 8.9 / 7.64)]
  assert.equal(a.holes.length, b.holes.length)
  for (const [i, q] of a.holes.entries()) assert.ok(near(b.holes[i].hi / q.hi, 8.9 / 7.64, 0.002) && near(b.holes[i].l, q.l))
})
test('The entrance stands in the middle, before the wall, and one can reach it and the shop', () => {
  const { w, panels, holes } = all.find(({ place }) => place.portal)
  assert.ok(near((bays.portal[0] + bays.portal[1]) / 2, w.length / 2, 0.02))
  // Behind the tuff the plain wall goes on, so at every place the front one counts.
  for (let x = bays.portal[0] + 0.1; x < bays.portal[1]; x += 0.2) {
    if (holes.some((q) => q.lo < 0.5 && x > q.l && x < q.r)) continue
    const front = Math.max(...panels.filter((q) => q.lo < 2 && q.hi > 2 && x > q.l && x < q.r).map((q) => q.out ?? 0))
    assert.ok(front >= 0.15, 'The tuff of the entrance lies flat in the wall at ' + x.toFixed(1))
  }
  const door = holes.find((q) => q.lo < 0.5)
  assert.ok(near(middle(door), w.length / 2, 0.02))
  assert.equal(stretch.doors.length, 2)
  for (const p of stretch.doors) assert.ok(free(p), p.name + ' is blocked')
  for (let z = 0.8; z < 5; z += 0.3) assert.ok(free(tumanyan.at(12.2, z)), 'The way to the entrance is blocked at ' + z.toFixed(1))
  for (let z = 0.8; z < 5; z += 0.3) assert.ok(free(koghbatsi.at(4.55, z)), 'The way to the shop is blocked at ' + z.toFixed(1))
})
test('One can walk past the house on both streets and round the corner', () => {
  // Between the stairs at the wall and the elms at the kerb, then outside the cellar
  for (let x = -2; x < tumanyan.length + 1; x += 0.3) for (const z of [2.1, 2.3, 2.6]) assert.ok(free(tumanyan.at(x, z)), 'Tumanyan is blocked at ' + x.toFixed(1) + ', ' + z)
  for (let x = 0.4; x < koghbatsi.length + 2; x += 0.3) for (const z of [2.9, 3.4, 5]) assert.ok(free(koghbatsi.at(x, z)), 'Koghbatsi is blocked at ' + x.toFixed(1) + ', ' + z)
})
test('Nothing stands on the road or inside a house', () => {
  assert.ok(stretch.solids.length >= 8)
  for (const q of stretch.solids)
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1))
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
})
test('Only names that are still on the open maps are written on the house', () => {
  const texts = all.flatMap((d) => d.texts).map((t) => t.replace(/\n/g, ' '))
  assert.deepEqual([...new Set(texts)].sort(), ['24 ԺԱՄ', '25', 'Brands', 'JUST MOOD', 'Just Mood', 'TUMANYAN', 'ԽԱՂԱՍՐԱՀ Game Zone', 'ԹՈՒՄԱՆՅԱՆ', 'ՋԱՍԹ ՄՈՒԴ'].sort())
  // Other names hung there in 2019 (bets, a hostel, a bank), and nothing says that they
  // are still there. So the list above is the whole one.
})
test('Foot, ledge and cornice meet at the corner', () => {
  const end = koghbatsi.at(koghbatsi.length),
    start = tumanyan.at(0)
  assert.ok(Math.hypot(end.x - start.x, end.z - start.z) < 0.01 && Math.abs(koghbatsi.Y - tumanyan.Y) < 0.001)
  // Foot, base, strip, ledge: on both walls the stone goes on past the corner as far as it
  // stands out, so the two sides meet in one edge. Close by and far away.
  for (const state of [0, 1])
    for (const [y, out] of [[0.12, 0.14], [0.4, 0.14], [0.62, 0.18], [0.74, 0.14], [2.45, 0.1], [4.35, 0.045], [4.65, 0.29], [4.76, 0.36], [6.4, 0.08]]) {
      const past = [[0, (q) => q.r - koghbatsi.length], [1, (q) => -q.l]].map(([k, by]) => Math.max(...faces(k, state).filter((q) => q.lo <= y && q.hi >= y && q.out > 0.03 && q.out < 0.5).map(by)))
      for (const [k, d] of past.entries()) assert.ok(near(d, out, 0.025), 'Wall ' + k + ' ends ' + d.toFixed(2) + ' m past the corner at ' + y + ' m, not ' + out)
    }
})
test('The rain pipes at the ends run down to the ground, only the one at the entrance does not', () => {
  const lowest = (k, a, b) => Math.min(...faces(k).filter((q) => q.l > a && q.r < b && q.r - q.l < 0.2 && q.back > 0.05 && q.out < 0.6).map((q) => q.lo))
  assert.ok(lowest(1, 24.3, 24.75) < 0.15, 'right end of Tumanyan')
  assert.ok(lowest(0, 23.7, 23.9) < 0.25, 'Koghbatsi')
})
test('The barrier is open: its arm hangs neither before the wall nor over the lane', () => {
  const arm = faces(1, 0, all.filter(({ place }) => place.ground === 'tumanyan')).filter((q) => q.hi > 1.5 && q.l > 24 && q.out < 2)
  assert.ok(arm.length > 0)
  for (const q of arm) assert.ok(q.l > tumanyan.length && q.r < tumanyan.length + 0.5, 'The arm reaches from ' + q.l.toFixed(2) + ' to ' + q.r.toFixed(2))
})
test('The cellar is closed to the left too, so nobody is stopped by thin air', () => {
  const gate = faces(0, 0, all.filter(({ place }) => place.ground === 'koghbatsi')).filter((q) => near(q.l, 26.35, 0.12) && q.r - q.l < 0.1 && q.hi > 0.95)
  for (let z = 0.25; z < 2; z += 0.1) assert.ok(gate.some((q) => near((q.back + q.out) / 2, z, 0.1)), 'Nothing is seen ' + z.toFixed(1) + ' m from the wall')
})
test('To the yard: a plain wall with four windows, no door, and the long wooden loggia', () => {
  const [{ holes, w }] = on(2),
    { loggia } = street,
    up = 8.9 / w.height
  assert.equal(w.height, yard.height)
  // Seen: the small one above and one on the ground below the loggia. Guess: two behind the
  // place where the real house ends.
  assert.deepEqual(holes.map(middle).sort((a, b) => a - b).map((x) => x.toFixed(1)), ['5.3', '10.1', '14.4', '14.4'])
  assert.ok(holes.every((q) => q.lo * up > 0.9), 'There is a door in it')
  // Glass on three sides, two metres out and high enough for cars below it
  const glass = faces(2, 0, on(2), 'glass').filter((q) => q.out > 0.5),
    front = glass.find((q) => q.r - q.l > 5)
  assert.ok(front && near(front.r - front.l, 5.4) && near(front.out, 1.8, 0.02))
  assert.equal(glass.length, 3)
  for (const q of [...faces(2), ...glass]) if (q.out > 0.7) assert.ok(q.lo / up > 3 && q.hi < 8.9, 'Something hangs into the lane at ' + q.l.toFixed(1) + ', ' + q.lo.toFixed(1))
  // Upright bars part the front into eight windows.
  const bars = new Set(faces(2).filter((q) => q.out > 1.8 && near(q.lo, loggia.sill, 0.02) && q.hi - q.lo > 1.5 && q.l > loggia.l + 0.1 && q.r < loggia.r - 0.1 && q.r - q.l < 0.2 && q.r - q.l > 0.05).map((q) => middle(q).toFixed(2)))
  assert.equal(bars.size, 7)
})
