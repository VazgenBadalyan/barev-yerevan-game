// Detail for the streamed buildings on Marshal Baghramyan. The avenue climbs
// steadily, so shop thresholds and the exposed basement vary across a wall.
const cream = 0xe6c8a4,
  wood = 0x684635,
  iron = 0x322f30,
  stone = 0x817369,
  sides = [-1, 1]
export function avenueFront(q, w, h, stores, tools) {
  const { style, wall, bays, front, grade } = q
  const { block, strip, panel, bar, capLine, frieze, pier, arch, sash, door, canopy, balcony, boxOfFlowers } =
    tools
  const tower = style === 'tower',
    ribbon = style === 'ribbon',
    court = style === 'courtHomes'
  const estate = ['arcade', 'architect', 'villa', 'triple', 'column', 'veranda', 'loggia', 'gables'].includes(
    style,
  )
  const n = Math.max(2, Math.min(front && w < 48 ? bays : Math.round(w / 3.64), Math.floor(w / 2.43)))
  const bay = w / n,
    mid = Math.floor(n / 2),
    pane = Math.min(bay * 0.53, 1.86)
  const xAt = (i) => (i + 0.5 - n * 0.5) * bay
  const edge = ['mechanics', 'audit'].includes(style) ? 0xb4a9a0 : style === 'architect' ? 0xba9876 : cream
  const levels = tower
    ? 16
    : style === 'arcade'
      ? 2
      : Math.max(
          1,
          Math.round(h / (estate ? 4.24 : style === 'mechanics' || style === 'geology' ? 3.98 : 3.49)),
        )
  const step = (h - 0.63) / levels
  const baseColor = style === 'geology' ? 0x8d5b49 : stone
  const enclosed = (x, y, width, top, depth) => {
    block(edge, x, y, depth / 2, width, 0.201, depth + 0.19)
    for (const s of sides)
      block(wall, x + s * (width / 2 - 0.068), (y + top) / 2, depth / 2, 0.146, top - y, depth)
    panel(0x859299, x, y + 0.19, top, depth - 0.051, width - 0.23, 7)
    for (let i = -2; i <= 2; i++) block(wood, x + width * 0.2 * i, (y + top) / 2, depth, 0.071, top - y, 0.08)
    block(wood, x, top - 0.417, depth, width, 0.076, 0.11)
    block(edge, x, top + 0.086, depth / 2, width + 0.09, 0.174, depth + 0.21)
  }
  if (tower || ribbon || court) {
    strip(stone, h - 0.12, 0.26, 0.54)
    for (let j = 1; j < levels; j++) strip(tower ? 0x79665d : edge, j * step, 0.183, 0.34)
    for (let i = 0; i < n; i++) {
      const x = xAt(i),
        open = tower ? i === mid || i === mid - 1 : court ? i % 4 === 1 : i % 3 === 1
      if (tower) block(stone, x - bay * 0.5, h / 2, 0.071, 0.181, h, 0.26)
      for (let j = 0; j < levels; j++) {
        const base = j * step,
          seed = j * 7 + i * 5
        if (!j && stores(x, bay * 0.5)) continue
        if (!j && front && (i === mid || (i % 8 === 2 && court))) {
          door(x, 1.56, 2.31, wood, 0.12, grade(x))
          canopy(x, 2.52, Math.min(2.48, bay), stone, 0.91)
          continue
        }
        const width = bay * 0.724
        panel(0x9da8ae, x, base + 0.64, base + step - 0.38, 0.057, width, 6 + (seed % 6))
        block(seed % 7 === 1 ? wood : 0xe3d7bb, x, base + step / 2, 0.087, 0.07, step - 0.77, 0.11)
        block(edge, x, base + 0.61, 0.09, width + 0.17, 0.122, 0.24)
        if (j > 0 && open) {
          if (seed % 6 === 3) enclosed(x, base, bay - 0.13, base + step - 0.25, 1.024)
          else {
            block(0x746858, x, base + 0.04, 0.54, bay, 0.172, 1.24)
            block(seed % 9 === 1 ? 0x956844 : wall, x, base + 0.54, 1.083, bay, 0.914, 0.172)
            block(iron, x, base + 1.073, 1.121, bay, 0.071, 0.093)
            for (const s of sides) block(stone, x + s * (bay / 2 - 0.074), base + 0.54, 0.54, 0.126, 1, 1.112)
          }
        } else if (j > 0 && seed % 8 === 3) {
          block(0xe7dcc8, x + 0.44, base + 0.346, 0.28, 0.75, 0.46, 0.382)
          for (const t of [-1, 0, 1])
            block(iron, x + 0.44, base + 0.34 + 0.081 * t, 0.482, 0.52, 0.029, 0.028)
        }
      }
      if (grade(x) < -1.56 && !stores(x, bay / 2)) panel(0x7e888b, x, grade(x) + 0.33, -0.39, 0.061, pane, 8)
    }
    return
  }
  const formal = style === 'geology' || style === 'mechanics'
  const triple = style === 'triple',
    loggia = style === 'loggia',
    historic = style === 'architect'
  const shops = style === 'pinkCorner' || style === 'promenade'
  strip(baseColor, 0.195, 0.48, 0.281)
  if (estate || formal || shops) frieze(edge)
  else strip(stone, h - 0.14, 0.236, 0.471)
  for (let j = 1; j < levels; j++) strip(j === 1 && shops ? stone : edge, j * step, 0.192, 0.412)
  for (const s of sides) {
    if (estate || formal || shops)
      pier(wall, s * (w / 2 - 0.32), 0.326, h - 0.66, 0.554, !historic && !formal && w < 26)
  }
  if (style === 'gables' || style === 'villa') {
    for (const s of sides) bar(wood, s * w * 0.31, h + 0.016, 0, h + 1.38, 0.139, 0.168, 0.4)
  }
  for (let i = 0; i < n; i++) {
    const x = xAt(i),
      central = Math.abs(i - mid) <= 1,
      above = levels - 1
    const street = front && i === mid,
      occupied = stores(x, bay * 0.45)
    const y = grade(x)
    if (!occupied) {
      if (street) {
        const top = Math.min(3.11, step - 0.44)
        door(x, Math.min(bay * 0.64, 2.24), top, historic ? 0x9c5c34 : wood, 0.129, y)
        if (style === 'audit' || style === 'winter' || style === 'shutters')
          canopy(x, top + 0.084, bay * 0.91, 0x43544e, style === 'audit' ? 0.58 : 1.14)
        else capLine(edge, x, top + 0.097, bay * 0.81, 0.56)
      } else if (shops && front) {
        arch(x, y + 0.21, step - 1.24, Math.min(1.148, bay * 0.38), 0.79, wall, 12 + (i % 9))
      } else if (style === 'kiosk') {
        sash(x, 0.56, h - 0.937, bay * 0.66, edge, i, 12 + (i % 9))
        canopy(x, h - 0.95, bay * 0.98, 0x6d3931, 0.82)
      } else {
        const bottom = y < -0.9 ? -0.29 : 0.574
        sash(x, bottom, step - 0.57, pane, wall, i)
        if (y < -1.25) panel(iron, x, y + 0.293, -0.644, 0.062, pane * 0.79)
      }
    }
    if (central && front && n >= 5 && (triple || loggia || style === 'column')) {
      for (const s of i === mid + 1 ? sides : [-1]) {
        const u = x + s * bay * 0.5
        pier(wall, u, loggia ? 0.28 : step - 0.17, h - 0.87, 0.494, false)
        block(edge, u, h - 1.26, 0.367, 0.735, 0.31, 0.657)
        if (loggia) block(edge, u, step / 2, 0.516, 0.48, step, 0.574)
      }
    }
    for (let j = 1; j <= above; j++) {
      const base = j * step,
        last = j === above,
        head = base + step - 0.631,
        seed = i * 7 + j * 5
      const porch = front && ((loggia && central) || (triple && central) || (style === 'column' && central))
      if ((last && porch) || (last && formal) || (style === 'promenade' && last)) {
        const r = Math.min(bay * 0.347, 1.224)
        arch(x, base + 0.395, head - r * 0.76, r, r * 0.69, edge, 6 + (seed % 6), 0.203)
        if (porch) balcony(x, base + 0.083, bay - 0.14, wall, 0.833, true)
      } else if (
        (style === 'veranda' && central) ||
        (style === 'winter' && i % 2 === 1) ||
        (historic && i === mid)
      ) {
        enclosed(x, base + 0.212, bay - 0.22, head, historic ? 1.38 : 0.983)
      } else {
        sash(x, base + 0.501, head, pane, edge, seed)
        if (style === 'shutters')
          for (const s of sides)
            block(
              0x575643,
              x + s * pane * 0.65,
              (head + base + 0.5) / 2,
              0.099,
              0.213,
              head - base - 0.5,
              0.124,
            )
        if (porch || (shops && front && i % 3 === 1) || (formal && i === mid && j === 2)) {
          balcony(x, base + 0.048, Math.min(bay - 0.13, 2.69), edge, 1.09, porch)
          if (seed % 3 === 1) boxOfFlowers(x, base + 1.02, 1.39)
        }
      }
    }
  }
  if (front && style === 'arcade') {
    // Recessed two-storey verandah at no. 7. The stone piers carry an open
    // triple arcade and balustrade with the glazing set back on the wall.
    const depth = 2.064,
      width = bay * 3 + 0.74
    block(0xa89580, 0, 0.164, depth / 2, width, 0.31, depth + 0.25)
    for (const v of [step, h - 0.38]) {
      block(wall, 0, v, depth / 2, width, 0.388, depth + 0.29)
      block(edge, 0, v + 0.18, depth / 2, width + 0.24, 0.154, depth + 0.46)
    }
    for (let j = -1.5; j <= 1.5; j++) {
      const x = bay * j
      block(wall, x, step / 2, depth, 0.639, step, 0.551)
      block(wall, x, step + 1.81, depth, 0.5, 3.41, 0.49)
      for (const y of [0.421, step - 0.427, step + 0.4, step + 3.312])
        block(edge, x, y, depth, 0.872, 0.253, 0.744)
    }
    for (let i = -1; i <= 1; i++) {
      const x = bay * i,
        rad = (bay - 0.51) * 0.5,
        sy = step + 3.322
      block(wall, x, step + 0.975, depth, bay, 0.15, 0.36)
      for (let j = -4; j <= 4; j++) block(edge, x + j * 0.274, step + 0.64, depth, 0.131, 0.65, 0.171)
      for (let j = 0; j < 17; j++) {
        const a = ((j + 0.5) / 17) * Math.PI,
          centre = x + Math.cos(a) * (rad + 0.13),
          y = sy + Math.sin(a) * (rad + 0.13)
        block(wall, centre, y, depth, 0.327, 0.312, 0.57, a + Math.PI / 2)
        const high = sy + Math.sin(a) * (rad + 0.04)
        block(
          wall,
          x + Math.cos(a) * rad,
          (high + h - 0.38) / 2,
          depth - 0.075,
          0.067 + 0.25 * Math.sin(a),
          h - 0.38 - high,
          0.37,
        )
      }
    }
  }
  if (front && historic) {
    // Hakobyan House's glazed projecting bay above the panelled entrance.
    for (const s of sides) {
      pier(0xab8264, s * (bay * 0.5 - 0.126), 0.31, h - 0.77, 0.426, false)
      block(edge, s * bay * 0.47, step * 1.49, 0.64, 0.365, step - 0.31, 1.58)
    }
    block(wood, 0, h - 0.43, 0.781, bay + 0.47, 0.418, 1.752)
    block(0x583e2e, 0, h - 0.164, 0.821, bay + 0.74, 0.144, 1.926)
  }
}
