import { fareDoors } from './metroDoors.js'
import { box, decal, cyl, orb, solid, label, PI } from './engine.js'
import { scienceSteps, schoolSteps, courtSteps, campusSteps } from './baghramyanPlan.js'

const sides = [-1, 1],
  iron = 0x292931,
  basalt = 0x605957,
  cream = 0xe3c29b,
  brass = 0xc99454
const front = (e) => Math.cos(e.dir) > 0.97 && Math.abs(e.z) < 0.8
const centre = (j, n, w) => w * ((j + 0.5) / n - 0.5)

function dentils(f, w, y, z, tint) {
  const n = Math.round(w / 0.54)
  for (let i = 0; i < n; i++) f.box(tint, centre(i, n, w), y, z, 0.214, 0.31, 0.43, 0, false)
}
function lantern(x, y, z) {
  cyl(iron, x, y + 1.37, z, 0.07, 2.75)
  cyl(basalt, x, y + 0.32, z, 0.178, 0.64)
  for (const h of [0.67, 2.48, 2.73]) cyl(brass, x, y + h, z, 0.143, 0.09)
  orb(0xffefcb, x, y + 3, z, 0.512)
  solid(x, z, 0.3, 0.3, y, 3.24)
}
function podium(f, stairs, flight, width, stone) {
  const [, , , w, z, base, top, n, d] = stairs
  f.box(stone, 0, (base - 1 + top) / 2, z / 2, width, top - base + 1, z)
  f.box(cream, 0, top - 0.097, z / 2, width + 0.16, 0.19, z + 0.029)
  flight(f, w, z, base, top, n, d, stone)
  for (const s of sides) {
    const x = s * (w / 2 + 0.31)
    for (let i = 0; i < n; i += 3) {
      const high = top + 0.36 - ((top - base) * i) / n
      const len = Math.min(3, n - i) * d
      f.box(stone, x, (high + base - 1) / 2, z + i * d + len / 2, 0.62, high - base + 1, len)
      f.box(cream, x, high, z + i * d + len / 2, 0.72, 0.122, len + 0.02)
    }
    solid(x, z + (d * n) / 2, 0.62, d * n, base - 0.7, top - base + 1.12)
  }
}
function wings(e, w, h, tint, rows = 3) {
  e.cornice(w, h - 0.33, 0.46, tint)
  e.panel(0, -4, 0.83, 0.02, w, basalt, 1)
  const count = Math.floor(w / 3.28),
    step = (h - 1.4) / rows
  for (let j = 0; j < count; j++) {
    const x = centre(j, count, w)
    for (let k = 0; k < rows; k++)
      e.window(x, 1.07 + k * step, 0.54 + (k + 0.83) * step, 1.51, 0.08, j + k, Math.cos(e.dir) > 0.5)
  }
}
function science(f, outline, level, { height: h }, { flight, arch, portal }) {
  const tint = 0xffd1bb,
    trim = 0xf2c4a6
  f.b.kind = 1
  outline(h, tint, (e, w) => {
    if (!front(e)) wings(e, w, h, tint, 4)
  })
  podium(f, scienceSteps, flight, 37.2, 0x988d86)
  const arcade = f.shift(0, 4.73)
  for (const s of sides) {
    const x = s * 15.18
    f.box(0xc28e75, x, 10.48, 2.34, 6.86, 14.61, 4.73)
    arcade.panel(x, 3.27, 17.9, 0.019, 6.86, tint, 1, 0.83)
    for (const y of [3.51, 12.76, 13.17]) arcade.box(trim, x, y, 0.054, 6.86, 0.15, 0.22)
    for (const j of [-1, 0, 1]) arcade.panel(x + j * 0.33, 16.17, 16.55, 0.04, 0.29, 0x705049, 21)
    solid(x, 2.4, 6.86, 4.8, 0, h)
    lantern(s * 15.99, 3.55, 5.56)
    lantern(s * 15.99, level(s * 15.99, 18.17), 18.17)
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 4.7
    f.arch(x, 13.16, 1.98, 3.27, 17.68, 4.7, 4.58, 'pass', 4.73)
    for (const s of sides) {
      f.window(x + s * 0.72, 5.31, 8.5, 1.07, 0.079, i + 2)
      arch(f, x + s * 0.752, 10.85, 12.71, 0.639, 0.09, trim)
    }
    f.panel(x, 9.12, 9.52, 0.1, 3.89, tint, 4)
    cyl(0xb78e67, x, 14.04, 2.41, 0.058, 1.84)
    orb(0xffe3aa, x, 13.02, 2.41, 0.47)
    if (i < 2) solid(x + 2.35, 2.44, 0.74, 4.58, 3.25, 10)
    if (i === 0) {
      f.box(0x765244, x, 6.04, 0.245, 3.64, 5.55, 0.23)
      f.window(x, 6.16, 8.53, 3.22, 0.407, 1)
      portal(f, x, 3.27, 5.95, 1.44, 0.43, 0xba855b, false)
    } else f.panel(x, 3.29, 4.29, 0.064, 1.41, 0x75675f, 1)
  }
  f.box(0xa98070, 0, h - 0.39, 2.4, 37.26, 0.93, 4.84)
  arcade.panel(0, 16.3, 16.77, 0.06, 37.2, 0xddac95, 3)
  arcade.cornice(37.34, 17.91, 1.17, trim)
  dentils(arcade, 37.1, 17.12, 0.32, trim)
  // Low lantern on the long roof behind the loggia.
  cyl(0xbda18d, 0, 19, -26, 10.47, 1.9)
  orb(0x84908e, 0, 19.84, -26, 20.5, 5.2, 20.5)
}

