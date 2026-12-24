// All site dimensions below are metres in a frame facing the museum.
// Positive X follows the long axis of the oval towards Tigran Mets Avenue.
export const angle = 0.784
export const centre = { x: -6207, z: 3815 }
const c = Math.cos(angle),
  s = Math.sin(angle)
export function cityPoint(x, z) {
  return { x: centre.x + c * x - s * z, z: centre.z + s * x + c * z }
}
export function plazaPoint(p) {
  const x = p.x - centre.x,
    z = p.z - centre.z
  return [c * x + s * z, c * z - s * x]
}
export const facades = new Map([
  [1015255216, 30.2],
  [1013678616, 17.2],
  [1307148999, 3.2],
  [2983284, 15.7],
  [31624091, 21.8],
  [31664493, 22.3],
  [482593803, 16.4],
  [31854855, 22.8],
  [531981199, 22.8],
])
export const basin = cityPoint(8, -105)
export const overlook = cityPoint(6, -69)
// The parking on the square: which bays are taken in the row facing the
// fountains and in the one across the oval. A white Niva has a bay of its own.
export const parkedBays = [
  [-12, -10, -9, -8, -4, -3, 5, 6, 9, 10, 11],
  [-9, -8, -7, -4, 1, 2, 5, 7, 8],
]
export const bay = (slot, row) => cityPoint((slot + 0.5) * 2.74, row ? 37 : -37)
export const nivaBay = 4
export const fountainNiva = { ...bay(nivaBay, 0), yaw: Math.PI - angle }

// Street returns and the first Abovyan block, from the square to Aram.
export const abovyanHeights = new Map([
  [1523400940, 15.3],
  [532580281, 11.4],
  [226353686, 8.8],
  [1556397988, 14.1],
  [1299235228, 4.1],
  [1299235229, 4.1],
])

// Drop-offs on Abovyan itself keep cars out of the cafés and concert hall.
export const destinations = [
  ['Arno Babajanyan Concert Hall', 'Առնո Բաբաջանյան համերգասրահ', -182],
  ['Jazzve', 'Ջազզվե', -205],
  ['Diamond Pizza', 'Դայմոնդ', -152],
  ['Grand Ost', 'Գրանդ Օստ', -106],
  ['Sil Plaza', 'Սիլ Պլազա', -200],
].map(([name, hy, z]) => ({ name, hy, ...cityPoint(-59.55 + (z + 142) * (z < -142 ? 0.036 : 0.049), z) }))
