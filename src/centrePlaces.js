import { places } from './places.js'
import { operaHouse } from './opera.js'
import { buildKentronWorks } from './kentronWorks.js'
import { squareBuildings } from './republicBuildings.js'
import { squareWater } from './squareWater.js'
import { plazaDetails } from './squareDetails.js'
import { abovyan } from './abovyan.js'
import { northernFacades } from './northBuildings.js'
import { gallery } from './tashir.js'
import { streetArt } from './streetArt.js'
import { swanLake } from './swanLake.js'
import { promenadeStreet } from './northStreet.js'
import { ornaments } from './squareGround.js'

// Advance one synchronous chunk with the destination graph bound. Restore
// the playable streets before handing a frame back to the browser.
export async function buildCentre(pace, advance = steps => steps.next()) {
  const steps = centreSteps()
  for (;;) {
    const step = advance(steps)
    if (step.done) return step.value
    await pace(step.value)
  }
}

function* centreSteps() {
  const updatePlaces = yield* places(part => part * 0.8)
  operaHouse()
  yield 0.80
  buildKentronWorks()
  yield 0.82
  const lights = squareBuildings(),
    water = squareWater(),
    details = plazaDetails()
  yield 0.84
  ornaments()
  yield 0.86
  abovyan()
  yield 0.88
  const updateDining = northernFacades()
  yield 0.90
  const updatePlanters = promenadeStreet()
  const underground = gallery()
  yield 0.92
  streetArt()
  yield 0.94
  const { update: lake, water: lakeSurface } = swanLake()
  yield 0.96
  return { underground, updatePlanters, updateDining, updatePlaces, lakeSurface, water, lake, lights, details }
}
