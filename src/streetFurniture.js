// Public fixtures use the same streamed instanced batch as lamp posts.
// Anchor the sign or shelter beside the street, even if the map point is
// on the centre line. Junctions with a controller use signalHeads instead.
import { streets } from './streets.js'
const iron = 0x303735,
  wood = 0x94603c

export function furniture(list, item) {
  if (item.controlled) return
  let { kind, x, z, angle, value } = item
  // streetSprings renders the drinking-water survey, including walk-up
  // locations. Never put a second, non-interactive bowl in the scenery.
  if (kind === 'drinking_water') return
  const c = Math.cos(angle),
    s = Math.sin(angle)
  if (kind === 'traffic_signals' || kind === 'bus_stop') {
    const road = streets.nearest(x, z)
    const setback = road.edge.street.w * 0.5 + 1.11
    if (road.d < setback) {
      x = road.x + s * setback
      z = road.z - c * setback
    }
  }
  if (streets.solid(x, z) || streets.contact(x, z, 0.38)) return
  for (const e of streets.near(x, z)) {
    const d = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    if (Math.hypot(x - e.a.x - d * e.nx, z - e.a.z - d * e.nz) < e.street.w * 0.5 + 0.25) return
  }
  function add(u, y, v, w, h, d, color) {
    list.push([x + c * u - s * v, y, z + s * u + c * v, w, h, d, -angle, color])
  }
  if (kind === 'bench') {
    for (const side of [-1, 1]) {
      add(side * 0.71, 0.25, 0, 0.09, 0.5, 0.46, iron)
      add(side * 0.71, 0.66, -0.23, 0.055, 0.53, 0.066, iron)
    }
    for (let j = 0; j < 4; j++) add(0, 0.48, 0.196 - j * 0.125, 1.84, 0.067, 0.11, wood)
    for (let j = 0; j < 3; j++) add(0, 0.62 + 0.114 * j, -0.2, 1.84, 0.089, 0.072, wood)
  } else if (kind === 'waste_basket') {
    add(0, 0.42, 0, 0.45, 0.78, 0.45, iron)
    add(0, 0.808, 0, 0.482, 0.062, 0.482, 0x6c6d60)
    add(0, 0.845, 0, 0.37, 0.017, 0.37, 0x17191a)
  } else if (kind === 'bus_stop') {
    add(0, 1.53, 0, 0.082, 3.06, 0.082, iron)
    add(0, 2.68, 0, 0.62, 0.83, 0.092, 0x235299)
    add(0, 2.71, 0.057, 0.49, 0.59, 0.02, 0xf6f2dc)
    add(0, 2.72, 0.077, 0.33, 0.27, 0.02, iron)
    add(0, 2.76, 0.095, 0.28, 0.13, 0.02, 0xa9c7da)
    if (value) {
      for (const u of [-1, 1]) {
        add(u * 1.83, 1.24, -0.52, 0.099, 2.49, 0.13, iron)
        add(u, 0.28, -0.11, 0.1, 0.53, 0.49, iron)
      }
      add(0, 2.47, 0, 4.07, 0.15, 1.63, 0x535c60)
      add(0, 1.52, -0.54, 3.66, 0.21, 0.054, 0x687f85)
      add(0, 0.53, -0.11, 2.85, 0.082, 0.46, wood)
    }
  } else if (kind === 'traffic_signals') {
    add(0, 1.89, 0, 0.109, 3.81, 0.109, iron)
    add(0, 3.34, 0, 0.34, 1.08, 0.26, 0x151616)
    for (let i = 0; i < 3; i++) {
      add(0, 3.01 + i * 0.33, 0.152, 0.22, 0.23, 0.095, [0x56a677, 0x604627, 0x692420][i])
      add(0, 3.15 + i * 0.33, 0.19, 0.27, 0.033, 0.29, iron)
    }
  }
}
