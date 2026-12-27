import { hash } from './sovietPlan.js'

// Pieces a block of flats is put together from. Everything flat goes into the
// wall mesh as single surfaces of two triangles; `add` boxes cost twelve and
// are kept for the few things one walks up to. Paint (21) narrower than
// 16 cm is left out of the far view by panelIndex.js.
const uv = (a, b, lo, hi) => [
  [a / 4.8, lo / 4.8],
  [b / 4.8, lo / 4.8],
  [b / 4.8, hi / 4.8],
  [a / 4.8, hi / 4.8],
]
// Paint has no picture, so its four corners can share one.
const none = [0, 0],
  flat = [none, none, none, none]
// A surface that stands out from the wall, seen along the street.
export function cheek(f, x, z0, z1, lo, hi, colour, kind = 21, shade = 1) {
  f.quad([[x, lo, z0], [x, lo, z1], [x, hi, z1], [x, hi, z0]], kind, colour, kind === 21 ? flat : uv(z0, z1, lo, hi), shade)
}
// Underside or top of a slab. The edge at the wall is the darker one.
export function deck(f, x, y, w, z0, z1, colour, kind = 21, shade = 1) {
  const l = x - w / 2,
    r = x + w / 2
  f.quad([[l, y, z1], [r, y, z1], [r, y, z0], [l, y, z0]], kind, colour, kind === 21 ? flat : uv(l, r, z0, z1), shade)
}

const plastic = [0xf1f1ed, 0xf1f1ed, 0xeceae2, 0x6f4b36]
const wood = [0x6b4630, 0xd9d4c8, 0x8d9b93, 0x7d5a42, 0xc9c1ae, 0x8fa3ab]
// One window. Two of three have the white plastic of the last twenty years.
export function glass(f, x, lo, hi, w, seed, z = 0.055) {
  const r = seed % 16
  if (r < 10) f.panel(x, lo, hi, z, w, plastic[(seed >>> 4) & 3], 48)
  else f.panel(x, lo, hi, z, w, wood[(seed >>> 4) % 6], 49)
}
export function sill(f, x, y, w, colour) {
  f.panel(x, y - 0.075, y, 0.1, w + 0.16, colour, 21, 0.9)
}
export function cooler(f, add, x, y, z) {
  add(x, y, z + 0.17, 0.79, 0.54, 0.3, 0xe4e2da)
  f.panel(x - 0.1, y - 0.21, y + 0.21, z + 0.335, 0.42, 0x6d7271, 21, 0.8)
}
// A receiver dish: a shallow bowl of eight sides that looks up to the south.
export function dish(f, x, y, z, r, colour = 0xb9b8b0) {
  const p = (i) => {
    const a = (i * Math.PI) / 4
    return [x + r * Math.cos(a), y + r * 0.9 * Math.sin(a), z + 0.3 - r * 0.42 * Math.sin(a)]
  }
  const m = [x, y - 0.05, z + 0.17]
  for (let i = 0; i < 8; i += 2) f.quad([m, p(i), p(i + 1), p(i + 2)], 21, colour, flat, 0.93)
  f.panel(x, y - 0.03, y + 0.03, z + 0.5, r * 0.9, 0x5f605c, 21)
  cheek(f, x, z - 0.05, z + 0.5, y - r * 0.55, y - r * 0.55 + 0.06, 0x5f605c)
}
const clothes = [0xe9e6de, 0x8fa9bd, 0xb5554a, 0xe6d8b4, 0x3b4660, 0xcfcbc2, 0x7d9a6d, 0xd98f9a, 0xf0efe9]
// Washing on lines that run between two arms, out in the sun.
export function laundry(f, x, y, z, w, seed) {
  for (const k of [-1, 1]) cheek(f, x + (k * w) / 2, z, z + 0.62, y - 0.02, y + 0.04, 0x5a5a55)
  f.panel(x, y - 0.01, y + 0.015, z + 0.55, w, 0x474744, 21)
  const n = Math.max(2, Math.min(7, Math.floor(w / 0.52)))
  for (let i = 0; i < n; i++) {
    const s = hash(seed + i * 31)
    if (s % 7 === 0) continue
    const wide = 0.26 + ((s >>> 3) % 4) * 0.07,
      long = 0.42 + ((s >>> 6) % 5) * 0.13,
      u = x + w * ((i + 0.5) / n - 0.5)
    f.quad(
      [[u - wide / 2, y - long, z + 0.6], [u + wide / 2, y - long + 0.03, z + 0.5], [u + wide / 2, y, z + 0.55], [u - wide / 2, y, z + 0.55]],
      21,
      clothes[(s >>> 9) % 9],
      flat,
      0.9,
    )
  }
}

