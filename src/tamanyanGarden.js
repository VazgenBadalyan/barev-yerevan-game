// The two towers mark the entrance to the sculpture garden. Their short
// street elevations, long residential faces and projecting end bays have
// different rhythms. Distances are along the original footprint edges.
const sides = [-1, 1],
  brass = 0xb88c63,
  chalk = 0xe4cdb0,
  walnut = 0x64402d,
  iron = 0x3d3632,
  stone = 0xc38f63,
  sill = 0xd6ac85,
  deep = 0x805539
function windowFrame(t, x, y, width, h, z, seed, wood = chalk, split = false) {
  const { panel, block } = t,
    top = y + h
  panel(0x4d3e32, x, y - 0.074, top + 0.084, z, width + 0.167)
  panel([0xa0abad, 0x848c92, 0xa9b3b7][seed % 3], x, y, top, z + 0.016, width, 6 + (seed % 6), 0.82)
  const mid = (top + y) / 2
  for (const s of sides) {
    block(wood, x + s * (width / 2 - 0.023), mid, z + 0.063, 0.063, h + 0.03, 0.063)
    block(wood, x, mid + s * (h / 2 - 0.024), z + 0.061, width, 0.065, 0.084)
  }
  if (split) {
    for (const s of sides) block(wood, x + s * width * 0.173, mid, z + 0.062, 0.057, h, 0.055)
  } else block(wood, x, mid, z + 0.069, 0.05, h, 0.073)
  if (h > 1.42) block(wood, x, top - 0.438, z + 0.069, width, 0.049, 0.071)
  block(sill, x, y - 0.102, z + 0.104, width + 0.318, 0.106, 0.261)
}
function coping(t, x, length, h, z, clay = stone) {
  const { block } = t
  block(deep, x, h - 0.472, z + 0.088, length + 0.13, 0.173, 0.336)
  block(clay, x, h - 0.267, z + 0.171, length + 0.245, 0.228, 0.524)
  block(sill, x, h - 0.099, z + 0.28, length + 0.401, 0.137, 0.708)
  block(0x665b50, x, h + 0.028, z + 0.262, length + 0.502, 0.102, 0.803)
  const n = Math.max(2, Math.round(length / 0.694))
  for (let i = 0; i < n; i++)
    block(clay, x + length * ((i + 0.5) / n - 0.5), h - 0.465, z + 0.288, 0.226, 0.361, 0.36)
}
function condenser(t, x, y, z, tint = 0xd4cbb8) {
  const { block, panel } = t
  block(tint, x, y, z + 0.22, 0.807, 0.548, 0.374)
  panel(0x877c69, x - 0.093, y - 0.193, y + 0.193, z + 0.414, 0.401)
  for (let i = -2; i <= 2; i++) block(0xc9bfb0, x - 0.099, y + i * 0.073, z + 0.429, 0.386, 0.023, 0.038)
  block(0x687985, x + 0.258, y + 0.086, z + 0.432, 0.112, 0.048, 0.033)
}
function gallery(t, x, y, w, z, scheme = 0, balustrade = iron) {
  const { block, panel, bar } = t
  const d = scheme === 1 ? 1.24 : 1.018
  block(deep, x, y - 0.106, z + d / 2, w + 0.03, 0.157, d + 0.13)
  block(scheme === 1 ? 0xcd9552 : sill, x, y - 0.034, z + d / 2, w + 0.09, 0.175, d + 0.094)
  for (const side of sides) {
    const u = x + side * (w / 2 - 0.073)
    block(balustrade, u, y + 0.468, z + 0.981 * d, 0.048, 0.965, 0.055)
    block(balustrade, u, y + 0.936, z + 0.5 * d, 0.063, 0.068, d)
    if (scheme !== 1) block(0x936647, x + side * w * 0.35, y - 0.24, z + 0.242, 0.173, 0.198, 0.46)
    for (let k = 1; k < 4; k++) block(balustrade, u, y + 0.472, z + 0.25 * d * k, 0.024, 0.864, 0.03)
  }
  for (const v of [0.153, 0.821, 0.941])
    block(balustrade, x, y + v, z + d, w, v === 0.941 ? 0.057 : 0.033, 0.055)
  const bars = Math.ceil(w / 0.173)
  for (let i = 1; i < bars; i++)
    block(balustrade, x + (i / bars - 0.5) * w, y + 0.478, z + d, 0.026, 0.689, 0.037)
  if (scheme === 2) {
    panel(0x88543a, x, y + 0.15, y + 0.846, z + d + 0.034, w - 0.099)
    block(brass, x, y + 0.851, z + d + 0.038, w, 0.051, 0.092)
  } else if (scheme === 3) {
    block(0x844b38, x + w * 0.152, y + 0.788, z + d + 0.147, 0.897, 0.206, 0.259)
    for (let k = 0; k < 4; k++)
      block(
        k === 1 ? 0xaf3d3a : 0x526836,
        x + w * 0.152 + (k - 1.5) * 0.236,
        y + 0.948,
        z + d + 0.13,
        0.213,
        0.182,
        0.22,
        0.234 * Math.sin(k),
      )
  } else if (scheme === 1) {
    for (const s of sides)
      bar(brass, x + s * w * 0.17, y + 0.193, x + s * w * 0.31, y + 0.816, z + d + 0.026, 0.037)
  }
}
function awnings(t, x, w, color) {
  const { panel, block, quad } = t
  const n = Math.max(2, Math.round(w / 3.85)),
    span = w / n
  for (let i = 0; i < n; i++) {
    const u = x + span * (i + 0.5 - n * 0.5)
    panel(0x44302a, u, -0.09, 3.87, 0.058, span)
    panel(0xe5cfae, u, 0.13, 3.16, 0.079, span - 0.19, 12 + (i % 3), 0.78)
    for (const s of sides) block(iron, u + s * span * 0.495, 1.63, 0.154, 0.093, 3.37, 0.211)
    const a = u - span * 0.49,
      b = u + span * 0.49
    quad(
      [
        [a, 3.49, 0.13],
        [a, 2.755, 2.48],
        [b, 2.755, 2.48],
        [b, 3.49, 0.13],
      ],
      21,
      color,
    )
    panel(color, u, 2.481, 2.757, 2.477, span * 0.98)
    block(0x7c553d, u, 2.488, 2.49, span, 0.056, 0.061)
    for (const s of sides) block(iron, u + s * span * 0.483, 3.091, 1.318, 0.041, 0.763, 0.046)
  }
}
function tower(q, w, h, t) {
  const { block, panel } = t
  const east = q.id === 217850616
  const front = q.edge === 0
  const side = front && !east ? Math.min(w - 14, 6.93) : 0
  const width = w - side,
    axis = side * 0.5
  const tint = east ? 0xe8c18c : 0xe1b179
  const base = 3.886
  // The west building has eight residential window rows above the shops
  // in the Moskovyan view. Retain the recorded map height and roofline.
  const floors = 8,
    step = (h - 4.36) / floors
  panel(tint, axis, -0.46, h, 0.032, width, 1, 0.948)
  coping(t, axis, width, h, 0, 0xc39769)
  for (const s of sides) {
    block(0x78604b, axis + s * (width * 0.5 - 0.18), h * 0.498, 0.181, 0.112, h - 0.362, 0.128)
    block(0xa98668, axis + s * (width * 0.5 - 0.217), h * 0.498, 0.166, 0.058, h - 0.36, 0.118)
  }
  if (front) {
    awnings(t, axis, width - 0.22, east ? 0xe7d9bd : 0xead7a0)
    if (side) {
      const x = -w / 2 + side * 0.5
      // Shaded arched return between the tower and the neighbouring wing.
      panel(0xd3a276, x, -0.71, h, 0.036, side, 0)
      awnings(t, x, side, 0x804840)
      const wallTop = h - 3.074
      const pitch = (wallTop - 3.9) / 6
      for (let k = 0; k < 6; k++) {
        const y = 3.9 + k * pitch
        for (const s of sides) {
          const u = x + s * side * 0.207
          if (k >= 3) t.arch(u, y + 0.163, y + pitch * 0.618, side * 0.169, pitch * 0.277, 0xb57a4e, 8, 0.143)
          else windowFrame(t, u, y + 0.165, side * 0.3, pitch * 0.677, 0.082, k + 5, walnut)
        }
        block(0x85624f, x, y + 0.66, 0.386, side - 0.21, 0.057, 0.097)
        block(stone, x, y + 0.02, 0.188, side, 0.176, 0.339)
      }
      coping(t, x, side, wallTop, 0.042)
    }
  }
  for (let j = 0; j < floors; j++) {
    const y = base + j * step
    const tall = step - 0.683,
      low = step - 0.444
    const seed = (east ? 5 : 15) + j * 3
    const wood = seed % 5 > 2 ? 0xcbb190 : 0x74503a
    if (front) {
      const cx = axis + width * (east ? 0.012 : 0.002)
      for (const s of sides) {
        const u = axis + s * width * 0.257
        windowFrame(t, u, y + 0.64, 1.21, tall - 0.51, 0.074, seed + (s + 1), j === 3 ? chalk : wood)
        if ((j === 2 || (j === 4 && east)) && s === 1) condenser(t, u - 1.19, y + 0.831, 0.117)
      }
      windowFrame(t, cx, y + (j ? 0.128 : 0.642), 1.818, j ? low : tall - 0.51, 0.104, seed, wood, true)
      if (j) gallery(t, cx, y + 0.124, 3.216, 0, 1)
    } else {
      for (const s of sides) {
        const u = axis + s * width * 0.279
        const balcony = j > 0
        windowFrame(
          t,
          u,
          y + (balcony ? 0.126 : 0.66),
          1.768,
          balcony ? low : tall - 0.56,
          0.092,
          seed + s,
          wood,
          true,
        )
        if (balcony) gallery(t, u, y + 0.13, 2.965, 0, j === 4 && s === -1 ? 2 : 0)
        windowFrame(
          t,
          axis + s * 0.803,
          y + 0.697,
          0.926,
          tall - 0.542,
          0.081,
          seed + 3 + s,
          j % 3 === 0 ? chalk : wood,
        )
        if ((seed + s) % 4 === 0) condenser(t, axis + s * 2.16, y + 0.878, 0.13)
      }
    }
  }
}

