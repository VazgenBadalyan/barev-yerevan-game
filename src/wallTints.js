import { lowTint } from './types/lowPlan.js'
import { sovietPlan } from './types/sovietPlan.js'
import { hallPlan } from './types/hallPlan.js'

// Colours of houses that nobody has mapped, by quarter and age, after photos of
// the streets. They are what one sees in the sun, not a tint for a red stone.
// Dusty pink comes first: the quarries at Artik supplied most of the centre.
const centre = [0xd0a999, 0xc89d8c, 0xd9b094, 0xd4b48b, 0xb99383, 0xdfcba9, 0xcb966c, 0xc4a690]
// Black tuff stands between the pink houses of the oldest streets.
const black = [0x5a504b, 0x665a53]
const oldest = /Abovyan|Aram Street|Buzand|Hanrapetutyan|Pushkin|Nalbandyan|Terian|Teryan/i
// Arabkir and Komitas: pinkish beige slabs, grey, concrete.
const outer = [0xcdb6a2, 0xc8ab98, 0xd2bfa4, 0xbcb5aa, 0xb3ada2, 0xc2a48f]
const towers = [0xdccdb2, 0xe5dac3, 0xbab4aa, 0xa58a72, 0xcbb79c, 0x8d837b]
const inner = (p) => Math.hypot(p.x + 6000, p.z - 3300) < 1250

const mix = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
// One building differs from the next by a load of stone, not by a paint pot.
function shift(tint, n) {
  const light = 0.95 + ((n >>> 8) % 11) / 100,
    warm = (((n >>> 16) % 7) - 3) / 100
  const part = (v, k) => Math.max(0, Math.min(255, Math.round(v * light * k)))
  return (part(tint >> 16, 1 + warm) << 16) | (part((tint >> 8) & 255, 1) << 8) | part(tint & 255, 1 - warm)
}

// No quarry around Yerevan has wine red or fox red stone. Colours that were chosen
// too strong come down to the brownish pink of Artik and Ani, the rest stays.
// But a colour that a photo shows stays: the orange stone of Kievyan 16 and the orange
// plaster of the Grand Hotel, Abovyan 14, the red tuff of Abovyan 1/1,
// the red fields of the district office at Teryan 44, the red row of Azatutyan Avenue.
const mild = new Map([[0xbb7e4b, 0xbb7e4b], [0xb9603d, 0xb9603d], [0xad5230, 0xad5230], [0x9d6656, 0x9d6656], [0x99574d, 0x99574d], ...[0xa57352, 0xaf663f, 0xaa5839, 0xa55b3d, 0x9c5239].map((c) => [c, c])])
export function quarry(tint) {
  if (tint == null) return tint
  let seen = mild.get(tint)
  if (seen !== undefined) return seen
  const r = tint >> 16,
    g = (tint >> 8) & 255,
    b = tint & 255
  const high = Math.max(r, g, b),
    low = Math.min(r, g, b),
    span = high - low
  seen = tint
  if (high === r && span > 0.27 * high) {
    const strength = 0.27 + (span / high - 0.27) * 0.45
    // 0 is wine red, 1 is yellow. Reds turn a little towards brown.
    let turn = g > b ? (g - b) / span : 0
    if (turn < 0.3) turn = 0.3 - (0.3 - turn) * 0.4
    // Dark stone in strong colours looks painted: it comes out a little paler.
    const top = Math.min(255, high * (1 + Math.max(0, 0.2 - Math.abs(high / 255 - 0.6)) * 0.35)),
      base = top * (1 - strength)
    seen = (Math.round(top) << 16) | (Math.round(base + turn * (top - base)) << 8) | Math.round(base)
  }
  mild.set(tint, seen)
  // Twice is the same as once.
  mild.set(seen, seen)
  return seen
}

// Mouldings, frames and carved strips in front of those walls. They may be stronger
// than the wall, but orange as from a paint pot they make a stone house a toy. Reds,
// yellows and dark wood stay: awnings, signs, brass and doors have the same boxes.
const frames = new Map([[0xbb7e4b, 0xbb7e4b], [0x9d6656, 0x9d6656], [0x815144, 0x815144]])
export function moulding(tint) {
  if (typeof tint !== 'number') return tint
  let seen = frames.get(tint)
  if (seen !== undefined) return seen
  const r = tint >> 16,
    g = (tint >> 8) & 255,
    b = tint & 255,
    span = r - b,
    turn = (g - b) / span
  seen = tint
  if (r >= g && g > b && turn > 0.12 && turn < 0.62 && r > 128 && span > 0.3 * r) {
    // Between dark wood and stone in the sun the rule comes in little by little.
    const part = Math.min(1, (r - 128) / 26),
      strength = span / r - (span / r - 0.3) * 0.78 * part,
      base = r * (1 - strength),
      hue = turn + 0.06 * part
    seen = (r << 16) | (Math.round(base + hue * (r - base)) << 8) | Math.round(base)
  }
  frames.set(tint, seen)
  frames.set(seen, seen)
  return seen
}

export function cityTint(building, style, type) {
  const { id, pts, profile: p } = building
  // Private houses and blocks of flats have a plan of their own. Near walls and
  // the far city have to agree with it.
  if (type === 'low') return lowTint(id, style, p)
  if (type === 'soviet') return sovietPlan(building, style).wall
  const own = mix(id | 0),
    // An estate was built at once, from one quarry.
    estate = mix(Math.floor(pts[0].x / 230) * 4099 + Math.floor(pts[0].z / 230) * 17 + style.floors)
  if (style.util) return shift(hallPlan(building).wall, own >>> 3)
  if (type === 'tower' || style.floors > 12) return shift(towers[own % towers.length], own >>> 3)
  if (inner(pts[0])) {
    if (!style.formal && style.floors < 6 && oldest.test(p.en || '') && own % 7 === 0) return black[own % 2]
    return shift(centre[own % centre.length], own >>> 3)
  }
  return shift(outer[(own % 10 < 6 ? estate : own) % outer.length], own >>> 3)
}
