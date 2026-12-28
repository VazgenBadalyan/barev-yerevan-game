// Ford Transit with a high roof, the ambulance
import { L, with_, K, P, net, round, band, lampCase, bright, drl, amber, red, white, hole, is, tall, doors } from '../kit.mjs'
const zn = 2.765
const m = {
  long: 5.53, wide: 2.059, high: 2.55, wheel: 0.355, axles: [1.75, -1.55], arch: 0.42, sill: 0.4,
  foot: [[-2.76, 0.42], [-2.0, 0.36], [-1.6, 0.34], [1.6, 0.32], [2.4, 0.3], [2.76, 0.3]],
  front: [0.62, 2.5], rear: [0.16, 3.4],
  section: [[0, 0.05], [0.15, 0.02], [0.45, 0.0], [0.8, 0.004], [1, 0.02]],
  nose: [[0.28, 0.06], [0.4, 0.0], [0.62, 0.0], [0.8, 0.04], [1.0, 0.1], [1.12, 0.17]],
  tail: [[0.4, 0.02], [0.56, 0.0], [0.62, 0.03], [1.2, 0.035], [2.3, 0.1], [2.5, 0.13]],
  belt: [[-2.7, 1.32], [-0.5, 1.32], [1.1, 1.3], [1.8, 1.24], [2.7, 1.05]], waist: [[-2.6, 0.02], [-1.5, 0.0], [1.4, 0.0], [2.0, 0.02], [2.7, 0.06]],
  flare: [0.02, 0.0], lean: 0.11, arc: 0.05, cab: [-3, 1.3, 0.006], creases: [{ line: [[-2.4, 1.02], [1.0, 1.02]], h: 0.014, up: 0.1, down: 0.1, ends: 0.2 }],
  line: tall({ zn, front: 1.11, cowl: [1.78, 1.42], head: [0.78, 2.18], peak: [-0.4, 2.54], end: [-2.6, 2.47], bend: 0.025, drop: { roof: 0.06 }, bow: { roof: [-0.06, 0.02] }, fold: { roof: 0.1 } }),
  frontFold: 0.035, rearFold: 0.05, nearF: 0.8, nearR: 0.25, screen: { post: [0.07, 0.07], ends: [0.03, 0.05] },
  rim: { size: 0.62, n: 10, windows: P.rims.holes(10, { r: 0.46, size: 0.05 }), face: 0x9b9fa3, deep: 0x1a1b1d, thick: 0.08, dish: 0.08, stand: 0.45, far: 4 },
}
const fixed = (rgb, more) => with_(L.paint, { kind: K.fixed, rgb, depth: 0.0015, panel: 0, ...more })
function draw(p) {
  const { F, S, B, fine, half, one } = p, clear = with_(lampCase, { rgb: 0x4c5157 }), inn = is(clear), grey = with_(L.dull, { rgb: 0x2f3337, depth: 0.006 }), sheet = (l) => l.kind === K.paint
  const orange = fixed(0xe0571a), scarlet = fixed(0xc01818)
  // Two bands around the body, red above, orange below.
  p.side([[1.72, 1.2], [-2.62, 1.2], [-2.62, 1.06], [1.86, 1.06]], scarlet, { only: sheet }); p.side([[1.9, 0.98], [-2.62, 0.98], [-2.62, 0.86], [1.98, 0.86]], orange, { only: sheet }); p.back([[0, 1.2], [0.98, 1.2], [0.98, 1.06], [0, 1.06]], scarlet); p.back([[0, 0.98], [0.98, 0.98], [0.98, 0.86], [0, 0.86]], orange)
  p.wrap(round([F(0.5, 0.96), F(0.72, 0.94), F(0.9, 0.98), S(2.08, 1.1), S(1.98, 1.22), F(0.86, 1.2), F(0.64, 1.1), F(0.5, 1.05)], 0.03, 2), clear, { fold: false }); P.bowl(p, 'front', 0.66, 1.02, 0.05, { only: inn, ring: 0.008 }); P.bowl(p, 'front', 0.82, 1.07, 0.05, { only: inn, ring: 0.008 })
  p.front(round([[0, 1.0], [0.42, 0.98, 0.02], [0.36, 0.7, 0.03], [0, 0.69]], 0, 2), with_(L.chrome, { depth: 0.006 })); p.front(round([[0, 0.98], [0.395, 0.962, 0.02], [0.34, 0.72, 0.02], [0, 0.71]], 0, 2), net(0, 60, -0.025)); P.badge(p, 'front', 0.92, 0.085, { ry: 0.036, high: 0.02, back: with_(L.gloss, { rgb: 0x1a3a7a }) })
  p.wrap([F(0, 0.66), F(0.4, 0.66), F(0.6, 0.72), F(0.9, 0.72), S(2.22, 0.7), S(2.16, 0.3), F(0.5, 0.26), F(0, 0.26)], grey); p.front(round([[0, 0.47], [0.5, 0.47], [0.46, 0.36], [0, 0.36]], 0.01), net(0, 26, -0.02)); P.plate(p, 'front', 0.57, { off: 0.02 })
  P.window(p, [[1.5, 1.38], [0.98, 1.92], [0.34, 1.96], [0.34, 1.36]]); P.window(p, [[0.1, 1.5], [0.1, 1.95], [-0.86, 1.95], [-0.86, 1.5]], { glass: with_(L.glass, { kind: K.plain, rgb: 0xb9c2c9 }) }); P.window(p, [[0.1, 1.5], [0.76, 1.5], [0.74, 1.98], [0.1, 1.98]], { from: 'back', glass: with_(L.glass, { kind: K.plain, rgb: 0xb9c2c9 }) })
  p.wrap(round([B(0.86, 0.72), S(-2.66, 0.72), S(-2.66, 1.28), B(0.87, 1.28)], 0.015), red, { uv: true }); p.wrap([B(0.85, 0.98), S(-2.6, 0.98), S(-2.6, 0.9), B(0.85, 0.9)], white, { only: (l) => l.kind === K.tail }); p.wrap([B(0.85, 1.12), S(-2.6, 1.12), S(-2.6, 1.03), B(0.85, 1.03)], with_(red, { kind: K.blink, rgb: 0xc7702a }), { only: (l) => l.kind === K.tail })
  p.seam([[0, 0.62], [0, 2.36]], { from: 'back' }); p.seam([[0.84, 0.62], [0.84, 2.3]], { from: 'back' }); P.plate(p, 'back', 0.74, { off: 0.004 }); p.wrap([B(0, 0.6), B(0.9, 0.6), S(-2.55, 0.6), S(-2.5, 0.38), B(0, 0.38)], grey)
  p.edge(2.5, 1.62); doors(p, [[1.52, 1.34], [1.62, 1.15], [1.5, 0.92], [1.26, 0.66], [1.22, 0.38]], [[0.24, 2.02], [0.24, 1.0], [0.24, 0.38]], [[-0.98, 2.02], [-0.98, 1.0], [-0.98, 0.38]], [[1.22, 0.38], [-0.98, 0.38]], { handles: [[0.38, 1.24], [0.1, 1.24]], long: 0.18, look: L.dull }); p.seam([[1.52, 1.34], [1.02, 2.0], [0.24, 2.05], [-0.98, 2.05]])
  P.strip(p, 1.2, -1.05, 0.62, 0.62, 0, { h: 0.09, look: grey }); P.strip(p, -2.02, -2.6, 0.62, 0.62, 0, { h: 0.09, look: grey })
  // A red cross and the light bar, a smaller one behind.
  for (const [zc, y] of [[-1.5, 1.72]]) { const c = 0.055, a = 0.17; p.side([[zc + c, y + a], [zc - c, y + a], [zc - c, y - a], [zc + c, y - a]], scarlet); p.side([[zc + a, y + c], [zc - a, y + c], [zc - a, y - c], [zc + a, y - c]], scarlet) }
  lightbar(p, 0.02, { wide: 1.3, blue: false }); half.box({ kind: K.beacon, rgb: 0xc01818 }, [0.78, 2.4, -2.62], [0.2, 0.09, 0.1])
  P.mirror(p, 1.24, 1.44, { size: [0.18, 0.32, 0.12], out: 0.12, shell: L.dull }); P.wipers(p, { arms: [[-0.6, 0.06, 0.6], [0.12, 0.78, 0.5]] })
}
// A bar of lights across the roof.
export function lightbar(p, z, { wide = 1.2, blue = true, deep = 0.27, high = 0.1 } = {}) {
  const { half, one, body: b, fine } = p, y = b.top(0, b.T(0, z)[1])[1] + 0.03
  one.box(L.dull, [0, y, z], [wide * 0.94, 0.03, deep * 0.8]); one.box(with_(L.gloss, { rgb: 0xd5dade }), [0, y + high * 0.6, z], [wide * 0.26, high * 0.9, deep * 0.9])
  for (const s of [1, -1]) { one.box({ kind: K.beacon, rgb: s > 0 && blue ? 0x1234c8 : 0xc01414 }, [s * wide * 0.31, y + high * 0.62, z], [wide * 0.36, high, deep], fine ? { r: 0.02 } : {}); if (fine) one.box(L.dull, [s * wide * 0.4, y - 0.03, z], [0.06, 0.06, 0.05]) }
}
export default { m, draw }
