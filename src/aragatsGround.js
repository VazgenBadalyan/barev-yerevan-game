// The shape of southern Aragats at full size, from Lake Kari to the rim of the
// crater. Metres east (x) and south (z) of the car park by the lake. Height 0 is
// the lake, 3190 m above the sea. Pictures, tyres and shoes all ask the same
// functions, so what looks like snow or a stone also feels like it.
export const seaLevel = 3190
const { floor, min, max, abs, hypot, sqrt } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const spline = (a, b, c, d, t) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

// Repeatable chance: the same stone lies in the same place on every visit.
export function chance(i, j, k = 0) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483629)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z, k = 0) {
  const i = floor(x), j = floor(z)
  let u = x - i, v = z - j
  u *= u * (3 - 2 * u)
  v *= v * (3 - 2 * v)
  return mix(
    mix(chance(i, j, k), chance(i + 1, j, k), u),
    mix(chance(i, j + 1, k), chance(i + 1, j + 1, k), u), v) * 2 - 1
}
const layers = (x, z, k) => noise(x, z, k) * 0.57 + noise(x * 2.13, z * 2.13, k + 1) * 0.29 + noise(x * 4.41, z * 4.41, k + 2) * 0.14

function unpack({ x0, z0, cell, rows }) {
  const w = rows[0].length, h = rows.length, data = new Float32Array(w * h)
  rows.forEach((row, j) => {
    let sum = 0
    row.forEach((step, i) => (data[j * w + i] = (sum += step) / 10 - seaLevel))
  })
  const at = (i, j) => data[clamp(j, 0, h - 1) * w + clamp(i, 0, w - 1)]
  const row = (i, n, t) => spline(at(i - 1, n), at(i, n), at(i + 1, n), at(i + 2, n), t)
  return {
    x0, z0, x1: x0 + (w - 1) * cell, z1: z0 + (h - 1) * cell, cell, w, h, data, at,
    height(x, z) {
      const a = (x - x0) / cell, b = (z - z0) / cell, i = floor(a), j = floor(b), t = a - i
      return spline(row(i, j - 1, t), row(i, j, t), row(i, j + 1, t), row(i, j + 2, t), b - j)
    },
    // How far inside the edge a place is.
    inside: (x, z) => min(x - x0, x0 + (w - 1) * cell - x, z - z0, z0 + (h - 1) * cell - z),
  }
}
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]])

