// GAZelle, the marshrutka of the outer districts
import { L, with_, K, P, net, round, band, lampCase, bright, amber, red, white, hole, is, tall, doors, clad } from '../kit.mjs'
const zn = 2.74
const m = {
  long: 5.48, wide: 2.0, high: 2.2, wheel: 0.345, axles: [1.7, -1.2], arch: 0.41, sill: 0.42,
  foot: [[-2.74, 0.55], [-2.2, 0.48], [-1.7, 0.42], [1.2, 0.4], [2.2, 0.42], [2.74, 0.42]],
  front: [0.5, 2.6], rear: [0.16, 3.4],
  section: [[0, 0.04], [0.15, 0.015], [0.45, 0.0], [0.8, 0.004], [1, 0.02]],
  nose: [[0.38, 0.05], [0.46, 0.0], [0.72, 0.0], [0.78, 0.05], [0.95, 0.07], [1.1, 0.13]],
  tail: [[0.5, 0.02], [0.66, 0.0], [1.2, 0.01], [2.0, 0.07], [2.15, 0.1]],
  belt: [[-2.7, 1.3], [-0.5, 1.3], [1.2, 1.28], [1.8, 1.18], [2.7, 1.0]], waist: [[-2.6, 0.02], [-1.5, 0.0], [1.4, 0.0], [2.0, 0.02], [2.7, 0.06]],
  flare: [0.02, 0.0], lean: 0.13, arc: 0.06, cab: [-3, 1.4, 0.006], creases: [],
  line: tall({ zn, front: 1.09, cowl: [1.76, 1.375], head: [0.98, 2.0], peak: [-0.4, 2.185], end: [-2.6, 2.13], bend: 0.02, drop: { roof: 0.05 }, bow: { roof: [-0.06, 0.02] }, fold: { roof: 0.09 } }),
  frontFold: 0.03, rearFold: 0.05, nearF: 0.7, nearR: 0.25, screen: { post: [0.07, 0.06], ends: [0.03, 0.05] },
  rim: { size: 0.6, n: 6, windows: P.rims.holes(6, { r: 0.42, size: 0.07 }), face: 0x8f9397, deep: 0x1a1b1d, thick: 0.08, dish: 0.09, stand: 0.45, far: 4 },
}
function draw(p) {
  const { F, S, B, fine, half } = p, clear = with_(lampCase, { rgb: 0x7b8188 }), inn = is(clear), grey = with_(L.dull, { rgb: 0x3b3f43, depth: 0.008 })
  p.wrap(round([F(0.5, 0.86), F(0.68, 0.84), F(0.88, 0.86), S(2.2, 0.93), S(2.16, 1.02), F(0.86, 1.085), F(0.66, 1.06), F(0.52, 0.97)], 0.04, 2), clear, { fold: false }); P.bowl(p, 'front', 0.66, 0.945, 0.055, { only: inn, ring: 0.008 }); P.bowl(p, 'front', 0.82, 0.965, 0.045, { only: inn, ring: 0.008 })
  p.front(round([[0, 1.03], [0.38, 1.025, 0.03], [0.44, 0.96, 0.02], [0.36, 0.835, 0.03], [0, 0.825]], 0, 2), with_(L.chrome, { depth: 0.008 })); p.front(round([[0, 1.01], [0.36, 1.005, 0.02], [0.41, 0.955, 0.02], [0.34, 0.855, 0.02], [0, 0.845]], 0, 2), net(2, 120, -0.02)); P.badge(p, 'front', 0.95, 0.045, { back: with_(L.gloss, { rgb: 0x24489a }) })
  p.wrap([F(0, 0.775), F(0.5, 0.775), F(0.86, 0.77), S(2.1, 0.76), S(2.1, 0.4), S(2.3, 0.36), F(0.5, 0.36), F(0, 0.36)], grey, { fold: false }); p.front(round([[0, 0.55], [0.36, 0.55], [0.42, 0.44], [0, 0.44]], 0.01), hole); p.front(round([[0.5, 0.6], [0.8, 0.61], [0.8, 0.52], [0.54, 0.51]], 0.01), net(0, 40, -0.02)); P.plate(p, 'front', 0.6, { off: 0.024 })
  // The round grey arches.
  for (const k of [0, 1]) p.draw([...Array.from({ length: 15 }, (_, i) => { const a = -0.1 + (i / 14) * (Math.PI + 0.2); return S(m.axles[k] + Math.cos(a) * 0.475, m.wheel + Math.sin(a) * 0.475) }), ...Array.from({ length: 15 }, (_, i) => { const a = Math.PI + 0.1 - (i / 14) * (Math.PI + 0.2); return S(m.axles[k] + Math.cos(a) * 0.412, m.wheel + Math.sin(a) * 0.412) })], grey, { fold: false })
  P.window(p, [[1.42, 1.32], [1.34, 1.42], [0.92, 1.85], [0.38, 1.88], [0.38, 1.32]]); if (fine) p.side([[1.0, 1.3], [0.965, 1.3], [0.965, 1.86], [1.0, 1.82]], L.gloss, { only: (l) => l.kind === K.glass })
  P.window(p, [[0.2, 1.34], [0.2, 1.88], [-0.72, 1.88], [-0.72, 1.34]]); P.window(p, [[-0.98, 1.34], [-0.98, 1.88], [-1.86, 1.88], [-1.86, 1.34]]); P.window(p, [[-2.04, 1.34], [-2.04, 1.88], [-2.5, 1.87], [-2.5, 1.34]]); P.window(p, [[0.08, 1.36], [0.72, 1.36], [0.7, 1.86], [0.08, 1.86]], { from: 'back' })
  p.wrap(round([B(0.82, 0.8), B(0.93, 0.8), B(0.92, 1.15), B(0.82, 1.15)], 0.012), red, { uv: true }); p.back([[0.8, 0.94], [0.95, 0.94], [0.95, 0.9], [0.8, 0.9]], white, { only: (l) => l.kind === K.tail }); p.back([[0.8, 1.06], [0.95, 1.06], [0.95, 1.0], [0.8, 1.0]], with_(red, { kind: K.blink, rgb: 0xc7702a }), { only: (l) => l.kind === K.tail })
  p.seam([[0, 0.62], [0, 2.02]], { from: 'back' }); p.seam([[0.79, 0.62], [0.79, 2.0]], { from: 'back' }); P.plate(p, 'back', 0.95, { x: 0, off: 0.006 }); half.box(grey, [0.46, 0.55, -zn - 0.01], [0.92, 0.12, 0.09])
  p.edge(3, 1.62); doors(p, [[1.5, 1.28], [1.56, 1.1], [1.46, 0.9], [1.24, 0.62], [1.2, 0.44]], [[0.3, 1.95], [0.3, 1.0], [0.3, 0.44]], [[-0.84, 1.95], [-0.84, 1.0], [-0.84, 0.44]], [[1.2, 0.44], [-0.76, 0.44]], { handles: [[0.42, 1.12], [0.18, 1.12]], long: 0.14, look: L.dull }); p.seam([[1.5, 1.28], [1.02, 1.9], [0.3, 1.95], [-0.84, 1.95]])
  P.strip(p, -0.95, -2.0, 1.17, 1.17, 0, { h: 0.03 }); p.seam([[2.0, 0.84], [1.3, 0.86], [-2.7, 0.88]], { w: 0.01, look: L.gap }); p.seam([[1.4, 1.26], [-2.7, 1.28]], { w: 0.006 })
  if (fine) for (const z of [0.6, -0.2, -1.0, -1.8]) p.seam([[0, z], [0.6, z], [0.86, z]], { from: 'top', w: 0.02, look: with_(L.dull, { rgb: 0x9da1a5 }) })
  half.box(L.dull, [0.92, 0.36, -0.28], [0.22, 0.04, 0.8]); P.mirror(p, 1.18, 1.42, { size: [0.17, 0.3, 0.11], out: 0.12 }); P.wipers(p, { arms: [[-0.6, 0.06, 0.6], [0.12, 0.78, 0.5]] })
}
export default { m, draw }
