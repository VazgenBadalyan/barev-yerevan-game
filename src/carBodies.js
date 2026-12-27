// The numbers of each body, for carShapes.js. Metres, forward is +z.
//   axles: front, rear. sill: under the doors. belt: foot of the side windows.
//   top: the upper edge of the lower body from the tail to the nose, [z, y].
//   nose, tail: how far the skin steps back at a height, [y, metres].
//   front, rear: size and squareness of the round corners seen from above.
//   cabin: foot and head of the windscreen and of the rear window, the roof line,
//   and the posts along the side from the rear, as parts of the whole length.
//   lamp, rearLamp: [x inside, how far around the corner, y0, y1, y0, y1 outside].
import { facts } from './carFacts.js'

const chrome = 0xc9ccd0
const gen = (from, to, n, gap) => Array.from({ length: n }, (_, k) => [from - (k * (from - to)) / n - gap / 2, from - ((k + 1) * (from - to)) / n + gap / 2])

const plain = {
  // The older E class with four round lamps, silver or black, every third car.
  benzE: {
    long: 4.8, wide: 1.8, high: 1.44, wheel: 0.322, axles: [1.55, -1.28], sill: 0.22, belt: 0.94, rim: 1, chrome: true, rims: 'saloon',
    top: [[-2.4, 0.94], [-2.28, 1.0], [-1.6, 1.035], [-1.0, 0.965], [0, 0.95], [1.0, 0.965], [1.5, 0.955], [2.0, 0.885], [2.26, 0.8], [2.4, 0.71]],
    nose: [[0.2, 0.1], [0.36, 0.0], [0.52, 0.0], [0.62, 0.035], [0.78, 0.13], [0.9, 0.2]],
    tail: [[0.2, 0.14], [0.4, 0.0], [0.62, 0.015], [0.8, 0.04], [1.0, 0.09]],
    front: [0.62, 2.35], rear: [0.55, 2.6],
    cabin: { screen: [[1.14, 0.97], [0.3, 1.375]], back: [[-1.68, 1.035], [-1.02, 1.36]], roof: [[-0.6, 1.425], [-0.15, 1.44]], lean: 0.735, posts: [[0, 0.2, 'paint'], [0.2, 0.3, 'glass'], [0.3, 0.315, 'black'], [0.315, 0.565, 'glass'], [0.565, 0.605, 'black'], [0.605, 0.925, 'glass'], [0.925, 1, 'paint']] },
    lamp: [0.42, 0.2, 0.55, 0.73, 0.57, 0.72], round: [[0.665, 0.665, 0.096], [0.462, 0.65, 0.076]],
    rearLamp: [0.42, 0.3, 0.64, 0.86, 0.66, 0.84], grille: [0.29, 0.56, 0.78, 5, 1, 0.24], post: true, plate: [0.4, 0.74],
    doors: [[0.98, 0.98], [-0.05, -0.05], [-0.92, -1.08, 0.62]], handles: [[0.1, 0.83], [-0.92, 0.84]], trim: [0.56, 0.028, 0x3a3c40], lid: [0.62, 0.72], strip: [0.3, 0.87, 0.012, chrome], fog: [0.5, 0.38, 0.2], mouth: [0, 0.37],
  },
  // The square one before it, and the C class of those years.
  benzC: {
    long: 4.52, wide: 1.73, high: 1.42, wheel: 0.312, axles: [1.45, -1.25], sill: 0.23, belt: 0.93, rim: 2, chrome: true, rims: 'hatch',
    top: [[-2.26, 0.94], [-2.18, 0.985], [-1.6, 1.0], [-1.0, 0.95], [0, 0.94], [0.95, 0.955], [1.4, 0.945], [2.0, 0.885], [2.2, 0.85], [2.26, 0.81]],
    nose: [[0.2, 0.08], [0.38, 0.0], [0.52, 0.0], [0.56, 0.05], [0.78, 0.08], [0.9, 0.14]],
    tail: [[0.2, 0.1], [0.4, 0.0], [0.55, 0.02], [0.8, 0.045], [1.0, 0.07]],
    front: [0.36, 2.7], rear: [0.34, 2.8],
    cabin: { screen: [[1.02, 0.96], [0.33, 1.365]], back: [[-1.5, 1.0], [-1.02, 1.355]], roof: [[-0.55, 1.415], [-0.1, 1.42]], lean: 0.745, posts: [[0, 0.17, 'paint'], [0.17, 0.27, 'glass'], [0.27, 0.285, 'black'], [0.285, 0.545, 'glass'], [0.545, 0.585, 'black'], [0.585, 0.93, 'glass'], [0.93, 1, 'paint']] },
    lamp: [0.42, 0.24, 0.59, 0.755, 0.59, 0.755], amber: [0.735, 0.34, 0.59, 0.755], rearLamp: [0.38, 0.22, 0.66, 0.85, 0.66, 0.84], grille: [0.31, 0.57, 0.79, 6, 1, 0.27], post: true, plate: [0.42, 0.74],
    doors: [[0.92, 0.92], [-0.05, -0.05], [-0.88, -1.02, 0.6]], handles: [[0.1, 0.82], [-0.86, 0.83]], trim: [0.47, 0.085, 0x4b4e52], lid: [0.62, 0.76], fog: [0.48, 0.4, 0.2], mouth: [0, 0.36],
  },
  // The small round hatchback of taxi drivers and students.
  astra: {
    long: 4.11, wide: 1.71, high: 1.43, wheel: 0.305, axles: [1.24, -1.37], sill: 0.22, belt: 0.94, rim: 2, rims: 'hatch',
    top: [[-2.05, 0.9], [-1.95, 0.97], [-1.5, 0.98], [-0.9, 0.965], [0, 0.945], [0.95, 0.955], [1.3, 0.91], [1.7, 0.815], [1.95, 0.7], [2.05, 0.6]],
    nose: [[0.2, 0.09], [0.36, 0.0], [0.5, 0.0], [0.62, 0.07], [0.75, 0.2], [0.85, 0.3]],
    tail: [[0.2, 0.12], [0.42, 0.0], [0.62, 0.03], [0.85, 0.09], [1.0, 0.14]],
    front: [0.75, 2.2], rear: [0.5, 2.5],
    cabin: { screen: [[1.08, 0.95], [0.22, 1.36]], back: [[-1.82, 0.98], [-1.42, 1.33]], roof: [[-0.75, 1.415], [-0.2, 1.43]], lean: 0.74, posts: [[0, 0.12, 'paint'], [0.12, 0.24, 'glass'], [0.24, 0.285, 'paint'], [0.285, 0.575, 'glass'], [0.575, 0.615, 'black'], [0.615, 0.93, 'glass'], [0.93, 1, 'paint']] },
    lamp: [0.42, 0.46, 0.565, 0.67, 0.64, 0.78], rearLamp: [0.52, 0.2, 0.62, 0.98, 0.64, 0.96], grille: [0.3, 0.59, 0.655, 2, 0x9a9da1, 0.27], plate: [0.43, 0.56],
    doors: [[0.92, 0.92], [-0.1, -0.1], [-0.96, -1.06, 0.6]], handles: [[0.06, 0.835], [-0.86, 0.85]], trim: [0.52, 0.03], lid: [0.5, 0.74], fog: [0.45, 0.36, 0.2], mouth: [0, 0.34],
  },
  camry: {
    long: 4.84, wide: 1.83, high: 1.47, wheel: 0.336, axles: [1.474, -1.354], sill: 0.21, belt: 0.965, rim: 3, model: 'saloon',
    top: [[-2.42, 0.98], [-2.3, 1.06], [-1.75, 1.08], [-1.1, 1.0], [0, 0.965], [1.05, 0.985], [1.5, 0.955], [2.0, 0.865], [2.28, 0.76], [2.42, 0.62]],
    nose: [[0.2, 0.06], [0.33, 0.0], [0.5, 0.01], [0.64, 0.06], [0.8, 0.2], [0.95, 0.32]],
    tail: [[0.2, 0.13], [0.42, 0.0], [0.65, 0.03], [0.9, 0.05], [1.05, 0.1]],
    front: [0.8, 2.15], rear: [0.62, 2.4],
    cabin: { screen: [[1.3, 0.98], [0.26, 1.405]], back: [[-1.84, 1.075], [-1.0, 1.4]], roof: [[-0.6, 1.455], [-0.15, 1.47]], lean: 0.72, posts: [[0, 0.2, 'paint'], [0.2, 0.31, 'glass'], [0.31, 0.325, 'black'], [0.325, 0.565, 'glass'], [0.565, 0.6, 'black'], [0.6, 0.93, 'glass'], [0.93, 1, 'paint']] },
    lamp: [0.45, 0.62, 0.62, 0.71, 0.71, 0.83], rearLamp: [0.5, 0.42, 0.76, 0.98, 0.84, 1.0], grille: [0.5, 0.36, 0.56, 5, 0x55585c, 0.44], clear: true, plate: [0.46, 0.83],
    doors: [[1.12, 1.12], [-0.02, -0.02], [-0.94, -1.14, 0.62]], handles: [[0.13, 0.86], [-0.92, 0.88]], lid: [0.7, 0.7], strip: [0.42, 0.95, 0.014, chrome], fog: [0.6, 0.36, 0.16], mouth: [0, 0.32],
  },
  // Tall Japanese hatchback.
  tiida: {
    long: 4.25, wide: 1.695, high: 1.535, wheel: 0.308, axles: [1.3, -1.3], sill: 0.22, belt: 0.98, rim: 2, rims: 'hatch',
    top: [[-2.12, 0.96], [-2.02, 1.03], [-1.5, 1.04], [-0.9, 1.01], [0, 0.985], [0.95, 0.99], [1.4, 0.945], [1.8, 0.85], [2.02, 0.74], [2.12, 0.64]],
    nose: [[0.2, 0.08], [0.36, 0.0], [0.52, 0.0], [0.65, 0.05], [0.8, 0.16], [0.95, 0.28]],
    tail: [[0.2, 0.1], [0.42, 0.0], [0.65, 0.02], [0.9, 0.05], [1.04, 0.08]],
    front: [0.66, 2.25], rear: [0.42, 2.6],
    cabin: { screen: [[1.22, 0.985], [0.36, 1.46]], back: [[-1.98, 1.04], [-1.62, 1.44]], roof: [[-0.8, 1.52], [-0.2, 1.535]], lean: 0.755, posts: [[0, 0.13, 'paint'], [0.13, 0.22, 'glass'], [0.22, 0.26, 'paint'], [0.26, 0.55, 'glass'], [0.55, 0.59, 'black'], [0.59, 0.92, 'glass'], [0.92, 1, 'paint']] },
    lamp: [0.44, 0.5, 0.63, 0.75, 0.7, 0.87], rearLamp: [0.54, 0.16, 0.74, 1.02, 0.74, 1.02], grille: [0.36, 0.62, 0.71, 2, 1, 0.33], plate: [0.45, 0.72],
    doors: [[1.02, 1.02], [-0.1, -0.1], [-0.98, -1.1, 0.6]], handles: [[0.06, 0.87], [-0.92, 0.89]], lid: [0.5, 0.78], fog: [0.48, 0.38, 0.18], mouth: [0, 0.34],
  },
  // Korean saloons with a swept roof.
  elantra: {
    long: 4.55, wide: 1.78, high: 1.44, wheel: 0.33, axles: [1.386, -1.273], sill: 0.2, belt: 0.955, rim: 3, model: 'saloon', dress: 'dark', rims: 'coupe',
    top: [[-2.27, 0.98], [-2.16, 1.06], [-1.7, 1.07], [-1.0, 1.01], [0, 0.955], [1.1, 0.965], [1.5, 0.93], [1.9, 0.83], [2.14, 0.72], [2.27, 0.58]],
    nose: [[0.2, 0.05], [0.32, 0.0], [0.48, 0.02], [0.62, 0.09], [0.78, 0.22], [0.95, 0.34]],
    tail: [[0.2, 0.13], [0.42, 0.0], [0.65, 0.03], [0.9, 0.06], [1.06, 0.12]],
    front: [0.82, 2.1], rear: [0.66, 2.3],
    cabin: { screen: [[1.34, 0.955], [0.2, 1.385]], back: [[-1.88, 1.065], [-0.98, 1.375]], roof: [[-0.55, 1.43], [-0.15, 1.44]], lean: 0.715, posts: [[0, 0.2, 'paint'], [0.2, 0.3, 'glass'], [0.3, 0.315, 'black'], [0.315, 0.555, 'glass'], [0.555, 0.59, 'black'], [0.59, 0.86, 'glass'], [0.86, 0.875, 'paint'], [0.875, 0.94, 'glass'], [0.94, 1, 'paint']] },
    lamp: [0.46, 0.74, 0.58, 0.66, 0.74, 0.84], rearLamp: [0.48, 0.5, 0.76, 0.93, 0.9, 1.0], grille: [0.38, 0.33, 0.5, 3, 0x6a6d71, 0.46], clear: true, plate: [0.55, 0.78],
    doors: [[1.1, 1.1], [-0.02, -0.02], [-0.94, -1.14, 0.62]], handles: [[0.12, 0.84], [-0.9, 0.87]], lid: [0.66, 0.68], fog: [0.58, 0.36, 0.17], mouth: [0, 0.31],
  },
  // The square saloon with much chrome, and the taxi of a whole generation.
  lada07: {
    long: 4.14, wide: 1.62, high: 1.44, wheel: 0.297, axles: [1.25, -1.17], sill: 0.25, belt: 0.905, rim: 4, old: 1, tyre: 0.17, gap: 0.045, crown: 0.02,
    section: [[0, 0.95], [0.2, 0.99], [0.55, 1], [0.86, 0.992], [1, 0.965]],
    top: [[-2.07, 0.9], [-2.02, 0.93], [-1.4, 0.945], [-1.0, 0.925], [0, 0.915], [0.9, 0.925], [1.95, 0.89], [2.07, 0.865]],
    nose: [[0.25, 0.1], [0.4, 0.06], [0.55, 0.05], [0.86, 0.05]],
    tail: [[0.25, 0.1], [0.42, 0.05], [0.6, 0.05], [0.92, 0.07]],
    front: [0.13, 3], rear: [0.14, 3],
    cabin: { screen: [[0.86, 0.925], [0.33, 1.385]], back: [[-1.36, 0.945], [-1.04, 1.375]], roof: [[-0.6, 1.43], [-0.1, 1.44]], lean: 0.775, seat: 0.94, posts: [[0, 0.14, 'paint'], [0.14, 0.24, 'glass'], [0.24, 0.25, 'black'], [0.25, 0.54, 'glass'], [0.54, 0.59, 'paint'], [0.59, 0.69, 'glass'], [0.69, 0.7, 'black'], [0.7, 0.94, 'glass'], [0.94, 1, 'paint']] },
    bumper: [0.4, 0.53, 0x9fa2a5, 0.5], lamp: [0.42, 0.02, 0.6, 0.8, 0.6, 0.8], amber: [0.725, 0.12, 0.6, 0.8], rearLamp: [0.42, 0.12, 0.62, 0.82, 0.62, 0.82], grille: [0.36, 0.585, 0.865, 9, 1, 0.36], plate: [0.32, 0.7],
    doors: [[0.8, 0.8], [-0.12, -0.12], [-0.86, -0.92, 0.5]], handles: [[0.0, 0.81], [-0.74, 0.81]], trim: [0.6, 0.016, 0x232427], lid: [0.6, 0.9], mirror: [0.24, 0.08, [0.15, 0.1]],
  },
  // The little jeep that climbs everything. Close by it is drawn by niva.js.
  niva: {
    panels: true, long: 3.74, wide: 1.68, high: 1.64, wheel: 0.345, axles: [1.115, -1.085], sill: 0.36, belt: 1.05, rim: 4, old: 2, tyre: 0.18, gap: 0.07, crown: 0.025,
    section: [[0, 0.93], [0.2, 0.985], [0.55, 1], [0.86, 0.985], [1, 0.945]],
    top: [[-1.87, 1.02], [-1.82, 1.06], [-1.3, 1.07], [0, 1.055], [0.7, 1.055], [1.7, 1.01], [1.87, 0.96]],
    nose: [[0.36, 0.1], [0.5, 0.05], [0.64, 0.06], [1.0, 0.075]],
    tail: [[0.36, 0.1], [0.5, 0.05], [0.7, 0.05], [1.06, 0.08]],
    front: [0.2, 2.8], rear: [0.2, 2.8],
    cabin: { screen: [[0.76, 1.055], [0.28, 1.57]], back: [[-1.76, 1.07], [-1.42, 1.56]], roof: [[-0.8, 1.63], [-0.2, 1.64]], lean: 0.775, seat: 0.94, posts: [[0, 0.09, 'paint'], [0.09, 0.45, 'glass'], [0.45, 0.52, 'paint'], [0.52, 0.65, 'glass'], [0.65, 0.66, 'black'], [0.66, 0.94, 'glass'], [0.94, 1, 'paint']] },
    bumper: [0.45, 0.6, 0x3a3c3f, 0.42], lamp: [0.42, 0.02, 0.7, 0.92, 0.7, 0.92], round: [[0.645, 0.79, 0.09]], amber: [0.52, 0.12, 0.945, 0.99], rearLamp: [0.56, 0.07, 0.74, 0.98, 0.74, 0.98], grille: [0.46, 0.72, 0.9, 6, 0, 0.46], plate: [0.4, 0.68],
    doors: [[0.68, 0.68], [-0.42, -0.42]], handles: [[-0.26, 0.94]], trim: [0.68, 0.02], mirror: [0.22, 0.1, [0.17, 0.12]], lid: [0.62, 0.8],
  },
  // The family crossover.
  cross: {
    long: 4.5, wide: 1.84, high: 1.68, wheel: 0.355, axles: [1.34, -1.321], sill: 0.31, belt: 1.09, rim: 3, lips: true, gap: 0.05, model: 'jeep', dress: 'dark',
    top: [[-2.25, 1.02], [-2.14, 1.13], [-1.5, 1.15], [-0.8, 1.12], [0, 1.09], [1.1, 1.1], [1.55, 1.05], [1.95, 0.96], [2.14, 0.86], [2.25, 0.74]],
    nose: [[0.3, 0.1], [0.45, 0.0], [0.62, 0.0], [0.78, 0.05], [0.95, 0.16], [1.1, 0.28]],
    tail: [[0.3, 0.12], [0.5, 0.0], [0.75, 0.03], [1.0, 0.07], [1.15, 0.12]],
    front: [0.66, 2.3], rear: [0.52, 2.5],
    cabin: { screen: [[1.3, 1.095], [0.36, 1.6]], back: [[-2.02, 1.14], [-1.62, 1.565]], roof: [[-0.8, 1.665], [-0.2, 1.68]], lean: 0.75, posts: [[0, 0.1, 'paint'], [0.1, 0.24, 'glass'], [0.24, 0.29, 'paint'], [0.29, 0.56, 'glass'], [0.56, 0.6, 'black'], [0.6, 0.92, 'glass'], [0.92, 1, 'paint']] },
    lamp: [0.46, 0.58, 0.76, 0.85, 0.82, 0.95], rearLamp: [0.5, 0.36, 0.86, 1.08, 0.92, 1.1], grille: [0.42, 0.66, 0.84, 3, 1, 0.45], clear: true, plate: [0.56, 0.84],
    doors: [[1.08, 1.08], [-0.02, -0.02], [-0.92, -1.1, 0.74]], handles: [[0.12, 0.97], [-0.9, 0.99]], lid: [0.62, 0.76], fog: [0.56, 0.5, 0.18], mouth: [0, 0.44], rails: [0.2, -1.4],
  },
  // The big jeep, white or black.
  prado: {
    long: 4.82, wide: 1.9, high: 1.87, wheel: 0.392, axles: [1.436, -1.415], sill: 0.42, belt: 1.2, rim: 1, lips: true, gap: 0.06, tyre: 0.24, model: 'jeep', rims: 'saloon',
    top: [[-2.41, 1.12], [-2.34, 1.22], [-1.6, 1.24], [-0.8, 1.22], [0, 1.2], [1.0, 1.21], [1.5, 1.18], [2.05, 1.12], [2.3, 1.03], [2.41, 0.93]],
    nose: [[0.4, 0.14], [0.58, 0.0], [0.76, 0.0], [0.88, 0.05], [1.05, 0.1], [1.2, 0.2]],
    tail: [[0.4, 0.14], [0.58, 0.0], [0.78, 0.04], [1.1, 0.06], [1.24, 0.09]],
    front: [0.5, 2.5], rear: [0.36, 2.7],
    cabin: { screen: [[1.18, 1.205], [0.5, 1.78]], back: [[-2.28, 1.24], [-2.04, 1.76]], roof: [[-0.9, 1.86], [-0.2, 1.87]], lean: 0.785, posts: [[0, 0.06, 'paint'], [0.06, 0.27, 'glass'], [0.27, 0.32, 'black'], [0.32, 0.575, 'glass'], [0.575, 0.615, 'black'], [0.615, 0.925, 'glass'], [0.925, 1, 'paint']] },
    lamp: [0.47, 0.42, 0.84, 1.02, 0.86, 1.05], rearLamp: [0.72, 0.2, 0.82, 1.18, 0.82, 1.18], grille: [0.42, 0.8, 1.02, 5, 1, 0.4], clear: true, plate: [0.64, 0.98],
    doors: [[1.0, 1.0], [-0.06, -0.06], [-0.98, -1.12, 0.84]], handles: [[0.1, 1.06], [-0.9, 1.07]], trim: [0.74, 0.05, 0x55585c], lid: [0.66, 0.84], fog: [0.6, 0.6, 0.18], mouth: [0, 0.56], rails: [0.3, -1.8], mirror: [0.16, 0.12, [0.2, 0.17]],
  },
  // The Russian van: as a delivery van with closed sides ...
  gazelle: {
    long: 5.48, wide: 2.02, high: 2.16, wheel: 0.345, axles: [1.62, -1.28], sill: 0.34, belt: 1.2, rim: 4, old: 2, bumper: [0.4, 0.6, 0x3a3d40, 0.46], crown: 0.03, tyre: 0.19,
    top: [[-2.74, 1.16], [-2.68, 1.21], [0, 1.2], [1.0, 1.2], [1.4, 1.14], [1.9, 1.06], [2.45, 0.96], [2.74, 0.86]],
    nose: [[0.3, 0.12], [0.45, 0.02], [0.62, 0.06], [0.85, 0.12], [1.0, 0.24]],
    tail: [[0.3, 0.05], [1.2, 0.02]],
    front: [0.36, 2.6], rear: [0.12, 3],
    cabin: { screen: [[1.62, 1.16], [0.9, 1.98]], back: [[-2.7, 1.2], [-2.6, 2.06]], roof: [[-1.4, 2.14], [0.2, 2.16]], lean: 0.875, seat: 0.985, upright: true, shut: true, posts: [[0, 0.7, 'paint'], [0.7, 0.93, 'glass'], [0.93, 1, 'paint']] },
    lamp: [0.5, 0.06, 0.68, 0.84, 0.68, 0.84], amber: [0.8, 0.2, 0.68, 0.84], rearLamp: [0.86, 0.1, 0.72, 1.1, 0.72, 1.1], grille: [0.44, 0.67, 0.84, 5, 0, 0.42], plate: [0.5, 0.52],
    doors: [[1.4, 1.4], [0.36, 0.36], [-0.72, -0.72]], handles: [[0.5, 1.02], [-0.56, 1.05]], mirror: [0.16, 0.24, [0.17, 0.3]],
  },
  // ... and as the small yellow minibus with a number.
  minibus: {
    long: 5.48, wide: 2.02, high: 2.24, wheel: 0.345, axles: [1.62, -1.28], sill: 0.34, belt: 1.2, rim: 4, old: 2, bumper: [0.4, 0.6, 0x3a3d40, 0.46], crown: 0.03, tyre: 0.19,
    top: [[-2.74, 1.16], [-2.68, 1.21], [0, 1.2], [1.0, 1.2], [1.4, 1.14], [1.9, 1.06], [2.45, 0.96], [2.74, 0.86]],
    nose: [[0.3, 0.12], [0.45, 0.02], [0.62, 0.06], [0.85, 0.12], [1.0, 0.24]],
    tail: [[0.3, 0.05], [1.2, 0.02]],
    front: [0.36, 2.6], rear: [0.12, 3],
    cabin: { screen: [[1.62, 1.16], [0.9, 2.02]], back: [[-2.7, 1.2], [-2.6, 2.14]], roof: [[-1.4, 2.22], [0.2, 2.24]], lean: 0.875, seat: 0.985, upright: true, posts: [[0, 0.045, 'paint'], [0.045, 0.232, 'glass'], [0.232, 0.248, 'black'], [0.248, 0.452, 'glass'], [0.452, 0.468, 'black'], [0.468, 0.672, 'glass'], [0.672, 0.708, 'paint'], [0.708, 0.935, 'glass'], [0.935, 1, 'paint']] },
    lamp: [0.5, 0.06, 0.68, 0.84, 0.68, 0.84], amber: [0.8, 0.2, 0.68, 0.84], rearLamp: [0.86, 0.1, 0.72, 1.1, 0.72, 1.1], grille: [0.44, 0.67, 0.84, 5, 0, 0.42], plate: [0.5, 0.52],
    doors: [[1.4, 1.4], [0.36, 0.36], [-0.72, -0.72]], handles: [[0.5, 1.02], [-0.56, 1.05]], trim: [0.66, 0.045], mirror: [0.16, 0.24, [0.17, 0.3]], number: true,
  },
  // High white delivery van.
  transit: {
    long: 5.7, wide: 2.0, high: 2.5, wheel: 0.35, axles: [1.86, -1.74], sill: 0.32, belt: 1.25, rim: 4, bumper: [0.34, 0.62, 0x35373a, 0.55], crown: 0.03,
    top: [[-2.85, 1.2], [-2.8, 1.26], [0, 1.25], [1.3, 1.25], [1.8, 1.16], [2.3, 1.03], [2.65, 0.9], [2.85, 0.76]],
    nose: [[0.3, 0.12], [0.45, 0.0], [0.65, 0.03], [0.9, 0.14], [1.1, 0.28]],
    tail: [[0.3, 0.05], [1.26, 0.02]],
    front: [0.55, 2.4], rear: [0.12, 3],
    cabin: { screen: [[2.0, 1.2], [1.12, 2.12]], back: [[-2.82, 1.25], [-2.74, 2.42]], roof: [[-1.2, 2.49], [0.3, 2.5], [0.8, 2.36]], lean: 0.875, seat: 0.985, upright: true, shut: true, posts: [[0, 0.72, 'paint'], [0.72, 0.93, 'glass'], [0.93, 1, 'paint']] },
    lamp: [0.52, 0.5, 0.72, 0.86, 0.8, 1.06], rearLamp: [0.86, 0.1, 0.9, 1.4, 0.9, 1.4], grille: [0.48, 0.68, 0.8, 3, 0, 0.45], plate: [0.5, 0.56],
    doors: [[1.7, 1.7], [0.64, 0.64], [-0.62, -0.62]], handles: [[0.78, 1.06], [0.44, 1.08]], trim: [0.62, 0.06], mirror: [0.16, 0.26, [0.18, 0.34], true],
  },
}