function school(f, outline, level, { height: h }, { flight, pediment, arch, portal }) {
  const tint = 0xffca96,
    trim = 0xd38a60
  f.b.kind = 0
  outline(h, tint, (e, w) => {
    if (!front(e)) wings(e, w, h, tint)
  })
  podium(f, schoolSteps, flight, 11.1, 0x86786c)
  f.panel(0, -3, 1.24, 0.021, 26.6, basalt, 1)
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.68
    arch(f, x, 1.26, 3.21, 1.01, 0.114, trim)
    if (Math.abs(i) < 2) portal(f, x, 1.18, 3.21, 0.92, 0.15, brass, false)
    f.window(x, 6.11, 8.81, 1.68, 0.093, i)
    arch(f, x, 10.94, 12.99, 0.864, 0.138, trim)
    if (Math.abs(i) <= 2) {
      f.arch(x, 12.93, 1.457, 5.43, 15.08, 3.68, 0.69, 'pass', 0.91)
      f.box(trim, x, 5.46, 0.48, 3.71, 0.24, 1.08)
    }
  }
  for (let j = -1; j <= 1; j++) {
    f.arch(j * 3.24, 3.57, 1.32, 1.18, 5.41, 3.24, 3.28, 'pass', 3.36)
    for (const s of sides) {
      const x = j * 3.24 + s * 1.521
      f.pillar(x, 3.28, 1.16, 3.58, 0.202, trim)
      solid(x, 2, 0.29, 3, 1.1, 2.45)
    }
  }
  f.box(trim, 0, 5.31, 1.78, 10.24, 0.31, 3.67)
  f.cornice(26.6, h - 0.28, 0.58, trim)
  pediment(f.shift(0, 1.11), 19.7, h - 0.08, 2.48, trim)
  dentils(f, 19.8, 14.68, 1.31, cream)
  const y = level(0, 12.1)
  // Bronze bust and inscribed tapering pedestal in the school courtyard.
  f.box(basalt, 0, y + 0.12, 12.1, 1.8, 0.25, 1.71)
  f.box(0x49403b, 0, y + 0.99, 12.1, 0.86, 1.65, 0.79)
  f.sign(label('Ա․ ՉԵԽՈՎ', '#423937', '#edc68b', 3.7), 0, y + 1.39, 12.51, 0.74, 0.2)
  for (const [x, v, z, w, a, d] of [
    [0, 1.92, 0, 1.12, 0.5, 0.62],
    [0, 2.19, 0, 0.34, 0.55, 0.34],
    [0, 2.48, 0, 0.54, 0.69, 0.54],
    [0, 2.64, -0.061, 0.59, 0.43, 0.55],
    [0, 2.44, 0.26, 0.093, 0.18, 0.12],
    [0, 2.24, 0.175, 0.33, 0.28, 0.31],
  ])
    orb(0x41423a, x, y + v, 12.1 + z, w, a, d)
  solid(0, 12.1, 1.16, 1.16, y, 2.86)
}
// Eleven narrow bays of rose stone with brown panels between the windows, after
// "Baghramyan avenue, Yerevan 12.jpg" (23artashes, CC BY-SA 4.0, 2019).
function court(f, outline, level, { height: h }, { flight, arch, portal, tricolor }) {
  const tint = 0xc4a093,
    panel = 0x82685f,
    bay = 1.86
  outline(h, tint, (e, w) => {
    if (!front(e)) wings(e, w, h, tint, 4)
  })
  podium(f, courtSteps, flight, 28.8, basalt)
  f.panel(0, -3, 1.9, 0.051, 28.85, basalt, 1)
  for (let i = -5; i <= 5; i++) {
    const x = i * bay
    for (const [lo, hi] of [[4.62, 6.02], [8.86, 9.76], [12.56, 13.7]]) f.panel(x, lo, hi, 0.056, bay - 0.4, panel, 1)
    if (Math.abs(i) <= 1) portal(f, x, 1.8, 4.59, 0.76, 0.115, 0x4d3a31, false)
    else f.window(x, 2.05, 4.19, 1.2, 0.12, i)
    for (const y of [6.22, 9.93]) f.window(x, y, y + 2.41, 1.3, 0.096, i, false)
    arch(f, x, 13.86, 17.66, 0.66, 0.097, tint, 0x59606b)
    for (const v of [15.3, 17.5]) f.box(0xe6ddd2, x, v, 0.13, 1.3, 0.09, 0.07, 0, false)
    f.box(0xe6ddd2, x, 15.9, 0.13, 0.08, 4, 0.07, 0, false)
    f.arch(x, 17.87, 0.75, 1.78, 19.16, bay, 0.37, 'pass', 0.59)
  }
  for (let j = -5.5; j <= 5.5; j++) {
    f.box(tint, j * bay, 9.76, 0.3, 0.38, 16, 0.6)
    solid(j * bay, 0.56, 0.5, 0.52, 1.61, 16.12)
  }
  f.cornice(29, h - 0.33, 0.86, 0x8d6f62)
  f.sign(label('ՍԱՀՄԱՆԱԴՐԱԿԱՆ ԴԱՏԱՐԱՆ', '#7b5842', '#fee193', 9), 0, 5.27, 1.0, 5.74, 0.66)
  tricolor(f, -6.51, 17.25, 1.3, 2.83)
  for (const s of sides) lantern(s * 8.35, 1.98, 0.97)
}
function architects(f, outline, level, { height: h }, { arch, pediment, portal, rail }) {
  const tint = 0xe6bfa5
  f.b.kind = 1
  outline(h, tint, (e, w) => {
    e.cornice(w, h - 0.37, 0.56, tint)
    e.panel(0, -4, 0.79, 0.041, w, basalt, 1)
    if (front(e)) return
    const n = Math.floor(w / 3.31)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w),
        center = i === 1 && e.z > 0
      e.window(x, 1.07, 3.54, 1.51, 0.102, i)
      arch(e, x, 5.32, 7.69, 0.808, 0.103, tint)
      if (center) {
        e.box(tint, x, 5.14, 0.46, 2.36, 0.25, 1.3)
        rail(e, x, 5.27, 1.12, 2.34)
      }
    }
  })
  pediment(f.shift(0, 0.41), 12.64, 10.31, 1.97, 0xe8cfb2)
  for (const s of sides) {
    arch(f, s * 4.6, 5.41, 7.58, 0.698, 0.13, tint)
    f.window(4.58 * s, 1.09, 3.57, 1.33)
    for (const j of [1, 2]) {
      const x = s * (0.93 + j * 0.857)
      f.pillar(x, 2.41, 0.18, 5.31, 0.306, tint)
      solid(x, 2.41, 0.66, 0.66, 0, 5.31)
    }
  }
  f.box(basalt, 0, 0, 1.57, 6.17, 0.32, 3.31)
  f.box(tint, 0, 5.43, 1.47, 6.41, 0.45, 3.08)
  arch(f, 0, 5.99, 6.29, 2.05, 0.26, tint)
  portal(f, 0, 0.14, 3.7, 1.451, 0.12, brass, false)
  for (let i = -2; i <= 2; i++)
    f.box(brass, Math.sin(0.5 * i), 6.29 + Math.cos(0.5 * i), 0.35, 0.051, 2, 0.072, -0.5 * i)
  f.sign(label('ՀԱՅԱՍՏԱՆԻ ՃԱՐՏԱՐԱՊԵՏՆԵՐԻ ՄԻՈՒԹՅՈՒՆ', '#623e2e', '#f9ddad', 12), 0, 5.41, 3.029, 6.02, 0.45)
}
function writers(f, outline, level, { height: h }, { arch, portal, rosette }) {
  f.b.kind = 0
  const tint = 0xf2a778,
    trim = 0xc17d58
  // Follow each chord of the rounded corner, including its changing ground level.
  outline(h, tint, (e, w) => {
    if (e.z < -5.8 || Math.abs(e.x) > 6.7 || w > 4.1) {
      wings(e, w, h, trim)
      return
    }
    const y = level(e.x, e.z)
    e.cornice(w, h - 0.23, 0.67, trim)
    e.panel(0, y - 2, y + 0.21, 0.031, w, basalt, 1)
    arch(e, 0, y + 0.03, 2.7, 1.08, 0.129, trim)
    if (Math.abs(e.x) < 3) portal(e, 0, y, 2.67, 1.02, 0.18, 0xc78853, false)
    arch(e, 0, 5.73, 9.04, 1.16, 0.121, trim, 0x55646b)
    e.box(cream, 0, 8.42, 0.21, 2.23, 0.082, 0.112)
    for (let i = -2; i <= 2; i++) {
      e.box(cream, i * 0.403, 6.64, 0.227, 0.037, 1.78, 0.068)
      e.box(trim, i * 0.397, 5.52, 0.248, 0.182, 0.776, 0.34)
    }
    e.pillar(-w * 0.5, 0.28, y + 0.06, 9.31, 0.227, trim)
    e.panel(0, 4.67, 5.15, 0.112, w, 0xffb897, 3)
    rosette(e, 0, 11.24, 0.15, 0.49)
  })
  f.sign(label('ՀԱՅԱՍՏԱՆԻ ԳՐՈՂՆԵՐԻ ՄԻՈՒԹՅՈՒՆ', '#583526', '#ffe6b7', 10), 0.26, 4.29, 1.03, 4.25, 0.409)
}
function station(f, outline, level, { height: h }, { rail }) {
  const trim = 0xc6beb1
  fareDoors(f, 0, 0)
  outline(h, 0x56545a, (e, w) => {
    e.box(0x38353a, 0, 5.89, 0.44, w, 1.63, 1.09)
    if (front(e)) return
    const n = Math.round(w / 2.01)
    for (let j = 0; j < n; j++) e.window(centre(j, n, w), 0.32, 4.92, 1.76, 0.081, j, false)
  })
  f.box(iron, 0, 5.93, 1.59, 35.77, 1.77, 3.51)
  f.box(trim, 0, 6.88, 1.62, 36.02, 0.145, 3.74)
  f.box(0x867e77, 0, 5.08, 1.62, 36.02, 0.115, 3.74)
  for (let i = -8; i <= 8; i++) {
    const x = i * 1.964
    f.box(0x4d4848, x, 5.93, 3.361, 0.044, 1.77, 0.125)
    f.panel(x, -1, 4.98, 0.125, 1.94, 0x465462, 7 + (i % 2), 0.57)
    f.box(0x1a2025, x + 0.981, 2.46, 0.221, 0.093, 5.26, 0.183)
    if (Math.abs(i) <= 3) {
      f.window(x, 0.16, 2.83, 1.73, 0.252, i, false)
      f.box(trim, x, 1.44, 0.307, 0.058, 2.77, 0.09)
      f.box(trim, x, 1.12, 0.319, 1.77, 0.089, 0.1)
    }
  }
  f.box(trim, 0, 3.73, 2.82, 15.41, 0.34, 5.75)
  f.box(0x403a39, 0, 3.46, 5.62, 15.41, 0.26, 0.28)
  f.sign(label('ՄԱՐՇԱԼ  ԲԱՂՐԱՄՅԱՆ', '#292830', '#f4edde', 10), 0, 5.94, 3.39, 12.9, 1.22)
  for (const s of sides) {
    for (const k of [7.29, 14.41]) {
      f.box(0x595352, s * k, 2.41, 2.74, 0.323, 5.34, 0.36)
      solid(s * k, 2.74, 0.32, 0.35, -0.21, 5.52)
    }
    const x = 7.25 * s
    rail(f.shift(x, 5.14, PI / 2), 0, level(x, 5.14), 0.02, 8.41, 0xb3acab)
    f.box(trim, x, level(x, 5.14) - 0.062, 5.14, 0.46, 0.59, 8.61)
    solid(x, 5.14, 0.45, 8.61, level(x, 5.14) - 0.44, 1.51)
    f.sign(label('Մ', '#cc4825', '#fff4da', 1), 12.18 * s, 5.89, 3.427, 1.34, 1.4)
  }
}
function campus(f, outline, level, { height: h }, { tricolor, flight }) {
  const trim = 0xe4c5a3
  outline(h, trim, (e, w) => {
    const n = Math.max(1, Math.round(w / 2.22))
    e.panel(0, -3, 5.21, 0.045, w, 0x7d756f, 1)
    e.cornice(w, h - 0.29, 0.93, trim)
    e.box(basalt, 0, 5.27, 0.26, w, 0.32, 1.17)
    for (let i = 0; i < n; i++) {
      const x = centre(i, n, w)
      if (w > 2.2) {
        e.window(x, 1.35, 4.56, 1.54, 0.089, i, false)
        for (let j = 0; j < 6; j++) e.window(x, 6.17 + j * 3.47, 8.54 + j * 3.47, 1.51, 0.075, j + i, false)
      }
      e.box(trim, x - w / (2 * n), 15.81, 0.47, 0.267, 21.01, 1.02)
      e.box(0xc49e7f, x - w / (2 * n), 15.81, 1, 0.141, 21.14, 0.064)
    }
  })
  podium(f, campusSteps, flight, 30.08, 0x776e6c)
  f.box(0x4c5153, 0, 4.75, 1.49, 14.94, 0.397, 3.06)
  f.sign(label('ՀԱՅԱՍՏԱՆԻ ԱՄԵՐԻԿՅԱՆ ՀԱՄԱԼՍԱՐԱՆ', '#474649', '#ffedce', 13), 0, 5.27, 1.02, 15.3, 0.88)
  for (const s of sides) {
    f.pillar(6.83 * s, 1.01, 1.29, 4.81, 0.167, basalt)
    lantern(13.24 * s, 1.61, 1.5)
  }
  tricolor(f, -8.06, 22.55, 7.58, 3.84)
}

