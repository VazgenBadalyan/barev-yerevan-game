// The open part of the metro line. It is built in stretches of 80 metres while the train is
// still in the dark, a little at a time, and only what is near is kept.
import * as T from 'three'
import { letGo, skyLight, toned, writer, yardMaterial } from './metroYardsKit.js'
import { around, away, beside, chunk, frame, inYard, land, paths, square, wallAt, zone } from './metroYardsLand.js'
import { corridor, mouth, trackEnd } from './metroYardsTrack.js'
import { distant, house } from './metroYardsHouses.js'
import { cars, carsAt, masts, power, rails, station, stationKey } from './metroYardsTrains.js'
import { crossed, plant } from './metroYardsPlants.js'
import { crossings, streams, underPass } from './metroYardsRoads.js'
import { apron, things, thingsAt } from './metroYardsThings.js'
import { metroSky } from './metroSky.js'
import { dice } from './metroYardsPaint.js'

const { abs, floor, hypot, max, min } = Math
const soils = [0xc4beb0, 0xb6b2a2, 0xcac4b4, 0xaeac98]

// What the light of the day looks like. evening goes from 0 (day) to 1 (night).
const hours = [
  { at: 0, sun: [3.6, 3.2, 2.7], zenith: [0.13, 0.28, 0.6], horizon: [0.52, 0.64, 0.79], haze: [0.86, 0.8, 0.68], sky: [0.7, 0.85, 1.06], ground: [0.52, 0.48, 0.42], night: 0 },
  { at: 0.35, sun: [2.35, 1.5, 0.82], zenith: [0.13, 0.22, 0.45], horizon: [0.82, 0.62, 0.48], haze: [1.3, 0.75, 0.38], sky: [0.46, 0.49, 0.64], ground: [0.34, 0.29, 0.25], night: 0.25 },
  // By night the lamps on the high masts of the railway stand in for the sun.
  { at: 0.65, sun: [0.16, 0.14, 0.11], zenith: [0.022, 0.042, 0.115], horizon: [0.16, 0.17, 0.26], haze: [0.3, 0.2, 0.18], sky: [0.12, 0.15, 0.24], ground: [0.09, 0.085, 0.1], night: 0.8 },
  { at: 1, sun: [0.24, 0.215, 0.17], zenith: [0.006, 0.01, 0.026], horizon: [0.06, 0.055, 0.066], haze: [0.05, 0.04, 0.03], sky: [0.1, 0.115, 0.165], ground: [0.09, 0.08, 0.07], night: 1 },
]
function lightOf(light, evening, winter) {
  let i = 0
  while (i < hours.length - 2 && hours[i + 1].at < evening) i++
  const a = hours[i], b = hours[i + 1], t = max(0, min(1, (evening - a.at) / (b.at - a.at))), mix = (k) => a[k].map((v, n) => v + (b[k][n] - v) * t)
  light.sunColour.value.setRGB(...mix('sun'))
  light.zenith.value.setRGB(...mix('zenith'))
  light.horizon.value.setRGB(...mix('horizon'))
  light.sunHaze.value.setRGB(...mix('haze'))
  light.skyFill.value.setRGB(...mix('sky'))
  // Snow throws light back from below.
  light.groundFill.value.setRGB(...mix('ground')).multiplyScalar(winter ? 1.2 : 1)
  light.night.value = a.night + (b.night - a.night) * t
  light.winter.value = winter ? 1 : 0
}

