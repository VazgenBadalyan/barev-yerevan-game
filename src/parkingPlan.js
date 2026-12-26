import { garden as clinicAxis } from './greenGarden.js'
import { clinicParking } from './campusCourt.js'
import { foyer, theatreParking } from './kingPapPlan.js'
import { niva } from './serviceFleet.js'
import { fountainNiva } from './republicPlan.js'
import { laneParking } from './moskovyanLane.js'
import { komitasParking } from './komitasPlan.js'
import { pushkinCars } from './pushkinCourt.js'
import { aramParking } from './aramCourts.js'
import { courtParking } from './dzorapiCourt.js'
import { avenueParking } from './avenueYards.js'
import { southwestStops } from './southwestPlan.js'
import { downtownStops } from './downtownPlan.js'
import { firdus, yardParking } from './firdusCourt.js'
import { officeCars } from './campusPlan.js'
import { eminCars } from './eminStreet.js'
import { squareCars } from './sakharovPlan.js'
import { quarter, backStreetCars } from './hillsidePlan.js'
import { lane18, rearSpaces } from './isahakyanPlan.js'
import { quarterCars } from './marketQuarter.js'
import { market } from './vernissagePlan.js'
import { storeFrame } from './cityShopPlan.js'
import { parking75 } from './narDosPlan.js'
import { dalma } from './westHill.js'
import { parking } from './westPlan.js'
import { stationTaxis } from './stationPlan.js'
import { civicParking } from './civicPlan.js'
import {
  streets,
  pins,
  abovyan,
  boulevard,
  mashtots,
  vernissage,
  tumanyan,
  sayatNova,
  tigran,
  khorenatsi,
  kond,
  saryan,
  nalbandyan,
  campus,
  kingPap,
  shahumyan,
  artsWalk,
  moskovyan,
} from './streets.js'
import { hill, yard } from './sites.js'
const PI = Math.PI

