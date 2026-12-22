// Irregular courtyard houses. The top of a floor stays level while thresholds,
// meter boxes and service pipes follow the lane outside.
const enamel = [0x188f8e, 0x923e32, 0x567265, 0xa36335, 0x226565, 0x644139, 0x738799, 0x44a9a3]
const iron = 0x392f2a,
  timber = 0x693e2a,
  pipe = 0xa56536
export function laneFront(q, w, h, stores, { block, strip, panel, sash, bar, boxOfFlowers, canopy }) {
  const { id, grade, primary, bays, doorBay } = q
  const color = enamel[id % enamel.length],
    span = w / bays
  const sides = [-1, 1],
    g = grade(0)
  const mural = id === 470392570 && primary
  const clear = q.clear ?? 3
  strip(id % 3 ? 0x754f3a : 0x7d7871, h - 0.053, 0.128, clear === 1 ? 0.152 : 0.45)
  if (q.utility) {
    if (!primary || w < 2.41) return
    const units = Math.max(1, Math.floor(w / 3.3)),
      gap = w / units
    for (let j = 0; j < units; j++) {
      const x = gap * (j + 0.5 - units * 0.5),
        l = Math.min(3.184, gap - 0.227)
      const y = grade(x),
        top = Math.min(h - 0.24, y + 2.49)
      if (top - y < 1.66 || stores(x, gap * 0.45)) continue
      panel(iron, x, y - 0.11, top + 0.11, 0.046, l + 0.124)
      panel(color, x, y, top, 0.077, l, 25)
      for (let k = -6; k <= 6; k++)
        block(k ? color : iron, x + (k * l) / 13, (y + top) / 2, 0.103, 0.037, top - y, 0.043)
      for (let s of sides) {
        for (let u of [y + 0.25, top - 0.248])
          block(iron, x + s * l * 0.25, u, 0.136, l * 0.493, 0.047, 0.051)
        block(iron, x + s * 0.083, y + 0.947, 0.158, 0.073, 0.21, 0.066)
      }
    }
    return
  }
  if (w < 2.1 || h - g < 1.8) return
  const loft = q.floors > 1 && h > 4.81
  const beam = loft ? h - h / q.floors : h
  if (clear >= 2 && (primary || w > 5.5)) {
    const end = w * 0.5 - 0.135
    const left = grade(-end),
      right = grade(end)
    bar(pipe, -end, left + 2.69, end, right + 2.69, 0.175, 0.064)
    block(pipe, -end, left + 1.59, 0.175, 0.071, 2.23, 0.067)
    if (primary) {
      block(0x827766, -end + 0.116, left + 1.27, 0.162, 0.314, 0.362, 0.201)
      block(iron, -end + 0.116, left + 1.326, 0.274, 0.186, 0.081, 0.035)
    }
  }
  if (q.edges && primary && clear === 3 && w > 3.66) {
    const x = w * 0.5 - 0.217
    block(0x776b5a, x, (h + grade(x)) * 0.5, 0.132, 0.116, h - grade(x), 0.103)
    for (let y = 0.424; y < h - 0.23; y += 1.663) block(iron, x, y, 0.142, 0.158, 0.061, 0.128)
    if (!q.utility && q.area > 30 && id % 4 === 2) {
      block(0x9f5942, x - 0.492, h + 0.491, -0.347, 0.384, 1.349, 0.41)
      block(0x61524a, x - 0.492, h + 1.181, -0.347, 0.49, 0.134, 0.523)
    }
  }
  if (clear === 3 && loft && primary && w > 4.6 && (id % 5 < 3 || mural)) {
    const porch = Math.min(8.74, w - 0.28),
      n = Math.max(2, Math.round(porch / 1.42)),
      bw = porch / n
    block(timber, 0, beam, 0.368, porch, 0.255, 0.936)
    block(0x423429, 0, h - 0.155, 0.371, porch + 0.216, 0.156, 0.977)
    panel(0x564238, 0, beam + 0.124, h - 0.196, 0.031, porch, 25)
    for (let j = 0; j <= n; j++) {
      const x = bw * (j - n / 2)
      block(timber, x, (beam + h) / 2, 0.742, 0.1, h - beam, 0.129)
      if (j === n) continue
      sash(x + bw * 0.5, beam + 0.264, h - 0.32, bw * 0.766, 0x744a2d, j + id)
      for (const s of sides)
        bar(
          timber,
          x + bw * 0.5 + s * bw * 0.475,
          h - 0.572,
          x + bw * 0.5 + s * bw * 0.196,
          h - 0.21,
          0.747,
          0.102,
        )
      for (let k = 0; k < 7; k++)
        block(id % 2 ? timber : color, x + (bw * (k + 0.52)) / 7, beam + 0.54, 0.754, 0.081, 0.934, 0.082)
    }
    block(timber, 0, beam + 1.03, 0.753, porch + 0.111, 0.096, 0.147)
    if (id % 3) boxOfFlowers(0, beam + 1.09, 1.22)
  } else if (loft) {
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5 - bays * 0.5) * span
      sash(x, beam + 0.66, h - 0.427, Math.min(1.39, span * 0.62), timber, id + j)
    }
  }
  if (mural) return
  for (let j = 0; j < bays; j++) {
    const x = span * (j + 0.5 - bays * 0.5),
      y = grade(x),
      seed = id + j
    if (stores(x, span * 0.412) || beam - y < 1.83) continue
    if (primary && j === doorBay) {
      const l = Math.min(span - 0.574, id % 4 === 0 ? 1.19 : 2.55)
      const top = Math.min(beam - 0.24, y + 2.344)
      panel(0x292522, x, y - 0.45, top + 0.067, 0.041, l + 0.268)
      panel(color, x, y + 0.059, top, 0.079, l, 25)
      block(iron, x, (top + y) * 0.5, 0.113, 0.033, top - y, 0.048)
      for (const side of sides) {
        const start = x + side * (l * 0.5 - 0.04)
        block(iron, start, (top + y) * 0.5, 0.115, 0.079, top - y, 0.102)
        for (const h of [y + 0.24, top - 0.245]) {
          block(iron, start - side * 0.151, h, 0.139, 0.28, 0.065, 0.064)
          block(color, x + side * l * 0.25, h, 0.11, l * 0.494, 0.083, 0.047)
        }
        if (seed % 2 === 1) bar(iron, start, y + 0.27, x + side * 0.03, top - 0.256, 0.119, 0.046)
      }
      block(0xd6b16b, x + 0.097, y + 0.98, 0.18, 0.049, 0.236, 0.078)
      if (clear >= 2) block(0x716662, x, y + 0.018, 0.203, l + 0.228, 0.181, 0.421)
      if (clear === 3 && id % 3) canopy(x, top + 0.24, l + 0.363, id % 2 ? 0x765747 : 0x655f56, 0.74)
    } else if ((primary || seed % 5 === 0) && span > 2.28) {
      const hi = Math.min(y + 2.28, beam - 0.255),
        lo = y + 0.922,
        L = Math.min(1.524, span * 0.55)
      sash(x, lo, hi, L, 0x574330, id + j, 7 + (seed % 4), 0xc4b7a7)
      if (seed % 4 !== 1) {
        for (let k = -3; k <= 3; k++)
          block(iron, x + L * k * 0.143, (hi + lo) * 0.5, 0.211, 0.026, hi - lo + 0.15, 0.024)
        for (let k of [0.25, 0.75]) block(iron, x, lo + k * (hi - lo), 0.211, L + 0.137, 0.034, 0.038)
      }
      if (clear >= 2 && primary && seed % 3 === 0) boxOfFlowers(x, lo - 0.091, L)
      else if (primary && seed % 3 === 1)
        for (const side of sides) panel(color, x + side * (L / 2 + 0.26), lo, hi, 0.079, 0.344, 25)
    }
  }
}
