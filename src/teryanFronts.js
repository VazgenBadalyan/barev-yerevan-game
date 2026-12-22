// Street-facing studies only. All dimensions are local metres, increasing to
// the viewer's right. Keep address plaques, passages and retail pins independent.
import { band, casement, crown, ledge, opening, iron, linen, row, sides, balustrade } from './amiryanStone.js'
import { ac, cornice, lattice, dish } from './amiryanWest.js'
import { ground, drains, ribbon, loggia, tenement, apron } from './saryanFronts.js'

const ash = 0x6f6254,
  sandstone = 0xdcb784,
  ivory = 0xebd7ad,
  wine = 0x633d32,
  russet = 0x993929,
  black = 0x25242a,
  brass = 0xbe9356
function shell(f, w, h, paint, kind = 1) {
  f.panel(0, -0.5, h, 0.03, w, paint, kind)
}
function pilaster(f, x, lo, hi, z, w, tone, mat = 1) {
  ledge(f, x, (lo + hi) * 0.5, z, w, hi - lo, z - 0.02, tone, mat)
}
function fence(f, x, y, z, w, h, tone, n = 10) {
  row(n, w, (u) => band(f, u, y + h * 0.5, z, 0.031, h, tone), x)
  for (const top of [0.042, h - 0.101, h]) band(f, x, y + top, z + 0.009, w + 0.039, 0.052, tone)
}
// On No. 1 the upper balconies are paired high on the left, then run
// down to the projecting platforms near the lane on the right.
function first(b, k, f, w, h, grade, busy) {
  const tone = 0xb6a184,
    n = 12,
    step = (h - 4.17) / 4
  shell(f, w, h, tone)
  f.panel(0, -0.51, 3.67, 0.049, w, 0xac9380, 27)
  ground(f, w, 3.61, grade, busy, 'stone')
  cornice(f, w, h, 0xb49574)
  ledge(f, 0, 3.64, 0.26, w, 0.171, 0.23, 0x916f5f)
  const levels = ['.b..b.....b.', '.b...b..b.b.', '.bbbb...b.b.', '.bbbb.....b.']
  row(n, w - 0.45, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = 3.68 + j * step,
        rail = levels[j][i] === 'b',
        seed = i + j * n
      const lo = rail ? 0.221 : 0.76
      casement(f, x, y + lo, rail ? 1.55 : 1.34, step - 0.484 - lo, 0.105, seed, seed % 3 ? linen : wine)
      if (rail) {
        lattice(f, x, y + 0.164, 2.234, 0.95, seed % 5 ? 0x696055 : 0xbba689)
        if (j === 3) ledge(f, x, y + step - 0.23, 1.28, 2.59, 0.094, 1.24, 0x6f5945)
      }
      if ([3, 7, 15, 23, 26, 34].includes(seed)) ac(f, x - 1.043, y + 0.75)
      if (seed === 9 || seed === 31) dish(f, x + 0.933, y + 1.64, 0.89)
    }
  })
  for (const v of [-0.46, -0.26, 0.12, 0.47]) pilaster(f, v * w, 0.03, h - 0.48, 0.247, 0.096, 0x86745a, 21)
  for (const side of sides) apron(f, w * side * 0.174, 1.19, w * 0.304, 0x8d4840, 1.46)
}

function rails(f, x, y, z, w, tone = iron) {
  ledge(f, x, y, z + 0.057, w, 0.134, z, tone)
  for (const level of [0.188, 0.556, 0.912]) band(f, x, y + level, z, w, 0.046, tone)
  row(Math.ceil(w / 1.4), w, (u) => band(f, u, y + 0.431, z - 0.009, 0.051, 0.928, tone), x)
}
// Broad dark steel frames step forward of the shop. The right part is
// flush glass with a thin vertical reveal between the two panes.
function gallery(b, k, f, w, h, grade) {
  shell(f, w, h, black, 21)
  const division = -w * 0.285,
    width = w * 0.372
  for (let j = 0; j < 3; j++) {
    const y = (j * h) / 3
    ribbon(
      f,
      division,
      j ? y + 0.113 : grade(division) + 0.096,
      y + h / 3 - 0.132,
      0.143,
      width,
      8,
      black,
      0xd6eeff,
      9 + j,
    )
    if (j) rails(f, division, y, 0.742, width + 0.4, 0x392e2a)
    else band(f, division, h / 3 - 0.244, 0.184, width, 0.337, 0x46332e)
  }
  row(
    3,
    w * 0.558,
    (u, i) => {
      const bay = w * 0.186
      for (let j = 0; j < 2; j++)
        ribbon(
          f,
          u,
          j ? h * 0.5 + 0.019 : grade(u) + 0.084,
          (j + 1) * h * 0.5 - 0.1,
          0.139,
          bay - 0.31,
          3,
          black,
          0xc4e3fc,
          9 + (i % 2),
        )
      pilaster(f, u - bay * 0.5, -0.21, h, 0.392, 0.313, 0x382e2f, 21)
    },
    w * 0.19,
  )
  ledge(f, 0, h - 0.03, 0.454, w, 0.188, 0.418, black)
}

