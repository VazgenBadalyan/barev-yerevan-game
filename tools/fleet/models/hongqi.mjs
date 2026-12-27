// Hongqi E-QM5, the car of most new taxis
import { L, with_, K, P, net, round, band, lampCase, bright, drl, amber, red, darkRed, strip, white, reflector, hole, is, saloon, doors, flap } from '../kit.mjs'
const zn = 2.52, shape = [[1.12, 1.0], [0.2, 1.045], [-0.75, 1.075], [-1.3, 1.1], [-1.72, 1.135], [-1.56, 1.2], [-1.2, 1.36], [-0.85, 1.445], [-0.4, 1.485], [0.08, 1.47], [0.5, 1.37], [0.86, 1.19]]
const m = {
  long: 5.04, wide: 1.91, high: 1.569, wheel: 0.35, axles: [1.56, -1.43], arch: 0.388, sill: 0.28,
  foot: [[-2.52, 0.34], [-2.2, 0.26], [-1.85, 0.23], [-1.0, 0.2], [1.1, 0.195], [2.1, 0.2], [2.52, 0.22]],
  front: [0.72, 2.3], rear: [0.52, 2.6],
  nose: [[0.18, 0.08], [0.26, 0.01], [0.38, 0.0], [0.55, 0.02], [0.7, 0.05], [0.82, 0.12]],
  tail: [[0.22, 0.09], [0.4, 0.0], [0.55, 0.005], [0.75, 0.05], [0.95, 0.09], [1.08, 0.05], [1.16, 0.05]],
  belt: [[-2.35, 1.05], [-1.6, 1.09], [-0.7, 1.062], [0.3, 1.028], [1.12, 0.985], [1.7, 0.92], [2.4, 0.8]],
  waist: [[-2.3, 0.05], [-1.5, 0.0], [-0.4, 0.024], [0.7, 0.022], [1.5, 0.0], [2.3, 0.04]],
  flare: [0.016, 0.02], lean: 0.42, arc: 0.17, cab: [-1.7, 1.12, 0.012],
  creases: [{ line: [[-2.2, 0.99], [-1.3, 0.97], [0, 0.92], [1.1, 0.86]], h: 0.014, up: 0.1, down: 0.2, ends: 0.4 }, { line: [[-0.9, 0.41], [1.0, 0.33]], h: 0.012, up: 0.14, down: 0.1, ends: 0.45 }],
  line: saloon({ zn, front: 0.8, cowl: [1.26, 1.075], head: [0.42, 1.475], peak: [-0.25, 1.569], rear: [-1.12, 1.475], deck: [-1.98, 1.175], end: 1.14, lip: 0.015, bend: [0.014, 0.016] }),
  frontFold: 0.045, rearFold: 0.03, nearF: 0.95, nearR: 0.45, screen: { post: [0.06, 0.055], ends: [0.02, 0.03] }, back: { post: [0.06, 0.08], ends: [0.03, 0.05] },
  windows: { shape, trim: 'chrome', edge: 0.013, panes: P.panes(shape, [[-0.16, -0.06, 0.09], [-1.08, -1.13, 0.04]]).slice(0, 3) },
  rim: { size: 0.7, n: 10, windows: P.rims.spokes(10, { inner: 0.24, outer: 0.66, foot: 0.09, head: 0.13 }), face: 0xa2a6ab, deep: 0x121315, thick: 0.13, dish: 0.05, far: 3 },
}
function draw(p) {
  const { F, S, B, fine } = p, slim = with_(lampCase, { rgb: 0x35393e })
  // Slim lamps within a black bow that runs down beside the grille.
  p.wrap(band([F(0.56, 0.4), F(0.58, 0.5), F(0.64, 0.6), F(0.78, 0.67), F(0.86, 0.72), S(1.98, 0.8), S(1.84, 0.87), S(1.9, 0.89), S(2.1, 0.87)], 0.022), with_(L.gloss, { depth: 0.002 }), { fold: false })
  p.wrap([F(0.6, 0.7), F(0.74, 0.71), F(0.86, 0.755), S(1.98, 0.815), S(1.9, 0.87), S(2.05, 0.862), F(0.84, 0.80), F(0.74, 0.75)], slim, { fold: false })
  p.wrap([F(0.63, 0.712), F(0.75, 0.723), F(0.85, 0.765), S(2.0, 0.825), S(1.95, 0.84), F(0.84, 0.784), F(0.74, 0.738)], with_(drl, { depth: -0.006 }), { only: is(slim) })
  for (const x of [0.055, 0.125, 0.195, 0.265, 0.335, 0.405, 0.475]) p.front(round([[x, 0.42 - x * 0.05], [x + 0.02, 0.42 - x * 0.05], [x + 0.03, 0.655 - x * 0.05], [x + 0.008, 0.66 - x * 0.05]], 0.008, 2), with_(L.chrome, { depth: -0.012, wall: L.black }))
  // Rounded black pods with the main lights.
  const pod = with_(L.gloss, { depth: -0.012, wall: L.black })
  p.wrap(round([F(0.64, 0.4), F(0.7, 0.56), F(0.84, 0.6), S(2.0, 0.59), S(2.05, 0.42), F(0.86, 0.35), F(0.7, 0.34)], 0.05, 3), pod)
  P.bowl(p, 'front', 0.79, 0.52, 0.042, { only: is(pod), ring: 0.01 })
  p.wrap(band([F(0.68, 0.46), F(0.71, 0.4), F(0.82, 0.4), S(2.08, 0.44)], 0.01), with_(L.chrome, { depth: -0.004 }), { only: is(pod) })
  p.front([[0, 0.375], [0.3, 0.375], [0.44, 0.35], [0.6, 0.325], [0.72, 0.29], [0.6, 0.225], [0, 0.215]], hole)
  p.front([[0, 0.295], [0.4, 0.295], [0.7, 0.297], [0.7, 0.283], [0.4, 0.278], [0, 0.278]], with_(L.chrome, { depth: -0.004 }), { only: is(hole) })
  P.plate(p, 'front', 0.42, { off: 0.024 })
  // The bright line along the bonnet.
  p.seam([[0, 2.25], [0, 1.75]], { from: 'top', w: 0.016, look: L.chrome, lift: 0.006 })
  if (fine) p.one.box(L.chrome, [0, p.body.top(0, p.body.T(0, 1.98)[1])[1] + 0.006, 1.98], [0.01, 0.014, 0.5], { rx: 0.1 })
  // Lamps like a T: a line along the lid and a deep hook at the corner.
  const lamp = (l) => l.kind === K.tail
  p.wrap([B(0.28, 1.035), B(0.5, 1.045), B(0.8, 1.055), S(-2.1, 1.05), S(-1.96, 1.015), S(-2.08, 0.95), S(-2.17, 0.84), S(-2.2, 0.72), B(0.8, 0.655), B(0.66, 0.65), B(0.62, 0.7), B(0.6, 0.85), B(0.56, 0.965), B(0.3, 1.01)], darkRed, { uv: true })
  p.wrap([B(0.62, 0.95), B(0.76, 0.98), B(0.78, 0.78), B(0.74, 0.69), B(0.655, 0.685)], with_(L.gloss, { depth: 0.002 }), { only: lamp })
  p.wrap(band([B(0.3, 1.025), B(0.55, 1.026), B(0.82, 1.03), S(-2.06, 1.02)], 0.016), strip, { only: lamp })
  p.wrap(band([S(-2.0, 1.02), S(-2.12, 0.92), S(-2.2, 0.78), B(0.82, 0.69), B(0.7, 0.665)], 0.022), strip, { only: lamp })
  P.plate(p, 'back', 0.84, { off: 0.002 })
  p.wrap([B(0, 0.47), B(0.6, 0.475), S(-2.2, 0.5), S(-2.05, 0.47), S(-1.92, 0.3), B(0.7, 0.26), B(0, 0.26)], with_(L.gloss, { rgb: 0x0c0d0e, depth: -0.006 }))
  p.wrap([B(0, 0.465), B(0.6, 0.47), S(-2.2, 0.495), S(-2.2, 0.48), B(0.6, 0.453), B(0, 0.45)], with_(L.chrome, { depth: 0.002 }))
  p.wrap(band([S(-2.0, 0.66), S(-2.1, 0.6), S(-2.14, 0.52)], 0.014), reflector)
  p.seam([B(0.62, 0.68), B(0.6, 0.62), B(0.5, 0.585), B(0, 0.575)], { from: 'wrap' })
  p.seam([S(-1.84, 0.64), S(-2.0, 0.7), S(-2.16, 0.7)], { from: 'wrap' })
  p.edge(3, 1.2)
  // A dark lower edge with a bright line.
  p.side([[1.12, 0.27], [1.0, 0.31], [-0.9, 0.31], [-1.0, 0.27], [-1.0, 0.1], [1.12, 0.1]], with_(L.dull, { depth: -0.004 }))
  p.seam([[0.98, 0.318], [-0.92, 0.318]], { w: 0.012, look: L.chrome })
  doors(p, [[1.07, 0.99], [1.12, 0.85], [1.1, 0.5], [1.04, 0.31]], [[-0.12, 1.05], [-0.14, 0.7], [-0.1, 0.31]], [[-1.2, 1.1], [-1.16, 0.95], [-1.06, 0.76], [-0.96, 0.55], [-0.9, 0.31]], null, { handles: [[0.05, 0.94], [-0.94, 0.965]] })
  flap(p, 1.32, 0.88); P.mirror(p, 0.92, 1.1); P.wipers(p); P.fin(p, -1.06)
}
export default { m, draw }
