import test from 'node:test'
import assert from 'node:assert/strict'
import { rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import * as T from 'three'
import { air, clearAir, skyAt, lightAt, sights } from '../src/air.js'
import { isLake, paintWater, waterKey } from '../src/waterCover.js'
import { city } from './typeBench.js'

const day = { morning: 0, noon: 1, evening: 0, winter: 0 }
const at = (more) => structuredClone(skyAt({ ...day, ...more }))
const light = (c) => (c[0] + c[1] + c[2]) / 3

const root = fileURLToPath(new URL('../', import.meta.url))
const outfile = join(root, 'node_modules/.cache/air-test.mjs') // here it finds three.js
await build({
  stdin: {
    contents: `export { Faces, farHouse, tileCode, weight } from './src/farShapes.js'
export { bankPlan } from './src/bankPlan.js'`,
    resolveDir: root,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  external: ['three'],
  outfile,
  logLevel: 'error',
})
const { Faces, farHouse, tileCode, bankPlan } = await import(pathToFileURL(outfile))
rmSync(outfile)
const { houses, streets, elevation } = await city()

test('the day sky is deep blue on top and pale at the horizon', () => {
  for (const hour of [{}, { noon: 0 }, { noon: 0, morning: 1 }]) {
    const { zenith, haze } = at(hour)
    assert.ok(zenith[2] > zenith[0] * 2.5, 'blue on top')
    assert.ok(light(haze) > light(zenith) + 0.2, 'paler at the horizon')
    assert.ok(Math.max(...haze) - Math.min(...haze) < 0.25, 'no coloured milk')
  }
})
test('evening goes from warm to dark without a jump', () => {
  const low = at({ noon: 0, evening: 0.3 }),
    night = at({ noon: 0, evening: 1 })
  assert.ok(low.haze[0] > low.haze[2], 'warm horizon at sunset')
  assert.ok(light(night.zenith) < 0.08 && night.mood[0] > 0.9, 'dark, with stars')
  let before = at({ noon: 0 })
  for (let k = 1; k <= 100; k++) {
    const now = at({ noon: 0, evening: k / 100 })
    for (const key of ['zenith', 'middle', 'haze'])
      for (let i = 0; i < 3; i++) assert.ok(Math.abs(now[key][i] - before[key][i]) < 0.035, `${key} at ${k}`)
    before = now
  }
})
test('the sun sinks, and the moon comes when its light has gone', () => {
  const heights = [0, 0.15, 0.3, 0.45].map((evening) => lightAt({ ...day, noon: 0, evening }).y)
  for (let i = 1; i < heights.length; i++) assert.ok(heights[i] < heights[i - 1])
  assert.ok(lightAt({ ...day, evening: 0.5 }).sun < 0.001 && lightAt({ ...day, evening: 0.5 }).moon === 0)
  assert.ok(lightAt({ ...day, evening: 1 }).moon > 0.99)
})
test('the air is clear: a house 400 m away keeps its colours', () => {
  const left = (m) => Math.exp(-((clearAir * m) ** 2))
  assert.ok(left(400) > 0.94)
  assert.ok(left(1200) > 0.55)
  assert.ok(left(3300) < 0.05, 'and the end of the world is hidden')
})
test('the shaders of three.js still have the places that air.js changes', () => {
  assert.match(T.ShaderChunk.lights_fragment_begin, /cityShadow\(\)/)
  assert.match(T.ShaderChunk.shadowmap_pars_fragment, /float cityShadow\(\)/)
  assert.match(T.ShaderChunk.fog_fragment, /airGlow/)
  assert.equal(T.ShaderLib.standard.uniforms.airSun.value, air.sun)
})
test('models end where their reach ends, unless they are made for the distance', () => {
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 3400)
  camera.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix)
  const box = new T.Mesh(new T.BoxGeometry(10, 10, 10))
  box.geometry.computeBoundingSphere()
  const seen = (z) => {
    box.position.z = z
    box.updateMatrixWorld()
    return frustum.intersectsObject(box)
  }
  try {
    assert.ok(seen(-2000), 'no limit at first')
    Object.assign(sights, { x: 0, y: 0, z: 0, reach: 500 })
    assert.ok(seen(-490) && !seen(-520))
    box.userData.distant = true
    assert.ok(seen(-2000))
    assert.ok(!seen(200), 'nothing behind the camera')
  } finally {
    sights.reach = Infinity
  }
})

