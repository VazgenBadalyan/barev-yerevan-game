// From the Paronyan footway to the bottom of Rustaveli. Visible edges
// only. Keep the depth of ground-floor details out of the walking strip.
import { band, casement, ledge, row, sides, linen, iron } from './amiryanStone.js'
import { wall, curtain, topRail } from './assemblyFronts.js'
import { vines } from './sarmenFronts.js'
import { ac } from './amiryanWest.js'

const pine = 0x705042,
  rust = 0x854334,
  pebble = 0xb0977d,
  soot = 0x413b38,
  chalk = 0xe6dece,
  ash = 0x797677,
  lake = 0x537977,
  slate = 0x646e72,
  clay = 0xbb805c
function brace(f, a, b, x, y, d, w, c) {
  const t = (w * 0.5) / Math.hypot(x - a, y - b),
    u = (y - b) * t,
    v = (a - x) * t
  f.quad(
    [
      [a - u, b - v, d],
      [a + u, b + v, d],
      [x + u, y + v, d],
      [x - u, y - v, d],
    ],
    21,
    c,
  )
}
function zinc(f, x, y, w, d, color = ash) {
  ledge(f, x, y, d, w, 0.096, d - 0.01, color, 25)
  ledge(f, x, y - 0.088, d - 0.017, w, 0.105, 0.11, soot)
  row(Math.ceil(w / 0.2), w, (u) => band(f, u, y, d + 0.018, 0.079, 0.091, 0xaaa295), x)
  row(Math.ceil(w / 1.16), w, (u) => ledge(f, u, y - 0.16, d - 0.06, 0.077, 0.12, d - 0.081, pine), x)
}
function bars(f, x, y, w, h, seed, col = linen) {
  casement(f, x, y, w, h, 0.151, seed, col, 0x8a9092)
  row(Math.ceil(w / 0.181), w, (u) => band(f, u, y + h * 0.5, 0.241, 0.032, h + 0.038, iron), x)
  for (const s of [0.25, 0.77]) band(f, x, y + s * h, 0.25, w + 0.049, 0.033, iron)
}
function meter(f, x, y, d = 0.334) {
  ledge(f, x, y + 0.766, d - 0.06, 0.05, 1.578, 0.082, 0x966742)
  ledge(f, x, y, d, 0.42, 0.439, 0.197, 0xcb862b)
  band(f, x, y + 0.041, d + 0.02, 0.152, 0.12, 0x503b2c)
  band(f, x, y + 0.047, d + 0.03, 0.123, 0.07, 0x977f5f)
  for (let j = 0; j < 3; j++) band(f, x, y - 0.117 + j * 0.025, d + 0.034, 0.246, 0.012, 0x71503c)
}
function gate(f, x, y, w, h, color, fold = false) {
  ledge(f, x, y + h / 2, 0.119, w + 0.149, h + 0.17, 0.09, soot)
  f.panel(x, y - 0.123, y + h, 0.143, w, color, 25)
  const n = w > 1.7 ? 2 : 1
  row(
    n,
    w,
    (u, i) => {
      const span = w / n
      for (const v of [-1, 1]) {
        band(f, u + v * (span / 2 - 0.029), y + h / 2, 0.171, 0.048, h, iron)
        band(f, u, y + h / 2 + v * (h / 2 - 0.075), 0.178, span, 0.065, soot)
      }
      if (fold) {
        for (const s of sides)
          for (const t of sides)
            brace(f, u + s * span * 0.416, y + h * 0.52, u, y + h * (0.52 + 0.338 * t), 0.189, 0.046, pebble)
      } else
        row(Math.ceil(span / 0.18), span, (a) => band(f, a, y + h / 2, 0.181, 0.021, h - 0.225, 0x635955), u)
      for (const v of [0.21, 0.76])
        band(f, u + (i ? 1 : -1) * (span * 0.5 - 0.12), y + h * v, 0.195, 0.23, 0.058, iron)
    },
    x,
  )
  ledge(f, x + (n === 1 ? w * 0.32 : -0.112), y + 1.027, 0.24, 0.116, 0.178, 0.083, iron)
  band(f, x + (n === 1 ? w * 0.28 : -0.071), y + 1.071, 0.266, 0.174, 0.031, linen)
}
// Recessed joints with uneven courses along the old boundaries. Keep
// these at street height and use the shared stone atlas above.
function courses(f, x, y, w, h, seed, light = false) {
  const n = Math.max(1, Math.round(h / 0.332)),
    dy = h / n
  const cols = light
    ? [0x917969, 0xb3977d, 0x99806d, 0xaf8c70, 0x836d5d]
    : [0x75645a, 0x685b4e, 0x66564b, 0x7d6659, 0x806e5c]
  f.panel(x, y, y + h, 0.052, w, light ? 0xd0bfa0 : 0x998777, 24)
  for (let j = 0; j < n; j++) {
    let a = -w / 2
    for (let i = 0; a < w / 2; i++) {
      const t = seed + 3 * j + 7 * i
      let dx = Math.min(0.702 + 0.24 * Math.sin(t * 5.31), w / 2 - a)
      if (w / 2 - a - dx < 0.26) dx = w / 2 - a
      const l = x + a + 0.009,
        r = x + a + dx - 0.01,
        base = y + j * dy + 0.006,
        top = base + dy - 0.026,
        d = 0.071 + 0.006 * (t % 3)
      f.quad(
        [
          [l, base, d],
          [r, base + 0.011, d],
          [r - 0.008, top, d],
          [l + 0.009, top + 0.016, d],
        ],
        27,
        cols[t % cols.length],
      )
      a += dx
    }
  }
}
// Stepped masonry and the open corner porch in the 2024 Paronyan view.
function stairHouse(b, k, f, w, h, g) {
  const y = g(0),
    side = k === 6,
    main = k === 5
  wall(f, w, h, g, 0xb1a48d, 24)
  const deck = h - 2.575
  if (main) {
    courses(f, 0, y - 0.328, w, 1.57, 2)
    bars(f, -0.29, deck - 2.084, 1.169, 1.459, 3, rust)
    vines(f, -w * 0.19, y + 1.1, w * 0.44, 0.381, 5)
  } else {
    gate(f, 0, y, 0.996, 2.054, rust)
    if (side) band(f, 0, deck - 1.096, 0.121, 1.182, 1.932, 0x873f2c)
    else bars(f, 0.35, deck - 1.876, 1.137, 1.34, 4, rust)
  }
  const d = side ? 0.485 : main ? 1.153 : 0.656
  f.panel(0, deck, h, 0.079, w, soot, 21)
  curtain(f, 0, deck + 0.061, w - 0.464, 2.167, 0.172, main ? 4 : 2, 0x827771, pine)
  ledge(f, 0, deck, d, w + 0.098, 0.205, d - 0.011, pebble, 24)
  topRail(f, 0, deck + 0.113, d - 0.039, w - 0.067, 0x40494e)
  for (const s of sides) {
    ledge(f, s * (w * 0.5 - 0.092), deck + 1.43, d - 0.04, 0.083, 2.858, 0.089, 0x543834)
    if (main) ledge(f, s * 0.81, deck + 1.129, d - 0.065, 0.46, 0.21, 0.37, 0x91553b)
  }
  if (main) vines(f, 0.47, deck + 1.46, w * 0.48, d + 0.113, 3)
  zinc(f, 0, h + 0.238, w + 0.26, d + 0.681, 0x92867b)
}
function terrace(b, k, f, w, h, g) {
  const corner = b.id === 991108726,
    y = g(0),
    level = corner ? h - 2.45 : h - 1.92
  wall(f, w, h, g, corner ? 0xc5bba6 : 0x958775, corner ? 24 : 22)
  if (corner) {
    gate(f, 0, y, w - 0.39, Math.min(2.48, level - y - 0.147), 0xb9b4a6)
    curtain(f, 0, level + 0.146, w - 0.239, 2.025, 0.168, 4, 0x695952, rust)
    if (k === 1) band(f, 0.44, level + 1.393, 0.218, 1.131, 1.743, rust)
    ledge(f, 0, level + 0.361, 0.543, w, 0.768, 0.506, k === 1 ? 0x509f93 : 0xaba89d)
    for (const s of sides) ledge(f, s * (w / 2 - 0.123), level + 1.21, 0.534, 0.198, 2.383, 0.463, pebble, 22)
    if (k === 1) {
      ledge(f, 0.189, y + (h - y) * 0.573, 0.64, 0.21, (h - y) * 1.116, 0.218, 0x633e35)
      ledge(f, 0.189, h + 0.623, 0.657, 0.38, 0.31, 0.33, ash)
      vines(f, w * 0.337, h - 0.35, 1.23, 0.64, 0)
    }
  } else {
    courses(f, 0, y - 0.43, w, level - y + 0.467, 3)
    bars(f, -0.21, level + 0.333, 1.426, 1.275, 4, pine)
    vines(f, 0.2, level + 0.696, w * 0.721, 0.453, 4)
    vines(f, -0.161, h - 0.19, w * 0.907, 0.638, 3)
  }
  zinc(f, 0, h - 0.054, w + 0.18, 0.73, pine)
}
function lowEaves(b, k, f, w, h, g) {
  const y = g(0)
  wall(f, w, h, g, 0xb79e7d, 24)
  courses(f, 0, y - 0.68, w, 1.047, 1)
  bars(f, -w * 0.229, y + 0.837, 1.175, 1.458, 3, linen)
  gate(f, w * 0.284, g(w * 0.284), 1.116, 2.259, slate)
  zinc(f, 0, h - 0.096, w + 0.24, 0.813)
  ledge(f, 0, h - 0.326, 0.87, w + 0.285, 0.091, 0.104, slate)
  meter(f, -w * 0.418, y + 1.724)
  ac(f, 0.38, h - 0.813, 0.599)
  for (const t of [0.147, 0.357]) band(f, 0, y + t, 0.119, w, 0.053, 0x916e4f)
}
// Barred openings, gas box and the pale mortar joints at the turn.
function blockwork(b, k, f, w, h, g) {
  const y = g(0),
    upper = h > 5
  wall(f, w, h, g, 0x8d7f6d, 22)
  courses(f, 0, y - 0.68, w, h - y + 0.665, 5, true)
  ledge(f, 0, y + 2.547, 0.203, w, 0.105, 0.15, 0x968875)
  const n = upper ? 3 : 1
  row(n, w, (x, i) => {
    if (i !== 1) bars(f, x, y + 0.526, 1.129, 1.245, i, linen)
    else gate(f, x, g(x), 1.161, 2.173, pine)
    if (upper) bars(f, x, h - 2.417, 1.367, 1.652, i + 1, linen)
  })
  meter(f, w * 0.398, y + 1.999)
  zinc(f, 0, h - 0.031, w + 0.147, 0.548, slate)
}

