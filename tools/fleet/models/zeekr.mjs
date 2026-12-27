// Zeekr 001
import { L, with_, K, P, net, round, band, lampCase, bright, drl, amber, red, darkRed, strip, white, reflector, hole, is, saloon, doors, roof } from '../kit.mjs'
const zn = 2.485, shape = [[1.0, 1.035], [0.2, 1.06], [-0.7, 1.08], [-1.3, 1.105], [-1.62, 1.16], [-1.66, 1.22], [-1.45, 1.32], [-1.1, 1.41], [-0.6, 1.455], [-0.1, 1.455], [0.35, 1.38], [0.72, 1.225]]
const m = {
  long: 4.97, wide: 1.999, high: 1.56, wheel: 0.37, axles: [1.565, -1.44], arch: 0.405, sill: 0.27,
  foot: [[-2.48, 0.36], [-2.15, 0.26], [-1.85, 0.22], [-0.95, 0.19], [1.1, 0.185], [2.05, 0.19], [2.48, 0.23]],
  front: [0.72, 2.3], rear: [0.52, 2.5],
  nose: [[0.2, 0.09], [0.28, 0.01], [0.4, 0.0], [0.6, 0.0], [0.72, 0.05], [0.82, 0.13]],
  tail: [[0.24, 0.1], [0.42, 0.02], [0.62, 0.0], [0.8, 0.03], [1.0, 0.075], [1.08, 0.04], [1.16, 0.04]],
  belt: [[-2.3, 1.07], [-1.5, 1.09], [-0.6, 1.07], [0.3, 1.045], [1.0, 1.015], [1.65, 0.95], [2.3, 0.83]],
  waist: [[-2.2, 0.05], [-1.42, 0.0], [-0.4, 0.034], [0.6, 0.03], [1.5, 0.0], [2.2, 0.035]],
  flare: [0.02, 0.028], lean: 0.42, arc: 0.16, cab: [-1.65, 1.0, 0.012],
  creases: [{ line: [[-0.9, 0.5], [0.95, 0.4]], h: 0.016, up: 0.16, down: 0.12, ends: 0.45 }],
  line: saloon({ zn, front: 0.8, cowl: [1.18, 1.075], head: [0.34, 1.485], peak: [-0.3, 1.56], rear: [-1.35, 1.47], deck: [-2.08, 1.195], end: 1.15, lip: 0.02, fold: { bonnet: 0.045 } }),
  frontFold: 0.05, rearFold: 0.022, nearF: 0.95, nearR: 0.4, screen: { post: [0.06, 0.055], ends: [0.02, 0.03] }, back: { post: [0.09, 0.13], ends: [0.05, 0.05] },
  windows: { shape, trim: 'gloss', edge: 0.013, panes: P.panes(shape, [[-0.22, -0.16, 0.09], [-1.12, -1.18, 0.035]]) },
  rim: { size: 0.74, n: 5, windows: P.rims.twins(5, { spoke: 0.055, gap: 0.2, foot: 0.3, inner: 0.22, outer: 0.69 }), face: 0xa9adb1, deep: 0x0e0f10, thick: 0.12, dish: 0.04, side: 0x18191b, far: 3 },
}
function draw(p) {
  const { F, S, B, fine } = p, lamp = is(lampCase), face = with_(lampCase, { rgb: 0x16181a, depth: -0.012 })
  roof(p, L.gloss)
  // Two bars of light on the wings, the real lamps in the dark band below.
  p.wrap([F(0.62, 0.79), F(0.78, 0.775), F(0.86, 0.80), S(2.06, 0.85), S(1.78, 0.955), S(1.86, 0.975), S(2.08, 0.93), F(0.82, 0.87), F(0.7, 0.83)], lampCase, { fold: false })
  p.wrap(band([F(0.66, 0.8), F(0.8, 0.805), S(2.08, 0.862), S(1.86, 0.95)], 0.016), drl, { only: lamp })
  p.wrap(band([F(0.7, 0.822), F(0.82, 0.84), S(2.08, 0.9), S(1.9, 0.955)], 0.014), drl, { only: lamp })
  p.wrap([F(0, 0.71), F(0.38, 0.7), F(0.5, 0.69), F(0.8, 0.69), S(2.16, 0.70), S(2.14, 0.62), F(0.85, 0.6), F(0.55, 0.59), F(0.4, 0.625), F(0, 0.64)], face)
  for (const x of [0.6, 0.69, 0.78]) p.front(round([[x - 0.036, 0.63], [x + 0.036, 0.63], [x + 0.036, 0.665], [x - 0.036, 0.665]], 0.01), bright, { only: is(face), uv: true })
  p.front([[0, 0.45], [0.4, 0.45], [0.55, 0.36], [0.5, 0.325], [0, 0.32]], net(2, 30, -0.03))
  p.wrap(band([F(0.52, 0.335), F(0.8, 0.345), S(2.1, 0.36), S(2.08, 0.5), F(0.86, 0.505), F(0.66, 0.49)], 0.014), with_(L.gloss, { depth: 0.002 }))
  P.plate(p, 'front', 0.515, { off: 0.014 })
  P.badge(p, 'front', 0.765, 0.034, { ry: 0.026, back: L.chrome })
  // Behind: a clear band with letters between two dark, angular lamps.
  p.wrap([B(0, 1.075), B(0.55, 1.08), B(0.8, 1.095), S(-2.12, 1.1), S(-1.88, 1.105), S(-2.0, 1.0), S(-2.1, 0.94), B(0.84, 0.94), B(0.72, 0.955), B(0.6, 0.99), B(0, 0.995)], with_(red, { rgb: 0x1b1012 }), { uv: true })
  p.wrap(band([B(0, 1.035), B(0.56, 1.038)], 0.02), strip, { only: (l) => l.kind === K.tail })
  p.wrap([B(0.66, 1.06), B(0.8, 1.065), B(0.8, 0.965), B(0.74, 0.965)], strip, { only: (l) => l.kind === K.tail })
  p.wrap(band([S(-2.06, 0.97), S(-1.96, 1.05), S(-2.02, 1.085)], 0.014), strip, { only: (l) => l.kind === K.tail })
  if (fine) for (let i = -4; i < 5; i += 2) p.one.box(L.satin, [i * 0.028, 1.035, p.body.skin(p.body.around, 1.035)[2] - 0.006], [0.034, 0.022, 0.006])
  P.plate(p, 'back', 0.6, { off: 0.0 })
  p.wrap([B(0.32, 0.67), B(0.5, 0.66), B(0.44, 0.55), B(0.32, 0.54)], hole)
  p.wrap(band([B(0.46, 0.55), B(0.8, 0.55), S(-2.24, 0.56), S(-2.22, 0.66)], 0.016), with_(L.gloss, { depth: 0.002 }))
  p.wrap([B(0.86, 0.565), S(-2.24, 0.565), S(-2.24, 0.66), B(0.87, 0.66)], reflector)
  p.wrap([B(0, 0.4), B(0.5, 0.4), B(0.62, 0.34), B(0.6, 0.25), B(0, 0.25)], with_(L.dull, { depth: -0.012 }))
  p.seam([B(0.7, 1.09), B(0.72, 0.95), B(0.62, 0.78), B(0.5, 0.74), B(0, 0.735)], { from: 'wrap' })
  p.edge(2.2, 1.15); p.seam([F(0, 0.755), F(0.4, 0.75), F(0.6, 0.77)], { from: 'wrap' })
  p.side([[0.85, 0.42], [-0.75, 0.42], [-0.86, 0.5], [0.6, 0.48]], with_(L.gloss, { depth: 0.002 }))
  p.side(round([[1.12, 0.79], [1.24, 0.79], [1.22, 0.84], [1.1, 0.84]], 0.012), hole)
  doors(p, [[0.97, 1.02], [1.02, 0.9], [1.01, 0.55], [0.95, 0.28]], [[-0.19, 1.07], [-0.2, 0.7], [-0.16, 0.28]], [[-1.22, 1.095], [-1.18, 0.95], [-1.06, 0.78], [-0.96, 0.56], [-0.9, 0.28]], [[0.95, 0.28], [-0.9, 0.28]])
  P.handle(p, 0.0, 0.955, { flush: true, long: 0.19, high: 0.03 }); P.handle(p, -0.96, 0.98, { flush: true, long: 0.19, high: 0.03 })
  flap(p, 1.28, 0.93); flap2(p)
  P.mirror(p, 0.84, 1.12, { shell: L.gloss }); P.wipers(p); P.fin(p, -1.1, { look: L.gloss })
}
const flap = (p, z, y) => p.fine && P.outline(p, P.round_(z, y, 0.07), 0.0045)
const flap2 = (p) => { if (!p.fine) return; const b = p.body, s = p.mark('back').from; p.half.grid(8, 3, (i, j) => { const x = (i / 8) * 0.6, q = b.topNormal(x + 0.001, s), at = b.top(x, s + [-0.1, -0.02, 0.1, 0.02][j]), h = [0.002, 0.028, 0.045, 0.004][j]; return [at[0] + q[0] * h, at[1] + q[1] * h, at[2] + q[2] * h] }, L.gloss, { out: (q) => [0, 1, -0.4] }) }
export default { m, draw }
