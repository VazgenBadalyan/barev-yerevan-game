// Where the wedding day takes place. The yards (yardPlan.js) keep these open: no parked
// cars, sheds, trees or benches of their own.
export const courtyard = { x: -6750, z: 3237, angle: 0, reach: 15 }
export const gate = { x: -6666, z: 2974, angle: 0, reach: 9 }
// Where Narek gets his shave: against a wall on Mashtots Avenue.
export const barber = { x: -6730.9, z: 3597.9, reach: 6 }
// Where it all begins: the street beside the garden below the Cascade.
export const morning = { x: -5985, z: 2524 }
export const stand = { x: -5972, z: 2516 }
export const grounds = [courtyard, gate, barber]
export const inGrounds = (x, z) => grounds.some((q) => Math.hypot(x - q.x, z - q.z) < q.reach)
// Local metres of a place: u to its right, v away from the player.
export function placeOf({ x, z, angle }) {
  const c = Math.cos(angle), s = Math.sin(angle)
  return {
    world: (u, v) => ({ x: x + c * u + s * v, z: z + s * u - c * v }),
    local: (a, b) => ({ u: c * (a - x) + s * (b - z), v: s * (a - x) - c * (b - z) }),
    angle,
  }
}
