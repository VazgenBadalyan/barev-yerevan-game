// What carries you and what stops you in a place of its own: the metro, the lake, the
// workshop. No pictures here, so tests can walk through every hall.
//
// Floors and walls are upright boxes that may be turned. A floor may slope along its
// length, which is also what stairs and escalators are to the feet. Several floors may lie
// over each other: you stay on the one you stand on.
const { abs, hypot, sin, cos, min, max, floor } = Math

// How high a step you take without a jump, and how deep a one you take down.
export const stepUp = 0.42, stepDown = 0.62

export function floorPlan(cell = 6) {
  const grid = new Map(), all = []
  const spot = (x, z) => floor(x / cell) + ',' + floor(z / cell)
  function keep(q) {
    const c = abs(cos(q.turn)), s = abs(sin(q.turn)), w = q.w * c + q.d * s, d = q.w * s + q.d * c
    for (let i = floor((q.x - w - 1) / cell); i <= floor((q.x + w + 1) / cell); i++)
      for (let j = floor((q.z - d - 1) / cell); j <= floor((q.z + d + 1) / cell); j++) {
        const key = i + ',' + j
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(q)
      }
    all.push(q)
    return q
  }
  const near = (x, z) => grid.get(spot(x, z)) ?? []
  // Own coordinates of a box: i along its width, j along its depth.
  const inside = (q, x, z) => {
    const dx = x - q.x, dz = z - q.z, c = cos(q.turn), s = sin(q.turn)
    return [dx * c - dz * s, dx * s + dz * c]
  }
  const on = (q) => !q.part || q.part.on
  const top = (q, j) => (q.y1 === undefined ? q.y : q.y + ((q.y1 - q.y) * (j + q.d)) / (2 * q.d))

  const plan = {
    all,
    // A part can be switched off and on: a door that opens, a train that leaves.
    part: (name, open = true) => ({ name, on: open }),
    // x and z are the middle, w and d the whole width and depth, turn as rotation.y.
    floor: (x, z, w, d, y = 0, { turn = 0, part, kind, carry } = {}) => keep({ is: 'floor', x, z, w: w / 2, d: d / 2, y, turn, part, kind, carry }),
    // From y at the end with the smaller z (before turning) to y1 at the other end.
    slope: (x, z, w, d, y, y1, { turn = 0, part, kind = 'stairs', carry } = {}) => keep({ is: 'floor', x, z, w: w / 2, d: d / 2, y, y1, turn, part, kind, carry }),
    wall: (x, z, w, d, { turn = 0, y = 0, h = 3, part, clear = false } = {}) => keep({ is: 'wall', x, z, w: w / 2, d: d / 2, y, h, turn, part, clear }),
    // From one point to another, like a line on a drawing.
    fence(x0, z0, x1, z1, { thick = 0.12, ...more } = {}) {
      return plan.wall((x0 + x1) / 2, (z0 + z1) / 2, hypot(x1 - x0, z1 - z0), thick, { ...more, turn: Math.atan2(-(z1 - z0), x1 - x0) })
    },
    round: (x, z, r, { y = 0, h = 3, part, clear = false } = {}) => keep({ is: 'round', x, z, w: r, d: r, r, y, h, turn: 0, part, clear }),

    // The floor under your feet, or null. y is where the feet are now.
    under(x, z, y = 0) {
      let best = null, high = -Infinity
      for (const q of near(x, z)) {
        if (q.is !== 'floor' || !on(q)) continue
        const [i, j] = inside(q, x, z)
        if (abs(i) > q.w || abs(j) > q.d) continue
        const h = top(q, j)
        if (h <= y + stepUp && h > high) [best, high] = [q, h]
      }
      return best && { floor: best, y: high }
    },
    height: (x, z, y = 0) => plan.under(x, z, y)?.y ?? -Infinity,
    // Is there ground to go on, not further down than a step?
    open: (x, z, y = 0, from = y) => open(plan, x, z, y, from),
    // Calls visit with the way out and how far, for everything that a round body touches.
    contact(x, z, y, r, visit, tall = 1.7) {
      for (const q of near(x, z)) {
        if (q.is === 'floor' || !on(q) || q.y >= y + tall || q.y + q.h <= y + stepUp) continue
        if (q.is === 'round') {
          const dx = x - q.x, dz = z - q.z, d = hypot(dx, dz)
          if (d < q.r + r) visit(dx / (d || 1), dz / (d || 1), q.r + r - d)
          continue
        }
        const [i, j] = inside(q, x, z), u = max(-q.w, min(q.w, i)), v = max(-q.d, min(q.d, j))
        let a = i - u, b = j - v, d = hypot(a, b)
        if (d >= r) continue
        if (d > 1e-6) {
          a /= d
          b /= d
        } else {
          // The middle of the body is in the wall: out by the nearest side.
          const p = q.w - abs(i), o = q.d - abs(j)
          ;[a, b, d] = p < o ? [i < 0 ? -1 : 1, 0, -p] : [0, j < 0 ? -1 : 1, -o]
        }
        const c = cos(q.turn), s = sin(q.turn)
        visit(a * c + b * s, -a * s + b * c, r - d)
      }
    },
    // For the camera: is this point inside something it cannot look through?
    blocked(x, y, z) {
      for (const q of near(x, z)) {
        if (q.is === 'floor' || q.clear || !on(q) || y < q.y || y > q.y + q.h) continue
        const [i, j] = inside(q, x, z)
        if (q.is === 'round' ? hypot(i, j) < q.r : abs(i) < q.w && abs(j) < q.d) return true
      }
      return false
    },
    walk: (p, dx, dz, r) => walk(plan, p, dx, dz, r),
  }
  return plan
}
// from: how high the ground is that you come from, when your feet are above it in a jump.
function open(plan, x, z, y, from) {
  const q = plan.under(x, z, y)
  return !!q && q.y > from - stepDown
}
// One step on foot. Moves p, and returns how far it really went. In the air the ground below
// you counts, not your feet: a jump goes on over a floor, but not over an edge.
function walk(plan, p, dx, dz, r = 0.3) {
  let x = p.x + dx, z = p.z + dz
  for (let n = 0; n < 2; n++)
    plan.contact(x, z, p.y, r, (nx, nz, deep) => {
      x += nx * deep
      z += nz * deep
    })
  const ox = p.x, oz = p.z, below = plan.height(ox, oz, p.y), from = below > -Infinity ? min(p.y, below) : p.y
  if (plan.open(x, z, p.y, from)) [p.x, p.z] = [x, z]
  else if (plan.open(x, p.z, p.y, from)) p.x = x
  else if (plan.open(p.x, z, p.y, from)) p.z = z
  return hypot(p.x - ox, p.z - oz)
}
// Several plans as one, each in its own place: a train that stands at a platform.
// list() gives [{ plan, x, z, turn }] as it is right now, turn as rotation.y.
export function joined(list) {
  const own = (q, x, z) => {
    const dx = x - q.x, dz = z - q.z, c = cos(q.turn), s = sin(q.turn)
    return [dx * c - dz * s, dx * s + dz * c]
  }
  const plan = {
    under(x, z, y) {
      let best = null
      for (const q of list()) {
        const here = q.plan.under(...own(q, x, z), y)
        if (here && (!best || here.y > best.y)) best = here
      }
      return best
    },
    height: (x, z, y = 0) => plan.under(x, z, y)?.y ?? -Infinity,
    open: (x, z, y = 0, from = y) => open(plan, x, z, y, from),
    contact(x, z, y, r, visit, tall) {
      for (const q of list()) {
        const c = cos(q.turn), s = sin(q.turn)
        q.plan.contact(...own(q, x, z), y, r, (nx, nz, deep) => visit(nx * c + nz * s, -nx * s + nz * c, deep), tall)
      }
    },
    blocked: (x, y, z) => list().some((q) => {
      const [i, j] = own(q, x, z)
      return q.plan.blocked(i, y, j)
    }),
    walk: (p, dx, dz, r) => walk(plan, p, dx, dz, r),
  }
  return plan
}
