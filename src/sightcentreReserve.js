import { hill } from './sites.js'
import { angle, cityPoint } from './republicPlan.js'
import { pianoFloor, pianoSite } from './babajanyanPlan.js'
import { avenueAngle, avenuePoint } from './northPlan.js'
import { onLetterWalk } from './alphabetWallPlan.js'
import { onGerdaGround } from './gerdaMemorialPlan.js'
import { onMuseumGround } from './matenadaranPlan.js'

// The pavements before the long wings on both sides of the museum.
export const wingWalks = [
  [[-81, -136], [-77, -66], [-64.5, -66], [-64, -136]],
  [[70.5, -79], [82, -79], [89, -134], [73, -134]],
].map((pts) => pts.map(([x, z]) => cityPoint(x, z)))
const plaza = (x, z) => { const p = cityPoint(x, z); return [p.x + 6000, p.z - 3000, angle] }
// Stone courts that the sights of the centre furnish by themselves: no grass,
// no posts and no planted trees there. Metres from the origin of the Kentron map.
const courts = [
  [...plaza(-72, -105), -9, 6, -29, 28],
  [...plaza(80, -106), -7, 7, -27, 27],
  // Alexander Tamanyan: the block south of the Cascade garden.
  [29.7, -407.64, 0.066, -16, 16, -6.4, 20],
  // Aram Khachaturian behind the Opera.
  [11.94, -182.89, -3.075, -16, 16, -4, 18.4],
].map(([x, z, a, ...sides]) => [x, z, Math.cos(a), Math.sin(a), ...sides])
export function sightReserve(x, z) {
  for (const [u, v, c, s, x0, x1, z0, z1] of courts) {
    const a = (x - u) * c + (z - v) * s, b = (z - v) * c - (x - u) * s
    if (a > x0 && a < x1 && b > z0 && b < z1) return true
  }
  return inGarden(x - 6000, z + 3000) || onLetterWalk(x - 6000, z + 3000) || onGerdaGround(x - 6000, z + 3000) || onMuseumGround(x - 6000, z + 3000)
}
// The garden at the foot of the Cascade with its walks, down to Isahakyan Street.
export function inGarden(x, z) {
  if (z < 2415 || z > 2600 || x < -5995 || x > -5930) return false
  const p = hill.local(x, z)
  return Math.abs(p.x) < 13.4 && p.z > -0.5 && p.z < 82
}

// The alley between the two halves of Tamanyan Street, from the foot of the Cascade to
// the monument of the architect. Slabs, and a strip of lawn under each row of trees with
// a gap for the people who come from the parked cars. Metres in the frame of the hill.
export const alley = { half: 29, from: -5, to: 196, lawn: [14.4, 18.5], beds: [[12, 46.6], [49.4, 84], [108.5, 133.4], [136.2, 164]] }
export function onAlley(x, z) {
  if (z < 2400 || z > 2625 || x < -6010 || x > -5920) return ''
  const p = hill.local(x, z)
  if (Math.abs(p.x) > alley.half || p.z < alley.from || p.z > alley.to) return ''
  const s = Math.abs(p.x)
  return s > alley.lawn[0] && s < alley.lawn[1] && alley.beds.some(([a, b]) => p.z > a && p.z < b) ? 'lawn' : 'stone'
}
// The parts of a mapped walk that lie outside the alley. On the slabs it has no colour of its own.
export function offAlley(pts) {
  if (!pts.some((p) => onAlley(p.x, p.z))) return [pts]
  const runs = []
  let run = null
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)))
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const p = { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }
      if (onAlley(p.x, p.z)) run = null
      else if (run) run.push(p)
      else runs.push((run = [p]))
    }
  }
  return runs.filter((q) => q.length > 1)
}

