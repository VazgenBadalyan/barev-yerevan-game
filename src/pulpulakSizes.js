// How much room each kind of drinking fountain takes and where its water is, for walking
// into it, for drinking and for the wet floor around it. Metres, x right, z to the front,
// heights above the floor. The shapes themselves are in pulpulakShapes.js.
export const sevenRing = 0.76
export const northSpots = [[-0.38, -1.06], [-0.38, -0.35], [-0.38, 0.35], [-0.38, 1.06], [0.38, -1.06], [0.38, 0.35], [0.38, 1.06]]
const box = (w, d, x = 0, z = 0) => ({ x, z, w: w / 2, d: d / 2 })
const disc = (r, x = 0, z = 0) => ({ x, z, r })
const { sin, cos, PI } = Math
const bowls = Array.from({ length: 7 }, (_, i) => [sin((i * 2 * PI) / 7) * sevenRing, cos((i * 2 * PI) / 7) * sevenRing])

// rim: how high the edge is, and "top" what its outline is made of. foot: the stone on the
// floor. mouths: [x, z, height, how high the water jumps, how far out it is thrown].
// puddle: [x, z, radius]. wet: how far around the foot the floor is damp. sides: where one
// must stand to drink, as an angle, where not every side is good. front: the best side.
const slab = { rim: 0.95, high: 1, top: [box(0.45, 0.26)], foot: [box(0.31, 0.2)], mouths: [[0, 0, 0.975, 0.12]], puddle: [0.36, 0.16, 0.24], wet: 0.55 }
const pillar = { rim: 0.92, high: 1, top: [box(0.3, 0.3)], foot: [box(0.25, 0.25)], mouths: [[0, 0, 0.96, 0.12]], puddle: [0.3, 0.2, 0.23], wet: 0.6 }
export const sizes = {
  pillar,
  'pillar on a step': { ...pillar, foot: [box(0.92, 0.92)], low: 0.05, puddle: [0.66, 0.34, 0.24], wet: 0.4 },
  'slab eternity': { ...slab, mouths: [[0, 0, 0.965, 0.1]] },
  'slab cross': slab,
  'slab plain': slab,
  flower: { ...slab, top: [box(0.46, 0.25)], foot: [box(0.38, 0.2)], mouths: [[0, 0, 1, 0.11]], puddle: [0.4, 0.1, 0.2], wet: 0.4 },
  bowl: { rim: 0.82, high: 0.85, top: [disc(0.44)], foot: [box(0.42, 0.26), box(0.26, 0.42)], mouths: [[0, 0, 0.835, 0.11]], puddle: [0.4, 0.38, 0.18], wet: 0.4 },
  column: { rim: 0.92, high: 0.95, top: [box(0.6, 0.6)], foot: [box(0.62, 0.62)], mouths: [[0, 0, 0.955, 0.13]], puddle: [0.48, 0.2, 0.2], wet: 0.36 },
  vase: { rim: 0.87, high: 0.91, top: [disc(0.152)], foot: [disc(0.193)], mouths: [[0, 0, 0.91, 0.14]], puddle: [0.24, 0.16, 0.2], wet: 0.42 },
  'vase facets': { rim: 0.87, high: 0.91, top: [disc(0.2)], foot: [box(0.23, 0.23)], mouths: [[0, 0, 0.915, 0.14]], puddle: [0.27, 0.16, 0.2], wet: 0.42 },
  table: { rim: 0.85, high: 0.88, top: [box(0.58, 0.58)], foot: [box(0.42, 0.42)], mouths: [[0, 0, 0.872, 0.1]], puddle: [-0.52, 0.12, 0.3], wet: 0.4 },
  pair: { rim: 0.66, high: 0.95, top: [box(0.3, 0.3, -0.14, 0.06), box(0.28, 0.28, 0.17, 0)], foot: [box(0.3, 0.3, -0.14, 0.06), box(0.28, 0.28, 0.17, 0)], mouths: [[-0.14, 0.06, 0.7, 0.09], [0.17, 0, 0.99, 0.1]], rims: [0.66, 0.95], puddle: [-0.3, 0.38, 0.2], wet: 0.4 },
  // Its water falls out of a pipe into the basin, there it is drunk.
  wall: { rim: 0.46, high: 1.9, top: [box(0.66, 0.46, 0, 0.17), box(0.62, 0.24, 0, -0.16)], foot: [box(0.84, 0.74, 0, 0.02)], mouths: [[0, 0.078, 0.86, -0.43, 0.13]], drink: [0, 0.18, 0.43], sides: [0], puddle: [0.1, 0.62, 0.24], wet: 0.42 },
  seven: { rim: 0.84, high: 1, top: bowls.map(([x, z]) => disc(0.336, x, z)), foot: [disc(0.7)], mouths: bowls.map(([x, z]) => [x, z, 1.01, 0.13]), sides: bowls.map((_, i) => (i * 2 * PI) / 7), front: (6 * 2 * PI) / 7, puddle: [1.02, 0.62, 0.34], wet: 1.2, floor: 0.03, far: 240 },
  north: { rim: 0.8, high: 0.97, top: [box(1.46, 3)], foot: [box(1, 2.5), box(1.46, 0.75, 0, -1.455)], mouths: northSpots.map(([x, z]) => [x, z, 0.974, 0.1]), sides: northSpots.map(([x]) => (x < 0 ? -PI / 2 : PI / 2)), front: -PI / 2, puddle: [-0.86, 0.5, 0.26], wet: 0.7, far: 190 },
  sarkis: { rim: 0.95, high: 0.99, top: [box(0.46, 0.3), box(1.18, 0.28)], foot: [box(0.64, 0.32)], mouths: [[0, 0, 0.98, 0.14], [-0.41, 0, 0.87, 0.1], [0.41, 0, 0.87, 0.1]], rims: [0.95, 0.84, 0.84], puddle: [-0.5, 0.3, 0.24], wet: 0.45 },
  kond: { rim: 0.94, high: 0.96, top: [box(0.38, 0.26)], foot: [box(0.55, 0.3)], mouths: [[0, 0, 0.96, 0.18]], puddle: [0.05, 0.42, 0.26], wet: 0.5 },
  trays: { rim: 0.85, high: 0.88, top: [box(1.87, 0.62)], foot: [box(0.38, 0.4, -0.56), box(0.38, 0.4), box(0.38, 0.4, 0.56)], mouths: [[0, 0, 0.875, 0.12], [-0.6, 0, 0.875, 0.04], [0.6, 0, 0.875, 0.04]], puddle: [0.28, 0.46, 0.2], wet: 0.4 },
  stepped: { rim: 1, high: 1.02, top: [box(0.54, 0.48, -0.29), box(0.62, 0.44, 0.29)], foot: [box(1.5, 0.62)], mouths: [[-0.29, 0, 1.04, 0.1], [0.29, 0, 0.82, 0.1]], rims: [1, 0.78], puddle: [0.3, 0.52, 0.22], wet: 0.45 },
  caring: { rim: 1.05, high: 1.08, top: [box(0.41, 0.41)], foot: [box(0.3, 0.3)], mouths: [[0, 0, 1.085, 0.14]], puddle: [0.36, 0.2, 0.22], wet: 0.5 },
}
