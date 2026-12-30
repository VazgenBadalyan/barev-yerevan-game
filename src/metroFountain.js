import { frame } from './sites.js'
import { sculptor } from './mashtotsMonument.js'
import * as T from 'three'
import { box, mesh, std, orb, solid, TAU } from './engine.js'
import { squareCourt } from './metroGateRepublic.js'
import { cheeks, courtSite, metroFlights, pointOnFlight, rim } from './metroCourt.js'
import { keys } from './groundCover.js'

const basalt = 0x544849,
  cream = 0xf3d9b0
const sides = [-1, 1]
// The court of the metro and the monument beside it.
export function fountainCourt(build) {
  const monument = build(frame(-5955.9, 3724.68, 1.93), 'Արամ Մանուկյան', aramMonument)
  const court = squareCourt(build)
  return (p, t) => {
    monument.visible = court(p, t)
  }
}

export function metroPaving(c) {
  c.save()
  c.translate(courtSite.origin.x, courtSite.origin.z)
  c.rotate(courtSite.angle)
  c.beginPath()
  // Up to Nalbandyan Street, not over it.
  c.moveTo(-44.3, -13.7)
  c.lineTo(-31.3, -33.7)
  c.lineTo(19, -36)
  c.lineTo(66, 14)
  c.lineTo(46, 58)
  c.lineTo(-42, 46)
  c.closePath()
  c.clip()
  // Slabs of tuff all round, a lawn in wedges in the middle.
  c.fillStyle = '#a49a92'
  c.fillRect(-46, -39, 117, 101)
  c.fillStyle = keys.lawn
  c.beginPath()
  for (const [x, z] of [[-29, -22], [27, -22], [31, -16], [31, 29], [25, 33], [-29, 33]]) c.lineTo(x, z)
  c.fill()
  // Narrow ways run out from the rim like rays, one from every arc and every notch. Every
  // part of the paving is another shade of the same tuff, as the slabs in the photos are.
  c.fillStyle = '#9b8c84'
  c.save()
  for (let j = 0; j < 16; j++) {
    c.fillRect(16, -0.9, 24, 1.8)
    c.rotate(Math.PI / 8)
  }
  c.restore()
  // A way round the rim and round the stairs.
  c.fillStyle = '#9d8e86'
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    c.moveTo(0, 0)
    c.arc(rim.centre * Math.cos(a), rim.centre * Math.sin(a), rim.outer + 1.15, a - 1.2, a + 1.2)
  }
  c.fill()
  c.fillStyle = '#9a8d85'
  for (const [i, q] of metroFlights.entries()) {
    const wide = q.half + Math.max(...cheeks[i].map((k) => k.wide)) + 1.5
    const [x, z] = pointOnFlight(q, -4, -wide), [u, v] = pointOnFlight(q, q.open + 1.8, wide)
    c.fillRect(Math.min(x, u), Math.min(z, v), Math.abs(x - u), Math.abs(z - v))
  }
  c.restore()
}

// Angular stone plinth, cast coat and the flag folded around the pedestal.
function aramMonument() {
  const metal = 0x473830,
    shade = 0x312a26,
    highlight = 0x746150
  const { loft, limb, face, finish } = sculptor(metal, shade, highlight)
  box(basalt, 0, 0.067, 0, 4.5, 0.192, 3.81)
  for (const d of sides) {
    box(cream, d * 3.3, 0.438, 0, 5.58, 0.516, 2.23, null, 0, 0, -d * 0.113)
    box(0x8c4636, d * 3.3, 0.768, 0, 5.59, 0.133, 2.28, null, 0, 0, -d * 0.113)
  }
  const cloth = (a, y) => {
    const t = y / 4.71,
      r = (1 + 0.119 * Math.sin(7 * a + t * 4)) * (1.54 - t * 0.73)
    return [
      r * Math.cos(a) + 0.39 * t,
      y + 0.261 * t * Math.cos(a),
      0.728 * r * Math.sin(a) + 0.89 * (1 - t) ** 2,
    ]
  }
  for (const [tint, lo, hi] of [
    [0xe99732, 0.128, 2.07],
    [0x40517a, 2.07, 3.22],
    [0x842b2d, 3.22, 4.71],
  ]) {
    const positions = []
    for (let j = 0; j < 56; j++)
      for (let i = 0; i < 5; i++) {
        const a = (j * TAU) / 56,
          b = ((j + 1) * TAU) / 56,
          y = lo + ((hi - lo) * i) / 5,
          h = y + (hi - lo) / 5
        positions.push(
          ...cloth(a, y),
          ...cloth(a, h),
          ...cloth(b, y),
          ...cloth(b, y),
          ...cloth(a, h),
          ...cloth(b, h),
        )
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.computeVertexNormals()
    mesh(geo, std(tint, { side: T.DoubleSide, roughness: 0.73 }))
  }
  loft(
    [
      [0.4, 3.93, 0, 0.927, 0.561],
      [0.43, 4.81, 0, 0.653, 0.479],
      [0.28, 5.77, -0.045, 0.911, 0.48],
      [0.25, 5.985, -0.046, 0.928, 0.44],
      [0.24, 6.097, 0, 0.38, 0.281],
      [0.231, 6.37, 0.033, 0.24],
    ],
    0.061,
  )
  face(0.207, 6.573, 0.077, 0.494, -0.35, true, -0.081)
  for (const d of sides) {
    const elbow = [0.32 + d * 0.966, 4.89, 0.332]
    limb(metal, [0.245 + d * 0.754, 5.874, 0.021], elbow, 0.292)
    limb(highlight, elbow, [0.23 + d * 0.471, 5.12, 0.72], 0.217)
    orb(metal, 0.212 + 0.433 * d, 5.132, 0.691, 0.207, 0.16, 0.222)
    limb(shade, [0.24 + d * 0.334, 5.99, 0.398], [0.27, 5.33, 0.542], 0.095)
  }
  finish('Արամ Մանուկյան')
  solid(0, 0, 11.62, 2.39, 0, 0.97)
  solid(0.2, 0, 2, 2, 0.86, 6.31)
}
