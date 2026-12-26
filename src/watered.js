// Lawns that gardeners water. The satellite sees dry steppe there, or a street, but on
// the photos the grass is short and green. The ground, the tufts around the player and
// the plan of the wild plants ask here. No browser code.
import { keys } from './groundCover.js'

// [x, z, radius, only inside the parks of the map]
export const watered = [
  // The garden between Mashtots and Buzand Street, and the strip behind it.
  [-6508, 3297, 32, true], [-6546, 3270, 30, true], [-6590, 3228, 34, true],
  // The slope between Mother Armenia and the road below her.
  [-5236, 1938, 46, false], [-5276, 1962, 34, false], [-5196, 1948, 26, false],
  // The lawns round David of Sassoun, before the railway station.
  [-6454, 6302, 62, true],
  // The field in front of the round hall of the memorial museum.
  [-8222, 3000, 42, false], [-8262, 3004, 34, false], [-8186, 2990, 30, false],
]
// The edge of a lawn is no circle.
const edge = (r, a) => r * (0.9 + 0.07 * Math.sin(3 * a + r) + 0.05 * Math.sin(5 * a + 2 * r))
export const isWatered = (x, z, inPark = true) =>
  watered.some(([u, v, r, park]) => {
    const dx = x - u,
      dz = z - v
    return Math.abs(dx) < r * 1.05 && Math.abs(dz) < r * 1.05 && (inPark || !park) && Math.hypot(dx, dz) < edge(r, Math.atan2(dz, dx))
  })
// Paints them into the picture of the ground. In a park the caller has set its outline
// as the border, and asks for the places of parks only.
export function paintWatered(c, x, z, reach, park) {
  c.fillStyle = keys.lawn
  for (const [u, v, r, inside] of watered) {
    if (inside !== park || Math.abs(u - x) > reach + r * 1.1 || Math.abs(v - z) > reach + r * 1.1) continue
    c.beginPath()
    for (let k = 0; k < 48; k++) {
      const a = (k * Math.PI) / 24
      c.lineTo(u + Math.cos(a) * edge(r, a), v + Math.sin(a) * edge(r, a))
    }
    c.closePath()
    c.fill()
  }
}
