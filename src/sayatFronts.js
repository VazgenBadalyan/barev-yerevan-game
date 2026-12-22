import { row, band, casement, ledge, sides, opening, balustrade, linen, iron } from './amiryanStone.js'
import { cornice, ac, lattice, dish } from './amiryanWest.js'

const plum = 0x955c55,
  rose = 0xb7816a,
  slate = 0x60524c,
  dark = 0x332a2b,
  brass = 0xb69261,
  milk = 0xd4c4a9
// One five-level central block and two lower wings. Local X increases
// towards the southeast. Allow for the steep pavement at the west end.
function bracket(f, x, y, w, deep = false) {
  const z = deep ? 1.23 : 0.89
  ledge(f, x, y, z, w, 0.19, z, plum, 0)
  ledge(f, x, y + 0.473, z - 0.012, w - 0.1, 0.816, 0.171, 0x9f6962, 0)
  ledge(f, x, y + 0.869, z + 0.035, w, 0.11, 0.23, rose)
  for (const s of sides) {
    const u = x + s * w * 0.33
    for (let j = 0; j < 3; j++) {
      const d = z * (0.94 - j * 0.22)
      ledge(f, u, y - 0.199 - 0.183 * j, d, 0.301 - 0.029 * j, 0.21, d, plum, 0)
    }
    ledge(f, x + s * (w * 0.5 - 0.119), y + 0.438, z - 0.112, 0.139, 0.871, z - 0.114, plum)
  }
}
function arcade(b, k, f, w, h, grade, busy) {
  const high = b.id === 820116224,
    left = b.id === 820116223
  const n = high ? 11 : left ? 8 : 9,
    p = (w - 0.56) / n
  const rhyolite = high ? 0xab7675 : left ? 0xba8583 : 0xb98072
  const sill = 4.93,
    loggia = 8.28,
    spring = high ? 13.77 : 12.95
  f.panel(0, Math.min(-0.68, grade(-w / 2) - 0.23, grade(w / 2) - 0.23), h, 0.036, w, rhyolite, 27)
  f.panel(0, -3.38, 1.11, 0.061, w, slate, 22)
  for (const y of [1.15, loggia - 0.19, h - 0.8]) ledge(f, 0, y, 0.202, w, 0.14, 0.21, plum, 0)
  cornice(f, w, h, 0xa76457)
  row(n, w - 0.56, (x, i) => {
    const d = grade(x),
      end = !high && (left ? i === 0 : i === n - 1)
    const door = high ? [1, 8].includes(i) : left ? i === 4 : i === 4
    const r = Math.min(0.96, p * 0.297)
    if (!busy(x, r)) {
      const lo = door ? d + 0.05 : Math.max(0.98, d + 0.48)
      opening(f, x, lo, 3.18, r, 0.886, 0.291, 0.151, door ? slate : plum, 0.2)
      if (door) {
        f.panel(x, lo, 3.16, 0.127, 2 * r - 0.067, high && i === 1 ? 0x7d241e : dark, 21)
        band(f, x, 1.071 + d, 0.163, 0.055, 0.39, brass)
        if (!high || i === 1) ledge(f, x, 3.875, 0.377, p * 0.832, 0.511, 0.39, slate, 22)
      } else {
        f.panel(x, lo + 0.04, 3.18, 0.131, r * 1.883, 0x93a5ac, 7 + (i % 4))
        if (left || high)
          row(8, 1.78 * r, (u) => band(f, u, (lo + 3.19) / 2, 0.176, 0.028, 3.154 - lo, linen), x)
        band(f, x, 2.754, 0.178, 1.93 * r, 0.052, milk)
      }
    }
    const deck = high ? [0, 2, 3, 6, 7, 9].includes(i) : [2, 6].includes(i)
    const light = i % 3 !== 1
    casement(
      f,
      x,
      sill + (deck ? 0 : 0.47),
      p * 0.452,
      deck ? 2.31 : 1.827,
      0.111,
      1 + i,
      light ? milk : 0x6e4a39,
    )
    if (deck) bracket(f, x, sill, p * 0.714, high)
    if (!high && ((!left && i === 6) || end)) ledge(f, x, sill + 2.53, 0.79, p * 0.691, 0.153, 0.76, 0x90211e)
    if (high || i === 4 || end) {
      const radius = p * 0.383
      opening(f, x, loggia, spring, radius, 1.13, 0.454, 0.203, plum, 0.379, 0x673e3b)
      for (const s of sides) ledge(f, x + s * (radius + 0.057), 10.95, 0.492, 0.237, 5.48, 0.341, rhyolite, 27)
      casement(f, x, loggia + 0.204, p * 0.47, 2.273, 0.117, i + 4, i % 3 ? milk : 0x573833)
      casement(f, x, 11.79, p * 0.51, spring - 11.85, 0.119, i, linen)
      band(f, x, 11.192, 0.228, p * 0.735, 0.332, rhyolite)
      balustrade(f, x, loggia, 0.565, p * 0.751, rhyolite, 0.664)
    } else {
      casement(f, x, loggia + 0.552, p * 0.449, 1.96, 0.105, i, light ? linen : iron)
      const r = p * 0.247
      opening(f, x, 11.71, spring, r, 0.72, 0.267, 0.125, plum)
      f.panel(x, 11.711, spring, 0.147, r * 1.848, 0xbcc2be, 6 + (i % 5))
      band(f, x, 12.38, 0.164, 0.041, 1.27, milk)
      if (i === 2 || i === 6) bracket(f, x, 11.673, p * 0.666)
    }
    if (high)
      for (const s of sides) {
        const u = x + s * 0.548
        opening(f, u, 15.818, 16.914, 0.414, 0.414, 0.22, 0.081, plum, 0.119)
        f.panel(u, 15.83, 16.917, 0.143, 0.786, 0xc1c4b8, 6 + (i % 6))
      }
    if ([0, 5, 7].includes(i)) ac(f, x + p * 0.341, i === 5 ? 10.88 : 6.91, 0.688)
    if (i === (high ? 2 : 6)) dish(f, x - 0.54, high ? 9.168 : 5.306, 0.976)
  })
  for (const s of sides) ledge(f, s * (w / 2 - 0.174), h * 0.5, 0.31, 0.291, h, 0.304, plum, 0)
}

