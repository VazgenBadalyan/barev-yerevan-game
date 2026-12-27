// Zhong Tong, eight and a half metres: silver V on the nose, black glass, purple and blue
import { busBody, fixed, band, door, hanger, pod, screen, boards, L, with_, K, P, net, round, lampCase, bright, drl, red, white, hole, is } from '../bus.mjs'
const zn = 4.27
const m = busBody({ long: 8.54, wide: 2.42, high: 2.86, wheel: 0.455, axles: [2.2, -2.15], nose: [[0.3, 0.02], [0.6, 0.0], [1.1, 0.02], [1.5, 0.06], [2.3, 0.18], [2.85, 0.3]], tail: [[0.35, 0.03], [0.55, 0.0], [1.6, 0.01], [2.8, 0.12]], front: [0.5, 2.5] })
const silver = fixed(0xb9bec4), blue = fixed(0x2f6fd0), black = with_(L.gloss, { depth: 0.001 })
function draw(p) {
  const { F, S, B, fine } = p, clear = with_(lampCase, { rgb: 0x2b2f34, depth: 0.003 }), inn = is(clear)
  // Purple above, a blue wave along the skirt.
  p.wrap([F(0, 0.62), S(4.0, 0.62), S(2.9, 0.66), S(1.2, 0.86), S(-0.8, 0.98), S(-2.8, 0.86), S(-4.2, 0.66), S(-4.2, 0.1), S(3.8, 0.1), F(0, 0.1)], blue, { fold: false }); if (fine) p.seam([[3.0, 0.7], [1.2, 0.9], [-0.8, 1.02], [-2.8, 0.9], [-4.1, 0.7]], { w: 0.02, look: fixed(0xe8ebf0) })
  band(p, [3.6, -4.1, 1.16, 2.5], [[3.4, 2.5], [2.44, 1.1], [1.04, -0.3], [-0.36, -1.7], [-1.76, -2.9], [-2.96, -3.86]])
  screen(p, { y0: 1.06, y1: 2.74, wrap: 0.4, sign: [2.34, 2.68, 0.94] })
  boards(p, { front: [2.37, 2.64, 0.88], back: [2.36, 2.58, 0.42], side: [2.4, 1.5, 2.2, 2.42] })
  door(p, 3.62, 2.86, { hi: 2.4, wings: 2 }); door(p, 0.72, -0.5, { hi: 2.4 })
  // The silver V with slanting lamps under the glass.
  p.wrap([F(0, 0.8), F(0.55, 0.8), S(4.05, 1.0), S(3.72, 1.3), S(3.6, 1.3), S(3.72, 0.9), F(0.9, 0.62), F(0, 0.62)], silver, { fold: false }); p.wrap([F(0, 1.06), F(0.9, 1.06), S(3.86, 1.14), S(3.98, 0.98), F(0.55, 0.82), F(0, 0.82)], silver, { fold: false })
  p.wrap(round([F(0.66, 0.68), F(1.0, 0.74), S(3.92, 0.96), S(3.72, 1.24), S(3.84, 1.02), F(0.98, 0.92), F(0.7, 0.8)], 0.02), clear, { fold: false }); P.bowl(p, 'front', 0.86, 0.79, 0.05, { only: inn, ring: 0.007 }); P.bowl(p, 'front', 1.0, 0.85, 0.05, { only: inn, ring: 0.007 })
  P.badge(p, 'front', 0.93, 0.075); p.front(round([[0, 0.54], [0.62, 0.54], [0.56, 0.4], [0, 0.4]], 0.02), net(0, 24, -0.02)); P.plate(p, 'front', 0.67)
  p.back(round([[0, 1.6], [0.94, 1.6], [0.94, 2.62], [0, 2.62]].map((q, i) => (i && i < 3 ? [...q, 0.08] : [...q, 0])), 0, 3), black); p.back(round([[0, 1.68], [0.86, 1.68], [0.86, 2.28], [0, 2.28]].map((q, i) => (i && i < 3 ? [...q, 0.05] : [...q, 0])), 0, 3), with_(L.glass, { kind: K.hall, depth: 0.003 }), { uv: true })
  p.back([[0, 0.84], [0.8, 0.84], [0.8, 1.48], [0, 1.48]], with_(net(0, 26), { depth: -0.012, wall: L.gap }))
  p.wrap(round([B(0.98, 0.84), S(-4.16, 0.84), S(-4.16, 1.16), B(0.98, 1.16)], 0.05), red, { uv: true }); p.wrap(round([B(0.98, 1.2), S(-4.16, 1.2), S(-4.16, 1.34), B(0.98, 1.34)], 0.03), with_(red, { kind: K.blink, rgb: 0xc9641c })); p.wrap(round([B(0.98, 0.7), S(-4.16, 0.7), S(-4.16, 0.81), B(0.98, 0.81)], 0.02), white); P.plate(p, 'back', 0.62)
  if (fine) { for (const z of [1.4, 0.9, -0.8, -1.5, -3.0]) p.seam([[z, 0.34], [z, 1.1]]); for (const z of [3.2, 1.2, -1.2, -3.4]) p.side([[z, 0.6], [z - 0.11, 0.6], [z - 0.11, 0.645], [z, 0.645]], with_(red, { kind: K.blink, rgb: 0xc9641c })) }
  pod(p, 0.7, 2.8, 0.24, { look: fixed(0xe4e7e9), slots: 9 }); pod(p, -2.4, 1.5, 0.18, { look: fixed(0xe4e7e9), slots: 4 }); hanger(p, 2.6, { look: fixed(0xe4e7e9) })
}
export default { m, draw }
