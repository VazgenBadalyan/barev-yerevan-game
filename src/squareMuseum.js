import { sash } from './prospectWalls.js'

const basalt = 0x605450,
  rust = 0xaa7351,
  frame = 0x624537,
  glass = 0xbcc3c6
// The sign sheet uses wide rows. Draw each vertical banner squeezed into
// one full row so its proportions are restored on the museum wall.
export function bannerArt(c, x, y, hy) {
  c.save()
  c.translate(x, y)
  c.scale(512 / 108, 86 / 356)
  c.fillStyle = hy ? '#852440' : '#b57745'
  // A simple earthenware jug with a loop handle and a painted diamond.
  c.beginPath()
  c.ellipse(75, 131, 23, 36, -0.2, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = hy ? '#bd243a' : '#f5c9b4'
  c.beginPath()
  c.ellipse(75, 131, 17, 27, -0.2, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = hy ? '#852440' : '#b57745'
  c.beginPath()
  c.moveTo(31, 75)
  c.lineTo(64, 75)
  c.lineTo(62, 121)
  c.bezierCurveTo(130, 164, 73, 206, 71, 242)
  c.lineTo(28, 242)
  c.bezierCurveTo(26, 213, -30, 159, 35, 121)
  c.closePath()
  c.fill()
  c.fillStyle = hy ? '#ffe9e1' : '#af3a36'
  c.font = 'bold 30px "Noto Sans Armenian",sans-serif'
  for (const [j, label] of (hy
    ? ['ԺՈՂՈՎՐԴԱԿԱՆ', 'ԱՐՎԵՍՏԻ', 'ԹԱՆԳԱՐԱՆ']
    : ['FOLK', 'ARTS', 'MUSEUM']
  ).entries())
    c.fillText(label, 54, [28, 58, 323][j], 99)
  c.translate(48, 168)
  c.rotate(Math.PI * 0.25)
  c.fillStyle = '#fbce9b'
  c.fillRect(-13, -13, 26, 26)
  c.fillStyle = '#733b2a'
  c.fillRect(-7, -7, 14, 14)
  c.restore()
}

function portal(f, add, sign, top, foot) {
  const mid = (top + foot) * 0.5
  // Full-height stone surrounds, paired reveals and bracketed frieze.
  add(0, mid, 0.14, 4.47, top - foot, 0.32, 0x976846)
  f.panel(0, foot, top - 0.81, 0.32, 3.25, 0x513522, 21)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      add(s * (1.78 + 0.176 * i), mid, 0.41 - i * 0.09, 0.177, top - foot, 0.24, 0xb37c57 + i * 0x030202)
    const u = 3.24 * s
    add(u, mid, 0.123, 1.71, top - foot - 0.14, 0.268, 0xb98175)
    add(u, top - 1, 0.26, 1.98, 0.31, 0.36, 0xb8866d)
    for (let j = -2; j <= 2; j++) add(u + 0.314 * j, top - 1.32, 0.33, 0.158, 0.35, 0.14, 0x976649)
    add(u, mid - 0.16, 0.405, 1.87, 6.62, 0.051, 0x513735)
    sign(s < 0 ? 4 : 5, u, mid - 0.16, 0.448, 1.83, 6.58)
    add(u, mid + 3.19, 0.36, 2.06, 0.072, 0.294, 0x423733)
  }
  add(0, top + 0.094, 0.133, 4.74, 0.7, 0.69, 0xbf8d77)
  add(0, top + 0.496, 0.24, 4.96, 0.16, 0.83, 0xc79472)
  sash(f, 0, top - 4.32, 2.88, 3.25, 0.346, frame, glass, 8)
  for (let n = -5; n <= 5; n++) f.panel(0.237 * n, top - 4.25, top - 1.17, 0.442, 0.033, 0x332c29, 21)
  add(0, top - 4.52, 0.382, 3.52, 0.146, 0.532, rust)
  for (let i = -6; i <= 6; i++) add(i * 0.238, top - 4.75, 0.377, 0.15, 0.265, 0.28, rust)
  sash(f, 0, foot + 0.19, 2.44, 3.42, 0.362, frame, 0x615654, 9)
  for (const s of [-1, 1]) {
    add(s * 0.626, foot + 0.71, 0.476, 1.079, 0.963, 0.142, 0x48291c)
    add(s * 0.096, foot + 1.72, 0.552, 0.057, 0.5, 0.125, 0xd6a35a)
  }
  f.panel(0, foot + 3.94, foot + 5.04, 0.36, 2.42, 0xbaa48f, 22)
  for (let j = 0; j < 3; j++)
    add(0, foot + 0.039 + 0.09 * j, 0.59 - 0.11 * j, 3.17 - 0.08 * j, 0.114, 1.12 - 0.21 * j, basalt)
}

export function folkArtsWall(q, k, f, add, sign, top, grade) {
  const w = f.width,
    side = q.sides[k],
    front = k === q.front
  const outside = front || [0, 23, 25, 5, 8].includes(k)
  const trim = outside ? 0xbe907e : 0x9a7562
  // The basement is exposed at the roundabout and disappears uphill.
  // Keep the window heads and sills level all the way around the corner.
  const low = top - 8.82
  const footing = Math.min(grade(-w / 2), grade(w / 2)) - 0.49
  if (footing < low) f.panel(0, footing, low, 0.037, w, basalt, 22)
  add(0, low, 0.091, w, 0.18, 0.194, 0x695350)
  add(0, top - 0.28, 0.138, w, 0.251, 0.303, trim)
  add(0, top - 0.067, 0.21, w, 0.154, 0.469, 0xd1a48d)
  if (front) return portal(f, add, sign, top, grade(0))
  const bays = Math.max(1, Math.round(w / (outside ? 4.13 : 3.5))),
    step = w / bays
  for (let i = 0; i < bays; i++) {
    const x = step * (i + 0.5 - bays / 2)
    if (side[Math.floor((side.length * (i + 0.5)) / bays)] === '-') continue
    if (outside) {
      const a = x - step * 0.444
      add(a, top - 4.42, 0.074, 0.212, 8.47, 0.151, trim)
      add(a, top - 0.683, 0.142, 0.46, 0.31, 0.31, 0xbb886f)
    }
    for (let r = 0; r < 2; r++) {
      const y = top - 7.99 + 4.08 * r
      if (y < grade(x) - 0.5) continue
      const n = outside && step > 3.29 ? 2 : 1
      for (let j = 0; j < n; j++)
        sash(
          f,
          x + (j - (n - 1) / 2) * step * 0.316,
          y,
          step * (n === 2 ? 0.259 : 0.547),
          2.66,
          0.07,
          frame,
          glass,
          7 + ((i + r) % 3),
        )
      if (outside) add(x, y - 0.12, 0.126, step * 0.672, 0.126, 0.27, trim)
    }
  }
}

export function amarWall(q, k, f, add, sign, top, grade) {
  const wide = k === q.front,
    side = q.sides[k],
    step = f.width / side.length
  const lintel = top - 1.51
  for (const [j, code] of [...side].entries()) {
    if (code === '-') continue
    const x = step * (j + 0.5 - side.length / 2),
      y = grade(x),
      depth = code === 'v' ? 0.24 : 0.55
    const solid = j % 4 === 0 && code !== 'g'
    if (solid) {
      f.panel(x, y - 0.18, lintel, 0.059, step, 0xb88b60, 23)
      for (let i = 1; i <= 9; i++) f.panel(x, y + i * 0.387, y + i * 0.387 + 0.048, 0.086, step, 0x805534, 21)
    } else {
      f.panel(x, y - 0.31, lintel, 0.05, step, 0x302d28, 21)
      f.panel(x, y + 0.056, lintel - 0.126, 0.074, step - 0.16, 0xd9c5ac, code === 'g' ? 8 : 12 + (j % 3))
      add(x, (lintel + y) * 0.5, 0.099, 0.078, lintel - y, 0.133, 0x44362e)
      add(x, lintel - 0.89, 0.12, step, 0.084, 0.108, 0x4e412e)
      if (code === 'g')
        for (const s of [-1, 1]) add(x + 0.142 * s, y + 1.33, 0.197, 0.052, 0.87, 0.079, 0xf2d195)
    }
    add(x, lintel + 0.742, depth * 0.45, step, 1.521, depth, 0xba8851)
    const count = Math.max(3, Math.ceil(step / 0.142))
    for (let i = 0; i < count; i++) {
      const u = x + step * ((i + 0.5) / count - 0.5)
      f.panel(u, lintel, top, depth + 0.009, 0.036, 0x79512f, 21)
    }
    if (wide) {
      add(x, lintel - 0.05, depth * 0.48, step, 0.116, depth + 0.036, frame)
      for (let j = -2; j <= 2; j++)
        add(x + step * 0.18 * j, lintel - 0.133, depth, 0.062, 0.119, 0.064, 0xffdda1)
    }
  }
  if (wide) sign(6, 0, top - 0.76, 0.61, 5.62, 1.01)
}

export function rescueWall(f, add, top, grade) {
  const n = 5,
    step = f.width / n
  for (let j = 0; j < n; j++) {
    const x = step * (j - 2),
      foot = grade(x)
    add(x, foot + 2.06, 0.103, step - 0.33, 4.27, 0.226, 0x403330)
    f.panel(x, foot - 0.18, foot + 4.06, 0.23, step - 0.52, 0xb7352d, 21)
    for (let i = -2; i <= 2; i++)
      f.panel(x + i * step * 0.156, foot + 2.35, foot + 2.93, 0.253, step * 0.124, 0xabbbb6, 9)
    for (let i = 0; i < 2; i++) sash(f, x + (i - 0.5) * 1.58, top - 2.74, 1.33, 1.98, 0.082, frame, glass)
  }
}
