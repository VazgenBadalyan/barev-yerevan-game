import { levelYeraz } from './yerazGround.js'
import nork from './norkGrade.json' with { type: 'json' }
import ridge from './noragyughGrade.json' with { type: 'json' }
import { terraceRelief } from './paronyanPlan.js'
import baseKond from './kondHeight.json' with { type: 'json' }
const kond = terraceRelief(baseKond)
import surveyedGrid from './relief.json' with { type: 'json' }
import northern from './arabkirRelief.json' with { type: 'json' }
import grade from './gorgeGrade.json' with { type: 'json' }

// The coarse hillside tilted the entire walk in front of the arch and
// buried the lower windows opposite it. Ease the lane into its own bench
// west of the Cascade, without disturbing the stair levels. Same samples
// for the street mesh, collision, vehicle suspension and wall footings.
// Interpolated art direction, decimetres, starting at local (-36,-876).
const grid = surveyedGrid.slice()
const upperLane = [
  [641, 699, 729, 758],
  [685, 743, 755, 778],
  [722, 768, 771, 792],
  [752, 784, 786, 804],
  [776, 795, 799, 814],
  [790, 807, 811, 822],
  [801, 817, 822, 830],
  [809, 827, 832, 838],
  [814, 831, 838, 846],
]
for (const [i, heights] of upperLane.entries()) {
  const z = (3000 - 876 + 1560) / 12 - i
  grid[z] = grid[z].slice()
  grid[z].splice((-6000 - 36 + 9840) / 12, heights.length, ...heights)
}

// The excavation beyond the museum is below the ridge. Remove the
// interpolated hump in its centre, keeping the west service lane intact.
for (let z = -876; z >= -996; z -= 12) {
  const j = (4560 + z) / 12
  grid[j] = grid[j].slice()
  for (let x = 12; x <= 108; x += 12) {
    const i = (3840 + x) / 12,
      edge = Math.min(1, (x - 6) / 22, (114 - x) / 22)
    const floor = 753 + Math.max(0, -z - 927) * 1.36
    grid[j][i] = Math.round(grid[j][i] * (1 - edge) + Math.min(grid[j][i], floor) * edge)
  }
}

levelYeraz(grid)

export {grade,ridge,nork,kond,northern}
export const terrain = {ridge,nork,kond,northern,grade,base:{rows:grid,x0:-3840,z0:-4560,cell:12}}
export const base=terrain.base
export const sample=(field,j,i)=>field.rows[j][i]
export const gorgeSample=(j,i)=>{
  const row=grade.rows[j]
  return i>=row[0] ? (row[i-row[0]+1] ?? 0) : 0
}
export const installTerrain = () => {}
export const stageTerrain = () => () => () => {}

export const extendedElevation = null
