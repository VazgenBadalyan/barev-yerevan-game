import surveyed from './norkWalls.json' with { type: 'json' }
export function ridgeCode(id, x, z) {
  if (x < 4700 || x > 36500 || z < -22100 || z > 18800) return null
  return surveyed[id + ':' + x + ':' + z] || null
}
export function ridgeHeight(p, h, pts) {
  if (!p?.ridge || p.measured || p.floors || p.estimate) return h
  if (!['house', 'detached', 'semidetached_house', 'yes', 'terrace'].includes(p.use)) return h
  let area = 0
  pts.forEach(({ x, z }, i) => {
    const next = pts[(i + 1) % pts.length]
    area += x * next.z - next.x * z
  })
  area = Math.abs(area / 2)
  if (area > 425 && p.use === 'yes') return h
  if (area < 52) return 3.49
  if (p.ridge[0] === 'h' && area > 190) return 9.76
  if (area > 125) return 6.79
  return Math.min(h, 6.84)
}
const sides = [-1, 1]
const alum = 0xe8dfd0,
  iron = 0x332e2d,
  basalt = 0x78655d,
  slate = 0x584b43
const walls = [0xcc9e81, 0xe0c3a6, 0xe6d0aa, 0xe0bfa3, 0xc9a082, 0xe8c9ae, 0xcb9987]
const gates = [0x39554e, 0x685348, 0x885c47, 0x4f646c, 0x733c30, 0x504540]
const roofs = [0x8f7761, 0x946451, 0x955452, 0x7c7870, 0x7e797a, 0xa5866b, 0x845747]
export function ridgeHouse(id, p, h) {
  if (!p?.ridge) return null
  const district = p.ridge[0],
    seed = (id + Number.parseInt(p.number || '0', 10) || id) % 241
  const floors = p.floors || Math.max(1, Math.round(h / 3.35))
  const service = /garage|utility|industrial|warehouse|shed/.test(p.use)
  const small =
    !service &&
    floors <= 3 &&
    ['house', 'detached', 'semidetached_house', 'yes', 'terrace', 'residential'].includes(p.use)
  const villa = small && (district === 'h' || floors === 3)
  const style = small
    ? 'slope'
    : service
      ? 'workshop'
      : /university|school|hospital|office/.test(p.use)
        ? 'officeCourt'
        : /retail|commercial/.test(p.use)
          ? 'studio'
          : floors >= 7
            ? 'slabs'
            : district === 'a'
              ? ['offWhite', 'loggia', 'terraces', 'parkBay'][seed % 4]
              : 'veranda'
  return {
    id,
    style,
    district,
    floors,
    seed,
    villa,
    spacing: small ? (villa ? 3.92 : 3.21) + 0.073 * (seed % 6) : 3.81,
    material: p.material === 'brick' ? 23 : villa ? 1 : [22, 24, 22, 23, 1][seed % 5],
    wall: walls[seed % 7],
    paint: gates[seed % 6],
    roof: roofs[(seed + 3) % 7],
    edges: p.ridge.slice(1),
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
    residential: small,
  }
}
// A steep plot has a level roof and a deeper foundation on the downhill
// side. Read actual sill heights along each bay, including the garage.
export function ridgeFront(q, w, h, stores, tools) {
  const { block, strip, panel, bar, arch, sash, canopy, boxOfFlowers } = tools
  const { primary, bays, depth, paint, seed, villa, grade, doorBay } = q
  if (!depth || h < 2.18) return
  const bay = w / bays,
    reach = depth === 3,
    limit = w / 2 - 0.144
  const floors = Math.max(1, Math.min(q.floors, Math.floor(h / 2.61)))
  const floor = Math.min(3.47, h / floors),
    start = h - floor * floors
  const trim = villa ? 0xf4dbb4 : seed % 3 ? 0xe7cab2 : 0xb98d70
  strip(q.roof, h - 0.036, 0.146, reach ? 0.581 : 0.263)
  strip(slate, h - 0.173, 0.076, 0.22)
  const g0 = grade(-limit),
    g1 = grade(limit)
  panel(0xaa9280, 0, Math.min(g0, g1) - 0.69, start + 0.451, 0.016, w, 22)
  if (w < 2.34) return
  if (depth > 1) {
    for (const k of sides) {
      const g = k > 0 ? g1 : g0
      block(0x957a65, k * limit, (g + h) / 2, 0.141, 0.083, h - g, 0.083)
      if (villa)
        for (let i = 0; i < 4; i++)
          block(trim, k * (limit - 0.107), h - 0.396 - i * 0.34, 0.079, i % 2 ? 0.428 : 0.29, 0.319, 0.156)
    }
    if (primary && !villa) bar(0xac7f45, -limit, g0 + 2.65, limit, g1 + 2.65, 0.21, 0.054)
  }
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5 - bays / 2) * bay,
      g = grade(x),
      hash = i * 7 + seed
    if (stores(x, bay * 0.47)) continue
    const entry = primary && doorBay === i
    const cellar = start - g > 2.64
    if (cellar) {
      const height = Math.min(start - 0.206, g + 2.525)
      const span = Math.min(bay - 0.235, 3.253)
      panel(slate, x, g - 0.128, height + 0.08, 0.041, span)
      if (primary && bay >= 2.54) {
        panel(paint, x, g - 0.028, height, 0.059, span - 0.22)
        for (let j = 0; j < 10; j++)
          block(iron, x, g + ((height - g) * (j + 0.45)) / 10, 0.087, span - 0.196, 0.022, 0.031)
        block(iron, x, height + 0.083, 0.169, span, 0.17, 0.276)
      } else sash(x, height - 1.014, height, Math.min(1.33, span - 0.39), basalt, hash)
    }
    for (let f = 0; f < floors; f++) {
      const base = start + f * floor,
        top = base + floor
      const door = entry && !cellar && !f
      const sill = base + 0.674,
        head = top - 0.544
      const span = Math.min(villa ? 1.957 : 1.596, bay * 0.548)
      if (door) {
        const vehicle = !villa && bay > 2.76 && seed % 4 === 2
        const u = Math.min(bay - 0.393, vehicle ? 3.31 : 1.48),
          t = Math.min(top - 0.239, g + 2.626)
        panel(iron, x, g - 0.228, t + 0.03, 0.035, u + 0.192)
        panel(paint, x, g - 0.086, t, 0.069, u)
        for (let k of sides) {
          const a = x + u * 0.25 * k
          for (let j = -1; j <= 1; j++) block(iron, a + j * u * 0.15, (g + t) / 2, 0.108, 0.027, t - g, 0.034)
          if (!vehicle) panel(0xb6c6cb, a, t - 0.924, t - 0.113, 0.145, u * 0.396, 8)
          for (let y of [g + 0.227, g + 1.196]) block(basalt, a, y, 0.154, u * 0.386, 0.064, 0.06)
        }
        block(0xdea659, x - 0.137, g + 0.97, 0.177, 0.066, 0.309, 0.114)
        if (depth > 1) canopy(x, t + 0.126, u + 0.432, paint, reach ? 0.825 : 0.354)
      } else {
        const loggia = f > 0 && primary && reach && bay > 2.47 && (villa || hash % 4 === 2)
        const lo = loggia ? base + 0.221 : sill
        if (villa && primary && span > 1.28 && seed % 3 !== 1)
          arch(x, lo, head - 0.47, span * 0.5, 0.469, trim, 6 + (hash % 6), 0.122)
        else sash(x, lo, head, span, trim, hash, 6 + (hash % 6), hash % 3 ? alum : paint)
        if (loggia) {
          const reach = 0.949,
            wide = Math.min(bay - 0.094, 3.064)
          block(basalt, x, base + 0.06, 0.473, wide, 0.137, 1.054)
          block(trim, x, base + 0.177, 0.464, wide + 0.048, 0.112, 1.071)
          for (const s of sides) {
            block(iron, x + s * (wide * 0.5 - 0.063), base + 1.051, 0.557, 0.061, 0.067, 0.798)
            block(iron, x + s * (wide * 0.5 - 0.063), base + 0.608, reach, 0.068, 0.913, 0.068)
          }
          for (let j = -5; j <= 5; j++)
            block(iron, x + (j * wide) / 12, base + 0.639, reach, 0.032, 0.781, 0.036)
          block(paint, x, base + 1.05, reach, wide, 0.076, 0.086)
          if (hash % 4 === 2) boxOfFlowers(x, base + 0.292, span * 0.758)
        } else if (primary && reach && !f) {
          if (hash % 3 === 2) boxOfFlowers(x, sill + 0.012, span * 0.868)
          if (hash % 4 === 0)
            for (let j = -2; j <= 2; j++)
              block(iron, x + j * span * 0.183, (sill + head) / 2, 0.238, 0.038, head - sill, 0.04)
        }
      }
    }
  }
}