export function metroYards({ renderer, phone, winter = false, evening = 0, sun, image }) {
  const group = new T.Group(), light = skyLight(), slots = phone ? 8 : 14, how = { winter, phone }
  if (sun) light.sun.value.set(...sun).normalize()
  lightOf(light, evening, winter)
  const kit = yardMaterial(light, { phone, slots }), sky = metroSky(light, { phone, image })
  group.add(sky.mesh)
  const see = phone ? 260 : 430, keep = see + 170, far = phone ? 800 : 1500
  const stretches = new Map(), squares = new Map(), free = Array.from({ length: slots }, (_, i) => i)
  const land_ = around()
  let here = { x: 0, z: 0 }

  // ---------------------------------------------------------------- one stretch
  function* build(key) {
    const about = beside().get(key), { path } = about, n = +key.split(':')[1], s0 = path.from + n * chunk, s1 = min(path.to, s0 + chunk), y = 0
    const parts = []
    let w = writer(about.x, y, about.z)
    // What takes long is cut into pieces that are joined on the graphics card only.
    const next = () => { if (w.count) parts.push(w.done()); w = writer(about.x, y, about.z) }
    if (s1 > s0 + 1) {
      corridor(w, path, s0, s1, how)
      if (n === 0) mouth(w, path, path.from, 1)
      if (path.id === 0 && s1 >= path.to - 0.01) mouth(w, path, path.to, -1)
      if (path.id === 1 && s1 >= path.to - 0.01) trackEnd(w)
      yield
      for (const h of about.houses) apron(w, h, ground)
      things(w, thingsAt(path, s0, s1, ground), how)
      yield
      sides(w, path, s0, s1)
      if (n === 0) beyond(w, path, path.from, -1)
      if (s1 >= path.to - 0.01) beyond(w, path, path.to, 1)
      crossings(w, path, s0, s1, how)
    }
    yield
    for (const h of about.houses) house(w, h)
    yield
    rails(w, about.rails, how)
    cars(w, carsAt(key))
    masts(w, path, s0, s1)
    if (key === stationKey()) station(w)
    yield
    next()
    for (const t of about.trees) if (!busy(t)) plant(w, t, how)
    next()
    return { about, parts }
  }
  const busy = ({ x, z }) => away(x, z) < 7.2 || underPass(x, z)
  // The ground from the walls outwards, with what grows there by itself.
  function sides(w, path, s0, s1) {
    for (const side of [-1, 1]) {
      const roll = dice(floor(s0) + side), r = (a, b) => a + (b - a) * roll()
      const point = (s, u, h) => { const f = frame(path, s), x = f.x + f.cos * side * u, z = f.z + f.sin * side * u; return [x, h ?? land(x, z), z] }
      // Metres from the middle of the line, and the height there.
      const shape = (s) => {
        const f = frame(path, s), what = zone(path, s), wall = (path.id === 1 ? 0 : f.side) + wallAt(path, s, side), up = f.y - 0.42
        const held = ['cut', 'ramp', 'stone', 'bridge', 'arch', 'box'].includes(what), slope = what === 'slope' && side > 0
        // On a bank the earth goes down outside the fence.
        // Without a wall, on the side of the platform of Charbakh, it goes on where the bed ends.
        const start = slope ? 3 + max(0.1, -f.y) * 1.7 + 1.1 : what === 'box' ? 0 : what === 'charbakh' && side > 0 ? wall - 0.05 : wall + 0.3
        if (what === 'charbakh' && side > 0) return { what, list: [[start, up], [start + 0.04], [start + 7], [start + 16], [start + 32], [74, -0.32]] }
        if (held || slope || up < 0.25) return { what, list: [[start], [start + 2], [start + 7], [start + 16], [start + 32], [74, -0.32]] }
        return { what, list: [[start, up], [start + 0.7, up - 0.05], [start + 0.7 + max(0.3, up) * 1.5], [start + 18], [start + 34], [74, -0.32]] }
      }
      const rows = []
      for (let i = 0; i <= 8; i++) { const s = s0 + ((s1 - s0) * i) / 8; rows.push(shape(s).list.map(([u, h]) => point(s, u, h))) }
      w.sheet('earth', rows, { colours: () => toned(soils[floor(roll() * 4)], r(0.86, 1.06)), ao: (i, j) => (j === 0 ? 0.62 : 1), snow: 158 })
      for (let k = phone ? 34 : 110; k--; ) {
        const s = r(s0, s1), { what, list } = shape(s), u = list[0][0] + 0.15 + roll() ** 2.2 * 40
        if (what === 'bridge' || what === 'arch' || what === 'charbakh') continue
        let j = 0
        while (j < list.length - 2 && list[j + 1][0] < u) j++
        const [a, b] = [list[j], list[j + 1]], ya = a[1] ?? point(s, a[0])[1], yb = b[1] ?? point(s, b[0])[1], p = point(s, u, ya + ((yb - ya) * (u - a[0])) / (b[0] - a[0]))
        if (ground.taken(p[0], p[2]) || inYard(p[0], p[2])) continue
        if (roll() < 0.13 && u > list[0][0] + 1.4) plant(w, { x: p[0], z: p[2], h: r(0.9, 2.3) }, how, p[1])
        else { const h = r(0.3, 0.95), c = toned(winter ? 0xc2b8a0 : roll() < 0.5 ? 0xa9b985 : 0xc6c49c, r(0.75, 1.1)); for (let q = 0; q < 2; q++) w.card('grass', p[0], p[1] - 0.05, p[2], r(0.8, 1.9), h, r(0, 6.3), { colour: c, low: 0.7 }) }
      }
    }
  }
  // Where a stretch ends the land goes on over the tunnel, or behind the last buffer.
  function beyond(w, path, s, dir) {
    const rows = [0, 14, 30, 46, 74].map((d) => [-74, -44, -24, -10, 0, 10, 24, 44, 74].map((u) => { const f = frame(path, s), k = u, x = f.x + f.cos * k + f.sin * d * dir, z = f.z + f.sin * k - f.cos * d * dir; return [x, abs(u) === 74 || d === 74 ? -0.32 : path.id === 1 && dir > 0 && abs(u) < 11 && d < 20 ? -0.45 : land(x, z), z] }))
    w.sheet('earth', rows, { colours: (i, j) => soils[(i * 3 + j) % 4], snow: 158 })
  }
  // Nothing grows or stands on rails, in houses, on streets and where something else is.
  const marks = new Set(), cell = (x, z) => floor(x / 2.5) * 100000 + floor(z / 2.5)
  let marked = false
  const ground = { taken, take: (x, z) => marks.add(cell(x, z)) }
  function taken(x, z) {
    if (!marked) {
      marked = true
      const mark = ground.take, along = (a, b, wide) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let t = 0; t <= l; t += 1.6) for (let u = -wide; u <= wide; u += 1.6) mark(a[0] + ((b[0] - a[0]) * t) / l + nx * u, a[1] + ((b[1] - a[1]) * t) / l + nz * u) }
      for (const q of beside().values()) {
        for (const { p } of q.rails) for (let i = 0; i + 1 < p.length; i++) along(p[i], p[i + 1], 1.7)
        for (const { p } of q.houses) {
          for (let i = 0; i < p.length; i++) along(p[i], p[(i + 1) % p.length], 1.7)
          // The inside of a house, line by line.
          const zs = p.map((c) => c[1])
          for (let z = min(...zs) + 1; z < max(...zs); z += 2.4) {
            const cuts = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return a[1] > z !== b[1] > z ? [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])] : [] }).sort((a, b) => a - b)
            for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = cuts[i]; x < cuts[i + 1]; x += 2.4) mark(x, z)
          }
        }
        for (const t of q.trees) if (t.near) mark(t.x, t.z)
      }
      for (const q of land_.values()) for (const [wide, a, b, c, d] of q.roads) if (away((a + c) / 2, (b + d) / 2) < 120) along([a, b], [c, d], wide / 2 + 2)
    }
    return marks.has(cell(x, z))
  }
  // ---------------------------------------------------------------- the city behind
  function* buildSquare(key) {
    const q = land_.get(key), w = writer(q.x, 0, q.z), cell = 40, x0 = q.x - square / 2, z0 = q.z - square / 2, roll = dice(floor(q.x + q.z * 3))
    for (let i = 0; i < square / cell; i++) for (let j = 0; j < square / cell; j++) {
      const x = x0 + i * cell, z = z0 + j * cell
      if (away(x + cell / 2, z + cell / 2) < 43) continue
      w.quad('earth', [x, -0.3, z + cell], [x + cell, -0.3, z + cell], [x + cell, -0.3, z], [x, -0.3, z], { colour: soils[floor(roll() * 4)], u0: x, u1: x + cell, v0: -z - cell, v1: -z, snow: 158 })
    }
    for (const [wide, a, b, c, d, ax, az, bx, bz] of q.roads) {
      const l = hypot(c - a, d - b) || 1, h = wide / 2, walk = wide > 6
      for (const [from, to, y, colour, name] of walk ? [[-h, h, 0.05, 0xd4d2ce, 'asphalt'], [-h - 1.6, -h, 0.16, 0xa39e94, 'cast'], [h, h + 1.6, 0.16, 0xa39e94, 'cast']] : [[-h, h, 0.05, 0xc4beb2, 'asphalt']]) w.quad(name, [a + ax * from, y, b + az * from], [a + ax * to, y, b + az * to], [c + bx * to, y, d + bz * to], [c + bx * from, y, d + bz * from], { snow: 60, colour, u1: to - from, v1: l })
    }
    yield
    for (let i = 0; i < q.houses.length; i++) {
      distant(w, q.houses[i])
      if (i % 120 === 119) yield
    }
    yield
    q.trees.forEach(([x, z, h], i) => (!phone || i % 2) && crossed(w, x, land(x, z), z, h, winter, winter ? 0x8f8a86 : 0xffffff, dice(i + 1)))
    power(w, (x, z) => floor(x / square) + ',' + floor(z / square) === key)
    return { parts: [w.done()], about: q }
  }

  // ---------------------------------------------------------------- cars on two streets
  const traffic = streams().map(({ draw, x0, x1, y, z, speed, every }) => {
    const w = writer(0, 0, 0)
    draw(w)
    const mesh = kit.mesh(w.done(), new T.Vector3(x0, y, z))
    group.add(mesh)
    return { mesh, x0, x1, y, z, speed, every, t: 0 }
  })
  function drive(dt) {
    for (const q of traffic) {
      q.mesh.visible = hypot((q.x0 + q.x1) / 2 - here.x, q.z - here.z) < 420
      if (!q.mesh.visible) continue
      // The row starts again when its first car stands where the second one began.
      q.t = (q.t + dt * q.speed) % q.every
      q.mesh.position.x = q.x0 + Math.sign(q.x1 - q.x0) * q.t
      q.mesh.updateMatrix()
      q.mesh.matrixWorldNeedsUpdate = true
    }
  }
  // ---------------------------------------------------------------- what is built next
  let job = null, painted = false, warmed = false, now = ''
  const place = new T.Vector3()
  function put(store, key, { about, parts }) {
    const meshes = parts.map((g) => kit.mesh(g, place.set(about.x, 0, about.z)))
    group.add(...meshes)
    store.set(key, { about, meshes, slot: -1 })
  }
  function drop(store, key) {
    const q = store.get(key)
    store.delete(key)
    for (const m of q.meshes) {
      m.removeFromParent()
      m.geometry.dispose()
    }
    if (q.slot >= 0) free.push(q.slot)
  }
  const distance = (q) => hypot(q.x - here.x, q.z - here.z)
  // Shadows are drawn when both neighbours are there, for theirs fall into this stretch too.
  function shade(key) {
    const q = stretches.get(key), [id, n] = key.split(':').map(Number), near = [n - 1, n + 1].map((k) => id + ':' + k)
    if (q.slot >= 0 || light.sunColour.value.r < 0.01 || distance(q.about) > see) return false
    if (near.some((k) => beside().has(k) && !stretches.has(k))) return false
    if (!free.length) return false
    q.slot = free.pop()
    const box = new T.Box3(), f = [0, 40, 80].flatMap((d) => [-64, 64].map((u) => frame(q.about.path, q.about.path.from + n * chunk + d, u)))
    for (const p of f) box.expandByPoint(place.set(p.x, -7, p.z)), box.expandByPoint(place.set(p.x, 16, p.z))
    const m = kit.shadow(renderer, q.slot, box, [key, ...near].flatMap((k) => stretches.get(k)?.meshes ?? []))
    for (const o of q.meshes) {
      o.userData.slot = q.slot
      o.userData.from.copy(m).multiply(new T.Matrix4().makeTranslation(o.position))
    }
    return true
  }
  function* work() {
    if (!painted) {
      now = 'paint'
      kit.stack.next()
      renderer.initTexture(kit.stack.map)
      if (kit.stack.done) painted = true
      return yield
    }
    let best = null, d = Infinity
    for (const [key, q] of beside()) if (!stretches.has(key)) { const e = distance(q); if (e < see + 90 && e < d) [best, d] = [key, e] }
    if (best) return (now = 'stretch ' + best), void put(stretches, best, yield* build(best))
    for (const key of stretches.keys()) if (shade(key)) return void (now = 'shade')
    for (const [key, q] of land_) if (!squares.has(key)) { const e = distance(q); if (e < far && e < d) [best, d] = [key, e] }
    if (best) return (now = 'square'), void put(squares, best, yield* buildSquare(best))
    return 'idle'
  }
  const self = {
    group, light, kit, paths,
    get now() { return now },
    // Works for about this many milliseconds. True when there is nothing left to do here.
    step(ms = 4) {
      const until = performance.now() + ms
      do {
        job ??= work()
        const { done, value } = job.next()
        if (done) job = null
        if (done && value === 'idle') return true
      } while (performance.now() < until)
      return false
    },
    drive,
    // Whether you sit in a train, and half the length of that train.
    ride(yes, half) {
      kit.uniforms.riding.value = yes ? 1 : 0
      if (half) kit.uniforms.halfTrain.value = half
    },
    // Where the eye is: the path and its metres.
    look(path, s) {
      here = frame(path, s)
      for (const [key, q] of stretches) if (distance(q.about) > keep) drop(stretches, key)
      for (const [key, q] of squares) if (distance(q.about) > far + 500) drop(squares, key)
      for (const q of stretches.values()) for (const m of q.meshes) m.visible = distance(q.about) < see + (phone ? 0 : 60)
    },
    // Called once, long before the first look. True when that has been done.
    warm(target, camera) {
      if (warmed || !painted || !stretches.size) return warmed
      const { visible } = group
      group.visible = true
      kit.warm(renderer, target, camera, group)
      group.visible = visible
      return (warmed = true)
    },
    hour(value) {
      lightOf(light, value, winter)
    },
    get ready() { return painted && [...beside()].every(([key, q]) => distance(q) > see * 0.6 || stretches.has(key)) },
    get counts() { return { stretches: stretches.size, squares: squares.size, triangles: [...stretches.values(), ...squares.values()].reduce((s, q) => s + q.meshes.reduce((t, m) => t + (m.visible ? m.geometry.index.count / 3 : 0), 0), 0), free: free.length } },
    dispose() {
      for (const key of [...stretches.keys()]) drop(stretches, key)
      for (const key of [...squares.keys()]) drop(squares, key)
      for (const q of traffic) q.mesh.geometry.dispose()
      kit.dispose()
      sky.dispose()
      letGo()
    },
  }
  return self
}
