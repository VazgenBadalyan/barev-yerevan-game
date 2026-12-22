// All four elevations below share the local street tile's masonry and glass
// atlases. Dimensions are relative to the pavement under each wall.
const iron = 0x3d3532,
  sill = 0x84796e,
  graphite = 0x574e49,
  white = 0xefeee0
function grille(t, x, b, y, w, seed, n = 3, colour = white) {
  const { panel, block } = t,
    h = y - b
  panel(iron, x, b - 0.053, y + 0.064, 0.064, w + 0.114)
  panel(0xb6c7d4, x, b, y, 0.079, w, 6 + (seed % 6), 0.85)
  for (let i = 0; i <= n; i++) block(colour, x + w * (i / n - 0.5), (y + b) / 2, 0.124, 0.065, h, 0.082)
  for (let i = 0; i <= 3; i++) block(colour, x, b + (h * i) / 3, 0.139, w, 0.065, 0.08)
}
function parapet(t, w, h, c) {
  t.strip(iron, h - 0.074, 0.165, 0.86)
  t.strip(c, h - 0.285, 0.279, 0.636)
  t.strip(graphite, h - 0.529, 0.116, 0.498)
  const n = Math.round(w / 0.634)
  for (let i = 0; i < n; i++) t.block(c, w * ((i + 0.5) / n - 0.5), h - 0.695, 0.164, 0.226, 0.223, 0.407)
}
function economics(q, w, h, t) {
  const { panel, block, strip, door, arch } = t
  const curve = q.k >= 21,
    entry = curve && q.k !== 24,
    bay = w / q.bays
  const end = (q.k >= 2 && q.k <= 8) || (q.k >= 16 && q.k <= 19)
  const stone = 0x847e77,
    orange = 0xe59b7d
  panel(orange, 0, 2.16, h - 0.353, 0.018, w, 24)
  panel(0x726e6a, 0, -0.12, 2.26, 0.032, w, 22)
  strip(sill, 2.32, 0.14, 0.18)
  parapet(t, w, h, 0x685e56)
  for (let j = 0; j < q.bays; j++) {
    const x = (j + 0.5) * bay - w / 2
    const lantern = (q.k === 20 && j === q.bays - 2) || (q.k === 0 && j === 1)
    const trim = (u, b) => {
      for (let y = b; y < h - 0.9; y += 0.695) {
        block(0x695e56, u, y + 0.348, 0.082, 0.837, 0.694, 0.318)
        block(stone, u, y + 0.352, 0.158, 0.87, 0.592, 0.322)
      }
    }
    if (curve || end || lantern || q.k === 0 || (q.k === 20 && j === q.bays - 1)) {
      trim(x - bay / 2, 2.355)
      if (j === q.bays - 1 || lantern) trim(x + bay / 2, 2.355)
    }
    const span = Math.min(bay * (curve ? 0.623 : 0.579), curve ? 3.72 : 2.92)
    if (entry) {
      // The three doors, transoms and lintels follow separate facets.
      const doorSpan = 3.423
      block(graphite, x, 2.084, 0.117, doorSpan + 1.12, 4.29, 0.363)
      for (const s of [-1, 1]) {
        block(stone, x + s * (doorSpan * 0.5 + 0.159), 2.068, 0.293, 0.303, 4.146, 0.435)
        block(0x978b7b, x + s * (doorSpan * 0.5 + 0.2), 3.954, 0.275, 0.49, 0.31, 0.617)
      }
      block(iron, x, 4.131, 0.33, doorSpan + 1.359, 0.226, 0.789)
      block(stone, x, 4.266, 0.329, doorSpan + 1.519, 0.141, 0.891)
      door(x, doorSpan, 3.938, 0x96562e, 0.303)
      grille(t, x, 4.483, 5.804, span * 0.864, j, 3)
      for (let s of [-1, 1]) block(0xae9a77, x + s * 1.26, 1.04, 0.536, 0.052, 0.81, 0.083)
    } else {
      if (!curve && !end && q.k !== 0) grille(t, x, 0.208, 1.93, span * 0.94, j + 1)
      grille(t, x, 2.61, 5.807, span * (curve ? 0.809 : 1), j + 3)
    }
    // Shallow fan of basalt keys over the lower windows.
    const breadth = span * (entry ? 1.03 : curve ? 0.963 : 1.17)
    for (let k = -3; k <= 3; k++) {
      const u = (k * breadth) / 7
      block(
        k === 0 ? 0x948475 : stone,
        x + u,
        6.061 - 0.015 * k * k,
        0.099,
        breadth / 7 - 0.025,
        k === 0 ? 0.58 : 0.455,
        0.261,
        -k * 0.044,
      )
    }
    grille(t, x, 7.397, 10.495, span, j + 4, curve ? 4 : 3)
    if (lantern) {
      block(orange, x, h + 0.721, -1.674, bay + 1.119, 1.68, 3.776)
      block(0x706259, x, h + 1.609, -1.573, bay + 1.412, 0.251, 4.373)
      block(iron, x, h + 1.789, -1.573, bay + 1.639, 0.123, 4.597)
      for (const s of [-1, 1]) block(sill, x + s * (bay * 0.5 + 0.266), h + 0.699, 0.133, 0.51, 1.636, 0.441)
      arch(x, h + 0.006, h + 0.115, 1.213, 1.069, sill, 9, 0.177)
      block(sill, x, h - 0.014, 0.486, 2.832, 0.11, 0.11)
    }
  }
}
function civicRow(q, w, h, t) {
  const { panel, block, strip } = t
  const bay = w / q.bays,
    step = h / q.floors
  const rounded = q.k === 25 || q.k === 27 || q.k === 32
  strip(iron, h - 0.135, 0.279, 0.62)
  strip(q.trim, h - 0.397, 0.23, 0.436)
  panel(0x634b46, 0, -0.16, 0.99, 0.031, w, 22)
  for (let j = 0; j < q.bays; j++) {
    const x = (j + 0.5) * bay - w / 2,
      span = Math.min(2.71, bay * 0.69)
    if (q.k === 16 && j === Math.floor(q.pin * q.bays)) {
      block(0x583931, x, 1.82, 0.264, bay - 0.1, 3.653, 0.532)
      t.door(x, span, 3.13, 0x442b26, 0.51)
      block(q.trim, x, 3.543, 1.11, bay + 0.77, 0.285, 2.26)
    }
    for (let k = 0; k < q.floors; k++) {
      const b = k * step
      const large = rounded || j % 5 === 2 || j % 5 === 3
      const offset = large ? 0.105 : 0.074
      panel(iron, x, b + 1, b + step - 0.611, 0.048, span + 0.235)
      panel(0x82787b, x, b + 1.08, b + step - 0.689, 0.071, span, 6 + ((j + k) % 6))
      for (let s of [-1, 0, 1])
        block(0xb4a6a0, x + span * s * 0.321, b + step * 0.531, offset, 0.05, step - 1.74, 0.093)
      block(0xcfbba8, x, b + step - 1.298, 0.132, span, 0.057, 0.089)
      block(q.trim, x, b + 0.968, 0.112, span + 0.368, 0.138, 0.29)
      if (!large && k > 0) block(0x83574a, x + bay / 2, b + step * 0.5, 0.11, 0.27, step, 0.267)
    }
  }
}
function ministry(q, w, h, t) {
  const { strip, panel, block, arch, sash, door, pediment, bar } = t
  const bay = w / q.bays,
    main = q.k === 15
  const base = 4.473,
    step = (h - base) / 3
  strip(0x846153, base, 0.194, 0.551)
  strip(q.trim, base + 0.133, 0.15, 0.677)
  strip(graphite, 0.464, 0.761, 0.143)
  parapet(t, w, h, q.trim)
  if (main) {
    pediment(0, h + 0.117, w, 0xc59168)
    for (let s of [-1, 1]) bar(q.trim, 0, h + 1.331, (s * w) / 2, h - 0.039, 0.189, 0.298, 0.443)
    block(0xb9855d, 0, h + 0.202, -0.369, w * 0.575, 0.676, 1.132)
    block(0xdbad79, 0, h + 0.588, 0.142, w * 0.397, 0.133, 0.273)
    door(0, 3.015, 3.62, 0x422821)
    for (const s of [-1, 1]) {
      block(0xb48465, s * 1.86, 1.96, 0.19, 0.407, 3.97, 0.471)
      block(0xdabe80, s * 2.84, 2.599, 0.126, 0.849, 1.08, 0.234)
    }
    block(q.trim, 0, 3.975, 0.218, 4.251, 0.318, 0.633)
  }
  for (let j = 0; j < q.bays; j++) {
    const x = (j + 0.5) * bay - w * 0.5
    const grand = main || q.k === 14 || q.k === 17
    if (!main || j !== 1) sash(x, 1.41, 3.537, 1.445, 0xbc865f, j, 9, wood)
    for (let k = 0; k < 3; k++) {
      const b = base + step * k
      if (k === 2 && grand) arch(x, b + 0.654, b + 2.517, 1.026, 0.822, q.trim, 8)
      else sash(x, b + 0.696, b + 3.045, 1.64, q.wall, k + j, 7 + ((k + j) % 5), wood)
    }
    if (grand) {
      const r = bay * 0.44,
        top = h - r - 1.01
      for (let s of [-1, 1]) {
        const u = x + s * r
        block(0xb98259, u, (base + top) / 2, 0.292, 0.626, top - base, 0.84)
        block(q.trim, u - 0.109, (base + top) / 2, 0.661, 0.287, top - base, 0.193)
        for (let y of [base + 0.334, top - 0.083]) block(q.trim, u, y, 0.389, 0.813, 0.329, 1.032)
        for (let y = base + 0.7; y < top - 0.255; y += 0.728)
          block(0xb48366, u, y, 0.746, 0.599, 0.031, 0.037)
      }
      for (let k = 0; k < 18; k++) {
        const a = (k * Math.PI) / 18,
          b = ((k + 1) * Math.PI) / 18
        for (const [d, c, depth] of [
          [0, 0xa47151, 0.58],
          [0.27, q.trim, 0.496],
        ]) {
          bar(
            c,
            x + (r + d) * Math.cos(a),
            top + (r + d) * Math.sin(a),
            x + (r + d) * Math.cos(b),
            top + (r + d) * Math.sin(b),
            depth,
            0.207,
            0.265,
          )
        }
      }
    }
  }
}
const wood = 0x493630
function ribbon(q, w, h, { block, panel, strip }) {
  const bay = w / q.bays,
    step = h / q.floors
  const newer = q.id === 713459362
  strip(iron, h - 0.137, 0.274, 0.71)
  for (let j = 0; j < q.floors; j++) {
    const y = j * step
    const lo = y + (newer ? 0.36 : 0.91),
      hi = y + step - (newer ? 0.192 : 0.48)
    panel(iron, 0, lo - 0.038, hi + 0.041, 0.041, w - 0.024)
    for (let i = 0; i < q.bays; i++) {
      const x = bay * (i + 0.5) - w / 2
      panel(newer ? 0x7d9aa8 : 0x97a6af, x, lo, hi, 0.093, bay - 0.224, 6 + ((i + j * 3) % 6))
      block(iron, x, (lo + hi) / 2, 0.126, 0.054, hi - lo, 0.061)
    }
    strip(q.trim, hi + 0.135, 0.219, 0.247)
  }
  for (let i = 0; i <= q.bays; i += newer ? 1 : 2)
    block(q.trim, i * bay - w / 2, h * 0.5, 0.186, 0.252, h, 0.397)
}
export const upperFacades = { economics, charentsCorner: ministry, civicRow, ribbon }