// Each row is keyed by its own wall edge. The final columns are
// projecting stacks, infilled balconies and the treatment at pavement level.
const south = new Map([
  [217834461, [1, 11, 0xb98759, 0xa17453, [], [], 'school']],
  [217834454, [2, 13, 0xd7b47d, 0x793e34, [0, 12], [1, 11], 'ribbon']],
  [217834456, [3, 15, 0xd7b792, 0x8f705f, [2, 5, 7, 9, 12], [1, 6, 11], 'boutique']],
  [678756169, [0, 6, 0xc79363, 0x625550, [0, 2, 5], [0, 3, 4], 'dark']],
  [217834434, [2, 10, 0xa56054, 0x772d25, [1, 2, 7, 8], [4, 5, 7], 'arc']],
  [678756168, [0, 7, 0xd0bc8a, 0x817159, [2, 4, 6], [0, 3], 'house']],
  [133085784, [5, 9, 0x925f4f, 0x72413e, [1, 6, 7], [4], 'house']],
  [217810446, [0, 14, 0x976054, slate, [0, 4, 9], [10, 11], 'basement']],
  [217810447, [0, 8, 0xe0c28d, 0x9c4638, [1, 3, 6], [1, 4], 'red']],
  [802701844, [13, 12, 0xa47763, 0x694d45, [1, 4, 6, 10], [8], 'basement']],
  [217834444, [1, 5, 0xdccb96, 0x8f7959, [2], [], 'school']],
  [217834438, [2, 13, 0xa56d5b, slate, [0, 3, 6, 9, 12], [5], 'steps']],
  [217810443, [0, 6, 0xe0bd86, 0x893729, [0, 3, 5], [0, 2], 'red']],
  [488747931, [1, 5, 0xc88560, rose, [0, 2, 4], [1, 4], 'arc']],
  [217810444, [8, 14, 0xb49372, 0x805240, [3, 4, 7, 10, 11], [0, 1, 5, 7, 8, 11, 12, 13], 'steps']],
])
function widerEnd(b) {
  return Math.hypot(b.pts[1].x - b.pts[2].x, b.pts[1].z - b.pts[2].z) > 15.3
}
export function sayatStudy(b, k) {
  const id = b.id
  if (id === 217810448 && k === 0) return tower
  if (k === 0 && [820116223, 820116224, 493510221].includes(id)) return arcade
  if ((id === 325357611 || id === 1015338587) && k === 0) return low
  if ((id === 217810449 && k === 5) || (id === 217810451 && k === 0) || (id === 217810435 && k === 0))
    return inhabited
  if (south.get(id)?.[0] === k && (id !== 217834444 || widerEnd(b))) return homes
}
function glass(f, x, y, h, w, z, col, i, n = 3) {
  f.panel(x, y, y + h, z, w, 0x9cabb2, 6 + (i % 6))
  row(n, w, (u) => band(f, u - w / n / 2, y + h * 0.5, z + 0.032, 0.062, h, col), x)
  band(f, x + w / 2, y + h * 0.5, z + 0.032, 0.061, h, col)
  band(f, x, y + h * 0.77, z + 0.038, w, 0.057, col)
}
function low(b, k, f, w, h, grade, busy) {
  const red = b.id === 325357611
  f.panel(0, -1, h, 0.052, w, red ? 0x594b47 : 0xd5ab84, red ? 21 : 1)
  row(red ? 5 : 7, w - 0.16, (x, i) => {
    const y = grade(x),
      width = w / (red ? 5 : 7) - 0.28
    if (!busy(x, width / 2)) f.panel(x, y + 0.14, 3.36, 0.096, width, 0xdec7a6, 12 + (i % 8))
    if (red) {
      ledge(f, x, 1.56, 0.32, width + 0.19, 2.36, 0.31, 0x285678, 25)
      glass(f, x, 2.78, 1.66, width, 0.145, iron, i)
    } else glass(f, x, 3.775, 2.563, width, 0.146, 0x66483a, i)
  })
  if (red) {
    ledge(f, 0, 4.886, 1.063, w, 0.59, 1.06, 0xa32120)
    band(f, 0, 4.638, 1.09, w, 0.053, brass)
    f.panel(0, 5.2, h, 0.155, w, 0x614538, 25)
  } else {
    ledge(f, 0, 3.429, 0.805, w, 0.48, 0.835, 0x92634f)
    ledge(f, 0, h - 0.13, 0.38, w, 0.251, 0.395, slate)
  }
}
function homes(b, k, f, w, h, grade, busy) {
  const [, n, tone, trim, decks, closed, kind] = south.get(b.id)
  const high = kind === 'ribbon',
    rust = kind === 'red',
    boutique = kind === 'boutique'
  const lower = ['basement', 'school', 'house'].includes(kind)
  const p = (w - 0.315) / n,
    base = high ? 6.9 : lower ? 3.94 : 4.1
  const m = b.profile.floors - (high ? 2 : 1),
    step = (h - base - 0.444) / m
  f.panel(0, -2, h, 0.041, w, tone, ['red', 'school', 'boutique', 'house', 'ribbon'].includes(kind) ? 1 : 27)
  f.panel(0, -2, lower ? 1.071 : base - 0.22, 0.057, w, lower ? slate : trim, lower ? 22 : 27)
  row(n, w - 0.315, (x, i) => {
    const y = grade(x),
      d = p * 0.762
    if (!busy(x, d * 0.48)) {
      if (lower) {
        const arched = kind === 'house' && i % 3 === 0
        if (arched) opening(f, x, 0.489, 2.488, d * 0.369, 0.733, 0.304, 0.165, trim, 0.164)
        casement(
          f,
          x,
          arched ? 0.566 : 1.359,
          p * 0.491,
          arched ? 1.78 : 1.711,
          0.174,
          i,
          kind === 'school' ? 0x71452b : milk,
        )
        if (kind === 'basement') f.panel(x, y + 0.041, 1.022, 0.132, p * 0.362, slate, 9)
      } else {
        const vault = kind === 'arc'
        if (vault) opening(f, x, y + 0.056, 2.479, d * 0.453, 0.928, 0.334, 0.18, tone, 0.219)
        f.panel(
          x,
          y + 0.074,
          vault ? 2.476 : 3.131,
          0.153,
          vault ? d * 0.846 : d,
          0xdac6ae,
          12 + ((i + 3) % 9),
        )
        if (vault) band(f, x, 2.27, 0.188, d * 0.838, 0.089, iron)
        else if (boutique || kind === 'steps' || rust) {
          for (let j = 0; j < 3; j++)
            ledge(f, x, y + 0.05 + 0.117 * j, 0.872 - j * 0.226, d + 0.09, 0.116, 0.858 - j * 0.226, slate)
          ledge(f, x, 3.263, 0.373, d + 0.08, 0.354, 0.352, boutique ? 0x27344b : i % 3 === 0 ? iron : trim)
        }
      }
    }
    if (high) glass(f, x, 3.53, 2.98, p - 0.133, 0.164, iron, i)
    for (let j = 0; j < m; j++) {
      const top = base + j * step,
        seed = i + 3 * j
      const seal = closed.includes(i) && seed % 4 !== 0
      if (seal) {
        const enamel = [0xd2b895, 0x824332, 0x86847e, 0x645043][seed % 4]
        ledge(f, x, top + step * 0.49, 1.049, p * 0.946, step * 0.967, 1.047, rust ? trim : enamel, 25)
        glass(f, x, top + 0.848, step - 0.99, p * 0.906, 1.073, i % 2 ? linen : iron, seed, 4)
      } else {
        const deck = decks.includes(i) && (!rust || j > 0)
        casement(
          f,
          x,
          top + (deck ? 0.141 : 0.588),
          p * 0.461,
          step - (deck ? 0.708 : 1.136),
          0.109,
          seed,
          seed % 3 ? milk : 0x624739,
        )
        if (deck) {
          if (boutique || kind === 'arc') balustrade(f, x, top + 0.012, 1.008, p * 0.646, milk, 0.779)
          else if (rust || kind === 'steps' || kind === 'house') bracket(f, x, top, p * 0.788)
          else lattice(f, x, top, p * 0.816, 0.953, iron)
        }
      }
      if (seed % 11 === 6 && !seal) ac(f, x + p * 0.357, top + step * 0.433)
    }
  })
  ledge(f, 0, base - 0.14, 0.283, w, 0.225, 0.28, trim, 0)
  if (high) {
    for (const y of [3.453, 6.511]) ledge(f, 0, y, 0.547, w, 0.283, 0.549, 0x6a312b)
    ledge(f, 0, 4.103, 0.365, w, 0.996, 0.34, milk)
  }
  cornice(f, w, h, trim)
}

