import { frontages } from './cityRecords.js'
import * as T from 'three'
import { avenueRetail } from './northRetail.js'
import { coffeeFace } from './northKiosk.js'
import { avenueFace } from './northFronts.js'
import { avenueCoords, avenuePoint, avenueAngle, northBuildings } from './northPlan.js'
import { opening, ledge, band, row } from './amiryanStone.js'
import { Stone, masonry } from './stonework.js'
import { streets } from './streets.js'
import { label, PI, flat, paint } from './engine.js'

// Labels use the mapped order of the street level businesses, independent of
// the residential modules above them. No advertising images are loaded.
const windows = [
  [-1, 104, 'TEAM', 8],
  [-1, 122, 'SAC VOYAGE', 5],
  [-1, 129, 'GEOX', 5],
  [-1, 137, 'BALDININI', 4],
  [-1, 147, 'VIVA', 8],
  [-1, 154, 'ECCO', 5],
  [-1, 163, 'HERMITAGE', 7],
  [-1, 180, 'ESPRESS IT', 0],
  [1, 120, 'iSTORE', 8],
  [1, 127, 'SEGAFREDO', 0],
  [1, 145, 'ALFRED', 7],
  [1, 168, 'COFIX', 0],
  [1, 181, 'UCOM', 8],
  [-1, 268, 'COFFEE CENTER', 0],
  [-1, 296, 'NYX', 7],
  [-1, 309, 'BABA', 1],
  [-1, 316, '202°F', 0],
  [-1, 329, 'IN TEMPO', 2],
  [-1, 349, 'SEGAFREDO', 0],
  [-1, 359, 'SORRISO', 1],
  [-1, 372, 'EVOCABANK', 8],
  [1, 281, 'TIME', 7],
  [1, 353, 'SALI', 5],
  [1, 363, 'UNO', 3],
  [1, 380, 'ARMOS', 5],
  [1, 389, 'BURGER KING', 2],
  [1, 404, 'LA BOHÈME', 2],
  [-1, 408, 'BOSS', 3],
  [-1, 415, 'EMPORIO ARMANI', 4],
  [1, 440, 'MIS’', 4],
  [1, 448, 'NORTH AVENUE', 2],
  [1, 482, 'UMBERTO', 3],
  [1, 503, 'GOLDEN PALACE', 2],
  [-1, 493, 'MASSIMO DUTTI', 3],
  [-1, 524, 'ՄԱՍՍԻՄՈ ԴՈՒՏՏԻ', 4],
]
const colors = {
  arches: 0xffedd9,
  tower: 0xf9ccc0,
  nord: 0xe9d6bd,
  circle: 0xf9ebd7,
  sand: 0xefcfab,
  terraces: 0xffeadf,
  loggia: 0xebccac,
  arcade: 0xffecdf,
  bay: 0xe6c5b6,
  palace: 0xffeee4,
  corner: 0xf6ddba,
}
const dark = 0x313234,
  tan = 0xcdac89,
  white = 0xffffff