const models = { science, school, court, architects, writers, station, campus }
export function boulevardDraw(site, details) {
  return (f, outline, level) => models[site.key](f, outline, level, site, details)
}

// Local garden walls step with the slope rather than bridging the low end.
// Their collision bounds and pavement use this same plot record.
export function gardenFront({ bays, posts, number, height, depth, gap }, level) {
  const tint = number === '5' ? 0xb59379 : number === '6' ? 0xb09b82 : number === '7' ? 0xe2c6a4 : 0xc59979
  const z = depth
  for (const { u, width } of bays) {
    const y = level(u, z)
    box(basalt, u, y + 0.083, z, width, 0.548, 0.412)
    box(tint, u, y + 0.367, z, width, 0.172, 0.518)
    for (const h of [0.54, height + 0.282]) box(iron, u, y + h, z, width, 0.065, 0.088)
    const n = Math.ceil(width / 0.184)
    for (let j = 1; j < n; j++) {
      const x = u + centre(j - 0.5, n, width)
      box(iron, x, y + 0.445 + height / 2, z, 0.042, height, 0.055)
      if (j % 3 === 1) box(iron, x, y + 0.818, z, 0.146, 0.146, 0.068, null, 0, 0, PI / 4)
    }
    if (depth > 7) {
      for (let j = 0; j < 3; j++) {
        const x = u + centre(j, 3, width),
          v = z - 1.35
        orb(j === 0 ? 0x51662e : 0x41552b, x, level(x, v) + 0.57, v, width * 0.497, 1.36 + 0.13 * j, 1.47)
      }
    }
  }
  for (const { u, gate } of posts) {
    const y = level(u, z),
      w = gate ? 0.697 : 0.371,
      h = height + (gate ? 0.945 : 0.622)
    box(tint, u, y + h * 0.5 - 0.136, z, w, h + 0.289, w)
    for (let v = 0.429; v < h - 0.18; v += 0.38) box(0x826856, u, y + v, z, w + 0.016, 0.023, w + 0.016)
    box(basalt, u, y + h - 0.041, z, w + 0.19, 0.145, w + 0.187)
    box(tint, u, y + h + 0.068, z, w + 0.096, 0.071, w + 0.112)
    if (gate && u < 0) {
      decal(label(number, '#1e4a43', '#fff6d7', 1.63), u, y + h - 0.33, z + w / 2 + 0.021, 0.421, 0.263, 0)
    }
  }
  if (depth > 7) {
    for (const s of sides)
      for (let i = 0; i < 5; i++) {
        const x = s * (gap / 2 + 0.56),
          v = 1.3 + (depth - 3.16) * (i / 5)
        box(0x465f29, x, level(x, v) + 0.24, v, 0.643, 0.596, (depth - 3.16) / 5 + 0.12)
        for (const k of [-1, 1])
          orb(
            i % 2 === 0 ? 0xf3cdc0 : 0xc44138,
            x + 0.1 * k,
            level(x, v) + 0.57,
            v + 0.31 * k,
            0.234,
            0.16,
            0.29,
          )
      }
  }
}