// ---------------------------------------------------------------- buses

const bus = (long, wide, high, axles, doors, more = {}) => {
  const n = long / 2,
    from = n - 0.55,
    to = -n + 0.45
  return {
    long, wide, high, wheel: 0.47, axles, sill: 0.3, belt: 1.1, rim: 5, tyre: 0.28, gap: 0.06, inset: 0.05, crown: 0.05, arch: 1,
    section: [[0, 0.965], [0.08, 0.99], [0.3, 1], [0.9, 0.985], [0.965, 0.955], [1, 0.9]],
    rows: [[0, 0.06, 0.24, 0.62, 0.9, 0.965, 1], [0, 0.24, 0.9, 1], [0, 0.24, 0.9, 1]],
    lines: [n - 0.5, n * 0.3, 0, -n * 0.24, -n + 0.6],
    top: [[-n, high - 0.12], [-n + 0.12, high - 0.05], [n - 0.3, high - 0.05], [n, high - 0.16]],
    nose: [[0.3, 0.05], [0.6, 0.0], [1.0, 0.0], [1.9, 0.07], [high, 0.22]], tail: [[0.3, 0.05], [0.8, 0.0], [2.2, 0.02], [high, 0.08]],
    front: [0.32, 2.6], rear: [0.22, 2.8], plate: [0.52, 0.64],
    lamp: [0.78, 0.2, 0.62, 0.8, 0.66, 0.94], rearLamp: [w0(wide) - 0.15, 0.21, 0.86, 1.32],
    // White between a coloured skirt and a coloured roof.
    two: [0.1, 0.9, 0xeceeec],
    bus: {
      band: [1.02, high - 0.42], from, to, dark: true, doors, doorTop: high - 0.44,
      panes: [windows(from, to, []), windows(from, to, doors)],
      screen: [1.0, high - 0.16, 0.34], board: [0.86, high - 0.46, high - 0.2], rear: [1.55, high - 0.3, wide / 2 - 0.12],
      pods: [[n * 0.05, long * 0.42, 0.3, 0.84]], ...more.bus,
    },
    ...more.body,
  }
}
function w0(wide) {
  return wide / 2
}
// Panes of about 1.45 m between the ends, the doors stay free.
function windows(from, to, doors) {
  const list = [],
    walls = [...doors].sort((a, b) => b[0] - a[0])
  let z = from - 0.12
  for (const [a, c] of [...walls, [to + 0.1, to]]) {
    const l = z - a - 0.1
    if (l > 0.4) list.push(...gen(z, z - l, Math.max(1, Math.round(l / 1.45)), 0.09))
    z = c - 0.1
  }
  return list
}
Object.assign(plain, {
  // The new low bus of twelve metres.
  bus12: bus(12, 2.55, 3.02, [3.32, -2.66], [[5.36, 4.16], [0.9, -0.4], [-3.72, -4.96]]),
  // The shorter one on the narrow lines, as on Baghramyan Avenue.
  bus8: bus(8.5, 2.42, 2.94, [2.0, -2.02], [[3.62, 2.72], [0.45, -0.85]]),
  // Trolleybus: single windows with posts between them, its gear on the roof.
  trolley: bus(11.9, 2.5, 3.08, [3.0, -2.86], [[5.3, 4.1], [0.7, -0.6], [-3.95, -5.2]], {
    body: { two: [0.36, 0.9, 0xe9e8e2], section: [[0, 0.97], [0.08, 0.99], [0.3, 1], [0.9, 0.985], [0.965, 0.955], [1, 0.9]], front: [0.22, 2.8], rear: [0.2, 2.8] },
    bus: { dark: false, post: true, band: [1.14, 2.34], pods: [[1.9, 2.6, 0.24, 0.66, 0xc9cac6], [-3.6, 1.7, 0.2, 0.6, 0xc9cac6]], poles: { z: -0.5, y: 5.98, reach: 5.3, x: 0.3 } },
  }),
})

