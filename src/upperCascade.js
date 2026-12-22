import { box, orb, mat, solid, label, decal, PI } from './engine.js'
import { hill } from './sites.js'
import { travertine } from './cascadeArt.js'
import { elevation } from './elevation.js'
import { walks, deck, deckHeight as H, shaft, summitHeight as top } from './monumentWalk.js'

// The museum is rotated a little west of the observation deck. Convert
// survey stations once at build time. All pieces share the hill batches.
const local = (x, z) => hill.local(x - 6000, z + 3000)
function block(m, x, y, z, w, h, d, yaw = 0, tilt = 0, tint = null) {
  const p = local(x, z)
  box(m, p.x, y, p.z, w, h, d, tint, tilt, yaw + hill.angle)
}
function fence(x, z, w, d, y, h, yaw = 0) {
  const p = local(x, z),
    o = solid(p.x, p.z, w, d, y, h)
  o.angle = -yaw - hill.angle
  if (y > 104) o.ceiling = y - 0.35
}
function direction(text, x, y, z, yaw = 0, w = 3.52) {
  const p = local(x, z)
  block(0x33302c, x, y + 1.49, z, 0.073, 2.98, 0.073, yaw)
  block(0x202522, x, y + 2.56, z, w, 0.63, 0.092, yaw)
  decal(
    label(text, '#244039', '#fff4d7', 6),
    p.x + 0.051 * Math.sin(yaw + hill.angle),
    y + 2.56,
    p.z + 0.051 * Math.cos(yaw + hill.angle),
    w - 0.07,
    0.55,
    yaw + hill.angle,
  )
}
function section(q, i) {
  const { a, b, h, length: L, w, slope, ux, uz, steps: n, x, z, y } = q
  const yaw = Math.atan2(ux, uz),
    tilt = -Math.atan(slope),
    len = Math.hypot(L, y - h)
  const strip = (mat, side, dy, width, height, extent = len + 0.05) => {
    block(
      mat,
      (a + x) / 2 + uz * side,
      (h + y) / 2 + dy,
      (b + z) / 2 - ux * side,
      width,
      height,
      extent,
      yaw,
      tilt,
    )
  }
  const stone = i > 11 ? 0xa69a87 : i < 3 ? 0x797068 : 0x92877a
  // Slab below the treads, built down into the hill along the exposed path.
  if (i < 19) strip(0x827669, 0, i < 3 ? -1.76 : -0.52, w, i < 3 ? 3.21 : 0.68)
  if (n) {
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        k = (j + 1) / n,
        height = h + k * (y - h)
      block(
        travertine(),
        a + ux * L * f,
        height - 0.248,
        b + uz * L * f,
        w,
        0.496,
        L / n + 0.01,
        yaw,
        0,
        j % 3 ? stone : 0xab9e88,
      )
      block(0x675f56, a + (ux * j * L) / n, height - 0.036, b + (uz * j * L) / n, w, 0.047, 0.028, yaw)
    }
  } else {
    strip(stone, 0, -0.109, w, 0.218)
    for (let j = 1; j < L; j += i < 3 ? 2.14 : 1.19)
      block(0x665d51, a + j * ux, h + j * slope + 0.002, b + j * uz, w, 0.008, 0.019, yaw, tilt)
  }
  if (i < 18) {
    const corner = i === 2 ? 4.32 : i === 17 ? 0 : w
    if (corner) block(stone, x, y - 0.235, z, corner, 0.46, corner, yaw)
  }
  // On the downhill side, a light railing leaves the skyline visible.
  // Pale ribbed sheets screen the work site on the other side.
  for (const k of [-1, 1]) {
    const side = k * w * 0.5
    if (i >= 18 || (k === 1 && i > 3 && i < 12)) continue
    const sheets = k < 0 && i <= 5
    const high = sheets ? 1.9 : i >= 5 && i < 11 ? 1.36 : 1.02
    const trim = i === 2 && k < 0 ? 2.65 : i === 3 && k < 0 ? 2.3 : i === 0 ? 1.43 : i === 17 ? 1.75 : 0
    const head = i === 3 || i === 0 ? trim : 0
    const tail = trim - head
    const mid = (head + L - tail) * 0.5
    const width = L - trim
    const at = (m, t, dy, wide, tall, depth, pitch = 0, off = side) =>
      block(
        m,
        a + ux * t + uz * off,
        h + slope * t + dy,
        b + uz * t - ux * off,
        wide,
        tall,
        depth,
        yaw,
        pitch,
      )
    const span = (width * len) / L + 0.04
    at(0xa69781, mid, 0.017, 0.18, 0.28, span, tilt)
    if (sheets) {
      at(0xe3d6b8, mid, 1, 0.085, 1.82, span, tilt)
      for (let d = head; d < L - tail; d += 0.235) at(0xcabda2, d, 0.99, 0.124, 1.8, 0.032)
    } else if (i >= 5 && i < 11) {
      at(0xb8a188, mid, 0.56, 0.18, 1.3, span, tilt)
      at(0x746657, mid, 1.21, 0.213, 0.059, span, tilt)
    } else {
      for (const y of [0.37, 0.68, 0.998]) at(0x46423d, mid, y, 0.048, 0.048, span, tilt)
    }
    const count = Math.ceil(width / 2.63)
    for (let j = 0; j <= count; j++)
      at(0x463e34, head + (width * j) / count, high * 0.5, 0.083, high + 0.073, 0.074)
    fence(
      a + ux * mid + uz * side,
      b + uz * mid - ux * side,
      0.157,
      width,
      Math.min(h, y) - 0.3,
      Math.abs(y - h) + high + 0.44,
      yaw,
    )
  }
}
function works() {
  // The centre is deliberately incomplete, with bare beams, lift cores,
  // shoring and a tower crane behind the fenced-off fifth landing.
  const stone = travertine()
  for (let k = -4; k <= 4; k++) {
    for (let j = 0; j < 6; j++) {
      const x = 59 + k * 7,
        z = -906 - j * 15,
        base = elevation(x - 6000, z + 3000)
      const y = 79 + j * 2.3 + (k % 3) * 0.32
      block(stone, x, (y + base) / 2 - 0.22, z, 1.24, Math.max(0.51, y - base + 0.44), 1.51, 0, 0, 0x827c73)
      for (let r = -1; r <= 1; r++) block(0x713e2c, x + r * 0.36, y + 0.64, z, 0.053, 1.31, 0.058)
      if (j > 1 || k > 0) block(0x897d70, x, y - 0.34, z, 7.13, 0.62, 1.16)
      if (j > 2 && k % 2) block(0x918573, x, y - 1.31, z + 7.41, 1.26, 0.74, 15.36, 0, 0.157)
    }
  }
  for (let i = 0; i < 112; i++) {
    const x = 4 + ((i * 37) % 99),
      z = -889 - ((i * 19) % 103),
      base = elevation(x - 6000, z + 3000),
      p = local(x, z)
    orb(
      [0x93775a, 0xad967a, 0x928676, 0x625635][i % 4],
      p.x,
      base - 0.18,
      p.z,
      2 + (i % 6),
      1.2 + (i % 3),
      2.9,
      null,
      0.21,
      i,
      0.08,
      false,
    )
  }
  // A few sun-bleached banks of dry grass around the pit, leaving
  // the building pad, the road and the plinths visible.
  for (let i = 0; i < 88; i++) {
    const x = i % 2 ? 8 + (i % 13) : 102 + (i % 11),
      z = -890 - ((i * 11) % 102)
    const u = local(x, z)
    orb(
      i % 3 === 0 ? 0x87733d : 0x756d37,
      u.x,
      elevation(x - 6000, z + 3000) - 0.135,
      u.z,
      1.1 + (i % 3),
      0.79 + (i % 4) * 0.217,
      1.43,
      null,
      0.1,
      i,
      0.09,
      false,
    )
  }
  const rust = 0xac5925
  for (const k of [-1, 1]) {
    block(rust, 96 + k * 0.66, 91, -964, 0.14, 29, 0.146)
    block(rust, 86, 103.3 + k * 0.59, -964, 47, 0.125, 0.134)
    const cable = local(86 + 12 * k, -964)
    box(0x635b4e, cable.x, 105.95, cable.z, 24.72, 0.056, 0.057, null, 0, hill.angle, -k * 0.197)
  }
  block(rust, 96, 106, -964, 0.22, 5.8, 0.21)
  for (let i = 0; i < 20; i++) {
    const p = local(96, -964)
    box(rust, p.x, 78 + i * 1.38, p.z, 0.084, 1.91, 0.094, null, 0, hill.angle, (i % 2 ? 1 : -1) * 0.76)
    const q = local(63.55 + i * 2.344, -964)
    box(rust, q.x, 103.3, q.z, 0.092, 2.64, 0.096, null, 0, hill.angle, (i % 2 ? 1 : -1) * 1.104)
  }
  block(0x9b896e, 106, 102.38, -964, 4.3, 1.64, 1.52)
  block(0x292724, 74, 97, -964, 0.046, 11.42, 0.052)
  block(rust, 74, 91.26, -964, 0.55, 0.7, 0.46)
}
function terrace() {
  const { west, east, left, right, lip, back, front } = deck
  const slab = (a, b, c, d) => {
    const x = (a + b) / 2,
      z = (c + d) / 2,
      w = b - a,
      l = d - c
    block(travertine(), x, H - 0.48, z, w, 0.958, l, 0, 0, 0xb8a493)
    for (let i = 0; i < w; i += 3.4) block(0x766f63, a + i, H - 1.19, z, 0.42, 0.63, l)
    for (let i = 1.8; i < w; i += 1.8) block(0x887d70, a + i, H, z, 0.019, 0.008, l)
    for (let i = 1.33; i < l; i += 1.33) block(0x7e7467, x, H, c + i, w, 0.008, 0.019)
  }
  slab(west, left, back, front)
  slab(right, east, back, front)
  slab(left, right, back, lip)
  slab(left, right, -1020, front)
  const parapet = (x, z, w, l) => {
    block(travertine(), x, H + 0.45, z, w, 0.903, l, 0, 0, 0x82796d)
    block(0x564e46, x, H + 0.916, z, w + 0.023, 0.044, l + 0.026)
    fence(x, z, w, l, H - 0.15, 1.24)
  }
  for (const a of [west, east]) parapet(a, (back + front) / 2, 0.37, front - back)
  for (const a of [left, right]) {
    parapet(a, -1030.5, 0.37, 21)

    fence(a, -1031.28, 0.48, 9.02, 99.65, 10)
    fence(a, -1038.38, 0.48, 5.27, H - 1, 2)
  }
  parapet((west + east) / 2, front, east - west, 0.4)
  parapet((left + right) / 2, -1020, right - left, 0.4)
  parapet((west + 65.5) / 2, back, 65.5 - west, 0.42)
  parapet((73.5 + east) / 2, back, east - 73.5, 0.42)
  // Thick, weathered concrete cheeks wrap the stair cut. Recessed
  // lights and the rhythm of the ribs make the lower turn visible.
  for (const k of [-1, 1]) {
    const u = 71.5 + k * 5.5
    block(travertine(), u, H - 4.83, -1031.28, 0.5, 9.88, 9.02, 0, 0, 0x918575)
    block(travertine(), u, H - 1.21, -1038.38, 0.5, 2.61, 5.27, 0, 0, 0x918575)
    for (let j = 0; j < 6; j++) {
      block(0x574e46, u - k * 0.255, H - 1.2, -1027.19 - j * 2.4, 0.024, 2.36, 0.038)
      block(mat.bulb, u - k * 0.28, 101.85 + j * 1.36, -1027.19 - j * 2.35, 0.058, 0.09, 0.36)
    }
    for (let j = 0; j < 4; j++)
      block(0x5f574f, u - k * 0.26, H - 0.89 - j * 0.146, -1033.9, 0.047, 0.038, 14.19)
    block(0x5e5549, 71.5 + k * 4.94, 105.99, -1033.9, 0.061, 0.074, 16.36, 0, 0.519)
    for (let j = 0; j <= 8; j++)
      block(0x5e5549, 71.5 + k * 4.94, 101.51 + j * 1.0125, -1026.8 - j * 1.775, 0.058, 0.95, 0.061)
  }
  for (let j = 0; j < 5; j++) {
    block(0x53483b, 40 + j * 5.47, H - 1.72, -1023.68, 1.62, 0.23, 0.73)
    block(mat.bulb, 40 + j * 5.47, H - 1.844, -1023.68, 1.47, 0.035, 0.58)
  }
  for (const x of [42, 57, 85, 97])
    for (const z of [-1017, -1079]) {
      const base = elevation(x - 6000, z + 3000)
      block(0x7a7266, x, (base + H) / 2 - 0.44, z, 1.65, H - base, 1.7)
      block(0x675d51, x, H - 1.77, z, 3.48, 0.95, 2.72)
      fence(x, z, 1.65, 1.7, base - 0.35, H - base)
    }
  // Square shaft, dressed courses and two splayed wings around the flame.
  const { x, z } = shaft
  for (let i = 0; i < 4; i++)
    block(travertine(), x, H + 0.18 + 0.36 * i, z, 9.7 - i, 0.36, 9.7 - i, 0, 0, 0x9a897a)
  for (let i = 0; i < 34; i++) {
    const w = 5.23 - 0.024 * i
    block(
      travertine(),
      x,
      H + 2.06 + 1.242 * i,
      z,
      w,
      1.224,
      w,
      0,
      0,
      [0x9c9281, 0xa09783, 0xa89d8d, 0x988d79][i % 4],
    )
    for (let k = -1; k <= 1; k++)
      block(
        0x625649,
        x + k * 1.17 + (i % 2 ? 0.46 : 0),
        H + 2.06 + 1.242 * i,
        z + w * 0.5,
        0.041,
        1.227,
        0.036,
      )
  }
  for (const k of [-1, 1])
    for (let j = 0; j < 6; j++)
      block(
        travertine(),
        x + k * (0.62 + 0.419 * j),
        H + 43.8 + j * 0.37,
        z,
        0.432,
        2.86 + j * 0.446,
        2.93,
        0,
        0,
        0x88785e,
      )
  const p = local(x, z)
  orb(mat.gold, p.x, H + 48.19, p.z, 0.84, 3.61, 1.08, null, 0.08, 0, -0.17)
  fence(x, z, 9.7, 9.7, H, 51)
}
export function buildMonumentWalk() {
  // A real opening on the west, with the original lookout rail elsewhere.
  for (const [x, z, w, d] of [
    [25, -293, 0.57, 18],
    [-25, -286.8, 0.62, 5.6],
    [-25, -298.25, 0.62, 7.5],
  ]) {
    box(mat.wall, x, top - 0.22, z, w, 2, d)
    solid(x, z, w, d, top - 2, 3)
  }
  for (let i = -10; i <= 10; i++) {
    box(0x574a3e, i * 2.47, top + 0.94, -301.62, 0.084, 1.94, 0.082)
    if (i !== 10)
      for (let j = 1; j <= 8; j++) box(0x918477, i * 2.47 + 1.23, top + j * 0.211, -301.62, 2.47, 0.018, 0.02)
  }
  box(0x4f483e, 0, top + 1.82, -301.62, 49.5, 0.079, 0.084)
  solid(0, -301.62, 50, 0.18, top - 0.3, 2.3)
  // Keep the opening clear when approaching from the right flight.
  walks.forEach(section)
  block(0x85786b, 72.89, 100.428, -1022.04, 6.78, 0.538, 2.13)
  works()
  terrace()
  direction('←   ՄՈՆՈՒՄԵՆՏ   /   MONUMENT', 43, top, -881)
  direction('ՄՈՆՈՒՄԵՆՏ   ↑', -13.65, 75.12, -879, 0, 2.88)
  direction('ՄՈՆՈՒՄԵՆՏ   →', 18, 94.28, -1033.5)
  direction('↑   MONUMENT', 73.87, 100.91, -1025.3, -PI / 2, 2.39)
}
