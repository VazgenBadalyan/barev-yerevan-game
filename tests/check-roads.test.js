import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, size } from '../src/streets.js'
import { aprons, forecourts, isStreet, joints, narrows, tip, tipOf } from '../src/roadPlan.js'
import { kerbRuns, segments } from '../src/kerbs.js'
import { kinds, paintPlan } from '../src/roadPaint.js'
import { crackPixels, crackSide } from '../src/groundNoise.js'
import { cornerGap, furniture, lampPost, lampRow, roadGap, streetThings, tilePoles } from '../src/streetFurniture.js'

// What people from Yerevan called wrong when they looked at the streets.
const map = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))

function tile(i, j) {
  const items = map.features(i, j)
  const network = items.filter((f) => isStreet(f)).sort((a, b) => a.w - b.w)
  // kentron.js asks for the signs and crossings of the next tiles too.
  const fixtures = [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => map.fixtures(i + a, j + b)))
  const zebras = [...new Set(fixtures.filter((p) => p.kind === 'crossing'))]
  const joint = joints(network, fixtures.filter((p) => p.kind !== 'crossing'))
  const others = items.filter((f) => (f.type === 'road' && !isStreet(f) && f.en !== 'Republic Square') || f.type === 'driveway' || f.type === 'path')
  const box = { x: i * size, z: j * size, size }
  const runs = (crossed) => kerbRuns(network, joint, others, crossed, box)
  return { i, j, items, network, ...paintPlan({ streets: network, joint, zebras, arms: map.signals.arms, runs, box }) }
}
function things({ i, j, items }) {
  const owns = (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j
  const recorded = map.fixtures(i, j)
  const posts = tilePoles(items, owns, map)
  for (const s of items)
    if (s.type === 'road' && s.w >= 6.6)
      for (const [x, z] of lampRow(s, map)) {
        const q = owns(x, z) && roadGap(x, z, map) >= 0.5 && !map.solid(x, z) && lampPost(x, z, false, map)
        if (q) posts.push(q)
      }
  const crossings = recorded.filter((q) => q.kind === 'crossing')
  return [...posts, ...streetThings({ i, j, items, crossings, entries: [], trees: [], boxes: [], posts, owns, free: () => true, recorded: recorded.filter((q) => q.kind !== 'crossing') }, map)]
}
// Khanjyan with its long islands, Mashtots, Abovyan, Sayat-Nova, Komitas,
// Tigran Mets, Arshakunyats, Paronyan and the double streets of Arabkir.
const places = [[-5253, 3535], [-6463, 3300], [-5561, 3022], [-5359, 3463], [-6831, 718], [-6095, 4139], [-6720, 4919], [-7272, 3096], [-6120, 216], [-6120, 792], [-5976, 5112], [-5881, 3069], [-6716, 2235], [-7292, 962]]
const tiles = places.map(([x, z]) => tile(Math.floor(x / size), Math.floor(z / size)))
// Here two carriageways touch over a long way.
const twins = [[-52, 9], [-51, 8], [-29, 9], [-53, 9], [-50, 8]].map(([i, j]) => tile(i, j))
const inside = (pts, x, z) => {
  let odd = false
  for (let k = 0, l = pts.length - 1; k < pts.length; l = k++) {
    const a = pts[k],
      b = pts[l]
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) odd = !odd
  }
  return odd
}

test('lamps, signs and bins stand behind the kerb of round corners, never on the asphalt', () => {
  let count = 0,
    near = 0
  for (const t of tiles)
    for (const q of things(t)) {
      const gap = cornerGap(q.x, q.z, map)
      count++
      if (gap < 6) near++
      assert.ok(gap > -0.02, `${q.kind} ${-gap} m out in the road at ${q.x} ${q.z}`)
    }
  assert.ok(count > 250 && near > 8, count + ' things, ' + near + ' near a corner')
})