test('every house of the city has a far shape in the colour of its near walls', () => {
  let walls = 0
  for (const [b, style, type] of houses) {
    const [x, z] = [b.pts[0].x, b.pts[0].z]
    const out = new Faces(x, 0, z, 256)
    farHouse(out, b, style, type)
    const { position, color, index, wall } = out.arrays()
    assert.ok(index.length >= 9, `${b.id} is empty`)
    // Lengths are kept in decimetres.
    let low = Infinity
    for (let k = 0; k < out.count; k++) {
      assert.ok(Math.abs(position[k * 4]) < 9000 && Math.abs(position[k * 4 + 2]) < 9000, `${b.id} reaches too far`)
      low = Math.min(low, position[k * 4 + 1] / 10)
      assert.ok((wall[k * 4 + 3] & 7) < 7)
    }
    assert.ok(low <= Math.min(...b.pts.map((p) => elevation(p.x, p.z))) - 1, `${b.id} floats`)
    assert.ok(index.every((i) => i < out.count))
    const tint = style.tint ?? 0xb79a83
    for (let k = 0; k < out.count; k++)
      if (color[k * 4] === tint >> 16 && color[k * 4 + 1] === ((tint >> 8) & 255) && color[k * 4 + 2] === (tint & 255)) {
        walls++
        break
      }
  }
  assert.ok(houses.length > 25000)
  assert.ok(walls / houses.length > 0.97, `${walls} of ${houses.length} have the colour of their walls`)
})
test('far roofs look up and far walls look outside', () => {
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  let faces = 0,
    wrong = 0
  for (let h = 0; h < houses.length; h += 7) {
    const [house, style, type] = houses[h]
    const out = new Faces(house.pts[0].x, 0, house.pts[0].z, 256)
    farHouse(out, house, style, type)
    const { position, normal, index } = out.arrays()
    for (let k = 0; k < index.length; k += 3) {
      const [p, q, r] = [a, b, c].map((v, i) => v.fromArray(position, index[k + i] * 4))
      q.sub(p)
      r.sub(p)
      const way = q.cross(r)
      if (way.length() < 40) continue
      way.normalize()
      const n = [0, 1, 2].map((i) => normal[index[k] * 4 + i] / 127)
      faces++
      if (way.x * n[0] + way.y * n[1] + way.z * n[2] > 0.5) continue
      assert.ok(n[1] > 0.1, `${house.id} has a wall inside out`)
      wrong++
    }
  }
  // Slivers of roof as thin as the rounding to ten centimetres.
  assert.ok(wrong < faces / 2000, `${wrong} of ${faces}`)
})
test('a sight hides inside its own model and can be told from a house', () => {
  const [b, style, type] = houses.find(([b]) => b.pts.length === 4 && b.h > 10)
  const reach = (sight) => {
    const out = new Faces(b.pts[0].x, 0, b.pts[0].z, 256)
    farHouse(out, b, style, type, sight)
    const { position, wall } = out.arrays()
    const xs = [...Array(out.count).keys()].map((k) => position[k * 4])
    return { wide: Math.max(...xs) - Math.min(...xs), mark: wall[3] & 16 }
  }
  assert.ok(reach(true).wide < reach(false).wide)
  assert.deepEqual([reach(true).mark, reach(false).mark], [16, 0])
})
test('no two tiles in sight share a place in the picture of standing tiles', () => {
  const seen = new Set()
  for (let i = -100; i < 28; i++) for (let j = -30; j < 98; j++) seen.add(tileCode(i, j))
  assert.equal(seen.size, 128 * 128)
  assert.ok(Math.max(...seen) < 65536)
})

