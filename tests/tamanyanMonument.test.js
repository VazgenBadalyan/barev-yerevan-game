import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3, DoubleSide } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { model, plinth, plan, block, words, walls, guard, swap, sheet, streets, squares, platform, veins, inner, veinMap, shapes } from '../src/tamanyanMonument.js'
import { monuments } from '../src/museumPlan.js'
import { makeNetwork, artsWalk, pins } from '../src/streets.js'
import { ground } from '../src/terrain.js'

const bytes = readFileSync(new URL('../public/' + model, import.meta.url))
const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
const { scene } = await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
const { near, far } = shapes(scene)
const monument = monuments.find((m) => m.key === 'tam')
const inside = (q, x, z, room = 0) => x > q.west - room && x < q.east + room && z > q.north - room && z < q.south + room

// Height of the near figure over a spot of the plan.
const figure = new Mesh(near, new MeshBasicMaterial({ side: DoubleSide }))
const top = (x, z) => new Raycaster(new Vector3(x, 9, z), new Vector3(0, -1, 0)).intersectObject(figure)[0]?.point.y ?? 0

test('Tamanyan is a small download, detailed near by and light from far away', () => {
  assert.ok(bytes.length <= 900 * 1024, `${bytes.length} bytes`)
  assert.ok(json.extensionsRequired.includes('EXT_meshopt_compression'))
  // The stone is worked out by the shader: no picture to fetch.
  assert.ok(!json.images?.length)
  assert.ok(near.index.count / 3 > 40000 && near.index.count / 3 <= 60000)
  assert.ok(far.index.count / 3 <= 4000)
  assert.ok(swap.phone < swap.desktop)
  for (const g of [near, far]) {
    assert.equal(g.attributes.normal.count, g.attributes.position.count)
    // Red is the shade, alpha tells the open coat from the outside.
    const c = g.attributes.color
    assert.equal(c.itemSize, 4)
    const seen = { shade: new Set(), coat: new Set() }
    for (let i = 0; i < c.count; i++) {
      seen.shade.add(Math.round(c.getX(i) * 8))
      seen.coat.add(c.getW(i) > 0.5)
    }
    assert.ok(seen.shade.size > 4)
    assert.equal(seen.coat.size, 2)
  }
})

test('He bends over his table with both hands on it and his head before the coat', () => {
  for (const g of [near, far]) {
    const { min, max } = g.boundingBox
    assert.ok(max.y > 5 && max.y < 5.4, `top at ${max.y}`)
    // The blocks stand on the platform, not above it.
    assert.ok(min.y < plinth.top && min.y > plinth.top - 0.12)
    assert.ok(max.x - min.x > 5.3 && max.x - min.x < 5.7)
  }
  const table = plinth.top + 0.99 * 2.25
  assert.ok(Math.abs(top(0, 0.9) - table) < 0.02)
  // The back of each hand, a good palm above the stone, and the bare table beyond.
  for (const x of [-1.5, 1.45]) assert.ok(top(x, 0.65) > table + 0.1, `hand at ${x}`)
  for (const x of [-2.1, 2.1]) assert.ok(Math.abs(top(x, 0.65) - table) < 0.02)
  // The head hangs forward of the shoulders and is the highest part.
  const p = near.attributes.position
  let crown = 0
  for (let i = 1; i < p.count; i++) if (p.getY(i) > p.getY(crown)) crown = i
  assert.ok(p.getZ(crown) > 0.1 && Math.abs(p.getX(crown)) < 0.4)
  assert.ok(top(-0.13, -0.15) < p.getY(crown) - 0.1)
})

test('His ears stand off the head and daylight falls between thumb and finger', () => {
  // The head's own axes, as tools/tamanyan.py turns them: centimetres of a
  // living man between the ears, y to the crown, z out of the face.
  const from = new Matrix4()
    .makeRotationY((0.8 * Math.PI) / 180)
    .multiply(new Matrix4().makeRotationZ((10.5 * Math.PI) / 180))
    .multiply(new Matrix4().makeRotationX((40 * Math.PI) / 180))
    .setPosition(-0.06 * 2.25, plinth.top + 1.934 * 2.25, 1.05 - 0.322 * 2.25)
    .invert()
  const p = near.attributes.position,
    v = new Vector3(),
    ear = [0, 0],
    skull = [0, 0]
  let nose = 0
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(from).divideScalar(0.0135 * 2.25)
    const side = v.x > 0 ? 1 : 0
    if (v.y > -3 && v.y < 4 && v.z > -0.8 && v.z < 4) ear[side] = Math.max(ear[side], Math.min(12, Math.abs(v.x)))
    if (v.y > 5 && v.y < 13 && Math.abs(v.z) < 10) skull[side] = Math.max(skull[side], Math.abs(v.x))
    if (v.y > -5 && v.y < 0 && Math.abs(v.x) < 1) nose = Math.max(nose, v.z)
  }
  for (const s of [0, 1]) assert.ok(ear[s] > skull[s] + 0.6 && ear[s] < 10, `${ear} ${skull}`)
  // The long nose reaches out in front of the brow.
  assert.ok(nose > 12.5 && nose < 14, `nose ${nose}`)

  // Seen from the front, the hollow lies well behind the thumb beside it.
  const deep = (x, y) =>
    new Raycaster(new Vector3(x * 2.25, plinth.top + (0.99 + y) * 2.25, 3), new Vector3(0, 0, -1)).intersectObject(figure)[0]?.point.z ?? -9
  assert.ok(deep(0.58, 0.035) - deep(0.655, 0.045) > 0.05, `left ${deep(0.58, 0.035)} ${deep(0.655, 0.045)}`)
  assert.ok(deep(-0.58, 0.02) - deep(-0.69, 0.02) > 0.05, `right ${deep(-0.58, 0.02)} ${deep(-0.69, 0.02)}`)
})

