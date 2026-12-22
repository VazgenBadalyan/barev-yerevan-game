// Hakob Paronyan curves below Kond. The high end of each lot is y = 0.
// Exposed basement walls run down to the actual street mesh. The long block
// has two OSM IDs and a single continuous line of enclosed balconies.
import { band, casement, ledge, opening, iron, linen, row, sides, balustrade } from './amiryanStone.js'
import { ac, dish, cornice, lattice } from './amiryanWest.js'
import { apron, ribbon, loggia } from './saryanFronts.js'
const shell = 0xb99a83,
  sand = 0xdec8a7,
  coal = 0x413937,
  dark = 0x27292e,
  pale = 0xe0dacb,
  brick = 0x956858
const patches = [0xb09989, 0xad9b92, 0x948275, 0xac9181, 0xb29285, 0xb9a695, 0x9e9181, 0xc49f8a]
const frames = [0xdbd5c9, 0x916f61, 0xe2dac4, 0x837e72, 0x79665e, 0xebe1cb, 0xc5c6bc]
const glazing = [0x87a4ab, 0x9e9893, 0x73929d, 0x96abb3, 0x757777, 0x939793, 0x9aa789]
function face(f, w, h, grade, paint, kind = 1) {
  const y = Math.min(-0.2, grade(-w * 0.5), grade(w * 0.5), grade(0)) - 0.55
  f.panel(0, y, h, 0.029, w, paint, kind)
}
function drum(f, x, y, w) {
  // Curved iron balconies on No. 22. Narrow rails stand clear of the doors.
  const pt = (t, level) => [x + Math.sin(t) * w * 0.5, level, 0.09 + 0.94 * Math.cos(t)]
  const bar = (a, b, lo, hi, paint) => {
    f.quad([pt(a, lo), pt(b, lo), pt(b, hi), pt(a, hi)], 21, paint, null, 0.87)
  }
  for (let j = 0; j < 12; j++) {
    const t = (j / 12 - 0.5) * Math.PI,
      u = t + Math.PI / 12
    bar(t, u, y - 0.18, y + 0.04, 0xc5a080)
    for (const top of [0, 0.86, 0.98]) bar(t, u, y + top, y + top + 0.04, iron)
    bar(t, t + 0.034, y, y + 1, iron)
    for (const level of [y - 0.18, y + 0.04])
      f.quad(
        [pt(t, level), pt(u, level), [x, level, 0.09], [x, level, 0.09]],
        21,
        0xb2937c,
        null,
        level < y ? 0.45 : 0.89,
      )
  }
}
function longBlock(b, k, f, w, h, grade, busy) {
  const wing = b.id === 1181116177
  const south = wing ? k === 3 : k === 0
  const count = wing ? 11 : 15,
    span = w / count
  face(f, w, h, grade, 0xa58c78)
  // Service doors and a darker plinth at the lower end of the slope.
  row(count, w, (x, i) => {
    const ground = grade(x)
    if (ground < -3.4) {
      const rowCount = Math.floor((-ground - 2) / 2.66)
      for (let j = 1; j <= rowCount; j++) {
        const y = ground + 2.82 + (j - 1) * 2.66
        if (y + 1.62 > 2.97) break
        ribbon(f, x, y, y + 1.195, 0.157, span * 0.56, 3, 0x917d69, 0x6d767c)
        ledge(f, x, y - 0.184, 0.258, span * 0.605, 0.142, 0.22, 0xbba184)
      }
    }
    if (ground < 2.4) {
      f.panel(x, ground - 0.38, 3.01, 0.05, span, 0x79665c, 22)
      if (!busy(x, span * 0.35)) {
        const garage = south && i % 4 !== 2
        const l = garage ? 2.8 : 1.7
        const y = Math.min(0.064, ground)
        f.panel(x, y, y + 2.52, 0.13, l, garage ? 0x696a69 : 0x463a31, 21)
        for (let j = 0; j < (garage ? 6 : 1); j++) band(f, x, y + 0.28 + j * 0.39, 0.152, l, 0.032, coal)
        if (!garage) ribbon(f, x, y + 0.83, y + 2.35, 0.163, 1.46, 3, 0x746455, 0x7a8588)
      }
    }
  })
  const step = (h - 3.56) / 9
  // Sill courses run through the structural grid while owners have filled in
  // the terraces with different joinery, parapets and air conditioning units.
  for (let j = 0; j < 9; j++) {
    const y = 3.02 + j * step
    ledge(f, 0, y, 0.924, w, 0.207, 0.91, 0x887565)
    row(count, w, (x, i) => {
      const seed = i * 37 + j * 61 + i * j * 11 + (wing ? 71 : 11) + (south ? 0 : 48)
      const stair = i === (wing ? 4 : 7)
      const tone = patches[seed % 8]
      const depth = stair ? 0.26 : 0.79 + 0.03 * (seed % 4)
      const open = !stair && (seed % 14 === 3 || seed % 17 === 1)
      const paint = frames[seed % 7]
      const glass = glazing[Math.floor(seed / 3) % 7]
      if (stair) {
        f.panel(x, y + 0.04, y + step - 0.032, depth, span - 0.08, 0x786456, 1)
        ribbon(
          f,
          x,
          y + 0.47,
          y + step - 0.63,
          depth + 0.06,
          span * 0.73,
          3,
          0x6f635e,
          j % 4 === 1 ? 0x4f889b : 0x77716c,
        )
        band(f, x, y + 0.26, depth + 0.065, span * 0.83, 0.27, 0x79594e)
      } else if (open) {
        ribbon(f, x, y + 0.25, y + step - 0.34, 0.082, span - 0.39, 4, paint, glass)
        f.panel(x, y + 0.1, y + 0.71, 0.9, span - 0.11, j % 2 ? 0x6d4640 : 0x5e605a, 1)
        band(f, x, y + 0.98, 0.932, span, 0.055, iron)
        row(8, span, (u) => band(f, u, y + 0.84, 0.936, 0.032, 0.28, iron), x)
      } else {
        const sill = y + 0.845 + 0.052 * (seed % 4),
          hi = y + step - 0.22
        f.panel(x, y + 0.064, y + step - 0.03, depth, span - 0.036, tone, 1)
        ribbon(f, x, sill, hi, depth + 0.022, span - 0.268, 4 + (seed % 3), paint, glass, 6 + (seed % 6))
        if (seed % 9 === 1 || seed % 13 === 0) ac(f, x + span * 0.235, y + 0.467, depth + 0.447)
        if (seed % 25 === 0) dish(f, x - span * 0.32, y + 0.97, depth + 0.534)
      }
      if (i % 2 === 0 || stair)
        ledge(f, x - span / 2 + 0.068, y + step / 2, 0.967, 0.136, step - 0.11, 0.94, 0x9c8b7c, 1)
    })
  }
  const stair = (wing ? 4.5 : 7.5) * span - w / 2
  // Raised stair head behind the continuous coping.
  ledge(f, stair, h + 0.48, 0.089, span * 1.18, 1.44, 2.81, 0x978372, 1)
  row(4, span * 0.954, (x) => band(f, x, h + 0.62, 0.132, span * 0.177, 0.47, 0x544b46), stair)
  ledge(f, stair, h + 1.227, 0.241, span * 1.28, 0.146, 3.06, 0x695653)
  ledge(f, 0, h - 0.41, 1.065, w, 0.425, 1.053, 0x827065)
  ledge(f, 0, h - 0.085, 1.145, w + 0.075, 0.156, 1.125, 0xc0a58b)
}
function endPanel(b, k, f, w, h, grade) {
  face(f, w, h, grade, 0xaf8c7a)
  for (let j = 0; j < 10; j++) band(f, 0, h - (j + 0.1) * 3.29, 0.047, w, 0.077, 0x907662)
  for (const s of sides) ledge(f, s * (w * 0.5 - 0.11), h * 0.5, 0.16, 0.155, h, 0.15, 0xb9957c)
  if (b.id !== 98621080) return
  band(f, w * 0.24, 13.16, 0.09, 3.19, 2.75, 0x344460)
  for (let j = 0; j < 4; j++)
    band(f, w * 0.24, 12.58 + j * 0.38, 0.101, 2.5 - (j % 2) * 0.62, 0.086, 0x998d89)
  const sill = grade(0)
  row(6, w - 0.642, (x) => {
    const y = grade(x)
    ribbon(f, x, y + 0.17, y + 3.09, 0.16, 2.48, 3, 0x624b35, 0x7c674c)
    band(f, x, y + 3.23, 0.237, 2.64, 0.19, 0xb38756)
  })
  ledge(f, 0, sill + 3.58, 1.06, w, 0.4, 1.055, 0xb45b2d)
}
function arcade(b, k, f, w, h, grade, busy) {
  const n = b.id === 98621048 ? 14 : 10,
    rooms = Math.max(-0.248, Math.min(3.94, grade(0) + 4.49)),
    step = (h - rooms) / 3,
    span = w / n
  face(f, w, h, grade, 0x956756)
  ledge(f, 0, rooms - 0.4, 0.316, w, 0.236, 0.31, 0x805344)
  ledge(f, 0, rooms - 0.15, 0.233, w, 0.11, 0.22, 0xd4aa89)
  row(n, w, (x, i) => {
    const ground = grade(x)
    if (!busy(x, 1.02) && ground < rooms - 1.67) {
      const sill = ground + 0.14
      if (n === 10 && i === 2) {
        opening(f, x, sill, rooms + 0.74, 1.256, 1.15, 0.234, 0.23, 0xb9896e, 0.187, 0x274250)
        ribbon(f, x, sill + 0.14, rooms + 0.63, 0.078, 2.46, 3, 0xa1a09b, 0x576a6e)
      } else {
        ribbon(f, x, sill, rooms - 0.644, 0.164, span * 0.84, 3, n === 14 ? 0x28516b : 0x56372c, 0x687d89)
        if (sill < -0.69) band(f, x, sill + 2.97, 0.266, span * 0.89, 0.12, 0x7a665e)
      }
    }
    for (let j = 0; j < 3; j++) {
      if (n === 10 && i === 2 && j === 0) continue
      const y = rooms + j * step,
        seed = i * 11 + j * 7
      const rails = n === 14 && (i === 4 || i === 5 || i === 8 || i === 9)
      const box = n === 10 && (i === 1 || i === 7)
      if (box) {
        if (j === 2) loggia(f, x, y, span - 0.11, step, seed, 0x986559)
        else {
          ribbon(f, x, y + 0.12, y + 2.37, 0.092, 1.8, 3, linen)
          lattice(f, x, y + 0.14, span - 0.17, 0.93, 0x6f5149)
          if (i === 1 && j === 1) dish(f, x + 1.04, y + 1.38, 1.26)
        }
      } else if (rails) {
        ribbon(f, x, y + 0.12, y + step - 0.44, 0.11, 1.41, 2, seed % 2 ? linen : coal)
        if (j === 0) balustrade(f, x, y + 0.17, 0.592, 2.28, sand, 0.76)
        else drum(f, x, y + 0.18, 2.59)
      } else {
        casement(f, x, y + 0.676, 1.46, step - 1.527, 0.097, seed, seed % 3 ? 0xc6b8a4 : 0x733f2b)
        if (seed % 5 === 0) ac(f, x - 1.026, y + 1.94)
      }
    }
  })
  cornice(f, w, h, 0xc19272)
}

