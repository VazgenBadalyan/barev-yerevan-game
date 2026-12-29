// What a car can knock over, how heavy it is and how fast a car of 1,680 kg must be.
// Only numbers here: breaking.js makes things fall, tumble.js moves them.
//
// from: km/h that a normal car needs. A heavier car needs less, see worth().
// soft: it stops nobody. Cars drove through these before they could fall, so the slowest
//   touch takes them along and nobody gets stuck at one.
// size: half width, height, half depth. x runs along the kerb and z to the road, as in
//   streetFurnitureShapes.js. more: what stands out of that box. foot: half width and half
//   depth of what a car runs into. middle: height of the centre of mass, as a part of the height.
// rocks: when the hit is too weak it shakes, like a pole does.
// Never here: whatever carries cables, walls of stone, concrete barriers,
//   kiosks, shelters and the large billboards. They stand on foundations.
const thin = [0.05, 0.05],
  pole = (mass, height, more, rest = {}) => ({ mass, from: 45, size: [0.12, height, 0.12], more, foot: [0.09, 0.09], middle: 0.48, sound: 'metal', what: 'lamp', tall: true, ...rest }),
  sign = (mass, height, half) => ({ mass, from: 12, soft: true, size: [half, height, 0.05], foot: thin, middle: 0.62, sound: 'plate', what: 'sign', tall: true }),
  light = (mass, height, more, rest) => ({ mass, from: 37, size: [0.12, height, 0.12], more, foot: [0.08, 0.08], middle: 0.56, sound: 'metal', what: 'signal', tall: true, ...rest })

export const breakables = {
  avenue: pole(190, 9.95, [[-0.6, 9.9, 2.65], [0.6, 9.9, 2.65]]),
  double: pole(210, 9.87, [[0, 9.8, 2.62], [0, 9.8, -2.62]]),
  single: pole(130, 8.02, [[0, 7.95, 2.18]]),
  classic: pole(170, 6.01, [[-1, 4.8, 0], [1, 4.8, 0]]),
  crown: pole(320, 9.1, [[-1.12, 7.6, 0], [1.12, 7.6, 0], [0, 7.6, 1.12], [0, 7.6, -1.12]]),
  globe: pole(60, 3.84, [[-0.2, 3.6, 0], [0.2, 3.6, 0], [0, 3.6, 0.2], [0, 3.6, -0.2]]),
  disc: pole(65, 4.24, [[-0.36, 4.15, 0], [0.36, 4.15, 0], [0, 4.15, 0.36], [0, 4.15, -0.36]]),
  // Lights for cars on a mast, for people, and a single one at a small crossing.
  mast: light(140, 4.17, []),
  tallMast: light(260, 6.26, []),
  walkPost: light(60, 3.24, []),
  signal: light(80, 3.7, [[0, 3.6, 0.36]]),
  crossingSign: sign(22, 2.95, 0.31),
  mainSign: sign(24, 3.53, 0.41),
  nostopSign: sign(22, 2.9, 0.3),
  parkingSign: sign(22, 2.75, 0.3),
  speedSign: sign(26, 3.5, 0.32),
  stopPole: sign(28, 2.9, 0.23),
  // The names of two streets on one post, see streetNames.js. The plates reach out over the
  // pavement, each its own way, so every sign adds its own corners to this.
  nameSign: sign(36, 3.09, 0.06),
  bench: { mass: 70, from: 20, size: [0.85, 0.94, 0.3], foot: [0.85, 0.26], middle: 0.42, sound: 'wood', what: 'bench' },
  bin: { mass: 26, from: 12, size: [0.22, 0.76, 0.22], foot: [0.2, 0.2], middle: 0.42, sound: 'tin', what: 'bin', litter: true },
  binSteel: { mass: 24, from: 12, size: [0.24, 0.86, 0.19], foot: [0.22, 0.18], middle: 0.42, sound: 'tin', what: 'bin', litter: true },
  // Drawn from boxes with its block of the city, see litterBins.js.
  litterBin: { mass: 30, from: 12, size: [0.23, 1.02, 0.23], foot: [0.22, 0.22], middle: 0.42, sound: 'tin', what: 'bin', litter: true },
  container: { mass: 130, from: 20, size: [0.74, 1.3, 0.54], foot: [0.72, 0.54], middle: 0.4, sound: 'plastic', what: 'container', litter: true },
  planter: { mass: 110, from: 20, size: [0.48, 1.05, 0.48], foot: [0.44, 0.44], middle: 0.3, sound: 'stone', what: 'planter', leaves: true },
  bed: { mass: 520, from: 38, size: [1.3, 0.68, 0.51], foot: [1.3, 0.51], middle: 0.34, sound: 'stone', what: 'flowers', leaves: true, rocks: true },
  scooter: { mass: 19, from: 10, soft: true, size: [0.56, 1.12, 0.17], foot: [0.5, 0.08], middle: 0.3, sound: 'plastic', what: 'scooter' },
  rack: { mass: 55, from: 14, soft: true, size: [0.82, 0.78, 0.37], foot: [0.82, 0.36], middle: 0.55, sound: 'plate', what: 'rack' },
  parasol: { mass: 34, from: 10, soft: true, size: [0.25, 0.07, 0.25], more: [[-1.3, 2.3, -1.3], [1.3, 2.3, -1.3], [-1.3, 2.3, 1.3], [1.3, 2.3, 1.3], [0, 2.86, 0]], foot: [0.2, 0.2], middle: 0.3, height: 2.87, sound: 'wood', what: 'parasol' },
  bollard: { mass: 24, from: 14, soft: true, size: [0.08, 0.87, 0.08], foot: thin, middle: 0.45, sound: 'plate', what: 'bollard' },
  chainPost: { mass: 14, from: 12, soft: true, size: [0.055, 0.9, 0.055], more: [[1.45, 0.74, 0]], foot: thin, middle: 0.5, sound: 'plate', what: 'chain' },
  chainEnd: { mass: 12, from: 12, soft: true, size: [0.055, 0.9, 0.055], foot: thin, middle: 0.5, sound: 'plate', what: 'chain' },
  // Heavy: it takes a hard hit, and then they tip over or slide.
  coffee: { mass: 160, from: 32, size: [0.48, 2.1, 0.42], foot: [0.48, 0.42], middle: 0.42, sound: 'plate', what: 'coffee', rocks: true },
  cabinet: { mass: 140, from: 42, size: [0.56, 1.4, 0.2], foot: [0.56, 0.2], middle: 0.45, sound: 'plate', what: 'cabinet', rocks: true },
  benchStone: { mass: 420, from: 48, size: [0.88, 0.5, 0.22], foot: [0.88, 0.22], middle: 0.5, sound: 'stone', what: 'bench', rocks: true },
  cafeTable: { mass: 20, from: 10, size: [0.34, 0.75, 0.34], foot: [0.3, 0.3], middle: 0.55, sound: 'wood', what: 'table' },
  cafeChair: { mass: 7, from: 10, size: [0.21, 0.9, 0.21], foot: [0.2, 0.2], middle: 0.5, sound: 'wood', what: 'table' },
}

