import { yardStops } from './yardGuide.js'
import { passageStops } from './passageGuide.js'
import { elevation } from './elevation.js'
import { east, south } from './streets.js'
import { assemblyEdges } from './hillsidePlan.js'
import { centralWalks } from './centralWalks.js'
import { plateLabels } from './cityRecords.js'
export function linesAcrossKond(streets) {
  const used = [], lines = []
  for (const e of streets.edges) {
    const simeon = e.street.en === 'Simeon Yerevantsi Street'
    if (e.length < 4.75 || (!simeon && (!/^(Kond|Rustaveli)/.test(e.street.en) || e.street.w > 6))) continue
    const x = (e.a.x + e.b.x) / 2,
      z = (e.a.z + e.b.z) / 2
    if (used.some((p) => Math.hypot(p.x - x, p.z - z) < 13.5)) continue
    const nx = -e.nz,
      nz = e.nx
    const origin = { x, z, y: elevation(x, z) + 1.63 }
    const [l, r] = [-1, 1].map((k) => streets.rayDistance(origin, { x: nx * k, z: nz * k, y: 0 }, 9.5))
    if (Math.max(l, r) > 8.92 || l + r < 3.35) continue
    used.push({ x, z })
    lines.push([x, z, nx, nz, l, r, simeon])
  }
  return lines
}

export function climbRails(streets) {
  const rails = []
  for (const e of streets.edges) {
    if (
      e.street.en !== 'Saralanj Highway' ||
      !e.street.one ||
      e.nx > -0.3 ||
      e.a.x < east + 245 ||
      e.a.x > east + 1440
    )
      continue
    const d = e.street.w / 2 + 2.52,
      angle = Math.atan2(e.nx, e.nz)
    const n = Math.ceil(e.length / 6),
      len = e.length / n
    for (let i = 0; i < n; i++) {
      const x = e.a.x + e.nx * len * (i + 0.5) - e.nz * d
      const z = e.a.z + e.nz * len * (i + 0.5) + e.nx * d
      if (streets.nearest(x, z).d < d - 0.32 || streets.solid(x, z)) continue
      const y = elevation(x, z)
      const tilt = -Math.atan2(
        elevation(x + e.nx * len * 0.5, z + e.nz * len * 0.5) -
          elevation(x - e.nx * len * 0.5, z - e.nz * len * 0.5),
        len,
      )
      rails.push([x, y, z, len, tilt, angle])
    }
  }
  return rails
}

export function signApproaches(streets) {
  const signs = []
  for (let [x, z, angle, text, hy] of [
    [1513, -847, 1.26, '↗  MONUMENT', 'ՄՈՆՈՒՄԵՆՏ'],
    [1124, -1035, -1.56, '↑  AZATUTYAN', 'ԱԶԱՏՈՒԹՅԱՆ'],
    [335, -1028, -1.18, '↑  VICTORY PARK', 'ՀԱՂԹԱՆԱԿԻ ԱՅԳԻ'],
    [705, -1967, 0.637, '↗  KOMITAS', 'ԿՈՄԻՏԱՍ'],
    [878, -2652, 0.08, '↑  ADONTS', 'ԱԴՈՆՑ'],
  ]) {
    const q = streets.nearest(east + x, south + z)
    const d = q.edge.street.w / 2 + 1.88,
      cos = Math.cos(angle),
      sin = Math.sin(angle)
    const u = q.x + d * cos,
      v = q.z + d * sin
    signs.push([u, v, angle, text, hy])
  }
  return signs
}

// The global atlas contains text and template coordinates. Coordinates of
// the assembly walls and pedestrian paths are independent of the live mesh.
export function cityCues(net) {
  return {
    yards: yardStops(net),
    passages: passageStops(net).map(({drop: {edge, ...drop}, ...stop}) => ({...stop, drop})),
    walks: centralWalks(net.blocks),
    assembly: assemblyEdges(net.blocks).map(({site:{origin,angle},id,w})=>[origin.x,origin.z,angle,id,w]),
    labels: plateLabels(net.blocks),
    lines: linesAcrossKond(net),
    rails: climbRails(net),
    approaches: signApproaches(net),
  }
}