// Street-level matches. The north return of 43/10 and east return of
// the low house share their neighbour's materials where hidden.
const matches = new Map([
  [1193176009, [stairHouse, 0, 5, 6]],
  [991108726, [terrace, 0, 1]],
  [1193176022, [terrace, 0, 7]],
  [470392549, [blockwork, 4, 5]],
  [1193351271, [blockwork, 5]],
  [991664972, [lowEaves, 7]],
])

// The documentary locates these materials on the lane, not at individual
// addresses. The following layouts are reconstructions. Only mapped edge
// indices, heights and the setback from the carriageway are site-specific.
// Each character is one bay. A capital marks a vine or trellis above it.
// g garage, d door, b barred window, t timber window, s blank wall.
// Upper floors use enclosed galleries (e), railings (r) or small lights (w).
const finishes = {
  apricot: [0xc1896e, 23, pine],
  sand: [0xc9b395, 24, 0x6d7476],
  grey: [0x9e9687, 24, 0x455557],
  shell: [0xd0ba9d, 22, lake],
  red: [0xab725b, 23, 0x7e4135],
  mud: [0xa18469, 24, rust],
  rock: [0x857667, 22, pine],
  lime: [0xe0d2bb, 24, slate],
}
const layouts = new Map([
  // Head of the steps through the diagonal passage
  [1193176008, ['sand', { 3: 's', 4: 'b', 5: 'td' }]],
  [381381336, ['apricot', { 2: 's/w', 4: 's/e' }]],
  [991108729, ['rock', { 1: 'B/r', 2: 'S/w' }]],
  [991108728, ['grey', { 2: 'dbsG', 3: 't' }]],
  [991108727, ['apricot', { 3: 'sgbd/wer', 4: 'db/rw' }]],
  [1195288858, ['mud', { 0: 'bD' }]],
  [1193176013, ['rock', { 2: 's' }]],
  [1193176011, ['red', { 3: 'g' }]],
  [1193176005, ['shell', { 0: 'dbb', 3: 'sb' }]],
  [1193351194, ['sand', { 1: 'dt', 2: 'gD', 3: 'bs' }]],
  [1193176004, ['lime', { 3: 'b', 4: 'stg' }]],
  [1193351190, ['rock', { 0: 's', 1: 'd', 5: 'T' }]],
  [1193176047, ['red', { 2: 'b/w' }]],
  [1193176014, ['grey', { 0: 'sg', 1: 'd' }]],
  [821353337, ['mud', { 1: 'tDg' }]],
  [1193176006, ['shell', { 0: 't', 1: 'd' }]],
  [1193176020, ['rock', { 0: 's', 1: 'Gd' }]],
  [1193227522, ['red', { 0: 'd', 1: 'b' }]],
  // The long grade and the kink in front of No. 46
  [821353340, ['sand', { 4: 'gb/er', 6: 'd/w' }]],
  [1193176054, ['lime', { 1: 'db' }]],
  [566150311, ['rock', { 1: 't/w', 4: 'sg/ew', 5: 'S/w' }]],
  [1193176049, ['shell', { 1: 'bdb', 2: 's' }]],
  [1193176000, ['grey', { 2: 'sgD', 3: 's' }]],
  [821353339, ['apricot', { 5: 'gbdB/ewr', 6: 'bs/ww' }]],
  [1193176044, ['rock', { 3: 'Tt', 5: 'td' }]],
  [1193227521, ['lime', { 4: 'g', 5: 's', 6: 'sD' }]],
  [566150313, ['grey', { 4: 'bbd/ree', 5: 't/w' }]],
  [1193227518, ['mud', { 2: 'd' }]],
  [1193175990, ['red', { 2: 'tb' }]],
  [1193227519, ['rock', { 2: 'B' }]],
  [821353342, ['lime', { 2: 's', 3: 'tDgs', 6: 'T' }]],
  [1193175991, ['rock', { 1: 'sG', 2: 'd' }]],
  [821353348, ['red', { 3: 'gS', 4: 't', 5: 'd' }]],
  [1195288830, ['grey', { 2: 'b', 3: 's' }]],
  [1193176042, ['mud', { 0: 'd', 1: 'tB' }]],
  [1193176041, ['lime', { 3: 'gg/er' }]],
  [1193227517, ['grey', { 3: 'dbs/wre' }]],
  [991108714, ['apricot', { 0: 'gd', 4: 't' }]],
  [563616296, ['rock', { 2: 'Sb/we' }]],
  // Long low frontages below Nos. 16 and 14
  [1193176038, ['shell', { 1: 'bt' }]],
  [1193176037, ['rock', { 1: 'sDs', 2: 'b' }]],
  [563700421, ['grey', { 1: 'd', 3: 't', 4: 'bBg', 5: 'ts' }]],
  [991108712, ['red', { 2: 'gb', 3: 'bD' }]],
  [821353345, ['sand', { 1: 'dbg/ew', 2: 'bs/rr' }]],
  [1193227513, ['lime', { 0: 's', 3: 'G', 4: 'd', 8: 'tt', 9: 's' }]],
  [991108724, ['grey', { 1: 'gDt', 2: 'sst' }]],
  [991108711, ['shell', { 8: 'bt/er' }]],
  [1193227415, ['red', { 1: 'd' }]],
  [1193227413, ['mud', { 4: 't', 5: 'D' }]],
  [991108710, ['lime', { 4: 'b' }]],
  [1193227411, ['rock', { 3: 'bt', 4: 'g' }]],
  [1193176033, ['apricot', { 1: 't/e', 2: 'dbs/rw' }]],
  [1193227399, ['mud', { 0: 'sb', 1: 't' }]],
  [1193227400, ['sand', { 2: 'G', 3: 'b' }]],
  [566286776, ['red', { 1: 'bbd' }]],
  [1193227401, ['lime', { 2: 'Dg', 3: 'sbt' }]],
  [566286770, ['rock', { 3: 'gtDb' }]],
  // Rustaveli junction to Kond
  [1193227553, ['shell', { 5: 'gbt/rwe' }]],
  [563700422, ['apricot', { 2: 'dbB/ee', 3: 's/w', 4: 'td/rw' }]],
  [1195288822, ['sand', { 3: 'gb', 4: 'tD' }]],
  [1193227403, ['rock', { 2: 'sdbG', 3: 'b' }]],
  [1193227405, ['lime', { 2: 'bg', 3: 'td' }]],
  [991108707, ['grey', { 2: 'tbD/rre' }]],
  [566267107, ['mud', { 0: 't/w', 3: 'bd/er', 4: 'bg/e' }]],
  [1193227404, ['apricot', { 1: 's', 2: 'g' }]],
  [563700417, ['sand', { 4: 'sbt', 5: 'gdbBt' }]],
  [1193227389, ['shell', { 0: 'b', 1: 'dgs' }]],
  [1193227551, ['lime', { 1: 'S', 2: 'd' }]],
  [991664970, ['grey', { 4: 'tb', 5: 's', 6: 'gbT' }]],
  [991664971, ['red', { 4: 'dgt/ree', 5: 's/w' }]],
  [566271987, ['sand', { 4: 'dS/wr', 5: 'b/w', 6: 's/w', 7: 'g/e', 8: 't/e' }]],
  [991629656, ['mud', { 6: 'dt' }]],
])