// Even steps along a line, with its corners rounded once.
function resample(points, step) {
  let line = points
  for (let n = 0; n < 2; n++)
    line = line.flatMap((p, i) => {
      const q = line[i + 1]
      if (!q) return [p]
      const cut = [[mix(p[0], q[0], 0.25), mix(p[1], q[1], 0.25)], [mix(p[0], q[0], 0.75), mix(p[1], q[1], 0.75)]]
      return i ? cut : [p, ...cut]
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

export function aragatsGround(map) {
  const near = unpack(map.near), middle = unpack(map.middle)
  const lake = pairs(map.lake)
  const lakeBox = [0, 1].flatMap((k) => [min(...lake.map((p) => p[k])), max(...lake.map((p) => p[k]))])
  // The land asks the functions below millions of times while it is made. They keep to
  // plain numbers: small lists and objects on the way were hundreds of megabytes of
  // waste at the very moment a phone has the least room.
  const shoreX = Float64Array.from(lake, (p) => p[0]), shoreZ = Float64Array.from(lake, (p) => p[1])
  // Metres from the shore: positive on the water, negative on land.
  function offshore(x, z) {
    let best = Infinity, wet = false
    for (let i = 0, j = shoreX.length - 1; i < shoreX.length; j = i++) {
      const ax = shoreX[j], az = shoreZ[j], bx = shoreX[i], bz = shoreZ[i], dx = bx - ax, dz = bz - az
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))
      const u = x - ax - dx * t, v = z - az - dz * t
      best = min(best, u * u + v * v)
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) wet = !wet
    }
    return wet ? sqrt(best) : -sqrt(best)
  }
  const nearLake = (x, z, m) => x > lakeBox[0] - m && x < lakeBox[1] + m && z > lakeBox[2] - m && z < lakeBox[3] + m

  // The measured hill, before stones, tracks and the lake.
  const [peakX, peakZ] = map.summits.south
  function hill(x, z) {
    const t = smooth(0, 300, near.inside(x, z))
    if (t >= 1) {
      const y = near.height(x, z), d = hypot(x - peakX, z - peakZ)
      if (d > 160) return y
      // The survey cuts off sharp tops. This one is 3879 m high and the highest
      // point of its ridge, right where the cross stands.
      const cone = 3879 - seaLevel - 0.14 * d - 0.0009 * d * d
      return min(max(y, min(cone, y + 35 * (1 - smooth(0, 90, d)))), cone + smooth(0, 150, d) * 18 + smooth(110, 160, d) * 60)
    }
    const far = middle.height(x, z)
    return t > 0 ? mix(far, near.height(x, z), t) : far
  }

  // Level ground: the car park, the restaurant and the top itself.
  const pads = [
    { x: 0, z: 0, r: 24, edge: 22, y: 2 },
    { x: map.summits.south[0], z: map.summits.south[1], r: 4, edge: 9 },
    // The restaurant stands low by the water, on ground the satellite could not see.
    { x: 24, z: -56, r: 40, edge: 26, y: 1.9 },
    // The weather station and its plot of instruments.
    { x: 199, z: -357, r: 13, edge: 14 },
  ].map((p) => ({ y: hill(p.x, p.z), ...p }))

  // The measured hill with level ground and the shore worked in. Lanes, slopes and
  // stones all start from this one surface, so none of them ends in a step. kept says
  // how much of the bumps the level ground leaves at the place that was asked for last.
  let kept = 1
  function base(x, z, bumps = 0) {
    let y = hill(x, z), keep = 1
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i], d = hypot(x - p.x, z - p.z)
      if (d > p.r + p.edge) continue
      const t = smooth(p.r, p.r + p.edge, d)
      y = mix(p.y, y, t)
      keep = min(keep, t)
    }
    y += bumps * keep
    if (nearLake(x, z, 70)) {
      const d = offshore(x, z)
      if (d > -70) {
        // The satellite measures ice and water unevenly, so the shore is drawn by hand:
        // a low bank that turns into the real slope, up or down, within 70 m.
        const bank = 0.16 + 1.8 * (1 - Math.exp(d * 0.061)) + bumps * 0.22 * smooth(1, 16, -d)
        y = d < 0 ? mix(bank, y, smooth(6, 70, -d)) : 0.16 - min(8.4, d * 0.16) - smooth(0, 2, d) * 0.12
      }
    }
    kept = keep
    return y
  }

  // The track and the last of the asphalt. Their heights are evened out along the
  // way, as wheels and graders do, and the slope is cut or filled to meet them.
  function lane(points, half, paved) {
    const line = resample(points, 6)
    const raw = line.map(([x, z]) => base(x, z))
    const level = raw.map((_, i) => {
      let sum = 0, weight = 0
      for (let k = -6; k <= 6; k++) {
        const h = raw[clamp(i + k, 0, raw.length - 1)], w = Math.exp((-k * k) / 14)
        sum += h * w
        weight += w
      }
      return sum / weight
    })
    // The asphalt comes up to the car park in one even grade.
    if (paved)
      line.forEach(([x, z], i) => (level[i] = mix(pads[0].y, level[i], smooth(8, 110, hypot(x, z)))))
    return { line, level, half, paved, length: (line.length - 1) * 6 }
  }
  const track = lane(pairs(map.track), 1.9, false), road = lane(pairs(map.road), 2.7, true)
  const cell = 24, cells = new Map(), reach = 14
  for (const way of [track, road])
    for (let i = 0; i + 1 < way.line.length; i++) {
      const [a, b] = [way.line[i], way.line[i + 1]]
      for (let u = floor((min(a[0], b[0]) - reach) / cell); u <= floor((max(a[0], b[0]) + reach) / cell); u++)
        for (let v = floor((min(a[1], b[1]) - reach) / cell); v <= floor((max(a[1], b[1]) + reach) / cell); v++) {
          const key = u * 4096 + v
          if (!cells.has(key)) cells.set(key, [])
          cells.get(key).push([way, i])
        }
    }
  // The nearest lane within 14 m: distance to its middle, side, height, place along it.
  function wayAt(x, z) {
    const list = cells.get(floor(x / cell) * 4096 + floor(z / cell))
    if (!list) return null
    let best = -1, closest = reach, along = 0, side = 0, sum = 0, weight = 0
    for (let k = 0; k < list.length; k++) {
      const way = list[k][0], i = list[k][1], a = way.line[i], b = way.line[i + 1]
      const ax = a[0], az = a[1], dx = b[0] - ax, dz = b[1] - az
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))
      const u = x - ax - dx * t, v = z - az - dz * t, d = hypot(u, v)
      if (d >= reach) continue
      // Between two legs of a hairpin the height passes gently from one to the other.
      const w = (1 - d / reach) ** 2 / (d ** 4 + 0.05)
      sum += w * mix(way.level[i], way.level[i + 1], t)
      weight += w
      if (d >= closest) continue
      closest = d
      best = k
      along = (i + t) * 6
      side = Math.sign(u * dz - v * dx) || 1
    }
    return best < 0 ? null : { way: list[best][0], d: closest, along, side, level: sum / weight }
  }

  // Snow that is left in early summer: hollows, shaded slopes and the high ground.
  const snowMap = new Float32Array(near.w * near.h), hollow = new Float32Array(near.w * near.h)
  for (let j = 0; j < near.h; j++)
    for (let i = 0; i < near.w; i++) {
      const h = near.at(i, j), n = j * near.w + i
      let ring = 0
      for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]) ring += near.at(i + a, j + b)
      hollow[n] = clamp((ring / 8 - h) / 9, -1, 1)
      const dx = (near.at(i + 1, j) - near.at(i - 1, j)) / 50, dz = (near.at(i, j + 1) - near.at(i, j - 1)) / 50
      const steep = hypot(dx, dz)
      // Downhill to the north is shaded: the ground rises to the south there.
      snowMap[n] = 0.14 + smooth(80, 900, h) * 0.3 + hollow[n] * 0.62 + clamp(dz, -0.6, 0.6) * 0.34 - smooth(0.75, 1.25, steep) * 0.6
    }
  const field = (data, x, z) => {
    const a = clamp((x - near.x0) / near.cell, 0, near.w - 1.001), b = clamp((z - near.z0) / near.cell, 0, near.h - 1.001)
    const i = floor(a), j = floor(b), n = j * near.w + i
    return mix(mix(data[n], data[n + 1], a - i), mix(data[n + near.w], data[n + near.w + 1], a - i), b - j)
  }
  // Around one half is the edge of a patch.
  function snow(x, z, way = wayAt(x, z)) {
    let s = field(snowMap, x, z) + layers(x / 58, z / 58, 40) * 0.2 + noise(x / 9, z / 9, 44) * 0.05
    // The first cars of the season clear the track, except for a few tongues.
    if (way) s -= (1 - smooth(way.way.half + 0.6, way.way.half + 5, way.d)) * (way.way.paved ? 1 : 0.17)
    if (nearLake(x, z, 20) && offshore(x, z) > -5) s = 0
    return clamp(s)
  }
  // 0 is turf, 1 is bare stone.
  const [cx, cz] = map.cross
  function stony(x, z, y) {
    const dome = 1 - smooth(90, 210, hypot((x - cx) * 0.8, z - cz - 40))
    return clamp(0.3 + smooth(120, 520, y) * 0.62 + layers(x / 74, z / 74, 20) * 0.62 + dome * 0.75 + (1 - smooth(16, 31, hypot(x, z))) * 0.8
      // Grass between the restaurant and the water.
      - (1 - smooth(22, 46, hypot(x - 6, z + 58))) * 0.62)
  }

  function height(x, z, fine = 1) {
    let y = hill(x, z)
    const way = wayAt(x, z), rough = stony(x, z, y)
    // What thirty metre samples cannot see: ledges, hummocks and stones.
    let bumps = layers(x / 31, z / 31, 0) * (0.5 + rough * 1.5)
    if (fine) bumps += layers(x / 6.3, z / 6.3, 7) * (0.09 + rough * 0.34) * fine
    y = base(x, z, bumps)
    const keep = kept
    if (way) {
      const { half, paved } = way.way, t = smooth(half, half + 7, way.d)
      // Two worn ruts, a crown between them and stones that shake the car.
      const rut = paved ? 0 : -0.085 * Math.exp(-(((way.d - 0.72) / 0.27) ** 2)) + layers(x / 2.1, z / 2.1, 11) * 0.07
      const flat = way.level + rut * fine
      const end = !paved && nearLake(x, z, 30) ? smooth(-2, 14, -offshore(x, z)) : 1
      y = mix(y, mix(flat, y, t), paved ? 1 : end * keep)
    }
    return y
  }
  const e = 0.5
  function slope(x, z) {
    return [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)]
  }

  const top = { x: map.summits.south[0], z: map.summits.south[1] }
  // Where people and cars may go. The far side of the rim is a cliff.
  const field0 = { x0: -1500, x1: 1500, z1: 1150 }
  function open(x, z, r = 0) {
    if (x < field0.x0 + r || x > field0.x1 - r || z > field0.z1 - r) return false
    // West of the peak the ridge is wider, and the track bends around behind it.
    if (z < top.z - 26 - 110 * smooth(60, 260, top.x - x) + r && !(wayAt(x, z)?.d < 11 - r)) return false
    return offshoreFast(x, z) < 1.2 - r * 0.5
  }
  const offshoreFast = (x, z) => (nearLake(x, z, 4) ? offshore(x, z) : -9)

  return {
    map, near, middle, track, road, lake, lakeBox, top, pads,
    hill, height, slope, wayAt, snow, stony, offshore, open,
    hollow: (x, z) => field(hollow, x, z),
    far: unpack(map.far),
    altitude: (y) => Math.round(y + seaLevel),
  }
}
