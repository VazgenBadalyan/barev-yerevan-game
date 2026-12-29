// Shop fronts with names, tables outside and the signs with the names of streets.
import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import * as city from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { cellOf, kinds, shopKind, signText, words } from '../src/shopKinds.js'
import { goodsSpot, papers, paperSpot, parts, skins } from '../src/shopCodes.js'
import { fonts, plan, row, sheetWidth } from '../src/shopLetters.js'
import { design, doorOf, drawFront, lettersOf } from '../src/shopFronts.js'
import { makers } from '../src/shopSheet.js'
import { drawTerrace, planTerraces, solidsOf, standTerraces, wayBeside } from '../src/shopTerraces.js'
import { drawStreetName, fallingSign, planStreetNames, plateText, plateWords } from '../src/streetNames.js'
import { corners, worth } from '../src/breakables.js'
import { hit, take, bring, update, world } from '../src/breaking.js'
import walls from '../src/carWalls.json' with { type: 'json' }
import * as T from 'three'
import { shopAlignment } from '../src/shopAlignment.js'
import { archedDress, streetExtras, streetSigns } from '../src/shopPlan.js'
import { shopColor } from '../src/dailyShops.js'

const { makeNetwork, east, south } = city
const net = makeNetwork(data)
// The same list as storefronts.js, which needs a browser for its pictures.
const signs = streetSigns(data.shops).concat(streetExtras)
const offset = shopAlignment(net.blocks, signs)
const shops = signs
  .filter((q) => !archedDress(q[0], q[8]) && q[10] !== 10781766406)
  .map(([id, X, Z, nx, nz, w, d, kind, name, role, node]) => {
    const x = east + X / 10,
      z = south + Z / 10,
      forward = offset(id, x, z, nx, nz, w)
    return { id, x: x + nx * forward, z: z + nz * forward, nx, nz, w, d, kind, name, role: role || '', node, seed: (id + Math.abs(X) * 3 + Math.abs(Z) * 17) % 10007, accent: role ? shopColor(role, name) : null }
  })
const names = planStreetNames(net)
const sheet = plan(shops.flatMap((q) => lettersOf(design(q))).concat(plateWords(names)), (font, text) => text.length * 18.2 * fonts[font][2])
const partOf = (look) => Object.keys(parts)[Math.floor(look.front[0] / 64)]
function pieces(shop) {
  const list = []
  const answer = drawFront(makers((corners, look) => list.push({ corners, look, part: partOf(look), detail: look.front[0] % 64 })), shop, sheet.find)
  return { list, answer }
}
const label = (q) => q.name + ' ' + q.id
const drawn = shops.map((shop) => ({ shop, ...pieces(shop) }))