const signs = new Map()
function lettering(title) {
  if (!signs.has(title)) {
    const food = /COFFEE|SORRISO|LA BOH|SEGAFREDO|ESPRESS|TEMPO/.test(title)
    signs.set(
      title,
      label(
        title,
        food ? '#612b26' : '#23221f',
        food ? '#ffeac4' : '#f6edda',
        Math.max(4, title.length * 0.62),
      ),
    )
  }
  return signs.get(title)
}
function glass(f, x, y, w, h, d, seed) {
  f.panel(x, y, y + h, d, w, 0x393635, 21)
  f.panel(x, y + 0.067, y + h - 0.07, d + 0.018, w - 0.13, 0xd2dfe4, 6 + (Math.abs(seed) % 6), 0.81)
  if (w > 1.55) f.panel(x, y, y + h, d + 0.029, 0.064, 0x494238, 21)
  if (w > 2) f.panel(x, y + h - 0.52, y + h - 0.46, d + 0.032, w, 0x343331, 21)
}
function rail(f, w, y, d, tint = dark) {
  f.box(tint, 0, y + 0.97, d, w, 0.071, 0.074, 0, false)
  f.panel(0, y + 0.086, y + 0.143, d, w, tint, 21)
  const n = Math.floor(w / 0.166)
  for (let j = 0; j <= n; j++) f.panel(w * (j / n - 0.5), y + 0.11, y + 0.954, d, 0.038, tint, 21)
}
function stoneBay(f, w, h, style, idx, seed, ground) {
  const tint = colors[style],
    pale = f.b.kind === 1
  const rise = h - ground - 0.38,
    floors = Math.max(2, Math.round(rise / 3.37)),
    step = rise / floors
  const inset = style === 'loggia' || style === 'terraces' || style === 'circle' || style === 'bay'
  const balcony = inset
    ? style === 'circle' || idx % 3 !== 1
    : style === 'arches'
      ? idx % 3 === 1
      : style === 'arcade' && idx % 4 === 2
  const pier = Math.max(0.45, Math.min(1.61, w * (balcony ? 0.18 : 0.265)))
  f.panel(0, ground, h, -0.96, w + 0.052, tint, undefined, 0.76)
  for (const k of [-1, 1]) {
    f.panel(k * (w - pier / 2) * 0.5, ground, h, 0, pier * 0.5 + 0.048, tint)
    const l = k * (w - pier) * 0.5
    f.quad(
      [
        [l, ground, 0],
        [l, h, 0],
        [l, h, -0.96],
        [l, ground, -0.96],
      ],
      f.b.kind,
      tint,
      null,
      0.6,
    )
  }
  if (style === 'arches' || style === 'arcade') {
    f.arch(0, h - 2.81, (w - pier) * 0.47, h - 2.96, h - 0.37, w + 0.05, 0.68, 'glass', 0.11)
    f.panel(0, h - 0.55, h, 0.07, w + 0.02, 0xe0bb90, 3)
  }
  for (let j = 0; j < floors; j++) {
    const y = ground + j * step,
      opening = w - pier
    if ((style === 'arches' || style === 'arcade') && j === floors - 1) {
      glass(f, 0, y + 0.12, opening - 0.1, step - 2.86, -0.45, seed + j)
      rail(f, opening, y, 0.04)
      continue
    }
    if (balcony) {
      const curved = style === 'circle' || style === 'bay'
      glass(f, 0, y + 0.17, opening * 0.88, step - 0.34, -0.84, seed + j)
      if (curved) {
        // A shallow arc segmented in plan gives the curved balconies depth.
        const n = 8
        for (let a = 0; a < n; a++) {
          const t = a / n - 0.5,
            T = t + 1 / n,
            u = opening * t,
            v = opening * T
          const D = 0.66 * (1 - t * t * 4),
            E = 0.66 * (1 - T * T * 4)
          const g = f.shift((u + v) / 2, (D + E) / 2, Math.atan2(E - D, v - u))
          const span = Math.hypot(v - u, D - E) + 0.024
          g.panel(0, y, y + 0.33, 0, span, 0xe7d5bf)
          g.panel(0, y + 1.021, y + 1.101, 0, span, dark, 21)
          g.panel(0, y + 0.31, y + 1.04, 0, 0.051, dark, 21)
          f.quad(
            [
              [u, y + 0.31, -0.91],
              [v, y + 0.31, -0.91],
              [v, y + 0.31, E],
              [u, y + 0.31, D],
            ],
            1,
            0xb89a7f,
          )
        }
      } else {
        f.box(pale ? 0xc4aa8d : 0xc08871, 0, y + 0.13, -0.276, w + 0.06, 0.26, 1.24)
        rail(f, opening, y + 0.23, 0.19)
      }
    } else {
      const paired = w > 4.5 && style !== 'tower'
      const width = opening * (style === 'corner' ? 0.57 : style === 'tower' ? 0.75 : 0.85)
      f.panel(0, y, y + step + 0.015, 0, opening + 0.04, tint)
      if (paired) {
        for (const k of [-1, 1])
          glass(f, k * width * 0.25, y + 0.57, width * 0.48, step - 1.12, 0.042, j + seed + k)
      } else glass(f, 0, y + 0.58, width, step - 1.09, 0.042, j + seed)
      f.panel(0, y + 0.41, y + 0.58, 0.092, width + 0.16, pale ? 0xcbb395 : 0xbe8f7a, 21)
      if (style === 'corner' || style === 'palace') {
        f.panel(0, y + step - 0.52, y + step - 0.13, 0.11, width + 0.27, 0xe4bd96, 3)
        if (style === 'corner' && idx % 3 === 1) rail(f, width, y + 0.44, 0.16)
      }
    }
  }
}
function shop(f, w, style, idx, seed, base, entry, paintSign, retail) {
  const arched = ['arches', 'arcade', 'bay'].includes(style)
  const tall = base > 6
  const size = w - (arched ? 0.99 : 0.57)
  const radius = size * 0.5,
    h = arched ? Math.min(4.73, base - radius - 0.63) : base - 0.78
  const d = arched ? -0.78 : -0.31
  const kind = entry?.[3] ?? [4, 5, 6, 3, 0, 7, 2, 1][seed % 8]
  if (arched) {
    f.arch(0, h, radius, 0.14, base + 0.02, w + 0.02, 1.05, 'glass')
    f.pillar(-w / 2, 0.04, 0.06, h, 0.211, tan)
  } else {
    f.panel(0, 0.02, base, -0.61, w + 0.05, 0x62554c)
    f.box(style === 'nord' ? 0x53473a : tan, -w / 2, base * 0.5, -0.23, 0.56, base, 0.94)
    if (tall) glass(f, 0, 4.41, size, base - 4.8, d, idx + 3)
  }
  const top = Math.min(h - 0.12, 4.48)
  f.panel(0, 0.19, top, d, size, white, 12 + kind)
  f.box(0x3b332e, 0, 0.12, -0.18, w, 0.24, 1.33)
  for (const k of [-1, 1]) {
    f.box(dark, size * 0.26 * k, top * 0.5, d + 0.05, 0.056, top, 0.08, 0, false)
    if ((idx + 1) % 3 === 0) f.box(0xdbc7a7, k * 0.12, 1.31, d + 0.142, 0.037, 0.57, 0.068, 0, false)
  }
  if (retail.front(f, entry?.[2], size, top, d, paintSign)) return
  if (paintSign) {
    const name = entry[2],
      W = Math.min(size - 0.08, Math.max(2.46, name.length * 0.368 + 0.56))
    f.box(0x322a24, 0, top - 0.12, d + 0.15, W + 0.1, 0.62, 0.18)
    f.sign(lettering(name), 0, top - 0.12, d + 0.25, W, 0.569)
    if ([0, 1, 2].includes(kind)) {
      const col = kind === 1 ? 0x833031 : kind === 0 ? 0x21473e : 0x292930
      f.box(col, 0, 3.17, 0.16, size - 0.11, 0.127, 1.41)
      f.box(col, 0, 3.02, 0.859, size - 0.11, 0.24, 0.076)
      f.box(0xe6c899, 0, 2.91, 0.9, size - 0.097, 0.029, 0.045, 0, false)
    }
  }
}
function elevation(f, w, h, style, id, edge, retail) {
  const view = avenueFace(id, edge)
  const base =
    view?.base ??
    (style === 'corner'
      ? 5.12
      : style === 'arches' || style === 'arcade'
        ? 8.12
        : style === 'nord'
          ? 6.05
          : 5.86)
  const n = view?.count ?? Math.max(1, Math.round(w / (style === 'nord' ? 4.53 : 5.43))),
    span = w / n
  const side = Math.sign(f.x)
  const names = windows.filter(([s]) => side === s)
  let previous
  for (let i = 0; i < n; i++) {
    const g = f.shift(((i + 0.5) / n - 0.5) * w, 0)
    const seed = Math.abs((id % 127) + i * 7 + Math.round(f.x + f.z))
    const nearest = (Math.abs(g.x) > 26 ? [] : names)
      .filter(([, v]) => Math.abs(v - g.z) < 5.4)
      .sort((a, b) => Math.abs(a[1] - g.z) - Math.abs(b[1] - g.z))[0]
    shop(
      g,
      span,
      view?.shop ?? style,
      i,
      seed,
      base,
      nearest,
      nearest && nearest !== previous && !(id === 475896783 && view && i >= 3 && i <= 5),
      retail,
    )
    previous = nearest
    if (view) continue
    if (style === 'nord') {
      const d = (h - base) / 7
      for (let k = 0; k < 7; k++) {
        const y = base + k * d
        g.panel(0, y, y + d, 0, span + 0.03, 0x423d35)
        glass(g, 0, y + 0.48, span, d - 0.52, 0.073, k + seed)
        g.box(0xcdba9f, 0, y + 0.169, 0.19, span + 0.036, 0.43, 0.72)
      }
    } else stoneBay(g, span, h, style, i, seed, base)
  }
  if (view) {
    view.draw(f, h, w, base)
    if (id === 475896783)
      f.sign(label('HOTEL NORTH AVENUE', '#232829', '#ffe9bd', 10), 0, 4.494, 1.942, 8.15, 0.702)
    return
  }
  f.box(0x605047, 0, base - 0.13, 0.03, w + 0.03, 0.25, 0.51)
  f.cornice(w, h - 0.31, 0.73, f.b.kind ? 0xd7bc9c : 0xc4927d)
  if (style !== 'nord' && style !== 'tower') {
    f.panel(0, h + 0.16, h + 0.48, 0, w, 0x756458, 21)
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      f.panel(u, h + 0.45, h + 1.03, 0.03, span - 0.12, 0x675a4a, 21)
      for (const k of [-1, 0, 1]) f.panel(u + k * span * 0.31, h + 0.45, h + 1.03, 0.067, 0.068, 0xdcb48c, 21)
    }
  }
}

