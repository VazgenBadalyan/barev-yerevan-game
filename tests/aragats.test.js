import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { aragatsGround, seaLevel } from '../src/aragatsGround.js'
import { driveOn, surfaceAt, walkOn } from '../src/aragatsMotion.js'
import { chassis } from '../src/dynamics.js'
import { names, station } from '../src/aragatsStation.js'
import { heightAt, pickupLine } from '../src/aragatsRoad.js'
import { makeNetwork } from '../src/streets.js'

const map = JSON.parse(readFileSync(new URL('../public/map/aragats.json', import.meta.url)))
const ground = aragatsGround(map)
const nothing = () => {}

function jeep(x, z) {
  const axles = [1.115, -1.085].flatMap((f) => [-0.712, 0.712].map((s) => ({ x: s, z: f, left: s, front: f, rest: 0.345 })))
  const pos = { x, y: ground.height(x, z) + 0.05, z }
  return { pos, axles, body: chassis(), group: { rotation: { x: 0, y: 0, z: 0 } } }
}

test('The peak, the lake and the crater have their real heights', () => {
  const { top } = ground
  assert.ok(Math.abs(ground.height(top.x, top.z) + seaLevel - 3879) < 2)
  // Nothing on the ridge around the cross is higher than the cross.
  for (let a = 0; a < 6.3; a += 0.2)
    for (let r = 10; r < 150; r += 10)
      assert.ok(ground.height(top.x + Math.cos(a) * r, top.z + Math.sin(a) * r) < ground.height(top.x, top.z) + 0.5)
  assert.ok(ground.hill(top.x, top.z - 400) < ground.hill(top.x, top.z) - 180, 'the crater falls away to the north')
  for (const [x, z] of ground.lake) assert.ok(Math.abs(ground.height(x, z)) < 0.7, 'the shore is level')
})

test('Water, cliffs and the edge of the map stop you, the track never does', () => {
  const [x0, x1, z0, z1] = ground.lakeBox
  assert.equal(ground.open((x0 + x1) / 2, (z0 + z1) / 2), false)
  assert.equal(ground.open(ground.top.x, ground.top.z - 60), false)
  assert.equal(ground.open(4000, 0), false)
  for (const [x, z] of ground.track.line) assert.ok(ground.open(x, z, 0.9), x + ' ' + z)
})

test('The track is the mapped one and has no steps', () => {
  assert.ok(Math.abs(ground.track.length - 5842) < 150)
  const { line } = ground.track
  assert.ok(Math.hypot(line.at(-1)[0] - ground.top.x, line.at(-1)[1] - ground.top.z) < 25)
  for (let i = 1; i < line.length; i++) {
    const rise = Math.abs(ground.height(...line[i]) - ground.height(...line[i - 1]))
    assert.ok(rise < 3.2, 'rise of ' + rise + ' at ' + i)
  }
})

test('A Niva climbs from the lake to the peak along the track', (t_) => {
  const { line } = ground.track, [x, z] = line[2]
  const car = jeep(x, z), velocity = { x: 0, z: 0 }, dt = 1 / 30
  let yaw = Math.atan2(line[3][0] - x, z - line[3][1]), i = 2, t = 0, wheel = 0, worst = 0
  while (t < 1200 && i < line.length - 3) {
    while (i < line.length - 1 && Math.hypot(line[i][0] - car.pos.x, line[i][1] - car.pos.z) < 7) i++
    const want = Math.atan2(line[i][0] - car.pos.x, car.pos.z - line[i][1])
    const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw))
    wheel += (Math.max(-1, Math.min(1, off * 2.4)) - wheel) * 0.25
    const speed = Math.hypot(velocity.x, velocity.z)
    const r = driveOn(ground, car, dt, velocity, yaw, wheel, speed > (Math.abs(off) > 0.3 ? 5 : 12) ? 0 : 1, false, false, nothing)
    yaw = r.yaw
    car.group.rotation.y = Math.PI - yaw
    worst = Math.max(worst, ground.wayAt(car.pos.x, car.pos.z)?.d ?? 99)
    assert.ok(Number.isFinite(car.pos.y))
    t += dt
  }
  t_.diagnostic((t / 60).toFixed(1) + ' minutes, at most ' + worst.toFixed(1) + ' m from the middle of the track')
  assert.ok(i >= line.length - 3, 'stuck at ' + i + ' of ' + line.length)
  assert.ok(worst < 9, 'left the track by ' + worst + ' m')
  assert.ok(t > 180 && t < 720, 'the climb took ' + t + ' s')
})

