// What a wall panel tells the shader. Each panel carries one number: the kind of
// surface before the point and up to 18 bits behind it. No other vertex data.
//
// Stone, plaster, concrete:  5 bits height of the basalt foot (in 12.5 cm),
//                           13 bits height of the wall's top (in 6.25 cm)
// Windows:                   8 bits chance (light, curtains), 5 bits width, 5 bits height
const steps = 2 ** 18
export const footUnit = 0.125
export const topUnit = 0.0625
export const lowest = -100
// Sizes grow by 17% each: 0.3 m to 39 m.
const smallest = 0.3,
  growth = 1.17
export const lit = 0.36
// Painted sheet steel on a roof: its paint keeps its red (facadeMaterial.js).
export const roofSheet = 42 + 8192 / steps

export const isWindow = (kind) => (kind >= 6 && kind < 12) || (kind >= 48 && kind < 64)
// 22, 23, 24 and 27 are the rubble, courses and limestone of the first houses.
export const isStone = (kind) =>
  kind < 2 || (kind >= 32 && kind < 48) || (kind >= 22 && kind < 25) || (kind >= 27 && kind < 28)
// Brackets, balusters and lattices count their pieces instead of metres.
const pieces = { 44: 0.6, 45: 0.24, 46: 0.32 }

const sizeIndex = (v) => Math.max(0, Math.min(31, Math.round(Math.log(v / smallest) / Math.log(growth))))
export function windowCode(kind, w, h, chance) {
  const base = Math.floor(kind),
    asked = kind - base
  // Tiny panes are never lit. A kind with a fraction of its own always is.
  if (asked > 0.06) chance = asked * 0.35
  else if (w <= 0.51 || h <= 0.62) chance = lit + chance * (1 - lit)
  const seed = Math.min(255, Math.floor(chance * 256))
  return base + (seed * 1024 + sizeIndex(w) * 32 + sizeIndex(h)) / steps
}
export function readWindow(code) {
  const n = Math.round((code - Math.floor(code)) * steps)
  return {
    kind: Math.floor(code),
    chance: (n >> 10) / 256,
    w: smallest * growth ** ((n >> 5) & 31),
    h: smallest * growth ** (n & 31),
  }
}
export function wallCode(kind, top) {
  const base = Math.floor(kind)
  const foot = base < 32 || base === 35 ? 0 : Math.min(31, Math.round(((kind - base) * 4) / footUnit))
  const mark = Math.max(1, Math.min(8191, Math.round((top - lowest) / topUnit)))
  return base + (foot * 8192 + mark) / steps
}
export function readWall(code) {
  const n = Math.round((code - Math.floor(code)) * steps)
  return { kind: Math.floor(code), foot: (n >> 13) * footUnit, top: (n & 8191) * topUnit + lowest }
}
// How the picture lies on the panel: [left, right, bottom, top], or null for metres.
export function layout(kind, w, h) {
  const base = Math.floor(kind)
  if (isWindow(base)) return [0.004, 0.996, 0.006, 0.994]
  if (base === 35) {
    const floors = h / (kind - base > 0.15 ? (kind - base) * 10 : 3),
      whole = Math.round(floors)
    // The last joint belongs on the roof edge, not a hand below it.
    return [0, Math.max(1, Math.round(w / 3.2)), 0, whole && Math.abs(floors - whole) < 0.06 ? whole : floors]
  }
  if (!pieces[base]) return null
  const n = Math.max(1, Math.round(w / pieces[base]))
  return [0, n, 0, base === 46 ? Math.max(1, Math.round(h / pieces[base])) : 1]
}