function palace(b) {
  // Flatiron entrance between Abovyan and Northern Avenue.
  const f = b.edge([14.02, 523.36], [16.84, 526.23])
  f.panel(0, 0.42, 36, 0.27, 4.42, 0xffebd3)
  f.panel(0, 0.5, 4.66, 0.42, 3.92, white, 14)
  for (let k = -1; k <= 1; k++) f.box(0xb79a64, k * 1.07, 2.29, 0.55, 0.09, 3.77, 0.17)
  for (let k = 0; k < 4; k++) f.box(0x887d70, 0, 0.08 * (4 - k), 0.52 + 0.31 * k, 4.71, 0.16 * (4 - k), 0.58)
  f.arch(0, 6.21, 1.56, 3.96, 8.74, 4.53, 0.35, 'glass', 0.64)
  for (const k of [-1, 1]) f.pillar(k * 2.06, 0.83, 0.53, 8.7, 0.235, 0xe6c79b)
  f.sign(label('GOLDEN PALACE', '#d8ba8e', '#5e4835', 8), 0, 9.22, 0.78, 4.19, 0.67)
  balconyRail(f, 4.17)
  for (let j = 0; j < 6; j++) {
    glass(f, 0, 10.1 + j * 3.28, 3.18, 2.42, 0.39, j + 11)
    f.box(0xbb876b, 0, 9.92 + j * 3.28, 0.38, 4.32, 0.28, 0.86)
  }
  f.arch(0, 33.07, 1.52, 30.12, 35.96, 4.29, 0.36, 'glass', 0.83)
  f.cornice(4.55, 36, 0.82, 0xbd9778)
}
function balconyRail(f, y) {
  for (let j = 0; j < 16; j++) {
    const a = ((j + 0.5) * PI) / 16 - PI / 2
    const d = f.shift(1.83 * Math.sin(a), 0.54 + 1.17 * Math.cos(a), -a)
    d.box(tan, 0, y, 0.02, 0.4, 0.23, 0.49)
    d.pillar(0, 0.135, y + 0.12, y + 0.99, 0.073, 0xe9d0b4)
    d.box(0xe8d0b7, 0, y + 1.08, 0.091, 0.41, 0.15, 0.22)
  }
}
function moreDistant(f, w, h, style, id) {
  const color = colors[style]
  f.panel(0, 0, h, 0, w + 0.041, color, undefined, 0.9)
  if (w < 2.61) return
  const rows = Math.floor(h / 3.42),
    cols = Math.max(1, Math.floor(w / 3.35))
  const step = h / rows
  f.box(0x917265, 0, h - 0.29, 0.04, w + 0.17, 0.42, 0.58)
  for (let i = 0; i < cols; i++) {
    const x = ((i + 0.5) / cols - 0.5) * w,
      seed = i + (id % 13)
    for (let j = 0; j < rows; j++) {
      if (j === 0 && Math.abs(f.x) < 37)
        f.panel(x, 0.36, step - 0.28, 0.09, w / cols - 0.52, white, 12 + (seed % 9))
      else f.panel(x, step * j + 0.59, (j + 1) * step - 0.59, 0.072, 1.82, 0xbbc1c9, 6 + ((seed + j) % 6))
    }
  }
}
// The stepped glass corner facing Swan Lake has a pale horizontal lip
// between floors and cut-back terraces toward the crown.
function lakeTower(f, h, edge) {
  const w = f.width
  const grey = 0x86817c,
    light = 0xf0e4d9
  const east = f.x > -15,
    north = f.z < 98,
    glazed = east || north
  const floor = (h - 5.33) / 14
  f.panel(0, 0, h, -0.047, w + 0.01, 0xb8a9a2, 1)
  for (let j = 0; j < 4; j++) {
    const g = f.shift(((j - 1.5) * w) / 4, 0)
    g.panel(0, 0.18, 4.53, 0.031, w / 4 - 0.31, white, j < 2 ? 20 : 16)
    for (const k of [-1, 0, 1]) g.panel(k * (w / 8 - 0.123), 0.12, 4.61, 0.078, 0.061, 0x49423b, 21)
    g.box(0x77675c, -w / 8, 2.42, 0.17, 0.46, 4.84, 0.71)
  }
  f.box(grey, 0, 4.85, 0.13, w + 0.22, 0.65, 0.61)
  if (edge === 1) {
    ledge(f, -w * 0.133, 4.849, 1.12, w * 0.687, 0.798, 1.07, 0x122755)
    ledge(f, w * 0.314, 4.849, 1.121, w * 0.207, 0.798, 1.07, 0xad1d21)
    f.sign(label('team', '#122755', '#e6eef6', 4), -w * 0.322, 4.844, 1.142, 2.935, 0.721)
    f.sign(label('ՀԱՃԱԽՈՐԴՆԵՐԻ ՍՐԱՀ', '#ad1d21', '#fff0e9', 8), w * 0.314, 4.849, 1.142, 3.52, 0.474)
  }
  for (let j = 0; j < 14; j++) {
    const y = 5.33 + j * floor
    if (glazed) {
      const terrace = edge === 1
      const width = w - 0.84,
        step = j > 9 ? (j - 9) * 0.118 : 0
      const left = -width / 2,
        span = width * (terrace ? 0.596 : 1 - step)
      const count = Math.round(span / 1.72)
      for (let i = 0; i < count; i++) {
        const x = left + ((i + 0.5) * span) / count,
          shade = i >= count * 0.67
        f.panel(x, y, y + floor - 0.16, 0.086, span / count + 0.02, shade ? 0x506579 : 0x869da6, 21)
        f.panel(
          x,
          y + 0.064,
          y + floor - 0.4,
          0.102,
          span / count - 0.05,
          shade ? 0x4b5c6b : 0x7c96a7,
          21,
          0.68,
        )
        f.panel(x + (span / count) * 0.5, y, y + floor, 0.143, 0.044, light, 21)
      }
      if (terrace) {
        const x = left + span
        f.panel(x + w * 0.21, y, y + floor, 0.137, w * 0.419, 0xb77968, 27.38)
        for (const s of [-1, 1])
          glass(f, x + w * (0.079 + s * 0.033), y + 0.569, w * 0.059, floor - 1.103, 0.223, j + s)
        const center = x + w * 0.279
        glass(f, center, y + 0.136, w * 0.213, floor - 0.26, 0.166, j)
        ledge(f, center, y + 0.184, 1.094, w * 0.239, 0.338, 0.969, 0xc19e86, 27.42)
        band(f, center, y + 1.063, 1.06, w * 0.241, 0.137, 0x252323)
        band(f, center, y + 0.698, 1.049, w * 0.237, 0.68, 0x434e5c)
      } else if (step) {
        const balcon = f.shift(width * 0.5 - width * step * 0.5, 0)
        glass(balcon, 0, y + 0.1, width * step - 0.17, floor - 0.41, 0.042, j)
        rail(balcon, width * step, y, 0.984, grey)
      }
      const lip = terrace ? w * 0.6 : w
      f.box(light, (lip - w) * 0.5, y + 0.137, 0.41, lip + 0.08, 0.323, 0.92 + step)
      f.panel((lip - w) * 0.5, y - 0.121, y + 0.33, 0.922, lip + 0.12, light, 21)
      f.box(light, -w * 0.5 + 0.61, y + 0.5 * floor, 0.14, 1.22, floor + 0.01, 0.58)
    } else {
      for (let i = 0; i < 5; i++) glass(f, ((i - 2) * w) / 5, y + 0.36, 2.47, floor - 1, 0.057, j + i)
      f.panel(0, y, y + 0.21, 0.09, w, 0xd5c5ad, 1)
    }
  }
  if (!glazed) f.sign(label('GRIGOLI', '#dbcfb9', '#8e2320', 7), 0, h - 0.21, 0.46, 10.31, 1.52)
  f.box(light, 0, h, 0.1, w + 0.28, 0.41, 0.68)
}
// The broad side of Abovyan 1/3 faces the end of the avenue.
// Above the shops the middle ribbon has three little panes per bay.
// Four full-height strips turn the corner into the street.
function crossing(f, h) {
  const w = f.width
  const block = 0x999485,
    rim = 0x928e79,
    frame = 0x58605b
  f.panel(0, 0, h, 0.024, w + 0.034, 0xaea895, 1)
  const wing = -w * 0.415
  ledge(f, wing, h * 0.484, 0.47, 0.153 * w, h * 0.969, 0.475, block, 1)
  row(
    4,
    0.14 * w,
    (x) => {
      glass(f, x, 1.007, 1.622, 9.195, 0.492, 2)
      for (let j = 0; j < 8; j++) band(f, x, 1.44 + j * 1.132, 0.556, 1.69, 0.064, frame)
      ledge(f, x - 1.06, 5.731, 0.656, 0.333, 10.226, 0.319, rim, 1)
    },
    wing,
  )
  const width = w * 0.767,
    base = w * 0.056
  row(
    11,
    width,
    (x, i) => {
      const inner = i < 9
      const bay = width / 11
      f.panel(x, 0.138, 3.886, 0.118, bay - 0.459, 0xb6ae98, 12 + ((3 * i + 5) % 8))
      for (let j = -1; j < 2; j++) {
        const dx = x + j * bay * 0.266
        glass(f, dx, 4.479, bay * 0.246, 2.899, 0.149, 2 * i + j)
        glass(f, dx, 8.054, bay * 0.239, 1.674, 0.138, 3 * i + j)
      }
      if (inner) {
        for (const s of [-1, 1]) ledge(f, x + s * 0.426 * bay, 5.82, 0.367, 0.145, 3.273, 0.299, rim, 1)
        ledge(f, x, 7.431, 0.42, bay * 0.916, 0.208, 0.353, rim, 1)
      }
      glass(f, x, 10.863, bay * 0.815, 2.36, 0.181, i)
      ledge(f, x - bay * 0.481, 11.979, 0.503, 0.42, 3.217, 0.516, block, 1)
      if (i !== 5 && i !== 8) {
        const g = f.shift(x, 0)
        g.box(i % 3 ? 0x343231 : 0x826641, 0, 3.217, 0.821, bay - 0.201, 0.196, 1.57)
        g.panel(0, 2.99, 3.277, 1.61, bay - 0.196, 0x292c28, 21)
      }
    },
    base,
  )
  for (const y of [3.977, 7.677, 10.236, h - 0.171]) ledge(f, 0, y, 0.644, w + 0.016, 0.264, 0.649, rim, 1)
  row(72, w - 0.414, (x) => band(f, x, 10.023, 0.54, 0.233, 0.23, 0xd1b896))
}
function abovyanShops(f, h, id) {
  const w = f.width
  const hotel = id === 168367654,
    old = id === 532583284
  const count = Math.max(1, Math.round(w / (old ? 4.36 : 4.01)))
  const base = old ? 4.82 : hotel ? 5.45 : 4.26
  const width = w / count
  const wall = hotel ? 0xe6c6b4 : old ? 0xa59990 : 0xb6a08e
  f.panel(0, 0, h, 0, w + 0.05, wall, 1)
  for (let j = 0; j < count; j++) {
    const g = f.shift(width * (j + 0.5 - count * 0.5), 0)
    const store =
      hotel && g.z < 541
        ? 'BLACK ANGUS'
        : hotel && g.z < 545
          ? 'ANTIQUE RUGS'
          : hotel && g.z < 550
            ? '44 HOOKAH'
            : hotel && g.z < 554
              ? 'RAMEN TEN'
              : hotel
                ? 'PEPE JEANS'
                : ''
    const trim = hotel ? 0x565553 : 0x655e5d
    g.panel(0, 0, base, 0.04, width + 0.033, hotel ? 0x988e85 : 0x88817e, 1)
    g.panel(
      0,
      0.29,
      base - 0.73,
      0.11,
      width - 0.74,
      white,
      hotel
        ? g.z > 554
          ? 15
          : store === 'ANTIQUE RUGS'
            ? 18
            : store === '44 HOOKAH'
              ? 12
              : store === 'RAMEN TEN'
                ? 13
                : g.z > 536
                  ? 14
                  : 13
        : 12 + ((j * 5 + 3) % 9),
    )
    for (const k of [-1, 1]) {
      g.box(trim, k * (width * 0.5 - 0.37), base / 2 - 0.23, 0.148, 0.158, base - 0.43, 0.32)
      g.panel(width * 0.154 * k, 0.28, base - 0.79, 0.139, 0.047, 0x2d2524, 21)
    }
    g.box(trim, 0, 0.19, 0.149, width + 0.02, 0.382, 0.43)
    if (hotel) {
      g.box(0x272425, 0, base - 0.87, 0.248, width - 0.78, 0.32, 0.58)
      if (store === 'BLACK ANGUS' || (j > 0 && j < count - 1)) {
        g.box(0x383437, 0, base - 1.34, 0.391, width - 0.9, 0.93, 0.38)
        g.sign(lettering(store), 0, base - 1.27, 0.602, width - 1.06, 0.449)
        if (store === 'BLACK ANGUS')
          g.sign(label('BURGER BAR', '#262423', '#f66840'), 0, base - 1.629, 0.603, 1.35, 0.244)
      }
    }
    if (hotel && w > 31 && w < 34) {
      // Six coupled arches above two tiers of square openings.
      const mid = j > 0 && j < count - 1
      const stone = 0xefd4b5
      for (let r = 0; r < 6; r++) {
        const y = base + r * 3.426
        const broad = mid && r === 2
        if (mid && r === 3) continue
        if (broad) {
          opening(g, 0, y + 0.215, y + 4.719, 1.188, 1.559, 0.473, 0.254, stone, 0.334, 0x2d2825)
          glass(g, 0, y + 0.247, 2.228, 3.336, 0.218, j)
          g.box(0xc49d7a, 0, y + 3.634, 0.311, 2.335, 0.18, 0.504)
          rail(g, 2.38, y + 0.129, 0.425)
        } else {
          const d = mid ? width * 0.613 : width * 0.473
          g.panel(0, y + 0.29, y + 3.115, 0.136, d + 0.171, 0x483933, 21)
          glass(g, 0, y + 0.373, d, 2.568, 0.147, j + r)
          if (mid) rail(g, d + 0.135, y + 0.251, 0.392)
        }
      }
      continue
    }
    const rows = hotel ? 7 : old ? 3 : 1,
      step = (h - base - 0.44) / rows
    for (let row = 0; row < rows; row++) {
      const y = base + step * row,
        W = width * (hotel ? 0.63 : 0.595)
      g.panel(0, y + 0.35, y + step - 0.24, 0.08, W + 0.28, old ? 0x8b8985 : 0xbf9a89, 1)
      glass(g, 0, y + 0.46, W, step - 0.79, 0.132, j + row)
      g.box(trim, 0, y + 0.314, 0.182, W + 0.39, 0.182, 0.45)
      if ((hotel && j % 3 === 1) || (!hotel && j % 4 === 1 && row === 1)) {
        g.box(trim, 0, y + 0.151, 0.443, width - 0.43, 0.211, 1.16)
        rail(g, width - 0.43, y + 0.254, 0.942)
      }
    }
  }
  f.cornice(w, h - 0.37, 0.89, 0x8c8079)
  f.box(0x776c63, 0, base - 0.014, 0.14, w + 0.08, 0.38, 0.53)
}
function blockFront(b, block, style, retail) {
  const { id, h } = block,
    pts = block.pts.map(avenueCoords)
  const outline = pts.map((v) => new T.Vector2(...v)),
    reverse = T.ShapeUtils.area(outline) > 0
  const top = b.frame(0, 0)
  for (const ix of T.ShapeUtils.triangulateShape(outline, [])) {
    const triangle = ix.map((j) => [pts[j][0], h, pts[j][1]])
    top.quad([...triangle, triangle[2]], 1, 0x87817a)
  }
  for (let j = 0; j < pts.length; j++) {
    const a = pts[j],
      c = pts[(j + 1) % pts.length],
      f = reverse ? b.edge(c, a) : b.edge(a, c)
    const main =
      (Math.abs(f.x) < 38 || (id === 133144305 && f.x < 49 && f.z > 297 && f.z < 339)) &&
      f.x * Math.sin(f.dir) > 3
    const towardsStreet =
      Math.abs(f.x) < 48 && Math.abs(Math.cos(f.dir)) > 0.35 && Math.abs(Math.sin(f.dir)) > 0.14
    if (style === 'coffee') coffeeFace(f, h, j)
    else if (id === 532583284 && j === 1) crossing(f, h)
    else if (style === 'tower') lakeTower(f, h, j)
    else if (
      ((id === 532583284 && f.z > 565 && f.x > -60) ||
        (id === 168367654 && f.width > 29 && f.z < 550) ||
        (id === 1059080988 && f.width > 20)) &&
      f.width > 4.1
    )
      abovyanShops(f, h, id)
    else if (avenueFace(id, j) && f.width <= 4.07) {
      // Continue the balcony ribbons over the short facets of No. 3.
      // These are divisions of one shop, too narrow for a separate door.
      const view = avenueFace(id, j)
      f.panel(0, 0, view.base, 0.017, f.width + 0.018, 0x332d29, 21)
      f.panel(0, 0.27, 4.165, 0.068, f.width - 0.126, white, 16)
      f.panel(0, 4.59, view.base - 0.345, 0.065, f.width - 0.113, 0x788386, 29.21)
      view.draw(f, h, f.width, view.base)
    } else if ((main || towardsStreet || avenueFace(id, j)) && f.width > 4.07) {
      elevation(f, f.width, h, style, id, j, retail)
    } else moreDistant(f, f.width, h, style, id)
  }
  if (style === 'palace') palace(b)
  if (style === 'tower') {
    const crown = b.frame(-22.55, 105.98)
    crown.box(0xa8a29c, -1.53, h + 0.99, 1.2, 12.96, 1.99, 12.19)
    crown.box(0x47484a, -1.53, h + 2.27, 1.2, 13.19, 0.57, 12.42)
  }
  if (style === 'nord') {
    const f = b.frame(22.54, 139.17)
    f.box(0x62605c, 0, h + 1.35, 0, 11.2, 2.73, 23.96)
    for (let j = -1; j <= 1; j++) f.box(0xb8b4a7, 0, h + 3.16, j * 6.83, 6.35, 1.41, 4.65)
  }
}
export function northernFacades() {
  const retail = avenueRetail()
  const material = masonry()
  for (const block of frontages(streets, northBuildings)) {
    const spec = northBuildings.get(block.id)
    // The relation and the outer way for number 10 share one exterior.
    if (!spec || block.id === 2244100) continue
    const style = spec[1],
      pink = ['arches', 'arcade', 'bay'].includes(style)
    const b = new Stone(material, pink, avenueAngle, avenuePoint)
    blockFront(b, block, style, retail)
    b.finish('Northern Avenue · ' + block.id)
  }
  return retail.update
}