test('The platform, its plan of the city and its carved block are solid', () => {
  const base = platform()
  base.computeBoundingBox()
  const { min, max } = base.boundingBox
  assert.deepEqual([min.x, max.x, max.z, max.y].map((v) => +v.toFixed(3)), [block.west, plinth.east, block.south, block.top])
  assert.ok(min.y < 0)
  // Every face looks outwards and stays on its part of the sheet.
  const { position, normal, uv } = base.attributes
  for (let i = 0; i < base.index.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => base.index.getX(i + k)),
      at = (q, k) => [q.getX(k), q.getY(k), q.getZ(k)],
      [A, B, C] = [a, b, c].map((k) => at(position, k)),
      u = B.map((v, k) => v - A[k]),
      v = C.map((q, k) => q - A[k]),
      n = at(normal, a)
    const turn = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]
    assert.ok(turn > 0)
  }
  for (const v of uv.array) assert.ok(v >= 0 && v <= 1)
  assert.ok(sheet.w <= 2048 && sheet.h <= 2048)

  const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  net.registerSite(monument.site, walls.map((q) => ({ x: q.x, z: q.z, w: q.w / 2, d: q.d / 2, y: q.y, top: q.y + q.height })))
  const solid = (x, z) => {
    const p = monument.site.world(x, z)
    return net.solid(p.x, p.z, ground(p.x, p.z))
  }
  for (let x = -5.6; x < 8.6; x += 0.23)
    for (let z = -4; z < 8.3; z += 0.23) {
      const stone = inside(plinth, x, z) || inside(block, x, z)
      if (stone) assert.ok(solid(x, z), `${x} ${z}`)
      else if (!inside(plinth, x, z, 0.5) && !inside(block, x, z, 0.5)) assert.ok(!solid(x, z), `${x} ${z}`)
    }
  // Nobody jumps onto it either: there is no floor up there.
  const middle = monument.site.world(3, 5)
  assert.ok(net.solid(middle.x, middle.z, ground(middle.x, middle.z) + 1.75) && guard > 1.8)
  // The figure stays within the wall that the street map keeps for it.
  const [w] = monument.walls,
    { min: low, max: high } = near.boundingBox
  assert.ok(low.x > w.x - w.w && high.x < w.x + w.w && low.z > w.z - w.d - 0.03 && high.z < w.z + w.d && high.y < w.top)

  // A visit from the map ends in front of him, and the walk from the Cascade
  // to the painters passes beside the platform.
  const outside = (p) => {
    const q = monument.site.local(p.x, p.z)
    assert.ok(!inside(plinth, q.x, q.z, 0.6) && !inside(block, q.x, q.z, 0.6), JSON.stringify(q))
    assert.ok(!net.solid(p.x, p.z, ground(p.x, p.z)))
    return q
  }
  const stop = artsWalk.find((q) => q.name === monument.name)
  for (const p of stop.walk) outside(p)
  const eye = outside(stop)
  assert.ok(eye.z > plinth.south && Math.abs(eye.x) < 2)
  assert.ok(net.route(pins[2], net.nearest(stop.x, stop.z, true)).length)
  const { walk } = artsWalk.find((q) => q.tour)
  for (let i = 1; i < walk.length; i++) {
    const [a, b] = [walk[i - 1], walk[i]],
      n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.3)
    for (let k = 0; k <= n; k++) {
      const q = monument.site.local(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n)
      assert.ok(!inside(plinth, q.x, q.z, 0.5) && !inside(block, q.x, q.z, 0.5))
    }
  }
})

test('The plan, the letters and the veins of the stone are complete', () => {
  assert.ok(words.front.includes('ԹԱՄԱՆՅԱՆ') && words.plan.includes('ԱՐԵՎԱՅԻՆ') && words.poet.includes('ՉԱՐԵՆՑ'))
  assert.ok(plan.top < plinth.top && plan.east === plinth.east && plan.south === plinth.south)
  assert.ok(streets.length > 60)
  for (const [width, ...q] of streets) {
    assert.ok(width >= 0.5 && width <= 3 && q.length >= 4 && q.length % 2 === 0)
    for (const v of q) assert.ok(v >= 0 && v <= 100)
  }
  for (const [x, y, w, h] of squares) assert.ok(x - w >= 0 && x + w <= 100 && y + h <= 100)
  for (const rows of [...veins, ...inner])
    rows.forEach((r, i) => {
      assert.ok(!i || r[0] > rows[i - 1][0])
      assert.ok(r[1] > 0.6 && r[1] < 1.6 && r[2] >= 0 && r[2] <= 1)
    })
  // A vein round the coat has to meet itself at the back.
  for (const rows of veins) assert.deepEqual(rows[0].slice(1), rows.at(-1).slice(1))
  const { data, width, height } = veinMap().image
  assert.equal(data.length, width * height * 4)
})
