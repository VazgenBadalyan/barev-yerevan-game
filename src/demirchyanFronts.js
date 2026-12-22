// Facets of Demirchyan 1 turn through the bend. Match the level of
// every parapet across joints, even where the sidewalk drops away.
const dark = 0x393332,
  bronze = 0x6c574b
export function crescent(q, w, h, { panel, block, strip }) {
  const warm = q.id === 542146079,
    stone = q.wall,
    bay = w / q.bays
  const dy = warm ? 3.24 : 3.27,
    lobby = h - (q.floors - 1) * dy - 0.37
  const base = Math.min(q.grade(-w / 2), q.grade(w / 2))
  panel(0x554c42, 0, base - 0.18, lobby, 0.032, w, 1)
  strip(q.trim, h - 0.21, 0.38, 0.51)
  for (let i = 0; i < q.bays; i++) {
    const x = (i - (q.bays - 1) / 2) * bay,
      kind = q.pattern[i],
      foot = q.grade(x)
    const entry = q.primary && q.door === i
    panel(0x8c9da3, x, foot + 0.13, lobby - 0.67, 0.06, bay - 0.09, entry ? 13 : 10, 0.68)
    for (let j = -1; j <= 1; j++)
      block(
        dark,
        x + (j * (bay - 0.13)) / 2,
        (foot + lobby - 0.52) / 2,
        0.13,
        0.094,
        lobby - foot - 0.63,
        0.14,
      )
    block(bronze, x, lobby - 1.39, 0.15, bay, 0.09, 0.13)
    if (entry) {
      block(q.trim, x, lobby - 0.39, 1, bay + 0.23, 0.21, 2.21)
      for (let s of [-1, 1]) block(bronze, x + s * 0.16, foot + 1.11, 0.19, 0.063, 0.62, 0.14)
    }
    if (kind === 's') {
      block(stone, x, h / 2, 0.28, bay * 0.93, h, 0.59)
      for (let j = 1; j < q.floors; j++) {
        let y = lobby + (j - 1) * dy
        panel(0x7d8388, x, y + 0.54, y + 2.11, 0.59, 0.82, 6 + (j % 5))
        block(bronze, x, y + 1.36, 0.66, 0.063, 1.61, 0.11)
      }
      continue
    }
    for (let j = 1; j < q.floors; j++) {
      const y = lobby + (j - 1) * dy
      const full = kind === 'p',
        d = full ? 0.88 : 1.14
      panel(0x292424, x, y, y + dy, 0.036, bay)
      panel(
        full ? 0x97b7ce : 0x949591,
        x,
        y + 0.11,
        y + dy - 0.265,
        full ? d : 0.079,
        bay - 0.084,
        6 + ((j + q.k + i) % 6),
        full ? 0.84 : 0.46,
      )
      block(dark, x, y + dy * 0.5, full ? d + 0.028 : 0.113, 0.081, dy, 0.093)
      block(full ? dark : q.trim, x, y + 0.067, 0.54, bay + 0.108, 0.18, 1.143)
      if (full) {
        for (const s of [-1, 1])
          block(dark, x + (s * (bay - 0.081)) / 2, y + dy * 0.5, d / 2, 0.095, dy, d + 0.095)
        block(dark, x, y + 2.23, d + 0.021, bay, 0.081, 0.074)
      } else {
        block(stone, x, y + 0.531, d, bay + 0.15, 0.92, 0.178)
        block(bronze, x, y + 1.018, d, bay + 0.16, 0.071, 0.217)
        if (i === 0) block(stone, x - bay * 0.5 + 0.07, y + 1.49, 0.56, 0.187, dy, 1.17)
      }
    }
  }
  strip(stone, lobby - 0.202, 0.554, 1.27)
}

