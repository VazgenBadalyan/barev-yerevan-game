// Abovyan 10, the long cream house on the corner of Pushkin Street. The general rules for
// all stretches are in livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { historicStops } from '../src/oldTownPlan.js'
import { frame } from '../src/sites.js'
import { east, makeNetwork, south } from '../src/streets.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse10.js'

const house = 119521897
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyanhouse10', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const middle = (q) => (q.l + q.r) / 2
const near = (a, b, gap, what) => assert.ok(Math.abs(a - b) <= gap, what + ' is ' + a.toFixed(2) + ' instead of ' + b)
// All places of one wall together: { holes, panels, stone, signs, triangles }
function draw(names) {
  const all = { holes: [], panels: [], stone: [], glass: [], signs: [], triangles: {} }
  for (const name of names) {
    const kit = newKit(net, new Pen()),
      w = run(street, street.places.find((p) => p.name === name), kit)
    all.wall ??= w
    all.holes.push(...w.holes)
    all.panels.push(...w.panels)
    all.stone.push(...faces(kit.pen.stone, w))
    all.glass.push(...faces(kit.pen.glass, w))
    all.signs.push(...faces(kit.pen.sign, w).map((f) => ({ ...f, text: kit.pen.texts[f.kind]?.text })))
    all.triangles[name] = kit.pen.triangles
  }
  all.holes.sort((a, b) => a.l - b.l)
  return all
}
// The faces of a sheet as seen from the wall: [least, most] of x, y and z.
function faces(sheet, wall) {
  return Array.from({ length: sheet.count / 4 }, (_, q) => {
    const corners = [0, 1, 2, 3].map((i) => {
      const [x, y, z] = sheet.pos.slice((q * 4 + i) * 3, (q * 4 + i) * 3 + 3),
        [dx, dz] = [x - wall.X, z - wall.Z]
      return [dx * wall.cos + dz * wall.sin, y - wall.Y, dz * wall.cos - dx * wall.sin]
    })
    const [x, y, z] = [0, 1, 2].map((i) => [Math.min(...corners.map((c) => c[i])), Math.max(...corners.map((c) => c[i]))])
    const color = [...sheet.color.slice(q * 16, q * 16 + 3)]
    // For glass the last of the four numbers says what is seen behind it.
    return { corners, x, y, z, color, kind: sheet.kind[q * 4 * sheet.extra], view: sheet.kind[q * 4 * sheet.extra + 3] }
  })
}
const abovyan = draw(['left of the plate', 'middle with the glass porch', 'corner on Abovyan']),
  pushkin = draw(['side to Pushkin Street']),
  roof = draw(['roof']),
  trees = draw(['old trees on the left', 'almond at the porch', 'almond at the awnings', 'tree with the knot']),
  lights = draw(['post and strings of light'])
