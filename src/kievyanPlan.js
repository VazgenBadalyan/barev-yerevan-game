import { frame } from './sites.js'
// Axis between the two OSM carriageways. The raised segment ends at the
// Barbyus junction. Both approaches continue up on solid ground.
export const kievyan = frame(-8774.1, 2269.05, -0.65585)
export const deckY = 20.6,
  halfLength = 136.25,
  halfWidth = 13
export function onKievyan(x, z, pad = 0) {
  if (Math.abs(x + 8774) > 128 + 2 * pad || Math.abs(z - 2269) > 105 + 2 * pad) return false
  const p = kievyan.local(x, z)
  return Math.abs(p.x) < halfLength + pad && Math.abs(p.z) < halfWidth + pad
}
export const belowDeck = (y) => y < deckY - 3.5
export function riverRoad(street) {
  return (
    (!street.en || street.en === 'Nikita Simonyan Street' || street.en === 'Hrazdan Riverbank Road') &&
    street.pts.some((p) => Math.abs(p.x + 8774) < 94 && Math.abs(p.z - 2269) < 88)
  )
}
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export const nearBridge = (x, z) => Math.abs(x + 8774) < 398 && Math.abs(z - 2269) < 425
export function valley(x, z, base) {
  const p = kievyan.local(x, z),
    d = Math.abs(p.x),
    w = Math.abs(p.z)
  const bank = smooth((134 - d) / 107)
  const blend = smooth((208 - d) / 67) * smooth((85 + 265 * bank - w) / (65 + 200 * bank))
  return base + (deckY - 58.3 * bank - base) * blend
}
export const piers = [-119, -100, -81, -70, 70, 81, 100, 119]
export const bridgeWalls = piers.map((x) => ({ x, z: 0, w: 1.11, d: 11.04, top: deckY - 1.58, y: -28 }))
for (let s of [-1, 1])
  bridgeWalls.push({ x: 0, z: s * 12.82, w: halfLength, d: 0.18, top: deckY + 1.25, y: deckY, deck: true })
