// What two things do when they hit each other, seen from above: how hard both are pushed,
// how they turn and how much the scraping holds them back. Plain numbers without a picture,
// so tests can crash cars as well.
// A body is { light, x, z, w, rx, rz }: one divided by its mass (0 for a wall), its speed,
// how fast it turns, and the way from its middle to the point where they touch. The nose of
// a car points to (sin a, -cos a), and w is how fast its angle a grows.
const { abs, max, min } = Math
export const clampTo = (v, most) => max(-most, min(most, v))

// A long body is hard to turn. (length² + width²) / 12 for a car of the city.
const twist = 2
// How much of the speed comes back. Slow bodies are elastic, in a hard crash the metal
// folds and keeps nearly all of it. Next to nothing comes back from a touch, so nothing
// trembles while somebody pushes.
const springs = [[0.6, 0], [1.3, 0.3], [8.3, 0.15], [16.7, 0.1]]
export function bounce(speed) {
  if (speed <= springs[0][0]) return 0
  for (let i = 1; i < springs.length; i++) {
    const [b, eb] = springs[i],
      [a, ea] = springs[i - 1]
    if (speed <= b) return ea + ((eb - ea) * (speed - a)) / (b - a)
  }
  return springs.at(-1)[1]
}

// How easily the touching point of a body gives way in the direction (x, z).
const ease = (o, x, z) => o.light * (1 + (o.rx * z - o.rz * x) ** 2 / (o.twist ?? twist))
export function push(o, x, z) {
  o.x += x * o.light
  o.z += z * o.light
  o.w += ((o.rx * z - o.rz * x) * o.light) / (o.twist ?? twist)
}
// a hits b. (nx, nz) is one metre long and points from b to a. Changes both and returns how
// fast they closed in, 0 when they were moving apart already.
// more: what comes back on top of that, from something that bends.
export function strike(a, b, nx, nz, rub = 0.45, more = () => 0) {
  const speed = (x, z) => (a.x - a.w * a.rz - b.x + b.w * b.rz) * x + (a.z + a.w * a.rx - b.z - b.w * b.rx) * z
  const closing = -speed(nx, nz)
  if (closing <= 0) return 0
  const hard = (closing * (1 + bounce(closing) + more(closing))) / (ease(a, nx, nz) + ease(b, nx, nz))
  push(a, nx * hard, nz * hard)
  push(b, -nx * hard, -nz * hard)
  // Scraping along each other, never more than the push allows.
  const drag = clampTo(speed(-nz, nx) / (ease(a, -nz, nx) + ease(b, -nz, nx)), rub * hard)
  push(a, nz * drag, -nx * drag)
  push(b, -nz * drag, nx * drag)
  return closing
}

// Where the bodies of two cars touch, each { x, y, z, ux, uz, long, wide } as in
// trafficFlow.js, u is where the nose points. Gives the shortest way out of b for a, how
// deep they are in each other, and the middle of what they share.
const corners = (o, visit) => {
  const l = o.long / 2 - 0.1,
    w = o.wide / 2 - 0.08
  for (const i of [-l, l]) for (const j of [-w, w]) visit(o.x + o.ux * i + o.uz * j, o.z + o.uz * i - o.ux * j)
}
const within = (o, x, z) => abs((x - o.x) * o.ux + (z - o.z) * o.uz) < o.long / 2 - 0.09 && abs((x - o.x) * o.uz - (z - o.z) * o.ux) < o.wide / 2 - 0.07
export function meet(a, b) {
  const dx = a.x - b.x,
    dz = a.z - b.z,
    far = (a.long + b.long) / 2 + 1
  if (abs(dx) > far || abs(dz) > far || abs(a.y - b.y) > 1.8) return null
  const found = { nx: 0, nz: 0, deep: Infinity, x: 0, z: 0 }
  for (const [x, z] of [[a.ux, a.uz], [a.uz, -a.ux], [b.ux, b.uz], [b.uz, -b.ux]]) {
    const reach = (o) => (o.long / 2 - 0.1) * abs(o.ux * x + o.uz * z) + (o.wide / 2 - 0.08) * abs(o.uz * x - o.ux * z)
    const gap = dx * x + dz * z,
      deep = reach(a) + reach(b) - abs(gap)
    if (deep <= 0) return null
    if (deep >= found.deep) continue
    const way = gap < 0 ? -1 : 1
    Object.assign(found, { nx: x * way, nz: z * way, deep })
  }
  let n = 0
  const add = (o) => (x, z) => {
    if (!within(o, x, z)) return
    n++
    found.x += x
    found.z += z
  }
  corners(a, add(b))
  corners(b, add(a))
  // Crossed like a plus sign no corner is in the other.
  found.x = n ? found.x / n : (a.x + b.x) / 2
  found.z = n ? found.z / n : (a.z + b.z) / 2
  return found
}
