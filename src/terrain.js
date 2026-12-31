import { universityFloor } from './ysuCourt.js'
import { marketFloor } from './abovyanSteps.js'
import { summerFloor } from './summerPlan.js'
import { bridgeFloor, schoolFloor } from './khanjyanBridge.js'
import { onCourtStep } from './vineCourtPlan.js'
import { bankFloor } from './evocaPlan.js'
import { summitWalk, rise } from './monumentWalk.js'
import { galleryFloor } from './gallerySteps.js'
import { basinFloor } from './basin.js'
import { hayatFloor } from './hayatPlan.js'
import { instituteFloor, foyerFloor } from './kingPapPlan.js'
import { poolFloor } from './dzorapiCourt.js'
import { bank21Floor } from './paronyanRowPlan.js'
import { onHayasaSteps } from './paronyanPlan.js'
import { forecourtFloor, terraceHeight, toumanian, onPoetSteps } from './moskovyanWalk.js'
import { lobbyFloor } from './nalbandyanPlan.js'
import { albaFloor } from './albaPlan.js'
import { alleyFloor, bakeryFloor } from './hillsidePlan.js'
import { musicFloor } from './moskovyanPlan.js'
import { postFloor, saryanFloor } from './saryanPlan.js'
import { bookFloor, children, flight, foot } from './teryanPlan.js'
import { shopGround } from './cityShopPlan.js'
import { narFloor } from './narDosPlan.js'
import { koghFloor } from './koghPlan.js'
import { stationSteps } from './railwayPlan.js'
import { westernFloor } from './westHill.js'
import { churchFloor } from './cathedralPlan.js'
import { araratStep } from './gorgePlan.js'
import { metroFloor } from './metroCourt.js'
import { cutFloor } from './metroCuts.js'
import { kondTread, onSimeonStair } from './kondSteps.js'
import { gardenWalk } from './gardenPlan.js'
import { approachHeight } from './civicPlan.js'
import { courtFloor } from './matenadaranPlan.js'
import { streetFloor } from './elevation.js'
import { hill, onSteps, inCentre } from './sites.js'
import { swanWalk } from './northPlan.js'
export const levels = []
let y = 0,
  s = 0
export { rise }
export const run = 212 / 572
for (const count of [52, 116, 128, 136, 140]) {
  const end = s + count * run
  levels.push({ s, end, count, y, top: y + count * rise })
  y += count * rise
  s = end + 18
}
export const summit = y
export function ground(x, z, y) {
  if (inCentre(x, z)) {
    const stairs =
      summerFloor(x, z, y) ??
      bridgeFloor(x, z, y) ??
      schoolFloor(x, z) ??
      galleryFloor(x, z) ??
      basinFloor(x, z) ??
      summitWalk(x, z, y) ??
      hayatFloor(x, z) ??
      onCourtStep(x, z) ??
      universityFloor(x, z) ??
      marketFloor(x, z) ??
      instituteFloor(x, z) ??
      foyerFloor(x, z) ??
      onHayasaSteps(x, z) ??
      terraceHeight(x, z) ??
      forecourtFloor(x, z) ??
      lobbyFloor(x, z) ??
      albaFloor(x, z) ??
      bank21Floor(x, z) ??
      poolFloor(x, z) ??
      bakeryFloor(x, z) ??
      alleyFloor(x, z) ??
      bookFloor(x, z) ??
      shopGround(x, z) ??
      narFloor(x, z) ??
      koghFloor(x, z) ??
      stationSteps(x, z) ??
      musicFloor(x, z) ??
      bankFloor(x, z) ??
      saryanFloor(x, z) ??
      postFloor(x, z) ??
      westernFloor(x, z)
    if (stairs != null) return stairs
    const cathedral = churchFloor(x, z)
    if (cathedral !== -Infinity) return cathedral
    const court = metroFloor(x, z, y)
    if (court != null) return court
    const cut = cutFloor(x, z, y)
    if (cut != null) return cut
    const step = onSteps(x, z)
    if (!step)
      return (
        gardenWalk(x, z) ??
        swanWalk(x, z) ??
        Math.max(streetFloor(x, z, null, y), approachHeight(x, z), araratStep(x, z), kondTread(x, z))
      )
    x = step.x
    z = step.z
  }
  return storyGround(x, z)
}

export function storyGround(x, z) {
  if (z >= 0) return 0
  for (const L of levels) {
    if (-z < L.end) {
      if (Math.abs(x) < 16) return -z >= L.end - 0.55 ? L.top : L.y
      return L.y + ((-z - L.s) / run) * rise
    }
    if (-z < L.end + 18) return L.top
  }
  return summit
}

// A rolling tyre bridges neighbouring stair nosings. Retain some of each
// riser in the contact height without treating every tread as a wall.
export function tyreSurface(x, z, wheel, y) {
  wheel.gradeX = 0
  wheel.grade = 0
  // How far the edges of steps stand out above the place where the tyre stands.
  wheel.edges = 0
  wheel.floor = ground(x, z, y) + 0.008
  const mapped = inCentre(x, z)
  if (mapped) {
    const path = summitWalk(x, z, y, wheel)
    if (path != null) {
      wheel.floor = path + 0.008
      return
    }
    const step = onSteps(x, z)
    if (!step) {
      const tread = onPoetSteps(x, z)
      if (tread) {
        const p = toumanian.local(x, z)
        if (p.z > tread.start && p.z < tread.start + 0.308) {
          wheel.gradeX = (-Math.sin(toumanian.angle) * 0.146) / 0.308
          wheel.grade = (Math.cos(toumanian.angle) * 0.146) / 0.308
        }
        return
      }
      if (poolFloor(x, z) != null || bank21Floor(x, z, wheel) != null) return
      if (courtFloor(x, z, wheel) != null) return
      if (forecourtFloor(x, z, wheel) != null) return
      if (saryanFloor(x, z, wheel) != null) return
      if (bakeryFloor(x, z, wheel) != null) return
      if (alleyFloor(x, z, wheel) != null) return
      if (marketFloor(x, z, wheel) != null) return
      if (bookFloor(x, z) != null) {
        const p = children.local(x, z)
        if (p.z > flight.start && p.z < foot) {
          const grade = flight.rise / flight.run
          wheel.gradeX = -Math.sin(children.angle) * grade
          wheel.grade = Math.cos(children.angle) * grade
        }
        return
      }
      const surface = streetFloor(x, z, wheel, y)
      if (x < -7328 && onSimeonStair(x, z) >= 0) {
        // A wheel spans the nosing. Follow the hillside grade, with just
        // enough of the step left in the suspension to feel each joint.
        const gap = wheel.floor - surface - 0.008
        wheel.floor = surface + 0.008 + 0.055 + gap * 0.28
      }
      return
    }
    x = step.x
    z = step.z
  }
  if (z >= 0 || Math.abs(x) < 16) return
  for (const l of levels) {
    const d = -z - l.s
    if (d < 0) return
    if (-z >= l.end) continue
    const phase = d / run
    const blend = Math.min(1, phase, l.count - phase)
    wheel.grade = rise / run
    if (mapped) {
      wheel.gradeX = -Math.sin(hill.angle) * wheel.grade
      wheel.grade *= Math.cos(hill.angle)
    }
    wheel.floor += blend * (rise * 0.51 + 0.017 * Math.sin(2 * Math.PI * phase))
    wheel.edges = blend * (rise * 0.49 + 0.025)
    break
  }
}
