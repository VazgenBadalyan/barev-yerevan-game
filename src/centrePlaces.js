import { places } from './places.js'
import { landmarks } from './landmarks.js'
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

export async function buildCentre(pace) {
  const updatePlaces = await places((part) => pace(part * 0.8))
  landmarks()
  await pace(0.80)
  buildKentronWorks()
  await pace(0.82)
  const lights = squareBuildings(),
    water = squareWater(),
    details = plazaDetails()
  await pace(0.84)
  ornaments()
  await pace(0.86)
  abovyan()
  await pace(0.88)
  const updateDining = northernFacades()
  await pace(0.90)
  const updatePlanters = promenadeStreet()
  const underground = gallery()
  await pace(0.92)
  streetArt()
  await pace(0.94)
  const { update: lake, water: lakeSurface } = swanLake()
  await pace(0.96)
  return { underground, updatePlanters, updateDining, updatePlaces, lakeSurface, water, lake, lights, details }
}
