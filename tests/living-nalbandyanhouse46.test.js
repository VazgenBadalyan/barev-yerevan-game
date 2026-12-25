// Nalbandyan 46 with its steps and attic, and the long number 48 beside it. The general
// rules for all stretches are in livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/nalbandyanhouse46.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('nalbandyanhouse46', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const [small, large] = [31855158, 31855159]
const wall = { [small]: newKit(net, new Pen(true)).wall(small, 4), [large]: newKit(net, new Pen(true)).wall(large, 14) }
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)

// Every place drawn once: its wall with the openings, its words, and its stone and glass
// as four-cornered faces in the frame of that wall, the stone with colour and level.
const drawn = street.places.map((place) => {
  const kit = newKit(net, new Pen()),
    find = kit.find,
    words = []
  kit.find = (...ask) => {
    const w = find(...ask),
      write = w.words
    w.words = (points, o) => (words.push(o.text), write.call(w, points, o))
    return w
  }
  const w = run(street, place, kit)
  const read = ({ pos, color, levels, count }) =>
    Array.from({ length: count / 4 }, (_, k) => {
      const face = [0, 1, 2, 3].map((i) => {
        const [x, y, z] = pos.slice((k * 4 + i) * 3, (k * 4 + i) * 3 + 3),
          [dx, dz] = [x - w.X, z - w.Z]
        return { x: dx * w.cos + dz * w.sin, y: y - w.Y, z: -dx * w.sin + dz * w.cos }
      })
      return Object.assign(face, { rgb: [...color.slice(k * 16, k * 16 + 3)], level: levels[k] })
    })
  return { place, w, faces: read(kit.pen.stone), glass: read(kit.pen.glass), words, house: place.wall[0], triangles: kit.pen.triangles }
})
const of = (house, part) => drawn.filter((d) => d.house === house && (!part || d.place.part === part))
const holes = (house) => of(house).flatMap((d) => d.w.holes)
const span = (faces, axis) => [Math.min, Math.max].map((f) => f(...faces.flat().map((p) => p[axis])))
const near = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, what + ': ' + a.toFixed(2) + ' instead of ' + b)
const middle = (q) => (q.l + q.r) / 2
const byX = (list) => list.sort((a, b) => a.l - b.l)
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes the two walls on Nalbandyan. Sides and backs keep their old look', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => b.id + '/' + k).sort(), [small + '/4', large + '/14'])
  reset()
  accept(stretch)
  for (const [id, taken] of [[small, 4], [large, 14]]) {
    const block = net.blocks.find((b) => b.id === id)
    for (const k of block.pts.keys()) assert.equal(isTaken(block, k), k === taken, id + '/' + k)
  }
  reset()
})
test('Number 46 has 3 + 1 + 3 windows on both floors, the door in the middle and a balcony over it', () => {
  const all = holes(small),
    low = byX(all.filter((q) => q.lo > 1.5 && q.hi < 4)),
    high = byX(all.filter((q) => q.lo > 5 && q.hi < 8.5)),
    door = all.find((q) => q.lo > 0.9 && q.lo < 1.1 && q.hi > 3)
  assert.equal(low.length, 6)
  assert.equal(high.length, 7)
  assert.ok(door, 'There is no door')
  const upper = high.map(middle)
  near(middle(door), upper[3], 0.02, 'The door stands under the window of the balcony')
  low.forEach((q, i) => near(middle(q), upper[i < 3 ? i : i + 1], 0.02, 'Window ' + i + ' stands under the one above'))
  assert.ok(high[3].hi - high[3].lo > 2.3, 'One steps out on the balcony through a tall window')
  // Within a group the windows stand close together, beside the door there is more wall.
  for (const [a, b] of [[0, 1], [1, 2], [4, 5], [5, 6]]) near(upper[b] - upper[a], 1.75, 0.15, 'Gap between the windows ' + a + ' and ' + b)
  for (const [a, b] of [[2, 3], [3, 4]]) assert.ok(upper[b] - upper[a] > 3)
  const floor = of(small, 'front')[0].faces.filter((f) => f.every((p) => p.z > 0.9 && p.y > 5 && p.y < 5.6))
  const [l, r] = span(floor, 'x')
  assert.ok(l < door.l && r > door.r && r - l < 3, 'The balcony hangs over the door')
})
test('The attic of number 46 stands back behind an open iron parapet, with its gable in the middle', () => {
  const { faces } = of(small, 'attic')[0],
    front = faces.filter((f) => f.every((p) => Math.abs(p.z + 4.85) < 0.02))
  assert.ok(front.length > 20)
  const top = faces.flat().reduce((a, p) => (p.y > a.y ? p : a))
  near(top.y, 16.4, 0.1, 'Top of the gable')
  near(top.x, 8.85, 0.15, 'Middle of the gable')
  // Behind every opening of the parapet there is a wall, not the view under a roof.
  const { w, faces: wallFaces } = of(small, 'front')[0],
    open = w.holes.filter((q) => q.lo > 9.5)
  assert.equal(open.length, 6)
  for (const q of open) assert.ok(wallFaces.some((f) => f.every((p) => p.z < -0.25 && p.z > -0.4 && p.y > 9.6) && span([f], 'x')[0] <= q.l + 0.01 && span([f], 'x')[1] >= q.r - 0.01), 'One looks through the parapet at ' + middle(q).toFixed(1))
})
test('The attic of number 46 has three small windows on each side of the wide one in the gable', () => {
  const panes = byX(
    of(small, 'attic')[0].glass.map((f) => {
      const [[l, r], [lo, hi]] = [span([f], 'x'), span([f], 'y')]
      return { l, r, lo, hi }
    }),
  )
  assert.deepEqual(panes.map((q) => q.r - q.l > 2), [false, false, false, true, false, false, false])
  const gable = middle(panes[3])
  for (const i of [0, 1, 2]) near(gable - middle(panes[i]), middle(panes[6 - i]) - gable, 0.25, 'Window ' + i + ' and its counterpart')
})
test('The heights of number 46 are those of the photograph taken from across the street', () => {
  const flat = (part) => of(small, part)[0].faces.filter((f) => span([f], 'y')[1] - span([f], 'y')[0] < 0.005)
  const tops = flat('trim').filter((f) => span([f], 'x')[1] - span([f], 'x')[0] > 17 && span([f], 'z')[1] > 0.25).map((f) => f[0].y)
  near(Math.max(...tops), 9.6, 0.12, 'Top of the main cornice')
  assert.ok(tops.some((y) => Math.abs(y - 5.31) < 0.12), 'There is no cornice between the floors')
  near(span(of(small, 'trim')[0].faces, 'y')[1], 10.5, 0.15, 'Top of the parapet')
  const caps = flat('attic').filter((f) => f[0].y > 15 && span([f], 'x')[1] - span([f], 'x')[0] < 1.3)
  assert.equal(caps.length, 6, 'Every small window of the attic has its own roof')
  for (const f of caps) near(f[0].y, 15.18, 0.12, 'Top of a small attic window')
})
test('Number 46 is nearly black, number 48 hardly paler, the attic a dull red-brown', () => {
  const wall = (house, part, z) => {
    const list = of(house, part)[0].faces.filter((f) => f.every((p) => Math.abs(p.z - z) < 0.01) && span([f], 'x')[1] - span([f], 'x')[0] > 0.4 && span([f], 'y')[1] - span([f], 'y')[0] > 1)
    assert.ok(list.length > 2, 'There is hardly any wall in ' + part)
    return [0, 1, 2].map((i) => list.reduce((n, f) => n + f.rgb[i], 0) / list.length)
  }
  const [dark, brown, attic] = [wall(small, 'front', 0), wall(large, 'bankWalls', 0), wall(small, 'attic', -4.85)]
  assert.ok(Math.max(...dark) < 95 && dark[0] - dark[2] < 15, 'Front of number 46: ' + dark)
  assert.ok(brown[1] >= dark[1] && brown[1] < dark[1] + 20, 'Front of number 48: ' + brown)
  assert.ok(attic[0] - attic[1] > 12 && attic[0] < 120, 'Attic: ' + attic)
})
test('No two surfaces of different colour lie so close behind each other that they flicker', () => {
  for (const house of [small, large]) {
    const rects = of(house).flatMap((d) => d.faces.filter((f) => span([f], 'z')[1] - span([f], 'z')[0] < 0.002 && f.every((p) => f.some((q) => q !== p && Math.abs(q.x - p.x) < 0.002) && f.some((q) => q !== p && Math.abs(q.y - p.y) < 0.002))))
      .map((f) => ({ z: f[0].z, x: span([f], 'x'), y: span([f], 'y'), rgb: f.rgb.join(), far: f.level === 3, always: f.level === 0 }))
      .sort((a, b) => a.z - b.z)
    const shared = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0])
    rects.forEach((a, i) => {
      for (let j = i + 1; j < rects.length && rects[j].z - a.z < 0.0095; j++) {
        const b = rects[j]
        if (a.rgb === b.rgb || (a.far !== b.far && !a.always && !b.always)) continue
        const [w, h] = [shared(a.x, b.x), shared(a.y, b.y)]
        assert.ok(w <= 0.02 || h <= 0.02 || w * h < 0.03, house + ': two surfaces at x ' + a.x[0].toFixed(2) + ', y ' + a.y[0].toFixed(2) + ', z ' + a.z.toFixed(3))
      }
    })
  }
})
test('Dark stone goes round the corner to the metro court and hides the ledges of the old side wall', () => {
  const side = of(small, 'front')[0].faces.filter((f) => f.every((p) => p.x > 17.9 && p.x < 18.2) && span([f], 'x')[1] - span([f], 'x')[0] < 0.01)
  for (let y = 0.1; y < 10.5; y += 0.2) assert.ok(side.some((f) => span([f], 'y')[0] <= y && span([f], 'y')[1] >= y && span([f], 'z')[0] < -0.4 && span([f], 'z')[1] > 0.05), 'The corner is open at y ' + y.toFixed(1))
})
test('Number 48 has 3 + 6 + 1 + 6 + 3 round windows and straight ones below, except over the porch', () => {
  const all = holes(large),
    high = byX(all.filter((q) => q.lo > 6)),
    low = byX(all.filter((q) => q.lo > 2.5 && q.hi < 6)),
    door = all.find((q) => q.lo < 0.2 && q.hi > 3)
  assert.equal(high.length, 19)
  assert.equal(low.length, 18)
  for (const q of high) near(q.arch, (q.r - q.l) / 2, 0.001, 'Half circle at ' + middle(q).toFixed(1))
  for (const q of low) assert.equal(q.arch, 0)
  near(middle(high[9]), middle(door), 0.02, 'The middle window stands over the door')
  const without = high.filter((_, i) => i !== 9)
  low.forEach((q, i) => near(middle(q), middle(without[i]), 0.02, 'Window ' + i))
  // Doors to the balconies in front of the three windows at each end.
  high.forEach((q, i) => near(q.lo, i < 3 || i > 15 ? 6.7 : 7.23, 0.05, 'Foot of the upper window ' + i))
})
test('No stone, ledge or moulding runs across a window or a door', () => {
  for (const house of [small, large]) {
    // Flat on the wall. Balconies and canopies stand further out, frames further in.
    const flat = of(house).flatMap((d) => d.faces).filter((f) => f.every((p) => p.z > 0.005 && p.z < 0.45) && span([f], 'x')[1] - span([f], 'x')[0] > 0.03 && span([f], 'y')[1] - span([f], 'y')[0] > 0.01)
    const covers = (f, x, y) => {
      const s = f.map((p, i) => {
        const q = f[(i + 1) % 4]
        return (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x)
      })
      return s.every((v) => v >= -1e-6) || s.every((v) => v <= 1e-6)
    }
    for (const q of holes(house)) {
      const r = (q.r - q.l) / 2
      for (const u of [-0.8, -0.4, 0, 0.4, 0.8])
        for (let y = q.lo + 0.08; y < q.hi - 0.08; y += 0.09) {
          const x = middle(q) + u * r,
            over = y - (q.hi - q.arch)
          if (q.arch && over > 0 && Math.hypot(u * r, over) > r - 0.08) continue
          assert.ok(!flat.some((f) => covers(f, x, y)), house + ': something crosses the opening at x ' + x.toFixed(2) + ', y ' + y.toFixed(2))
        }
    }
  }
})
test('Number 48 is the taller house, and its side does not cut into the attic of number 46', () => {
  const faces = of(large).flatMap((d) => d.faces),
    [, top] = span(faces, 'y')
  near(top, 15.4, 0.15, 'Top of the round gable')
  // The wall goes on above the 10.6 m of the map up to the main cornice.
  for (const { w } of of(large, 'bankWalls')) assert.ok(Math.max(...w.panels.map((p) => p.hi)) > 11.9)
  const at = wall[small]
  const inSmall = (p) => {
    const q = wall[large].at(p.x, p.z),
      [dx, dz] = [q.x - at.X, q.z - at.Z]
    return { x: dx * at.cos + dz * at.sin, y: p.y, z: -dx * at.sin + dz * at.cos }
  }
  const side = faces.map((f) => f.map(inSmall)).filter((f) => f.some((p) => p.y > 11) && f.every((p) => p.x > -3) && f.some((p) => p.z < -12))
  assert.ok(side.length, 'The blank wall towards number 46 is missing')
  const attic = of(small, 'attic')[0].faces.flat().filter((p) => p.z < -4.5 && p.y > 10.6)
  // The side leans to the left on its way back: 2 m on 13 m.
  const edge = (z) => {
    const [a, b] = side[0].filter((p) => p.y < 11).sort((p, q) => q.z - p.z)
    return a.x + ((b.x - a.x) * (z - a.z)) / (b.z - a.z)
  }
  for (const p of attic) assert.ok(p.x > edge(p.z), 'The attic sticks into the neighbour at z ' + p.z.toFixed(1))
})
test('Balconies and canopies leave head room, and nothing hangs or stands over the road', () => {
  // Inside something one has to walk round anyway: the steps, the beds, the columns.
  const blocked = (p) =>
    stretch.solids.some((q) => {
      const [c, s] = [Math.cos(q.angle), Math.sin(q.angle)],
        [dx, dz] = [p.x - q.x, p.z - q.z]
      return Math.abs(dx * c + dz * s) < q.w + 0.25 && Math.abs(-dx * s + dz * c) < q.d + 0.25
    })
  for (const { w, faces, place } of drawn)
    for (const f of faces)
      for (const p of f) {
        const q = w.at(p.x, p.z)
        if (p.z > 0.05) assert.ok(offRoad(q) > 0, place.name + ' reaches the road at x ' + p.x.toFixed(1))
        if (p.z > 0.75 && p.y > 0.4 && p.y < 2) assert.ok(blocked(q), place.name + ': one bumps into something at x ' + p.x.toFixed(1) + ', y ' + p.y.toFixed(2))
      }
  for (const q of stretch.solids)
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const [c, s] = [Math.cos(q.angle), Math.sin(q.angle)]
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road')
      }
})
test('One walks past both houses on the pavement and reaches all five doors', () => {
  // x runs along number 48 and on past number 46, whose wall is the same line within 3 degrees.
  const step = 0.25,
    far = Math.round(77 / step),
    at = (i, j) => (i * step < 58.2 ? wall[large].at(i * step, 0.4 + j * step) : wall[small].at(i * step - 58.21, 0.4 + j * step))
  const paved = (p) => offRoad(p) > 0.1 && free(p, 0.3)
  const seen = new Set(),
    queue = []
  for (let j = 0; j < 14; j++) if (paved(at(0, j))) queue.push([0, j])
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 100 + j
    if (i < 0 || j < 0 || i > far || j > 14 || seen.has(key) || !paved(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  assert.ok([...seen].some((key) => Math.floor(key / 100) === far), 'Nobody gets past the two houses without stepping on the road')
  assert.equal(stretch.doors.length, 5)
  for (const p of stretch.doors) assert.ok([...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.6 }), p.name + ' cannot be reached')
})
test('The signs name only what is listed at number 48 today, nothing from the old photographs', () => {
  const words = (house) => [...new Set(of(house).flatMap((d) => d.words))].sort()
  assert.deepEqual(words(small), ['46', 'ՆԱԼԲԱՆԴՅԱՆ\n46'])
  assert.deepEqual(words(large), ['WHY NOT\nEVN', 'ԱՄԻՕ ԲԱՆԿ\nAMIO BANK', 'ԽԱՆՈՒԹ', 'ՌԵՍՏՈՐԱՆ'].sort())
})
test('Both houses together stay cheap', () => {
  const sum = (k) => drawn.reduce((n, d) => n + d.triangles[k], 0)
  assert.ok(sum('near') <= 30000 && sum('far') <= 5500, sum('near') + ' and ' + sum('far') + ' triangles')
})
