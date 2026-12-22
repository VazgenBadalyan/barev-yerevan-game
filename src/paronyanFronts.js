import { rowFront } from './nalbandyanFronts.js'

const black = 0x302d2d,
  steel = 0x525253,
  light = 0xffe5c2,
  side = [-1, 1]
function president(q, w, h, { panel, block, strip, door }) {
  const podium = q.type === 'podium'
  const stone = 0xcaaf8d,
    bronze = 0x89705a,
    cap = 0xe0c197
  const base = podium ? h : Math.max(6.55, h - 36.28)
  strip(bronze, base - 0.24, 0.48, 0.521)
  panel(stone, 0, -0.41, base - 0.23, 0.026, w, 1)
  for (let j = 0; j < q.bays; j++) {
    const bay = w / q.bays,
      x = bay * (j + 0.5) - w * 0.5
    if (q.pattern[j] === 'd' && podium && q.k === 0) {
      // Below the sloping wall datum the lift doors meet the level pool deck.
      const y = q.grade(x)
      panel(0x403d3a, x, y, 3.011, 0.161, 3.343)
      for (let s of side) {
        panel(0x635e55, x + s * 0.688, y + 0.062, y + 3.081, 0.26, 1.33, 8, 0.78)
        block(0xc59356, x + s * 0.137, y + 1.244, 0.34, 0.047, 0.714, 0.088)
        block(bronze, x + s * 1.566, y + 1.663, 0.174, 0.141, 3.31, 0.368)
      }
      block(stone, x, y + 0.081, 0.44, 3.49, 0.16, 0.881)
    } else if (q.pattern[j] === 'd') door(x, 2.42, 2.88, black, 0.19, q.grade(x))
    else panel(0x798998, x, 0.51, 2.9, 0.081, bay * 0.858, 6 + (j % 5))
    block(bronze, x, 3.103, 0.167, bay, 0.207, 0.28)
    panel(0x91795f, x, 3.51, base - 0.81, 0.074, bay * 0.896, 1)
  }
  if (podium) {
    const lo = 3.668
    for (let i = 0; i < q.bays; i++) {
      const bay = w / q.bays,
        x = bay * (i + 0.5) - w / 2
      panel(0x60544b, x, lo, lo + 1.508, 0.115, bay * 0.719, 6 + (i % 4), 0.54)
      block(black, x, lo + 0.752, 0.138, 0.083, 1.49, 0.058)
      block(stone, x, lo - 0.059, 0.193, bay * 0.795, 0.166, 0.28)
    }
    return
  }
  // Reflective corner glazing, dark balcony stack and recessed crown.
  const top = h - 2.578,
    step = (top - base) / (q.floors - 2)
  panel(0x252a31, 0, base, h, 0.044, w)
  for (const s of side) {
    const x = s * w * 0.331
    for (let i = 0; i < 3; i++) {
      const dx = x + w * 0.111 * (i - 1)
      for (let j = 0; j < q.floors - 2; j++) {
        const lo = base + step * j
        panel(
          j % 4 === 1 ? 0x707c8f : 0x596575,
          dx,
          lo + 0.12,
          lo + step - 0.052,
          0.133,
          w * 0.111 - 0.067,
          6 + ((i + j * 3) % 6),
          0.668,
        )
        panel(0x394158, dx, lo + 0.056, lo + 0.799, 0.14, w * 0.111 - 0.049)
      }
      block(steel, dx - w * 0.055, base + (top - base) / 2, 0.142, 0.062, top - base, 0.132)
    }
    for (const v of [0.094, 0.166, 0.49])
      block(
        0x393333,
        s * w * v,
        (base + top) * 0.5,
        0.149,
        w * (v === 0.49 ? 0.016 : 0.029),
        top - base,
        0.419,
      )
  }
  for (let j = 0; j < q.floors - 2; j++) {
    const y = base + step * j
    panel(0x68554c, 0, y + 0.17, y + step - 0.36, 0.101, w * 0.15, 7 + (j % 5), 0.41)
    block(black, 0, y + 0.079, 0.418, w * 0.185, 0.163, 0.937)
    block(0x524745, 0, y + 0.539, 0.853, w * 0.182, 0.855, 0.084)
    block(0x8c8070, 0, y + 1.031, 0.87, w * 0.183, 0.071, 0.077)
  }
  strip(bronze, top, 0.23, 0.58)
  for (let i = -3; i <= 3; i++) {
    panel(0x756556, (i * w) / 7, top + 0.25, h - 0.389, 0.079, w * 0.134, 8, 0.68)
    block(stone, (i * w) / 7 - w / 14, h - 1.28, 0.15, 0.305, 2.34, 0.49)
  }
  strip(cap, h - 0.049, 0.41, 0.99)
  // Slim coping and rail visible when looking over the city.
  for (let j = 0; j <= 13; j++) block(steel, (j / 13 - 0.5) * w, h + 0.741, -0.172, 0.062, 1.021, 0.062)
  block(bronze, 0, h + 1.276, -0.172, w + 0.14, 0.077, 0.111)
  strip(bronze, h + 0.194, 0.129, 1.038)
}
function hayasa(q, w, h, { panel, block, strip, sash, arch, door, frieze }) {
  const bay = w / q.bays,
    tuff = 0xc57553,
    shadow = 0x7c4234
  const roof = h - 2.594,
    step = (roof - 4.43) / 4
  frieze(light)
  strip(shadow, roof - 0.119, 0.213, 0.564)
  strip(q.trim, roof + 0.06, 0.17, 0.623)
  strip(0x90442d, 4.39, 0.334, 0.411)
  strip(tuff, 4.697, 0.261, 0.496)
  for (let i = 0; i < q.bays; i++) {
    const x = bay * (i + 0.5) - w * 0.5
    if (q.primary && q.pattern[i] === 'd') {
      panel(tuff, 0, -0.19, h + 0.691, 0.031, bay * 1.747, 1)
      arch(0, 4.95, roof - 1.87, 1.95, 1.89, shadow, 10, 0.315)
      for (let k = -2; k <= 2; k++)
        block(black, k * 0.716, (roof + 3.05) / 2, 0.133, 0.073, roof - 6.765, 0.14)
      for (let k = 0; k < 5; k++) block(black, 0, 5.116 + k * 2.557, 0.142, 3.919, 0.098, 0.119)
      for (const s of side) {
        block(shadow, s * 2.446, h * 0.5, 0.17, 0.246, h, 0.516)
        block(tuff, s * 2.618, h * 0.5, 0.173, 0.363, h, 0.571)
        block(light, s * 2.536, h - 0.186, 0.287, 0.995, 0.379, 0.766)
        block(0xd38b67, s * 2.408, h - 1.09, 0.105, 0.817, 1.737, 0.572)
        block(0x9e5132, s * 2.849, 2.32, 0.152, 0.565, 4.574, 0.457)
      }
      block(shadow, 0, h + 0.512, 0.312, 6.518, 0.299, 0.938)
      block(0xc36e45, 0, h + 0.729, 0.218, 6.828, 0.203, 1.113)
      door(0, 2.96, 3.68, black, 0.226, 0.844)
      continue
    }
    if (q.primary) arch(x, 0.818, 2.742, 0.717, 0.697, shadow, 10)
    else sash(x, 0.79, 3.271, 1.386, shadow, i)
    for (let j = 0; j < 4; j++) {
      const y = 4.433 + j * step
      sash(x, y + 0.531, y + step - 0.39, Math.min(bay * 0.52, 1.412), tuff, j + i, 7 + ((j + i) % 4), black)
      block(shadow, x, y + step - 0.238, 0.13, 1.842, 0.174, 0.303)
      block(0xd08464, x, y + 0.348, 0.099, 1.807, 0.163, 0.464)
    }
    panel(0x87604b, x, roof + 0.24, h - 0.411, 0.027, bay * 0.81, 8)
  }
}
function nairi(q, w, h, { panel, block, strip, door }) {
  const sill = 0xe7d4b2,
    frame = 0xede6d8,
    corbel = 0xc4aa8f,
    mid = q.k === 20
  const top = h - 0.712,
    step = 3.32,
    base = top - step * 5
  panel(0xbdad94, 0, -0.49, base, 0.032, w, 22)
  strip(sill, top + 0.135, 0.27, 0.35)
  strip(corbel, h - 0.073, 0.17, 0.423)
  if (mid) {
    panel(0x464c56, 0, 0.04, top, 0.056, w)
    for (let i = -3; i <= 3; i++) {
      const x = (i * w) / 7
      panel(0x79848b, x, base, top, 0.128, w / 7 - 0.067, 7, 0.62)
      block(steel, x + w / 14, (base + top) / 2, 0.188, 0.062, top - base, 0.069)
    }
    for (let j = 0; j <= 5; j++) block(black, 0, base + j * step, 0.188, w, 0.076, 0.092)
    for (let j = 0; j < 2; j++)
      for (let i = -3; i <= 3; i++) {
        const y = 3.61 + (j * (base - 3.61)) / 2
        panel(
          0x939da4,
          (i * w) / 7,
          y + 0.12,
          y + (base - 3.61) / 2 - 0.06,
          0.221,
          w / 7 - 0.072,
          7 + ((i + 3) % 4),
          0.682,
        )
      }
    door(0, 3.28, 3.09, steel, 0.223, q.grade(0))
    block(sill, 0, 3.372, 1.74, 14.39, 0.317, 3.651)
    return
  }
  const bay = w / q.bays
  strip(corbel, base, 0.295, 0.416)
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5) * bay - w / 2,
      a = Math.min(bay * 0.56, 1.943)
    if (q.primary && i === 3) door(x, 2.365, 2.78, steel, 0.15, q.grade(x))
    else panel(0x545351, x, 0.351, Math.min(3.141, base - 0.232), 0.108, a, 6)
    for (let y = base - step; y > 2.72; y -= step) {
      panel(0x846f5e, x, y + 0.231, y + 2.682, 0.103, a, 7 + (i % 5))
      block(corbel, x, y + 0.139, 0.11, a + 0.231, 0.189, 0.312)
      block(frame, x, y + 1.402, 0.136, 0.082, 2.521, 0.097)
    }
    for (let j = 0; j < 5; j++) {
      const y = base + step * j
      panel(0x535c68, x, y + 0.699, y + 2.648, 0.055, a, 6 + ((j + i) % 6), 0.79)
      block(frame, x, y + 1.685, 0.081, 0.073, 1.986, 0.127)
      block(frame, x, y + 2.18, 0.082, a, 0.085, 0.128)
      block(corbel, x, y + 0.633, 0.104, a + 0.199, 0.161, 0.246)
    }
  }
}
function tall(q, w, h, stores, { block, strip, panel, door }) {
  const bay = w / q.bays,
    leo = q.type === 'leo',
    slots = q.type === 'slots',
    river = q.type === 'river'
  const ground = leo ? 6.751 : 3.96,
    step = (h - ground - 0.473) / (q.floors - (leo ? 2 : 1))
  const trim = slots ? 0xf3dbc5 : leo ? 0xf5dbc2 : q.trim
  strip(0x625047, h - 0.098, 0.213, 0.59)
  strip(trim, h - 0.371, 0.312, 0.61)
  strip(0x6f5b50, ground - 0.111, 0.282, 0.64)
  strip(trim, ground + 0.135, 0.266, 0.598)
  const columns = leo || slots
  for (let i = 0; i < q.bays; i++) {
    const x = bay * (i + 0.5) - w * 0.5,
      kind = q.pattern[i],
      seed = (q.id % 107) + i
    const inset = kind === 'b' || kind === 'e',
      glass = kind === 'e'
    if (!stores(x, bay * 0.419)) {
      if (kind === 'd') door(x, Math.min(2.459, bay * 0.8), 3.04, black, 0.172, q.grade(x))
      else
        panel(
          0x967e68,
          x,
          q.grade(x) + 0.247,
          ground - 0.487,
          0.081,
          bay * 0.78,
          leo ? 10 : 12 + (seed % 4),
          0.828,
        )
      block(leo ? steel : 0x986c58, x - bay * 0.481, ground / 2, 0.117, bay * 0.161, ground, 0.412)
    }
    if (leo) block(0x564638, x, ground - 1.109, 0.242, bay, 1.48, 0.409)
    if (columns && inset) {
      panel(0x806d5b, x, ground + 0.193, h - 0.382, 0.041, bay * 0.98, 1, 0.46)
      for (const s of side) block(trim, x + s * bay * 0.47, (h + ground) / 2, 0.165, 0.176, h - ground, 0.42)
    }
    for (let j = 0; j < q.floors - (leo ? 2 : 1); j++) {
      const y = ground + step * j,
        shade = (seed + j) % 6,
        top = y + step - 0.512
      const loggia = inset && (river || j < q.floors - 2)
      const closed = loggia && (glass || (!slots && !leo && (seed + 2 * j) % 7 === 0))
      const depth = q.clearance === 2 ? 0.968 : 0.289
      const size = bay * (closed ? 0.934 : loggia ? 0.759 : slots ? 0.501 : 0.611)
      const z = closed ? depth : 0.077
      panel(0x8c9398, x, y + (loggia ? 0.315 : 0.739), top, z, size, 6 + shade, 0.76)
      block(black, x, y + step * 0.55, z + 0.012, 0.046, step * 0.611, 0.067)
      if (loggia) {
        block(leo ? 0x975538 : trim, x, y + 0.071, depth * 0.4, bay * 0.99, 0.157, depth * 1.285)
        if (closed) {
          block(shade % 2 ? 0xcac0ad : 0x957868, x, y + 0.458, z, bay * 0.932, 0.778, 0.091)
          for (let s of side)
            block(steel, x + s * size * 0.27, y + step * 0.606, z + 0.02, 0.06, step * 0.66, 0.068)
        } else {
          panel(
            slots ? 0x6b5549 : leo ? 0xb56b54 : 0x887468,
            x,
            y + 0.153,
            y + 0.916,
            depth,
            bay * 0.935,
            leo ? 1 : 21,
          )
          block(black, x, y + 1.054, depth, bay * 0.962, 0.06, 0.084)
          for (const s of side) block(steel, x + s * bay * 0.444, y + 0.593, depth, 0.043, 1, 0.056)
        }
      } else {
        block(trim, x, y + 0.638, 0.081, size + 0.137, 0.135, 0.23)
        if (q.primary && bay > 3.2 && shade === 3)
          block(0xe4dac5, x + size * 0.665, y + 0.518, 0.226, 0.698, 0.432, 0.443)
      }
    }
  }
}

