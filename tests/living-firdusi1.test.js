// The houses around the tower of Khanjyan 9/3. The general rules for all stretches are in
// livingStreets.test.js, here is what matters at these three houses.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { frame } from '../src/sites.js'
import { Pen, visible } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/firdusi1.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('firdusi1', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const [buzand, firdusi, school, hut] = [566063300, 133270771, 31822891, 997873246]
const wall = (id, k) => newKit(net, new Pen(true)).wall(id, k)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const near = (a, b, by = 0.01) => Math.abs(a - b) <= by
const middle = (q) => (q.l + q.r) / 2
const { office, old, lyceum, fence, trees, rail } = street

// Builds one place and keeps its walls, openings and words.
const all = street.places.map((place) => {
  const kit = newKit(net, new Pen()),
    find = kit.find,
    walls = [],
    texts = []
  kit.find = (...ask) => {
    const w = find(...ask),
      draw = w.words
    w.words = (...o) => (texts.push(o[1].text.replace(/\n/g, ' ')), draw.apply(w, o))
    walls.push(w)
    return w
  }
  run(street, place, kit)
  return { place, kit, texts, holes: walls.flatMap((w) => w.holes), panels: walls.flatMap((w) => w.panels) }
})
const on = (id, k) => all.filter(({ place }) => place.wall?.[0] === id && place.wall[1] === k)
const holes = (id, k) => on(id, k).flatMap((d) => d.holes).sort((a, b) => a.l - b.l)
const named = (part) => all.filter(({ place }) => place.part === part)
// The drawn faces in the frame of one wall: x along it, y up, z how far it stands out.
function faces(list, w, state = 0) {
  return list.flatMap(({ kit }) => {
    const { pos, levels, color } = kit.pen.stone
    return levels.flatMap((level, i) => {
      if (!visible(level, state)) return []
      const f = [0, 1, 2, 3].map((j) => {
        const [X, Y, Z] = pos.slice((i * 4 + j) * 3, (i * 4 + j) * 3 + 3),
          [dx, dz] = [X - w.X, Z - w.Z]
        return [dx * w.cos + dz * w.sin, Y - w.Y, -dx * w.sin + dz * w.cos]
      })
      f.color = [...color.slice(i * 16, i * 16 + 3)]
      return [f]
    })
  })
}
const top = (list) => Math.max(...list.flat().map((p) => p[1]))

// Number 78 is not in the pictures. It is taken because the game made a clothes shop of it.
test('Takes the walls that can be seen in the pictures and number 78, and no other', () => {
  assert.deepEqual([...street.takes].map(([id, ...k]) => [id, ...k]), [[buzand, 2, 3], [firdusi, 2, 3], [school, 2, 3], [hut, 0, 1, 2, 3]])
  reset()
  accept(stretch)
  for (const [id, ...taken] of street.takes) {
    const block = net.blocks.find((b) => b.id === id)
    for (const k of block.pts.keys()) assert.equal(isTaken(block, k), taken.includes(k), id + ', wall ' + k)
  }
  reset()
})
// Three open trees stand in the yard, they are most of its triangles.
test('The houses stay far below what their tiles may have', () => {
  const sum = { near: 0, far: 0 }
  for (const { place, kit } of all) {
    const t = kit.pen.triangles
    assert.ok(t.near <= (place.part === 'yard' ? 9600 : 6000) && t.far <= 1050, place.name + ' has ' + t.near + ' and ' + t.far + ' triangles')
    sum.near += t.near
    sum.far += t.far
  }
  assert.ok(sum.near <= 32000 && sum.far <= 4000, sum.near + ' and ' + sum.far + ' triangles')
})

test('Number 1/4: windows and door have the heights of the picture', () => {
  const list = holes(buzand, 3)
  for (const o of [office.big, office.small, office.door]) assert.ok(list.some((q) => near(middle(q), o.x) && near(q.lo, o.y) && near(q.hi, o.y + o.h)), 'Nothing opens at ' + o.x)
  // From the corner: big window, way in, small window, upper door
  assert.ok(office.big.x < 2.4 && office.big.w > office.small.w && office.small.x < office.door.x)
  const wide = holes(buzand, 2).filter((q) => q.lo > 4)
  assert.deepEqual(wide.map((q) => +middle(q).toFixed(2)), office.street)
  assert.ok(wide.every((q) => q.r - q.l > 2.5 && q.hi < office.eaves - 1))
})
test('Number 1/4: the parapet hangs over the stair and nothing of the lower, old roof shows', () => {
  const w = wall(buzand, 3),
    list = faces(named('stairWall'), w)
  const front = list.filter((f) => f.every((p) => near(p[2], office.over, 0.02)) && f.some((p) => p[1] > 8))
  assert.ok(front.length >= 2)
  assert.ok(near(Math.min(...front.flat().map((p) => p[1])), office.soffit, 0.02))
  assert.ok(near(top(front), office.ridge, 0.15) && office.ridge > office.eaves + 0.5, 'The roof edge must rise to the middle')
  assert.ok(office.eaves > w.height + 1, 'The house of the map is lower than the real one')
  // The edge of the old roof reaches 6 cm over the street, just above the windows.
  const { panels } = on(buzand, 2)[0]
  assert.ok(panels.every((p) => p.out >= 0.065) && panels.some((p) => p.lo < w.height - 1 && p.hi >= office.eaves))
})
test('Number 1/4: the stone is darker below, and no slab of another tone lies over an opening', () => {
  const light = (n) => (n >> 16) + ((n >> 8) & 255) + (n & 255)
  for (const k of [2, 3]) {
    const [{ panels, kit }] = on(buzand, k),
      [low, high] = [...panels].sort((a, b) => a.lo - b.lo)
    assert.ok(light(low.tone) < light(high.tone) - 30 && near(low.hi, high.lo))
    const w = wall(buzand, k),
      out = panels[0].out + 0.016
    const slabs = faces([{ kit }], w).filter((f) => f.every((p) => near(p[2], out, 0.002)) && near(top(f.map((p) => [p])) - Math.min(...f.map((p) => p[1])), 0.4, 0.01))
    assert.ok(slabs.length > 100, 'Only ' + slabs.length + ' slabs on wall ' + k)
    for (const f of slabs) {
      const [l, r, y] = [Math.min(...f.map((p) => p[0])), Math.max(...f.map((p) => p[0])), Math.min(...f.map((p) => p[1]))]
      assert.ok(!holes(buzand, k).some((q) => q.l < r && q.r > l && q.lo < y + 0.4 && q.hi > y), 'A slab hangs before an opening at ' + l.toFixed(1))
    }
  }
})
test('Number 1/4: the stair climbs in even steps from the yard to the upper door', () => {
  const w = wall(buzand, 3),
    { landings, out, door } = office
  assert.ok(near(landings.at(-1).y, door.y, 0.05), 'The door does not stand on its landing')
  assert.ok(landings.at(-1).from < door.x - door.w / 2 && landings.at(-1).to > door.x + door.w / 2)
  // Treads: flat faces as deep as the stair, without the undersides below them
  const flat = faces(named('stairWall'), w)
    .filter((f) => f.every((p) => near(p[1], f[0][1], 0.001)) && f.some((p) => near(p[2], out, 0.01)) && f.some((p) => p[2] < 0.05))
    .map((f) => ({ x: Math.min(...f.map((p) => p[0])), y: f[0][1] }))
  const treads = flat.filter((q) => q.y > 1.11 && q.y < 4.7 && !flat.some((p) => near(p.x, q.x) && p.y > q.y + 0.01)).sort((a, b) => a.x - b.x)
  assert.ok(treads.length > 18)
  for (const [i, q] of treads.entries()) if (i) assert.ok(q.y - treads[i - 1].y > -0.001 && q.y - treads[i - 1].y < 0.2, 'A step of ' + (q.y - treads[i - 1].y).toFixed(2) + ' m at ' + q.x.toFixed(1))
  assert.ok(near(treads.at(-1).y, landings.at(-1).y))
  // A rail about a metre above every landing
  const rails = faces(named('stairWall'), w).filter((f) => f.every((p) => p[2] > out - 0.15 && p[2] < out + 0.05))
  for (const { from, to, y } of landings) assert.ok(rails.some((f) => f.some((p) => p[1] > y + 0.8 && p[1] < y + 1.1) && f.some((p) => p[0] >= from - 0.1) && f.some((p) => p[0] <= to + 0.1)), 'No rail at ' + y)
})
test('The flag is red, blue and orange from top to bottom, and hangs clear of people', () => {
  const w = wall(buzand, 3),
    cloth = faces(named('stairWall'), w).filter((f) => f.every((p) => p[2] > 3 && p[2] < 3.6 && p[0] < 0.36 && p[1] > 9))
  const band = (test) => cloth.filter((f) => test(f.color) && f.some((p) => p[0] > 0.3)).map((f) => Math.max(...f.map((p) => p[1])))
  const [red, blue, orange] = [([r, g, b]) => r > 2 * g && r > 2 * b, ([r, g, b]) => b > 1.5 * g && b > 1.5 * r, ([r, g, b]) => r > g && g > 2 * b].map(band)
  assert.deepEqual([red.length, blue.length, orange.length], [1, 1, 1])
  assert.ok(red[0] > blue[0] && blue[0] > orange[0])
  assert.ok(Math.min(...cloth.flat().map((p) => p[1])) > 9.5 && top(cloth) < 14)
})

test('Number 80: a row of round arches two metres apart over square windows', () => {
  const list = holes(firdusi, 3).filter((q) => q.l > old.split)
  const arches = list.filter((q) => q.arch > 0)
  assert.deepEqual(arches.map((q) => +middle(q).toFixed(2)), old.arches)
  for (const i of [1, 2, 3]) assert.ok(near(middle(arches[i]) - middle(arches[i - 1]), 2, 0.05))
  for (const q of arches) assert.ok(near(q.hi, old.upper.y + old.upper.h) && near(q.arch, old.upper.w / 2), 'The head at ' + middle(q) + ' is not round')
  // The third one is the door to the balcony, so it reaches lower.
  assert.deepEqual(arches.map((q) => q.lo < 5), [false, false, true, false, false])
  const low = list.filter((q) => !q.arch && q.lo > 1)
  assert.deepEqual(low.map((q) => +middle(q).toFixed(2)), old.arches.slice(0, 4))
  assert.ok(low.every((q) => near(q.lo, old.low.y) && near(q.hi, old.low.y + old.low.h)))
})
test('Number 80: the stucco house is a floor higher, the white roof shows behind the edge', () => {
  const w = wall(firdusi, 3)
  assert.ok(near(top(faces(named('gallery'), w)), old.tops[1], 0.1) && old.tops[1] > old.tops[0])
  assert.ok(old.tops[0] > old.eaves + 3)
  const roof = faces(named('arches'), w)
  assert.ok(near(top(roof), old.ridge, 0.05))
  // Seen from the street the ridge must stand higher than the edge in front of it.
  const eye = 2.76,
    far = 27
  assert.ok((old.ridge - eye) / (far + 6.1) > (old.eaves + 0.2 - eye) / (far - 0.55), 'The roof is too flat to be seen')
})
test('Number 80: the wall behind the stair is bare and nothing of the old house comes through', () => {
  const [{ panels, holes: open }] = on(firdusi, 2)
  assert.equal(open.length, 0)
  // The pale edge of the old roof stands 6 cm out at a height of 7.3 m.
  for (const p of panels) assert.ok(p.out >= 0.065 && p.hi > 8)
  const strip = faces(named('gallery'), wall(firdusi, 3)).filter((f) => f.every((p) => near(p[2], 0.09, 0.005)))
  assert.ok(strip.some((f) => f.some((p) => p[1] < 7) && f.some((p) => p[1] > 7.6)))
})
test('Number 78 has no shop windows, and its pale old roof edge is hidden', () => {
  const glass = [0, 1, 2, 3].flatMap((k) => holes(hut, k)).filter((q) => q.lo > 0.5)
  assert.equal(glass.length, 4)
  for (const q of glass) assert.ok(q.r - q.l < 1 && q.hi - q.lo < 1.3)
  for (const k of [0, 1, 2, 3]) {
    const w = wall(hut, k),
      apron = faces(on(hut, k), w).filter((f) => f.every((p) => p[2] > 0.55 && p[2] < 0.65) && f.some((p) => p[1] > 4.4))
    assert.ok(Math.min(...apron.flat().map((p) => p[0])) < -0.5 && Math.max(...apron.flat().map((p) => p[0])) > w.length + 0.5, 'The edge shows on wall ' + k)
  }
})
test('The striped rail keeps off the road and leaves a way in at both ends', () => {
  const place = named('guard')[0].place,
    at = newKit(net, new Pen(true)).ground(...place.spot, place.look)
  for (let x = 0; x <= rail.long; x += 0.5) assert.ok(!free(at.at(x)), 'One can walk through the rail')
  assert.ok(rail.y < 0.45, 'Too high to jump over')
  assert.ok([1.2, 1.4, 1.6].some((x) => [-1, 0, 1].every((z) => free(at.at(-x, z)))), 'No way between the flag pole and the rail')
  assert.ok([-1.5, 0, 1.5].every((z) => free(at.at(rail.long + 3, z))), 'No way past the sign')
})
test('The fence joins the corner of 1/4 and is higher than a person', () => {
  const w = wall(buzand, 3)
  assert.ok(fence.h > 2.2 && fence.from[0] < w.length && fence.from[1] < 0.5)
  for (let t = 0.05; t < 1; t += 0.1) assert.ok(!free(w.at(fence.from[0] + (fence.to[0] - fence.from[0]) * t, fence.from[1] + (fence.to[1] - fence.from[1]) * t), 0.1), 'One can walk through the fence')
})

test('The school: three rows of windows in threes, one narrow window before the entrance', () => {
  const list = holes(school, 3)
  const rows = lyceum.floors.map(({ y, h }) => list.filter((q) => near(q.lo, y) && near(q.hi, y + h)).sort((a, b) => a.l - b.l))
  assert.deepEqual(rows.map((r) => r.length), [19, 20, 20], 'Basement, ground floor, upper floor')
  const left = rows[2].filter((q) => middle(q) < lyceum.narrow - 0.5).map(middle)
  assert.equal(left.length, 9)
  const gaps = left.slice(1).map((x, i) => x - left[i])
  for (const i of [2, 5]) for (const j of [0, 1, 3, 4, 6, 7]) assert.ok(gaps[i] > gaps[j] + 0.4, 'The groups of three do not stand apart')
  const narrow = rows[1].filter((q) => q.r - q.l < 1)
  assert.equal(narrow.length, 1)
  assert.ok(middle(narrow[0]) > left.at(-1) && middle(narrow[0]) < lyceum.axis)
  // The windows stand above each other, and no pipe runs over one.
  for (const q of rows[1]) assert.ok(rows[2].some((p) => near(middle(p), middle(q))))
  for (const x of lyceum.pipes) assert.ok(!list.some((q) => x > q.l - 0.1 && x < q.r + 0.1), 'A pipe hangs before a window at ' + x.toFixed(1))
})
test('The school: grey stone below, brown stone above, white roof over the eaves', () => {
  for (const { panels } of named('schoolWall')) {
    const [foot, brown] = [...panels].sort((a, b) => a.lo - b.lo)
    assert.ok(near(foot.hi, lyceum.change) && near(brown.lo, lyceum.change) && near(brown.hi, lyceum.top))
    assert.ok(foot.kind === 'rough' && brown.kind === 'rough' && foot.tone !== brown.tone)
  }
  // From the other side of the street, 26 m away, the slope is steeper than the look up.
  const eye = 2.4,
    far = 26
  assert.ok((lyceum.ridge - eye) / (far + lyceum.deep) - (lyceum.top + 0.1 - eye) / (far - 0.42) > 0.015, 'The roof is too flat to be seen')
  const w = wall(school, 3),
    ridge = faces(named('schoolWall'), w, 2).filter((f) => f.some((p) => near(p[1], lyceum.ridge, 0.03)))
  assert.ok(Math.min(...ridge.flat().map((p) => p[0])) < 0.1 && Math.max(...ridge.flat().map((p) => p[0])) > w.length - 0.1, 'The roof ends before the wall does')
})
test('The school: rough stones stand out from the wall, none before a window', () => {
  const w = wall(school, 3),
    stones = named('schoolWall').flatMap((d) => faces([d], w)).filter((f) => f.every((p) => p[2] > 0.028 && p[2] < 0.071 && near(p[2], f[0][2], 0.001)) && f[1][0] - f[0][0] > 0.44 && f[1][0] - f[0][0] < 0.96 && near(f[2][1] - f[1][1], 0.28, 0.01))
  assert.ok(stones.length > 250, 'Only ' + stones.length)
  for (const f of stones) assert.ok(!holes(school, 3).some((q) => q.l < f[1][0] && q.r > f[0][0] && q.lo < f[2][1] && q.hi > f[0][1]), 'A stone hangs before an opening at ' + f[0][0].toFixed(1))
})
test('The trees before the school are thin, and none grows in front of the entrance', () => {
  assert.ok(trees.length >= 6)
  for (const t of trees) assert.ok(t.r <= 0.25 && t.h < 13 && Math.abs(t.x - lyceum.axis) > 4)
})

test('One can reach every door, walk along the school and cross the yard', () => {
  for (const p of stretch.doors) assert.ok(free(p), p.name + ' is blocked')
  const s = wall(school, 3)
  const ways = (z) => Array.from({ length: 200 }, (_, i) => s.at(0.5 + (i * (s.length - 1)) / 199, z))
  assert.ok([2.2, 2.6, 3, 3.4].some((z) => ways(z).every((p) => free(p) || net.contact(p.x, p.z, 0.36, 0))), 'The way along the school is blocked')
  // Both places where the pictures were taken, and the way in to the yard of the tower
  for (const p of [{ x: -5823, z: 4081 }, { x: -5834.3, z: 4071.5 }, { x: -5840.4, z: 4262.6 }]) assert.ok(free(p), 'Something stands at ' + p.x + ', ' + p.z)
  // Past the striped rail, as the cars do, and on between the two houses
  const way = [{ x: -5823, z: 4081 }, { x: -5832.5, z: 4077.5 }, { x: -5834, z: 4097 }]
  for (const [i, to] of way.entries()) for (let t = 0; i && t <= 1; t += 0.02) assert.ok(free({ x: way[i - 1].x + (to.x - way[i - 1].x) * t, z: way[i - 1].z + (to.z - way[i - 1].z) * t }), 'The way into the yard is blocked')
})
test('Only words from the map are written on the houses', () => {
  const texts = [...new Set(all.flatMap((d) => d.texts))].sort()
  // The brass plate of 1/4 cannot be read, so it carries the address.
  assert.deepEqual(texts, ['78', 'ԴՊՐՈՑ 3 Մանուկ Աբեղյան', 'ՓԱՎՍՏՈՍ ԲՈՒԶԱՆԴԻ 1/4'].sort())
})
