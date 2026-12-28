// The cars of tools/street-cars.mjs, in metres. x is to the side, y up, z to the
// nose. They are invented: each is a type and an age of car, with its own grille,
// lamps, creases and wheels. Keep makers' names, badges and signature shapes out.
import { box, circle, curve, flowing, grown, rounded } from './street-car-shapes.mjs'

// The big European saloon of the late nineties that half of Yerevan drove: a soft,
// rounded body, an arched roof, a bonnet that falls to a low nose and a short boot.
function saloon90() {
  const edge = curve([[-2.4, 0.845], [-2.25, 0.895], [-1.7, 0.925], [-0.8, 0.915], [0.3, 0.885], [1.0, 0.852], [1.6, 0.812], [2.1, 0.75], [2.4, 0.722]])
  const side = curve([[0.17, -0.065], [0.25, -0.028], [0.4, -0.004], [0.56, 0.004], [0.68, -0.004], [0.78, -0.022], [0.87, -0.05], [0.93, -0.078]])
  const nose = curve([[0.17, -0.09], [0.24, -0.025], [0.36, 0], [0.46, -0.004], [0.515, -0.03], [0.55, -0.045], [0.63, -0.07], [0.69, -0.1], [0.73, -0.14]])
  const tail = curve([[0.17, -0.12], [0.26, -0.03], [0.4, 0], [0.54, -0.006], [0.58, -0.042], [0.7, -0.054], [0.8, -0.075], [0.86, -0.115]])
  const grille = rounded([[-0.3, 0.527], [0.3, 0.527], [0.395, 0.69], [-0.395, 0.69]], 0.035, 6)
  const rearLamp = rounded([[0.5, 0.655, 0.03], [1.12, 0.64, 0.05], [1.16, 0.8, 0.07], [0.6, 0.828, 0.05]], 0.04, 5)
  const daylight = rounded([[0.76, 0.93, 0.03], [0.2, 1.355, 0.22], [-0.86, 1.352, 0.28], [-1.36, 0.965, 0.07]], 0.05, 8)
  const all = ['body front', 'body side'], back = ['body rear', 'body side']
  const inner = grown(daylight, -0.013)
  return {
    key: 'saloon90', name: 'late nineties saloon', mass: 1540, roof: 1.44, half: 2.4,
    stance: [0.768, 0.318, 1.5, -1.33], arch: 0.358, plates: [0.735, 0.39],
    wheel: { r: 0.318, width: 0.215, rim: 0.212, spokes: 7, spoke: [0.03, 0.04], dish: 0.024 },
    hidden: rounded([[-0.62, 0.7], [0.62, 0.7], [0.6, -1.5], [-0.6, -1.5]], 0.1),
    body: {
      length: (s) => s * 2.4, front: { reach: 0.42, narrow: 0.17, bow: 0.3, sharp: 2.9 }, rear: { reach: 0.42, narrow: 0.15, bow: 0.21, sharp: 3.2 },
      width: curve([[-2.4, 0.86], [-1.3, 0.895], [0, 0.902], [1.4, 0.893], [2.4, 0.86]]), side: (y) => side(y), push: (s, y) => (s > 0 ? nose : tail)(y),
      bottom: curve([[-2.4, 0.27], [-1.8, 0.205], [0, 0.18], [1.9, 0.185], [2.4, 0.2]]), edge,
      crown: (z, a, b) => { const e = Math.min(1, (1 - Math.abs(b)) / 0.3); return (z > 0 ? 0.062 : 0.045) * (1 - a ** 3.4) * e * (2 - e) + (z > 0.7 ? 0.013 * Math.exp(-(((a - 0.5 + 0.06 * (z - 0.7)) / 0.1) ** 2)) * Math.sin(Math.PI * Math.min(1, (z - 0.7) / 1.65)) : 0) },
      levels: [0, 0.04, 0.09, 0.15, 0.22, 0.3, 0.38, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.94, 0.97, 1], coarse: [0, 0.12, 0.42, 0.56, 0.7, 0.86, 1], across: 18,
    },
    cabin: {
      length: (s, v) => (s > 0 ? 1.12 - 0.84 * v - 0.12 * v ** 8 + 0.05 * Math.sin(Math.PI * v) : -1.8 + 0.72 * v + 0.16 * v ** 7 - 0.055 * Math.sin(Math.PI * v)),
      front: { reach: 0.34, narrow: 0.06, bow: 0.2, bowTop: 0.03, sharp: 2.4 }, rear: { reach: 0.4, narrow: 0.09, bow: 0.2, bowTop: 0.05, sharp: 2.5 },
      width: () => 0.785, side: (y, v) => -0.16 * v ** 1.35 - 0.03 * v ** 9, push: () => 0, bottom: () => 0.83, edge: curve([[-1.25, 1.33], [-0.9, 1.372], [-0.3, 1.402], [0.1, 1.385], [0.3, 1.355]]),
      crown: (z, a, b) => 0.04 * (1 - a ** 3) * (1 - Math.abs(b) ** 3), across: 14, along: 20,
      levels: [0, 0.1, 0.2, 0.32, 0.44, 0.56, 0.67, 0.77, 0.85, 0.91, 0.96, 1], coarse: [0, 0.45, 0.8, 0.93, 1],
    },
    cuts: [
      // Bumpers: a wide lower intake, fog lamps and a slim strip in the crease.
      { from: 'body front', view: 'front', shape: rounded([[-0.5, 0.225], [0.5, 0.225], [0.44, 0.318], [-0.44, 0.318]], 0.04), to: 'trim_matte', deep: 0.035 },
      { from: all, view: 'front', shape: rounded([[0.6, 0.235], [0.88, 0.25], [0.86, 0.322], [0.56, 0.318]], 0.035), to: 'trim_matte fog', deep: 0.025, fine: true },
      { from: 'trim_matte fog', view: 'front', shape: circle(0.7, 0.279, 0.033, 20), to: 'light_front', bowl: 0.01, fine: true },
      { from: all, view: 'front', shape: box(-1, 0.425, 1.27, 0.447), to: 'trim_matte', deep: -0.004 },
      { from: back, view: 'rear', shape: box(-1, 0.485, 1.28, 0.508), to: 'trim_matte', deep: -0.004 },
      { from: back, view: 'rear', shape: rounded([[0.62, 0.35], [0.88, 0.35], [0.88, 0.385], [0.62, 0.385]], 0.01), to: 'lamp_red', deep: -0.003, fine: true },
      { from: 'body rear', view: 'rear', shape: rounded([[-0.5, 0.15], [0.5, 0.15], [0.44, 0.3], [-0.44, 0.3]], 0.03), to: 'trim_matte', deep: 0.02 },
      // Grille: a slim bright frame around level blades.
      { from: 'body front', view: 'front', shape: grown(grille, 0.022), to: 'chrome frame', deep: -0.012, wall: 'chrome' },
      { from: 'chrome frame', view: 'front', shape: grille, to: 'trim_matte grille', deep: 0.03, along: [0, 0, 1], wall: 'trim_gloss' },
      ...[0.555, 0.584, 0.613, 0.642, 0.669].map((y) => ({ from: 'trim_matte grille', view: 'front', shape: box(-0.4, y - 0.005, 0.42, y + 0.005), to: 'chrome', deep: -0.022, along: [0, 0, 1], fine: true, wall: 'trim_gloss' })),
      // Lamps: two round ones a side, each in its own bright ring, set into the wing.
      ...[[0.845, 0.612, 0.079], [0.625, 0.603, 0.063]].flatMap(([x, y, r], i) => [
        { from: all, view: 'front', shape: circle(x, y, r + 0.006, 32), to: 'trim_matte seal' + i, deep: 0.006 },
        { from: 'trim_matte seal' + i, view: 'front', shape: circle(x, y, r, 32), to: 'light_front lens' + i, deep: -0.008 },
        { from: 'light_front lens' + i, view: 'front', shape: circle(x, y, r - 0.007, 32), to: 'chrome bowl' + i, deep: 0.012, bowl: 0.012, fine: true, wall: 'chrome' },
        { from: 'chrome bowl' + i, view: 'front', shape: circle(x, y, r * 0.56, 24), to: 'light_front', deep: -0.012, bowl: -0.008, fine: true, wall: 'trim_gloss' },
      ]),
      { from: all, view: 'front', shape: rounded([[0.985, 0.56], [1.13, 0.575], [1.11, 0.635], [0.985, 0.63]], 0.025), to: 'amber', deep: -0.004, fine: true },
      // Tail lamps lean into the boot; a clear band for reversing and turning.
      { from: back, view: 'rear', shape: grown(rearLamp, 0.005), to: 'trim_matte seal2', deep: 0.004 },
      { from: 'trim_matte seal2', view: 'rear', shape: rearLamp, to: 'lamp_red', deep: -0.006 },
      { from: 'lamp_red', view: 'rear', shape: [[0.57, 0.762], [0.8, 0.752], [0.8, 0.79], [0.585, 0.8]], to: 'chrome', fine: true },
      { from: 'lamp_red', view: 'rear', shape: [[0.8, 0.752], [1.2, 0.735], [1.2, 0.772], [0.8, 0.79]], to: 'amber', fine: true },
      { from: 'body rear', view: 'rear', shape: rounded([[-0.37, 0.655], [0.37, 0.655], [0.35, 0.805], [-0.35, 0.805]], 0.03), to: 'paint plate', deep: 0.014 },
      { from: 'body rear', view: 'rear', shape: rounded([[-0.36, 0.815], [0.36, 0.815], [0.36, 0.828], [-0.36, 0.828]], 0.005), to: 'chrome', deep: -0.006 },
      // Side: strip, doors, bonnet and boot lines.
      { from: 'body side', view: 'side', shape: box(-0.97, 0.475, 1.14, 0.507), to: 'trim_matte', deep: -0.008 },
      { from: 'body side', view: 'side', line: flowing([[1.08, 0.215], [1.1, 0.42], [1.07, 0.62], [0.98, 0.86]]), to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', line: [[-0.12, 0.2], [-0.12, 0.93]], to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', line: flowing([[-0.84, 0.215], [-0.87, 0.4], [-0.99, 0.63], [-1.16, 0.94]]), to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', line: [[-0.84, 0.225], [1.08, 0.225]], to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', line: [[1.86, 0.5], [2.1, 0.5]], to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', line: [[-1.69, 0.565], [-2.2, 0.565]], to: 'trim_matte', fine: true },
      { from: 'body side', view: 'side', shape: rounded([[1.2, 0.585], [1.29, 0.585], [1.29, 0.612], [1.2, 0.612]], 0.01), to: 'amber', deep: -0.005, fine: true },
      { from: 'body top', view: 'top', line: flowing([[0.735, 1.02], [0.72, 1.45], [0.63, 1.9], [0.45, 2.3]]), to: 'trim_matte', fine: true },
      { from: 'body top', view: 'top', line: [[0.7, -1.78], [0.69, -2.3]], to: 'trim_matte', fine: true },
      { from: 'body top', view: 'top', shape: [[-0.68, 0.84], [0.68, 0.84], [0.7, 0.9], [0.55, 1.0], [0.3, 1.07], [-0.3, 1.07], [-0.55, 1.0], [-0.7, 0.9]], to: 'trim_matte', fine: true },
      // Glass, each pane inside a dark edge.
      { from: 'cabin side', view: 'side', shape: daylight, to: 'trim_gloss frame', deep: 0.004 },
      { from: 'trim_gloss frame', view: 'side', shape: inner, to: 'glass pane', deep: 0.005 },
      { from: 'glass pane', view: 'side', shape: [[-0.085, 0.9], [-0.085, 1.4], [-0.15, 1.4], [-0.15, 0.9]], to: 'trim_gloss', deep: -0.005 },
      { from: 'glass pane', view: 'side', shape: [[-0.9, 0.9], [-0.86, 1.4], [-0.89, 1.4], [-0.935, 0.9]], to: 'trim_gloss', deep: -0.005 },
      { from: 'cabin side', view: 'side', shape: box(-1.35, 0.922, 0.78, 0.934), to: 'chrome', deep: -0.003, fine: true },
      { from: 'cabin front', view: 'face', shape: rounded([[-0.9, 0.08], [0.9, 0.08], [0.87, 0.925], [-0.87, 0.925]], 0.06), to: 'trim_gloss screen', deep: 0.003 },
      { from: 'trim_gloss screen', view: 'face', shape: rounded([[-0.875, 0.1], [0.875, 0.1], [0.84, 0.9], [-0.84, 0.9]], 0.06), to: 'glass' },
      { from: 'cabin rear', view: 'face', shape: rounded([[-0.86, 0.12], [0.86, 0.12], [0.82, 0.92], [-0.82, 0.92]], 0.12), to: 'trim_gloss back', deep: 0.003 },
      { from: 'trim_gloss back', view: 'face', shape: rounded([[-0.835, 0.15], [0.835, 0.15], [0.79, 0.89], [-0.79, 0.89]], 0.11), to: 'glass' },
    ],
    parts: (fine) => [
      { to: 'paint', at: [0.93, 0.975, 0.67], size: [0.2, 0.135, 0.11], soft: 0.7, n: 10 },
      { to: 'trim_matte', at: [0.82, 0.93, 0.69], size: [0.14, 0.05, 0.07], soft: 0.5 },
      ...(fine ? [
        { to: 'mirror_glass', at: [0.932, 0.975, 0.614], size: [0.155, 0.1, 0.012], soft: 0.5 },
        ...[0.05, -0.79].map((z) => ({ to: 'paint', at: [0.893, 0.765, z], size: [0.036, 0.032, 0.18], soft: 0.6 })),
        { to: 'chrome', at: [0.55, 0.265, -2.22], size: [0.07, 0.045, 0.16], soft: 0.8 },
      ] : []),
    ],
  }
}
export const designs = [saloon90()]