function small(q, w, h, stores, { block, panel, strip, arch, door, sash, balcony }) {
  const bay = w / q.bays,
    step = h / q.floors,
    paint = [0x455851, 0x543e30, 0x435262, 0x783627][q.id % 4]
  const school = q.type === 'school',
    inn = q.type === 'inn'
  strip(q.trim, h - 0.267, 0.246, 0.472)
  strip(black, h - 0.064, 0.131, 0.54)
  for (let i = 0; i < q.bays; i++) {
    const k = q.pattern[i],
      x = bay * (i + 0.5) - w * 0.5,
      seed = (q.id % 123) + i
    const size = Math.min(1.795, bay * 0.55),
      grade = q.grade(x)
    if (!stores(x, bay * 0.41)) {
      if (k === 'g') {
        const doorWidth = Math.min(bay - 0.183, 3.515),
          a = Math.min(2.58, step - 0.375)
        block(paint, x, (a + grade) * 0.5, 0.093, doorWidth, a - grade, 0.203)
        for (let j = -6; j <= 6; j++)
          block(black, x + (doorWidth * j) / 14, (a + grade) * 0.5, 0.196, 0.024, a - grade, 0.061)
        for (let v of [grade + 0.228, a - 0.269]) block(black, x, v, 0.22, doorWidth, 0.073, 0.067)
        block(q.trim, x, a + 0.19, 0.141, doorWidth + 0.315, 0.27, 0.437)
      } else if (k === 'd') {
        door(
          x,
          Math.min(bay * 0.772, school ? 2.245 : 1.647),
          Math.min(step - 0.31, 2.74),
          paint,
          0.164,
          grade,
        )
        if (q.clearance === 2) {
          block(
            school ? q.trim : paint,
            x,
            Math.min(step - 0.129, 2.938),
            0.659,
            school ? bay : Math.min(2.32, bay),
            0.117,
            1.441,
          )
          if (!school) block(0xa49989, x, grade + 0.081, 0.322, Math.min(bay, 1.93), 0.191, 0.741)
        }
      } else if (inn && bay > 2.51) {
        arch(
          x,
          0.33,
          step * 0.591,
          Math.min(1.583, bay * 0.369),
          step * 0.274,
          0xe0ae7e,
          12 + (seed % 4),
          0.218,
        )
      } else if (q.type === 'shop') {
        panel(0xd0b69f, x, grade + 0.223, 2.78, 0.061, bay * 0.863, 12 + (seed % 4))
        block(paint, x - bay * 0.435, 1.472, 0.133, 0.109, 2.911, 0.194)
        block(black, x, 2.741, 0.103, bay * 0.896, 0.127, 0.227)
      } else sash(x, 0.777, Math.min(step - 0.394, 2.752), size, q.trim, seed)
    }
    for (let j = 1; j < q.floors; j++) {
      const y = j * step,
        open = k === 'b' && q.clearance === 2 && bay > 2.21
      if (k === 'e' && q.clearance === 2) {
        block(paint, x, y + step * 0.48, 0.345, bay * 0.934, step * 0.944, 0.739)
        for (let t = -1; t <= 1; t++)
          panel(
            0xadac9e,
            x + t * bay * 0.296,
            y + 0.783,
            y + step - 0.345,
            0.723,
            bay * 0.269,
            7 + ((seed + j) % 4),
          )
      } else {
        sash(x, y + (open ? 0.168 : 0.632), y + step - 0.591, school ? bay * 0.722 : size, q.trim, seed + j)
        if (open) balcony(x, y + 0.067, bay * 0.872, paint, 0.944)
      }
    }
  }
}
export function paronyanFront(q, w, h, stores, t) {
  if (q.type === 'president' || q.type === 'podium') return president(q, w, h, t)
  if (q.type === 'hayasa') return hayasa(q, w, h, t)
  if (q.type === 'nairi') return nairi(q, w, h, t)
  if (['river', 'leo', 'slab', 'slots'].includes(q.type)) return tall(q, w, h, stores, t)
  if (q.type === 'row') {
    const pattern = q.clearance === 2 ? q.pattern : q.pattern.replace(/[be]/g, 'w')
    return rowFront({ ...q, pattern, residential: true }, w, h, stores, t)
  }
  return small(q, w, h, stores, t)
}