// For what was built by hand and has its own measures, see madeThings.js: a tub with a bush,
// a table with its two seats in one piece, a board with the menu, a grill in a yard.
export const made = {
  poster: { mass: 240, from: 55, size: [0.65, 2.3, 0.1], foot: [0.65, 0.1], middle: 0.45, sound: 'metal', what: 'poster', rocks: true },
  tub: { mass: 300, from: 42, size: [0.35, 0.73, 0.35], foot: [0.35, 0.35], middle: 0.45, sound: 'wood', what: 'planter', leaves: true, rocks: true },
  set: { mass: 80, from: 16, size: [0.85, 0.85, 0.85], foot: [0.85, 0.85], middle: 0.45, sound: 'wood', what: 'table' },
  board: { mass: 14, from: 10, size: [0.35, 1.08, 0.09], foot: [0.34, 0.09], middle: 0.5, sound: 'wood', what: 'table' },
  grill: { mass: 22, from: 12, size: [0.45, 0.85, 0.2], foot: [0.45, 0.2], middle: 0.7, sound: 'plate', what: 'table' },
}
for (const kind of ['poster0', 'poster1', 'poster2', 'poster3']) breakables[kind] = made.poster
for (const kind of ['posterOld0', 'posterOld1']) breakables[kind] = { ...made.poster, size: [0.65, 2.6, 0.1] }

// Some are drawn as one shape and still come apart: a car takes along the posts it hits and
// leaves the others. kind, along the kerb, to the road, turn.
const row = (kind, step, last = kind) => [-2, -1, 0, 1, 2].map((k) => [k === 2 ? last : kind, k * step, 0, 0])
export const sets = {
  bollards: row('bollard', 1.45),
  chain: row('chainPost', 1.5, 'chainEnd'),
  table: [['cafeTable', 0, 0, 0], ['cafeChair', -0.68, 0, Math.PI / 2], ['cafeChair', 0.68, 0, -Math.PI / 2]],
}

export const normal = 1680
// The energy it takes to break something, in joules.
export const worth = ({ from }) => (normal * (from / 3.6) ** 2) / 2
export const heightOf = ({ size, height }) => height ?? size[1]
// The corners that can touch the ground.
export function corners({ size: [w, h, d], more = [] }) {
  const list = []
  for (const x of [-w, w]) for (const y of [0, h]) for (const z of [-d, d]) list.push(x, y, z)
  return list.concat(more.flat())
}
