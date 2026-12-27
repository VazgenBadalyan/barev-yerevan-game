// Abovyan 31, the black house. The general rules for all stretches are in
// livingStreets.test.js, here is what matters at this place.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { fruitStop } from '../src/abovyanWalk.js'
import { frame } from '../src/sites.js'
import { makeNetwork } from '../src/streets.js'
import { Pen } from '../src/living/pen.js'
import { accept, isTaken, newKit, reset, run, survey } from '../src/living/plan.js'
import * as street from '../src/living/streets/abovyanhouse31.js'

const house = 49770052
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
const stretch = survey('abovyanhouse31', street, net)
const streets = makeNetwork(data)
streets.registerSite(frame(0, 0, 0), stretch.solids)
const free = (p, r = 0.36) => !streets.contact(p.x, p.z, r, 0)
const draw = (part) => {
  const kit = newKit(net, new Pen())
  return { pen: kit.pen, w: run(street, street.places.find((p) => p.part === part), kit) }
}
const parts = Object.fromEntries(street.places.map((p) => [p.part, draw(p.part)]))
const black = ['leftSide', 'leftEnd', 'leftInner', 'middle', 'rightInner', 'rightEnd', 'rightSide']
const middle = (q) => (q.l + q.r) / 2
// Heights as shares of the way from the plinth to the top of the attic
const foot = -0.45
const share = (w, y) => (y - foot) / (w.height - foot)
const level = (w, v) => foot + v * (w.height - foot)
// The openings of the rooms, floor by floor from left to right. Those of the stairs are not in line.
const stair = (part, q) => part === 'middle' && (middle(q) < 3 || middle(q) > 15)
const floors = (part) => {
  const { w } = parts[part],
    list = [[], [], [], []]
  for (const q of w.holes.filter((q) => !stair(part, q))) list[[0.19, 0.4, 0.63, 1].findIndex((v) => share(w, q.hi) < v)].push(q)
  return list.map((row) => row.sort((a, b) => a.l - b.l))
}
// The faces of a sheet, seen from the wall: their corners as [x, y, z].
function faces({ pen, w }, name = 'stone', wanted = () => true) {
  const sheet = pen[name]
  return Array.from({ length: sheet.count / 4 }, (_, q) => q).filter(wanted).map((q) =>
    [0, 1, 2, 3].map((i) => {
      const [x, y, z] = sheet.pos.slice((q * 4 + i) * 3, (q * 4 + i) * 3 + 3),
        [dx, dz] = [x - w.X, z - w.Z]
      return [dx * w.cos + dz * w.sin, y - w.Y, dz * w.cos - dx * w.sin]
    }),
  )
}
const [least, most] = [Math.min, Math.max].map((f) => (p, i) => f(...p.map((c) => c[i])))
// Upright faces that look to the street
const upright = (part) => faces(parts[part]).filter((p) => most(p, 2) - least(p, 2) < 0.002)
const near = (value, wanted, slack, what) => assert.ok(Math.abs(value - wanted) < slack, what + ': ' + value.toFixed(3) + ' instead of ' + wanted)
function offRoad({ x, z }) {
  return Math.min(
    ...net.near(x, z).map((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2
    }),
    Infinity,
  )
}

