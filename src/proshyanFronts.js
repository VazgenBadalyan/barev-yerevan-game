// Proshyan's two pavements. All units are local metres with positive depth
// towards the street. Open terraces have a separate back plane, fascia and
// supports so they read in motion, even on the downhill side of a house.
import { band, ledge, casement, row, sides, opening, iron, linen, balustrade } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
import { vines } from './sarmenFronts.js'

const red = 0xa04130,
  zinc = 0x7c786e,
  walnut = 0x6b4938,
  buff = 0xdabc95,
  slate = 0x414342
function face(f, w, h, g, c, kind = 1) {
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.43, h, 0.027, w, c, kind, 0.93)
  ledge(f, 0, h - 0.092, 0.36, w + 0.06, 0.183, 0.36, slate)
}
function rail(f, x, y, z, w, c = iron) {
  row(Math.ceil(w / 0.19), w, (u) => band(f, u, y + 0.46, z, 0.036, 0.91, c), x)
  for (const v of [0.14, 0.78, 0.937]) band(f, x, y + v, z + 0.02, w, 0.055, c)
  for (const s of sides) {
    const u = x + (s * w) / 2
    ledge(f, u, y + 0.48, z + 0.03, 0.065, 0.954, 0.07, c)
    ledge(f, u, y + 0.94, z, 0.072, 0.055, z, c)
  }
}
function terrace(f, x, y, w, top, columns, paint, z = 1.02) {
  f.panel(x, y, top - 0.07, 0.058, w, 0x403a37, 21, 0.62)
  for (let i = 0; i <= columns; i++) {
    const u = x + (w - 0.186) * (i / columns - 0.5)
    ledge(f, u, (y + top) / 2, z - 0.14, 0.182, top - y, 0.217, paint)
  }
  ledge(f, x, y + 0.035, z, w, 0.19, z, paint)
  ledge(f, x, top - 0.15, z + 0.17, w + 0.14, 0.23, z + 0.17, paint)
  band(f, x, top - 0.073, z + 0.184, w + 0.17, 0.085, iron)
  rail(f, x, y, z, w - 0.062)
}
function shutter(f, x, y, w, h, col) {
  ledge(f, x, y + h / 2, 0.133, w + 0.15, h + 0.18, 0.13, iron)
  f.panel(x, y, y + h, 0.143, w, col, 21)
  row(Math.floor(w / 0.28), w, (u) => band(f, u, y + h / 2, 0.155, 0.024, h, slate), x)
  band(f, x, y + h - 0.18, 0.18, w, 0.099, iron)
  for (const s of sides) band(f, x + s * 0.109, y + 1.1, 0.19, 0.057, 0.32, linen)
}
function drip(f, x, y, w, z, tone) {
  const p = (u) => [u, y, z],
    q = (u) => [u, y + 0.334, 0.049],
    a = x - w / 2,
    b = a + w
  f.quad([p(a), p(b), q(b), q(a)], 21, tone)
  row(
    Math.ceil(w / 0.43),
    w,
    (u) => f.quad([p(u), p(u + 0.042), [u + 0.042, y + 0.383, 0.042], [u, y + 0.383, 0.042]], 21, 0x785343),
    x,
  )
  ledge(f, x, y - 0.049, z + 0.04, w + 0.043, 0.106, 0.134, tone)
}
function shop(f, x, y, w, head, frame, door = false, kind = 13) {
  const a = y + (door ? 0.04 : 0.48),
    h = head - a
  f.panel(x, a - 0.034, head + 0.05, 0.066, w, iron, 21)
  f.panel(x, a + 0.081, head - 0.067, 0.087, w - 0.139, 0xffead2, kind, 0.85)
  for (const u of [-0.48, 0.15, 0.48]) band(f, x + w * u, a + h / 2, 0.121, 0.083, h, frame)
  band(f, x, head - 0.38, 0.129, w, 0.066, frame)
  if (door) band(f, x + 0.15 * w - 0.097, a + 1.25, 0.161, 0.05, 0.423, linen)
}
function landing(f, x, y, w, col) {
  for (let i = 0; i < 5; i++) {
    const z = 0.25 + i * 0.237,
      ht = 0.84 - i * 0.168
    ledge(f, x, y + ht / 2 - 0.13, z, w, ht + 0.26, 0.253, col, 22)
    band(f, x, y + ht - 0.03, z + 0.013, w, 0.054, 0xe1d4bb)
  }
}
// Stepped garages, occupied flats and a dark open terrace on 5/1.
function northHouse(b, k, f, w, h, g, busy) {
  face(f, w, h, g, 0xb5826d)
  terrace(f, 0, h - 2.73, w, h, 3, slate, 1.23)
  for (const y of [h - 8.49, h - 5.63]) {
    row(4, w - 0.49, (x, i) => {
      casement(f, x, y + 0.631, i === 2 ? 1.12 : 1.59, 1.68, 0.066, i + Math.round(y), i % 2 ? linen : walnut)
      if (i === 0 || i === 3) {
        ledge(f, x, y + 0.145, 1.02, 2.31, 0.164, 1.02, 0x887362)
        rail(f, x, y + 0.21, 0.995, 2.2)
      }
    })
  }
  ac(f, -w * 0.22, h - 6.29)
  ac(f, w * 0.195, h - 6.42)
  row(3, w - 0.36, (x, i) => {
    if (!busy(x, 1.59)) shutter(f, x, g(x), w / 3 - 0.34, h - 8.71 - g(x), i === 2 ? 0x39716b : 0x818081)
    drip(f, x, h - 8.62, w / 3 - 0.056, 1.17, i === 0 ? 0x884833 : red)
  })
}
// Houses below the old garage line. A long paired row with fanlights and
// small split units gives way to two unrelated rough-masonry balcony houses.
function fans(b, k, f, w, h, g, busy) {
  face(f, w, h, g, 0xc29a7d)
  const y = h - 3.43
  row(3, w - 0.52, (x, i) => {
    const r = i === 1 ? 1.04 : 0.82
    opening(f, x, y + 0.504, y + 1.863, r, 0.851, 0.265, 0.152, buff, 0.174)
    for (const u of [-0.68, 0, 0.68]) {
      const t = x + u * r
      f.quad(
        [
          [x - 0.04, y + 1.811, 0.155],
          [x + 0.04, y + 1.811, 0.155],
          [t + 0.04, y + 2.72 - 0.446 * u * u, 0.155],
          [t - 0.04, y + 2.72 - 0.446 * u * u, 0.155],
        ],
        21,
        linen,
      )
    }
    band(f, x, y + 1.826, 0.162, r * 2, 0.069, linen)
    band(f, x, y + 1.172, 0.168, 0.071, 1.36, linen)
    casement(f, x, y - 2.49, 1.614, 1.84, 0.063, i + 1, linen)
    if (!busy(x, 1.18)) shop(f, x, g(x), w / 3 - 0.375, y - 3.34, walnut, i === 1)
  })
  ac(f, -w * 0.179, y - 2.27)
  drip(f, 0, y - 3.28, w, 1.17, red)
}
function mason(b, k, f, w, h, g, busy) {
  const twin = b.id === 542284846,
    split = h - 2.93
  face(f, w, h, g, twin ? 0xa07d62 : 0x946d59, 22)
  f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.18, split, 0.039, w, twin ? 0x80695a : 0x87827b, 24)
  for (const y of [split, split - 2.89])
    row(4, w - 0.243, (x, i) => {
      const porch = y === split && (twin ? i === 0 || i === 3 : i === 2)
      casement(
        f,
        x,
        y + (porch ? 0.225 : 0.712),
        porch ? 1.46 : 1.192,
        porch ? 2.217 : 1.56,
        0.056,
        7 + i + (porch ? 2 : 0),
        i === 2 ? walnut : linen,
      )
      if (porch) {
        ledge(f, x, y + 0.093, 1.116, 2.39, 0.187, 1.116, 0xb99d83)
        if (twin) balustrade(f, x, y + 0.237, 1.033, 2.183, buff)
        else rail(f, x, y + 0.173, 1.088, 2.37, walnut)
      }
    })
  ac(f, -w * 0.133, split - 1.02)
  if (twin && !busy(w * 0.241, 1.91)) {
    shutter(f, w * 0.241, g(w * 0.241), w * 0.429, 2.199, 0x737373)
    drip(f, w * 0.241, g(w * 0.241) + 2.323, w * 0.47, 0.938, 0x765e4c)
  } else if (!twin) {
    for (const s of sides) casement(f, s * w * 0.258, split - 4.89, 1.03, 0.755, 0.088, 1, walnut)
  }
}
// The bakery and grill already have working counters, signs and food props.
// Never put ground-floor windows or railings through their interaction space.
function kitchens(b, k, f, w, h, g) {
  const oven = b.id === 542284849,
    y = g(0) + (oven ? 4.12 : 4.52)
  face(f, w, h, g, oven ? 0xb2947e : 0xd39c67, 24)
  if (oven) {
    row(3, w, (x, i) => casement(f, x, h - 2.28, 1.151, 1.66, 0.105, i, walnut))
    ledge(f, 0, y + 0.16, 1.81, w + 0.024, 0.18, 1.81, 0x414737)
    vines(f, 0, y + 0.24, w, 1.92, 21)
  } else {
    ledge(f, 0, h - 0.172, 0.736, w + 0.229, 0.312, 0.73, red)
    row(3, w, (x, i) => casement(f, x, h - 2.88, 1.28, 1.765, 0.137, i, walnut))
    drip(f, 0, y + 0.052, w, 1.666, red)
    ac(f, w * 0.369, y + 0.942)
  }
}
function creamHouse(b, k, f, w, h, g, busy) {
  const shell = 0xe5ca98,
    step = h - 2.65
  face(f, w, h, g, shell, 24)
  terrace(f, 0, step, w, h, 3, shell)
  band(f, 0, h - 0.141, 1.218, w + 0.16, 0.214, red)
  for (let j = 1; j <= 2; j++) {
    const y = step - 3.154 * j
    for (const i of [-0.349, -0.137, 0.23, 0.37]) {
      const tall = i > 0
      casement(
        f,
        i * w,
        y + (tall ? 0.135 : 0.742),
        tall ? 0.89 : 1.37,
        tall ? 2.86 : 1.695,
        0.065,
        j,
        walnut,
        0x69564a,
      )
    }
    if (j === 1) ledge(f, -0.243 * w, y + 0.56, 0.691, 0.465 * w, 1.079, 0.69, shell)
  }
  const bottom = step - 6.308
  ledge(f, -w * 0.162, bottom, 0.817, w * 0.678, 0.225, 0.817, shell)
  if (!busy(-0.04 * w, 0.94)) shutter(f, -0.04 * w, g(0), 1.689, 2.441, 0x873e29)
  if (!busy(-0.359 * w, 0.712)) casement(f, -0.359 * w, bottom - 2.214, 1.3, 1.73, 0.074, 4, walnut)
}
function vineHouse(b, k, f, w, h, g, busy) {
  face(f, w, h, g, 0x906b59, 22)
  const y = h - 3.036
  opening(f, 0, y + 0.17, y + 1.29, 0.849, 0.79, 0.213, 0.159, 0xb68c72)
  band(f, 0, y + 1.347, 0.115, 1.633, 0.079, linen)
  for (const s of sides) {
    const x = w * s * 0.317
    casement(f, x, y + 0.51, 1.302, 1.52, 0.085, 9, walnut)
    if (!busy(x, 1.25)) shutter(f, x, g(x), 2.44, 2.36, s === 1 ? 0x31594b : 0x88847d)
    ledge(f, s * w * 0.451, (g(x) + y) / 2, 1.12, 0.084, y - g(x), 0.081, walnut)
  }
  ledge(f, 0, y, 1.28, w, 0.148, 1.2, walnut)
  vines(f, 0, y + 0.064, w, 1.411, 25)
}
function splitShop(b, k, f, w, h, g, busy) {
  const y = h - 2.527,
    deck = y - 3.12
  face(f, w, h, g, 0xb38963, 24)
  f.panel(-w * 0.24, g(0) - 0.39, y, 0.041, w * 0.52, 0xca552f, 24)
  terrace(f, -w * 0.24, y, w * 0.52, h, 4, slate, 1.167)
  terrace(f, w * 0.26, y, w * 0.48, h, 2, 0x6c5548, 1.31)
  row(4, w * 0.496, (x, i) => casement(f, x, deck + 0.636, 1.03, 1.85, 0.085, i, linen), -w * 0.242)
  ac(f, -w * 0.072, deck + 2.241)
  ledge(f, w * 0.26, deck + 1.501, 0.736, w * 0.48, 3, 0.723, 0x77503b)
  row(
    7,
    w * 0.466,
    (x, i) => {
      f.panel(x, deck + 0.27, y - 0.364, 0.763, w * 0.065, i % 3 ? 0xc2c8c0 : 0xacc051, i % 3 ? 9 : 21)
      band(f, x + w * 0.032, deck + 1.47, 0.784, 0.051, 2.44, linen)
    },
    w * 0.26,
  )
  ledge(f, 0, deck, 1.091, w, 0.194, 1.091, 0x865333)
  row(6, w, (x, i) => {
    if (busy(x, w / 13)) return
    if (i === 0) shutter(f, x, g(x), 2.612, 2.284, buff)
    else shop(f, x, g(x), w / 6 - 0.286, deck - 0.474, linen, i === 2 || i === 4, 12 + (i % 3))
  })
}
// The pairs of projecting verandas sit above retaining walls. Let only
// the gates follow grade. The balcony floors stay horizontal between bays.
function lower(b, k, f, w, h, g, busy) {
  const tower = b.id === 542284859,
    white = b.id === 542284858 && k === 0
  const top = h - 3.06,
    mid = top - 3.037,
    low = Math.min(g(-w / 2), g(w / 2))
  face(f, w, h, g, tower ? 0xbf905b : white ? 0xc4a385 : 0x9d7763, 22)
  if (white || tower) {
    f.panel(0, low - 0.27, mid, 0.061, w, 0x76594f, 22)
    f.panel(0, mid, top, 0.062, w, white ? 0xe8e3d4 : 0x906553, white ? 24 : 1)
    for (const s of sides) casement(f, s * w * 0.224, top + 0.65, 1.397, 1.596, 0.067, s + 2, walnut)
    if (white) {
      ledge(f, 0, mid + 0.16, 1.103, w, 0.27, 1.103, walnut)
      for (const s of sides) {
        casement(f, s * w * 0.211, mid + 0.34, s < 0 ? 2.31 : 1.124, 2.045, 0.098, 7, walnut)
        if (!busy(s * w * 0.251, 0.86)) shutter(f, s * w * 0.251, g(s * w * 0.251), 1.38, 2.31, walnut)
      }
      row(4, w, (x) => ledge(f, x, mid + 0.691, 1.106, w / 4 - 0.076, 0.872, 0.143, linen))
      band(f, 0, mid + 1.13, 1.148, w, 0.072, walnut)
      drip(f, 0, top - 0.23, w, 1.32, 0x716359)
    } else {
      terrace(f, -w * 0.235, top, 0.526 * w, h, 2, walnut)
      row(3, w, (x, i) => casement(f, x, mid + 0.527, 1.324, 1.86, 0.113, i, walnut))
      ledge(f, -w * 0.148, mid + 0.123, 1.05, w * 0.689, 0.18, 1.05, 0x796655)
      rail(f, -w * 0.148, mid + 0.21, 1.047, w * 0.68, 0x8f897d)
      vines(f, 0, mid - 0.96, w, 0.677, 29)
    }
  } else {
    row(5, w, (x, i) => {
      casement(f, x, top + 0.571, i === 2 ? 1.631 : 1.157, 1.72, 0.061, i, walnut)
      if (i === 4 || i === 0) band(f, x, top + 0.834, 0.132, 1.05, 1.15, 0x876755)
    })
    f.panel(0, low - 0.19, top - 0.148, 0.093, w, 0x716357, 22)
    for (const x of [-w * 0.309, w * 0.121]) {
      band(f, x, top - 1.389, 0.123, 1.24, 1.81, walnut)
      band(f, x, top - 1.389, 0.142, 1.115, 1.678, slate)
      band(f, x, top - 1.389, 0.153, 0.074, 1.68, zinc)
    }
    drip(f, 0, h - 0.236, w, 0.859, 0x6b5745)
    vines(f, w * 0.254, top - 0.42, w * 0.411, 0.834, 27)
  }
}
function steps(b, k, f, w, h, g, busy) {
  const upper = b.id === 542284855,
    base = h - 5.536
  face(f, w, h, g, upper ? 0x9c775d : 0x8c7763, 22)
  for (const y of [base, base + 2.776])
    for (const s of sides) {
      const x = w * s * 0.218
      casement(f, x, y + 0.599, 1.196, 1.664, 0.081, 4, walnut)
      if (s === -1) band(f, x - 0.47, y + 1.43, 0.147, 0.17, 1.62, 0x5a3f36)
    }
  if (upper) {
    ledge(f, 0, base, 0.526, w, 0.256, 0.524, 0xc3b095)
    for (const s of sides)
      if (!busy(s * w * 0.214, w * 0.18))
        shop(f, s * w * 0.214, g(s * w * 0.214), w * 0.413, base - 0.17, iron, s === -1, 15)
  } else {
    f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.17, base + 0.907, 0.148, w, 0x574739, 22)
    vines(f, -w * 0.176, base + 2.23, w * 0.593, 1.12, 37)
  }
}
function lastShops(b, k, f, w, h, g, busy) {
  const taxi = b.id === 542284854,
    lilac = b.id === 542284857
  face(f, w, h, g, taxi ? 0xd3cfc1 : lilac ? 0x96675e : 0xb58972, 24)
  if (lilac) {
    for (const s of sides) {
      const x = s * w * 0.231
      casement(f, x, h - 2.794, 1.519, 1.74, 0.087, 7, linen)
      row(7, 1.55, (u) => band(f, u, h - 1.973, 0.177, 0.043, 1.658, linen), x)
      band(f, x, h - 1.761, 0.189, 1.539, 0.042, linen)
    }
    vines(f, -w * 0.231, h - 0.145, w * 0.498, 0.727, 41)
    f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.287, h - 3.27, 0.083, w, 0x705952, 22)
    return
  }
  const y = h - 2.768
  if (taxi) {
    terrace(f, 0, y, w, h, 3, zinc, 1.112)
    row(3, w, (x, i) => casement(f, x, y - 1.93, 1.123, 1.57, 0.066, i, linen))
    ledge(f, 0, y - 2.572, 0.446, w, 0.156, 0.446, slate)
  } else {
    row(3, w, (x, i) => casement(f, x, y + 0.371, 1.23, 1.63, 0.094, i, walnut))
    vines(f, 0, y + 0.754, w, 1.12, 47)
    drip(f, 0, y - 0.803, w, 1.12, red)
  }
  row(3, w, (x, i) => {
    if (busy(x, w / 7)) return
    if (taxi && i === 1) shutter(f, x, g(x), w / 3 - 0.196, y - 2.798 - g(x), zinc)
    else shop(f, x, g(x), w / 3 - 0.125, taxi ? y - 2.816 : y - 1.052, slate, i === 0, 14 + i)
  })
}
// Opposite the market row. Three different widths of outriggers and
// closed-in galleries, staggered cellar lights and white security grilles.
function pinkFlats(b, k, f, w, h, g) {
  face(f, w, h, g, 0xc88f7b)
  const n = 24,
    span = w / n
  row(n, w, (x, i) => {
    const foot = g(x)
    for (let j = 0; j < 4; j++) {
      const y = h - 3.21 * (4 - j),
        bay = [1, 4, 7, 9, 12, 15, 18, 22].includes(i) && j > 0
      if (bay && (i === 18 || (i === 12 && j === 2))) {
        ledge(f, x, y + 1.566, 1.083, span - 0.185, 3.112, 1.083, i === 12 ? 0xd8cdbb : 0xb08b79)
        row(
          3,
          span - 0.364,
          (u, l) => f.panel(u, y + 0.914, y + 2.79, 1.096, (span - 0.401) / 3 - 0.047, 0xb7c1c1, 7 + l, 0.74),
          x,
        )
      } else {
        const sill = y + (bay ? 0.18 : 0.743)
        casement(
          f,
          x,
          sill,
          bay ? 1.37 : 1.484,
          bay ? 2.325 : 1.762,
          0.065,
          i + j,
          (i + 3 * j) % 4 === 2 ? walnut : linen,
        )
        if (bay) {
          ledge(f, x, y + 0.083, 0.982, 2.056, 0.189, 0.982, 0xa17163)
          rail(f, x, y + 0.192, 0.955, 1.992, [walnut, iron, zinc, 0x496069][(i + j) % 4])
        }
        if (!j) {
          row(7, 1.547, (u) => band(f, u, sill + 0.904, 0.164, 0.043, 1.786, slate), x)
          band(f, x, sill + 1.26, 0.173, 1.54, 0.038, slate)
        }
      }
      if ((i * 3 + j * 5) % 13 === 1) ac(f, x + 1.027, y + 0.438)
      if ((i === 3 || i === 19) && j === 2) dish(f, x - 1.014, y + 1.31, 0.577)
    }
    const y = h - 12.84
    if (y - foot > 1.35) {
      if (i === 11 || i === 18) shutter(f, x, foot, 1.427, Math.min(2.641, y - foot - 0.117), 0x834734)
      else casement(f, x, y - 1.203, 1.346, 0.738, 0.079, i, walnut)
    }
    if (i % 5 === 0) ledge(f, x + span * 0.446, (foot + h) / 2, 0.223, 0.112, h - foot, 0.172, zinc)
  })
}
function ochre(b, k, f, w, h, g, busy) {
  const main = k === 10,
    y = h - 4 * 3.104
  face(f, w, h, g, 0xe3a266, 24)
  row(main ? 4 : 2, w, (x, i) => {
    const pitch = w / (main ? 4 : 2)
    if (!busy(x, pitch * 0.389)) shop(f, x, g(x), pitch - 0.402, y - 0.209, 0x4d4132, i === 1)
    ledge(f, x + pitch * 0.451, (y + g(x)) / 2, 0.705, 0.27, y - g(x), 0.699, 0xce8551)
    for (let j = 0; j < 4; j++) {
      const q = y + j * 3.104
      if (!main || i === 3) {
        if ((j + i) % 3 === 1) casement(f, x, q + 0.593, 1.93, 1.861, 0.097, j, walnut)
        else {
          f.panel(x, q + 0.08, q + 2.946, 0.071, pitch - 0.097, 0x624131, 21)
          ledge(f, x, q + 0.522, 1.052, pitch - 0.08, 1.037, 1.052, 0xdd9656, 24)
        }
      } else {
        const count = i === 1 ? 3 : 2
        row(
          count,
          pitch - 0.542,
          (u) => f.panel(u, q + 0.58, q + 2.598, 0.103, (pitch - 0.892) / count, 0x987b66, 7 + i, 0.791),
          x,
        )
        ledge(f, x, q + 0.514, 0.319, pitch - 0.285, 0.145, 0.319, 0xbf7445)
      }
    }
  })
  ledge(f, 0, y, 0.955, w, 0.299, 0.955, 0xdd9656)
}
function greenRow(b, k, f, w, h, g, busy) {
  const pharmacy = b.id === 563601595,
    arch = b.id === 563601593,
    front = pharmacy ? 0x427161 : 0x315b55
  face(f, w, h, g, pharmacy ? 0xc8a484 : 0x637374, arch ? 24 : 22)
  if (arch) {
    const x = -w * 0.204,
      r = 2.246
    opening(f, x, g(x), 2.133, r, 2.08, 0.312, 0.369, 0x4f5454, 0.229, 0x211d20)
    ledge(f, x, 4.98, 0.364, 5.594, 0.272, 0.366, 0x4f5454)
    f.panel(x, 5.133, h - 0.193, 0.06, 5.491, 0x707264, 22)
    for (const s of sides) band(f, x + s * (r + 0.098), 1.752, 0.329, 0.322, 0.49, 0xebb544)
    const u = w * 0.236
    shutter(f, u, g(u), 3.07, 2.681, 0x493d31)
    casement(f, u, h - 2.511, 2.55, 1.726, 0.096, 2, linen)
    drip(f, u, h - 0.351, w * 0.466, 0.989, zinc)
  } else {
    row(3, w, (x, i) => {
      if (busy(x, w * 0.138)) return
      if (i === 1) shop(f, x, g(x), 1.784, 2.776, front, true)
      else casement(f, x, 0.751, 1.481, 1.657, 0.113, i, front)
    })
    drip(f, 0, h - 0.488, w, 1.027, pharmacy ? red : 0x395653)
    ac(f, w * 0.324, 2.985)
  }
}
function paleOffice(b, k, f, w, h, g, busy) {
  const y = h - 6.963
  face(f, w, h, g, 0xd8d6c9, 24)
  if (k === 3) {
    for (let i = 0; i < 4; i++) band(f, w * (i * 0.237 - 0.368), h - 0.463, 0.046, 1.29, 0.433, slate)
    return
  }
  row(5, w, (x, i) => {
    if (!busy(x, 1.142)) shop(f, x, g(x), w / 5 - 0.384, y - 0.176, slate, i === 3, 9)
    for (const v of [y + 0.686, y + 4.173]) casement(f, x, v, 1.627, 2.031, 0.086, i, zinc)
  })
  for (const s of [-0.002, 0.271, 0.462]) ledge(f, w * s, h / 2, 0.958, 0.489, h, 0.941, 0xc0b9a7, 24)
  vines(f, -0.351 * w, y + 0.19, w * 0.3, 1.086, 17)
  ledge(f, 0, h - 0.116, 1.064, w, 0.237, 1.064, 0xe1ded7)
}
function lowGlass(b, k, f, w, h, g, busy) {
  const narrow = b.id === 563601580
  face(f, w, h, g, 0xe6d9c7, 24)
  if (narrow) {
    f.panel(0, 2.916, h - 0.56, 0.063, w - 0.87, 0x453942, 10, 0.54)
    for (const s of sides)
      if (!busy(s * w * 0.204, 1.29)) shop(f, s * w * 0.204, g(s * w * 0.204), 2.51, 2.535, iron, s > 0, 9)
    ledge(f, 0, h - 0.22, 0.588, w, 0.406, 0.588, buff)
  } else {
    const x = w * 0.143
    ledge(f, x, h * 0.501, 0.488, 1.65, h, 0.488, 0x654839)
    band(f, x, h * 0.816, 0.503, 1.176, 0.633, 0xc2a45d)
    for (const s of sides) {
      const l = s < 0 ? w * 0.643 - 0.924 : w * 0.357 - 0.924,
        u = s < 0 ? -w * 0.5 + l / 2 : w * 0.5 - l / 2
      f.panel(u, 1.746, h - 0.347, 0.106, l - 0.221, 0x978673, 10, 0.79)
      drip(f, u, h - 0.381, l, 1.075, 0xc4b7ad)
    }
  }
}
function goldOffice(b, k, f, w, h, g, busy) {
  const buff = 0xe1c18b,
    glass = 0x40343d
  face(f, w, h, g, buff, 24)
  if (k === 7) {
    for (let j = 0; j < 3; j++) band(f, 0, h - 1.32 - j * 3.29, 0.067, w * 0.46, 0.467, iron)
    return
  }
  const x = -w * 0.299,
    span = w * 0.51
  row(
    4,
    span,
    (u, i) => {
      const width = span / 4 - 0.342,
        foot = g(u)
      ledge(f, u, (foot + h) / 2, 0.279, width, h - foot, 0.246, buff)
      f.panel(u, foot - 0.189, h - 0.331, 0.312, width - 0.246, glass, 21)
      row(
        3,
        width - 0.29,
        (a, j) => {
          f.panel(
            a,
            foot + 0.103,
            h - 0.402,
            0.338,
            (width - 0.36) / 3 - 0.028,
            0x85707a,
            6 + ((i + j) % 5),
            0.633,
          )
          if (i + j === 3) ledge(f, a, h - 2.367, 0.514, 0.822, 0.676, 0.163, 0x61534a)
        },
        u,
      )
      for (let n = 1; n <= 6; n++) band(f, u, foot + (n * (h - foot)) / 7, 0.369, width - 0.221, 0.037, iron)
    },
    w * 0.197,
  )
  for (let i = 0; i < 39; i++) band(f, x, h - 0.339 - i * 0.241, 0.059, w * 0.39, 0.029, 0xae8c60)
  const y = g(x)
  if (!busy(x, 2.147)) {
    landing(f, x, y, 5.21, zinc)
    f.panel(x, y + 0.803, 6.693, 0.062, 6.985, 0x40313a, 21)
    shop(f, x, y + 0.84, 3.333, 4.416, iron, true, 9)
    for (const s of sides) ledge(f, x + s * 2.176, (y + 5.586) / 2, 0.746, 0.588, 5.586 - y, 0.737, buff)
    ledge(f, x, 5.344, 0.758, 4.94, 0.744, 0.744, buff)
    f.panel(x, 6.444, 8.238, 0.094, 6.985, 0x523e44, 10)
    ledge(f, x, 8.609, 0.756, w * 0.344, 0.544, 0.724, buff)
  }
}
function archRow(b, k, f, w, h, g) {
  face(f, w, h, g, 0xb79580, 1)
  const n = Math.max(2, Math.round(w / 3.152))
  row(n, w, (x, i) => {
    const lo = g(x) + (i === 0 ? 0.219 : 0.122)
    opening(f, x, lo, h - 1.381, 1.054, 0.949, 0.237, 0.15, buff, 0.159)
    if (i > 0) band(f, x, h - 1.391, 0.162, 2.04, 0.064, linen)
    if (i === 0) ledge(f, x, g(x) + 0.069, 0.524, 2.256, 0.204, 0.517, 0xbba898)
  })
  ledge(f, 0, h - 0.216, 0.558, w, 0.19, 0.558, 0x803e30)
}
// Continue the finish around the visible returns. Otherwise the default
// shop windows wrap round the corners and cut through the terrace line.
// The courtyard elevations beyond these short returns are left intact.
const returns = new Map([
  [542284842, [0xb5826d, 1, 0, 2]],
  [785697911, [0x946d59, 22, 0, 2]],
  [542284846, [0x967967, 22, 0, 2]],
  [542284847, [0x9c846c, 22, 1, 5]],
  [542284848, [0xd39c67, 24, 1, 9]],
  [542284849, [0xb2947e, 24, 1, 3]],
  [542284862, [0xe5ca98, 24, 1, 3]],
  [542284861, [0x906b59, 22, 1, 3]],
  [542284860, [0xb38963, 24, 1, 3]],
  [542284859, [0xbf905b, 22, 1, 3]],
  [542284854, [0xd3cfc1, 24, 1, 3]],
])
function sideWall(b, k, f, w, h, g, busy) {
  const { id } = b,
    [tone, kind] = returns.get(id),
    cream = id === 542284862
  face(f, w, h, g, tone, kind)
  const cap = cream || id === 542284848 ? red : slate
  ledge(f, 0, h - 0.135, 0.406, w, 0.191, 0.38, cap)
  const x = (k === 1 ? -0.5 : 0.5) * (w - 0.52),
    bottom = g(x)
  ledge(f, x, (h + bottom - 0.191) / 2, 0.134, 0.108, h - bottom - 0.191, 0.105, zinc)
  if (cream) {
    row(5, w - 0.514, (u, i) => {
      f.panel(u, h - 2.12, h - 0.688, 0.064, 1.231, 0x675447, 9, 0.617)
      if (i === 2 || i === 3) casement(f, u, h - 7.091, 0.958, 1.769, 0.069, 3, walnut)
    })
    band(f, 0, h - 2.731, 0.093, w, 0.124, 0xccae88)
    return
  }
  const n = Math.max(2, Math.floor(w / 3.363)),
    deck = id === 542284860 || id === 542284842 || id === 542284854
  if (deck) {
    f.panel(0, h - 2.462, h - 0.261, 0.072, w - 0.326, 0x473a33, 21, 0.64)
    row(n, w, (u) => ledge(f, u, h - 1.354, 0.197, 0.124, 2.331, 0.167, iron))
    band(f, 0, h - 1.816, 0.139, w, 0.109, iron)
    ledge(f, 0, h - 2.397, 0.247, w, 0.185, 0.247, tone)
  }
  const y = h - (deck ? 4.92 : 2.48)
  row(n, w - 0.384, (u, i) => {
    if ((i === 0 && k === 1) || (i === n - 1 && k !== 1)) return
    casement(f, u, y, 1.283, 1.673, 0.064, i + k, i % 2 ? linen : walnut)
    if (!busy(u, 0.79) && i % 2 === 1 && y - g(u) > 4.456)
      casement(f, u, y - 2.842, 1.137, 1.531, 0.065, i, walnut)
  })
  if (id === 542284846 || id === 785697911)
    f.panel(0, Math.min(g(-w / 2), g(w / 2)) - 0.32, y - 3.068, 0.067, w, 0x71675e, 22)
}
function shed(b, k, f, w, h, g, busy) {
  const small = b.id === 563612689
  face(f, w, h, g, small ? 0xc38c82 : 0x97816b, small ? 24 : 22)
  if (small) {
    if (k === 0 && !busy(0, 1.15)) shutter(f, 0, g(0), 1.416, 2.358, 0x754333)
    if (k !== 0) row(4, w - 0.198, (x, i) => casement(f, x, h - 1.429, 1.151, 0.731, 0.065, i, walnut))
    ledge(f, 0, h - 0.134, 0.874, w + 0.095, 0.219, 0.874, 0x393e35)
    vines(f, 0, h - 0.254, w, 0.969, k + 19)
  } else {
    row(3, w, (x, i) => casement(f, x, h - 2.681, 1.508, 1.716, 0.069, i, walnut))
    const x = -0.246 * w,
      y = g(x)
    if (!busy(x, 2.62)) {
      shutter(f, x, y, w * 0.374, 2.5, 0x7b7971)
      drip(f, x, y + 2.67, w * 0.453, 1.082, 0x786050)
    }
    ledge(f, w * 0.241, h - 3.098, 1.169, w * 0.516, 0.144, 1.152, walnut)
    vines(f, w * 0.242, h - 3.066, w * 0.524, 1.251, 15)
  }
}
const fronts = new Map([
  [542284847, [shed, 0]],
  [563612689, [shed, 0, 1]],
  [542284842, [northHouse, 3]],
  [542284845, [fans, 7]],
  [785697911, [mason, 3]],
  [542284846, [mason, 3]],
  [542284848, [kitchens, 0]],
  [542284849, [kitchens, 0]],
  [542284862, [creamHouse, 0]],
  [542284861, [vineHouse, 0]],
  [542284860, [splitShop, 0]],
  [542284859, [lower, 0]],
  [542284858, [lower, 0, 2]],
  [542284855, [steps, 0]],
  [542284856, [steps, 0]],
  [542284857, [lastShops, 0]],
  [542284854, [lastShops, 0]],
  [542284853, [lastShops, 0]],
  [82681538, [pinkFlats, 1]],
  [379506115, [ochre, 10, 9]],
  [563601595, [greenRow, 1]],
  [563601592, [greenRow, 1]],
  [563601593, [greenRow, 1]],
  [563601599, [paleOffice, 2, 3]],
  [1066628994, [lowGlass, 2]],
  [563601580, [lowGlass, 4]],
  [563601579, [goldOffice, 6, 7]],
  [563601578, [archRow, 2]],
])
export function proshyanStudy({ id }, k) {
  const q = fronts.get(id)
  if (q?.includes(k, 1)) return q[0]
  return returns.get(id)?.includes(k, 2) ? sideWall : null
}
