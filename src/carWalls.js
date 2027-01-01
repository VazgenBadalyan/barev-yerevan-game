import { allWalls } from '#city-obstacles'

// Things a car or the player on foot can hit: parapets, flower beds, columns, steps. Buildings and fences are
// in streets.js, and stop people and cars alike. What is drawn there and what is solid there
// can differ. tools/car-walls.js looks for every place in the city where a car could drive
// into something you see, and writes these. Traffic lights, benches and bins are not in the
// list, they come with their block of the city, see standing.js. So do lamps and trees, see
// posts.js. The player on foot asks here too, see stops() and top() below.
// Lengths are in centimetres and angles in tenths of a degree. Each kind is a list of
// columns, and x, z and bottom hold only the step from the one before, to keep the file small.
// boxes: x, z, half width, half depth, angle, bottom, height. posts: x, z, bottom, height.
const size = 8
// What a person on foot steps onto without a jump, and how tall he is.
const step = 0.32, tall = 1.7
const cell = (x, z) => Math.floor(x / size) * 65536 + Math.floor(z / size)

export function carWalls({ boxes, posts }) {
  const cells = new Map(), blocks = new Map()
  // A car's circle is 0.93 m. Everything it can touch is in the cell under its middle.
  function cellsOf({ x, z, w, d, c, s }, use) {
    const a = Math.abs(c) * w + Math.abs(s) * d + 1, b = Math.abs(s) * w + Math.abs(c) * d + 1
    for (let i = Math.floor((x - a) / size); i <= Math.floor((x + a) / size); i++)
      for (let j = Math.floor((z - b) / size); j <= Math.floor((z + b) / size); j++) use(cell(i * size, j * size))
  }
  const put = (item) => cellsOf(item, (key) => {
    if (cells.has(key)) cells.get(key).push(item)
    else cells.set(key, [item])
  })
  const listed = []
  const add = (x, z, w, d, angle, low, top) => listed.push({ x, z, w, d, c: Math.cos(angle), s: Math.sin(angle), low, top })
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
  const inTheWay = (o, y) => y <= o.top - 0.2 && y >= o.low - 1.15 && !o.of?.down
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
  // Walls that stand for a thing a car can knock over go when it falls, see breaking.js.
  // The thing q takes those along that lie within half a width and half a depth around it.
  contact.claim = (q, w, d) => {
    q.carClaimWidth = w
    q.carClaimDepth = d
    const c = Math.cos(q.angle ?? 0), s = Math.sin(q.angle ?? 0), near = new Set()
    for (const i of [-2, 0, 2]) for (const j of [-2, 0, 2]) for (const o of cells.get(cell(q.x + i, q.z + j)) ?? []) near.add(o)
    for (const o of near) {
      // A street that was drawn anew brings the same things again, as new ones.
      const again = o.of && Math.abs(o.of.x - q.x) + Math.abs(o.of.z - q.z) < 0.01
      if ((o.of && !again) || Math.abs(o.low - q.y) > 1.5) continue
      const x = o.x - q.x, z = o.z - q.z, turned = Math.abs(o.c * s + o.s * c) > 0.7
      const [a, b] = turned ? [o.d, o.w] : [o.w, o.d]
      if (Math.abs(x * c - z * s) + a <= w && Math.abs(x * s + z * c) + b <= d) o.of = q
    }
  }
  // On foot: may somebody at height y go from (x0, z0) to (x, z)? floor(x, z) is the ground
  // there. What it leads up to, like steps, is no obstacle, nor what he can step onto or pass
  // under. Whoever stands in something already can always get out, only not further in.
  contact.stops = (x, z, r, y, x0, z0, floor) => {
    for (const o of cells.get(cell(x, z)) || []) {
      if (o.top <= y + step || o.low >= y + tall || o.of?.down) continue
      const way = out(o, x, z), far = Math.hypot(way.x, way.z)
      if (far >= r) continue
      const before = out(o, x0, z0), was = Math.hypot(before.x, before.z)
      if (far > was || (far === was && Math.hypot(x - o.x, z - o.z) >= Math.hypot(x0 - o.x, z0 - o.z))) continue
      if (floor(x - way.x, z - way.z) < o.top - step) return true
    }
    return false
  }
  // The highest thing below his feet at y that he can stand on, or -Infinity.
  contact.top = (x, z, y) => {
    let best = -Infinity
    for (const o of cells.get(cell(x, z)) || []) {
      if (!o.w || o.top > y + 0.32 || o.top <= best || o.of?.down) continue
      const way = out(o, x, z)
      if (Math.hypot(way.x, way.z) < 0.1) best = o.top
    }
    return best
  }
  // A pole or a sign on one: nothing to hold on to, so nobody climbs over it.
  contact.pole = (x, z, r, y) => (cells.get(cell(x, z)) || []).some((o) => !o.w && o.top > y + step && o.low < y + tall && !o.of?.down && Math.hypot(x - o.x, z - o.z) < r)
  contact.standsIn = (x, z, r, y) => (cells.get(cell(x, z)) || []).some((o) => inTheWay(o, y) && deep(o, x, z, r))
  // Traffic lights, benches and the like come with their block of the city and go with it,
  // see standing.js. So the list holds only what no block brings along.
  contact.bring = (block, items) => {
    contact.take(block)
    blocks.set(block, items)
    items.forEach(put)
  }
  contact.take = (block) => {
    const gone = new Set(blocks.get(block)), touched = new Set()
    blocks.delete(block)
    for (const item of gone) cellsOf(item, (key) => touched.add(key))
    for (const key of touched) {
      const left = cells.get(key).filter((o) => !gone.has(o))
      if (left.length) cells.set(key, left)
      else cells.delete(key)
    }
    return [...gone]
  }
  contact.restoreInto = next => {
    for (const [key, items] of blocks) if (key !== 'list') next.bring(key, items)
  }
  // The list itself is one block too: tools/car-walls.js lifts it out and looks at the rest.
  contact.bring('list', listed)
  return contact
}
export let carWall = allWalls && carWalls(allWalls)
export function useCarWalls(next) {
  if (next && carWall !== next) carWall?.restoreInto(next)
  carWall = next
}