test('A walker gets up the slope beside the track, slower than on the flat', () => {
  const start = ground.track.line[600], p = { x: start[0] + 12, z: start[1] }, dt = 1 / 30
  const from = ground.height(p.x, p.z)
  let slow = 0
  for (let n = 0; n < 30 * 60; n++) {
    const dx = ground.top.x - p.x, dz = ground.top.z - p.z, l = Math.hypot(dx, dz)
    slow += walkOn(ground, p, { x: (dx / l) * 7.2, z: (dz / l) * 7.2 }, dt, nothing)
  }
  assert.ok(ground.height(p.x, p.z) > from + 25)
  assert.ok(slow / 1800 < 0.95)
})

test('Snow lies on part of the high ground and leaves most of the track open', () => {
  const { line } = ground.track
  const share = line.filter(([x, z]) => surfaceAt(ground, x, z) === 'snow').length / line.length
  assert.ok(share < 0.12, 'snow on ' + share)
  let white = 0, all = 0
  for (let x = -1400; x < 1400; x += 60)
    for (let z = -3500; z < -1800; z += 60) {
      all++
      white += surfaceAt(ground, x, z) === 'snow'
    }
  assert.ok(white / all > 0.04 && white / all < 0.4, 'snow on ' + white / all)
})

test('The houses stand on the ground, off the track, and nobody walks through a wall', () => {
  // The pictures on walls and signs need a browser. Here a pen that draws nothing will do.
  const pen = new Proxy({}, { get: () => nothing, set: () => true })
  const before = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  const meshes = []
  let built
  try {
    built = station(ground, { add: (m) => meshes.push(m) })
  } finally {
    if (before) globalThis.document = before
    else delete globalThis.document
  }
  assert.ok(meshes.length < 30, `${meshes.length} draw calls`)
  let triangles = 0
  for (const m of meshes) {
    const { position, normal } = m.geometry.attributes
    triangles += (m.geometry.index?.count ?? position.count) / 3
    for (const list of [position.array, normal.array]) assert.ok(list.every(Number.isFinite))
  }
  assert.ok(triangles < 90000, `${triangles} triangles`)
  for (const id of Object.keys(names)) assert.ok(built.solids.some((s) => s.id === +id), names[id][0])
  for (const [x, z] of ground.track.line) built.contact(x, z, 1.4, (a, b, depth, s) => assert.fail(`house ${s.id} on the track at ${x}, ${z}`))
  // You go in and out through the house with the chimney, and nothing blocks its door.
  const { x, z, yaw } = built.entrance, [u, w] = [Math.sin(yaw), -Math.cos(yaw)], behind = []
  built.contact(x - u * 3, z - w * 3, 0.3, (a, b, depth, s) => behind.push(s.id))
  assert.ok(behind.includes(187998808), 'the main house of the station')
  for (const d of [0, 2, 4]) built.contact(x + u * d, z + w * d, 0.4, () => assert.fail('the front door is blocked'))
  // Walk straight at the restaurant from the lake.
  const p = { x: 5, y: 0, z: -64 }, v = { x: 4, z: 0 }
  for (let i = 0; i < 400; i++) {
    v.x = 4
    walkOn(ground, p, v, 1 / 60, built.contact)
  }
  assert.ok(p.x < 17.5, `stopped at ${p.x}`)
})

test('Hikers leave the ruts free, stay on open ground, and never stand inside each other', async () => {
  const { trail } = await import('../src/aragatsTrail.js')
  const walk = trail(ground.track)
  assert.ok(walk.length > 5600 && walk.length < 6100, `${walk.length} m`)
  const { solids } = (() => {
    const pen = new Proxy({}, { get: () => nothing, set: () => true })
    globalThis.document = { createElement: () => ({ getContext: () => pen }) }
    try {
      const built = station(ground, { add: nothing })
      return { solids: built }
    } finally {
      delete globalThis.document
    }
  })()
  for (let s = 5; s < walk.length - 12; s += 6) {
    const q = walk.spot(s), found = walk.nearest(q)
    assert.ok(Math.abs(found.s - s) < 12 || found.d < 6, `place ${s} found at ${found.s}`)
    for (const lane of [-2.75, -2, 2, 2.75]) {
      const x = q.x - q.w * lane, z = q.z + q.u * lane
      assert.ok(Number.isFinite(ground.height(x, z)))
      solids.contact(x, z, 0.2, (a, b, depth, h) => assert.fail(`house ${h.id} on the footpath at ${s} m`))
    }
  }
  const two = walk.spot(900), next = walk.spot(901.9)
  assert.ok(Math.hypot(two.x - next.x, two.z - next.z) > 1.6)
})