// Polygonal bays in front of inset balconies. Chamfered planes connect
// the front to the wall continuously, including the dark soffit below.
function oriel(f, x, bottom, h, w, z, tone) {
  const a = w * 0.33
  f.panel(x, bottom, h, z, a * 2, tone, 1)
  for (const s of sides) {
    const u = x + s * w * 0.5,
      v = x + s * a
    f.quad(
      [
        [u, bottom, 0.041],
        [v, bottom, z],
        [v, h, z],
        [u, h, 0.041],
      ],
      1,
      tone,
      null,
      s === 1 ? 0.731 : 0.866,
    )
  }
  f.quad(
    [
      [x - w * 0.5, bottom, 0.04],
      [x + w * 0.5, bottom, 0.04],
      [x + a, bottom, z],
      [x - a, bottom, z],
    ],
    21,
    0x68584a,
  )
  f.quad(
    [
      [x - w * 0.5, h, 0.04],
      [x + w * 0.5, h, 0.04],
      [x + a, h, z],
      [x - a, h, z],
    ],
    21,
    ash,
  )
}
function third(b, k, f, w, h, grade, busy) {
  const n = 19,
    bay = (w - 0.4) / n,
    step = (h - 4.545) / 6
  shell(f, w, h, 0xe5c896)
  f.panel(0, -0.7, 4.13, 0.061, w, 0xc2a36f, 1)
  row(n, w - 0.4, (x, i) => {
    const out = i % 2 === 0
    if (out) oriel(f, x, 4.03, h - 0.166, bay + 0.68, 1.083, 0xffe6b0)
    else f.panel(x, 4.1, h - 0.19, 0.063, bay - 0.29, 0x866447, 1, 0.756)
    if (!busy(x, bay * 0.48)) {
      const y = grade(x)
      if (i === 4 || i === 9 || i === 13) {
        ribbon(f, x, y + 0.154, 3.76, 0.124, bay - 0.401, 3, 0x554336, 0x959d9a, 12 + (i % 3))
        ledge(f, x, 3.825, 0.612, bay + 0.12, 0.163, 0.575, black)
      } else {
        f.panel(x, y + 0.431, 3.54, 0.081, bay * 0.48, 0x514135, 21)
        ribbon(f, x, y + 0.685, 3.393, 0.129, bay * 0.436, 2, wine, 0xb9b7af, 7 + (i % 4))
      }
    }
    for (let j = 0; j < 6; j++) {
      const y = 4.12 + j * step,
        seed = j * n + i
      if (out) {
        ribbon(
          f,
          x,
          y + 0.657,
          y + step - 0.501,
          1.102,
          1.71,
          3,
          seed % 7 ? wine : linen,
          0x9ea5a2,
          6 + (seed % 6),
        )
        band(f, x, y + step - 0.11, 1.095, bay * 0.777, 0.082, 0xc3a87c)
      } else {
        casement(f, x, y + 0.19, 1.16, step - 0.646, 0.151, seed, wine)
        ledge(f, x, y + 0.052, 1.018, bay - 0.44, 0.191, 0.99, 0xc7a87d, 1)
        fence(f, x, y + 0.127, 1.011, bay - 0.606, 0.878, seed % 5 ? 0x553e37 : linen, 13)
        if ([3, 5, 11, 21, 29, 39, 77].includes(seed)) ac(f, x + 1.02, y + 1.51, 0.792)
      }
    }
  })
  ledge(f, 0, h - 0.186, 1.169, w, 0.247, 1.14, 0xb8996f)
  drains(f, w, h)
}

// Three vertical bands of pale infill between narrow windows. Two white
// balconies over the entrance have blue planters and rail-height flowers.
function fourth(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xdab08e)
  const step = (h - 0.31) / 3
  crown(f, 0, h, w, ivory)
  for (let i = 0; i < 3; i++) {
    const x = w * [-0.371, -0.143, 0.194][i],
      door = i === 2
    pilaster(f, x, 0.41, h - 0.426, 0.08, door ? 1.79 : 1.18, 0xedd6b6, 21)
    for (let j = 0; j < 3; j++) {
      const y = j * step
      if (!j && busy(x, 1.21)) continue
      casement(
        f,
        x,
        y + (door ? 0.27 : 0.994),
        door ? 1.63 : 1.043,
        door ? 2.523 : 1.856,
        0.134,
        j + i,
        linen,
      )
      if (!j || !door) continue
      ledge(f, x, y + 0.122, 1.23, 3.07, 0.244, 1.2, linen)
      fence(f, x, y + 0.24, 1.19, 2.96, 0.957, linen, 17)
      for (const s of sides) {
        ledge(f, x + s * 1.473, y + 1.169, 1.18, 0.064, 0.079, 1.11, linen)
        for (let v = 0.22; v < 1.18; v += 0.167) band(f, x + s * 1.465, y + 0.68, v, 0.043, 0.95, linen)
      }
      row(
        3,
        2.84,
        (u, a) => {
          ledge(f, u, y + 1.14, 1.39, 0.749, 0.202, 0.32, 0x476588)
          row(
            6,
            0.681,
            (v, d) => {
              band(f, v, y + 1.247, 1.372, 0.12, 0.082 + 0.09 * ((a + d) % 3), d % 2 ? 0x495634 : 0x718244)
              band(
                f,
                v,
                y + 1.286 + 0.043 * ((a + d) % 3),
                1.398,
                0.079,
                0.075,
                (a + d) % 3 ? 0xb55376 : 0x656fbd,
              )
            },
            u,
          )
        },
        x,
      )
    }
    if (door) ledge(f, x, h - 0.13, 1.602, 3.61, 0.181, 1.59, linen)
  }
  pilaster(f, w * 0.432, 0.1, h - 0.36, 0.234, 0.093, 0x87705a, 21)
}
// The tall cream bays stop just above the glass at No. 8. At alternating
// heights one of the four stacks opens into a deep horizontal loggia.
function eighth(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xa17854)
  const W = (w - 0.44) / 4,
    step = (h - 4.02) / 9,
    paint = 0xe7c8a4
  row(4, w - 0.44, (x, i) => {
    const y = grade(x)
    if (!busy(x, W * 0.423)) {
      ribbon(
        f,
        x,
        y + 0.127,
        3.15,
        0.093,
        W - 0.56,
        4,
        i === 2 ? iron : linen,
        0xa8b3b2,
        i === 2 ? 7 : 15 + (i % 3),
      )
      band(f, x, 3.336, 0.147, W - 0.44, 0.297, i === 2 ? 0x473831 : 0x725646)
    }
    for (let j = 0; j < 9; j++) {
      const bottom = 3.712 + j * step,
        door = (i === 2 && j % 3 === 0) || (i === 0 && j % 4 === 2)
      const distance = door ? 0.116 : 0.961
      if (!door) pilaster(f, x, bottom, bottom + step, distance, W - 0.195, paint)
      else ledge(f, x, bottom + 0.44, 1.021, W - 0.28, 0.886, 1.0, paint)
      for (let side of sides) {
        ribbon(
          f,
          x + side * W * 0.228,
          bottom + 0.85,
          bottom + step - 0.63,
          distance + 0.042,
          W * 0.367,
          2,
          wine,
          0xb2bac2,
          6 + ((i + j + (side + 1)) % 6),
        )
      }
      if ([1, 2, 6, 15, 19, 20, 30].includes(j * 4 + i)) ac(f, x + W * 0.463, bottom + 1.246, 1.368)
    }
    ledge(f, x, 3.632, 1.12, W - 0.13, 0.187, 1.101, 0x634f3a)
    pilaster(f, x - W * 0.49, y, h, 0.461, 0.098, 0x947357, 21)
  })
  ledge(f, 0, h - 0.14, 1.157, w, 0.264, 1.14, 0x735a49)
}
function lane(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0xd7ac84)
  crown(f, 0, h, w, 0x9b664b)
  if (k === 2) {
    for (let j = 0; j < 3; j++) {
      const y = 1.27 + j * 3.917
      casement(f, -w * 0.23, y, 1.55, 2.802, 0.163, j, wine)
      if (j) {
        ledge(f, 0, y + 0.08, 1.19, w - 0.56, 0.195, 1.14, russet)
        balustrade(f, 0, y + 0.21, 1.146, w - 0.65, ivory)
        apron(f, 0, y + 3.173, w - 0.259, russet, 1.32)
        band(f, w * 0.42, y + 1.54, 1.171, 0.07, 2.79, wine)
      } else {
        ledge(f, 0, 0.813, 0.514, w - 0.3, 1.45, 0.48, 0xad8367, 1)
        fence(f, -w * 0.23, y + 1.496, 0.303, 1.646, 1.36, iron, 13)
      }
    }
    return
  }
  const mill = 0xbc9372
  row(5, w - 0.35, (x, i) => {
    if (!busy(x, 1.188)) {
      opening(f, x, 1.422, 3.746, 0.943, 0.96, 0.251, 0.15, mill)
      ribbon(f, x, 1.494, 3.741, 0.143, 1.65, 3, wine)
      fence(f, x, 1.524, 0.218, 1.672, 2.355, iron)
    }
    for (let j = 0; j < 2; j++) {
      const y = 5.59 + j * 3.48,
        rail = i === 2 || i === 3
      casement(f, x, y + (rail ? 0 : 0.61), 1.443, rail ? 2.531 : 1.98, 0.13, i + j, wine)
      if (rail) lattice(f, x, y + 0.12, 2.58, 0.834, 0x584433)
    }
  })
  drains(f, w, h)
}