export function neighborhoodCars(vehicle, network = streets) {
  const cars = []
  function park(frame, x, z, angle, i, color, cab = false) {
    const p = frame.world(x, z)
    cars.push(vehicle(i, p.x, p.z, angle - frame.angle, color, cab))
  }
  // Leave the junctions, both road centrelines and the lobby axis clear.
  const white = 0xf2f0ea,
    blue = 0x28435b,
    silver = 0xaeb8c0,
    black = 0x222325
  for (const [j, [x, z, i, angle = 0.012]] of backStreetCars.entries())
    park(quarter, x, z, angle, i, [white, black, silver, blue, white, 0x752332][j % 6])
  for (const [j, [x, z, i, angle]] of squareCars.entries())
    park(quarter, x, z, angle, i, [silver, white, black, 0x714537, white, blue][j % 6])
  for (const [j, [x, z, i]] of rearSpaces.entries())
    park(lane18, x, z, j % 2 ? PI / 2 : -PI / 2, i, [white, black, silver, blue, 0x822f25, white][j])
  for (const [k, z, i, color, cab] of [
    [-1, 21, 1, white, true],
    [-1, 28, 6, blue],
    [-1, 42, 4, silver],
    [-1, 51, 3, white],
    [-1, 73, 1, black],
    [-1, 81, 2, 0x96312a],
    [-1, 117, 0, white],
    [-1, 135, 4, blue],
    [-1, 148, 1, white, true],
    [-1, 161, 3, silver],
    [-1, 177, 1, black],
    [1, 29, 3, white],
    [1, 42, 2, 0x293037],
    [1, 60, 1, white, true],
    [1, 75, 5, black],
    [1, 83, 3, 0x52423f],
    [1, 115, 1, white, true],
    [1, 138, 4, white],
    [1, 147, 3, 0x473a37],
    [1, 160, 1, silver],
    [1, 171, 2, blue],
  ])
    park(hill, k * (k === 1 && z > 105 ? 18.1 : 18.95), z, k === 1 ? PI : 0, i, color, cab)
  for (const [x, i, color] of [
    [172, 4, white],
    [179, 3, black],
    [188, 1, white],
    [196, 6, silver],
    [221, 1, white],
    [229, 3, 0x652c2a],
    [237, 2, silver],
    [245, 4, black],
  ]) {
    park(yard, x, 100.05, -PI / 2, i, color, i === 1)
  }
  park(yard, 160, 52, 0, 3, white)
  park(yard, 160, 64, 0, 1, silver)
  for (const [i, { x, z }] of stationTaxis.entries())
    cars.push(vehicle(i % 3 === 1 ? 3 : 1, x, z, i < 4 ? 0 : PI, i % 3 === 1 ? silver : white, i % 3 !== 1))
  for (const [i, q] of civicParking(network, [
    ...new Set([
      ...pins,
      ...abovyan,
      ...boulevard,
      ...mashtots,
      ...vernissage,
      ...tumanyan,
      ...sayatNova,
      ...tigran,
      ...khorenatsi,
      ...kond,
      ...saryan,
      ...nalbandyan,
      ...campus,
      ...kingPap,
      ...shahumyan,
      ...artsWalk,
      ...moskovyan,
      ...southwestStops,
      ...downtownStops,
    ]),
  ]).entries()) {
    const type = [1, 3, 4, 2, 1, 6, 0, 5][i % 8]
    cars.push(
      vehicle(
        type,
        q.x,
        q.z,
        q.angle,
        [white, black, silver, 0x532926, white, blue][i % 6],
        type === 1 && i % 3 === 0,
      ),
    )
  }
  for (const [i, [x, z]] of parking.entries()) {
    const type = [4, 2, 1, 3, 1, 0, 6, 1, 5][i % 9]
    park(dalma, x, z, i % 3 ? PI : 0, type, [white, silver, black, white, blue, 0x8a2721][i % 6], i === 7)
  }
  for (const [x, z, a, i, tint, cab] of quarterCars) park(market, x, z, a, i, tint, cab)
  for (const [x, z, i, color] of parking75) park(storeFrame, x, z, PI / 2, i, color)
  for (const [x, z, i, a, tint] of yardParking) park(firdus, x, z, a, i, tint)
  for (const [i, [x, z, angle, model]] of [...eminCars, ...officeCars].entries())
    cars.push(vehicle(model, x, z, angle, [white, silver, blue, black, white, 0x72312b][i % 6]))
  // Parked along the enclosed balconies on Aram, clear of the VTB door.
  cars.push(vehicle(1, -6000 + 14, 3000 + 651, -0.756, 0x44494f))
  cars.push(vehicle(4, -6000 + 19, 3000 + 647, 2.386, white, false, niva))
  cars.push(vehicle(4, fountainNiva.x, fountainNiva.z, fountainNiva.yaw, white, false, niva))
  for (const [x, z, yaw, model, tint] of avenueParking)
    cars.push(vehicle(model, x - 6000, z + 3000, yaw, tint))
  for (const [x, z, yaw, model, tint] of [...courtParking, ...aramParking, ...pushkinCars])
    cars.push(vehicle(model, x - 6000, z + 3000, yaw, tint))
  for (const [i, { x, z, yaw }] of komitasParking(network).entries())
    cars.push(
      vehicle(
        i === 1 ? 4 : [1, 4, 3, 6, 2][i % 5],
        x,
        z,
        yaw,
        [silver, white, black, 0x834338, blue, white, 0x3b3938][i % 7],
        false,
        i === 1 ? niva : null,
      ),
    )
  for (const [x, z, yaw, model, tint] of laneParking)
    cars.push(
      x === 623.45
        ? vehicle(4, x - 6000, z + 3000, yaw, white, false, niva)
        : vehicle(model, x - 6000, z + 3000, yaw, tint),
    )
  for (const spot of theatreParking) park(foyer, ...spot)
  for (const [j, [x, z, i]] of clinicParking.entries())
    park(clinicAxis, x, z, j % 2 ? PI : 0, i, [white, blue, silver, black, 0x833636, white][j % 6])
  return cars
}
