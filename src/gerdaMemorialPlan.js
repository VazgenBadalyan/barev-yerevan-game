// The memorial for Gerda, the big street dog that Yerevan knew by name. Where it stands and
// what one can read there. No browser code. The place is a lawn in the park opposite the
// Margaryan hospital on Mashtots Avenue, where people took care of her in 2018. No such
// memorial exists in the city: this one is ours. Facts and sources: CREDITS.md.
import { frame } from './sites.js'

// Metres in the frame: u to the right of somebody who looks at her, v towards him.
export const gerdaSite = frame(-6429.35, 3349.75, 2.286)
const at = (u, v) => gerdaSite.world(u, v)
// The stone she lies on: its outline seen from above, and its height over the lawn.
export const slab = {
  high: 0.36,
  ring: [[-0.90, 0.395], [-0.30, 0.405], [0.34, 0.392], [0.84, 0.400], [0.93, 0.18], [0.90, -0.22], [0.76, -0.47], [0.20, -0.53], [-0.42, -0.50], [-0.82, -0.40], [-0.97, -0.08], [-0.98, 0.22]],
}
// The front of the stone carries the plaque, right of the paw.
export const plaque = { u: 0.30, v: 0.405, y: 0.185, w: 0.62, h: 0.2 }
// A low drinking fountain for dogs, with a bowl on the ground, on the side of her head.
export const trough = { u: -1.5, v: 0.5, r: 0.25, high: 0.17 }
// Two small lamps in the slabs shine up at her when it is dark: u and v.
export const lamps = [[-0.72, 1.02], [0.95, 1.12]]
export const seat = { u: 2.22, v: 1.72, w: 1.7, angle: -2.05 }
// Basalt slabs from the path to the stone.
const paved = [[-2.05, 3.2], [-2.05, -0.1], [2.75, -0.1], [2.75, 3.2]]
export const gerdaGround = 'M' + paved.map(([u, v]) => { const p = at(u, v); return p.x.toFixed(2) + ' ' + p.z.toFixed(2) }).join('L') + 'Z'
// The slabs, the stone and the flowers: no grass and no trees grow there by themselves.
export const onGerdaGround = (x, z) => {
  const { x: u, z: v } = gerdaSite.local(x, z)
  let inside = false
  for (let i = 0, j = paved.length - 1; i < paved.length; j = i++) {
    const [a, b] = paved[i], [c, d] = paved[j]
    if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) inside = !inside
  }
  return inside || (Math.abs(u) < 1.65 && v > -1.2 && v < 0.3)
}
// The beds with flowers: behind the stone and at its right end.
export const beds = [[[-1.12, -0.64], [1.30, -0.62], [1.22, -1.10], [-1.02, -1.12]], [[1.04, -0.20], [1.62, -0.18], [1.52, -0.66], [1.02, -0.64]]]

// What is solid there, for feet, cars and animals. "y" is the height of the ground.
export const gerdaWalls = (y) => [
  { x: -0.02, z: -0.06, w: 0.93, d: 0.46, y: y - 0.3, top: y + slab.high + 0.32 },
  { x: trough.u, z: trough.v - 0.13, w: 0.24, d: 0.35, y: y - 0.3, top: y + 0.5 },
  { x: seat.u, z: seat.v, w: seat.w / 2, d: 0.26, y: y - 0.3, top: y + 0.8, angle: -seat.angle },
]
// Where dogs and birds find the water of the bowl.
export function gerdaWater(x, z, reach, ground) {
  const p = at(trough.u, trough.v)
  if (Math.hypot(p.x - x, p.z - z) > reach) return null
  return { id: 'gerda', ...p, ground: ground(p.x, p.z), rim: trough.high, water: trough.high - 0.03, bowl: true }
}
// In front of her, near enough to read.
export const atGerda = (p) => {
  const { x: u, z: v } = gerdaSite.local(p.x, p.z)
  return Math.abs(u - 0.1) < 1.35 && v > 0.4 && v < 2.6
}
export const gerdaPrompt = 'Read about Gerda'
export const gerdaCard = {
  name: 'Gerda',
  hy: 'Գերդա',
  story: 'Gerda was a big, gentle street dog, and many people in Yerevan knew her. She liked to lie on Mashtots Avenue, waited for the green light before she crossed, and in this park people looked after her. In her last winter she had a home. She died on 17 February 2026.',
  more: {
    text: 'The map gerda.am shows the street dogs of the city: people send a photo and the place where they met a dog, so that others can find and help it. This memorial stands only in the game.',
    link: 'https://gerda.am',
    site: 'gerda.am',
  },
}
const stand = at(0.1, 2.4), eyes = at(0, 0)
export const gerdaStop = {
  name: 'Gerda memorial',
  hy: 'Գերդայի հուշարձան',
  ...stand,
  aliases: ['Gerda', 'Street dog memorial', 'Գերդա', 'Герда'],
  walk: [{ ...stand, yaw: Math.atan2(eyes.x - stand.x, stand.z - eyes.z), pitch: -0.2, visit: true }],
}