test('a bus stop that is mapped far from the street stands at its kerb', () => {
  const e = map.edges.find((e) => e.street.en === 'Komitas Avenue' && e.length > 60)
  const at = (d) => ({ kind: 'bus_stop', x: (e.a.x + e.b.x) / 2 - e.nz * d, z: (e.a.z + e.b.z) / 2 + e.nx * d })
  for (const beside of [0.8, 1.6, 4]) {
    const list = []
    furniture(list, at(e.street.w / 2 + beside), map)
    assert.equal(list.length, 1)
    const gap = map.nearest(list[0].x, list[0].z).d - map.nearest(list[0].x, list[0].z).edge.street.w / 2
    assert.ok(gap > 0.4 && gap < 1.4, beside + ' m on the map, ' + gap + ' m in the game')
  }
})

test('one crossing has one zebra, also over two carriageways', () => {
  let count = 0
  for (const t of tiles)
    for (const [k, a] of t.zebras.entries()) {
      count++
      for (const b of t.zebras.slice(k + 1)) {
        if (Math.abs(a.dx * b.dx + a.dz * b.dz) < 0.8) continue
        const u = b.x - a.x,
          v = b.z - a.z
        const along = Math.abs(u * a.dx + v * a.dz),
          across = Math.abs(-u * a.dz + v * a.dx)
        assert.ok(along > (a.depth + b.depth) / 2 - 0.01 || across > a.half + b.half - 0.3, 'two zebras in one place at ' + [a.x, a.z])
      }
    }
  assert.ok(count > 40, count + ' zebras')
})

test('lines end where a larger carriageway begins, they never cross it', () => {
  const wrong = []
  let lines = 0
  for (const t of tiles) {
    const walls = segments(t.network)
    for (const { kind, poly } of t.shapes) {
      if (![kinds.white, kinds.yellow, kinds.red].includes(kind) || poly.length !== 4) continue
      const [a, b, c, d] = poly
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        wide = Math.hypot(d[0] - a[0], d[1] - a[1])
      // Long and thin: a line and not a zebra or an arrow.
      if (l < 2.5 || wide > 0.2) continue
      lines++
      const x = (a[0] + c[0]) / 2,
        z = (a[1] + c[1]) / 2,
        dx = (b[0] - a[0]) / l,
        dz = (b[1] - a[1]) / l
      const under = walls.filter((e) => {
        const s = (x - e.a.x) * e.nx + (z - e.a.z) * e.nz
        return s > 1 && s < e.l - 1 && Math.abs(dx * e.nx + dz * e.nz) > 0.92 && Math.abs((z - e.a.z) * e.nx - (x - e.a.x) * e.nz) < e.f.w / 2 - 0.5
      })
      const streets = new Set(under.map((e) => e.f))
      // Its own street and one more: the line has to be parallel to the larger.
      if (streets.size < 2) continue
      const most = [...streets].sort((p, q) => q.w - p.w || q.pts[0].x - p.pts[0].x || q.pts[0].z - p.pts[0].z)[0]
      if (!under.some((e) => e.f === most && Math.abs(dx * e.nz - dz * e.nx) < 0.02)) wrong.push([Math.round(x), Math.round(z)].join())
    }
  }
  assert.ok(lines > 500, lines + ' lines')
  assert.ok(wrong.length <= lines * 0.005, wrong.length + ' of ' + lines + ' lines run across another street: ' + wrong.slice(0, 5).join(' '))
})