// ---------------------------------------------------------------- the fleet

// The cars of the city as they are drawn in tools/fleet/models, with their measures
// from carFacts.js. "like" is the body made by code that stands in for a car as long
// as its file is not there.
const stands = {
  camry: 'camry', elantra: 'elantra', forte: 'elantra', k5: 'camry', fusion: 'camry', malibu: 'camry',
  song: 'cross', qin: 'elantra', id4: 'cross', model3: 'elantra', modely: 'cross', zeekr: 'camry', l9: 'prado', hongqi: 'camry',
  rav4: 'cross', rx: 'cross', cx5: 'cross', gclass: 'prado',
  astra: 'astra', zafira: 'tiida', w211: 'benzE', w203: 'benzC', tiida: 'tiida', lada07: 'lada07', priora: 'elantra',
  octavia: 'camry', transit: 'transit', gazelle: 'minibus', bus12: 'bus12', bus8: 'bus8', cyber: 'prado',
}
const modelled = (name, more) => ({ model: name, like: plain[stands[name]], ...facts[name], ...more })
export const bodies = {}
for (const name of Object.keys(stands)) if (!['octavia', 'transit', 'gazelle', 'bus12', 'bus8'].includes(name)) bodies[name] = modelled(name)
Object.assign(bodies, {
  // The Niva of niva.js, and the same one as young drivers like it: lifted, on big
  // alloys, with lamps of light diodes.
  niva: { ...plain.niva, facts: plain.niva },
  nivaUp: { ...plain.niva, facts: plain.niva, tuned: { lift: 0.09, wheel: 0.39, wide: 0.02 }, wheel: 0.39, high: 1.755, wide: 1.74 },
  // Those who work: police, ambulance, the minibus with a number, the buses.
  patrol: modelled('octavia', { cap: 0.17 }),
  ambulance: modelled('transit', { cap: 0.2 }),
  minibus: modelled('gazelle', { number: true }),
  bus12: modelled('bus12', { bus: plain.bus12.bus }),
  bus8: modelled('bus8', { bus: plain.bus8.bus }),
  trolley: plain.trolley,
})
for (const [name, b] of Object.entries(bodies)) b.name = name
// A car is as long as it looks, for whoever has to keep a distance.
export const halfOf = (name) => bodies[name].long / 2
export const isBus = (name) => !!bodies[name].bus
