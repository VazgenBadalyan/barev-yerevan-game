// A pedestrian tunnel can join the two sides of one building, continue
// under a neighbour or follow the edge of an arcade. The footprint above
// the lintel does not change. All cut coordinates are in map metres.
import plan from './walkways.json' with { type: 'json' }
import { court as museumCourt } from './matenadaranPlan.js'
import { elevation } from './elevation.js'
const ids = new Set(Object.keys(plan.rings).map((s) => parseInt(s, 10)))
const points = (arr, east, south) => {
  const list = []
  for (let k = 0; k < arr.length; k += 2) list.push({ x: east + arr[k], z: south + arr[k + 1] })
  return list
}

export function pedestrianRoutes(east, south) {
  return new Map(
    Object.entries(plan.ways).map(([key, [kind, width, measured, line]]) => [
      +key,
      { way: +key, kind, width, measured, pts: points(line, east, south), blocks: [] },
    ]),
  )
}

// The 2024 photograph shows daylight and the courtyard drive behind the
// opening in No. 51. It has no OSM path ID, so keep it out of the mapped
// walk count. Positions run along the edge from its first surveyed corner.
function pushkinPassage(b) {
  const [a, b1, c, d] = b.pts
  const length = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
  const at = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u })
  const w = length(b1, c),
    back = length(a, d)
  const l = 4.99 / w,
    r = 8.58 / w
  const left = at(b1, c, l),
    right = at(b1, c, r),
    rearLeft = at(a, d, l),
    rearRight = at(a, d, r)
  const grade = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
  b.footway = {
    key: '82683487,-5672,-505',
    ways: [],
    openings: new Map([
      [1, [[l * w, r * w]]],
      [3, [[(1 - r) * back, (1 - l) * back]]],
    ]),
    sides: [
      [left, rearLeft],
      [rearRight, right],
    ],
    below: [
      [a, b1, left, rearLeft],
      [right, c, d, rearRight],
    ],
    soffits: [[left, right, rearRight, rearLeft]],
    top: grade + b.h,
    ceiling: grade + 3.426,
  }
  return b.footway
}
// The drive off Aram ends on the map just short of the blue sign. The
// July 2024 panorama shows daylight through the four-storey rear wing.
// Project the same two jambs onto the slightly skewed rear wall.
function clinicPassage(b, c) {
  const [a, d, ...rest] = b.pts
  const [farRight, farLeft] = rest.slice(-2)
  const len = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
  const w = len(a, d)
  const along = (p) => ((p.x - a.x) * (d.x - a.x) + (p.z - a.z) * (d.z - a.z)) / w
  const section = (p, q, offset) => {
    const u = (offset - along(p)) / (along(q) - along(p))
    return { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u }
  }
  const start = 12.32,
    end = 17.02
  const left = section(a, d, start),
    right = section(a, d, end)
  const rearLeft = section(farLeft, farRight, start),
    rearRight = section(farLeft, farRight, end)
  const grade = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
  b.footway = {
    key: [b.id, c[0], c[1]].join(','),
    ways: [],
    openings: new Map([
      [0, [[start, end]]],
      [6, [[len(farRight, rearRight), len(farRight, rearLeft)]]],
    ]),
    sides: [
      [left, rearLeft],
      [rearRight, right],
    ],
    below: [
      [a, left, rearLeft, farLeft],
      [right, d, ...rest.slice(0, -1), rearRight],
    ],
    soffits: [[left, right, rearRight, rearLeft]],
    top: grade + b.h,
    ceiling: grade + 3.64,
  }
  return b.footway
}
export function floorPlan(building, c, paths, east, south) {
  if (
    building.id === 82550763 &&
    building.pts.length === 8 &&
    c[0] === -3629 &&
    c[1] === 2906 &&
    !ids.has(building.id)
  )
    return clinicPassage(building, c)

  if (
    building.id === 82683487 &&
    building.pts.length === 4 &&
    c[0] === -5672 &&
    c[1] === -505 &&
    !ids.has(building.id)
  )
    return pushkinPassage(building)

  if (!ids.has(building.id)) return
  const key = [building.id, c[0], c[1]].join(',')
  const raw = plan.rings[key]
  if (!raw) return
  const [ways, rawCuts, inside, solid, holes] = raw,
    openings = new Map()
  for (const [k, a, b] of rawCuts) {
    if (!openings.has(k)) openings.set(k, [])
    openings.get(k).push([a, b])
  }
  const toPoints = (list) => list.map((p) => points(p, east, south))
  const soffits = toPoints(holes)
  const ground = (p) => elevation(p.x, p.z)
  const grade = Math.max(...soffits.flat().map(ground)),
    top = Math.max(...building.pts.map(ground)) + building.h
  const ceiling = Math.min(top - 0.418, grade + (building.h < 4.8 ? 2.88 : 3.298))
  for (const id of ways) paths.get(id).blocks.push(building)
  building.footway = {
    key,
    ways,
    openings,
    sides: toPoints(inside),
    below: toPoints(solid),
    soffits,
    top,
    ceiling,
  }
  return building.footway
}

// A way can end exactly at the wall. Walk a little beyond it if there
// is pavement, but never extend the approach into a traffic lane.
function margin(a, b, net, range) {
  const d = Math.hypot(b.x - a.x, b.z - a.z)
  let valid = a
  for (let j = 0.125; j < range && d > 0.01; j += 0.125) {
    const x = a.x + ((a.x - b.x) * j) / d,
      z = a.z + ((a.z - b.z) * j) / d,
      y = elevation(x, z)
    if (net.solid(x, z, y) || net.contact(x, z, 0.412, y) || !net.contains(x, z)) break
    const nearest = net.nearest(x, z, false, y)
    if (nearest.d < nearest.edge.street.w * 0.5 + 0.82 || Math.abs(y - elevation(valid.x, valid.z)) > 0.18)
      break
    valid = { x, z }
  }
  return valid
}
export function footwayVisit(block, way, net, reverse = false) {
  if (!block?.footway?.ways.includes(way)) return
  const path = net.footways.get(way).pts.slice()
  if (reverse) path.reverse()
  if (way === 1355408245) {
    const end = museumCourt.world(-11.2, 4.56)
    if (reverse) path.unshift(end)
    else path.push(end)
  }
  const first = way === 1355408245 && reverse ? path[0] : margin(path[0], path[1], net, 5.83)
  const last = way === 1355408245 && !reverse ? path.at(-1) : margin(path.at(-1), path.at(-2), net, 4.41)
  path[0] = first
  path[path.length - 1] = last
  const prev = path.at(-2)
  return { ...last, yaw: Math.atan2(last.x - prev.x, prev.z - last.z), pitch: -0.057, visit: true, path, way }
}