function laneHouse(b, k, f, w, h, g, busy) {
  const [finish, plan] = layouts.get(b.id)
  const [lower, upper] = plan[k].split('/')
  const [paint, kind, metal] = finishes[finish],
    seed = (b.id % 29) + k
  const y = g(0),
    top = upper ? h - 2.998 : h,
    bay = w / lower.length
  wall(f, w, h, g, paint, kind)
  if (b.id === 991108729) {
    // The vine turns the corner and hangs down beside the stair.
    for (let j = 0; j < 6; j++) vines(f, 0, h - 0.48 - j * 0.87, w * 0.94, 0.413 + 0.056 * j, j)
    return
  }
  const lo = Math.min(g(-w / 2), g(w / 2)) - 0.325
  if (finish === 'rock' || finish === 'shell')
    courses(
      f,
      0,
      lo,
      w,
      Math.min(top - lo - 0.06, finish === 'rock' ? 3.51 : 1.067),
      seed,
      finish === 'shell',
    )
  else f.panel(0, lo, y + 0.422 + 0.132 * (seed % 4), 0.062, w, seed % 2 ? 0x857367 : 0x887665, 22)
  row(lower.length, w, (x, i) => {
    const tile = lower[i],
      style = tile.toLowerCase(),
      door = style === 'd' || style === 'g',
      base = g(x),
      t = seed + 3 * i
    if (!busy(x, bay * 0.445)) {
      if (door) {
        const garage = style === 'g'
        const dx = Math.min(bay - 0.317, garage ? 3.419 : 1.138)
        // Bury the bottom edge into the high side of the slope.
        const bottom = Math.min(g(x - dx * 0.5), g(x + dx * 0.5))
        const lintel = Math.min(top - 0.258, base + (garage ? 2.509 : 2.184))
        gate(f, x, bottom, dx, lintel - bottom, metal, t % 3 === 1)
        if (!garage || t % 4 === 1)
          zinc(f, x, lintel + 0.171, dx + 0.26, 0.53 + 0.074 * (t % 4), t % 2 ? pine : slate)
        if (!garage && bay > 2.11) meter(f, x - 0.839, base + 1.741)
      } else if (style !== 's') {
        const width = Math.min(bay - 0.472, style === 'b' ? 1.163 : 1.617)
        const sill = Math.min(base + 0.913 + 0.066 * (t % 5), top - 1.806)
        if (style === 'b') bars(f, x, sill, width, 1.365, t, t % 3 ? chalk : pine)
        else curtain(f, x, sill, width, 1.329, 0.146, 3, t % 2 ? 0x85847c : 0xa2a09a, t % 3 ? pine : chalk)
        if (t % 5 === 1) {
          ledge(f, x, sill - 0.181, 0.374, width + 0.026, 0.215, 0.275, clay)
          row(
            6,
            width,
            (a, j) => band(f, a, sill - 0.009, 0.321, 0.167, 0.188, j % 2 ? 0x495e2f : 0x758041),
            x,
          )
        }
      }
    }
    if (tile !== style) vines(f, x, top - 0.38, bay - 0.249, 0.798, t % 6)
  })
  if (upper) {
    ledge(f, 0, top, 0.622, w + 0.071, 0.178, 0.61, pebble, 22)
    row(upper.length, w, (x, i) => {
      const span = w / upper.length,
        t = seed + i
      if (upper[i] === 'e') {
        curtain(
          f,
          x,
          top + 0.697,
          span - 0.153,
          1.94,
          0.579,
          Math.ceil(span / 0.686),
          0x838987,
          t % 2 ? metal : pine,
        )
        ledge(f, x, top + 0.389, 0.596, span - 0.012, 0.609, 0.583, t % 3 ? pine : lake, 25)
      } else if (upper[i] === 'r') {
        f.panel(x, top + 0.101, h - 0.246, 0.067, span, soot, 21)
        curtain(f, x, top + 0.201, span * 0.797, 2.261, 0.144, 4, 0x8b8174, metal)
        ledge(f, x, top, 0.811, span, 0.174, 0.785, ash)
        topRail(f, x, top + 0.095, 0.772, span - 0.083, t % 2 ? rust : soot)
        for (const s of sides)
          ledge(f, x + s * (span * 0.5 - 0.074), top + 1.442, 0.794, 0.093, 2.824, 0.094, pine)
        if (t % 2) vines(f, x, top + 2.45, span * 0.821, 0.912, t % 5)
      } else {
        casement(f, x, top + 0.693, Math.min(span - 0.448, 1.47), 1.583, 0.131, t, t % 2 ? linen : metal)
        if (t % 3 === 1 && span > 3.84) ac(f, x + 1.383, top + 1.116)
      }
    })
  }
  if (seed % 3 !== 2) {
    const edge = (w * 0.5 - 0.131) * (seed % 2 ? 1 : -1)
    ledge(f, edge, (h + g(edge)) * 0.5, 0.382, 0.104, h - g(edge) + 0.12, 0.115, slate)
    band(f, 0, top - 0.205, 0.352, w, 0.052, seed % 3 ? 0x996537 : iron)
    if (seed % 4 === 0) brace(f, edge, top - 0.2, edge * 0.39, top - 0.619, 0.388, 0.028, iron)
  }
  zinc(f, 0, h - 0.077, w + 0.131, upper ? 0.918 : 0.479 + 0.084 * (seed % 3), seed % 2 ? slate : 0x745a4c)
}

export function simeon(b, k) {
  const exact = matches.get(b.id)
  if (exact?.includes(k)) return exact[0]
  return layouts.get(b.id)?.[1][k] ? laneHouse : null
}