// Grey stone below the two tall returns beside the foot of the stairs.
// Loose courses in the plinth and a single order across the top two floors.
function endWing(q, w, h, t) {
  const { panel, block } = t
  const west = q.id === 512846992
  const cap = west ? h - 1.71 : h - 0.041,
    base = west ? 4.69 : 4.29
  const pitch = (cap - base - 0.742) / 3,
    stone = west ? 0xd3a473 : 0xd8ac7d
  panel(0x857e78, 0, -1.28, base, 0.056, w, 27)
  panel(0x716960, 0, -0.7, 0.458, 0.091, w, 21)
  panel(0xd7ad7d, 0, base, h, 0.069, w, 1)
  if (west) {
    panel(0xaa835f, 0, cap, h, 0.118, w, 1)
    block(0x775a48, 0, h, 0.12, w + 0.128, 0.139, 0.372)
  }
  coping(t, 0, w, cap, 0.12, stone)
  const row = 4,
    bay = (w - 1.48) / row
  for (let i = 0; i < row; i++) {
    const x = (i - 1.5) * bay
    windowFrame(t, x, 1.263, 1.482, 1.813, 0.075, i + 4, 0x5b5856)
    windowFrame(t, x, base + 0.712, 1.58, pitch - 1.28, 0.102, 7 + i, 0x74604c)
    const start = base + pitch
    panel(0x916747, x, start + 0.125, cap - 0.71, 0.122, bay - 0.378)
    const lo = start + 0.579
    for (const j of [0, 1]) {
      const y = lo + j * pitch
      windowFrame(
        t,
        x,
        y,
        bay * 0.696,
        pitch - 1.03,
        0.178,
        4 + 2 * j + i,
        i === 1 ? 0xbda685 : 0xe4d8c3,
        true,
      )
    }
    for (const s of sides) {
      const y = start + pitch - 0.251
      block(0xa6805d, x + bay * 0.173 * s, y, 0.188, bay * 0.308, 0.502, 0.117)
      block(stone, x + bay * 0.173 * s, y, 0.26, bay * 0.253, 0.37, 0.04)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * bay,
      lo = base + pitch
    block(stone, x, (lo + cap) / 2, 0.197, 0.52, cap - lo - 0.09, 0.417)
    block(0xdda872, x, (lo + cap) / 2, 0.412, 0.323, cap - lo - 0.673, 0.056)
    block(sill, x, lo + 0.19, 0.301, 0.635, 0.289, 0.612)
    block(sill, x, cap - 0.743, 0.223, 0.686, 0.275, 0.611)
    block(0xb2916c, x, base + pitch - 0.35, 0.245, 0.278, 0.592, 0.436)
  }
  for (const y of [base, base + pitch]) {
    block(deep, 0, y - 0.113, 0.147, w, 0.12, 0.432)
    block(brass, 0, y + 0.033, 0.213, w + 0.128, 0.191, 0.51)
  }
  for (const s of sides) block(0x69584b, s * (w * 0.5 - 0.17), cap * 0.5, 0.216, 0.124, cap, 0.124)
  condenser(t, (west ? -1 : 1) * bay * 0.951, base + 0.88, 0.19)
  if (!west) condenser(t, -bay * 0.96, base + 0.78, 0.19)
}

// Break up the long straight stretches facing the sculptures with shallow
// two-light gables. The eaves step out over the balcony doors.
function shallowGable(t, x, w, h, clay, base) {
  const { block, bar, panel, quad } = t,
    rise = Math.min(0.943, w * 0.112)
  block(0xb2845b, x, (h + base) / 2, 0.131, w, h - base, 0.253)
  panel(clay, x, base - 0.018, h, 0.263, w, 1, 0.95)
  quad(
    [
      [x - w / 2, h - 0.01, 0.264],
      [x + w / 2, h - 0.01, 0.264],
      [x, h + rise, 0.264],
      [x, h + rise, 0.264],
    ],
    1,
    clay,
  )
  for (const side of sides) {
    const end = x + side * (w / 2 + 0.28)
    bar(0x9f744b, x, h + rise - 0.145, end, h - 0.21, 0.423, 0.268, 0.47)
    bar(0xe7b984, x, h + rise - 0.09, end, h - 0.162, 0.564, 0.183, 0.362)
    bar(0x6b5041, x, h + rise + 0.073, end, h + 0.004, 0.326, 0.107, 0.949)
    for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) / 6
      block(0xdcad7a, x + (end - x) * a, h + rise * (1 - a) - 0.288, 0.518, 0.213, 0.224, 0.249)
    }
  }
  block(0x5d4234, x, h - 0.713, 0.331, 0.292, 0.343, 0.175, Math.PI / 4)
  block(0x322823, x, h - 0.713, 0.428, 0.17, 0.201, 0.048, Math.PI / 4)
}

