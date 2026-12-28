// Where the player skates, and where they are set down when the ice melts.
import { avenuePoint, lakeCentre, swanWalk } from './northPlan.js'
import { winter } from './season.js'
import { insidePolygon, streets } from './streets.js'
import { gate } from './winterPlan.js'

export const shore = avenuePoint(gate.u - 3.8, gate.v)
export const onIce = (p) =>
  !!winter.value &&
  p.y < 0.5 &&
  Math.abs(p.x - lakeCentre.x) < 70 &&
  Math.abs(p.z - lakeCentre.z) < 70 &&
  swanWalk(p.x, p.z) == null &&
  !!streets.lake &&
  insidePolygon(streets.lake, p.x, p.z)
