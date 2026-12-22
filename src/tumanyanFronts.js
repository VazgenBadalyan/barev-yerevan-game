import { band, casement, ledge, iron, linen, opening, row, sides } from './amiryanStone.js'
import { ac, shop, cornice } from './amiryanWest.js'

// Only the corresponding public street sides. The returns stay in the
// district renderer. The mapped shop openings and doorways take priority.
const faces = new Map([
  [217810440, 0],
  [31859029, 4],
  [217810460, 5],
  [31859031, 0],
  [460907353, 2],
  [460906966, 5],
  [32804176, 0],
  [1373178222, 2],
  [98621067, 2],
  [220625974, 2],
  [98621070, 1],
  [98621071, 1],
  [32850119, 0],
  [98621056, 2],
])
const basalt = 0x78665f,
  apricot = 0xeaba75,
  shadow = 0x574538,
  lime = 0xe4d4b6
const chalk = 0xe0d5c5,
  honey = 0xe9b757,
  ecru = 0xe6c698
function bars(f, x, y, w, d, paint) {
  ledge(f, x, y - 0.08, d + 0.128, w + 0.16, 0.192, d + 0.113, 0xb49882, 1)
  for (const off of [0.083, 0.715, 0.881]) band(f, x, y + off, d, w, 0.045, paint)
  row(Math.ceil(w / 0.196), w, (u) => f.panel(u, y + 0.056, y + 0.88, d, 0.027, paint, 21), x)
  for (const s of sides) {
    ledge(f, x + s * (w / 2 - 0.033), y + 0.877, d, 0.066, 0.054, d - 0.05, paint)
    ledge(f, x + s * (w / 2 - 0.033), y + 0.47, d, 0.068, 0.826, 0.052, paint)
  }
}
function bay(f, x, y, w, step, coat, seed) {
  ledge(f, x, y + step * 0.48, 1.08, w, step * 0.982, 1.064, coat, 1)
  const bottom = y + 0.759,
    top = y + step - 0.267
  f.panel(x, bottom, top, 1.099, w - 0.286, 0x483e38, 21)
  const n = Math.max(2, Math.round(w / 1.16))
  row(
    n,
    w - 0.308,
    (u, j) => {
      const face = j % 3 === 0 ? 0xa6b4b7 : 0x9babb4
      f.panel(
        u,
        bottom + 0.052,
        top - 0.076,
        1.118,
        (w - 0.308) / n - 0.058,
        face,
        6 + ((seed + j) % 6),
        0.74,
      )
    },
    x,
  )
  band(f, x, top - 0.48, 1.139, w - 0.293, 0.052, coat)
  band(f, x, y + 0.11, 1.124, w, 0.112, 0x907061)
}
function drain(f, x, h) {
  ledge(f, x, h / 2, 0.252, 0.103, h, 0.119, 0x867770)
  for (let y = 0.91; y < h - 0.2; y += 2.6) band(f, x, y, 0.267, 0.135, 0.104, shadow)
}
function retail(f, n, w, clear, arch = false, tone = basalt) {
  row(n, w, (x, i) => {
    const half = Math.min((w / n) * 0.366, 1.454)
    if (clear(x, half + 0.36)) shop(f, x, half, 12 + (i % 6), arch, tone)
  })
}
// Sunny stepped row at the Khanjyan end. Raised sills, pale balcony
// guards and the big continuous upper porch have different rhythms.
function yellow(f, w, h, id) {
  const six = id === 217810460,
    first = id === 217810440
  const n = six ? 10 : 5
  const base = six ? 0xddab72 : first ? 0xd8a569 : 0xe6b773
  f.panel(0, -0.3, 3.72, 0.038, w, 0xb89072, 1)
  f.panel(0, 3.72, h, 0.035, w, base, 1)
  if (six) f.panel(w * 0.185, 3.739, 7.37, 0.053, 0.63 * w, honey, 21)
  band(f, 0, 0.52, 0.07, w, 1.05, basalt)
  const y0 = 3.84,
    step = (h - y0 - 0.37) / 3
  row(n, w, (x, i) => {
    const entry = first ? i === 1 : six ? i === 7 : i === 0
    if (entry) {
      casement(f, x, 0.187, 1.411, 2.971, 0.113, i, shadow, 0x766355)
      band(f, x, 3.239, 0.12, 1.76, 0.19, lime)
    } else {
      casement(f, x, 0.781, 1.405, 2.182, 0.097, i, 0x82624e)
      ledge(f, x, 0.737, 0.24, 1.6, 0.092, 0.18, chalk)
    }
    for (let j = 0; j < 3; j++) {
      const terrace = six
        ? (j === 0 && (i === 4 || i === 7)) || (j === 1 && i >= 4)
        : first
          ? j > 0 || (j === 0 && i === 0)
          : j === 0 && i === 4
      const y = y0 + j * step
      casement(
        f,
        x,
        y + (terrace ? 0.058 : 0.591),
        1.316,
        terrace ? 2.409 : 1.821,
        0.114,
        j + i,
        j === 2 ? shadow : linen,
      )
      if (j === 0 && i % 3 === 1) ac(f, x - 0.764, y + 2.394)
    }
  })
  if (six) {
    bars(f, 0.189 * w, y0 + step, 0.612 * w, 1.094, iron)
    for (const i of [4, 7]) bars(f, ((i + 0.5) / n - 0.5) * w, y0, w * 0.163, 1.081, linen)
    ledge(f, 0.188 * w, y0 + 2 * step - 0.03, 1.368, 0.63 * w, 0.293, 1.38, honey)
    band(f, 0.19 * w, y0 + 2 * step + 0.387, 1.344, w * 0.629, 0.673, apricot)
  } else if (first) {
    for (let j = 0; j < 3; j++)
      bars(f, j ? 0 : -w * 0.342, y0 + j * step, j ? w * 0.979 : w * 0.284, 1.19, j ? iron : linen)
    ledge(f, 0, h - 0.135, 1.886, w + 0.27, 0.242, 1.85, linen)
  } else bars(f, w * 0.347, y0, w * 0.285, 1.044, linen)
  drain(f, -w / 2 + 0.14, h)
  ledge(f, 0, h - 0.159, 0.574, w, 0.287, 0.535, ecru)
}
function stairs(f, w, h) {
  // Narrow curved glass stair beside School No. 1. Five individual panes
  // turn the reflections around the front, with a shallow barrel roof.
  f.panel(0, -0.1, h, 0.028, w, 0x79543a, 1)
  const pane = (i) => {
    const a = (i / 5 - 0.5) * 1.695
    return [w * 0.565 * Math.sin(a), 1.17 * Math.cos(a) - 0.318]
  }
  for (let i = 0; i < 5; i++) {
    const [x, z] = pane(i),
      [u, v] = pane(i + 1)
    const q = (lo, hi, tone, kind, offset = 0) =>
      f.quad(
        [
          [x, lo, z + offset],
          [u, lo, v + offset],
          [u, hi, v + offset],
          [x, hi, z + offset],
        ],
        kind,
        tone,
      )
    q(0.1, 2.247, shadow, 21)
    q(2.246, h - 0.196, 0x8eb3c7, 29.2)
    for (let j = 0; j < 10; j++) q(2.253 + j * 1.768, 2.317 + j * 1.768, iron, 21, 0.009)
    ledge(f, x, h / 2, z + 0.038, 0.055, h, 0.085, iron)
    if (i === 4) ledge(f, u, h / 2, v + 0.038, 0.055, h, 0.085, iron)
  }
  const cap = (i) => [w * (i / 10 - 0.5), h + Math.sin((i * Math.PI) / 10) * 0.958]
  for (let i = 0; i < 10; i++) {
    const [x, y] = cap(i),
      [u, v] = cap(i + 1)
    f.quad(
      [
        [x, h - 0.221, 0.357],
        [u, h - 0.221, 0.357],
        [u, v, 0.357],
        [x, y, 0.357],
      ],
      29.2,
      0x7298b2,
    )
    f.quad(
      [
        [x, y, 1.022],
        [u, v, 1.022],
        [u, v, -3.61],
        [x, y, -3.61],
      ],
      25,
      0x4f5e64,
    )
  }
  ledge(f, 0, h - 0.115, 1.032, w + 0.36, 0.163, 1.026, shadow)
}
function yellowWing(f, w, h, clear) {
  f.panel(0, -0.1, h, 0.038, w, 0xe3b573, 1)
  retail(f, 10, w, clear)
  const step = (h - 4) / 3
  row(10, w, (x, i) => {
    const balcony = [1, 2, 5, 7].includes(i)
    for (let j = 0; j < 3; j++) {
      const y = 3.65 + j * step
      if ((j === 2 && i === 1) || (j === 1 && i === 5)) bay(f, x, y, w / 10 - 0.108, step, 0xb39172, i)
      else {
        casement(
          f,
          x,
          y + (balcony ? 0.075 : 0.642),
          1.793,
          balcony ? 2.54 : 1.957,
          0.111,
          i + j,
          i % 2 ? linen : 0x866953,
        )
        if (balcony) bars(f, x, y, 3.158, 1.227, j === 1 ? iron : 0x735542)
      }
      if (i === 3 || (i === 7 && j === 1)) ac(f, x + 1.263, y + 1.857)
    }
  })
  for (const s of sides) drain(f, s * w * 0.374, h)
  ledge(f, 0, h - 0.137, 0.938, w, 0.212, 0.94, 0x815c45)
}
function ivoryWing(f, w, h, clear) {
  // 27 Tumanyan. Sawn dark stone surrounds cream rendered panels.
  f.panel(0, -0.12, h, 0.036, w, 0xe6d6b8, 21)
  f.panel(0, 0, 3.696, 0.047, w, basalt, 22)
  retail(f, 12, w, clear)
  const step = (h - 4.34) / 4
  for (const y of [3.714, 3.715 + step * 2]) ledge(f, 0, y, 0.466, w, 0.338, 0.43, 0x6d5141)
  row(13, w, (x, i) => {
    if ([2, 6, 10].includes(i)) {
      for (const s of sides) {
        const a = x + s * 1.243
        f.panel(a, 3.796, h, 0.09, 0.321, 0x775443, 1)
        for (let j = 0; j < 22; j++)
          band(f, a + s * 0.069, 3.929 + j * 0.57, 0.112, 0.475, j % 2 ? 0.555 : 0.536, 0x94705a)
      }
    }
    for (let j = 0; j < 4; j++) {
      const y = 3.824 + step * j,
        open = (i === 3 || i === 5 || i === 8 || i === 11) && (i + j) % 4 !== 0
      casement(
        f,
        x,
        y + (open ? 0.13 : 0.595),
        1.512,
        open ? 2.32 : 1.841,
        0.116,
        i + j,
        open ? shadow : linen,
      )
      if (open) bars(f, x, y + 0.059, 2.68, 0.892, j === 3 ? 0x795445 : iron)
      if ((i === 7 && j === 0) || (i === 1 && j === 1) || (i === 9 && j === 2)) ac(f, x - 1.113, y + 1.633)
    }
  })
  cornice(f, w, h, 0x845e44)
}
function tospia(f, w, h, clear) {
  f.panel(0, 0.11, h, 0.045, w, 0xe4d0ad, 21)
  f.panel(0, -0.17, 3.694, 0.052, w, 0xb98668, 1)
  retail(f, 11, w, clear)
  const step = (h - 3.981) / 5
  row(12, w, (x, i) => {
    for (let j = 0; j < 5; j++) {
      const y = 3.614 + j * step
      const open = [1, 3, 6].includes(i) && j < 4
      if (i === 9 && j <= 3) {
        bay(f, x, y, 5.708, step, j === 2 ? 0xc09b81 : 0xe8d6be, 4 + j)
      } else {
        casement(
          f,
          x,
          y + (open ? 0.097 : 0.685),
          i === 8 || i === 10 ? 1.017 : 1.617,
          open ? 2.473 : 1.913,
          0.083,
          i + j,
          i % 2 ? 0x6b5443 : linen,
        )
        if (open) bars(f, x, y, 2.723, 0.965, j === 2 ? 0x86624c : 0xd9c6b0)
      }
      if ((i === 1 || i === 4 || i === 7) && j % 3 !== 2) ac(f, x + 1.157, y + 2.14)
    }
  })
  for (const u of [-0.238, 0.074, 0.416]) drain(f, u * w, h)
  ledge(f, 0, h - 0.215, 0.569, w, 0.384, 0.57, 0xb6a089)
}
function slab(f, w, h, clear) {
  f.panel(0, -0.3, h, 0.035, w, 0xae8a65, 1)
  retail(f, 7, w, clear)
  const step = (h - 4.364) / 10
  for (let j = 0; j < 10; j++) {
    const y = 3.927 + j * step
    band(f, 0, y, 0.235, w, 0.189, 0x92735c)
    row(21, w, (x, i) => {
      const panel = (i + 3 * j) % 13 === 3 || i === 8
      if (panel) f.panel(x, y + 0.32, y + step - 0.29, 0.129, w / 21 - 0.084, 0xbc9b71, 1)
      else {
        f.panel(x, y + 0.55, y + step - 0.198, 0.121, w / 21 - 0.098, 0x97b2bf, 6 + ((i + j) % 6), 0.76)
        band(f, x, y + step - 0.835, 0.159, w / 21 - 0.098, 0.058, 0xdfc59f)
      }
    })
    if (j % 2 === 1) ac(f, w * (((j * 7) % 10) - 5) * 0.08, y + 0.445)
  }
  for (const ratio of [-0.319, 0.095, 0.36]) drain(f, ratio * w, h)
  ledge(f, 0, h - 0.139, 0.655, w, 0.261, 0.599, 0x806b59)
}
function poplar(f, w, h) {
  f.panel(0, -0.13, h, 0.038, w, 0xc9b5a4, 1)
  f.panel(0, -0.13, 1.008, 0.065, w, 0x705455, 22)
  ledge(f, 0, 4.247, 0.387, w, 0.197, 0.354, 0xae9082)
  row(16, w, (x, i) => {
    const tower = i === 3 || i === 11
    if (tower) {
      const r = 1.058
      opening(f, x, 0.159, 2.571, r, 0.995, 0.334, 0.201, basalt, 0.161)
      casement(f, x, 0.19, 1.824, 2.238, 0.215, i, shadow)
    } else {
      casement(f, x, 1.312, 1.56, 2.317, 0.112, i, shadow)
      ledge(f, x, 1.242, 0.261, 1.948, 0.178, 0.23, 0xd6c2a8)
    }
    for (let j = 0; j < 3; j++) {
      const y = 4.601 + j * 2.86
      if (tower && j === 2) opening(f, x, y + 0.15, y + 1.747, 0.852, 0.628, 0.313, 0.198, lime, 0.191)
      casement(f, x, y + 0.166, 1.561, tower && j === 2 ? 1.56 : 1.978, 0.156, i + j, j ? linen : shadow)
      if ([2, 4, 12, 10].includes(i) && j === 1) bars(f, x, y, 2.56, 0.837, iron)
    }
  })
  cornice(f, w, h, 0xc2aa97)
}
function south(f, w, h, clear) {
  f.panel(0, -0.12, h, 0.034, w, 0xdba679, 1)
  f.panel(0, 0, 3.869, 0.061, w, 0x82584e, 1)
  retail(f, 15, w, clear, true, 0xbd8166)
  const step = (h - 4.592) / 4
  row(17, w, (x, i) => {
    const pair = i >= 8 && i <= 13
    if (pair) {
      f.panel(x, h - 6.84, h - 0.381, 0.076, w / 17 - 0.217, 0xb56f52, 1)
      band(f, x, h - 6.83, 0.242, w / 17, 0.173, 0xecc38e)
    }
    for (let j = 0; j < 4; j++) {
      const y = 3.948 + step * j
      if (j === 3 && pair) opening(f, x, y + 0.122, y + 1.661, 0.839, 0.832, 0.301, 0.175, apricot, 0.196)
      casement(f, x, y + 0.18, 1.549, j === 3 && pair ? 1.472 : 2.113, 0.161, i + j)
      if (pair && j === 1) bars(f, x, y, 2.413, 1.024, 0xe0bc95)
    }
    if (i % 4 === 1) {
      f.panel(x - 1.463, 3.838, h - 0.61, 0.198, 0.563, ecru, 1)
      drain(f, x - 1.459, h - 0.437)
    }
  })
  cornice(f, w, h, 0xd49b73)
}
function pushkin(f, w, h, clear, id) {
  const pub = id === 220625974,
    red = id === 98621070
  const tone = red ? 0xb47c70 : pub ? 0xcab892 : 0xd8c699
  f.panel(0, 0, h, 0.034, w, tone, 1)
  f.panel(0, -0.12, 3.711, 0.049, w, red ? 0x66433d : 0x917864, 22)
  retail(f, pub ? 9 : 7, w, clear)
  const n = pub ? 9 : 7,
    step = (h - 4.17) / 3
  for (let j = 0; j < 3; j++)
    row(n, w, (x, i) => {
      const y = 3.799 + j * step
      const open = pub
        ? [1, 3, 5, 7].includes(i) && !(i === 3 && j === 0) && !(i === 5 && j === 1)
        : red
          ? i === 2 || i === 6
          : i === 2 || i === 4
      if (pub && i === 4) {
        casement(f, x, y - 0.42, 1.401, 2.858, 0.148, j, linen)
        for (const s of sides) f.panel(x + s * 1.146, y - 0.91, y + step - 0.882, 0.082, 0.161, chalk, 1)
      } else {
        casement(
          f,
          x,
          y + (open ? 0.029 : 0.718),
          1.53,
          open ? 2.68 : 1.999,
          0.113,
          i + 2 * j,
          j === 2 ? shadow : linen,
        )
        if (open) {
          bars(f, x, y, 2.45, 1.032, iron)
          if ((j === 2 && i === 1) || (red && j === 1))
            band(f, x, y + 0.388, 1.057, 2.467, 0.755, red ? 0x70493e : 0x8c614b)
        }
        if ((i + 2 * j) % 5 === 0) ac(f, x + 1.103, y + 0.677)
      }
    })
  ledge(f, 0, h - step - 0.512, 0.418, w, 0.207, 0.381, 0xb9a48a)
  for (const s of sides) drain(f, s * 0.286 * w, h)
  cornice(f, w, h, red ? 0x894f41 : 0xbba386)
}
function schoolWing(f, w, h) {
  f.panel(0, -0.21, h, 0.025, w, 0xe7c786, 21)
  band(f, 0, 0.518, 0.062, w, 1.068, basalt)
  for (const y of [3.765, 7.095]) band(f, 0, y, 0.094, w, 0.134, 0xc28e58)
  for (let j = 0; j < 3; j++) {
    const y = 1.251 + j * 3.31
    row(4, w, (x, i) => {
      const balcony = i === 2 && j === 1
      casement(f, x, y - (balcony ? 0.71 : 0), 1.566, balcony ? 2.556 : 1.879, 0.121, i + j, 0x925843)
      if (balcony) bars(f, x, y - 0.667, 2.039, 0.654, iron)
    })
  }
  drain(f, w / 2 - 0.391, h)
  ledge(f, 0, h - 0.131, 0.374, w, 0.264, 0.364, 0xa17252)
}

