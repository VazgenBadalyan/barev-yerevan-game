import { courtDry, metroOpening } from './metroCourt.js'
import { marshalCut } from './metroGateBaghramyanPlan.js'
import { friendshipCut } from './metroGateBarekamutyunPlan.js'
import { youthCuts } from './metroGateYouthPlan.js'
import { railCut } from './metroRailsPlan.js'
import { davidEastCut, davidWestCut } from './metroGateDavidPlan.js'
import { farCut, mallCut } from './metroGateAndranikPlan.js'

// Everything that is cut out of the ground for the metro. The street asks here for its
// holes, its floor and its walls, so a new stair needs one line in this list and nothing
// in the files of the streets. An entry is what trench() in metroTrench.js returns, or
// anything with the same calls:
//   name    short, without blanks
//   near    (x, z, r) => does it touch a circle there? Only such tiles test for it.
//   glsl    leaves out pixels of the ground: streetUV is the place, "discard" makes the hole
//   floor   (x, z, y) => height, or null where the street goes on as it is
//   ways    lines of { x, y, z } where people walk, hides (pts) => a path of the map they replace
//   dry     (x, z, y) => below a ceiling
//   site + walls, roofs, stair, clear, paint, ways, hides     all of these may be missing
export const cuts = [
  marshalCut,
  friendshipCut,
  railCut,
  davidWestCut,
  davidEastCut,
  mallCut,
  farCut,
  ...youthCuts,
]

const court = { name: 'court', glsl: metroOpening, near: (x, z, r) => Math.hypot(x + 5913.12, z - 3705.82) < r + 65 }
const all = [court, ...cuts]
// The names of the cuts that touch a tile: '' for nearly every tile of the city.
export const cutsAt = (x, z, r) => all.filter((q) => q.near(x, z, r)).map((q) => q.name).join(' ')
const byName = new Map(all.map((q) => [q.name, q]))
export const cutHoles = (names) => names.split(' ').map((n) => byName.get(n)?.glsl ?? '').join('\n')

// Asked many times in every frame, so those far away are left out first.
const boxes = cuts.map((q) => q.reach && [q.site.origin.x, q.site.origin.z, q.reach])
export function cutFloor(x, z, y) {
  for (let i = 0; i < cuts.length; i++) {
    const b = boxes[i]
    if (b && (Math.abs(x - b[0]) > b[2] || Math.abs(z - b[1]) > b[2])) continue
    const h = cuts[i].floor?.(x, z, y)
    if (h != null) return h
  }
  return null
}
export function cutStair(x, z, y) {
  for (const q of cuts) {
    const s = q.stair?.(x, z, y)
    if (s) return s
  }
  return null
}
// No snow falls on whoever is below a ceiling.
export const cutDry = (p) => courtDry(p) || cuts.some((q) => q.dry?.(p.x, p.z, p.y))
export const cutClear = (x, z, pad) => cuts.some((q) => q.clear?.(x, z, pad))
// Paints the ground of a tile where a cut wants it: c is in metres of the city.
export function paintCuts(c, x, z, r) {
  for (const q of cuts)
    if (q.paint && q.near(x, z, r)) {
      c.save()
      q.paint(c)
      c.restore()
    }
}
// For passersbyPlan.js: the ways of people that begin in tile i, j of the city.
const tile = 144
export const cutHides = (pts) => cuts.some((q) => q.hides?.(pts))
export const cutWays = (i, j) => cuts.flatMap((q) => (q.ways ?? []).filter(([p]) => Math.floor(p.x / tile) === i && Math.floor(p.z / tile) === j))
