import { frame } from './sites.js'

// OSM node 614334689, 44.5155787 E, 40.1840540 N, lies between the pianist and
// the leg of the piano. The piano runs from the lake to the street, its open
// side looks west over the lawn. The turn comes from what stands behind the
// monument in the photographs.
export const pianoSite = frame(-6000 + 49.28, 3000 + 105.04, 1.33)
// Half widths. Nobody can stand on the slab: the game knows no floor there, so
// its edge stops a jump as well.
export const guard = 1.9
const block = (x, z, w, d, angle = 0, top = guard) => ({ x, z, w, d, angle, y: 0, top })
export const pianoBase = [
  block(-0.84, -0.755, 2.2, 0.6, -0.228), // the high back edge
  block(-2.8, 0.95, 0.33, 1.18),
  block(-2.15, 0.75, 0.36, 0.93),
  block(-1.5, 0.48, 0.34, 0.88),
  block(1.72, -1.05, 0.5, 0.62),
  block(1.39, -0.285, 3.01, 0.865), // the piano
  block(-1, 0.4, 0.6, 0.42),
  block(3.45, 0.75, 1, 0.28),
  block(4.52, -0.15, 0.3, 0.7),
  block(4.3, -0.2, 0.42, 0.42, -0.3), // the plate under the leg
  block(-2.55, 0.05, 0.75, 0.75, 0, 2.75), // the pianist, his coat and the raised arm
  block(-3.6, 0.45, 0.5, 0.45, 0, 3.3),
  block(-3.7, -0.22, 0.52, 0.3, 0, 2),
  block(-3.33, -4.26, 0.13, 0.13, 0, 7), // the lamp post with the painted keys
]
export const pianoPost = { x: -3.33, z: -4.26, side: 0.21, height: 7 }
// Look over the slab, so that the pianist stands free to the left of the walker.
const eye = [-0.9, 5.3],
  slab = [-0.3, 0]
const view = {
  ...pianoSite.world(...eye),
  yaw: pianoSite.angle - Math.atan2(eye[0] - slab[0], eye[1] - slab[1]),
  pitch: -0.03,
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

// The edge of the paving in the frame of the monument, read from the photographs:
// a bay in the lawn, open to the bank of the lake and closed behind the tail of the
// piano. The mapped lawn runs round it in the same way.
// The canvas of the ground and the shape of the close-up paving both draw it.
export function pianoFloor(path) {
  path.moveTo(-5.1, -2.5)
  path.bezierCurveTo(-2.6, -2.75, 0.2, -3.3, 2.6, -3.3)
  path.bezierCurveTo(4.6, -3.3, 6.1, -2, 6.1, 0)
  path.bezierCurveTo(6.1, 1.9, 5.1, 2.55, 3.5, 2.5)
  path.bezierCurveTo(2.7, 2.45, 2.4, 2.15, 1.5, 2.15)
  path.bezierCurveTo(-0.6, 2.15, -1.6, 2.9, -2.2, 5.1)
  path.bezierCurveTo(-3.6, 9.4, -9.55, 12.9, -19.76, 11.98)
  path.lineTo(-18.3, 9.12)
  path.bezierCurveTo(-12, 7.35, -12.15, 2.5, -9.45, -1.77)
  path.bezierCurveTo(-8.66, -6.25, -6.44, -9.82, -13.03, -17.16)
  path.lineTo(-11.41, -20.43)
  path.bezierCurveTo(-4.76, -14.99, -9.2, -8.6, -6.5, -4.2)
  path.bezierCurveTo(-6.1, -3.3, -5.9, -2.6, -5.1, -2.5)
  path.closePath()
}
export function pianoPaving(c) {
  const { x, z } = pianoSite.origin
  c.save()
  c.translate(x, z)
  c.rotate(pianoSite.angle)
  c.beginPath()
  pianoFloor(c)
  c.fillStyle = '#8f877d'
  c.fill()
  c.strokeStyle = '#a49d92'
  c.lineWidth = 0.22
  c.stroke()
  c.clip()
  // The stones are smaller than a dot of this canvas, only their mixture shows.
  for (let i = -50; i <= 16; i++)
    for (let j = -52; j <= 31; j++) {
      const n = Math.abs(i * 137 + j * 57 + i * j * 19) % 7
      if (n > 3) continue
      c.fillStyle = ['#7f797322', '#c9c0b41c', '#8a837b1c', '#bdb5aa1a'][n]
      c.fillRect(i * 0.4, j * 0.4, 0.4, 0.4)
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