test('two carriageways that touch have a white line between them, no yellow or red one', () => {
  for (const t of [...tiles, ...twins]) {
    const walls = segments(t.network)
    for (const { kind, poly } of t.shapes) {
      if (kind !== kinds.yellow && kind !== kinds.red) continue
      const x = (poly[0][0] + poly[2][0]) / 2,
        z = (poly[0][1] + poly[2][1]) / 2
      const l = Math.hypot(poly[1][0] - poly[0][0], poly[1][1] - poly[0][1])
      if (l < 4) continue
      const dx = (poly[1][0] - poly[0][0]) / l,
        dz = (poly[1][1] - poly[0][1]) / l
      // Asphalt of two streets that go the same way, one on each side.
      const beside = [1.4, -1.4].map((d) => walls.find((e) => {
        const u = x - dz * d - e.a.x,
          v = z + dx * d - e.a.z,
          s = u * e.nx + v * e.nz
        return s > 0 && s < e.l && Math.abs(dx * e.nx + dz * e.nz) > 0.95 && Math.abs(v * e.nx - u * e.nz) < e.f.w / 2 - 0.2
      })?.f)
      // The red frame of parking places lies inside its own street.
      assert.ok(!beside[0] || !beside[1] || beside[0] === beside[1], 'coloured line in the middle of the road at ' + [x, z])
    }
  }
})

test('the ground beside central streets is paved or a lawn, never bare earth', () => {
  let places = 0,
    bare = 0
  for (const name of ['Mesrop Mashtots Avenue', 'Abovyan Street', 'Sayat-Nova Avenue', 'Tumanyan Street', 'Khanjyan Street'])
    for (const t of tiles) {
      const covers = [...aprons(t.network), ...forecourts(t.items.filter((b) => b.type === 'block'), t.network)]
      for (const e of segments(t.network)) {
        if (e.f.en !== name) continue
        for (let s = 3; s < e.l - 3; s += 6)
          for (const d of [1, 3, 5, 6.3].flatMap((d) => [d + e.f.w / 2, -d - e.f.w / 2])) {
            places++
            const x = e.a.x + e.nx * s - e.nz * d,
              z = e.a.z + e.nz * s + e.nx * d
            if (!covers.some((q) => inside(q.pts, x, z))) bare++
          }
      }
    }
  assert.ok(places > 600, places + ' places')
  assert.equal(bare, 0)
})

test('the pointed end of an island is asphalt, and a stone closes the rest', () => {
  let count = 0
  for (const t of tiles)
    for (const { f, pts } of narrows(t.network)) {
      count++
      // The outer sides reach a hand under the two streets, no more. Two avenues
      // have asphalt between their halves all along, see tipOf().
      assert.ok(Math.hypot(pts[2].x - pts[1].x, pts[2].z - pts[1].z) < tipOf(f, f) + 1.2)
    }
  assert.ok(count > 10, count + ' ends')
  // The long island on Khanjyan ends 35 m before Sayat-Nova.
  const { runs } = tiles[0]
  assert.ok(runs.some((q) => Math.hypot(q.x + q.dx * q.from + 5255.6, q.z + q.dz * q.from - 3532) < 0.8 && q.to - q.from < 1.5), 'no stone across the tip')
})

test('cracks are thin, take a few hundredths of the ground and repeat without a seam', () => {
  const n = crackSide,
    pixels = crackPixels()
  assert.equal(pixels.length, n * n * 4)
  let dark = 0,
    seam = 0
  const at = (x, y, c) => pixels[((((y % n) + n) % n) * n + (((x % n) + n) % n)) * 4 + c]
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const far = at(x, y, 2)
      if (far < 18) dark++
      // The way to the crack is as long as the distance says.
      if (far < 250) assert.ok(Math.abs(Math.hypot(at(x, y, 0) - 128, at(x, y, 1) - 128) * 2 - far) < 5)
    }
  for (let y = 0; y < n; y++) for (const c of [2, 3]) seam = Math.max(seam, Math.abs(at(-1, y, c) - at(0, y, c)), Math.abs(at(y, -1, c) - at(y, 0, c)))
  assert.ok(dark / n / n > 0.005 && dark / n / n < 0.05, dark / n / n + ' of the asphalt is a crack')
  // One pixel is 2.7 cm, so two neighbours can differ by 35 of 255.
  assert.ok(seam < 60, seam + ' at the edge of the picture')
})
