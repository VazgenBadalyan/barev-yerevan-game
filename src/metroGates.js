import { phone } from './engine.js'
import { nearCode } from './nearCode.js'
import { metroHouse } from './metroGateYard.js'
import { site as friendship } from './metroGateBarekamutyunPlan.js'
import { east, west } from './metroGateDavidPlan.js'
import { mall } from './metroGateAndranikPlan.js'
import { youth } from './metroGateYouthPlan.js'

// The entrances of the metro in the streets that are cut into the ground. Every gate gets
// build() of places.js, draws itself and gives back what it wants to do in every frame:
// (p, t) => {}, p is where the player is. One line here is all that places.js needs to know:
// the site, how far away it is seen, and its code, which comes when somebody gets near. The
// holes in the ground, the walls and the steps are always there, see metroCuts.js.
const gates = [
  [metroHouse, phone ? 600 : 1500, () => import('./metroGateBaghramyan.js'), (q) => q.gateBaghramyan],
  [friendship, phone ? 130 : 190, () => import('./metroGateBarekamutyun.js'), (q) => q.gateBarekamutyun],
  [west, phone ? 260 : 600, () => import('./metroGateDavid.js'), (q) => q.gateDavidWest],
  [east, phone ? 90 : 150, () => import('./metroGateDavid.js'), (q) => q.gateDavidEast],
  // Its second stair lies 70 metres away, across the avenue.
  [mall, phone ? 170 : 220, () => import('./metroGateAndranik.js'), (q) => q.gateAndranik],
  [youth, 900, () => import('./metroGateYouth.js'), (q) => q.gateYouth],
]

export function metroGates(build) {
  const running = gates.map(([{ origin }, seen, code, gate]) => nearCode(code, (p) => Math.hypot(p.x - origin.x, p.z - origin.z) - seen, (q) => gate(q)(build)))
  return (p, t) => {
    for (const run of running) run(p, t)
  }
}
