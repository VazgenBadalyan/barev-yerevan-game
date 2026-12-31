// The painted walls and the carpet: places, surfaces, drawings, what the map says about them.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import * as map from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { Pen } from '../src/living/pen.js'
import { findBlock, newKit, run } from '../src/living/plan.js'
import { painting, pictures } from '../src/muralArt.js'
import { muralCards, streetArt, works } from '../src/muralGuide.js'
import { murals } from '../src/muralPlan.js'
import { ahead, choose, far, lineFrame, muralHere, near, roadShape, wallFrame, wallShape } from '../src/muralShape.js'

const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = map.makeNetwork(data)
const frameOf = (m) => (m.line ? lineFrame(...m.line) : wallFrame(...m.wall, net))
const onWalls = murals.filter((m) => !m.ground)
const inside = (q, m) => q.x > m.from && q.x < m.to && q.y + q.h / 2 > m.bottom && q.y + q.h / 2 < m.top

test('The street art follows its own buildings and terrain across district visits', () => {
  const city = { blocks: [], resident: () => false }
  assert.deepEqual(murals.filter(plan => muralHere(plan, city)), [])
  const narekatsi = murals.find(plan => plan.key === 'narekatsi')
  city.blocks = [findBlock(net, narekatsi.wall[0])]
  assert.deepEqual(murals.filter(plan => muralHere(plan, city)), [narekatsi])
  city.blocks = net.blocks
  city.resident = () => true
  assert.ok(murals.every(plan => muralHere(plan, city)))
  city.blocks = []
  city.resident = () => false
  assert.deepEqual(murals.filter(plan => muralHere(plan, city)), [])
})

