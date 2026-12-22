import { access, coffee, displays, inReach, portals, stalls } from './tashirPlan.js'
import { avenueCoords } from './northPlan.js'

// Stop on the accessible side of each case, counter or landing. The two
// 3.05 m lines stay clear of cases, seats, counters and escalator wells.
const aisle = 3.05
export const galleryStops = [
  ...portals.map((g) => ({
    name: g.street,
    label: (g.lift ? 'Lift ' : 'Exit ') + g.id,
    group: 'Exits',
    id: g.id,
    u: g.lift ? 0 : 1.02,
    v: g.lift ? g.top + 1.4 : g.bottom - 1.28,
  })),
  ...stalls
    .map((d) => ({
      name: d.craft === 'art' ? 'Prints' : d.craft === 'rugs' ? 'Carpets' : 'Pottery',
      group: 'Shops',
      u: Math.sign(d.u) * aisle,
      v: d.v,
      stall: d,
    }))
    .reverse(),
  ...coffee
    .map((d, i) => ({
      name: 'Café ' + ['Pushkin', 'Europe Sq.', 'Teryan'][i],
      group: 'Gata & coffee',
      u: Math.sign(d.u) * aisle,
      v: d.v,
    }))
    .reverse(),
  ...displays.map((d) => ({ name: d.name, group: 'Exhibits', u: 0, v: d.v, exhibit: d })).reverse(),
]
export function galleryPath(p, stop) {
  const [x, z] = avenueCoords(p)
  const side = Math.sign(x) || Math.sign(stop.u) || 1
  const u = stop.exhibit ? side * 1.81 : stop.u
  const v = stop.v
  const lane = side * aisle
  const here = access(p) || inReach(p)
  const reached =
    !!here &&
    (stop.id
      ? here.g?.id === stop.id
      : stop.exhibit
        ? here.exhibit === stop.exhibit
        : stop.stall
          ? here.stall && here.craft === stop.stall.craft
          : !!here.coffee && Math.abs(v - z) < 3.5)
  // All landings are a little beyond the wells. Change sides here, never
  // through a case or an escalator. Avoid reversing when already crossing.
  const points = [[x, z]]
  if (!reached) {
    if (Math.abs(z - v) > 0.32) points.push([lane, z], [lane, v])
    points.push([u, v])
  }
  let metres = 0
  for (let k = 1; k < points.length; k++)
    metres += Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1])
  return { points, reached, metres: Math.ceil(metres) }
}
