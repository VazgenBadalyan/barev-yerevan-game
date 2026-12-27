import { allWalls } from '#city-obstacles'

// Things only a car can hit: benches, parapets, flower beds, columns, steps. Buildings and
// fences are in streets.js, and stop people and cars alike. What is drawn there and what is
// solid there can differ. tools/car-walls.js looks for every place in the city where a car
// could drive into something you see, and writes these. People walk as before.
// Lengths are in centimetres and angles in tenths of a degree. Each kind is a list of
// columns, and x, z and bottom hold only the step from the one before, to keep the file small.
// boxes: x, z, half width, half depth, angle, bottom, height. posts: x, z, bottom, height.
const size = 8
const cell = (x, z) => Math.floor(x / size) * 65536 + Math.floor(z / size)

export function carWalls({ boxes, posts }) {
  const cells = new Map()
  function add(x, z, w, d, angle, low, top) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const item = { x, z, w, d, c, s, low, top }
    // A car's circle is 0.93 m. Everything it can touch is in the cell under its middle.
    const a = Math.abs(c) * w + Math.abs(s) * d + 1, b = Math.abs(s) * w + Math.abs(c) * d + 1
    for (let i = Math.floor((x - a) / size); i <= Math.floor((x + a) / size); i++)
      for (let j = Math.floor((z - b) / size); j <= Math.floor((z + b) / size); j++) {
        const key = cell(i * size, j * size)
        if (cells.has(key)) cells.get(key).push(item)
        else cells.set(key, [item])
      }
  }
  const along = (steps) => {
    let v = 0
    return steps.map((step) => (v += step) / 100)
  }
  {
    const [dx, dz, w, d, angle, dy, h] = boxes, x = along(dx), z = along(dz), y = along(dy)
    for (let i = 0; i < w.length; i++) add(x[i], z[i], w[i] / 100, d[i] / 100, (angle[i] * Math.PI) / 1800, y[i], y[i] + h[i] / 100)
  }
  {
    const [dx, dz, dy, h] = posts, x = along(dx), z = along(dz), y = along(dy)
    for (let i = 0; i < h.length; i++) add(x[i], z[i], 0, 0, 0, y[i], y[i] + h[i] / 100)
  }

  // The way from a box to a point. It is zero long everywhere inside the box.
  function out(o, x, z) {
    const X = x - o.x, Z = z - o.z, u = X * o.c + Z * o.s, v = Z * o.c - X * o.s
    const du = u - Math.min(o.w, Math.max(-o.w, u)), dv = v - Math.min(o.d, Math.max(-o.d, v))
    return { x: du * o.c - dv * o.s, z: du * o.s + dv * o.c }
  }
  // The wheels take a low kerb, and the roof passes under what hangs higher than the car.
  const inTheWay = (o, y) => y <= o.top - 0.2 && y >= o.low - 1.15
  // Up to a quarter of a metre a car is still beside it, further it stands in it.
  const deep = (o, x, z, r) => {
    const way = out(o, x, z)
    return Math.hypot(way.x, way.z) < r - 0.25
  }
  // The way out of the nearest of them for a circle that touches it, like streets.contact().
  // A car that rolled onto something low from higher ground stands in it already at
  // (fromX, fromZ). That one thing lets it go on, the others still stop it.
  function contact(x, z, r, y, fromX, fromZ) {
    let best = r, found = null
    for (const o of cells.get(cell(x, z)) || []) {
      if (!inTheWay(o, y)) continue
      const way = out(o, x, z), far = Math.hypot(way.x, way.z)
      if (far >= best || (fromX !== undefined && deep(o, fromX, fromZ, r))) continue
      best = far
      found = way
    }
    return found
  }
  contact.standsIn = (x, z, r, y) => (cells.get(cell(x, z)) || []).some((o) => inTheWay(o, y) && deep(o, x, z, r))
  return contact
}
export let carWall = allWalls && carWalls(allWalls)
export function useCarWalls(next) {
  carWall = next
}
