// Mercedes-Benz E-Class (W211)
import { L, with_, K, P, net, round, band, lampCase, bright, amber, red, darkRed, white, reflector, hole, is, saloon, doors, flap } from '../kit.mjs'
const zn = 2.409, shape = [[0.98, 0.925], [0.2, 0.95], [-0.6, 0.965], [-1.1, 0.975], [-1.34, 1.0], [-1.18, 1.14], [-0.95, 1.255], [-0.65, 1.325], [-0.25, 1.355], [0.08, 1.335], [0.44, 1.23], [0.74, 1.085]]
const m = {
  long: 4.818, wide: 1.822, high: 1.452, wheel: 0.327, axles: [1.569, -1.285], arch: 0.365, sill: 0.25,
  foot: [[-2.4, 0.32], [-2.05, 0.25], [-1.68, 0.21], [-0.9, 0.185], [1.1, 0.18], [2.05, 0.19], [2.4, 0.2]],
  front: [0.62, 2.35], rear: [0.52, 2.6],
  nose: [[0.17, 0.1], [0.26, 0.02], [0.42, 0.0], [0.5, 0.01], [0.6, 0.04], [0.76, 0.12]],
  tail: [[0.2, 0.1], [0.38, 0.01], [0.54, 0.0], [0.66, 0.03], [0.9, 0.06], [1.02, 0.05], [1.08, 0.06]],
  belt: [[-2.3, 0.96], [-1.4, 0.98], [-0.6, 0.955], [0.3, 0.935], [0.98, 0.91], [1.6, 0.85], [2.3, 0.72]],
  waist: [[-2.2, 0.055], [-1.3, 0.0], [-0.4, 0.016], [0.6, 0.014], [1.5, 0.0], [2.2, 0.045]],
  flare: [0.012, 0.012], lean: 0.42, arc: 0.18, cab: [-1.35, 0.98, 0.01],
  creases: [{ line: [[-0.8, 0.32], [1.0, 0.31]], h: 0.012, up: 0.12, down: 0.08, ends: 0.3 }],
  line: saloon({ zn, front: 0.745, cowl: [1.02, 0.985], head: [0.3, 1.375], peak: [-0.25, 1.452], rear: [-1.0, 1.37], deck: [-1.68, 1.06], end: 1.02, lip: 0.01, bend: [0.014, 0.02] }),
  frontFold: 0.03, rearFold: 0.028, nearF: 0.85, nearR: 0.45, screen: { post: [0.06, 0.055], ends: [0.02, 0.03] }, back: { post: [0.07, 0.08], ends: [0.03, 0.04], corner: 0.06 },
  windows: { shape, trim: 'rubber', edge: 0.01, panes: P.panes(shape, [[-0.2, -0.16, 0.09], [-0.92, -0.99, 0.03]]) },
  rim: { size: 0.68, n: 7, windows: P.rims.spokes(7, { inner: 0.2, outer: 0.63, foot: 0.13, head: 0.16 }), face: 0xb3b7bb, deep: 0x17181a, thick: 0.1, dish: 0.04, far: 3 },
}
export const oval = (x, y, rx, ry, turn = 0, n = 18) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; return [x + X * Math.cos(turn) - Y * Math.sin(turn), y + X * Math.sin(turn) + Y * Math.cos(turn)] })
function draw(p) {
  const { F, S, B, fine } = p, clear = with_(lampCase, { rgb: 0x7b8188 }), inn = is(clear), n = fine ? 20 : 10
  p.front(oval(0.688, 0.635, 0.125, 0.104, 0.35, n), clear, { fold: false }); p.front(oval(0.482, 0.598, 0.078, 0.076, 0.3, n), clear, { fold: false })
  P.bowl(p, 'front', 0.68, 0.625, 0.05, { only: inn, ring: 0.01 }); P.bowl(p, 'front', 0.485, 0.598, 0.042, { only: inn, ring: 0.01 }); p.front(oval(0.72, 0.705, 0.075, 0.02, 0.2, 12), with_(amber, { rgb: 0xc5a27a }), { only: inn })
  p.front(round([[0, 0.735], [0.29, 0.725, 0.03], [0.35, 0.69, 0.03], [0.3, 0.535, 0.03], [0, 0.52]], 0, 3), with_(L.chrome, { depth: 0.012 })); p.front(round([[0, 0.71], [0.27, 0.7, 0.02], [0.315, 0.675, 0.02], [0.28, 0.555, 0.02], [0, 0.543]], 0, 2), net(0, 40, -0.03))
  if (fine) p.one.box(L.chrome, [0, 0.625, p.body.skin(0, 0.62)[2] - 0.004], [0.012, 0.165, 0.02], { rx: -0.28 })
  P.mascot(p, 2.18)
  p.seam([F(0, 0.5), F(0.3, 0.505), F(0.42, 0.49), F(0.84, 0.51), S(1.96, 0.53)], { from: 'wrap' }); p.wrap(band([F(0.3, 0.455), F(0.6, 0.46), F(0.84, 0.462), S(1.98, 0.465)], 0.022), with_(L.paint, { depth: 0.012 }))
  p.front(round([[0, 0.345], [0.38, 0.345], [0.44, 0.31], [0.38, 0.265], [0, 0.26]].map((q, i) => (i && i < 4 ? [...q, 0.015] : [...q, 0])), 0, 2), net(1, 30, -0.028)); p.wrap(round([F(0.5, 0.35), F(0.76, 0.36), F(0.8, 0.31), F(0.52, 0.29)], 0.02), hole); P.bowl(p, 'front', 0.7, 0.327, 0.03, { ry: 0.026, only: is(hole) })
  P.plate(p, 'front', 0.42, { off: 0.018 })
  p.wrap(round([B(0.46, 0.665), B(0.68, 0.66), S(-2.18, 0.665), S(-2.0, 0.78), S(-1.98, 0.9), S(-2.08, 0.975), B(0.76, 0.985), B(0.62, 0.9), B(0.52, 0.76)], 0.02, 2), red, { uv: true }); p.wrap(round([B(0.58, 0.79), B(0.8, 0.8), S(-2.1, 0.83), B(0.78, 0.87), B(0.66, 0.86)], 0.015), white, { only: (l) => l.kind === K.tail })
  if (!fine) p.back([[0.5, 0.75], [0.7, 0.75], [0.7, 0.9], [0.6, 0.9]], red, { only: (l) => l.kind === K.tail })
  p.back(round([[0, 0.88], [0.34, 0.875], [0.37, 0.72], [0.3, 0.69], [0, 0.69]], 0.02), with_(L.paint, { depth: -0.012 })); p.back([[0, 0.882], [0.36, 0.877], [0.36, 0.862], [0, 0.867]], with_(L.chrome, { depth: 0.006 })); P.plate(p, 'back', 0.785, { off: 0 }); P.badge(p, 'back', 0.96, 0.036, { back: L.gloss }); p.back([[0, 1.02], [0.14, 1.02], [0.14, 1.008], [0, 1.008]], darkRed)
  p.seam([B(0.62, 0.96), B(0.5, 0.74), B(0.44, 0.64), B(0, 0.625)], { from: 'wrap' }); p.seam([S(-1.68, 0.62), S(-1.9, 0.645), B(0.8, 0.645), B(0.45, 0.635)], { from: 'wrap' }); p.wrap(band([B(0.0, 0.5), B(0.6, 0.5), B(0.86, 0.505), S(-1.9, 0.51)], 0.02), with_(L.paint, { depth: 0.012 }))
  p.edge(2.2, 1.0); P.strip(p, 1.05, -0.12, 0.49, 0.5, 0, { h: 0.04, look: L.paint }); P.strip(p, -0.2, -0.86, 0.5, 0.505, 0, { h: 0.04, look: L.paint })
  doors(p, [[0.98, 0.92], [1.04, 0.75], [1.04, 0.45], [0.99, 0.27]], [[-0.18, 0.955], [-0.19, 0.6], [-0.16, 0.27]], [[-1.12, 0.975], [-1.1, 0.85], [-0.98, 0.7], [-0.86, 0.5], [-0.8, 0.27]], [[0.99, 0.27], [-0.8, 0.27]], { handles: [[0.0, 0.835], [-0.94, 0.855]] })
  flap(p, -1.6, 0.87); P.mirror(p, 0.78, 1.0, { size: [0.2, 0.115, 0.11], lower: L.paint }); P.wipers(p); P.antenna(p, -0.92, { long: 0.07, lean: 0.3 })
}
export default { m, draw }
