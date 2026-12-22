import { market } from './vernissagePlan.js'
// Local axes of the one-way approach to Buzand. Offset from the mapped
// centreline by the width of the two lanes to reach the market forecourt.
const centre = market.world(-4, -2.046)
const angle = market.angle + Math.atan2(23.256, 67.277)
const cos = Math.cos(angle),
  sin = Math.sin(angle)
export function atMarketGate(p) {
  if (Math.abs(p.x - centre.x) > 26 || Math.abs(p.z - centre.z) > 26) return null
  const x = p.x - centre.x,
    z = p.z - centre.z
  return { along: x * cos + z * sin, across: z * cos - x * sin }
}
export function clearOfGate(p) {
  const q = atMarketGate(p)
  return !q || Math.abs(q.along) > 5.16 || Math.abs(q.across) > 4
}
// Never join a stationary queue across the entrance. Allow a car already
// on the crossing to finish passing before stopping the next one.
export function gateRoom(pos, walker, room) {
  const q = atMarketGate(pos)
  if (!q || q.along < 4.92 || Math.abs(q.across) > 3.86) return room
  const p = walker && atMarketGate(walker)
  if ((p && Math.abs(p.along) < 4.4 && Math.abs(p.across) < 10.2) || room < q.along + 4.97)
    return Math.min(room, q.along - 4.92)
  return room
}
