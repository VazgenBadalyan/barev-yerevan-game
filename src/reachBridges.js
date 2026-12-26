import { box, cyl, mat } from './engine.js'
import { elevation } from './elevation.js'
import { reachBridges, bridgeLegs, deckHalf, deckRise } from './hrazdanReach.js'

// The footbridges over the Hrazdan below the children's railway. No photo shows them.
// A plain one as elsewhere in the gorge: slabs on two steel beams and a painted pipe
// railing. A guess.
const steel = 0x5d5148,
  concrete = 0x9a958b,
  paints = [0x54716f, 0x5a7687, 0x5e7a63, 0x64747c]
function footbridge(q, paint) {
  const l = q.half * 2,
    edge = deckHalf - 0.05,
    slabs = Math.round(l / 2.4)
  // The slabs have a joint, and no two have quite the same grey.
  for (let i = 0; i < slabs; i++) {
    const w = l / slabs,
      tone = [0xbdb7ab, 0xb5afa4, 0xc3bdb1][(i * 7) % 3]
    box(mat.floor, -q.half + (i + 0.5) * w, deckRise - 0.08, 0, w - 0.025, 0.16, deckHalf * 2, tone)
  }
  for (const s of [-1, 1]) {
    box(steel, 0, deckRise - 0.42, s * 0.8, l - 0.8, 0.46, 0.05)
    for (const y of [-0.18, -0.65]) box(steel, 0, deckRise + y, s * 0.8, l - 0.8, 0.035, 0.2, null, 0, 0, 0, false)
    for (const [y, r] of [[1.08, 0.032], [0.6, 0.018], [0.22, 0.018]])
      cyl(paint, 0, deckRise + y, s * edge, r, l, 0, 0, Math.PI / 2, null, y > 1)
    const posts = Math.round(l / 1.9)
    for (let i = 0; i <= posts; i++) cyl(paint, -q.half + 0.04 + ((l - 0.08) * i) / posts, deckRise + 0.5, s * edge, 0.027, 1.14)
    // The bank ends in a block of concrete on both sides.
    box(concrete, s * (q.half - 0.55), -0.95, 0, 1.1, 1.74, 2.9)
  }
  for (const x of bridgeLegs(q)) {
    const p = q.site.world(x, 0),
      foot = elevation(p.x, p.z) - 0.6,
      top = deckRise - 0.66
    for (const s of [-1, 1]) cyl(steel, x, (foot + top) / 2, s * 0.8, 0.13, top - foot)
    box(steel, x, top - 0.1, 0, 0.24, 0.2, 2.1)
    if (top - foot > 2.4) box(steel, x, (foot + top) / 2, 0, 0.09, 0.09, 1.6)
    box(concrete, x, foot + 0.55, 0, 1, 0.5, 2.5)
  }
}
export function footbridges(build) {
  const made = reachBridges.map(() => null)
  return (p) => {
    for (const [i, q] of reachBridges.entries()) {
      const near = Math.hypot(p.x - q.x, p.z - q.z) < 380
      if (near && !made[i]) made[i] = build(q.site, 'Հետիոտնային կամուրջ', () => footbridge(q, paints[i]), 0)
      if (made[i]) made[i].visible = near
    }
  }
}