// Each digit selects a balcony treatment for one apartment bay.
// 0 open, 1 pale metal enclosure, 2 dark timber, 3 brown sheet,
// 4 full glass, 5 masonry. The distant parts of each grid are inferred.
const stacks = {
  217810449: [
    '21341252142043152',
    '31110140255132022',
    '15420042103521034',
    '04300102311510021',
    '41050100241541411',
    '12200043140522012',
    '25312031425234131',
  ],
  217810451: [
    '3145311123512',
    '2513001152215',
    '4103012054011',
    '4052102003454',
    '2403115141222',
    '1251130414111',
    '1000023100201',
  ],
  217810435: [
    '11320512',
    '01312321',
    '34420051',
    '14003500',
    '12504023',
    '01434001',
    '05134014',
    '35152131',
    '01430151',
    '35103044',
    '41442100',
  ],
}
function inhabited(b, k, f, w, h, grade, busy) {
  const frames = stacks[b.id],
    n = frames[0].length
  const p = w / n,
    step = (h - 4.383) / frames.length,
    tower = b.id === 217810435
  const concrete = tower ? 0xa87560 : b.id === 217810449 ? 0xae9674 : 0xc49e88
  f.panel(0, -2, h, 0.057, w, 0x5c5146, 21)
  row(n, w, (x, i) => {
    const y = grade(x)
    if (!busy(x, p * 0.459)) f.panel(x, y + 0.113, 3.21, 0.136, p - 0.32, 0x96a6b2, 12 + (i % 8))
    ledge(f, x, 3.442, 0.798, p - 0.023, 0.523, 0.773, [0x244681, iron, 0x498288, 0x544131][(i + b.id) % 4])
    for (let j = 0; j < frames.length; j++) {
      const id = +frames[j][i],
        a = 3.977 + j * step,
        offset = i * 13 + j * 9
      const col = [0x564a3e, 0xe0d0ae, 0x66452f, 0xa37955, 0x668083, 0xc2a37d][id]
      if (!id) {
        glass(f, x, a + 0.29, step - 0.422, p - 0.321, 0.163, offset % 2 ? iron : milk, offset)
        band(f, x, a + 0.37, 1.038, p - 0.22, 0.755, concrete)
        band(f, x, a + 0.941, 1.095, p - 0.156, 0.061, iron)
      } else {
        const z = id === 2 ? 0.773 : id === 3 ? 1.071 : 0.958
        const h0 = id === 4 ? 0.114 : 0.858
        f.panel(x, a, a + step, z, p - 0.086, col, id === 5 ? 27 : 25)
        glass(
          f,
          x,
          a + h0,
          step - h0 - 0.16,
          p - (id === 5 ? 0.721 : 0.201),
          z + 0.025,
          col,
          offset,
          2 + (offset % 4),
        )
        if (offset % 9 === 3) ac(f, x + p * 0.284, a + 0.443, z + 0.422)
      }
    }
    ledge(f, x - p * 0.5 + 0.089, 1.974, 1.006, 0.281, 4.08, 1.008, concrete, 27)
    ledge(f, x - p * 0.5 + 0.089, (h + 3.99) * 0.5, 1.155, 0.233, h - 3.99, 1.12, concrete, 27)
  })
  for (let j = 0; j <= frames.length; j++) ledge(f, 0, 3.977 + j * step, 1.118, w, 0.191, 1.132, concrete)
  ledge(f, 0, h - 0.127, 1.288, w, 0.252, 1.292, concrete)
}

