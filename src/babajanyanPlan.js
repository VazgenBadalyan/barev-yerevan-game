import { frame } from './sites.js'

// OSM node 614334689, 44.5155787 E, 40.1840540 N.
// The front faces the southern approach, with the water behind the sculpture.
export const pianoSite = frame(-6000 + 49.28, 3000 + 105.04, -0.187)
export const pianoBase = [
  { x: -0.36, z: -0.06, w: 2.04, d: 1.18, y: 0, top: 0.434 },
  { x: -0.94, z: -0.48, w: 0.621, d: 0.534, y: 0, top: 2.731 },
  { x: 0.37, z: 0.261, w: 1.311, d: 0.658, y: 0, top: 1.276 },
  { x: 2.11, z: 0.638, w: 0.458, d: 0.472, y: 0, top: 1.32 },
]
// Aim at the bronze, leaving the curved piano and the lake in frame.
const view = {
  ...pianoSite.world(0.86, 4.68),
  yaw: pianoSite.angle - Math.atan2(0.86 + 1.312, 4.68),
  pitch: -0.059,
  visit: true,
}
export const arnoStop = {
  name: 'Arno Babajanyan',
  hy: 'Առնո Բաբաջանյան',
  aliases: [
    'Arno',
    'Arno Babajanyan statue',
    'Arno Babajanian',
    'Arno Babadjanyan',
    'Arno Babadjanian',
    'Arno Babadkanyan',
    'Arno Babadzhanyan',
    'Swan Lake piano',
    'Piano statue',
    'Арно Бабаджанян',
    'Առնո Բաբաջանյանի արձան',
    'Առնո Բաբաջանյանի հուշարձան',
    'Arno Babadjanyan statue',
    'Arno Babadzhanyan monument',
  ],
  ...view,
  lookout: view,
  walk: [view],
  guide: 'Swan Lake · E for a piano interlude',
}
export const atPiano = (p) => Math.hypot(p.x - pianoSite.origin.x, p.z - pianoSite.origin.z) < 8.24

export function pianoPaving(c) {
  const { x, z } = pianoSite.origin
  c.save()
  c.translate(x, z)
  // The south path widens around the plinth, then forks around the lawns.
  c.beginPath()
  c.moveTo(-3.04, -1.6)
  c.bezierCurveTo(-5, -7.5, -14, -5.6, -16.35, -16.33)
  c.lineTo(-13.22, -15.6)
  c.bezierCurveTo(-10, -8.44, -5.33, -10, -0.53, -5.37)
  c.bezierCurveTo(4, -8.99, 8, -7.02, 13.56, -16.75)
  c.lineTo(17.123, -15.96)
  c.bezierCurveTo(13.42, -7.76, 4.82, -7.8, 4.66, -1.456)
  c.bezierCurveTo(6.51, 2.489, 5, 4.267, 4, 5.27)
  c.lineTo(4.01, 21)
  c.lineTo(-2.1, 21)
  c.lineTo(-2.1, 6.759)
  c.bezierCurveTo(-2.244, 3.343, -6.803, 2.492, -3.04, -1.6)
  c.closePath()
  c.fillStyle = '#897d6d'
  c.fill()
  c.strokeStyle = '#aba49d'
  c.lineWidth = 0.22
  c.stroke()
  c.clip()
  const colours = ['#b5a799', '#c1b7aa', '#b1a698', '#b9ad9f', '#c5b7a9']
  for (let i = -49; i <= 61; i++)
    for (let j = -24; j <= 24; j++) {
      c.fillStyle = colours[Math.abs(i * 137 + j * 57 + i * j * 19) % 5]
      c.fillRect(j * 0.724 + (i % 2) * 0.362, i * 0.349, 0.683, 0.309)
    }
  c.restore()
}

// The street graph goes round the park. On foot, go past the west bank,
// and turn towards the piano once the bend in the shoreline is behind us.
const bend = { x: -6000 + 22, z: 3000 + 96 }
export function pianoWalk(map, p) {
  const x = p.x + 6000,
    z = p.z - 3000
  if (x < -39 || x > 88 || z < -49 || z > 123 || p.y < -1) return null
  const end = arnoStop.lookout
  function clear(a, b) {
    const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.41)
    for (let j = 1; j <= n; j++) {
      const u = a.x + ((b.x - a.x) * j) / n,
        v = a.z + ((b.z - a.z) * j) / n
      if (map.solid(u, v) || map.contact(u, v, 0.46)) return false
    }
    return true
  }
  if (clear(p, end)) return [p, end]
  if (x < 32 && z < 98 && clear(p, bend)) return [p, bend, end]
  return null
}