const lines = new Map([
  // narrow windows (o), french doors (b), pairs of balcony doors under one gable (gg)
  [
    33075064,
    {
      row: 'ooboggobooboggooboboogg',
      tint: 0xdfab79,
      ac: [2, 7, 10, 16, 20, 24, 32, 37, 58, 64, 77, 80, 87],
    },
  ],
  [33230616, { row: 'obooggoobooggoobo', tint: 0xda9f69, ac: [3, 11, 19, 33, 37, 43] }],
  [33075062, { row: 'ooboggoobobooggobo', tint: 0xe3ac74, ac: [1, 8, 14, 21, 24, 33, 40, 45, 50, 55] }],
  [512846992, { row: 'bbooggooo', tint: 0xd9a270, ac: [3, 6, 15, 19, 37] }],
  [217848037, { row: 'oboboooggooboobo', tint: 0xdba976, ac: [2, 5, 13, 17, 28, 29, 38] }],
])
function gardenLine(id, w, h, floors, t, base) {
  const { panel, block } = t
  const { row, tint, ac } = w < 8 ? { row: 'bo', tint: 0xdfab79, ac: [] } : lines.get(id)
  const step = (h - base - 0.32) / floors,
    span = (w - 0.93) / row.length
  panel(tint, 0, base - 0.059, h, 0.063, w, 1, 0.962)
  block(0xa37b58, 0, base - 0.064, 0.194, w, 0.183, 0.377)
  block(0xdcb481, 0, base + 0.007, 0.24, w, 0.097, 0.483)
  let start = -w / 2
  const loc = (i) => (i + 0.5 - row.length / 2) * span
  for (let i = 0; i < row.length; i++) {
    if (row[i] !== 'g') continue
    const u = loc(i + 0.5),
      wide = 2 * span + 0.129
    if (u - wide / 2 > start + 0.1) coping(t, (start + u - wide / 2) / 2, u - wide / 2 - start, h, 0.043)
    shallowGable(t, u, wide, h, tint, base)
    start = u + wide / 2
    i++
  }
  if (w / 2 - start > 0.1) coping(t, (start + w / 2) / 2, w / 2 - start, h, 0.043)
  for (let i = 0; i < row.length; i++) {
    const x = loc(i),
      gable = row[i] === 'g',
      z = gable ? 0.287 : 0.098
    for (let j = 0; j < floors; j++) {
      const k = j * row.length + i,
        seed = (id % 11) + k * 31
      const rail = row[i] !== 'o' && (id === 217848037 || j > 0)
      const wood = [chalk, 0xa89885, 0xe6dbbe, 0x86634e, walnut, 0xe0d9c4][(seed + j * 7) % 6]
      const width = rail ? 1.573 : seed % 4 === 1 ? 1.326 : 1.498
      const y = base + j * step,
        dy = rail ? 0.118 : 0.712
      const top = step - (j === floors - 1 && gable ? 0.716 : 0.457)
      windowFrame(t, x, y + dy, width, top - dy, z, seed, wood, rail || seed % 3 === 0)
      if (rail) {
        const painted = seed % 19 === 2
        gallery(
          t,
          x,
          y + 0.123,
          Math.min(span - 0.273, gable ? 2.054 : 2.406),
          z,
          painted ? 2 : seed % 13 === 0 ? 3 : 0,
          seed % 8 > 5 ? 0x735c4c : iron,
        )
        if (j === floors - 1 && !gable && seed % 4 === 2) {
          block(0x796b60, x, y + top + 0.123, z + 0.612, 2.606, 0.114, 1.352)
          for (const s of sides)
            block(iron, x + s * 1.121, y + top / 2 + 0.042, z + 1.036, 0.039, top - 0.021, 0.041)
        }
      }
      if (ac.includes(k) && i < row.length - 1)
        condenser(
          t,
          x + span * 0.5,
          y + 0.96,
          Math.max(z, row[i + 1] === 'g' ? 0.3 : 0.161),
          seed % 3 ? 0xcabda8 : 0xe7ded2,
        )
    }
  }
  for (const i of [0, row.length]) {
    const x = i === 0 ? -w / 2 + 0.162 : w / 2 - 0.162
    block(0x755e4f, x, (h + base) / 2, 0.319, 0.103, h - base, 0.116)
    for (let j = 0; j < floors; j++) block(iron, x, base + 0.61 + j * step, 0.352, 0.131, 0.062, 0.125)
  }
}

