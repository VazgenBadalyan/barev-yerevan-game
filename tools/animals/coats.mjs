// From a coat as somebody would describe it ("black with tan points, ears hanging") to the
// numbers that the shader of the fur understands, see src/animalFur.js.
import { earsAs, tailAs } from './dogs.mjs'

const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')
const mixed = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const two = (v) => Math.round(v * 100) / 100
const light = (hex) => [0.3, 0.6, 0.1].reduce((sum, w, i) => sum + (w * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) / 255, 0)
// Ginger comes out too orange in the evening light: strong colours a little towards grey.
const calm = (hex, most = 0.16) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), grey = Math.round(0.3 * r + 0.6 * g + 0.1 * b), strong = (Math.max(r, g, b) - Math.min(r, g, b)) / (Math.max(r, g, b) || 1)
  return mixed(hex, '#' + grey.toString(16).padStart(2, '0').repeat(3), most * Math.min(1, strong / 0.55))
}

// The three colours are back, sides and belly. Tried out on all sixty dogs of the list.
export function looksOf(body, { coat, pattern, ears, tail }, dice) {
  const [back, side, belly] = coat.map((c) => calm(c)), deep = light(side) < 0.32
  const look = { base: side, dark: back, white: belly, patch: side, pale: 0.4, fur: 0.45, dirt: two(0.15 + 0.25 * dice()), eye: '#3e2412' }
  if (pattern === 'plain') Object.assign(look, { base: mixed(back, side, 0.5), dark: shade(back, 0.82), saddle: 0.34, pale: 0.5 })
  if (pattern === 'saddle') Object.assign(look, { saddle: 0.56, mask: 0.22, pale: 0.46 })
  if (pattern === 'mask') Object.assign(look, { base: back, dark: deep ? side : '#2a221d', saddle: light(back) > 0.75 ? 0 : deep ? 0.3 : 0.16, mask: light(back) > 0.75 ? 0.62 : 0.46, pale: 0.5 })
  if (pattern === 'tan-points') Object.assign(look, { base: mixed(belly, side, deep ? 0 : 0.4), saddle: 0.76, pale: 0.35 })
  if (pattern === 'socks') Object.assign(look, { base: back, whites: 0.38, pale: 0 })
  // The colour is the ground, white covers legs, breast and muzzle and tears the back open.
  if (pattern === 'patches') {
    const [dark, white] = light(back) > light(side) ? [side, back] : [back, side]
    Object.assign(look, { base: dark, patch: white, white: light(belly) > 0.6 ? belly : white, patches: 0.44, whites: 0.56, pale: 0 })
  }
  if (pattern === 'brindle') Object.assign(look, { base: mixed(back, side, 0.45), dark: shade(back, 0.5), stripes: 0.62, saddle: 0.3, mask: 0.36, pale: 0.22 })
  if (pattern === 'spots') Object.assign(look, { base: back, dark: side, patches: 0.36, mask: 0.55, whites: 0.3 })
  return { look, ears: earsAs[ears], tail: tailAs[tail] }
}

// Coats of cats, as counted on photos of Yerevan. Amounts as in src/animalFur.js.
const coatOfCat = {
  tabby: { stripes: [0.5, 0.72], pale: [0.3, 0.4], whites: [0, 0.06], saddle: [0.04, 0.12] },
  'tabby-white': { stripes: [0.55, 0.72], pale: [0.18, 0.26], whites: [0.34, 0.54] },
  ginger: { stripes: [0.5, 0.7], pale: [0.3, 0.4], whites: [0.02, 0.1] },
  'ginger-white': { stripes: [0.45, 0.6], pale: [0.1, 0.2], whites: [0.45, 0.66] },
  black: { whites: [0, 0.02] },
  'black-white': { whites: [0.36, 0.52] },
  calico: { patches: [0.42, 0.5], stripes: [0.2, 0.3], whites: [0.42, 0.56], pale: [0.08, 0.12] },
  tortoiseshell: { patches: [0.42, 0.47], stripes: [0.4, 0.55], whites: [0, 0], pale: [0.1, 0.14] },
  white: { whites: [0, 0] },
}
export function catLook({ pattern, colours: c }, dice) {
  const look = { base: c.base, dark: c.dark ?? shade(c.base, 0.55), white: c.white ?? shade(c.base, 1.5), patch: c.patch ?? c.base, eye: c.eye }
  // The black of a black and white cat is its coat, the white comes on top.
  if (pattern === 'black-white') look.base = c.dark
  // Tried out on the bodies in the light of the game: ginger cats of the street are sandy
  // rather than orange, and a tortoiseshell is dark with warm patches.
  if (pattern.startsWith('ginger')) Object.assign(look, { base: mixed(look.base, '#c9a47d', 0.65), dark: mixed(look.dark, '#a87a52', 0.65) })
  if (pattern === 'tortoiseshell') Object.assign(look, { base: '#30271f', dark: '#75563a', white: '#b98b64', patch: '#a37c54' })
  if (pattern === 'calico') Object.assign(look, { base: '#c5996c', dark: '#241d19', patch: '#211d1b' })
  for (const [key, [a, b]] of Object.entries(coatOfCat[pattern])) look[key] = two(a + (b - a) * dice())
  return { ...look, fur: 0.3, dirt: two(0.1 + 0.25 * dice()), pink: pattern === 'black' ? 0 : 1, seed: two(dice()) }
}
