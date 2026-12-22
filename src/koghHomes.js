// Per-footprint elevations. The main face reads from left to right as
// viewed from the pavement. The floor count and mapped door take priority.
const entries = [
  // OSM id, wall, surrounds, front bays, fallback door bay
  // p = paired sunroom, l = loggia, s = stair glazing, w = sash,
  // i = ironwork, b = shop or workshop, t = tall, recessed window stack
  [82550821, 0xc8ae97, 0xe0d0bc, 'ppwwslwwslwwpp', 4], // 1A
  [32851908, 0xd1b698, 0xf5dfc2, 'wsppwlwppwlswwppw', 1], // 1
  [33293145, 0xc5a592, 0xf4dac1, 'wpslwwlpp', 2],
  [33293147, 0xd7b89b, 0xfce2c5, 'ppslwwlpp', 2],
  [33293148, 0xcfb6a0, 0xeed7be, 'pplwwlspp', 6],
  [798888723, 0xe2ccae, 0x97816e, 'ttlpplst', 6], // 16
  [218697572, 0xb98669, 0xe0ac83, 'wiisw', 2], // 29, mapped under Koghbaci
  [1009118061, 0xc78b6d, 0xedcba1, 'ww', 0], // 29/6
  [659049832, 0xb88672, 0xe8bc93, 'wwiiww', 2],
  [533016571, 0xd6bb9d, 0xf1dfc9, 'ltwwtstwwtl', 5],
  [464941052, 0xae8067, 0xcdb498, 'tt', 1],
  [464941051, 0xd19776, 0xf0c49f, 'wiiw', 1],
  [464941050, 0xbd876b, 0xe3ba8c, 'iiww', 2],
  [671617440, 0xac7763, 0xd7ac86, 'bbbw', 3],
  [33292763, 0xdfb799, 0xefa978, 'slpp', 0], // 30, Aintab and Kuzh on the return
  [82550763, 0xcf9371, 0xf1c599, 'wwiiwsiwiwwi', 5],
  [1214344705, 0xe4b08b, 0xd59270, 'iwilsiww', 4],
  [956615620, 0xb8947e, 0xe6bea1, 'iw', 1],
  [33292766, 0xcfad95, 0xf5d6ba, 'ppslwwlpplslwwlspp', 2],
  [33292769, 0x987567, 0xd9bd99, 'btwtwtwb', 3],
  [168367652, 0xcb9477, 0xf6cfa1, 'wiwiw', 2],
  [167997247, 0xe6b090, 0xc88761, 'bttwsttwttb', 4],
]
export const koghHomes = new Map(
  entries.map(([id, wall, trim, rhythm, door]) => [id, { id, wall, trim, rhythm, door }]),
)
export function koghHouse(id, p, h, row = koghHomes.get(id)) {
  if (!row) return null
  return {
    ...row,
    style: 'koghbatsi',
    prospect: true,
    residential: p.use === 'apartments' || p.use === 'house',
    floors: p.floors || Math.max(1, Math.round(h / 3.36)),
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
export function koghFace(q, primary, w) {
  if (!q || w < (primary && q.market ? 1.7 : 2.19) || (!primary && w < 5.67)) return null
  const bays = primary
    ? Math.min(q.rhythm.length, Math.max(1, Math.floor(w / 2.39)))
    : Math.max(1, Math.round(w / 3.62))
  const pattern = primary
    ? q.rhythm
    : q.returnBays
      ? q.returnBays
      : q.floors > 6
        ? 'wwppwlws'
        : q.rhythm.includes('t')
          ? 'wttw'
          : 'wwiw'
  return { ...q, primary, bays, pattern }
}
export function koghFront(q, w, h, stores, tools) {
  const { block, panel, strip, sash, door, canopy, balcony, boxOfFlowers, arch, frieze } = tools
  const { id, trim, wall, primary, pattern, bays } = q
  const step = w / bays,
    n = Math.min(q.floors, Math.max(1, Math.floor(h / 2.75)))
  const base = n === 1 ? h - 0.26 : h / n + 0.22,
    dy = (h - base - 0.351) / Math.max(n - 1, 1)
  const dark = 0x4c413c,
    light = 0xf5e6cd,
    iron = 0x444240,
    ash = 0x796b60
  const entry = primary ? Math.min(bays - 1, q.pin == null ? q.door : Math.floor(q.pin * bays)) : -1
  panel(ash, 0, Math.min(q.grade(-w / 2), q.grade(w / 2)) - 0.71, 0.62, 0.028, w, 1)
  strip(dark, h - 0.413, 0.151, 0.418)
  strip(trim, h - 0.217, 0.243, 0.511)
  strip(trim, base - 0.109, 0.177, 0.319)
  // The diagonal blocks at the end of Saryan expose two elevations
  // at once. Carry the corner uprights and parapet around their returns.
  const stoneFront = q.stoneBase && primary && n >= 4 && n < 7
  if (stoneFront) {
    panel(0x7b746e, 0, Math.min(q.grade(-w / 2), q.grade(w / 2)) - 0.32, base - 0.16, 0.024, w, 22)
    strip(0x978170, base - 0.29, 0.115, 0.284)
    frieze(trim)
    strip(trim, base + (n - 3) * dy - 0.061, 0.168, 0.283)
  }
  if (q.returnBays && n >= 9) {
    for (let s of [-1, 1]) block(trim, s * (w / 2 - 0.159), h * 0.5, 0.123, 0.297, h, 0.321)
    strip(ash, base + 0.266, 0.162, 0.742)
    strip(light, h - 0.063, 0.184, 0.633)
  }
  if (q.market && n > 1 && w > 8) {
    const pipe = id % 2 ? 0x735f51 : 0x80837e
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.19)
      block(pipe, x, h * 0.49, 0.196, 0.108, h * 0.968, 0.136)
      for (let r = 1; r < n; r++) block(ash, x, base + (r - 1) * dy, 0.19, 0.178, 0.092, 0.176)
    }
    if (!primary) strip(0xb98d4d, base - 0.37, 0.069, 0.203)
  }
  if (n >= 9) strip(trim, h - dy - 0.353, 0.221, 0.476)
  for (let j = 0; j < bays; j++) {
    const role = pattern[j % pattern.length],
      x = step * (j + 0.5 - bays / 2),
      foot = q.grade(x)
    const span = Math.min(step * 0.556, 2.24),
      top = base - 0.48
    const isDoor = j === entry || (primary && w > 49 && role === 's')
    if (!stores(x, step * 0.48)) {
      if (isDoor) {
        door(
          x,
          Math.min(1.771, step * 0.584),
          Math.min(top - 0.111, 2.662),
          n > 5 ? 0x344842 : 0x714733,
          0.16,
          foot,
        )
        canopy(x, Math.min(2.862, top + 0.112), Math.min(2.76, step - 0.186), n > 5 ? ash : 0x684333, 1.001)
      } else if (stoneFront && role === 'a') {
        arch(x, foot + 0.14, top - 0.72, Math.min(step * 0.366, 1.29), 0.81, ash, 13)
      } else if (role === 'b' || (role === 't' && !q.residential)) {
        panel(dark, x, foot + 0.159, top + 0.092, 0.071, step * 0.92)
        panel(0xe1d4bc, x, foot + 0.267, top, 0.089, step * 0.851, 12 + ((id + j) % 3))
        block(iron, x, (top + foot) / 2, 0.133, 0.089, top - foot, 0.086)
        canopy(x, top + 0.173, step * 0.949, id % 2 ? 0x244539 : 0x7b4035, 0.831)
      } else sash(x, foot + 0.819, top, span, trim, (id % 211) + j)
    }
    if (role === 't' && n > 1) panel(0x69564a, x, base, h - 0.452, 0.024, step * 0.861, 1)
    if (role === 's' && n > 1) panel(ash, x, base, h - 0.381, 0.023, step * 0.658, 1)
    for (let r = 1; r < n; r++) {
      const y = base + dy * (r - 1),
        head = y + dy - 0.46,
        seed = (id % 89) + 13 * r + 7 * j
      const addition = role === 'l' && q.residential && seed % 7 < 3
      if (role === 'p' || addition) {
        const glass = addition || seed % 9 !== 0
        if (glass) {
          const l = step * 0.984,
            d = addition ? 1.39 : 1.02 + 0.142 * ((id + j + r) % 3)
          const paint = seed % 7 === 0 ? 0xc6c7c3 : seed % 6 === 0 ? 0x965d49 : trim
          block(paint, x, y + dy / 2, d / 2, l, dy - 0.032, d)
          panel(0xacc2cf, x, y + 0.832, head, d + 0.022, l - 0.254, 6 + (seed % 6))
          for (let k = -1; k < 2; k++)
            block(
              0xefe5d2,
              x + k * l * 0.221,
              (head + y + 0.832) / 2,
              d + 0.042,
              0.061,
              head - y - 0.798,
              0.083,
            )
          block(ash, x, y + 0.791, d + 0.054, l, 0.11, 0.103)
          // Each household infills a different strip of the projecting bay.
          const frame = seed % 3 ? light : 0x6a4a38
          block(frame, x, head - 0.36, d + 0.074, l - 0.16, 0.051, 0.058)
          if (seed % 4 === 0) {
            block(ash, x + l * 0.21, y + 0.48, d + 0.196, 0.76, 0.51, 0.383)
            for (let v = -2; v < 3; v++)
              block(iron, x + l * 0.21, y + 0.473 + v * 0.062, d + 0.397, 0.527, 0.026, 0.022)
          }
          if (r === n - 1) block(ash, x, head + 0.122, d * 0.49, l + 0.18, 0.114, d + 0.31)
          if (seed % 7 === 1) boxOfFlowers(x, y + 0.883, d + 0.232)
          continue
        }
      }
      if (q.market && role === 'w' && seed % 5 === 0 && seed % 8 !== 2) {
        const u = x - step * 0.337
        block(light, u, y + 0.461, 0.237, 0.768, 0.482, 0.397)
        for (let j = -2; j <= 2; j++) block(ash, u, y + 0.46 + j * 0.058, 0.44, 0.562, 0.022, 0.033)
        block(ash, u + 0.281, y + 0.246, 0.192, 0.067, 0.411, 0.307)
      }
      if (role === 's') {
        panel(0x9eabba, x, y + 0.18, y + dy - 0.096, 0.086, span, 8 + (seed % 4))
        block(light, x, y + dy / 2, 0.113, 0.063, dy, 0.103)
        block(light, x, y + dy * 0.657, 0.118, span, 0.061, 0.074)
      } else if (role === 't') {
        panel(0xa7bece, x, y + 0.228, head + 0.183, 0.105, step * 0.721, 6 + (seed % 6))
        block(iron, x, y + dy / 2, 0.174, 0.088, dy, 0.074)
        block(iron, x, y + 0.916, 0.173, step * 0.721, 0.078, 0.079)
      } else if (role === 'l' || role === 'p') {
        panel(dark, x, y + 0.109, head, 0.039, step * 0.932)
        panel(0x9eafc1, x, y + 0.232, head - 0.076, 0.08, step * 0.76, 6 + (seed % 6))
        block(trim, x, y + 0.097, 0.473, step * 0.95, 0.191, 1.122)
        block(seed % 4 === 1 ? ash : wall, x, y + 0.574, 0.977, step * 0.951, 0.805, 0.132)
        block(iron, x, y + 1.032, 0.984, step * 0.967, 0.074, 0.121)
        for (let s of [-1, 1]) block(wall, x + s * step * 0.45, y + dy / 2, 0.491, 0.136, dy, 1.094)
      } else {
        const rail = role === 'i' || role === 'g'
        if (role === 'a' && r === n - 1) {
          arch(x, y + 0.553, head - 0.682, Math.min(step * 0.312, 0.934), 0.682, trim, 7 + (seed % 4))
          block(trim, x, y + 0.536, 0.171, span + 0.44, 0.128, 0.304)
          continue
        }
        sash(x, y + (rail ? 0.237 : 0.791), head, span, trim, seed)
        if (rail) {
          if (role === 'g') balcony(x, y + 0.096, step * 0.864, trim, 1.136, true)
          else balcony(x, y + 0.096, step * 0.864, ash, 0.967)
          if (seed % 3 === 1) boxOfFlowers(x, y + 1.08, 1.139)
        } else if (seed % 8 === 2) {
          block(light, x + span * 0.32, y + 0.406, 0.261, 0.714, 0.437, 0.446)
          block(ash, x + span * 0.32, y + 0.404, 0.492, 0.518, 0.272, 0.033)
        }
      }
    }
  }
}