// Two overlapping map ways share the Zangak facade. Keep the bookstore in
// the middle. End the two wings at its jambs to avoid coplanar shop glass.
export function bookstoreWings(f, h, base) {
  const right = f.width / 2
  for (const [a, b] of [
    [-right, -7.669],
    [15.449, right],
  ]) {
    const w = b - a,
      c = (a + b) / 2
    f.panel(c, base - 0.72, base + h, 0.027, w, 0xd6a16d, 1)
    f.panel(c, base - 0.14, base + 3.834, 0.047, w, 0xa36a54, 1)
    const n = c > 0 ? 1 : 4
    row(
      n,
      w,
      (x, i) => {
        shop(f, x, 0.928, 13 + i, true, 0xa67453)
        for (let j = 0; j < 3; j++) {
          const y = base + 4.462 + j * 3.098
          if (c > 0 || j === 2) {
            opening(f, x, y, y + 1.35, 0.693, 0.691, 0.264, 0.139, 0xecc497, 0.195)
            casement(f, x, y + 0.038, 1.277, 1.307, 0.105, i + j)
          } else casement(f, x, y, 1.589, 2.147, 0.126, i + j, linen)
        }
      },
      c,
    )
    if (c > 0) bars(f, c, base + 10.415, w - 0.358, 0.894, 0xb78f64)
    ledge(f, c, base + h - 0.207, 0.491, w, 0.362, 0.477, 0xe4b27e)
  }
}
// These sites lie on the level part of Kentron. Anchor every vertical
// measurement to the same origin as the regular wall for future terrain edits.
export function tumanyanFace(id, k, wall, base, h, occupied) {
  if (faces.get(id) !== k || (id === 98621067 && wall.width < 20)) return false
  const w = wall.width
  const f = {
    panel: (x, lo, hi, ...rest) => wall.panel(x, base + lo, base + hi, ...rest),
    quad: (v, ...rest) =>
      wall.quad(
        v.map(([x, y, z]) => [x, y + base, z]),
        ...rest,
      ),
  }
  const clear = (x, r) => !occupied(x, r)
  if (id === 1373178222) stairs(f, w, h)
  else if (id === 31859031) poplar(f, w, h)
  else if (id === 32850119) south(f, w, h, clear)
  else if (id === 460906966) yellowWing(f, w, h, clear)
  else if (id === 460907353) ivoryWing(f, w, h, clear)
  else if (id === 32804176) tospia(f, w, h, clear)
  else if (id === 98621067) slab(f, w, h, clear)
  else if (id === 98621056) schoolWing(f, w, h)
  else if ([220625974, 98621070, 98621071].includes(id)) pushkin(f, w, h, clear, id)
  else yellow(f, w, h, id)
  return true
}
