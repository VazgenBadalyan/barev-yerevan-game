import { gateBaghramyan } from './metroGateBaghramyan.js'
import { gateBarekamutyun } from './metroGateBarekamutyun.js'
import { gateDavidEast, gateDavidWest } from './metroGateDavid.js'
import { gateAndranik } from './metroGateAndranik.js'
import { gateYouth } from './metroGateYouth.js'

// The entrances of the metro in the streets that are cut into the ground. Every gate gets
// build() of places.js, draws itself and gives back what it wants to do in every frame:
// (p, t) => {}, p is where the player is. One line here is all that places.js needs to know.
const gates = [gateBaghramyan, gateBarekamutyun, gateDavidWest, gateDavidEast, gateAndranik, gateYouth]

export function metroGates(build) {
  const running = gates.map((gate) => gate(build)).filter(Boolean)
  return (p, t) => {
    for (const run of running) run(p, t)
  }
}