test('The road from Yerevan only climbs, and ends at the height of the lake', () => {
  assert.equal(heightAt(0), 1000)
  assert.equal(heightAt(60), seaLevel)
  for (let km = 1; km <= 60; km++) assert.ok(heightAt(km) >= heightAt(km - 1), `km ${km}`)
})

test('A taxi comes along the street, without sharp corners, and stops at your kerb', () => {
  const streets = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  let found = 0, asked = 0
  for (let x = -7200; x < -5000; x += 260)
    for (let z = 1800; z < 4400; z += 260) {
      if (!streets.contains(x, z)) continue
      asked++
      const line = pickupLine(streets, { x, z, y: 0 })
      if (!line) continue
      found++
      const last = line.at(line.length), kerb = Math.hypot(last.x - line.end.x, last.z - line.end.z)
      assert.ok(kerb <= line.end.edge.street.w / 2 + 1.5, `${kerb} m from the middle of the street`)
      let before = line.at(0)
      for (let s = 1; s < line.length; s++) {
        const q = line.at(s), turn = q.yaw - before.yaw
        assert.ok(!streets.solid(q.x, q.z, 0), `a wall at ${q.x}, ${q.z}`)
        assert.ok(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.7)
        before = q
      }
    }
  assert.ok(asked > 40 && found > asked * 0.9, `${found} of ${asked}`)
})

test('No walls across the road: the ground has no steps where you can drive', () => {
  for (const { line } of [ground.road, ground.track])
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i]
      for (const side of [-2, 0, 2]) {
        const l = Math.hypot(bx - ax, bz - az) || 1, u = (-(bz - az) / l) * side, w = ((bx - ax) / l) * side
        const rise = Math.abs(ground.height(bx + u, bz + w) - ground.height(ax + u, az + w))
        assert.ok(rise / l < 0.75, `${rise} m up in ${l} m at ${bx}, ${bz}`)
      }
    }
  // All around the lake, where the drawn bank meets the measured slope.
  const [x0, x1, z0, z1] = ground.lakeBox
  for (let x = x0 - 90; x < x1 + 90; x += 4)
    for (let z = z0 - 90; z < z1 + 90; z += 4) {
      const h = ground.height(x, z)
      assert.ok(Math.abs(ground.height(x + 1, z) - h) < 1.5 && Math.abs(ground.height(x, z + 1) - h) < 1.5, `a step at ${x}, ${z}`)
    }
})

test('The land keeps its shape, however it is worked out', () => {
  const near = (a, b, what) => assert.ok(Math.abs(a - b) < 2e-3, what + ': ' + a + ' is not ' + b)
  for (const [x, z, height, offshore, stony, snow, way] of [
    [0, 0, 1.799, -40.152, 0.9535, 0, [1.632, 9.3, -1, 1.886]],
    [-14, -31, 1.2775, -14.22, 0.13, 0, null],
    [40, -120, 1.89, -16.222, 0.3738, 0, null],
    [150, -420, 42.2414, -190.542, 0.1503, 0, [13.45, 490.29, -1, 42.549]],
    [-600, 300, -9.3226, -356.359, 0.1872, 0.1042, null],
    [320, -1500, 187.6446, -1236.415, 0.5589, 0.3068, null],
    [2100, 900, -89.0703, -2314.655, 0.1687, 0.0338, null],
  ]) {
    const at = x + ' ' + z, w = ground.wayAt(x, z)
    near(ground.height(x, z), height, 'height ' + at)
    near(ground.offshore(x, z), offshore, 'shore ' + at)
    near(ground.stony(x, z, ground.height(x, z)), stony, 'stones ' + at)
    near(ground.snow(x, z), snow, 'snow ' + at)
    assert.equal(!!w, !!way, at)
    if (w) [w.d, w.along / 10, w.side, w.level].forEach((q, i) => near(q, i === 1 ? way[1] / 10 : way[i], 'track ' + at))
  }
})
