// Tesla Model Y
import { L, with_, K, P, net, round, band, lampCase, bright, drl, red, darkRed, strip, white, reflector, hole, is, saloon, doors, glassRoof, clad } from '../kit.mjs'
const zn = 2.3755, shape = [[1.04, 1.06], [0.2, 1.1], [-0.7, 1.13], [-1.2, 1.16], [-1.62, 1.225], [-1.45, 1.32], [-1.1, 1.44], [-0.7, 1.505], [-0.2, 1.535], [0.15, 1.51], [0.52, 1.395], [0.84, 1.215]]
const m = {
  long: 4.751, wide: 1.921, high: 1.624, wheel: 0.355, axles: [1.525, -1.365], arch: 0.39, sill: 0.3,
  foot: [[-2.37, 0.38], [-2.05, 0.28], [-1.75, 0.23], [-0.9, 0.2], [1.05, 0.195], [1.95, 0.2], [2.37, 0.25]],
  front: [0.72, 2.25], rear: [0.54, 2.5],
  nose: [[0.2, 0.08], [0.28, 0.015], [0.4, 0.0], [0.56, 0.02], [0.7, 0.06], [0.8, 0.13]],
  tail: [[0.24, 0.1], [0.42, 0.02], [0.62, 0.0], [0.8, 0.02], [1.02, 0.07], [1.12, 0.03], [1.2, 0.03]],
  belt: [[-2.2, 1.09], [-1.45, 1.14], [-0.6, 1.115], [0.3, 1.08], [1.04, 1.045], [1.6, 0.97], [2.2, 0.83]],
  waist: [[-2.1, 0.04], [-1.35, 0.0], [-0.4, 0.024], [0.6, 0.022], [1.45, 0.0], [2.1, 0.03]],
  flare: [0.014, 0.018], lean: 0.4, arc: 0.17, cab: [-1.6, 1.05, 0.012],
  creases: [{ line: [[-1.9, 1.02], [-1.0, 0.99], [0, 0.95], [1.2, 0.9]], h: 0.012, up: 0.1, down: 0.2, ends: 0.4 }, { line: [[-0.8, 0.42], [1.0, 0.36]], h: 0.012, up: 0.14, down: 0.1, ends: 0.45 }],
  line: saloon({ zn, front: 0.79, hood: [0.45, 0.76, 0.93], cowl: [1.24, 1.105], head: [0.38, 1.54], peak: [-0.1, 1.624], rear: [-0.8, 1.555], deck: [-1.95, 1.2], end: 1.165, lip: 0.025, bend: [0.02, 0.035], fold: { bonnet: 0.05 } }),
  frontFold: 0.06, rearFold: 0.022, nearF: 0.9, nearR: 0.4, screen: { post: [0.06, 0.055], ends: [0.015, 0.02] }, back: { post: [0.07, 0.11], ends: [0.02, 0.05], corner: 0.09 },
  windows: { shape, trim: 'gloss', edge: 0.013, panes: P.panes(shape, [[-0.12, -0.05, 0.09], [-1.06, -1.1, 0.03]]) },
  rim: { size: 0.73, n: 5, windows: P.rims.twins(5, { spoke: 0.075, gap: 0.12, foot: 0.4, inner: 0.24 }), face: 0x3b3e42, deep: 0x0d0e0f, thick: 0.1, dish: 0.03, side: 0x222426, capLook: 0x2a2c2f, far: 3 },
}
function draw(p) {
  const { F, S, B, fine } = p, lamp = is(lampCase)
  clad(p, { low: 0.31, arch: 0.05, front: false, back: false, up: 0.2 })
  p.wrap(round([F(0.6, 0.69), F(0.74, 0.67), F(0.87, 0.705), S(2.02, 0.76), S(1.76, 0.9), S(1.84, 0.912), S(2.04, 0.875), F(0.8, 0.83), F(0.66, 0.755)], 0.02, 2), lampCase, { fold: false })
  p.wrap(band([F(0.62, 0.7), F(0.74, 0.682), F(0.87, 0.717), S(2.0, 0.773), S(1.82, 0.885)], 0.014), drl, { only: lamp })
  p.front(round([[0.72, 0.72], [0.83, 0.735], [0.83, 0.795], [0.74, 0.77]], 0.015), bright, { only: lamp, uv: true })
  p.front(round([[0, 0.375], [0.5, 0.375], [0.6, 0.335], [0.52, 0.29], [0, 0.28]].map((q, i) => (i && i < 4 ? [...q, 0.02] : [...q, 0])), 0, 2), hole)
  p.wrap([F(0.66, 0.47), F(0.84, 0.49), S(2.02, 0.49), S(2.02, 0.455), F(0.84, 0.445)], with_(L.gloss, { depth: -0.012, wall: L.black }))
  P.plate(p, 'front', 0.5, { off: 0.016 })
  if (fine) for (const [v, y] of [['front', 0.735], ['back', 1.02]]) { const q = p.body.on(p[v === 'front' ? 'F' : 'B'](0, y)[0], y), s = Math.sign(q.n[2]); p.one.box(L.chrome, [0, y, q.p[2] + s * 0.004], [0.018, 0.07, 0.008]); p.one.box(L.chrome, [0, y + 0.03, q.p[2] + s * 0.004], [0.075, 0.014, 0.008]) }
  p.wrap(round([B(0.5, 0.935), B(0.62, 1.03), B(0.8, 1.05), S(-2.05, 1.045), S(-1.8, 1.02), S(-1.9, 0.94), S(-2.05, 0.9), B(0.78, 0.9), B(0.62, 0.905)], 0.012, 2), with_(darkRed, { rgb: 0x2a090b }), { uv: true })
  p.wrap(band([B(0.6, 0.92), B(0.78, 0.915), S(-2.05, 0.92), S(-1.92, 0.955), S(-1.87, 1.0), S(-2.05, 1.025), B(0.78, 1.03)], 0.024), strip, { only: (l) => l.kind === K.tail })
  p.wrap([B(0.6, 0.985), B(0.8, 0.995), B(0.8, 0.95), B(0.6, 0.94)], white, { only: (l) => l.kind === K.tail })
  P.plate(p, 'back', 0.84, { off: 0.002 })
  p.wrap([B(0, 0.5), B(0.62, 0.5), B(0.72, 0.45), S(-1.98, 0.34), S(-1.88, 0.2), B(0.7, 0.2), B(0, 0.2)], with_(L.dull, { depth: -0.004 }))
  p.wrap(band([B(0.42, 0.47), B(0.62, 0.473)], 0.022), reflector)
  p.seam([B(0.62, 1.0), B(0.62, 0.9), B(0.6, 0.72), B(0.54, 0.585), B(0, 0.575)], { from: 'wrap' })
  p.seam([S(-1.8, 0.72), S(-1.98, 0.78), S(-2.1, 0.79)], { from: 'wrap' })
  p.edge(2.1, 1.17); p.seam([F(0, 0.765), F(0.3, 0.76), F(0.55, 0.765), F(0.7, 0.81)], { from: 'wrap' }); p.seam([[1.88, 0.68], [2.02, 0.74]])
  p.side([[1.12, 0.925], [1.24, 0.945], [1.16, 0.98]], with_(L.gloss, { depth: 0.002 }))
  p.top([[0, p.mark('boot').from + 0.16], [0.62, p.mark('boot').from + 0.16], [0.6, p.mark('boot').from + 0.19], [0, p.mark('boot').from + 0.19]], L.gloss, { way: true })
  glassRoof(p, { from: 0.0, to: 0.0, side: 0.1 })
  doors(p, [[1.01, 1.055], [1.05, 0.9], [1.04, 0.6], [0.98, 0.32]], [[-0.09, 1.1], [-0.11, 0.7], [-0.07, 0.32]], [[-1.16, 1.15], [-1.12, 1.0], [-1.02, 0.84], [-0.9, 0.6], [-0.84, 0.32]], null)
  P.handle(p, 0.06, 0.99, { flush: true, long: 0.2, high: 0.028, look: L.dull }); P.handle(p, -0.88, 1.015, { flush: true, long: 0.2, high: 0.028, look: L.dull })
  P.mirror(p, 0.88, 1.15); P.wipers(p)
}
export default { m, draw }