const waters = new Set()
for (let i = -90; i < 0; i++) for (let j = -40; j < 60; j++) for (const f of streets.features(i, j)) if (f.type === 'park' && f.w === 2) waters.add(f)

test('water has a colour of its own, darker blue for the river, and tells the bank from the middle', () => {
  const used = []
  const pen = { save() {}, restore() {}, beginPath() {}, lineTo() {}, closePath() {}, fill() { used.push(this.fillStyle) }, clip() {}, stroke() { used.push(this.strokeStyle) } }
  const read = (pts) => {
    used.length = 0
    paintWater({ ...pen, fill: pen.fill, stroke: pen.stroke }, pts)
    return used.map((s) => s.match(/\d+/g).map(Number))
  }
  const long = [[0, 0], [400, 0], [400, 9], [0, 9]].map(([x, z]) => ({ x, z })),
    round = [...Array(16).keys()].map((k) => ({ x: 50 * Math.cos(k / 2.55), z: 50 * Math.sin(k / 2.55) }))
  assert.ok(!isLake(long) && isLake(round) && isLake([...round].reverse()))
  const river = read(long),
    lake = read(round)
  assert.ok(river.every((c, i) => c[2] < lake[i][2]))
  for (const list of [river, lake]) {
    for (let i = 1; i < list.length; i++) assert.ok(list[i][0] > list[i - 1][0], 'more red towards the bank')
    // The ground knows water by the lack of red, see surfaceGLSL.
    for (const [r, g, b] of list) {
      const [x, y, z] = [r, g, b].map((v) => new T.Color().setRGB(v / 255, 0, 0, T.SRGBColorSpace).r)
      assert.ok((Math.min(y, z) - x) / (x + y + z) > 0.36)
    }
  }
  assert.equal(waterKey, '#00848e')
})
test('stones and reeds stand on the bank of their own tile and keep off roads', () => {
  const lake = [...waters].find((f) => isLake(f.pts))
  assert.ok(lake && waters.size > 20)
  let many = 0
  const distance = (pts, x, z) => Math.min(...pts.map((a, k) => {
    const b = pts[(k + 1) % pts.length],
      l = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1,
      t = Math.min(1, Math.max(0, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / l))
    return Math.hypot(a.x + t * (b.x - a.x) - x, a.z + t * (b.z - a.z) - z)
  }))
  for (const f of waters) {
    const tiles = new Set(f.pts.map((p) => Math.floor(p.x / 144) + ',' + Math.floor(p.z / 144)))
    for (const key of [...tiles].slice(0, 3)) {
      const [i, j] = key.split(',').map(Number)
      const { stones, reeds } = bankPlan(f.pts, i, j, () => true)
      many += stones.length
      for (const [x, z] of stones.concat(reeds)) {
        assert.ok(Math.floor(x / 144) === i && Math.floor(z / 144) === j)
        assert.ok(distance(f.pts, x, z) < 7)
      }
      assert.equal(bankPlan(f.pts, i, j, () => false).stones.length, 0)
    }
  }
  assert.ok(many > 1000)
  const basin = [[0, 0], [20, 0], [20, 12], [0, 12]].map(([x, z]) => ({ x, z }))
  assert.equal(bankPlan(basin, 0, 0, () => true).stones.length, 0, 'basins in parks have a kerb')
})
test('nothing asks for the old panorama or the old sky picture any more', () => {
  const text = readFileSync(root + 'src/kentron.js', 'utf8') + readFileSync(root + 'src/engine.js', 'utf8')
  assert.doesNotMatch(text, /panoramaMaterial|skyline\.js|sky\.jpg/)
})