// Approaches and garden walks that kentron.js paints as paving: [x, z, angle, width, depth]
// from the origin of the map. They begin a metre before their point. No grass grows there.
export const approaches = [
  [-486, -598, -2.984, 16, 120],
  [-592.6, 374.55, -0.83, 5.43, 20.1],
  [-205.5, -38.85, -0.82, 11.39, 16.5],
  [-804.5, 625.35, -0.76, 7.5, 9.3],
  [-541.85, -789.9, 0.169, 32.3, 36.2],
  [-263.55, -694.75, 0.649, 22, 28],
  [-174.25, -601.2, 0.975, 19, 23],
  [-361, -676.3, -2.711, 9, 19],
  [-164.08, -484.5, -2.17, 7.8, 15],
  [-764.9, -749, -3.003, 28, 28],
  [-896.2, -893.8, 0.087, 29, 24],
  [356, 65, 1.57, 30, 54],
  // The landing at the foot of the steps to the Matenadaran.
  [461.54, -735.36, 0.768, 11, 7],
  [-803, 785.4, Math.PI, 10, 66],
]
// The forecourt of the gate of Victory Park and the parade ground of the museum. These
// begin a third of their depth before the point.
export const parades = [
  [187, -1210, 2.2, 59, 53],
  [824, -1128, 0.792, 66, 98],
]
const strips = [...approaches.map((q) => [...q, 1]), ...parades.map((q) => [...q, 0.32 * q[4]])].map(([x, z, a, w, d, before]) => [x - 6000, z + 3000, Math.cos(a), Math.sin(a), w / 2, -before, d - before])
export const onApproach = (x, z) =>
  strips.some(([u, v, c, s, half, z0, z1]) => {
    const dx = x - u, dz = z - v, a = dx * c + dz * s, b = dz * c - dx * s
    return Math.abs(a) < half && b > z0 && b < z1
  })

// Lanterns along the rim of Freedom Square and beside the walk to Tumanyan Street. The
// map has none there, and at night the field before the Opera was a dark hole.
export const forumLamps = [[-12.6, 1.2], [18.2, -1.4], [-31, -8.6], [35.4, -8.8], [-47.6, -24.4], [50.2, -23.6], [-56.2, -45.6], [57.8, -46], [-9.6, 28], [15.2, 28], [-9.6, 54], [15.2, 54]]
  .map(([u, v]) => ({ kind: 'crown', street: '', along: 0, angle: -avenueAngle, y: 0, ...avenuePoint(u, v) }))

// The bank of Swan Lake outside its walk: a lawn that is watered and cut, wherever
// the satellite saw only paving. kentron.js paints it, treePlan.js lets it grow.
export const lakeLawn = 12.6
// The stones around the piano lie in that lawn.
const bay = []
pianoFloor({
  moveTo: (...p) => bay.push(p),
  lineTo: (...p) => bay.push(p),
  bezierCurveTo(...q) {
    const p = bay.at(-1)
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t, at = (k) => u ** 3 * p[k] + 3 * u * u * t * q[k] + 3 * u * t * t * q[k + 2] + t ** 3 * q[k + 4]
      bay.push([at(0), at(1)])
    }
  },
  closePath() {},
})
function byPiano(X, Z) {
  const { x, z } = pianoSite.local(X, Z)
  if (x < -20.5 || x > 6.5 || z < -21 || z > 13) return false
  let odd = false
  for (let i = 0, j = bay.length - 1; i < bay.length; j = i++) {
    const [a, b] = bay[i], [c, d] = bay[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd
  }
  return odd
}
function fromEdge(x, z, shore) {
  if (!shore?.length || Math.abs(x - shore[0].x) > 110 || Math.abs(z - shore[0].z) > 110) return Infinity
  let least = Infinity
  for (let i = 0; i < shore.length; i++) {
    const a = shore[i], b = shore[(i + 1) % shore.length], u = b.x - a.x, v = b.z - a.z
    const t = Math.max(0, Math.min(1, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v || 1)))
    least = Math.min(least, Math.hypot(x - a.x - t * u, z - a.z - t * v))
  }
  return least
}
// Nothing grows on the stone walk round the water and on the stones of the piano.
const lakeWalk = 4.3
export const onLakeStone = (x, z, shore) => fromEdge(x, z, shore) < lakeWalk || byPiano(x, z)
export function onBank(x, z, shore) {
  const d = fromEdge(x, z, shore)
  return d >= lakeWalk && d < lakeLawn && !byPiano(x, z)
}
