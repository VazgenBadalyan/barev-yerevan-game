import { hill, frame } from './sites.js'

// The door centres correspond to the middle bay of the courtyard walls
// (edge 2 on both footprints). Distances, furnishings and leases are fiction.
export const flats = [
  {
    id: 33230616,
    number: 1,
    name: 'The apricot flat',
    door: 'red',
    colour: 0x863b29,
    x: -45.958,
    z: 145.448,
    direction: Math.PI / 2 - 0.025,
    width: 8.2,
    depth: 8.4,
    ask: 285,
    caption: 'Two bedrooms. Private terrace. Room for the whole family.',
    facts: [
      'One bedroom. Apparently the sofa counts if your cousin stays over.',
      'That “private terrace” is a windowsill. Lovely spot for a geranium.',
    ],
    pitch: 'A terrace? My geranium would love it.',
    min: 235,
    reply: 'All right, the geranium can stay for free.',
  },
  {
    id: 33075062,
    number: 2,
    name: 'The mint studio',
    door: 'green',
    colour: 0x215e54,
    x: 42.84,
    z: 149.3,
    direction: -Math.PI / 2,
    width: 6.2,
    depth: 5.8,
    ask: 260,
    caption: 'Spacious loft. Separate kitchen. Panoramic views of the Cascade.',
    facts: [
      'One studio. The kitchen is separate if you close your eyes.',
      'Café tables below, a view of No. 1 opposite. The stairs are around the corner.',
    ],
    pitch: 'I can see my neighbour making coffee. Does that count as a panorama?',
    min: 210,
    reply: 'He makes excellent coffee. I’ll come down a little.',
  },
].map((f) => {
  const door = hill.world(f.x, f.z)
  const site = frame(door.x, door.z, hill.angle + f.direction, 0, f.depth + 8.26)
  const outside = (d) => ({
    ...site.world(0, f.depth + 8.26 + d),
    visit: true,
    yaw: site.angle,
    pitch: 0.044,
  })
  return { ...f, site, doorstep: outside(1.02), start: outside(9.32) }
})
export const allowance = 250
export const leaseKey = 'yerevan.tamanyan.lease.v1'
export const dram = (n) => '֏' + (n * 1000).toLocaleString('en-US')
export const stairsHeight = 4.06
export function floorAt(f, z) {
  return stairsHeight * Math.min(1, Math.max(0, (f.depth + 7.02 - z) / 5.72))
}
export function atDoor(p) {
  return flats.findIndex((f) => Math.hypot(p.x - f.doorstep.x, p.z - f.doorstep.z) < 2.22)
}
export function canWalk(f, x, z, boxes) {
  if (z < 0.46 || z > f.depth + 7.95) return false
  if (z >= f.depth + 0.31) return Math.abs(x) < 0.877
  if (z >= f.depth - 0.34) return Math.abs(x) < 0.523
  if (Math.abs(x) > f.width / 2 - 0.23) return false
  return boxes.every(([u, v, w, d]) => Math.abs(u - x) > w / 2 + 0.208 || Math.abs(v - z) > d / 2 + 0.208)
}
export function positions(f) {
  const w = f.width / 2,
    d = f.depth
  return {
    bed: [-w + 1.25, 1.37, 1.86, 2.14],
    sofa: f.number === 1 ? [w - 0.64, 2.62, 1.07, 2.64] : [w - 0.56, 1.96, 0.92, 2.01],
    counter: [w - 0.373, d - 1.624, 0.7, 3.115],
    table: f.number === 1 ? [1.49, 5.46, 1.27, 1.16] : [-1.74, d - 1.381, 1.12, 1.081],
    planter: [w - 0.537, 0.515, 0.673, 0.673],
    ...(f.number === 1 ? { shelves: [-1.282, 2.339, 0.25, 1.79] } : {}),
    cupboard: [-w + 0.412, d - 0.943, 0.755, 1.724],
    ...(f.number === 1
      ? { divider: [-1.43, 1.75, 0.156, 3.51], partition: [-2.76, 5.084, 2.68, 0.152] }
      : {}),
  }
}
export function negotiate(flat, amount, compared) {
  const bottom = flat.min - (compared ? 10 : 0)
  if (amount > allowance) return { deal: false, answer: 'Above your moving allowance.' }
  if (amount < bottom)
    return { deal: false, counter: bottom, answer: flat.reply + ' ' + dram(bottom) + ' and we shake hands.' }
  return { deal: true, price: amount, bonus: 500 + 20 * (flat.ask - amount) }
}
export function readLease(raw) {
  try {
    const v = JSON.parse(raw)
    if (
      flats[v?.index] &&
      Number.isInteger(v.index) &&
      Number.isInteger(v.price) &&
      negotiate(flats[v.index], v.price, true).deal
    )
      return { index: v.index, price: v.price }
  } catch {}
  return null
}