const tenements = new Map([
  // Painted changes, air conditioners and enclosed stacks vary by address.
  [1011874376, { edge: 1, tone: 0xc6aa72, scheme: 0x693f2c, bays: 'owbbowobwowb', ac: [2, 16, 26, 31, 38] }],
  [168367690, { edge: 1, tone: 0xe5a17e, scheme: 0x912c26, bays: 'bowob', ac: [4, 7, 11] }],
  [49773091, { edge: 3, tone: 0xbd8761, scheme: 'stone', bays: 'obbwboob', ac: [6, 8, 13, 15, 27] }],
  [133000073, { edge: 3, tone: 0xd8b179, scheme: 0x594338, bays: 'obooobowo', ac: [4, 14, 15, 18] }],
])
function homes(b, k, f, w, h, grade, busy) {
  const q = tenements.get(b.id)
  tenement(q, b.id, f, w, h, b.profile.floors, grade, busy)
  if (b.id === 1011874376 || b.id === 168367690) {
    // The iron rail drops to the first residential row here.
    const dx = (w - 0.56) / q.bays.length
    for (let i = 0; i < q.bays.length; i += 2)
      if (q.bays[i] === 'b') {
        lattice(f, (i + 0.5 - q.bays.length / 2) * dx, 3.887, Math.min(dx - 0.42, 2.283), 0.98, 0x77634b)
      }
  }
}
function nineteenth(b, k, f, w, h, grade, busy) {
  const tone = 0x987760,
    first = 4.04,
    n = 13,
    dy = (h - first - 0.78) / 5
  shell(f, w, h, tone)
  f.panel(0, -0.62, first, 0.047, w, 0x765c52, 27)
  ground(f, w, first, grade, busy, 'stone')
  cornice(f, w, h, 0xaa8169)
  for (const y of [first, first + dy * 2]) ledge(f, 0, y - 0.093, 0.323, w, 0.18, 0.29, 0xcea384)
  row(n, w - 0.91, (x, i) => {
    for (let j = 0; j < 5; j++) {
      const y = first + j * dy,
        big = i === 1 || i === 6 || i === 11,
        arch = j === 4 || (j === 2 && big)
      if (arch) opening(f, x, y + 0.41, y + dy - 1.059, big ? 1.038 : 0.81, 0.695, 0.317, 0.162, 0xd7b39a)
      const wide = big ? 1.874 : 1.467
      casement(
        f,
        x,
        y + (big ? 0.199 : 0.613),
        wide,
        dy - (arch ? 1.134 : 0.472) - (big ? 0.199 : 0.613),
        0.174,
        i + j,
        i % 4 ? linen : wine,
      )
      if (big) lattice(f, x, y + 0.144, 2.391, 0.91, j === 2 ? 0xa69379 : 0x564338)
      if ([5, 8, 14, 24, 26, 41, 47].includes(i + j * n)) ac(f, x + 1.19, y + 0.962)
    }
  })
  drains(f, w, h, 0x6a452f)
}