test('Takes the front to Abovyan Street with both sides and leaves the yard alone', () => {
  assert.deepEqual([...stretch.walls.values()].map(({ b, k }) => [b.id, k]).sort((a, b) => a[1] - b[1]), [2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => [house, k]))
  reset()
  accept(stretch)
  const block = net.blocks.find((b) => b.id === house)
  for (const k of [0, 1, 11]) assert.ok(!isTaken(block, k), 'Wall ' + k + ' has no photo')
  reset()
  assert.ok(!isTaken(block, 5), 'Without living streets the old wall must come back')
})
test('The ends stand in front of the middle, on the side of Abovyan Street', () => {
  const { w } = parts.middle
  for (const part of ['leftEnd', 'rightEnd']) {
    const q = parts[part].w,
      p = q.at(q.length / 2, 0)
    near((p.z - w.Z) * w.cos - (p.x - w.X) * w.sin, 3.75, 0.25, part + ' stands out')
  }
  const across = w.at(w.length / 2, 17.5)
  assert.ok(offRoad(across) < 1, 'The road runs in front of the middle')
})
test('Four floors: four windows between two stairs, one in each end, three on each side', () => {
  // Shares of the length, measured in the picture of the whole front
  const { w } = parts.middle
  for (const row of floors('middle')) {
    assert.equal(row.length, 4)
    for (const [i, x] of [0.249, 0.418, 0.582, 0.751].entries()) near(middle(row[i]) / w.length, x, 0.012, 'Window ' + (i + 1))
  }
  for (const part of ['leftEnd', 'rightEnd']) {
    assert.deepEqual(floors(part).map((row) => row.length), [1, 1, 1, 1])
    for (const q of parts[part].w.holes) near(middle(q) / parts[part].w.length, 0.5, 0.01, 'The window of the ' + part)
  }
  for (const part of ['leftSide', 'rightSide']) assert.deepEqual(floors(part).map((row) => row.length), [3, 3, 3, 3])
  for (const part of ['leftInner', 'rightInner']) assert.equal(parts[part].w.holes.length, 0)
})
test('Sills, balcony doors and tops lie at the heights of the photo', () => {
  // Measured in "Բնակելի տուն, Աբովյան 31, ArmAg (1).jpg"
  const sills = [0.278, 0.502, 0.739],
    doors = [0.223, 0.464, 0.691],
    tops = [0.392, 0.62, 0.855]
  // Balconies: at both outer windows on the second floor, in the loggia, on the loggia
  const balcony = { middle: [[0, 3], [1, 2], [1, 2]], leftEnd: [[0], [], []], rightEnd: [[0], [], []] }
  for (const part of black)
    for (const [i, row] of floors(part).slice(1).entries())
      for (const [n, q] of row.entries()) {
        const { w } = parts[part],
          what = part + ', floor ' + (i + 2) + ', window ' + (n + 1)
        near(share(w, q.lo), (balcony[part]?.[i].includes(n) ? doors : sills)[i], 0.012, what + ', lower edge')
        near(share(w, q.hi), tops[i], 0.012, what + ', upper edge')
      }
})
test('The windows of the two stairs lie between the floors', () => {
  const { w } = parts.middle
  for (const side of [(q) => middle(q) < 3, (q) => middle(q) > 15]) {
    const list = w.holes.filter(side).sort((a, b) => a.lo - b.lo)
    assert.equal(list.length, 5, 'A door, two high windows and a pair at the top')
    near(share(w, list[1].hi), 0.311, 0.012, 'The first one ends')
    near(share(w, list[2].lo), 0.385, 0.012, 'The second one begins')
    near(share(w, list[2].hi), 0.541, 0.012, 'The second one ends')
  }
})
test('Belt and cornice run round the black house at one height and hide the edge of the old roof', () => {
  for (const part of black) {
    const { w } = parts[part],
      list = upright(part)
    for (let x = 0.1; x < w.length; x += 0.4) {
      const at = (y) => Math.max(...list.filter((p) => least(p, 0) <= x && most(p, 0) >= x && least(p, 1) <= y && most(p, 1) >= y).map((p) => p[0][2]))
      assert.ok(at(level(w, 0.679)) > 0.35, part + ' has no belt at x ' + x.toFixed(1))
      assert.ok(at(level(w, 0.944)) > 0.9, part + ' has no cornice at x ' + x.toFixed(1))
      for (let y = level(w, 0.96); y < w.height + 0.02; y += 0.05) assert.ok(at(y) > 0.045, 'The old roof shows on ' + part + ' at x ' + x.toFixed(1))
    }
  }
  // The plates of two walls meet at an outer corner.
  for (const [a, b] of [['leftSide', 'leftEnd'], ['rightEnd', 'rightSide']]) {
    const reach = (part, i, f) => f(...faces(parts[part]).filter((p) => share(parts[part].w, most(p, 1)) > 0.93 && share(parts[part].w, most(p, 1)) < 0.95).map((p) => (i ? most : least)(p, 0)))
    const right = reach(a, 1, Math.max) - parts[a].w.length,
      left = -reach(b, 0, Math.min)
    assert.ok(Math.max(right, left) > 0.9, 'The cornice is open between ' + a + ' and ' + b)
  }
})
test('Every black wall has its rows of raised blocks between the openings', () => {
  for (const part of black) {
    const { w } = parts[part],
      list = upright(part).filter((p) => Math.abs(p[0][2] - 0.07) < 0.002)
    const levels = new Set(list.map((p) => least(p, 1).toFixed(2)))
    assert.ok(levels.size > 22, part + ' has only ' + levels.size + ' rows')
    for (const p of list) for (const q of w.holes) assert.ok(least(p, 0) > q.r - 0.01 || most(p, 0) < q.l + 0.01 || least(p, 1) > q.hi - 0.01 || most(p, 1) < q.lo + 0.01, 'A block covers a window of ' + part)
  }
})
test('Three columns carry the balcony between the third and fourth floor', () => {
  const { w } = parts.middle,
    list = faces(parts.middle)
  for (const x of [6.38, 9.13, 11.88])
    for (let v = 0.5; v < 0.625; v += 0.02) {
      const y = level(w, v)
      assert.ok(list.some((p) => Math.abs(least(p, 0) + most(p, 0) - 2 * x) < 0.4 && most(p, 0) - least(p, 0) < 0.6 && least(p, 2) > 0.5 && least(p, 1) <= y && most(p, 1) >= y), 'The column at x ' + x + ' is cut')
    }
  const slab = list.filter((p) => least(p, 1) === most(p, 1) && most(p, 2) > 1.3 && Math.abs(share(w, p[0][1]) - 0.689) < 0.01)
  assert.ok(slab.some((p) => most(p, 0) - least(p, 0) > 6), 'The upper balcony has no floor')
})
test('The pale annex begins behind the third window of the right side and ends below the attic', () => {
  for (const part of ['annexFront', 'annexSide']) {
    const { w } = parts[part],
      tones = w.panels.filter((p) => p.kind === 'plaster')
    const light = tones.filter((p) => share(w, p.hi) < 0.93),
      dark = tones.filter((p) => share(w, p.lo) > 0.9)
    assert.ok(light.length && dark.length, part + ' lacks its pale wall or the black house above it')
  }
})
test('Every door can be reached from both ends of the pavement', () => {
  const { w } = parts.middle,
    step = 0.3,
    [from, wide] = [-13, 150]
  const at = (i, j) => w.at(from + i * step, 0.4 + j * step)
  const seen = new Set(),
    queue = [[10, 34]]
  assert.ok(free(at(10, 34)), 'The left end of the pavement is blocked')
  while (queue.length) {
    const [i, j] = queue.pop(),
      key = i * 1000 + j
    if (i < 0 || j < -45 || i > wide || j > 52 || seen.has(key) || !free(at(i, j))) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  const reached = (p, r = 0.6) => [...seen].some((key) => {
    const i = Math.round(key / 1000),
      q = at(i, key - i * 1000)
    return Math.hypot(q.x - p.x, q.z - p.z) < r
  })
  assert.ok(reached(w.at(28, 10)), 'One cannot walk to the right end')
  assert.equal(stretch.doors.length, 4)
  for (const p of stretch.doors) assert.ok(reached(p), p.name + ' cannot be reached')
  // The foot of the steps to the shops
  for (const [x, z] of [[13.71, 2.6], [8.45, 3.4], [21.33, 5.8]]) assert.ok(reached(w.at(x, z), 0.5), 'One cannot walk to the steps at x ' + x)
})
test('The fruit stand of the game keeps its place, the yellow awning hangs above its red one', () => {
  for (const p of [fruitStop, fruitStop.entrance, fruitStop.cafe]) if (!net.contact(p.x, p.z, 0.5, 0)) assert.ok(free(p, 0.5))
  const { w } = parts.rightSide,
    cloth = faces(parts.rightSide, 'stone', (q) => Math.floor(parts.rightSide.pen.stone.kind[q * 4]) === 8)
  assert.ok(cloth.length > 20)
  for (const p of cloth) {
    const x = (least(p, 0) + most(p, 0)) / 2
    assert.ok(least(p, 1) - w.grade(Math.min(w.length, Math.max(0, x)), 1) > 2.3, 'The awning hangs too low at x ' + x.toFixed(1))
    assert.ok(most(p, 2) < 1.3)
  }
})
test('Everything on the pavement stays off the road and out of the house', () => {
  const count = (name) => stretch.solids.filter((q) => q.living === name).length
  assert.deepEqual(['tree', 'advert', 'pole', 'container', 'kiosk', 'post'].map(count), [8, 3, 2, 2, 1, 1])
  for (const q of stretch.solids) {
    if (q.living === 'steps') continue
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const c = Math.cos(q.angle),
          s = Math.sin(q.angle)
        const p = { x: q.x + u * q.w * c - v * q.d * s, z: q.z + u * q.w * s + v * q.d * c }
        assert.ok(offRoad(p) > 0, q.living + ' reaches the road')
        assert.ok(!net.solid(p.x, p.z), q.living + ' reaches into a house')
      }
  }
})
test('Trees, lamps and boards stand where the two photographers saw them', () => {
  // Degrees to the right of the line across the street, from the place of picture ArmAg (1) and of ArmAg (3)
  const seen = [
    ['tree', -29.4, -58.3],
    ['tree', -17.7, -53.8],
    ['tree', -5.4, -49],
    ['tree', 18.7, -35],
    ['tree', 25, -21.6],
    ['tree', 27.6, -27],
    ['pole', -32.9, -59.4],
    ['pole', 12.6, -38.2],
    ['advert', -23.3, -55.6],
    ['advert', 7.2, -41.6],
    ['advert', 30.1, -23.3],
    ['kiosk', -15.1, -52.5],
    ['post', 19.9, -33.4],
  ]
  const { w } = parts.middle
  const angle = (q, [x, z]) => {
    const [dx, dz] = [q.x - w.X, q.z - w.Z]
    return (Math.atan2(dx * w.cos + dz * w.sin - x, z - dz * w.cos + dx * w.sin) * 180) / Math.PI
  }
  for (const [name, first, second] of seen) {
    const off = stretch.solids.filter((q) => q.living === name).map((q) => Math.max(Math.abs(angle(q, [10.15, 34.1]) - first), Math.abs(angle(q, [33.5, 33.1]) - second)))
    assert.ok(Math.min(...off) < 2, 'No ' + name + ' at ' + first + ' and ' + second + ' degrees, the nearest is ' + Math.min(...off).toFixed(1) + ' off')
  }
})
test('Both tall lamps reach over the road with two heads, a small one lights the pavement', () => {
  for (const part of ['pavementLeft', 'pavementRight']) {
    const glow = faces(parts[part], 'stone', (q) => Math.floor(parts[part].pen.stone.kind[q * 4]) === 5).map((p) => [0, 1, 2].map((i) => p.reduce((n, c) => n + c[i] / 4, 0)))
    const pole = part === 'pavementLeft' ? [-5.4, 11.2] : [15.5, 9.9]
    assert.equal(glow.length, 3)
    for (const [x] of glow) near(x, pole[0], 0.3, 'A lamp turns aside on ' + part)
    assert.deepEqual(glow.map(([, , z]) => (z - pole[1] > 2 ? 'road' : z < pole[1] ? 'house' : 'wrong')).sort(), ['house', 'road', 'road'])
  }
})
test('The rows are of black stone without a colour, the annex is pale', () => {
  const colours = (part, kind) => {
    const { stone } = parts[part].pen
    return Array.from({ length: stone.count / 4 }, (_, q) => q).filter((q) => Math.floor(stone.kind[q * 4]) === kind).map((q) => [...stone.color.slice(q * 16, q * 16 + 3)])
  }
  for (const part of black)
    for (const c of colours(part, 1)) {
      assert.ok(Math.max(...c) < 105, part + ' has light stone: ' + c)
      assert.ok(Math.max(...c) - Math.min(...c) < 16, part + ' has coloured stone: ' + c)
    }
  for (const part of ['annexFront', 'annexSide']) assert.ok(colours(part, 3).some((c) => Math.min(...c) > 140), part + ' is not pale')
})
test('The trees stand on their trunks and keep their leaves out of the wall', () => {
  for (const part of ['pavementLeft', 'pavementRight']) {
    const green = faces(parts[part], 'leaf')
    assert.ok(green.length > 300)
    for (const p of green) {
      const [x, y, z] = [0, 1, 2].map((i) => p.reduce((n, c) => n + c[i] / 4, 0))
      const wall = x < 0 || x > 18.25 ? 3.75 : 0
      assert.ok(z > wall + 0.3, 'Leaves grow into the wall at x ' + x.toFixed(1) + ', y ' + y.toFixed(1))
    }
  }
})
test('Only shops from the map have a name, all other signs say what was sold there', () => {
  const words = [...new Set(Object.values(parts).flatMap((p) => p.pen.texts.map((q) => q.text)))]
  const names = ['Երևան Մոբայլ', 'Երևան Մոբայլ\nհեռախոսներ', 'Blit bakery', 'Մարինա']
  const plain = ['31', 'ԱԲՈՎՅԱՆ 31', 'ՏՊԱԳՐՈՒԹՅՈՒՆ\nPRINTING', 'ՊԱՏՃԵՆԱՀԱՆՈՒՄ', 'ԹԱՐԳՄԱՆՈՒԹՅՈՒՆ', 'ՄՈՒՏՔ', 'ՏՈՐԹԵՐ\nհրուշակեղեն', 'ԱՊԱՌԻԿ\nՏԵՂՈՒՄ', 'ՕԾԱՆԵԼԻՔ', 'ԿՈՇԻԿ', 'SHOES', 'ՊԱՅՈՒՍԱԿ', 'BAG', 'ԵՐԵՎԱՆ\nիմ քաղաք', 'ԱԲՈՎՅԱՆ\nփողոց', 'P']
  assert.deepEqual(words.sort(), [...names, ...plain].sort())
  // The number hangs beside the red board at the left end.
  assert.ok(parts.leftEnd.pen.texts.some((q) => q.text === '31'))
})
test('It looks the same each time and stays cheap', () => {
  const sum = { near: 0, far: 0 }
  for (const [part, old] of Object.entries(parts)) {
    const again = draw(part)
    for (const sheet of ['stone', 'glass', 'sign', 'leaf']) assert.deepEqual(again.pen[sheet].pos, old.pen[sheet].pos)
    const cost = again.pen.triangles
    assert.ok(cost.near < 7500 && cost.far < 1600, part + ' has ' + cost.near + ' and ' + cost.far + ' triangles')
    sum.near += cost.near
    sum.far += cost.far
  }
  assert.ok(sum.near < 21000 && sum.far < 4800, 'The house has ' + sum.near + ' and ' + sum.far + ' triangles')
})
