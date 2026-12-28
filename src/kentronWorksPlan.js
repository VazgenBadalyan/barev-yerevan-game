import ways from './kentronWorks.json' with { type: 'json' }
import { elevation } from './elevation.js'
import { frame } from './sites.js'

// The base import drops building=construction. Keep the sites separate
// from completed addresses, and give the existing west wing the same finish.
// OSM checked three Teryan ways Jan 2026. The east tower has conflicting
// height (6 m) and floor (18) tags. Use the visible paired massing.
export const westWing = 1204822772
export const projects = [
  // 15/5. Fence follows the construction parcel, inset along the
  // courtyard path and south of the tower for the station approach.
  [1119122644, 21, 'parajanov'],
  [westWing, 12, 'occupied'],
  [1204822656, 12, 'glazing'],
  [1204821789, 18, 'glazing'],
  [1204817140, 18, 'glazing'],
  [1560804422, 0, 'foundation'],
  [1350404429, 5, 'structure'],
  [1559424372, 2, 'structure'],
  [1559424373, 6, 'structure'],
].map(([id, floors, stage]) => {
  const pts = ways[id].map(([x, z], j) => {
    if (id === 1204817140) {
      // The generated slip road is wider than the gap at three corners.
      x -= { 9: 1, 10: 3.76, 12: 1.74, 14: 0.44 }[j] ?? 0
    }
    return { x: x - 6000, z: z + 3000 }
  })
  const ground = pts.map((p) => elevation(p.x, p.z)),
    low = Math.min(...ground),
    high = Math.max(...ground)
  const bottom =
    stage === 'glazing'
      ? high - (floors === 18 ? 7.6 : 3.1)
      : stage === 'occupied' || stage === 'parajanov'
        ? high
        : low
  const roof = bottom + floors * 3.333
  const top = Math.max(roof + (stage === 'parajanov' ? 3.7 : 1.7), high + 2.64)
  return { id, floors, stage, pts, low, high, bottom, roof, top }
})
// Khanjyan 9/3, a tower the import drops: way 566063307 still says
// "construction, 3 floors". Sizes are worked out from two street views of 2024,
// taken at (-5823, 4082) and (-5840, 4265), whose lines meet within 0.5 m. One
// floor is 3.58 m: ten floors behind glass, two under the roof band. Nobody can
// see the lowest 17 m from the street, so their four storeys are a guess.
const plot = frame(-5835.45, 4146.1, (-10 * Math.PI) / 180)
export const khanjyan = {
  id: 566063307,
  stage: 'finished',
  site: plot,
  step: 3.58,
  glazed: 10,
  foot: 17.1, // underside of the glass
  shoulder: 52.9, // floor of the two set back storeys
  band: 59.4,
  crown: 61.3,
  slab: 60,
  grid: 61.6,
  top: 63.6, // the plain shaft on the north side
  head: { half: 3.8, front: 8, back: 4.5, top: 64.2 }, // of the stairs, on the roof
  storeys: 16,
  // half sizes of the glass body and how far the foot steps back below it
  wide: 13,
  deep: 10.4,
  inset: 1.3,
  recess: 1.5,
  // South, east, north, west: half width and front of the stone pier.
  piers: [
    { half: 4.05, front: 11.3 },
    { half: 3.1, front: 14.7 },
    { half: 3.7, front: 16.3 },
    { half: 3.1, front: 14.7 },
  ],
}
// The foot, wall by wall: a corner, then round the pier of that side.
khanjyan.pts = khanjyan.piers.flatMap(({ half, front }, k) => {
  const side = k % 2 ? [khanjyan.deep, khanjyan.wide] : [khanjyan.wide, khanjyan.deep],
    [w, d] = side.map((n) => n - khanjyan.inset),
    a = (k * Math.PI) / 2
  return [
    [-w, d],
    [-half, d],
    [-half, front],
    [half, front],
    [half, d],
  ].map(([x, z]) => plot.world(x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)))
})
const visit = { x: -5884, z: 4166, yaw: 1.19, pitch: 0.62, visit: true }
khanjyan.profile = {
  use: 'apartments',
  en: 'Khanjyan Street',
  hy: 'Խանջյան փողոց',
  number: '9/3',
  floors: khanjyan.storeys,
  sign: 1,
  front: 3,
  pin: 0,
  measured: 0,
  estimate: 0,
  material: '',
  roof: 'flat',
  // On the west wall of the block below. The drawn door stands in front of it.
  door: { ...plot.world(-8, 0), nx: -Math.cos(plot.angle), nz: -Math.sin(plot.angle) },
  // Stand back in the yard, where the whole tower fits into the picture.
  curbVisit: visit,
}
// What the list of buildings knows. The view from the Cascade draws a plain box
// for each of them, so this one is only the core and stays inside the model.
khanjyan.block = {
  id: khanjyan.id,
  pts: [
    [-8, 8],
    [8, 8],
    [8, -8],
    [-8, -8],
  ].map(([u, v]) => plot.world(u, v)),
  h: 58,
  profile: khanjyan.profile,
  custom: true,
}
export const workViews = {
  khanjyan: visit,
  clubHouse: { x: -7318, z: 3529, yaw: -2.48, pitch: 0.632, visit: true },
  teryanRise: { x: -5149, z: 2262, yaw: -0.095, pitch: 0.39, visit: true },
  gasparyan: { x: -6091, z: 2037, yaw: 0.34, pitch: 0.062, visit: true },
}