test('every picture has a drawing, a place and a size that phones and graphics cards can take', () => {
  assert.equal(new Set(murals.map((m) => m.key)).size, murals.length)
  assert.deepEqual(murals.map((m) => m.key).sort(), Object.keys(pictures).sort())
  for (const m of murals) {
    assert.ok((m.side ?? 1024) <= 2048, m.key)
    if (m.ground) continue
    const f = frameOf(m)
    assert.ok(m.from >= 0 && m.to <= f.length + 0.02 && m.to > m.from, m.key + ' leaves its wall of ' + f.length.toFixed(2) + ' m')
    assert.ok(m.top > m.bottom && Math.max(m.top, m.gable?.[1] ?? 0) <= f.height + 0.6, m.key + ' is higher than its house of ' + f.height + ' m')
    // A picture that is stretched shows faces that are too thin or too fat.
    const [x0, y0, x1, y1] = m.area ?? pictures[m.key].units
    const across = (m.to - m.from) / (x1 - x0), up = (m.top - m.bottom) / (y1 - y0)
    assert.ok(Math.abs(across / up - 1) < 0.05, m.key + ' is stretched: ' + (across / up).toFixed(3))
  }
})
test('a front of its own hides the houses of the map behind it', () => {
  for (const m of murals.filter((q) => q.line)) {
    const f = lineFrame(...m.line)
    for (let x = 0.2; x < f.length; x += 0.4) {
      const p = [f.x + f.dx * x - f.dz * ahead, f.z + f.dz * x + f.dx * ahead]
      assert.ok(!net.solid(...p, elevation(...p)), m.key + ' is inside a house at x ' + x.toFixed(1))
    }
  }
})
test('windows of the house stay windows: the holes are where the house has them', async () => {
  const folder = new URL('../src/living/streets/', import.meta.url), seen = new Map()
  for (const file of readdirSync(folder)) {
    const text = readFileSync(new URL(file, folder), 'utf8')
    if (!onWalls.some((m) => text.includes(String(m.wall?.[0])) || (m.line && text.includes(String(m.line[0][0]))))) continue
    const module = await import(new URL(file, folder))
    for (const place of module.places) {
      const kit = newKit(net, new Pen()), keep = (w) => (seen.set(w, [...(seen.get(w) ?? [])]), w)
      const { find, line } = kit
      kit.find = (...ask) => keep(find(...ask))
      kit.line = (...ask) => keep(line.apply(kit, ask))
      run(module, place, kit)
    }
  }
  for (const m of onWalls) {
    const f = frameOf(m)
    const built = [...seen.keys()].filter((w) => {
      const a = w.at(0, 0), b = w.at(w.length, 0)
      return Math.hypot(a.x - f.x, a.z - f.z) < 0.6 && Math.hypot(b.x - f.x - f.dx * f.length, b.z - f.z - f.dz * f.length) < 0.6
    })
    assert.ok(built.length, 'Nobody builds the wall under ' + m.key)
    const real = built.flatMap((w) => w.holes).filter((q) => q.r > m.from + 0.05 && q.l < m.to - 0.05 && q.hi > m.bottom + 0.05 && q.lo < m.top - 0.05)
    assert.equal(real.length > 0, (m.holes ?? []).length > 0, m.key + ' has ' + real.length + ' windows in the house')
    for (const q of real) {
      const twin = (m.holes ?? []).some(([x, y, w, h]) => x - w / 2 < q.l + 0.12 && x + w / 2 > q.r - 0.12 && y < Math.max(q.lo, m.bottom) + 0.12 && y + h > Math.min(q.hi, m.top) - 0.12)
      assert.ok(twin, `${m.key} is painted over the window at ${((q.l + q.r) / 2).toFixed(2)}, ${q.lo.toFixed(2)}`)
    }
  }
})
test('the surface leaves the windows free and carries the picture the right way up', () => {
  for (const m of onWalls) {
    const { position, normal, uv, index } = wallShape(m)
    for (const list of [position, normal, uv]) assert.ok(list.every(Number.isFinite), m.key)
    assert.equal(position.length / 3, uv.length / 2)
    assert.ok(index.length / 3 < 900, m.key + ' has ' + index.length / 3 + ' triangles')
    const at = (i) => [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]]
    let area = 0
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [at(index[i]), at(index[i + 1]), at(index[i + 2])]
      const flat = !(a[2] || b[2] || c[2])
      const twice = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (!flat) continue
      assert.ok(twice > -1e-9, m.key + ' has a piece that looks into the house')
      area += twice / 2
      const mid = { x: (a[0] + b[0] + c[0]) / 3, y: (a[1] + b[1] + c[1]) / 3 }
      for (const [x, y, w, h, arch] of m.holes ?? []) if (!arch) assert.ok(!(Math.abs(mid.x - x) < w / 2 && mid.y > y && mid.y < y + h), m.key + ' covers the window at ' + x + ', ' + y)
    }
    assert.ok(area > 0.4 * (m.to - m.from) * (m.top - m.bottom), m.key)
    const high = position.findIndex((v, i) => i % 3 === 1 && Math.abs(v - m.top) < 1e-6)
    if (high > 0) assert.ok(Math.abs(uv[((high - 1) / 3) * 2 + 1] - 1) < 1e-6, m.key + ' stands on its head')
  }
})
test('the carpet lies on Abovyan Street, flat on the road and clear of the crossing', () => {
  const { ground } = murals.find((m) => m.key === 'carpet'), { position, uv, index } = roadShape(ground)
  assert.ok(index.length / 3 < 300 && uv.length / 2 === position.length / 3)
  for (let i = 0; i < position.length; i += 3) {
    const x = ground.x + position[i], z = ground.z + position[i + 2], y = elevation(x, z)
    assert.ok(Math.abs(position[i + 1] - y - 0.006) < 1e-6)
    const road = net.nearest(x, z, false, y)
    assert.ok(road.d < road.edge.street.w / 2 + 0.35, 'The carpet leaves the road at ' + x.toFixed(1) + ', ' + z.toFixed(1))
  }
  assert.equal(net.nearest(ground.x, ground.z).edge.street.en, 'Abovyan Street')
})
test('only the pictures near the player are in memory', () => {
  assert.ok(near >= 150 && near <= 260 && far > near + 30)
  const all = murals.map((m) => {
    const f = m.ground ?? frameOf(m)
    return { key: m.key, side: m.side ?? 1024, material: null, work: null, away: (p) => Math.hypot(p.x - f.x, p.z - f.z) }
  })
  const walk = (p) => {
    for (let i = 0; i < 40; i++) {
      const { next, gone } = choose(all, p)
      for (const m of gone) m.material = m.work = null
      if (!next) break
      // the closest one first
      for (const m of all) if (!m.material) assert.ok(next.away(p) <= m.away(p))
      next.material = {}
    }
    return all.filter((m) => m.material)
  }
  for (const m of murals) {
    const f = m.ground ?? frameOf(m), there = walk({ x: f.x + 5, z: f.z + 5 })
    assert.ok(there.some((q) => q.key === m.key), m.key + ' is not painted when the player stands there')
    assert.ok(there.length <= 5, 'Too many pictures at ' + m.key + ': ' + there.map((q) => q.key))
  }
  assert.equal(walk({ x: -5000, z: 6000 }).length, 0)
})
// A canvas that draws nothing and complains about broken numbers.
function paper() {
  const canvas = { width: 300, height: 150 }
  let depth = 0, calls = 0
  const gradient = { addColorStop: (at, tone) => assert.ok(at >= 0 && at <= 1 && !/NaN|undefined/.test(tone), 'colour ' + at + ' ' + tone) }
  const c = new Proxy({ canvas }, {
    get(own, name) {
      if (name in own) return own[name]
      if (name === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
      return (...values) => {
        calls++
        if (name === 'save') depth++
        if (name === 'restore') assert.ok(--depth >= 0, 'restore without save')
        for (const v of values) if (typeof v === 'number') assert.ok(Number.isFinite(v), name + ' gets ' + values)
        if (name === 'arc' || name === 'ellipse') assert.ok(values[2] >= 0, name + ' with a radius below zero')
        if (name === 'createRadialGradient' || name === 'createLinearGradient' || name === 'createConicGradient') return gradient
        if (name === 'createImageData') return { data: new Uint8ClampedArray(values[0] * values[1] * 4) }
        if (name === 'measureText') return { width: 10 }
        return name === 'createPattern' ? { setTransform() {} } : undefined
      }
    },
    set(own, name, value) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value), name + ' is ' + value)
      if (typeof value === 'string') assert.ok(!/NaN|undefined/.test(value), name + ' is ' + value)
      own[name] = value
      return true
    },
  })
  canvas.getContext = () => c
  return { canvas, count: () => calls, depth: () => depth }
}
test('every drawing is painted in small steps, the same each time, with proper numbers', () => {
  globalThis.document ??= { createElement: () => paper().canvas }
  for (const key of Object.keys(pictures)) {
    const counts = [0, 1].map(() => {
      const sheet = paper()
      let steps = 0
      for (const _ of painting(key, 1024, sheet.canvas)) steps++
      assert.ok(steps >= 4, key + ' is painted in ' + steps + ' steps, a frame would wait for it')
      assert.equal(sheet.depth(), 0, key + ' forgets a restore')
      assert.equal(Math.max(sheet.canvas.width, sheet.canvas.height), 1024)
      return sheet.count()
    })
    assert.equal(counts[0], counts[1], key + ' looks different each time')
    assert.ok(counts[0] > 1500, key + ' has only ' + counts[0] + ' strokes')
  }
})
test('the game has no photograph of a wall', () => {
  // muralGuide.js links to a photograph on the web, the others have no reason to.
  for (const f of readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.startsWith('mural') && f !== 'muralGuide.js'))
    assert.ok(!/data:image|TextureLoader|\.(jpe?g|png|webp)\b/.test(readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')), f)
  for (const folder of ['textures', 'models'])
    if (existsSync(new URL('../public/' + folder, import.meta.url))) assert.ok(!readdirSync(new URL('../public/' + folder, import.meta.url)).some((f) => /mural|ermine|parajanov|narekatsi|gioconda/i.test(f)))
})
test('every work has its names, painter and year, or says that they are not known', () => {
  const keys = works.map((q) => q.key)
  // The musician is the end of the ermine wall and is named there.
  assert.deepEqual([...keys, 'musician'].sort(), murals.map((m) => m.key).sort())
  for (const q of works) {
    assert.match(q.hy, /^[\u0531-\u0587 ]+$/, q.name)
    assert.ok(q.address && q.story.length > 60, q.name)
    if (q.artist) assert.match(q.year, /^20\d\d(–20\d\d)?$/, q.name)
    else assert.match(q.story, /If you know/, q.name)
    const m = murals.find((m) => m.key === q.key), f = m.ground ?? frameOf(m)
    assert.ok(Math.hypot(q.pin[0] - f.x, q.pin[1] - f.z) < 40, 'The card of ' + q.name + ' is far from it')
  }
  assert.equal(muralCards.length, works.length)
  for (const [, , name, hy, story, more] of muralCards) assert.ok(name && hy && story && (!more || /^https:\/\//.test(more.link)), name)
})
test('the walk "Street art" leads to free places on foot, in front of the works', () => {
  for (const q of works) assert.ok(streetArt.some((s) => s.name === q.name))
  for (const s of streetArt) {
    const p = s.lookout, y = elevation(p.x, p.z)
    assert.ok(s.name && s.hy && p.visit, s.name)
    const q = works.find((w) => w.name === s.name)
    if (!q) continue
    assert.ok(!net.solid(p.x, p.z, y) && !net.contact(p.x, p.z, 0.36, y), 'Somebody would stand in a wall at ' + s.name)
    const road = net.nearest(p.x, p.z, false, y)
    assert.ok(road.d > road.edge.street.w / 2, 'Somebody would stand on the road at ' + s.name)
    // They look at it.
    const m = murals.find((m) => m.key === q.key), f = m.ground ?? frameOf(m), u = m.ground ? 0 : (m.from + m.to) / 2
    const dx = f.x + (f.dx ?? 0) * u - p.x, dz = f.z + (f.dz ?? 0) * u - p.z
    const off = Math.atan2(Math.sin(p.yaw - Math.atan2(dx, -dz)), Math.cos(p.yaw - Math.atan2(dx, -dz)))
    assert.ok(Math.abs(off) < 0.5, s.name + ' is beside the view by ' + ((off * 180) / Math.PI).toFixed(0) + ' degrees')
    if (!m.ground) assert.ok(f.dz * dx - f.dx * dz > 0, s.name + ' is seen from behind')
  }
  const page = readFileSync(new URL('../src/navigation.js', import.meta.url), 'utf8')
  assert.match(page, /<button id="streetArt">Street art<\/button>/)
})