// Teryan 42 faces Swan Lake. The low stone plinth also carries basement
// windows, interrupted by the arched shop doors and a red hood.
function lake(b, k, f, w, h, grade, busy) {
  const tone = 0x996963,
    n = 16,
    dy = (h - 1.965) / 4
  shell(f, w, h, tone)
  f.panel(0, -0.86, 1.293, 0.059, w, 0x68595a, 27)
  ledge(f, 0, 1.334, 0.242, w, 0.207, 0.218, 0x805b56, 27)
  cornice(f, w, h, 0xd9ad84)
  row(n, w - 0.32, (x, i) => {
    const screen = i === 2 || i === 6 || i === 8 || i === 12 || i === 14
    for (let j = 0; j < 4; j++) {
      const y = 1.38 + j * dy,
        arch = j === 3 || (screen && j === 1),
        balcony = screen && j > 0
      if (!j) {
        if (busy(x, 1.375)) continue
        if (i < 7 && i !== 1 && i !== 3) {
          opening(f, x, 0.193, 2.616, 1.219, 1.209, 0.388, 0.198, 0xb08a7b)
          ribbon(f, x, grade(x) + 0.15, 2.646, 0.281, 2.262, 3, iron, 0xc1aa96, 12 + (i % 5))
          if (i === 6) {
            for (let t = 0; t < 11; t++) {
              const a = (Math.PI * t) / 11,
                c = (Math.PI * (t + 1)) / 11
              const at = (angle, z) => [x + 1.294 * Math.cos(angle), 2.616 + 1.213 * Math.sin(angle), z]
              f.quad([at(a, 0.481), at(c, 0.481), at(c, 1.458), at(a, 1.458)], 21, 0x9e2039)
              f.quad([at(a, 1.458), at(c, 1.458), [x, 2.616, 1.458], [x, 2.616, 1.458]], 21, 0xb63545)
            }
          }
          continue
        }
        ribbon(f, x, 0.263, 0.917, 0.134, 1.293, 2, 0x4d4741)
      }
      const base = y + (balcony ? 0.14 : 0.716),
        high = y + dy - (arch ? 1.236 : 0.658)
      if (arch)
        opening(f, x, base - 0.043, high, 0.744, 0.735, 0.346, 0.2, screen && j === 1 ? ivory : 0xb38475)
      casement(f, x, base, 1.348, high - base, 0.222, i + j * 3, screen && j === 1 ? wine : linen)
      if (balcony) {
        lattice(f, x, y + 0.185, 2.262, 0.961, 0x463d34)
        if (j === 3 && i % 4 === 0) balustrade(f, x, y + 0.209, 1.011, 2.28, 0x997665)
      }
      if ([7, 9, 14, 23, 25, 37, 44, 59].includes(i + 16 * j)) ac(f, x + 1.104, y + 1.291)
    }
  })
  drains(f, w, h)
}
// The adjoining corner has lighter render and narrow glazed stairs.
// Spare the shop signs and entrance pins at the foot of the stair bays.
function shops(b, k, f, w, h, grade, busy) {
  const end = b.id === 678756165,
    n = end ? 3 : 16
  const base = 3.763,
    step = (h - base - 0.36) / 3
  shell(f, w, h, end ? 0xd0a270 : 0xd9b87f)
  ground(f, w, base, grade, busy, end ? 0x473334 : 0x72503b)
  ledge(f, 0, base - 0.067, 0.219, w, 0.16, 0.193, 0xb18252)
  ledge(f, 0, h - 0.19, 0.474, w, 0.239, 0.454, 0xdfb472)
  row(n, w - 0.36, (x, i) => {
    if (!end && [2, 8, 14].includes(i)) {
      pilaster(f, x, 0.763, h, 0.326, 2.318, 0xc59d65)
      ribbon(f, x, 1.577, h - 0.327, 0.361, 1.564, 2, linen, 0x8c9ead, 7)
      for (let j = 0; j < 9; j++) band(f, x, 1.623 + ((h - 1.83) / 9) * j, 0.424, 1.684, 0.058, linen)
      ledge(f, x, h + 0.011, 0.64, 2.652, 0.217, 0.609, 0xc99e71)
      return
    }
    for (let j = 0; j < 3; j++) {
      const y = base + step * j,
        rail = !end && [1, 4, 6, 7, 9, 12, 13, 15].includes(i)
      if (rail && j === 2 && i === 7) loggia(f, x, y, 2.934, step, i, 0xddc49b)
      else {
        casement(
          f,
          x,
          y + (rail ? 0.183 : 0.773),
          1.601,
          step - (rail ? 0.777 : 1.356),
          0.106,
          j + i,
          (j * 3 + i) % 4 ? linen : wine,
        )
        if (rail) lattice(f, x, y + 0.153, 2.352, 0.965, j === 1 ? wine : iron)
      }
      if ([3, 5, 13, 16, 21, 23, 31, 34].includes(i + j * 16)) ac(f, x + 1.18, y + 1.153)
    }
  })
  drains(f, w, h, ash)
}

// The join at 62A is a change in stone as well as a setback. Reuse the
// existing shop pins beneath each balustrade and leave room for entrances.
function darkRow(b, k, f, w, h, grade, busy) {
  const end = b.id === 217850629,
    n = end ? 6 : 20,
    first = 3.58,
    step = (h - first - 0.56) / 4,
    tone = end ? 0x84564f : 0xc6b6a4
  shell(f, w, h, tone)
  f.panel(0, -0.711, first + (end ? 0 : step), 0.057, w, 0x544346, 27)
  for (let y = 0.29; y < first - 0.25; y += 0.388) band(f, 0, y, 0.071, w, 0.026, black)
  crown(f, 0, h, w, end ? 0x6f5543 : 0xc5ad91)
  row(n, w - 0.316, (x, i) => {
    const glass = i % 5 === 2,
      arch = end && i >= 3
    if (!busy(x, 1.43)) {
      const bottom = grade(x) + 0.233
      if (arch) opening(f, x, bottom, 2.224, 1.055, 0.947, 0.281, 0.183, ash)
      ribbon(
        f,
        x,
        bottom,
        arch ? 2.218 : 3.153,
        0.177,
        arch ? 2.06 : 2.245,
        3,
        0x70523c,
        0xc4bbaa,
        12 + (i % 5),
      )
      if (!end && i % 4 === 2) apron(f, x, 3.348, 2.763, 0x71262b, 1.492)
    }
    for (let j = 0; j < 4; j++) {
      const y = first + j * step
      if (glass && j === 1 && !end) {
        loggia(f, x, y, 2.873, step, i, 0x836257)
        continue
      }
      const rail = end ? j === 0 && i % 2 === 1 : i % 3 === 1 || (j === 0 && i % 2 === 0)
      casement(
        f,
        x,
        y + (rail ? 0.213 : 0.701),
        1.463,
        step - (rail ? 0.859 : 1.354),
        0.114,
        i + j * 3,
        j % 2 && i % 3 ? wine : linen,
      )
      if (rail) {
        ledge(f, x, y + 0.115, 1.126, 2.733, 0.222, 1.093, 0xb69b7f)
        if (j === 0 || i % 4 === 1) balustrade(f, x, y + 0.203, 1.051, 2.44, 0xe6ccad)
        else fence(f, x, y + 0.222, 1.059, 2.499, 0.861, iron, 12)
      }
      if ((i + j * n) % 11 === 2) ac(f, x + 1.151, y + 1.982)
    }
  })
  for (let y of [first, first + step]) ledge(f, 0, y - 0.046, 0.287, w, 0.218, 0.257, 0x67504a)
  drains(f, w, h, 0x554134)
}
// The far side has a two-level glazed entrance under recessed stacked
// balconies. On the avenue return the blue glass bends around the corner.
function highrise(b, k, f, w, h, grade, busy) {
  const stair = k === 15
  const warm = 0xdab9a1,
    inset = 0x867471,
    blue = 0x84b0c4
  shell(f, w, h, warm)
  const bottom = 6.291,
    dy = (h - bottom - 0.38) / 13,
    x = (stair ? 0.129 : -0.232) * w,
    span = w * (stair ? 0.609 : 0.462)
  f.panel(x, grade(x) - 0.14, h - 0.28, 0.062, span, inset, 21)
  if (!busy(x, span * 0.44)) {
    ribbon(f, x, grade(x) + 0.047, bottom - 0.157, 0.143, span - 0.147, 5, black, blue, 7)
    band(f, x, 3.173, 0.202, span, 0.162, black)
    band(f, x, 2.738, 0.224, 2.693, 0.285, 0x823841)
    ledge(f, x, 3.325, 1.27, span + 0.14, 0.092, 1.24, 0x53616b)
  }
  for (let j = 0; j < 13; j++) {
    const y = bottom + dy * j
    ribbon(f, x, y + 0.073, y + dy - 0.224, 0.126, span - 0.269, 4, 0x47454a, blue, 6 + (j % 4))
    ledge(f, x, y + 0.129, 0.91, span + 0.127, 0.236, 0.883, 0xc5a18b, 1)
    ledge(f, x, y + 0.476, 0.895, span, 0.68, 0.085, stair ? 0xbc9a83 : 0x7398ac, stair ? 1 : 8)
    band(f, x, y + 0.877, 0.963, span + 0.052, 0.097, 0x594444)
    const wing = stair ? -w * 0.338 : w * 0.301
    ribbon(
      f,
      wing,
      y + 0.634,
      y + dy - 0.289,
      0.133,
      stair ? 1.281 : 2.872,
      stair ? 2 : 3,
      0x614d45,
      blue,
      9 - (j % 4),
    )
  }
  if (!stair) {
    ribbon(f, w * 0.288, grade(w * 0.288) + 0.143, bottom - 0.769, 0.134, 3.633, 3, iron, blue, 7)
    ledge(f, 0, bottom - 0.521, 0.95, w, 0.871, 0.926, 0x976d59, 1)
  }
  for (let s of sides) pilaster(f, x + s * (span * 0.5 + 0.162), 0.056, h, 0.921, 0.326, warm)
  ledge(f, 0, h - 0.171, 0.991, w, 0.31, 0.965, 0xaa8d7b)
}