// The arcade is permanent geometry sitting forward of the shop doors.
// Give the upper floors the same detailing as the streamed neighbours.
export function galleryAboveArcade(f, length) {
  const tools = {
    panel: (tint, x, y, hi, z, w, k = 21, shade = 1) => f.panel(x, y, hi, z + 0.249, w, tint, k, shade),
    quad: (points, k, tint) =>
      f.quad(
        points.map(([x, y, z]) => [x, y, z + 0.249]),
        k,
        tint,
      ),
    block: (c, x, y, z, w, h, d, r = 0) => f.box(c, x, y, z + 0.249, w, h, d, r, false),
    bar: (c, x, y, u, v, z, h, d = h) =>
      f.box(
        c,
        (x + u) / 2,
        (y + v) / 2,
        z + 0.249,
        Math.hypot(u - x, v - y),
        h,
        d,
        Math.atan2(v - y, u - x),
        false,
      ),
  }
  gardenLine(217848037, length, 13.78, 3, tools, 4.97)
}
export function gardenSide(q, w, h, t) {
  if ((q.id === 217850616 || q.id === 217848033) && (q.edge === 0 || q.primary)) {
    tower(q, w, h, t)
    return true
  }
  if ((q.id === 512846992 && q.edge === 3) || (q.id === 33075064 && q.edge === 4)) {
    endWing(q, w, h, t)
    return true
  }
  if (q.museum) {
    gardenLine(q.id, w, h, q.floors - 1, t, 4.08)
    return true
  }
  if (q.primary && lines.has(q.id)) {
    gardenLine(q.id, w, h, q.floors - 1, t, 4.03)
    if (q.id === 512846992 || q.id === 33075064) {
      const west = q.id === 512846992
      const sign = west ? 1 : -1
      const span = west ? 12.05 : 13.86
      const x = sign * (w / 2 - span / 2 - 0.38)
      awnings(t, x, span, west ? 0x6a342d : 0x933739)
      for (const dir of sides)
        t.block(0x8a5f46, x + dir * (span / 2 - 0.13), 1.975, 0.129, 0.256, 3.95, 0.241)
      t.block(0x392c29, x, 3.668, 0.146, span - 0.41, 0.381, 0.242)
      for (let i = -4; i <= 4; i++) t.block(0xf5d795, x + i * span * 0.099, 3.654, 0.271, 0.08, 0.096, 0.056)
    }
    return true
  }
  return false
}
