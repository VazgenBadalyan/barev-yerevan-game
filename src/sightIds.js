import { civicIds } from './civicPlan.js'
import { westWing } from './kentronWorksPlan.js'
import { libraryId } from './metroCourt.js'
import { metronomeId } from './upperPlan.js'
import { observatoryID } from './observatory.js'
import { facades, abovyanHeights } from './republicPlan.js'
import { northBuildings } from './northPlan.js'

export const sight = ({ id }) =>
  id === westWing ||
  id === libraryId ||
  id === metronomeId ||
  civicIds.has(id) ||
  id === 446861635 ||
  id === 1267677 ||
  id === 15806889 ||
  facades.has(id) ||
  abovyanHeights.has(id) ||
  northBuildings.has(id)