// Around the bend at the western end of the street the terrace drops
// faster than the rear lanes. Bring the lowest course down to the sidewalk.
function bend(b, k, f, w, h, grade, busy) {
  const no = b.id
  if (no === 424287701) {
    face(f, w, h, grade, 0xc9b599, 24)
    const x = w * 0.169,
      lo = -3.83
    f.panel(0, Math.min(lo - 0.24, grade(0) - 0.69), lo, 0.07, w, 0x826b5d, 22)
    ledge(f, x, lo - 0.133, 0.55, w * 0.61, 0.27, 0.54, shell)
    opening(f, x, lo, -1.973, 2.04, 1.42, 0.299, 0.237, 0xd6bd9e, 0.22, 0x344351)
    ribbon(f, x, lo + 0.04, -2.01, 0.166, 4.06, 5, 0x766451, 0x47505e)
    for (const j of [0, 1]) {
      for (const m of [0.048, 0.296])
        ribbon(f, m * w, j * 3.45 + 0.18, j * 3.45 + 2.94, 0.097, 1.908, 2, 0x918c7c, 0x647f8e)
      ribbon(f, -w * 0.315, j * 3.45 + 0.71, j * 3.45 + 2.94, 0.097, 1.269, 2, linen, 0x687681)
    }
    ledge(f, x, h - 0.101, 0.372, w * 0.641, 0.195, 0.34, 0x9a7052)
    ledge(f, -w * 0.157, (h + lo) * 0.5, 0.37, 0.22, h - lo, 0.34, 0xbbab95)
    ribbon(f, -w * 0.32, lo + 0.41, lo + 2.9, 0.074, 1.52, 2, linen)
    return
  }
  if (no === 1042654421) {
    face(f, w, h, grade, 0x796a59, 22)
    ribbon(f, 0, grade(0) + 0.15, h - 0.98, 0.127, w - 0.741, 7, 0x655e54, 0x5b6667)
    apron(f, 0, h - 0.477, w, 0xe7d1ad)
    return
  }
  if (no === 563571179) {
    face(f, w, h, grade, 0x817968, 27)
    ledge(f, 0, h - 0.633, 0.338, w, 1.18, 0.325, 0x877f70, 21)
    const n = k === 1 ? 2 : 5
    ledge(f, 0, h - 1.304, 0.391, w, 0.128, 0.382, 0xb9b4ab)
    const deck = grade(0) + 4.48
    if (deck < h - 1.25) ledge(f, 0, deck, 0.274, w, 0.234, 0.257, 0xa29883)
    row(n, w - 0.23, (x, i) => {
      if (busy(x, 0.93)) return
      const bottom = grade(x)
      ribbon(f, x, bottom + 0.482, h - 1.54, 0.132, w / n - 0.264, 2, 0x676462, i === 2 ? 0x9c3436 : 0x6e868d)
      band(f, x, bottom + 2.79, 0.208, w / n - 0.21, 0.127, coal)
    })
    return
  }
  if (no === 563571183) {
    // Green glazing sits in two long bands with dark blue stone between.
    face(f, w, h, grade, 0x344152, 27)
    for (let j = 0; j < 2; j++) {
      const y = 4.13 + j * 3.47
      for (const side of sides)
        ribbon(f, side * w * 0.24, y, y + 2.73, 0.149, w * 0.448, 5, 0x758885, 0x35969e, 7)
      ledge(f, 0, y - 0.29, 0.246, w, 0.475, 0.227, 0x2d394c)
    }
    const top = h - 0.122
    for (const s of sides) {
      ledge(f, s * w * 0.48, top - 1.43, 0.754, 0.072, 2.87, 0.721, 0x364b43)
      ledge(f, s * w * 0.48, top - 2.25, 0.871, 1.02, 0.364, 0.756, 0x577049)
    }
    ledge(f, 0, top + 0.007, 1.55, w + 0.372, 0.08, 1.5, 0x31705f)
    ledge(f, 0, top, 1.17, w + 0.132, 0.152, 1.16, 0x40786c)
    row(6, w - 0.165, (x) => band(f, x, top - 1.496, 0.245, 0.083, 2.947, iron))
    ribbon(f, 0, h - 2.974, h - 0.21, 0.118, w - 0.344, 7, 0x406260, 0x40807f)
    return
  }
  if (no === 1193176066) {
    face(f, w, h, grade, 0xc1ac81)
    ribbon(f, 0, 3.725, h - 0.544, 0.148, w - 0.18, 3, 0x733c50, 0x873949)
    for (const s of sides) casement(f, s * 1.571, 4.186, 1.17, 1.432, 0.347, 4, 0xe2cfac)
    ledge(f, 0, 3.463, 0.57, w + 0.11, 0.237, 0.51, 0x813330)
    return
  }
}

