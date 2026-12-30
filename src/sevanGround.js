// The shape of the land around the inlet, as numbers: heights, shore, the road and the
// track, and what the ice is like at every place. Pictures and feet ask the same functions.
import { chance, noise } from './chance.js'
import { brim, clamp, inside, markers, smooth, spots } from './sevanPlan.js'

const { floor, min, max, abs, hypot, sqrt, exp, sin, cos, atan2, PI } = Math
const mix = (a, b, t) => a + (b - a) * t
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]])
const spline = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

function unpack({ x0, z0, cell, unit, rows }) {
  const w = rows[0].length, h = rows.length, data = new Float32Array(w * h)
  rows.forEach((row, j) => {
    let sum = 0
    row.forEach((step, i) => (data[j * w + i] = (sum += step) * unit))
  })
  const at = (i, j) => data[max(0, min(h - 1, j)) * w + max(0, min(w - 1, i))]
  const row = (i, n, t) => spline(at(i - 1, n), at(i, n), at(i + 1, n), at(i + 2, n), t)
  return {
    height(x, z) {
      const a = (x - x0) / cell, b = (z - z0) / cell, i = floor(a), j = floor(b), t = a - i
      return spline(row(i, j - 1, t), row(i, j, t), row(i, j + 1, t), row(i, j + 2, t), b - j)
    },
    inside: (x, z) => min(x - x0, x0 + (w - 1) * cell - x, z - z0, z0 + (h - 1) * cell - z),
  }
}

// Metres from a shore, for every cell of a square: positive on the water, never more than
// reach. Asking all 1500 pieces of the shore for every corner of the land takes a second.
function distances(rings, x0, z0, cell, w, h, reach) {
  const data = new Float32Array(w * h).fill(reach * reach), wet = new Uint8Array(w * h), n = Math.ceil(reach / cell) + 1
  rings.forEach((ring, k) => {
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1
      // The frame of our part of the lake is no shore.
      if (k || max(abs(ax), abs(bx), abs(az), abs(bz)) < 3595) {
        const u0 = max(0, floor((min(ax, bx) - x0) / cell) - n), u1 = min(w - 1, floor((max(ax, bx) - x0) / cell) + n)
        const v0 = max(0, floor((min(az, bz) - z0) / cell) - n), v1 = min(h - 1, floor((max(az, bz) - z0) / cell) + n)
        for (let v = v0; v <= v1; v++)
          for (let u = u0; u <= u1; u++) {
            const x = x0 + u * cell - ax, z = z0 + v * cell - az, t = min(1, max(0, (x * dx + z * dz) / l))
            const p = x - dx * t, q = z - dz * t, d = p * p + q * q, at = v * w + u
            if (d < data[at]) data[at] = d
          }
      }
      // Every line that a row crosses turns land into water behind it, and back.
      const lo = min(az, bz), hi = max(az, bz)
      for (let v = max(0, Math.ceil((lo - z0) / cell)); v < h && z0 + v * cell < hi; v++) {
        const x = ax + (dx * (z0 + v * cell - az)) / dz
        for (let u = max(0, Math.ceil((x - x0) / cell)); u < w; u++) wet[v * w + u] ^= 1
      }
    }
  })
  for (let i = 0; i < data.length; i++) data[i] = sqrt(data[i]) * (wet[i] ? 1 : -1)
  return {
    data, x0, z0, cell, w, h,
    inside: (x, z) => x > x0 && z > z0 && x < x0 + (w - 1.01) * cell && z < z0 + (h - 1.01) * cell,
    at(x, z) {
      const a = max(0, min(w - 1.01, (x - x0) / cell)), b = max(0, min(h - 1.01, (z - z0) / cell)), i = floor(a), j = floor(b), s = a - i, t = b - j, n = j * w + i
      return (data[n] * (1 - s) + data[n + 1] * s) * (1 - t) + (data[n + w] * (1 - s) + data[n + w + 1] * s) * t
    },
  }
}