const paint = [0xd6cab2, 0xcaa79c, 0xd3c08e, 0xa7b4b8, 0xbfc5b4, 0xddd9cf, 0xc3bbc0, 0xbf9f80, 0xccc4b3, 0xaebaa6, 0xd9d2c2, 0xc9beab]
export const homePaint = (seed) => paint[(seed >>> 6) % 12]
// Mostly greys and creams gone dull. A green, a yellow or a red one is rare.
const sheet = [0xa3a69f, 0xd5cfbd, 0xdedbd2, 0x8c9390, 0x7f8c93, 0x7d5d4b, 0x989d9b, 0xb9b4a6, 0x8b9384, 0xc7bfab, 0x5f8a74, 0xa9a08e, 0xc3a45c, 0x6f8078, 0x9b5a4d, 0xc9c5ba]
const boards = [0x7a5238, 0x9c8a74, 0x6a4d3a]
// The breast wall of a balcony. Each household has its own.
export function apron(f, x, lo, hi, z, w, seed, own) {
  const r = seed % 20
  if (r < 8) f.panel(x, lo, hi, z, w, own.colour, own.kind, 0.96)
  else if (r < 15) f.panel(x, lo, hi, z, w, sheet[(seed >>> 5) & 15], 42, 0.96)
  else if (r < 17) f.panel(x, lo, hi, z, w, homePaint(seed), 36, 0.96)
  else if (r < 18) f.panel(x, lo, hi, z, w, boards[(seed >>> 5) % 3], 43, 0.96)
  else f.panel(x, lo, hi, z, w, 0xb98a6f, 41, 0.96)
}
export const sheetPaint = (seed) => sheet[(seed >>> 5) & 15]
export function rail(f, x, lo, hi, z, w, colour) {
  f.panel(x, hi - 0.05, hi, z, w, colour, 21)
  f.panel(x, lo + 0.04, lo + 0.08, z, w, colour, 21)
  const n = Math.max(3, Math.round(w / 0.24))
  for (let i = 0; i <= n; i++) f.panel(x + w * (i / n - 0.5) * 0.99, lo, hi, z - 0.012, 0.028, colour, 21)
}
// Glass over the breast wall: white plastic, or the old frames of wood.
const old = [0x8a6a4c, 0x7d8f93, 0xcfc8b8, 0x6c7f72]
const plasticGlass = (seed) => (seed >>> 8) % 10 < 6
const frame = (seed) => (plasticGlass(seed) ? ((seed >>> 12) % 6 ? 0xe6e6e1 : 0x70513d) : old[(seed >>> 12) & 3])
export function glazing(f, x, lo, hi, z, w, seed) {
  f.panel(x, lo, hi, z, w, frame(seed), plasticGlass(seed) ? 53 : 54)
}
const whole = [[0.01, 0.01], [0.99, 0.01], [0.99, 0.99], [0.01, 0.99]]
// The same glass at the side of a closed balcony, seen along the street.
export function glazedSide(f, x, d, lo, hi, seed) {
  f.quad([[x, lo, 0], [x, lo, d], [x, hi, d], [x, hi, 0]], (plasticGlass(seed) ? 53 : 54) + 0.01, frame(seed), whole)
}

// A balcony of its own on a stone wall, 2 to 3 m wide.
export function balcony(f, add, x, y, w, d, ceiling, seed, own) {
  const l = x - w / 2,
    r = x + w / 2,
    lo = y + 0.06,
    hi = y + 1.02
  f.panel(x, y - 0.1, lo, d, w, 0xa39c90, 21)
  deck(f, x, y - 0.1, w, 0, d, 0x8d877c, 21, 0.62)
  const mode = seed % 16
  if (mode < 5) {
    // Closed in, each in another way.
    apron(f, x, lo, hi, d, w, seed >>> 3, own)
    glazing(f, x, hi, ceiling, d, w, seed)
    const skin = (seed >>> 5) & 1 ? 0xb9b4a8 : own.colour
    for (const a of [l, r]) {
      cheek(f, a, 0, d, y - 0.1, hi, skin)
      glazedSide(f, a, d, hi, ceiling, seed)
    }
    deck(f, x, ceiling + 0.02, w + 0.16, -0.02, d + 0.12, 0x8b8f8d)
    return
  }
  if (mode < 11) {
    const colour = sheetPaint(seed)
    f.panel(x, lo + 0.05, hi, d, w, colour, 42)
    for (const a of [l, r]) cheek(f, a, 0, d, y - 0.1, hi, colour, 21, 0.94)
  } else {
    const colour = [0x4b4b47, 0x5f7a6d, 0xd8d5cb][(seed >>> 9) % 3]
    rail(f, x, lo, hi, d, w, colour)
    for (const a of [l, r]) {
      cheek(f, a, 0, d, hi - 0.05, hi, colour)
      cheek(f, a, 0, d, y - 0.1, lo, 0x968f84)
      for (let i = 1; i < 5; i++) cheek(f, a, (d * i) / 5 - 0.014, (d * i) / 5 + 0.014, lo, hi, colour)
    }
  }
  if (mode === 5 || mode === 12) laundry(f, x, hi + 0.45, d - 0.1, w * 0.92, seed)
  else if (mode === 7 || mode === 14) {
    // A sheet of metal or cloth against the sun.
    deck(f, x, ceiling - 0.06, w + 0.1, 0, d + 0.1, sheetPaint(seed >>> 7), 21, 0.8)
    if (seed & 64) cheek(f, r, 0, d, lo, ceiling - 0.06, sheetPaint(seed >>> 7), 42)
  }
}