// The two restaurant corners framing the entrance to Dzorapi.
function crossing(b, k, f, w, h, grade, busy) {
  const tower = b.id === 424279801
  face(f, w, h, grade, tower ? 0xb49274 : 0xce9464)
  const returnWall = tower && k === 4
  const n = returnWall ? 6 : Math.max(2, Math.round(w / 3.6))
  const span = w / n,
    floors = tower ? 3 : 2,
    step = (h - 3.9) / floors
  for (let j = 0; j < floors; j++) {
    const y = 3.63 + j * step
    row(n, w, (x, i) => {
      if (!tower) {
        opening(f, x, y + 0.81, y + 2.312, 0.672, 0.424, 0.238, 0.131, 0xe5b880, 0.168, 0x3b3235)
        ribbon(f, x, y + 0.811, y + 2.27, 0.086, 1.236, 2, 0x774734)
      } else if (returnWall) {
        ribbon(f, x, y + 0.268, y + step - 0.393, 0.125, 0.847, 1, 0x5b4943, 0x686c68)
      } else {
        if (j === 2 && i === n - 1) lattice(f, x, y + 0.1, span - 0.32, 1.22, 0x393337)
        ribbon(f, x, y + 0.204, y + step - 0.33, 0.117, span - 0.397, 3, coal, 0x7e8582)
      }
    })
    ledge(f, 0, y - 0.139, 0.237, w, 0.25, 0.21, tower ? 0x71584c : 0xb7855b)
  }
  row(n, w, (x, i) => {
    const y = grade(x)
    if (busy(x, 1.02) || y > 2.45) return
    if (!tower) opening(f, x, y, 2.02, Math.min(1.32, span * 0.4), 1.12, 0.23, 0.173, sand, 0.167, 0x493331)
    else ribbon(f, x, y + 0.145, 3.182, 0.102, span * 0.787, 2, 0x643f2b, 0x736457)
  })
  cornice(f, w, h, tower ? 0xb19473 : 0xf1ce98)
}

export function paronyanStudy(b, k) {
  if ((b.id === 424279801 && (k === 2 || k === 4)) || (b.id === 424279796 && (k === 10 || k === 9)))
    return crossing
  if (
    ((b.id === 424287701 || b.id === 1042654421 || b.id === 563571183) && k === 0) ||
    (b.id === 1193176066 && k === 5) ||
    (b.id === 563571179 && k < 2)
  )
    return bend
  if (b.id === 98621080) return k === 0 || k === 2 ? longBlock : k === 3 ? endPanel : null
  if (b.id === 1181116177) return k === 1 || k === 3 ? longBlock : k === 0 ? endPanel : null
  if ((b.id === 98621048 || b.id === 218635820) && k === 0) return arcade
}
