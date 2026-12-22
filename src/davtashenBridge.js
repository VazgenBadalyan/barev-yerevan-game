import { box, mat } from './engine.js'
import { elevation } from './elevation.js'
import { davtashen, span, halfWidth, datum, slope } from './davtashenPlan.js'

function viaduct() {
  const angle = Math.atan(slope), scale = Math.hypot(1, slope)
  const concrete = 0xaba091, rail = 0x585960
  function beam(m, x, y, z, length, h, w, tint) {
    box(m, x, slope * x + y, z, length * scale, h, w, tint, 0, 0, angle, false)
  }
  beam(concrete, 0, -1.02, 0, span, 1.68, halfWidth * 2)
  beam(mat.road, 0, -0.11, 0, span, 0.22, 24.1, 0xe3e1e0)
  beam(rail, 0, 0.19, 0, span - 6, 0.38, 0.42)
  for (const s of [-1, 1]) {
    beam(mat.floor, 0, 0, 13.13 * s, span, 0.23, 2.19, 0xc6c0b5)
    beam(rail, 0, 1.17, 14 * s, span, 0.11, 0.15)
    beam(rail, 0, 0.52, 14 * s, span, 0.13, 0.14)
    for (let x = -248; x <= 248; x += 4)
      box(rail, x, slope*x + 0.58, 14*s, 0.11, 1.15, 0.11, null, 0, 0, 0, false)
    for (const z of [0.39, 11.77]) beam(0xf4ead5, 0, 0.018, z*s, span, 0.02, 0.13)
    for (let x = -240; x <= 240; x += 8)
      for (const z of [4.1, 8.02]) beam(0xf4ead5, x, 0.018, z*s, 3.7, 0.021, 0.14)
    for (let x = -228; x <= 228; x += 38) {
      const y = slope*x
      box(rail, x, y + 4.76, 13.65*s, 0.15, 9.52, 0.15)
      box(rail, x, y + 9.52, 12.46*s, 0.125, 0.125, 2.53)
      box(0xe9dcc3, x, y + 9.46, 11.17*s, 0.54, 0.16, 0.99)
    }
    // Leave the lower road at u = -52 open under the long span.
    for (const x of [-193, -130, -91, -10, 67, 137, 202]) {
      const p = davtashen.world(x, s * 7)
      const top = slope*x - 2.5, foot = elevation(p.x, p.z) - datum - 3
      box(concrete, x, (top + foot)/2, s*7, 3.6, top - foot, 4.5)
      beam(concrete, x, -2.5, 7*s, 5.4, 2.15, 12.5)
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