// Zinc rain pipe with its funnel under the eaves and a kick at the foot.
export function downpipe(f, x, lo, hi, z = 0.05) {
  const p = (dx, y, dz) => [x + dx, y, z + dz]
  for (const k of [-1, 1])
    f.quad([p(k * 0.065, lo + 0.4, 0.02), p(0, lo + 0.4, 0.13), p(0, hi - 0.35, 0.13), p(k * 0.065, hi - 0.35, 0.02)], 21, 0xa3a7a7, flat, k < 0 ? 0.8 : 1)
  f.quad([p(-0.09, hi - 0.4, 0.16), p(0.09, hi - 0.4, 0.16), p(0.17, hi - 0.05, 0.24), p(-0.17, hi - 0.05, 0.24)], 21, 0x8f9494, flat, 0.9)
}
// The gas line, put on the walls long after the houses were built.
export function gas(f, x0, x1, y, top, rises, colour) {
  f.panel((x0 + x1) / 2, y - 0.03, y + 0.03, 0.17, x1 - x0, colour, 21)
  for (const x of rises) f.panel(x, y, top, 0.16, 0.05, colour, 21)
}

// The way into a stair: steel door, concrete roof on two walls or on none.
export function portal(f, add, x, y, colour, seed) {
  f.panel(x, y - 0.12, y + 2.34, 0.075, 1.72, 0x6f6a62, 21)
  f.panel(x, y - 0.02, y + 2.2, 0.1, 1.5, colour, 21)
  f.panel(x + 0.2, y - 0.02, y + 2.2, 0.118, 0.035, 0x23201e, 21)
  f.panel(x - 0.28, y + 1.25, y + 1.95, 0.12, 0.42, 0x8fa0a6, 21, 0.8)
  f.panel(x + 0.12, y + 0.95, y + 1.2, 0.135, 0.05, 0xc9c5b8, 21)
  f.panel(x + 0.99, y + 1.2, y + 1.5, 0.09, 0.15, 0x3c3e40, 21)
  if (seed & 1) f.panel(x - 1.12, y + 1.15, y + 1.62, 0.09, 0.36, 0xe8e4d8, 21)
  add(x, y + 2.66, 0.62, 2.5, 0.16, 1.24, 0x9c9d9a)
  add(x, y + 0.03, 0.42, 2.1, 0.13, 0.8, 0x9b958b)
}

// Aerials of three or four bars, as every old roof has them.
export function aerial(f, x, y, z, seed) {
  const high = 2.2 + (seed % 5) * 0.45
  f.panel(x, y - 0.3, y + high, z, 0.045, 0x5b5c59, 21)
  cheek(f, x, z - 0.022, z + 0.022, y - 0.3, y + high, 0x5b5c59)
  for (let i = 0; i < 3 + (seed & 1); i++)
    f.panel(x, y + high - 0.08 - i * 0.3, y + high - 0.045 - i * 0.3, z + 0.03, 1.5 - i * 0.24, 0x6a6b67, 21)
}
// Rusty water tank on two beams.
export function tank(add, x, y, z, seed) {
  const c = [0x8a5f48, 0x9a9d9b, 0x6f6257][seed % 3]
  add(x, y + 0.2, z, 0.2, 0.34, 1.5, 0x77736c)
  add(x + 1.2, y + 0.2, z, 0.2, 0.34, 1.5, 0x77736c)
  add(x + 0.6, y + 0.95, z, 2.3, 1.15, 1.25, c)
}