test('Every shop of the map gets a trade that has a room, goods and plain words', () => {
  for (const s of shops) {
    const trade = shopKind(s.kind, s.role, s.name)
    assert.ok(cellOf(trade) >= 0 && words[trade]?.length === 3, label(s) + ' ' + trade)
  }
  assert.equal(kinds.length, 24)
  assert.ok(new Set(shops.map((s) => shopKind(s.kind, s.role, s.name))).size >= 20)
  // What the name says beats the rough group of the map.
  for (const [row, trade] of [[[20, '', 'Հայկ Օպտիկա'], 'optics'], [[14, '', 'Yankee Pub'], 'pub'], [[13, '', 'Mozzarella'], 'snack'], [[15, 'bank', 'ՎՏԲ'], 'bank'], [[15, 'florist', 'Any Rose'], 'flowers']])
    assert.equal(shopKind(...row), trade)
})
test('Signs carry the name of the map without the legal form, and never a private person', () => {
  assert.equal(signText('Arpharmacia Pharmacy LTD', 'pharmacy'), 'Arpharmacia Pharmacy')
  assert.equal(signText('"Սյուզաննա Ստեփանյան" ԱՁ', 'clothes'), words.clothes[0])
  for (const { shop, answer } of drawn) {
    if (!answer) continue
    assert.ok(answer.title.length > 0, label(shop))
    assert.doesNotMatch(answer.title, /["«»]|(^|\s)(ՍՊԸ|ԱՁ|LTD|LLC)$/u, label(shop))
    if (answer.note) assert.ok(Object.values(words).some((list) => list.includes(answer.note)))
  }
})
test('A front stays inside its bay and under the windows of the first floor, and leaves the pavement free', () => {
  for (const { shop, list, answer } of drawn) {
    const { w, d } = shop
    assert.ok(list.length > 8, label(shop))
    const parts3 = new Set(list.map((q) => q.part))
    assert.ok(parts3.has('board') || parts3.has('letters'), label(shop) + ' has no name')
    for (const { corners, look } of list) {
      assert.ok(look.front.every(Number.isFinite) && /^#[0-9a-f]{6}$/i.test(look.tint), label(shop))
      for (const [a, h, o] of corners) {
        assert.ok([a, h, o].every(Number.isFinite), label(shop))
        assert.ok(Math.abs(a) <= w / 2 + 0.001, label(shop) + ' is wider than its bay: ' + a)
        assert.ok(h <= answer.top + 0.001 && h >= -0.13, label(shop) + ' ' + h)
        // Over the way of people everything hangs higher than a head.
        if (o > 0.56) assert.ok(o <= Math.max(d, 0.7) + 0.72 && (h > 2 || h < 0.16), label(shop) + ' stands in the way at ' + h)
        assert.ok(o <= Math.max(d, 1.16) + 0.001 || h < 0.16, label(shop) + ' reaches too far out: ' + o)
      }
    }
  }
})
test('Every shop has glass and a door that one can see, closed ones a shutter', () => {
  let closed = 0
  for (const { shop, list, answer } of drawn) {
    const count = (part) => list.filter((q) => q.part === part).length
    if (shop.role === 'atm') {
      assert.equal(count('paper'), 1, label(shop))
      continue
    }
    if (answer.closed) {
      closed++
      assert.ok(!shop.role && list.some((q) => q.part === 'paint' && q.detail === skins.shutter), label(shop))
      continue
    }
    assert.ok(count('window') + count('door') >= 1, label(shop))
    // LK Food has a separate mapped entrance on its short corner wall.
    assert.equal(count('door'), doorOf(shop, answer) ? 1 : 0, label(shop))
    if (shop.node !== 12745724114 && shop.w >= 1.8) assert.equal(count('door'), 1, label(shop))
    if (answer.trade === 'pharmacy') assert.ok(count('cross') > 0, label(shop) + ' has no green cross')
    if (answer.trade === 'bank' && shop.w > 4) assert.ok(count('paper') > 0, label(shop) + ' has no cash machine')
  }
  assert.ok(closed > 10 && closed < shops.length * 0.06, String(closed))
})
test('Nothing flickers: pieces of different look that lie over each other are 2 cm apart', () => {
  for (const { shop, list } of drawn) {
    const flat = list
      .filter((q) => q.corners.every((c) => Math.abs(c[2] - q.corners[0][2]) < 1e-9))
      .map((q) => ({ ...q, d: q.corners[0][2], l: Math.min(...q.corners.map((c) => c[0])), r: Math.max(...q.corners.map((c) => c[0])), lo: Math.min(...q.corners.map((c) => c[1])), hi: Math.max(...q.corners.map((c) => c[1])) }))
    for (const [i, p] of flat.entries())
      for (const q of flat.slice(i + 1)) {
        if (Math.abs(p.d - q.d) > 0.0199) continue
        const wide = Math.min(p.r, q.r) - Math.max(p.l, q.l),
          tall = Math.min(p.hi, q.hi) - Math.max(p.lo, q.lo)
        if (wide > 0.002 && tall > 0.002 && p.look.tint !== q.look.tint) assert.fail(`${label(shop)}: ${p.part} and ${q.part} at ${p.d.toFixed(3)} and ${q.d.toFixed(3)}`)
      }
  }
})
test('The fronts of a street differ', () => {
  const styles = new Map()
  for (const { answer } of drawn) if (answer) styles.set(answer.style, (styles.get(answer.style) ?? 0) + 1)
  for (const style of ['box', 'panel', 'letters', 'cloth']) assert.ok(styles.get(style) > 40, style)
  assert.ok(new Set(drawn.map(({ answer }) => answer?.board)).size > 25)
})
test('A tight letter sheet reclaims only empty padding and measures each name once', () => {
  const names = Array.from({length: 210}, (_, i) => [String(i),0])
  let calls = 0
  const compact = plan(names, () => { calls++; return 2040 })
  assert.equal(calls,names.length)
  assert.equal(compact.height,105*row)
  assert.ok(compact.widths.every(w=>w-2*compact.pad===2040))
  const tight=plan(names,()=>2044)
  assert.equal(tight.pad,2)
  assert.equal(tight.height,105*row)
  assert.ok(tight.widths.every(w=>w-2*tight.pad===2044))
  const normal=plan(names.slice(0,2),()=>2040)
  assert.equal(normal.pad,6)
  assert.ok(normal.widths.every(w=>w-2*normal.pad===2040))
})

test('All words fit one picture, and each has a place of its own', () => {
  assert.ok(sheet.height <= 4096, String(sheet.height))
  const rows = new Map()
  sheet.places.forEach(([x, k], i) => {
    assert.ok(x >= 0 && x + sheet.widths[i] <= sheetWidth)
    if (!rows.has(k)) rows.set(k, [])
    rows.get(k).push([x, x + sheet.widths[i]])
  })
  for (const list of rows.values()) {
    list.sort((a, b) => a[0] - b[0])
    for (let i = 1; i < list.length; i++) assert.ok(list[i][0] >= list[i - 1][1])
  }
  assert.ok(row * rows.size === sheet.height)
  for (const spot of [...Object.keys(papers).map(paperSpot), goodsSpot(8, 0, 0, 1, 1)]) {
    assert.ok(spot.every((v) => v >= 0 && v <= 1) && spot[0] < spot[2] && spot[1] < spot[3])
  }
})

const visited = Object.values(city).flatMap((v) => (Array.isArray(v) ? v : [])).filter((q) => q && Number.isFinite(q.x) && Number.isFinite(q.z))
const terraces = planTerraces(net, shops, visited)
test('Cafes on the four streets put tables out, and only where people can still pass', () => {
  assert.ok(terraces.length >= 15, String(terraces.length))
  for (const t of terraces) {
    const { shop, l, r, near, far, base } = t
    const at = (a, d) => [shop.x + shop.nz * a + shop.nx * d, shop.z - shop.nx * a + shop.nz * d]
    assert.match(net.nearest(...at(0, 2)).edge.street.en, /Saryan|Abovyan|Tumanyan|Pushkin/)
    assert.ok(l >= -shop.w / 2 && r <= shop.w / 2 && far - near > 1.3, label(shop))
    for (const [a, d] of [[l, near], [r, near], [l, far], [r, far], [(l + r) / 2, far]]) {
      const p = at(a, d),
        road = net.nearest(...p)
      assert.ok(road.d - road.edge.street.w / 2 >= wayBeside - 0.05, label(shop) + ' stands in the way of walkers')
      assert.ok(!net.solid(...p) && Math.abs(elevation(...p) - base) < 0.25, label(shop))
    }
    // The way to the door.
    const door = doorOf(shop, t.plan)
    if (door) assert.ok(l >= door[0] + 0.64 || r <= door[0] - 0.64, label(shop))
    for (const q of visited) {
      const a = (q.x - shop.x) * shop.nz - (q.z - shop.z) * shop.nx,
        d = (q.x - shop.x) * shop.nx + (q.z - shop.z) * shop.nz
      assert.ok(Math.hypot(Math.max(l - a, 0, a - r), Math.max(near - d, 0, d - far)) > 1.8, label(shop) + ' covers a stop')
    }
    const list = []
    drawTerrace(makers((corners, look) => list.push(...corners)), t)
    for (const [a, h, d] of list) {
      assert.ok([a, h, d].every(Number.isFinite))
      if (h < 2 && h > 0.05) assert.ok(d <= far + 0.03 && a >= l - 0.02 && a <= r + 0.02, `${label(shop)} ${a} ${h} ${d}`)
    }
  }
})
test('One walks around the tables and between them to the door', () => {
  const own = makeNetwork(data)
  standTerraces(own, terraces)
  for (const t of terraces) {
    const { shop } = t,
      door = doorOf(shop, t.plan)
    for (const b of solidsOf(t)) assert.ok(own.solid(b.x, b.z, t.base + 0.3), label(shop))
    if (!door) continue
    for (let d = 0.7; d < t.far + 0.6; d += 0.2) {
      const x = shop.x + shop.nz * door[0] + shop.nx * d,
        z = shop.z - shop.nx * door[0] + shop.nz * d
      assert.ok(!own.contact(x, z, 0.45, t.base + 0.3), label(shop) + ' has no way to its door')
    }
  }
})

test('Names of streets hang on a post at the crossing of two streets, Armenian and Latin, over the heads', () => {
  assert.ok(names.length > 300, String(names.length))
  assert.equal(plateText('Աբովյան փողոց'), 'ԱԲՈՎՅԱՆ փող.')
  assert.equal(plateText('Abovyan Street'), 'ABOVYAN Str.')
  assert.equal(plateText('Մեսրոպ Մաշտոցի պողոտա'), 'ՄԵՍՐՈՊ ՄԱՇՏՈՑԻ պող.')
  for (const s of names) {
    const road = net.nearest(s.x, s.z)
    assert.ok(road.d > road.edge.street.w / 2 + 0.4 && !net.solid(s.x, s.z), s.plates[0].en)
    assert.equal(s.plates.length, 2)
    assert.notEqual(s.plates[0].en, s.plates[1].en)
    for (const p of s.plates) {
      assert.match(p.hy, /\p{Script=Armenian}/u)
      assert.match(p.en, /[A-Z]/)
      assert.ok(Math.abs(Math.hypot(...p.u) - 1) < 1e-6)
    }
    const boards = []
    drawStreetName(({ x, z, nx, nz }) => makers((corners, look) => {
      if (partOf(look) === 'board') boards.push(look)
      for (const [a, h, d] of corners) {
        const far = Math.hypot(x + nz * a + nx * d - s.x, z - nx * a + nz * d - s.z)
        assert.ok(far < 2.35 && (far < 0.1 || h > 2.4), s.plates[0].en)
      }
    }), s, sheet.find)
    // Both streets, both languages, both sides.
    assert.equal(boards.length, 2 * plateWords([s]).length)
    for (const plate of s.plates) {
      const spans = plateWords([{ plates:[plate] }])
      for (const [font, text] of [[0,plate.hy],[1,plate.en]]) {
        const parts = spans.filter(([,f])=>f===font)
        assert.equal(parts.map(([part])=>part).join(''), text)
        assert.ok(parts.every(([part])=>sheet.find(part,font)))
      }
    }
    assert.ok(boards.every((q) => q.tint === '#25479a'))
  }
})

test('Nothing invisible stays behind where the sign of a street has fallen', () => {
  const sum = (steps) => { let v = 0; return steps.map((s) => (v += s) / 100) }
  const [x, z] = walls.posts.slice(0, 2).map(sum)
  for (const s of names) for (let i = 0; i < x.length; i++) assert.ok(Math.hypot(x[i] - s.x, z[i] - s.z) > 0.12, `${s.plates[0].en}, ${x[i]} ${z[i]}: a post in carWalls.json`)
})
test('A car knocks the sign of a street over instead of standing in it', () => {
  // Where a piece of the sign really is, as storefronts.js draws it.
  const cornersOf = (s) => {
    const list = []
    drawStreetName(({ x, z, nx, nz }) => makers((piece) => {
      for (const [a, h, d] of piece) list.push(x + nz * a + nx * d, 7 + h, z - nx * a + nz * d)
    }), s, sheet.find)
    return list
  }
  for (const s of names) {
    const place = cornersOf(s),
      { rule } = fallingSign(s, 7, {}),
      mine = corners(rule)
    for (const [axis, at] of [s.x, 7, s.z].entries()) {
      const ends = (list, from) => [Math.min, Math.max].map((f) => f(...list.filter((_, i) => i % 3 === axis)) - from)
      const [a, b] = ends(place, at), [c, d] = ends(mine, 0)
      assert.ok(Math.abs(a - c) < 0.17 && Math.abs(b - d) < 0.17, `${s.plates[0].en}: ${a.toFixed(2)} to ${b.toFixed(2)}, not ${c} to ${d}`)
    }
    // It falls from the pace of a slow car and never stops one.
    assert.ok(rule.soft && worth(rule) < 10e3)
  }
  const s = names[0],
    list = cornersOf(s),
    skin = new T.BufferGeometry()
  skin.setAttribute('position', new T.Float32BufferAttribute(list, 3))
  skin.setAttribute('normal', new T.Float32BufferAttribute(list.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  const q = fallingSign(s, 7, { skin, from: 0, count: list.length / 3 }),
    before = world.ground
  world.ground = () => 7
  bring('sign', [q])
  const lost = hit(s.x, s.z + 0.9, 0.93, 7, 1.32, { x: 0, z: -1 }, { x: 0, z: -12 }, 1285)
  assert.ok(lost && lost.z < 2.5, 'the car drives on')
  for (let t = 0; t < 14; t += 1 / 60) update(1 / 60, { x: s.x + 9, z: s.z }, [], () => true)
  const heights = [...skin.attributes.position.array].filter((_, i) => i % 3 === 1)
  assert.ok(Math.max(...heights) < 9.4 && Math.min(...heights) > 6.8, `it lies on the ground, ${Math.min(...heights)} to ${Math.max(...heights)}`)
  take('sign')
  world.ground = before
})

test('a crowded city keeps the dimensions of signs while staying within a single texture', () => {
  const labels = Array.from({length: 220}, (_, i) => ['Ա' + i, 0])
  let measured = 0
  const atlas = plan(labels, () => { measured++; return 2040 })
  assert.equal(measured, labels.length)
  assert.ok(atlas.height <= 4096)
  for (const [i, pair] of labels.entries()) {
    const spot = atlas.find(...pair)
    assert.equal(spot.long, (2040 + 2 * atlas.pad) / row)
    assert.ok(atlas.widths[i] > 2 * atlas.pad)
    assert.ok(spot.left >= 0 && spot.right <= 1 && spot.top <= 1 && spot.bottom >= 0)
  }
})