// Even steps along a line, with its corners rounded.
export function resample(points, step, rounds = 2) {
  let line = points
  for (let n = 0; n < rounds; n++)
    line = line.flatMap((p, i) => {
      const q = line[i + 1]
      if (!q) return [p]
      const a = [mix(p[0], q[0], 0.25), mix(p[1], q[1], 0.25)], b = [mix(p[0], q[0], 0.75), mix(p[1], q[1], 0.75)]
      return i ? [a, b] : [p, a, b]
    })
  const out = [line[0]]
  let rest = step
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], d = hypot(bx - ax, bz - az)
    while (rest <= d) {
      out.push([mix(ax, bx, rest / d), mix(az, bz, rest / d)])
      rest += step
    }
    rest -= d
  }
  out.push(line.at(-1))
  return out
}

// The last metres of the way in: from the track down to the ice. The rest is on the map.
const wayDown = [[-107, -34], [-117, -28], [-122, -18], [-119, -7], [-112, 1.5], [-104, 5]]

export function sevanGround(map) {
  const [near, far] = map.near.map(unpack), lake = pairs(map.shore), islands = map.islands.map(pairs)
  const rings = [lake, ...islands]
  const fine = distances(rings, -270, -270, 2.5, 284, 320, 70), coarse = distances(rings, -3200, -3200, 25, 257, 257, 100)
  // Metres from the shore: positive on the lake, negative on land.
  const offshore = (x, z) => (fine.inside(x, z) ? fine : coarse).at(x, z)

  function hill(x, z) {
    const t = smooth(0, 150, near.inside(x, z))
    return t >= 1 ? near.height(x, z) : t > 0 ? mix(far.height(x, z), near.height(x, z), t) : far.height(x, z)
  }
  const onIsland = (x, z) => x > 330 && x < 720 && z > -130 && z < 330
  // The heights are from a year in which the lake stood lower, and count whole metres. So
  // the shore is drawn by hand: a bank of one to three metres that runs into the real slope.
  function base(x, z) {
    const d = offshore(x, z)
    if (d > 0) return -0.03 - min(5, d * 0.07) - smooth(0, 1.5, d) * 0.15
    if (onIsland(x, z)) return 0.06 + 0.6 * (1 - exp(d * 0.09)) + noise(x / 7, z / 7, 3) * 0.12 * smooth(1, 6, -d)
    const camp = 1 - smooth(16, 44, hypot((x - spots.camp.x) * 0.72, z - spots.camp.z))
    // Where the bank is high and where one simply walks down.
    const high = mix(1.1 + 1.3 * smooth(-0.35, 0.5, noise(x / 46, z / 46, 31)), 0.62, camp)
    const steep = mix(0.2, 0.09, camp), bank = 0.03 + high * (1 - exp(d * steep))
    // Snow lies in waves, and drifts behind every tuft.
    const drift = (noise(x / 9 + z / 21, z / 9, 5) * 0.16 + noise(x / 3.1, z / 3.4, 6) * 0.05) * smooth(0.4, 7, -d) * mix(1, 0.35, camp)
    return mix(bank, max(hill(x, z), high * 0.85), smooth(9, 75, -d)) + drift + noise(x / 33, z / 33, 8) * 0.5 * smooth(20, 90, -d)
  }

  // The road and the tracks. Their heights are evened out along the way, as wheels and
  // graders do, and the slope is cut or filled to meet them.
  const roads = map.roads.map(([kind, ...line]) => ({ kind, line: pairs(line) }))
  const same = (a, b) => a[0] === b[0] && a[1] === b[1]
  const main = roads.find((r) => r.kind === 5 && r.line.some((p) => same(p, [-398, -8]))).line
  const path = roads.find((r) => r.kind === 1 && r.line.some((p) => same(p, [-129, -110]))).line
  const shoreWay = roads.find((r) => r.kind === 1 && r.line.some((p) => same(p, [-89, -38]))).line
  function lane(points, half, paved, soft = 14) {
    const line = resample(points, 5), raw = line.map(([x, z]) => base(x, z))
    const level = raw.map((_, i) => {
      let sum = 0, weight = 0
      for (let k = -8; k <= 8; k++) {
        const w = exp((-k * k) / soft)
        sum += raw[max(0, min(raw.length - 1, i + k))] * w
        weight += w
      }
      return sum / weight + (paved ? 0.35 : 0)
    })
    return { line, level, half, paved, length: (line.length - 1) * 5 }
  }
  const at = (p) => path.findIndex((q) => same(q, p)), on = (p) => shoreWay.findIndex((q) => same(q, p))
  const inbound = [...path.slice(0, at([-93, -115]) + 1), [-72, -112], ...shoreWay.slice(on([-47, -108]), on([-89, -38]) + 1), ...wayDown]
  const lanes = [
    lane(main, 4.3, true, 40), lane(inbound, 1.45, false), lane(path.slice(at([-93, -115])), 1.3, false), lane(shoreWay.slice(on([-107, -34])), 1.3, false),
    ...roads.filter((r) => r.kind === 5 && r.line !== main && r.line.length > 1).map((r) => lane(r.line, 4.3, true, 40)),
    ...roads.filter((r) => r.kind < 5 && r.line !== path && r.line !== shoreWay && r.line.some(([x, z]) => abs(x) < 900 && abs(z) < 900)).map((r) => lane(r.line, r.kind > 1 ? 2 : 1.3, false)),
  ]
  const cell = 24, cells = new Map(), reach = 14
  for (const way of lanes)
    for (let i = 0; i + 1 < way.line.length; i++) {
      const [a, b] = [way.line[i], way.line[i + 1]]
      for (let u = floor((min(a[0], b[0]) - reach) / cell); u <= floor((max(a[0], b[0]) + reach) / cell); u++)
        for (let v = floor((min(a[1], b[1]) - reach) / cell); v <= floor((max(a[1], b[1]) + reach) / cell); v++) {
          const key = u * 4096 + v
          if (!cells.has(key)) cells.set(key, [])
          cells.get(key).push([way, i])
        }
    }
  // The nearest lane within 14 m. The same object every time, so nothing has to be cleared away.
  const here = { way: null, d: 0, side: 0, level: 0 }
  function wayAt(x, z) {
    const list = cells.get(floor(x / cell) * 4096 + floor(z / cell))
    if (!list) return null
    let closest = reach, sum = 0, weight = 0
    here.way = null
    for (let k = 0; k < list.length; k++) {
      const way = list[k][0], i = list[k][1], a = way.line[i], b = way.line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1]
      const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), u = x - a[0] - dx * t, v = z - a[1] - dz * t, d = hypot(u, v)
      if (d >= reach) continue
      const w = (1 - d / reach) ** 2 / (d ** 4 + 0.05)
      sum += w * mix(way.level[i], way.level[i + 1], t)
      weight += w
      if (d >= closest) continue
      closest = d
      here.way = way
      here.side = u * dz - v * dx >= 0 ? 1 : -1
    }
    if (!here.way) return null
    here.d = closest
    here.level = sum / weight
    return here
  }
  // Where the wind has blown the snow off the grass: 0 is deep snow, 1 is bare ground.
  function bare(x, z) {
    const d = offshore(x, z), camp = 1 - smooth(14, 34, hypot((x - spots.camp.x) * 0.72, z - spots.camp.z))
    const patch = 0.5 + 0.62 * noise(x / 24, z / 17, 21) + 0.42 * noise(x / 8.3, z / 6.1, 22) + 0.2 * noise(x / 2.7, z / 2.7, 23)
    // On the edge of the bank it never stays long.
    const bank = smooth(0.3, 1.6, -d) * smooth(8, 3, -d) * 0.24, island = onIsland(x, z) ? 0.42 : 0
    return clamp((patch + bank + island - 0.66) * 2.2) * smooth(0.2, 1.4, -d) * (1 - camp * 0.85)
  }
  const tentFloor = base(spots.tent.x, spots.tent.z)
  function height(x, z) {
    let y = base(x, z)
    const way = wayAt(x, z)
    if (way) {
      const { half, paved } = way.way, t = smooth(half, half + (paved ? 9 : 3.2), way.d)
      const rut = paved ? 0 : -0.07 * exp(-(((way.d - 0.76) / 0.24) ** 2)) + 0.03 * exp(-((way.d / 0.4) ** 2))
      // On the ice the wheels leave no ruts.
      const wet = smooth(-2.5, 0.5, offshore(x, z))
      y = mix(mix(way.level + rut, y, t), y, wet)
    }
    // The snow under the tent has been dug level.
    const d = hypot(x - spots.tent.x, z - spots.tent.z)
    return d > 5 ? y : mix(tentFloor, y, smooth(3, 5, d))
  }

  // The way of the group's car, from the road to the ice.
  function rideRoad() {
    const turn = main.findIndex((p) => same(p, [-398, -8])), line = resample([...main.slice(0, turn), [-404, -18], [-399, -15], ...inbound.slice(1)], 4, 3)
    const points = line.map(([x, z]) => [x, offshore(x, z) > 0 ? 0 : max(0, height(x, z)), z])
    // A car does not feel every wave of the snow.
    const y = points.map((_, i) => [-2, -1, 0, 1, 2].reduce((s, k) => s + points[max(0, min(points.length - 1, i + k))][1], 0) / 5)
    points.forEach((p, i) => (p[1] = y[i]))
    const length = (points.length - 1) * 4
    let turnoff = 0, best = Infinity
    points.forEach(([x, , z], i) => {
      const d = hypot(x + 398, z + 8)
      if (d < best) [best, turnoff] = [d, i * 4]
    })
    return {
      points, length, turnoff,
      at(s, out = {}) {
        const k = max(0, min(points.length - 1.001, s / 4)), i = floor(k), t = k - i, a = points[i], b = points[i + 1]
        const before = points[max(0, i - 1)], after = points[min(points.length - 1, i + 2)]
        out.x = mix(a[0], b[0], t)
        out.y = mix(a[1], b[1], t)
        out.z = mix(a[2], b[2], t)
        const dx = mix(b[0] - before[0], after[0] - a[0], t), dz = mix(b[2] - before[2], after[2] - a[2], t), dy = mix(b[1] - before[1], after[1] - a[1], t)
        out.yaw = atan2(dx, -dz)
        out.tilt = atan2(dy, hypot(dx, dz))
        return out
      },
    }
  }

  // Snow that the wind left on the ice: long flat ovals, all drawn out to the east north
  // east, a few metres from each other. Fewer where people skate, more under the lee shore.
  const snow = { x0: -170, z0: -190, cell: 0.75, w: 720, h: 880 }
  snow.data = new Uint8Array(snow.w * snow.h)
  const wind = 1.19, wx = sin(wind), wz = -cos(wind)
  function drop(x, z, long, wide, high, k) {
    const r = long + 1.5, u0 = max(0, floor((x - r - snow.x0) / snow.cell)), u1 = min(snow.w - 1, floor((x + r - snow.x0) / snow.cell))
    const v0 = max(0, floor((z - r - snow.z0) / snow.cell)), v1 = min(snow.h - 1, floor((z + r - snow.z0) / snow.cell))
    for (let v = v0; v <= v1; v++)
      for (let u = u0; u <= u1; u++) {
        const px = snow.x0 + u * snow.cell - x, pz = snow.z0 + v * snow.cell - z, a = (px * wx + pz * wz) / long, b = (px * wz - pz * wx) / wide
        const bend = b + 0.35 * sin(a * 2.4 + k), s = 1 - sqrt(a * a + bend * bend) * (1 + 0.28 * noise((px + x) / 1.7, (pz + z) / 1.7, 12))
        const h = clamp(s * 1.6) * high * 255, n = v * snow.w + u
        if (h > snow.data[n]) snow.data[n] = h
      }
  }
  const { middle, bubbles, firstIce } = spots
  for (let i = 0; i < 6200; i++) {
    const x = -165 + chance(i, 1, 70) * 530, z = -185 + chance(i, 2, 70) * 640, d = offshore(x, z)
    if (d < 1) continue
    const free = 1 - smooth(middle.r * 0.55, middle.r * 1.25, hypot(x - middle.x, z - middle.z)), lee = smooth(60, 10, d) * 0.4
    // They come in crowds, with black ice between the crowds.
    if (chance(i, 3, 70) > 0.62 + 0.8 * noise(x / 52, z / 52, 71) + lee - free * 0.5) continue
    if (hypot(x - bubbles.x, z - bubbles.z) < bubbles.r + 7 || hypot(x - firstIce.x - 8, z - firstIce.z - 6) < 15) continue
    const size = 0.6 + chance(i, 4, 70) ** 3 * (free > 0.5 ? 1.3 : 3.6)
    drop(x, z, size * (1.5 + chance(i, 5, 70) * 1.3), size * (0.42 + chance(i, 6, 70) * 0.4), 0.75 + chance(i, 7, 70) * 0.25, i)
  }
  // Under the bank the snow stays, and blows a little way out.
  for (let i = 0; i < 1400; i++) {
    const x = -165 + chance(i, 1, 80) * 460, z = -185 + chance(i, 2, 80) * 640, d = offshore(x, z)
    if (d < -1 || d > 9 || hypot(x - firstIce.x, z - firstIce.z + 4) < 7) continue
    if (chance(i, 3, 80) < d / 9) continue
    drop(x, z, 1.4 + chance(i, 4, 80) * 3.4, 0.6 + chance(i, 5, 80) * 1.1, 0.95, i)
  }
  function blown(x, z) {
    const a = (x - snow.x0) / snow.cell, b = (z - snow.z0) / snow.cell, i = floor(a), j = floor(b)
    if (i < 0 || j < 0 || i >= snow.w - 1 || j >= snow.h - 1) return 0
    const s = a - i, t = b - j, n = j * snow.w + i, q = snow.data
    return ((q[n] * (1 - s) + q[n + 1] * s) * (1 - t) + (q[n + snow.w] * (1 - s) + q[n + snow.w + 1] * s) * t) / 255
  }

  const state = { on: false, thick: 0, snow: 0, bubbles: 0, edge: 0, shore: 0 }
  // What a blade finds at a place. The same object every time: copy what you keep.
  function ice(x, z) {
    const d = offshore(x, z), out = inside(brim, x, z), clump = hypot(x - spots.reeds.x, z - spots.reeds.z) - spots.reeds.r
    state.shore = min(d, clump)
    state.on = d > 0 && out > 0 && clump > 0 && x > -165 && x < 345 && z > -185 && z < 455
    state.edge = inside(markers, x, z)
    state.thick = 0.06 + 0.26 * smooth(4, 70, out)
    state.snow = smooth(0.24, 0.5, blown(x, z))
    state.bubbles = 1 - smooth(bubbles.r * 0.6, bubbles.r * 1.2, hypot(x - bubbles.x, z - bubbles.z))
    return state
  }
  // What carries the feet.
  const ground = (x, z) => (offshore(x, z) > 0 ? 0 : max(0, height(x, z)))

  // Where one may walk and skate: the ice up to the markers, the camp, and a strip of the
  // shore. Beyond, the snow is too deep.
  function open(x, z) {
    const d = offshore(x, z)
    if (inside(markers, x, z) < 0) return false
    if (d > 0) return x > -165 && z > -185 && z < 455
    if (x > -152 && x < -40 && z > -46 && z < 20) return true
    return -d < 9 && x > -170 && x < 300 && z > -200 && z < 450
  }
  return { map, lanes, wayAt, height, ground, base, bare, offshore, open, ice, snow, blown, fine, coarse, road: rideRoad(), roads, main, wind: { x: wx, z: wz } }
}
export { chance, noise, PI }