// Teryan 69. Gray pilasters separate the three bays either side of a
// central recess. Canvas half-domes have a fascia and a darker underside.
function hood(f, x, y, r, paint) {
  const d = r * 1.113
  const at = (a, b) => [
    x + Math.cos(a) * Math.cos(b) * r,
    y + 0.93 * r * Math.sin(a),
    0.368 + d * Math.cos(a) * Math.sin(b),
  ]
  for (let i = 0; i < 10; i++) {
    const b = (Math.PI * i) / 10,
      c = (Math.PI * (i + 1)) / 10
    for (let j = 0; j < 4; j++) {
      const l = (j * Math.PI) / 8,
        m = ((j + 1) * Math.PI) / 8
      f.quad([at(l, b), at(l, c), at(m, c), at(m, b)], 21, paint, null, 0.75 + 0.056 * j)
    }
    const p = at(0, b),
      q = at(0, c)
    f.quad([p, q, [q[0], y - 0.157, q[2]], [p[0], y - 0.157, p[2]]], 21, paint, null, 0.721)
    f.quad([p, q, [x, y, 0.369], [x, y, 0.369]], 21, 0x59483b)
  }
}
function bank(b, k, f, w, h, grade, busy) {
  const grey = 0x908578,
    cream = 0xead6ae,
    W = (w - 0.79) / 7,
    roof = h - 2.92
  shell(f, w, h, grey)
  row(7, w - 0.79, (x, i) => {
    const main = i === 3
    const width = main ? W * 0.675 : W * 0.828
    pilaster(f, x, 0.119, roof, 0.086, width, main ? 0xa68158 : cream)
    if (!busy(x, 1.282))
      ribbon(
        f,
        x,
        grade(x) + 0.129,
        3.56,
        0.146,
        main ? 2.445 : 2.297,
        3,
        wine,
        0xc2baa6,
        main ? 8 : 13 + (i % 5),
      )
    if (!main) hood(f, x, 3.015, 1.25, 0xc1c2cf)
    for (let j = 0; j < 2; j++) {
      const y = 3.902 + j * 3.047
      ribbon(
        f,
        x,
        y + (main ? 0.145 : 0.568),
        y + 2.452,
        0.138,
        main ? 1.891 : 2.063,
        3,
        0x78452e,
        0xad9f89,
        i + j + 6 > 11 ? 8 : 6 + i + j,
      )
      if (main) {
        lattice(f, x, y + 0.084, 2.873, 1.115, brass)
        for (let s of sides) pilaster(f, s * 1.587, y, y + 3.048, 0.367, 0.284, 0xc3ad8e)
      }
    }
    for (let s of sides) {
      const u = x + s * W * 0.499
      pilaster(f, u, 0.126, roof, 0.419, 0.623, grey)
      for (const t of [0.271, roof - 0.561, roof - 0.232]) ledge(f, u, t, 0.56, 0.88, 0.206, 0.513, 0xbaab9a)
    }
    if (main) {
      opening(f, x, roof + 0.326, h - 1.236, 1.286, 0.986, 0.654, 0.243, 0xcab796)
      ribbon(f, x, roof + 0.426, h - 1.319, 0.551, 2.307, 5, black)
    } else ribbon(f, x, roof + 0.631, h - 0.584, 0.21, W * 0.69, 3, wine)
  })
  ledge(f, 0, roof + 0.061, 0.643, w, 0.331, 0.633, 0xae9d85, 1)
  ledge(f, 0, h - 0.179, 0.685, w, 0.285, 0.658, 0x816650, 1)
  for (let s of sides) {
    const x = s * W * 0.377
    f.quad(
      [
        [0, h + 0.73, 0.753],
        [2 * x, h - 0.16, 0.753],
        [2 * x, h + 0.051, 0.753],
        [0, h + 0.961, 0.753],
      ],
      21,
      grey,
    )
    f.quad(
      [
        [0, h + 0.73, 0.681],
        [2 * x, h - 0.16, 0.681],
        [2 * x, h - 0.18, 0.681],
        [0, h - 0.18, 0.681],
      ],
      1,
      0xb8a388,
    )
    for (let i = 1; i <= 3; i++) {
      const u = i * s * W
      f.quad(
        [
          [u - 1.236, h, 0.286],
          [u + 1.236, h, 0.286],
          [u, h + 0.92, 0.286],
          [u, h + 0.92, 0.286],
        ],
        21,
        grey,
      )
    }
  }
}
function lowShop(b, k, f, w, h, grade, busy) {
  shell(f, w, h, 0x746358, 27)
  row(6, w - 0.433, (x, i) => {
    if (!busy(x, 1.247)) {
      if (i % 2 === 1) opening(f, x, grade(x), 2.16, 1.21, 1.133, 0.357, 0.201, 0x9c826f)
      ribbon(f, x, 0.214, i % 2 ? 2.134 : 3.033, 0.259, 2.198, 3, 0x514035, 0xdabf88, 12 + (i % 5))
      band(f, x, 2.116, 0.383, 2.221, 0.332, 0x493b34)
    }
    casement(f, x, 4.019, 1.731, 2.426, 0.133, i, wine)
  })
  ledge(f, 0, 3.655, 0.301, w, 0.219, 0.29, 0x4c3731)
  ledge(f, 0, h - 0.141, 0.534, w, 0.245, 0.513, 0x5d3833)
  drains(f, w, h)
}