export function sideStreet(
  q,
  w,
  h,
  stores,
  { block, panel, bar, sash, arch, door, balcony, canopy, strip, boxOfFlowers },
) {
  const { id, trim, gate, primary, floors, pattern } = q
  const bay = w / q.bays
  const dy = Math.min(3.56, (h - 0.18) / floors)
  const base = h - 0.18 - dy * (floors - 1)
  const lowest = Math.min(q.grade(-w / 2), q.grade(w / 2))
  panel(0x8d7868, 0, lowest - 0.35, 0.48, 0.026, w, 22)
  strip(0x685246, h - 0.13, 0.184, 0.47)
  strip(trim, h - 0.32, 0.137, 0.268)
  if (floors > 1) strip(trim, base - 0.161, 0.16, 0.243)
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5) * bay - w / 2,
      role = pattern[i],
      foot = q.grade(x)
    for (let j = 0; j < floors; j++) {
      const bottom = j ? base + dy * (j - 1) : foot
      const top = (j ? base + dy * j : base) - 0.522
      const span = Math.min(1.73, bay * 0.566),
        seed = (id % 931) + i * 5 + j * 23
      if (!j && stores(x, bay * 0.45)) continue
      if (!j && [542284849, 542284848].includes(q.id) && primary) continue // the grill counter
      if (!j && role === 'd') {
        const l = Math.min(3.64, bay - 0.17),
          ht = Math.min(2.69, top - bottom)
        const mid = foot + ht / 2
        block(dark, x, mid, 0.081, l, ht, 0.155)
        for (const s of [-1, 1]) {
          const u = x + s * l * 0.248
          block(gate, u, mid, 0.17, l * 0.485, ht - 0.06, 0.102)
          for (const a of [-1, 1]) {
            block(bronze, u, mid + a * ht * 0.37, 0.245, l * 0.477, 0.061, 0.047)
            for (const t of [-1, 1]) bar(trim, u + a * l * 0.177, mid, u, mid + t * 0.323, 0.25, 0.037)
          }
          block(dark, x + s * 0.085, mid, 0.26, 0.064, 0.36, 0.083)
        }
        block(trim, x, foot + ht + 0.088, 0.168, l + 0.27, 0.18, 0.525)
      } else if (!j && role === 'b') {
        panel(dark, x, foot + 0.12, top, 0.048, bay * 0.96)
        panel(0xf1e1cd, x, foot + 0.23, top - 0.136, 0.07, bay * 0.869, 12 + (seed % 3))
        for (const t of [-1, 1])
          block(gate, x + t * bay * 0.176, (foot + top) / 2, 0.148, 0.072, top - foot, 0.094)
        block(gate, x, top - 0.68, 0.157, bay * 0.95, 0.081, 0.128)
        canopy(x, top + 0.069, bay - 0.09, gate, 0.89)
      } else if (!j && primary && i === q.door) {
        const head = Math.min(top - 0.06, 2.52)
        door(x, Math.min(1.63, bay * 0.627), head, gate, 0.119, foot)
        canopy(x, head + 0.088, Math.min(bay - 0.135, 2.18), gate, 0.923)
      } else if (role === 'f') {
        const r = span * 0.46
        arch(x, bottom + 0.691, top - 0.531, r, 0.594, trim, 8, 0.119)
        for (let a = 1; a < 8; a++)
          bar(
            trim,
            x,
            top - 0.53,
            x + r * Math.cos((a * Math.PI) / 8),
            top - 0.53 + 0.59 * Math.sin((a * Math.PI) / 8),
            0.113,
            0.042,
          )
        block(trim, x, (bottom + top + 0.16) / 2, 0.13, 0.055, top - bottom - 1.2, 0.062)
      } else if (j && role === 'v') {
        block(gate, x, bottom + dy * 0.48, 0.365, bay * 0.946, dy - 0.11, 0.733)
        panel(0xb3a795, x, bottom + 0.67, top + 0.22, 0.752, bay * 0.902, 6 + (seed % 5))
        for (let t = -2; t <= 2; t++)
          block(trim, x + t * bay * 0.22, bottom + dy * 0.54, 0.815, 0.074, dy * 0.69, 0.096)
        block(trim, x, top - 0.354, 0.818, bay * 0.935, 0.081, 0.096)
        block(bronze, x, bottom + 0.086, 0.49, bay, 0.148, 1.101)
      } else {
        const veranda = j && (role === 'i' || role === 'p')
        const oldJoinery = q.material != null && (q.material === 22 || q.material === 23 || id % 6 === 1)
        const sill = bottom + (veranda ? 0.198 : oldJoinery ? 1.03 : 0.761)
        sash(
          x,
          sill,
          top,
          span,
          oldJoinery ? q.wall : trim,
          seed,
          6 + (seed % 6),
          oldJoinery ? 0x775641 : 0xe6d7bc,
        )
        if (oldJoinery && !veranda && j && seed % 7 === 0) {
          canopy(x, top + 0.182, span + 0.462, gate, 0.518)
        }
        if (veranda) balcony(x, bottom + 0.08, Math.min(bay - 0.218, 3.23), trim, 0.852)
        else if (!j && primary && seed % 3 === 0) boxOfFlowers(x, bottom + 0.7, span * 0.79)
      }
    }
  }
  if (primary) {
    if (q.material != null && w > 5.5) {
      // Household hardware visible above the low roofs.
      const u = -w * 0.29
      if (id % 4 === 2) {
        block(dark, u, h + 0.723, -0.417, 0.061, 1.51, 0.069)
        for (let i = 0; i < 4; i++) block(0xc6c4b6, u, h + 1.138, -0.315, 0.716, 0.678, 0.072, i * 0.393)
        block(0x9e9b94, u, h + 1.133, -0.251, 0.224, 0.19, 0.028)
        bar(0x787879, u, h + 0.914, u + 0.25, h + 1.172, -0.197, 0.052)
      } else if (id % 4 === 0) {
        block(0x353839, u, h + 0.935, -0.414, 0.044, 2.03, 0.058)
        for (let j = 0; j < 3; j++)
          block(0x777779, u, h + 1.893 - j * 0.215, -0.414, 1.32 - j * 0.185, 0.027, 0.041)
      }
      if (id % 5 === 1 && w > 7) {
        // Evacuated tube water heater with the storage cylinder above it.
        const x = w * 0.201
        block(0xb8bec0, x, h + 1.22, -0.779, 2.06, 0.427, 0.431)
        block(dark, x, h + 0.273, -0.321, 2.08, 0.084, 0.123)
        for (let i = -8; i <= 8; i++) block(0x293d51, x + i * 0.114, h + 0.681, -0.349, 0.084, 0.882, 0.094)
        for (const s of [-1, 1]) block(0x72716f, x + s * 0.841, h + 0.381, -0.702, 0.057, 1.561, 0.068)
      }
    }
    const x = (w - 0.361) / 2
    block(0x7f776d, x, h * 0.5, 0.252, 0.123, h, 0.135)
    block(0xb38a45, 0, base - 0.308, 0.398, w, 0.078, 0.079)
    block(0xb38a45, -x, (base + lowest) / 2, 0.398, 0.08, base - lowest, 0.081)
    for (let i = 0; i < w / 2.9; i++) block(bronze, x - i * 2.86, base - 0.291, 0.319, 0.063, 0.175, 0.28)
  }
}