const up = (s) => s.holes.filter((q) => q.lo > 5),
  down = (s) => s.holes.filter((q) => q.lo < 5)
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes the two street walls of number 10 and nothing of its neighbours', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => [b.id, k]).sort((a, b) => a[1] - b[1]), [[house, 0], [house, 3]])
  reset()
  accept(stretch)
  for (const b of net.blocks) for (const k of b.pts.keys()) assert.equal(isTaken(b, k), b.id === house && (k === 0 || k === 3))
  reset()
})
test('The openings on Abovyan stand in the order and at the distances of the pictures', () => {
  const above = up(abovyan),
    below = down(abovyan)
  // Measured from the corner in the picture of 2025, from the left end in that of 2021.
  const real = [0.95, 3.95, 6.05, 8.12, 10.25, 14.43, 18.75, 20.78, 22.93, 25.07, 27.13, 31.35]
  assert.equal(above.length, real.length)
  for (const [i, x] of real.entries()) near(middle(above[i]), x, 0.1, 'Window ' + i + ' upstairs')
  // Below, a door takes the place of the first window. The rest stands in line.
  assert.equal(below.length, real.length)
  for (const [i, x] of real.entries()) if (i) near(middle(below[i]), x, 0.1, 'Window ' + i + ' below')
  assert.ok(below[0].lo < 0.1 && below.slice(1).every((q) => q.lo > 1.5))
  // Two openings are twice as wide, one of them next to the corner.
  for (const list of [above, below.slice(1)]) assert.deepEqual(list.filter((q) => q.r - q.l > 1.5).map((q) => Math.round(middle(q))), [14, 31])
  assert.ok(abovyan.wall.length - above.at(-1).r > 1.8, 'The bare corner with the number is missing')
})
test('On Pushkin Street two windows, a gap for the air conditioners and three windows', () => {
  for (const list of [up(pushkin), down(pushkin)]) {
    assert.equal(list.length, 5)
    const gaps = list.slice(1).map((q, i) => q.l - list[i].r)
    assert.ok(gaps[1] > 2 * Math.max(gaps[0], gaps[2], gaps[3]), gaps.join(' '))
  }
  // The fourth one upstairs is the door of a balcony.
  assert.deepEqual(up(pushkin).map((q) => q.lo < 6), [false, false, false, true, false])
})
test('The heights are those of the picture', () => {
  for (const s of [abovyan, pushkin]) {
    const top = Math.max(...s.panels.map((p) => p.hi))
    near(top, 10.42, 0.02, 'The cornice')
    // Shares of the wall between the foot and the cornice, from the picture of 2025
    const share = (y) => (y - 1.1) / (top - 1.1)
    for (const q of down(s).filter((q) => q.lo > 1)) {
      near(share(q.lo), 0.08, 0.02, 'The sill below')
      near(share(q.hi), 0.27, 0.02, 'The top of the glass below')
    }
    for (const q of up(s)) {
      if (q.lo > 6) near(share(q.lo), 0.58, 0.02, 'The sill upstairs')
      near(share(q.hi), 0.785, 0.02, 'The top of the glass upstairs')
    }
    // The paler plaster begins at the band between the floors.
    const tones = new Set(s.panels.filter((p) => p.lo > 5 && p.lo < 5.1).map((p) => p.tone))
    assert.equal(tones.size, 1)
    assert.ok(s.panels.some((p) => p.hi > 5 && p.hi < 5.1 && !tones.has(p.tone)))
  }
})
test('The wall is cream, warmer below the band, and all surrounds are orange-brown', () => {
  const tone = (n) => [n >> 16, (n >> 8) & 255, n & 255]
  for (const s of [abovyan, pushkin]) {
    const at = (y) => tone(s.panels.find((p) => p.lo < y && p.hi > y && !p.out).tone)
    const [below, above] = [at(3), at(7)]
    // Shares of green and blue in the red, from the shaded wall in the picture of 2025
    near(below[1] / below[0], 0.88, 0.03, 'Green below the band')
    near(below[2] / below[0], 0.7, 0.03, 'Blue below the band')
    near(above[2] / above[0], 0.83, 0.03, 'Blue above the band')
    // Left and right of every opening stands a flat strip of brown paint.
    for (const q of s.holes)
      for (const x of [q.l - 0.1, q.r + 0.1]) {
        const y = (Math.max(q.lo, 0.2) + q.hi) / 2,
          strip = s.stone.find((f) => f.x[0] < x && f.x[1] > x && f.y[0] < y && f.y[1] > y && f.z[1] - f.z[0] < 0.01 && f.z[0] > 0.04 && f.z[0] < 0.13)
        assert.ok(strip, 'No surround at x ' + x.toFixed(2) + ', y ' + y.toFixed(1))
        const [r, g, b] = strip.color
        assert.ok(g / r > 0.62 && g / r < 0.76 && b / r < 0.5, 'The surround at x ' + x.toFixed(2) + ' has the colour ' + strip.color)
      }
  }
})
test('No bright shop shows behind the windows, by day they are dark', () => {
  const home = 30 + 31 * 32 // see rooms.js
  for (const s of [abovyan, pushkin])
    for (const q of s.holes.filter((q) => q.lo > 1)) {
      const pane = s.glass.find((f) => Math.abs(middle(q) - (f.x[0] + f.x[1]) / 2) < 0.01 && Math.abs(f.y[0] - q.lo) < 0.01)
      assert.equal(Math.floor(pane?.view), home, 'Window at x ' + middle(q).toFixed(1))
    }
})
test('Foot, bands and cornice run along both walls and meet at the corner', () => {
  const entry = abovyan.holes.find((q) => q.lo < 0.1)
  for (const [y, out] of [[1.1, 0.12], [4.6, 0.09], [5.2, 0.16], [9.65, 0.14], [10.25, 0.55]]) {
    const at = (s, x) => s.stone.some((f) => f.x[0] <= x && f.x[1] >= x && f.y[0] <= y && f.y[1] >= y && f.z[0] >= out && f.z[1] < 1 && f.z[1] - f.z[0] < 0.01)
    // Awnings, porch and pipes may cover a band, but not cut it.
    for (let x = 0.1; x < abovyan.wall.length + out; x += 0.4) if (y > 2 || x < entry.l - 0.28 || x > entry.r + 0.28) assert.ok(at(abovyan, x), 'Abovyan has a gap at x ' + x.toFixed(1) + ', y ' + y)
    for (let x = 0.05 - out; x < pushkin.wall.length; x += 0.4) assert.ok(at(pushkin, x), 'Pushkin Street has a gap at x ' + x.toFixed(1) + ', y ' + y)
  }
  // Nothing of the foot runs across the entrance.
  const across = abovyan.stone.filter((f) => f.x[1] > entry.l + 0.02 && f.x[0] < entry.r - 0.02 && f.y[1] > 0.2 && f.y[0] < 3 && f.z[1] > 0)
  assert.deepEqual(across.map((f) => f.y[0]), [])
})
test('Both walls are closed from the ground to the cornice', () => {
  for (const s of [abovyan, pushkin])
    for (let x = 0.03; x < s.wall.length; x += 0.1)
      for (let y = 0.03; y < 10.4; y += 0.1) assert.ok([...s.panels, ...s.holes].some((q) => x >= q.l && x <= q.r && y >= q.lo && y <= q.hi), 'Open at ' + x.toFixed(1) + ', ' + y.toFixed(1))
})
test('Nothing of the old house shows through', () => {
  // Its roof sticks out of the walls by 0.06 m between 9.1 and 9.46 m.
  for (const s of [abovyan, pushkin])
    for (let x = 0.05; x < s.wall.length; x += 0.2) for (let y = 9.11; y < 9.5; y += 0.06) assert.ok(s.panels.some((p) => p.out > 0.07 && p.l <= x && p.r >= x && p.lo <= y && p.hi >= y), 'The roof edge shows at x ' + x.toFixed(1) + ', y ' + y.toFixed(2))
  // Where the plaster comes forward to cover it, its underside is closed.
  for (const s of [abovyan, pushkin])
    for (let x = 0.05; x < s.wall.length; x += 0.2) assert.ok(s.stone.some((f) => f.x[0] <= x && f.x[1] >= x && Math.abs(f.y[0] - 9.1) < 0.01 && f.y[1] - f.y[0] < 0.001 && f.z[0] < 0.01 && f.z[1] > 0.07), 'The sky shows below the plaster at x ' + x.toFixed(1))
  // The old ridge lies at 11 m, 6.76 m behind the left end and 6.05 m behind the right one.
  const height = (x, z) => {
    let best = -Infinity
    for (const { corners: [a, ...rest] } of roof.stone)
      for (const [b, c] of [[rest[0], rest[1]], [rest[1], rest[2]]]) {
        const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
        if (Math.abs(d) < 1e-6) continue
        const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d,
          v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d
        if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) best = Math.max(best, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]))
      }
    return best
  }
  for (let t = 0; t <= 1; t += 0.05) {
    const ridge = -6.76 + 0.71 * t
    assert.ok(height(34.5 * t, ridge) > 11.02, 'The old ridge sticks out at x ' + (34.5 * t).toFixed(1))
    for (const z of [-0.2, -3, -9, -12.7]) assert.ok(height(34.3 * t, z) > 10.4, 'The roof is open at x ' + (34.3 * t).toFixed(1) + ', z ' + z)
  }
})
test('Dark blue awnings hang where the picture shows them, with white letters on some below', () => {
  const blue = (f) => f.color[2] > 1.5 * f.color[0] && f.color[2] < 90
  const awnings = (s, upstairs) => {
    const fronts = s.stone.filter((f) => blue(f) && f.kind === 8 && f.z[1] - f.z[0] < 0.01 && f.y[0] > 5 === upstairs)
    return fronts.map((f) => Math.round((f.x[0] + f.x[1]) / 2)).sort((a, b) => a - b)
  }
  for (const upstairs of [false, true]) {
    assert.deepEqual(awnings(abovyan, upstairs), [23, 25, 27, 31])
    assert.deepEqual(awnings(pushkin, upstairs), [1, 3, 7, 9, 11])
  }
  const letters = (s) => s.signs.filter((f) => f.text?.replaceAll(' ', '') === 'PHNX')
  assert.deepEqual(letters(abovyan).map((f) => Math.round((f.x[0] + f.x[1]) / 2)).sort(), [23, 27])
  assert.equal(letters(pushkin).length, 3)
  for (const f of [...letters(abovyan), ...letters(pushkin)]) assert.ok(f.y[1] < 4 && f.z[0] > 0.5, 'The letters do not lie on an awning')
})
test('Number, street and memorial plate say what the real ones say', () => {
  const text = (s) => new Set(s.signs.map((f) => f.text))
  for (const t of ['10', 'ԱԲՈՎՅԱՆ ՓՈՂՈՑ', 'ABOVYAN STREET', 'ՄԱՔՍԻՄ ԳՈՐԿԻՆ', 'МАКСИМ ГОРЬКИЙ']) assert.ok(text(abovyan).has(t), t + ' is missing')
  // The number hangs at the corner, the memorial between the pipe and the wide window.
  for (const f of abovyan.signs) {
    if (f.text === '10') assert.ok(f.x[0] > 33 && f.y[1] < 3)
    if (f.text.includes('ГОРЬКИЙ')) assert.ok(f.x[0] > 11.4 && f.x[1] < 13.1)
  }
  // The clubs that were here before are gone.
  for (const s of [abovyan, pushkin]) for (const t of text(s)) assert.ok(!/epos|bird|cage|provence/i.test(t), t)
})
test('Three balconies with stone balusters hang below their doors', () => {
  const slabs = (s) => s.stone.filter((f) => f.y[1] - f.y[0] < 0.01 && Math.abs(f.y[0] - 5.62) < 0.01 && f.x[1] - f.x[0] > 2.5 && f.z[1] - f.z[0] > 0.8)
  assert.equal(slabs(abovyan).length, 2)
  assert.equal(slabs(pushkin).length, 1)
  for (const s of [abovyan, pushkin])
    for (const f of slabs(s)) {
      const door = up(s).find((q) => q.lo < 6 && q.l > f.x[0] && q.r < f.x[1])
      assert.ok(door, 'No door at the balcony at x ' + f.x[0].toFixed(1))
      const turned = s.stone.filter((q) => q.x[0] > f.x[0] && q.x[1] < f.x[1] && q.y[0] > 5.6 && q.y[1] < 6.2 && q.z[0] > 0.75 && q.z[1] < 1 && q.x[1] - q.x[0] < 0.2)
      assert.ok(turned.length > 80, 'Only ' + turned.length + ' faces for the balusters')
    }
})
test('One can walk along the house, to both doors, to the counter and to the guide', () => {
  const step = 0.25,
    wall = abovyan.wall,
    wide = Math.round((wall.length + 2) / step)
  const at = (i, j) => wall.at(i * step - 1, 0.5 + j * step)
  const seen = new Set(),
    queue = [[0, 3]]
  assert.ok(free(at(0, 3)), 'The left end is blocked')
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 100 + j
    if (i < 0 || j < 0 || i > wide || j > 9 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = (p) => [...seen].some((key) => { const q = at(Math.floor(key / 100), key % 100); return Math.hypot(q.x - p.x, q.z - p.z) < 0.5 })
  assert.ok(reached(at(wide, 3)), 'One does not get to the corner')
  assert.equal(stretch.doors.length, 2)
  for (const p of stretch.doors) assert.ok(reached(p), p.name + ' cannot be reached')
  const stop = historicStops(east, south).find((q) => q.id === house)
  for (const p of [stop.cafe, stop.entrance]) assert.ok(free(p, 0.55) && reached(p), 'The counter is blocked')
})
test('Trees and lamp post stand at the kerb, off the road and out of the house', () => {
  const count = (name) => stretch.solids.filter((q) => q.living === name).length
  assert.deepEqual(['tree', 'lantern', 'porch'].map(count), [5, 1, 1])
  for (const q of stretch.solids)
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road')
        // The porch leans against its own wall.
        assert.ok(q.living === 'porch' || !net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
})
test('Two trees are in blossom, the others bare, and no branch grows into the wall', () => {
  const bark = trees.stone.filter((f) => f.kind === 9)
  for (const [x, top] of [[2.35, 8], [7.1, 9], [16.05, 7], [22.85, 8], [30.6, 10]])
    for (let y = 0.05; y < top; y += 0.1) assert.ok(bark.some((f) => Math.abs(f.x[0] - x) < 3.4 && f.y[0] <= y && f.y[1] >= y), 'The tree at x ' + x + ' is cut at ' + y.toFixed(1))
  // The two old ones on the left are thick, one stem goes up to the second floor.
  const wide = (x, y) => {
    const ring = bark.filter((f) => Math.abs((f.x[0] + f.x[1]) / 2 - x) < 1.6 && f.y[0] <= y && f.y[1] >= y && f.y[1] - f.y[0] > 0.1)
    return Math.max(...ring.map((f) => f.x[1])) - Math.min(...ring.map((f) => f.x[0]))
  }
  assert.ok(wide(2.35, 1) > 0.5 && wide(7.1, 1) > 0.5, wide(2.35, 1) + ' and ' + wide(7.1, 1))
  assert.ok(bark.some((f) => Math.abs(f.x[0] - 7.1) < 0.3 && f.y[0] < 5.5 && f.y[1] > 5.5 && f.x[1] - f.x[0] > 0.1), 'The stem ends too low')
  for (const f of bark) assert.ok(f.z[0] > 0.3 || f.y[0] > 10.42, 'A branch touches the house at x ' + f.x[0].toFixed(1) + ', y ' + f.y[0].toFixed(1) + ', z ' + f.z[0].toFixed(2))
  const petals = trees.stone.filter((f) => Math.min(...f.color) > 180 && f.y[0] > 2)
  assert.ok(petals.length > 6000, 'Only ' + petals.length + ' flowers')
  const at = (x) => petals.filter((f) => Math.abs(f.x[0] - x) < 3.7).length
  assert.ok(at(16.05) > 2500 && at(22.85) > 2500)
  assert.equal(petals.filter((f) => f.x[0] < 10 || f.x[0] > 29).length, 0)
})
test('The lights in the street glow and no cable ends in the air', () => {
  assert.ok(lights.stone.filter((f) => f.kind === 5).length >= 20)
  // From the post to the corner, twice to the pipe: the last bit touches something on the wall.
  for (const [x, y] of [[34.2, 4.6], [21.8, 5.5], [21.8, 7.6]]) {
    const near = (f, gap) => f.x[0] < x + gap && f.x[1] > x - gap && f.y[0] < y + gap && f.y[1] > y - gap
    const end = Math.min(...lights.stone.filter((f) => near(f, 0.03)).map((f) => f.z[0]))
    assert.ok(abovyan.stone.some((f) => near(f, 0) && f.z[1] >= end && f.z[1] < 0.3), 'The cable at x ' + x + ' ends ' + end.toFixed(2) + ' m before the wall')
  }
})
test('Every place stays within its budget', () => {
  for (const s of [abovyan, pushkin, roof, trees, lights]) for (const [name, { near, far }] of Object.entries(s.triangles)) assert.ok(near <= 12000 && far <= 2500, name + ' has ' + near + ' and ' + far + ' triangles')
})
