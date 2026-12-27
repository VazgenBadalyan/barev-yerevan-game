// MAN Lion's City, twelve metres: teal with a white face and skirt
import { busBody, fixed, band, door, hanger, pod, screen, boards, L, with_, K, P, net, round, lampCase, bright, drl, red, white, hole, is } from '../bus.mjs'
const zn = 6.06
const m = busBody({ long: 12.12, high: 2.98, axles: [3.3, -2.6], nose: [[0.3, 0.03], [0.5, 0.0], [0.95, 0.01], [1.3, 0.05], [2.2, 0.17], [2.95, 0.33]], tail: [[0.35, 0.03], [0.55, 0.0], [1.6, 0.01], [2.9, 0.12]], front: [0.5, 2.6] })
const pearl = fixed(0xe7eae9), black = with_(L.gloss, { depth: 0.001 })
function draw(p) {
  const { F, S, B, fine } = p, clear = with_(lampCase, { rgb: 0x2b2f34, depth: 0.001 }), inn = is(clear)
  // The white skirt climbs to the front in a wide arc.
  p.wrap([[...F(0, 1.2)], S(5.2, 1.2), S(3.4, 1.12), S(1.2, 0.94), S(-1.4, 0.74), S(-4.2, 0.56), S(-6, 0.46), S(-6, 0.1), S(5.6, 0.1), F(0, 0.1)], pearl, { fold: false }); if (fine) p.seam([[4.9, 1.26], [3.2, 1.17], [1.0, 0.98], [-1.6, 0.78], [-4.4, 0.6], [-5.9, 0.5]], { w: 0.022, look: fixed(0xa7d8cf) })
  band(p, [5.3, -5.9, 1.24, 2.62], [[5.0, 4.0], [3.92, 2.62], [2.56, 1.26], [1.2, -0.1], [-0.16, -1.46], [-1.52, -2.82], [-2.88, -4.18], [-4.24, -5.3]])
  screen(p, { y0: 1.16, y1: 2.84, wrap: 0.42, sign: [2.42, 2.76, 0.92] })
  boards(p, { front: [2.45, 2.71, 0.84], back: [2.42, 2.64, 0.42], side: [3.88, 2.9, 2.3, 2.52] })
  door(p, 5.36, 4.16, { hi: 2.5 }); door(p, 0.72, -0.62, { hi: 2.5 }); door(p, -3.72, -4.92, { hi: 2.5 })
  // Slim lamps on both sides of a dark grille.
  p.front(round([[0, 0.98], [0.66, 0.98], [0.74, 0.8], [0, 0.78]], 0.02), with_(L.gloss, { depth: 0.002 })); if (fine) for (const y of [0.84, 0.92]) p.front([[0.18, y], [0.62, y], [0.62, y + 0.014], [0.18, y + 0.014]], L.chrome); P.badge(p, 'front', 0.88, 0.05)
  p.wrap(round([F(0.76, 0.78), F(1.1, 0.8), S(5.72, 0.88), S(5.5, 1.08), F(1.12, 1.02), F(0.7, 0.96)], 0.03, 2), clear, { fold: false }); P.bowl(p, 'front', 0.88, 0.88, 0.06, { only: inn, ring: 0.008 }); P.bowl(p, 'front', 1.04, 0.91, 0.06, { only: inn, ring: 0.008 }); p.wrap([F(0.74, 0.97), F(1.1, 1.0), S(5.62, 1.05), S(5.62, 1.02), F(1.1, 0.975), F(0.74, 0.945)], drl, { only: inn })
  p.front(round([[0, 0.52], [0.8, 0.52], [0.72, 0.4], [0, 0.4]], 0.02), net(0, 24, -0.02)); P.plate(p, 'front', 0.62)
  // Behind: a high window, slots of the engine, lamps in columns.
  p.back(round([[0, 1.62], [0.98, 1.62], [0.98, 2.7], [0, 2.7]].map((q, i) => (i && i < 3 ? [...q, 0.08] : [...q, 0])), 0, 3), black); p.back(round([[0, 1.7], [0.9, 1.7], [0.9, 2.34], [0, 2.34]].map((q, i) => (i && i < 3 ? [...q, 0.05] : [...q, 0])), 0, 3), with_(L.glass, { kind: K.hall, depth: 0.003 }), { uv: true })
  p.back([[0, 0.8], [0.86, 0.8], [0.86, 1.5], [0, 1.5]], with_(net(0, 26), { depth: -0.012, wall: L.gap })); p.wrap(round([B(1.02, 0.86), S(-5.92, 0.86), S(-5.92, 1.24), B(1.02, 1.24)], 0.03), red, { uv: true }); p.wrap(round([B(1.02, 1.27), S(-5.92, 1.27), S(-5.92, 1.4), B(1.02, 1.4)], 0.02), with_(red, { kind: K.blink, rgb: 0xc9641c })); p.wrap(round([B(1.02, 0.72), S(-5.92, 0.72), S(-5.92, 0.83), B(1.02, 0.83)], 0.02), white); P.plate(p, 'back', 0.62)
  if (fine) { for (const z of [2.2, 1.1, -0.9, -1.7, -3.5, -4.6]) p.seam([[z, 0.34], [z, 1.18]]); for (const z of [4.4, 2.0, -0.6, -4.2]) p.side([[z, 0.7], [z - 0.11, 0.7], [z - 0.11, 0.745], [z, 0.745]], with_(red, { kind: K.blink, rgb: 0xc9641c })) }
  pod(p, 1.7, 3.0, 0.2, { slots: 8 }); pod(p, -3.9, 2.2, 0.24, { look: fixed(0xd9dddd), slots: 6 }); hanger(p, 2.72); P.wipers(p, { arms: [], up: 0 })
}
export default { m, draw }