// Nine courses share the same centreline and the same radial samples.
// Only the outward half is needed so the return meets the recess wall.
function column(f, x, bottom, cap, r, tint) {
  const rings = [
    [bottom, 1.337],
    [bottom + 0.194, 1.337],
    [bottom + 0.278, 1.136],
    [bottom + 0.411, 1.03],
    [cap - 0.722, 0.827],
    [cap - 0.638, 1.03],
    [cap - 0.536, 0.949],
    [cap - 0.304, 1.442],
    [cap - 0.127, 1.497],
  ].map(([y, a]) => [y, a * r])
  const point = ([y, rad], i) => [
    x + Math.sin(Math.PI * (i / 10 - 0.5)) * rad,
    y,
    0.522 + Math.cos(Math.PI * (i / 10 - 0.5)) * rad,
  ]
  for (let i = 0; i < 10; i++)
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1],
        b = rings[j]
      f.quad(
        [point(a, i), point(a, i + 1), point(b, i + 1), point(b, i)],
        1,
        tint,
        null,
        (j === 4 ? 0.985 : 0.923) * (0.763 + 0.204 * Math.sin((Math.PI * (i + 0.6)) / 10)),
      )
    }
  ledge(f, x, bottom + 0.096, 0.915, r * 3, 0.184, 0.883, tint, 1)
  ledge(f, x, cap - 0.057, 1.152, r * 3.34, 0.215, 1.111, tint, 1)
  for (let s of sides) {
    ledge(f, x + s * 0.485, cap - 0.309, 1.109, 0.291, 0.297, 0.881, 0xcda67e, 1)
    band(f, x + s * 0.485, cap - 0.309, 1.125, 0.134, 0.131, 0x745136)
  }
}
function printHouse(b, k, f, w, h, grade, busy) {
  const base = 2.847,
    cap = h - 1.698,
    span = w - 8.962,
    n = 20,
    space = span / n,
    paint = 0xf1c578
  shell(f, w, h, 0xc5877e)
  f.panel(0, -0.71, base, 0.061, w, 0x837974, 27)
  ledge(f, 0, base - 0.417, 0.641, w, 0.418, 0.612, 0xb19e86, 27)
  ledge(f, 0, base - 0.123, 1.014, w, 0.238, 1.002, 0xe1be8d, 1)
  for (let s of sides) {
    const dx = s * (w / 2 - 2.091)
    pilaster(f, dx, base, h - 0.91, 0.63, 4.112, 0xb9826e)
    for (let j = 0; j < 2; j++)
      ribbon(f, dx, base + 0.714 + 3.843 * j, base + 3.051 + j * 3.843, 0.686, 1.641, 3, linen)
  }
  // Dark, recessed doors still line up with the two mapped shop units.
  row(n, span, (x, i) => {
    if (!busy(x, 1.28)) {
      ribbon(f, x, 0.343, 1.95, 0.117, 1.326, 3, wine)
      fence(f, x, 0.363, 0.193, 1.336, 1.582, iron, 6)
    }
    for (let j = 0; j < 2; j++) {
      const y = base + ((cap - base) * j) / 2
      ribbon(
        f,
        x,
        y + 0.711,
        y + (cap - base) / 2 - 0.827,
        0.123,
        1.625,
        3,
        j ? linen : wine,
        0x8e8e82,
        6 + (i % 5),
      )
      ledge(f, x, y + 0.611, 0.338, 1.929, 0.134, 0.301, 0x986952, 1)
    }
  })
  for (let i = 0; i <= n; i++) column(f, (i - n / 2) * space, base, cap, 0.437, paint)
  for (const [y, d, depth, ink] of [
    [0.078, 0.204, 1.237, paint],
    [0.491, 0.683, 0.96, 0xbc946c],
    [0.94, 0.208, 1.073, 0x8f6544],
    [1.161, 0.276, 1.189, paint],
    [1.469, 0.384, 1.45, 0xe4b978],
  ])
    ledge(f, 0, cap + y, depth, w, d, depth - 0.036, ink, 1)
  row(123, w, (x) => band(f, x, cap + 1.15, 1.205, 0.274, 0.21, 0x987354))
}
function institute(b, k, f, w, h, grade, busy) {
  const warm = b.id === 476297814,
    width = w - 1.267,
    plinth = warm ? 3.768 : 1.219,
    roof = h - 1.264
  shell(f, w, h, warm ? 0x82614b : 0x725c4a, 27)
  const n = warm ? 5 : 4
  row(n, width, (x, i) => {
    if (warm) {
      if (!busy(x, 1.571)) opening(f, x, 0.17, 2.15, 1.334, 1.02, 0.328, 0.194, 0x84685a)
      for (let j = 0; j < 2; j++)
        ribbon(f, x, plinth + 0.831 + j * 4.356, plinth + 3.861 + j * 4.356, 0.147, 2.19, 3, wine, 0x867d72)
    } else {
      ribbon(f, x, plinth + 0.046, roof - 0.407, 0.158, 2.42, 3, 0x57382a, 0x958473, 8 + (i % 3))
    }
  })
  for (let j = 0; j <= n; j++) {
    const u = width * (j / n - 0.5),
      color = warm ? 0xd7b083 : 0xe9d4bc
    if (warm) column(f, u, plinth, roof, 0.474, color)
    else pilaster(f, u, plinth, roof, 0.764, 0.614, color)
  }
  if (warm) {
    ledge(f, 0, plinth - 0.157, 1.131, w, 0.291, 1.107, 0xb68d65, 1)
    ledge(f, 0, plinth - 0.416, 0.793, w, 0.195, 0.739, 0x97786e, 1)
  } else {
    for (let j = 0; j < 5; j++)
      ledge(f, 0, 0.153 + j * 0.231, 0.853 - 0.124 * j, w, 0.239, 0.814 - 0.124 * j, ash, 27)
  }
  ledge(f, 0, roof + 0.313, 1.171, w, 0.664, 1.148, warm ? 0xdac4a1 : 0xede1c9, 1)
  ledge(f, 0, h - 0.461, 1.242, w, 0.268, 1.225, 0x977453, 1)
  ledge(f, 0, h - 0.144, 1.301, w, 0.301, 1.289, ivory)
}

