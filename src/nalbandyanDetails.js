import { CylinderGeometry } from 'three'
import { frame } from './sites.js'
import { box, cyl, orb, label, mesh, std, decal, solid, shade, TAU } from './engine.js'
import { campus, nalHeights } from './nalbandyanPlan.js'

// The roof drum spans the faceted entrance and sits back from the cornice.
function rotunda() {
  const height = nalHeights.get(31868913)
  const ring = (r, base, h, tint) =>
    mesh(new CylinderGeometry(r, r, h, 48), std(tint), -1.23, height + base + h / 2, -0.55)
  ring(11.19, -0.32, 1.94, 0x98887a)
  ring(11.32, 1.29, 0.23, 0x584f46)
  ring(11.5, 1.57, 0.19, 0xbbad99)
  ring(11.58, 1.76, 0.105, 0x544c45)
  for (let k = 0; k < 94; k++) {
    const a = (k * TAU) / 94
    box(
      0x73695e,
      11.28 * Math.sin(a) - 1.23,
      height + 1.22,
      11.28 * Math.cos(a) - 0.55,
      0.227,
      0.35,
      0.286,
      null,
      0,
      a,
    )
  }
  const plaque = label('Հ Պ Տ Հ', '#504c46', '#f8deaa', 2.2)
  // Coordinates of the piers either side of the middle door.
  for (const side of [-1, 1]) {
    const yaw = -1.962
    const x = 824.1 - 837 + side * 2.995 * Math.cos(yaw),
      z = 69.65 - 76 - side * 2.995 * Math.sin(yaw)
    box(0xddd0b8, x + Math.sin(yaw) * 0.53, 2.59, z + Math.cos(yaw) * 0.53, 0.78, 1.117, 0.13, null, 0, yaw)
    decal(plaque, x + Math.sin(yaw) * 0.6, 2.87, z + Math.cos(yaw) * 0.6, 0.72, 0.342, yaw)
    for (let j = 0; j < 5; j++)
      box(
        0x66594b,
        x + Math.sin(yaw) * 0.602,
        2.57 - 0.078 * j,
        z + Math.cos(yaw) * 0.602,
        0.57 - 0.021 * j,
        0.032,
        0.03,
        null,
        0,
        yaw,
      )
  }
}

function ministry() {
  for (const side of [-1, 1]) {
    const x = side * 3.85
    cyl(0x634932, x, 5.07, 1.263, 0.044, 3.28, 0.749)
    orb(0xe8c386, x, 6.281, 2.38, 0.122)
    // A shallow fold along the fly, with all three colours on the same curve.
    for (let i = 0; i < 10; i++) {
      const a = i * 0.623
      for (const [j, c] of [0xd42831, 0x193c96, 0xf0a022].entries()) {
        box(
          c,
          x + side * (i + 0.5) * 0.161,
          6.032 - 0.29 * j - 0.014 * i,
          2.34 + 0.103 * Math.sin(a),
          0.181,
          0.295,
          0.035,
          null,
          0,
          -side * 0.37 * Math.cos(a),
          -side * 0.081,
        )
      }
    }
    const plaque = label('Ն Գ Ն', '#c99d55', '#563e29', 2)
    decal(plaque, side * 2.84, 2.696, 0.249, 0.812, 0.406)
    for (const z of [2.5, 4.64, 6.78]) {
      const u = side * 2.93
      shade(u, 0, z, 2.16, 2.11)
      box(0x72665c, u, 0.124, z, 1.16, 0.249, 1.136)
      orb(0x315028, u, 0.711, z, 1.235, 1.15, 1.249)
      orb(0x467037, u, 1.137, z, 1.079, 1.341, 1.076)
      orb(0x628737, u, 1.565, z, 0.704, 1.004, 0.706)
      solid(u, z, 1.196, 1.196, 0, 1.88)
    }
  }
}
export function nalbandyanDetails(build) {
  const university = campus.world(837, 76),
    corner = campus.world(955.25, -24.85)
  const sites = [
    build(frame(university.x, university.z, 0), 'ՀՊՏՀ', rotunda, 0),
    build(frame(corner.x, corner.z, -2.547), 'Նալբանդյան 130', ministry, 0),
  ]
  return (p) => {
    for (const group of sites)
      group.visible = Math.hypot(p.x - group.position.x, p.z - group.position.z) < 236
  }
}