function tower(b, k, f, w, h, grade, busy) {
  f.panel(0, -2, h, 0.037, w, 0xaf8069, 27)
  const u = w * 0.194,
    span = w * 0.597
  ledge(f, u, h / 2, 1.207, span, h, 1.199, 0xbf9178, 27)
  const step = (h - 4.384) / 11
  for (let j = 0; j < 11; j++) {
    const a = 3.985 + j * step
    row(
      4,
      span,
      (x, i) => {
        f.panel(x, a, a + step, 1.228, span * 0.183, 0x846453, 21)
        glass(f, x, a + 0.395, step - 0.596, span * 0.15, 1.302, 0xc9b398, i + j, 2)
      },
      u,
    )
    const x = -w * 0.3
    glass(f, x, a + 0.105, step - 0.364, w * 0.375, 0.136, linen, j, 5)
    ledge(f, x, a, 0.953, w * 0.39, 0.198, 0.919, milk)
    ledge(f, x, a + 0.42, 0.915, w * 0.38, 0.779, 0.172, [0xb19156, 0xb0503d, 0x977e70, 0xad7960][j % 4])
    if (j % 4 === 2) ac(f, x - 1.722, a + 0.479, 1.309)
  }
  row(4, w, (x, i) => {
    if (!busy(x, w * 0.108)) f.panel(x, grade(x) + 0.061, 3.345, 1.243, w * 0.23, 0xb7a993, 12 + i)
  })
  ledge(f, 0, h - 0.151, 1.441, w, 0.264, 1.412, slate)
}
