import { hill } from './sites.js'
import { angle, cityPoint } from './republicPlan.js'
import { pianoFloor, pianoSite } from './babajanyanPlan.js'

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
  // The level court below the wall of the Matenadaran.
  [501.75, -781.6, 0.768, -17.6, 17.6, 13.5, 29.4],
].map(([x, z, a, ...sides]) => [x, z, Math.cos(a), Math.sin(a), ...sides])
export function sightReserve(x, z) {
  for (const [u, v, c, s, x0, x1, z0, z1] of courts) {
    const a = (x - u) * c + (z - v) * s, b = (z - v) * c - (x - u) * s
    if (a > x0 && a < x1 && b > z0 && b < z1) return true
  }
  return inGarden(x - 6000, z + 3000)
}
// The garden at the foot of the Cascade with its walks, down to Isahakyan Street.
export function inGarden(x, z) {
  if (z < 2415 || z > 2600 || x < -5995 || x > -5930) return false
  const p = hill.local(x, z)
  return Math.abs(p.x) < 13.4 && p.z > -0.5 && p.z < 82
}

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
