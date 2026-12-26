import * as T from 'three'
import { box, cyl, mat } from './engine.js'
import { elevation } from './elevation.js'
import { davtashen, span, halfWidth, datum, slope } from './davtashenPlan.js'

function viaduct() {
  const angle = Math.atan(slope), scale = Math.hypot(1, slope)
  // Pale grooved columns in pairs, ochre steel girders under a dark deck, as
  // in the photograph of September 2025.
  const concrete = 0xb9b7b1, rail = 0x6b5a3c, girder = 0x94743c, guard = 0x9fb0bd, white = 0xd9dad6
  function beam(m, x, y, z, length, h, w, tint) {
    box(m, x, slope * x + y, z, length * scale, h, w, tint, 0, 0, angle, false)
  }
  beam(0x7d7b76, 0, -0.42, 0, span, 0.5, halfWidth * 2)
  beam(0x45443f, 0, -0.3, 0, span, 0.3, halfWidth * 2 + 0.24)
  for (const z of [-11.4, -7, -2.6, 2.6, 7, 11.4]) {
    beam(girder, 0, -1.75, z, span, 2.2, 0.28)
    beam(girder, 0, -2.84, z, span, 0.14, 0.9)
  }
  // Brighter than the texture alone, like the streets at both ends.
  beam(mat.road, 0, -0.11, 0, span, 0.22, 24.1, new T.Color(2.3, 2.3, 2.35))
  beam(guard, 0, 0.62, 0, span - 6, 0.3, 0.16)
  for (let x = -244; x <= 244; x += 8) box(guard, x, slope * x + 0.32, 0, 0.14, 0.64, 0.14, null, 0, 0, 0, false)
  for (const s of [-1, 1]) {
    beam(mat.floor, 0, 0, 13.13 * s, span, 0.23, 2.19, 0xc6c0b5)
    beam(guard, 0, 0.6, 12.0 * s, span, 0.32, 0.12)
    beam(rail, 0, 1.17, 14 * s, span, 0.11, 0.15)
    beam(rail, 0, 0.52, 14 * s, span, 0.13, 0.14)
    for (let x = -248; x <= 248; x += 4)
      box(rail, x, slope*x + 0.58, 14*s, 0.11, 1.15, 0.11, null, 0, 0, 0, false)
    for (const z of [0.39, 11.77]) beam(0xf4ead5, 0, 0.018, z*s, span, 0.02, 0.13)
    for (let x = -240; x <= 240; x += 8)
      for (const z of [4.1, 8.02]) beam(0xf4ead5, x, 0.018, z*s, 3.7, 0.021, 0.14)
    for (let x = -228; x <= 228; x += 38) {
      const y = slope*x
      cyl(white, x, y + 4.5, 12.15*s, 0.11, 9)
      box(white, x, y + 9.25, 11.35*s, 0.09, 0.09, 1.85, null, 0.32*s, 0, 0, false)
      box(0xe6e6e0, x, y + 9.5, 10.2*s, 0.3, 0.14, 0.86, null, 0.2*s, 0, 0, false)
    }
    // Leave the lower road at u = -52 open under the long span.
    for (const x of [-193, -130, -91, -10, 67, 137, 202]) {
      const p = davtashen.world(x, s * 7)
      const top = slope*x - 2.5, foot = elevation(p.x, p.z) - datum - 3
      // Each pair stands close together, with a groove down every column.
      for (const [dx, dz] of [[-1.55, 0], [1.55, 0]]) {
        cyl(concrete, x + dx, (top + foot)/2 - 0.5, s*7 + dz, 1.22, top - foot - 1)
        for (const k of [-1, 1]) box(0x86847e, x + dx, (top + foot)/2 - 0.5, s*7 + k*1.19, 0.34, top - foot - 1.2, 0.09, null, 0, 0, 0, false)
      }
      box(concrete, x, top - 0.72, s*7, 5.6, 0.9, 10.4)
    }
  }
}
export function makeDavtashen(build) {
  let group
  return p => {
    const visible = Math.abs(p.z - davtashen.origin.z) < 910 && Math.abs(p.x - davtashen.origin.x) < 875
    if (visible && !group) group = build(davtashen, 'Դավթաշենի կամուրջ', viaduct, datum)
    if (group) group.visible = visible
  }
}