// Dark socle and narrow window stacks at the university approach.
// Trees hide some of the centre of the long wall at 70.
function redWing(b, k, f, w, h, grade, busy) {
  const n = 11,
    dy = (h - 4.16) / 2
  shell(f, w, h, 0xb47b61)
  f.panel(0, -0.56, 3.7, 0.066, w, 0x655454, 27)
  for (const y of [3.68, h - 0.61]) ledge(f, 0, y, 0.353, w, 0.219, 0.302, 0x9e6950, 1)
  cornice(f, w, h, 0xb87857)
  row(n, w - 0.37, (x, i) => {
    const door = i === 8
    if (i % 3 === 1 || i === 8) pilaster(f, x, 3.698, h - 0.721, 0.116, 2.52, 0xd2b89a)
    if (!busy(x, 1.25))
      ribbon(
        f,
        x,
        door ? grade(x) + 0.077 : 0.59,
        3.013,
        0.124,
        door ? 1.98 : 1.809,
        3,
        door ? wine : linen,
        0xa6a4a0,
        10 - (i % 4),
      )
    for (let j = 0; j < 2; j++) {
      const y = 3.712 + j * dy,
        rail = j === 0 && i >= 8
      ribbon(f, x, y + (rail ? 0.214 : 0.808), y + dy - 0.826, 0.193, 1.774, 3, linen, 0x938c83, 6 + (i % 6))
      if (rail) {
        ledge(f, x, y + 0.094, 0.908, 2.556, 0.172, 0.819, 0xb4977d, 1)
        balustrade(f, x, y + 0.171, 0.868, 2.288, ivory)
      }
    }
  })
  drains(f, w, h, 0x544232)
}
function walkup(b, k, f, w, h, grade, busy) {
  const n = 18,
    first = 3.526,
    dy = (h - first - 0.67) / 3
  shell(f, w, h, 0xe7c4a0)
  f.panel(0, -0.648, first, 0.061, w, 0xbd8a62, 1)
  ground(f, w, first, grade, busy, 0x674738)
  crown(f, 0, h, w, 0xffdfbb)
  row(n, w - 0.33, (x, i) => {
    if (i === 8 || i === 9) {
      f.panel(x, grade(x), 3.279, 0.086, 3.211, 0xeac24d, 21)
      if (!busy(x, 1.077)) ribbon(f, x, 0.687, 2.932, 0.134, 1.455, 2, wine)
    }
    const stair = i === 3 || i === 10 || i === 15
    if (stair) {
      pilaster(f, x, first, h - 0.596, 0.181, 1.527, 0xead4b6, 21)
      ribbon(f, x, first + 0.209, h - 0.827, 0.193, 0.918, 2, linen)
      for (let j = 1; j < 5; j++) band(f, x, first + 1.917 * j, 0.262, 1.166, 0.098, linen)
      return
    }
    for (let j = 0; j < 3; j++) {
      const y = first + j * dy,
        rail = [1, 5, 7, 12, 13, 16].includes(i)
      casement(
        f,
        x,
        y + (rail ? 0.222 : 0.817),
        rail ? 1.574 : 1.277,
        dy - (rail ? 0.882 : 1.48),
        0.123,
        i * j + 2,
        i % 3 ? wine : linen,
      )
      if (rail) lattice(f, x, y + 0.162, 2.318, 0.913, i === 13 ? 0x8a7871 : iron)
      if ((j * n + i) % 11 === 4) ac(f, x + 1.021, y + 0.899)
    }
    if (i === 6) pilaster(f, x, first, h - 0.634, 0.343, 0.591, linen)
  })
  dish(f, w * 0.146, 8.116, 1.02)
  ledge(f, 0, first, 0.241, w, 0.183, 0.21, 0xcaa676)
}

// 105/6, facing the return of the National Library. The two galleries
// cantilever over a heavy stone balustrade and a rusticated podium.
function poly(b, k, f, w, h, grade, busy) {
  const raised = 3.024,
    dy = (h - raised - 0.766) / 3,
    n = 13,
    span = w - 0.79
  shell(f, w, h, 0x946a53, 27)
  f.panel(0, -0.581, raised, 0.048, w, 0x786854, 27)
  ledge(f, 0, raised - 0.186, 0.684, w, 0.276, 0.658, 0xb39673, 1)
  cornice(f, w, h, 0x804f43)
  for (const y of [raised + dy, raised + dy * 2]) {
    const wide = (8.9 * span) / n
    ledge(f, 0, y + 0.027, 1.224, wide, 0.212, 1.2, 0x774837, 1)
    fence(f, 0, y + 0.12, 1.182, wide, 0.853, ivory, 119)
    row(9, wide, (u) => {
      for (let s of sides) ledge(f, u + s * 0.69, y - 0.283, 1.011, 0.212, 0.486, 0.991, 0x6d4939)
    })
  }
  row(n, span, (x, i) => {
    const centre = i >= 2 && i < 11
    if (!busy(x, 1.12)) ribbon(f, x, 0.49, 2.372, 0.106, 1.769, 2, linen, 0x969799)
    if (!centre)
      for (let y = raised + 0.58; y < h - 0.61; y += 0.724) band(f, x, y, 0.073, span / n, 0.078, 0x5a4033)
    for (let j = 0; j < 3; j++) {
      const y = raised + j * dy
      ribbon(
        f,
        x,
        y + (centre ? 0.243 : 0.791),
        y + dy - 0.504,
        0.159,
        centre ? 1.876 : 1.471,
        3,
        linen,
        0x9eb2bf,
        6 + ((i + j) % 6),
      )
      if (centre && j === 0) balustrade(f, x, y + 0.107, 0.713, 2.97, 0xdcc4a2)
    }
    pilaster(f, x - (span / n) * 0.5, raised, h - 0.667, centre ? 0.201 : 0.338, 0.193, 0x785240)
  })
  drains(f, w, h)
}
function campus(b, k, f, w, h, grade, busy) {
  const lab = b.id === 56071057,
    tower = b.id === 56071074
  const tone = lab ? 0xbea784 : 0x99887b,
    n = lab ? 14 : tower ? 7 : 8,
    step = (h - 0.532) / (lab ? 4 : 5),
    width = (w - 0.41) / n
  shell(f, w, h, tone, lab ? 1 : 27)
  f.panel(0, -0.72, step, 0.059, w, lab ? 0x766051 : 0x756558, 27)
  row(n, w - 0.41, (x, i) => {
    if (tower && i < 3) {
      const tall = step * 4 - 0.28
      pilaster(f, x, step - 0.28, h - 0.416, 0.278, width - 0.027, 0x534d48, 21)
      ribbon(f, x, step - 0.12, h - 0.545, 0.307, width - 0.173, 4, 0x574e47, 0x98a8ae, 6 + i)
      for (let j = 1; j < 8; j++) band(f, x, step + (j * tall) / 8, 0.381, width, 0.086, ash)
      return
    }
    for (let j = 0; j < (lab ? 4 : 5); j++) {
      const y = j * step,
        door = !lab && i === 4 && j === 0
      if (!j && busy(x, 1.182)) continue
      const lo = door ? grade(x) + 0.072 : y + (lab && j > 0 ? 0.491 : 0.731)
      const main = lab && (j === 1 || j === 2)
      const wide = main ? 1.825 : lab ? 1.544 : i % 3 === 1 ? 1.033 : 1.42
      ribbon(
        f,
        x,
        lo,
        y + step - (j ? 0.526 : 0.69),
        0.108,
        wide,
        main ? 3 : 2,
        linen,
        0x87939d,
        6 + ((j + i) % 6),
      )
      if (main) pilaster(f, x + width * 0.45, y, y + step, 0.277, 0.233, 0x9c815c)
      if (door) ledge(f, x, step - 0.422, 1.457, 3.757, 0.213, 1.432, 0x6f5d53)
      if (!lab && j && i % 3 === 0 && (j + i) % 4 === 1) ac(f, x + 0.952, y + 1.091)
    }
  })
  if (lab) {
    for (const y of [step, step * 3]) ledge(f, 0, y, 0.477, w, 0.261, 0.444, 0x856446)
    for (let y = 0.21; y < step; y += 0.323) band(f, 0, y, 0.079, w, 0.019, 0x483e36)
  }
  ledge(f, 0, h - 0.368, 0.356, w, 0.259, 0.34, 0x8e7965)
  ledge(f, 0, h - 0.114, 0.445, w, 0.201, 0.43, 0xb6a38e)
  drains(f, w, h)
}
function campusArch(b, k, f, w, h, grade, busy) {
  const tone = 0xd5ad7d
  shell(f, w, h, tone)
  f.panel(0, -0.61, 3.708, 0.052, w, 0xb38b6f, 1)
  row(9, w - 1.11, (x, i) => {
    const entry = i === 7
    if (!busy(x, 1.042)) {
      if (entry) opening(f, x, grade(x), 2.108, 1.077, 0.783, 0.347, 0.266, ivory, 0.174, wine)
      else casement(f, x, 0.939, 1.471, 1.951, 0.154, i, linen)
    }
    opening(f, x, 4.41, 9.963, 1.077, 1.37, 0.291, 0.217, 0xc49666)
    for (let j = 0; j < 2; j++)
      ribbon(f, x, 4.491 + 2.911 * j, 7.026 + 2.911 * j, 0.191, 1.912, 3, linen, 0x998d82, 8 - j)
    pilaster(f, x - 1.404, 3.962, h - 0.96, 0.426, 0.421, 0xe6c491)
  })
  ledge(f, 0, 3.873, 0.414, w, 0.309, 0.386, 0x9b7357, 1)
  cornice(f, w, h, 0xc39c6d)
}

// Narrow adjoining pieces on the ascent from Aram. Only the lower
// storeys are clear in the view along the curb.
function seam(b, k, f, w, h, grade, busy) {
  const tall = b.id === 1013678610
  shell(f, w, h, tall ? 0xd2b896 : 0xe0be99)
  row(2, w - 0.127, (x, i) => {
    if (!busy(x, 1.561)) {
      ribbon(f, x, grade(x) + 0.212, 3.327, 0.124, w * 0.43, 3, tall ? wine : linen, 0xccc1aa, i + 15)
      band(f, x, 3.417, 0.251, w * 0.48, 0.284, tall ? 0x723835 : 0x694532)
    }
    for (let j = 0; j < 5; j++) {
      const y = 3.747 + j * 3.196
      ribbon(f, x, y + 0.687, y + 2.392, 0.132, 2.015, 3, wine, 0x9a9189, 6 + j)
      if (j > 1 && i === 1 && tall) lattice(f, x, y + 0.131, 2.391, 0.912, ash)
    }
  })
  pilaster(f, w * 0.482, 0.19, h - 0.041, 0.27, 0.091, ash, 21)
  ledge(f, 0, 3.663, 0.487, w, 0.161, 0.451, 0x53392f)
  ledge(f, 0, h - 0.291, 0.573, w, 0.213, 0.55, 0x724e3d)
}
function aghayan(b, k, f, w, h, grade, busy) {
  const n = 5
  shell(f, w, h, 0xad7961)
  row(n, w - 0.39, (x, i) => {
    const angle = i % 2 === 0
    if (!busy(x, 1.445)) {
      if (i === 1) ribbon(f, x, grade(x) + 0.123, 3.155, 0.163, 1.81, 3, wine)
      else casement(f, x, 0.754, 1.38, 2.181, 0.181, i, wine)
    }
    for (let j = 0; j < 3; j++) {
      const y = 3.71 + j * 3.198
      if (angle) {
        pilaster(f, x, y, y + 3.177, 0.601, 2.635, 0xb78267)
        ribbon(f, x, y + 0.766, y + 2.65, 0.676, 2.06, 3, wine, 0xa09d93, 6 + i + (j % 2))
      } else casement(f, x, y + 0.761, 1.176, 1.856, 0.151, j + i, wine)
    }
  })
  drains(f, w, h)
  ledge(f, 0, h - 0.241, 0.812, w, 0.319, 0.777, 0x794e38)
}

const faces = new Map([
  [1013678610, [[3], seam]],
  [1565320093, [[3], seam]],
  [627503891, [[3], aghayan]],
  [219747284, [[5], redWing]],
  [820106663, [[1], walkup]],
  [1178476, [[5], poly]],
  [56071057, [[18], campus]],
  [56071058, [[15], campus]],
  [56071074, [[1], campus]],
  [49173260, [[3], campusArch]],

  [217850628, [[11], darkRow]],
  [217850629, [[3], darkRow]],
  [168367914, [[15, 28, 30], highrise]],
  [820111173, [[1], bank]],
  [820111174, [[1], lowShop]],
  [133008184, [[3], printHouse]],
  [476297814, [[1], institute]],
  [217516901, [[7], institute]],
  [217834448, [[4], lake]],
  [678756165, [[5, 7], shops]],
  [678756166, [[4], shops]],
  [133144307, [[0], first]],
  [1565320083, [[3], gallery]],
  [464554695, [[1], third]],
  [168367681, [[3], fourth]],
  [1013678609, [[6], eighth]],
  [1013678611, [[2, 3], lane]],
  [168367675, [[3], nineteenth]],
  ...Array.from(tenements, ([id, q]) => [id, [[q.edge], homes]]),
])
export function teryanFace(b, k) {
  const q = faces.get(b.id)
  if (!q || !q[0].includes(k)) return
  if (b.id === 168367675 && b.pts[0].x < -6100) return
  if (b.id === 56071074 && b.pts[0].x < -5140) return
  return q[1]
}
