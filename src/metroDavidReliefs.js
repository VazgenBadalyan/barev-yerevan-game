// The epic of Sasun in tuff, over the gates of Sasuntsi David: our own free and simple
// version of what is carved there. Each field is a landscape of heights, so the tubes under
// the ceiling draw it with real light and shadow.
import { carved, chisel, sculpture } from './metroOpen.js'
import { dice } from './outingKit.js'

const { PI, sin, cos, round, hypot, abs } = Math
const { limb, egg, scale, ray, slab } = chisel

// Overlapping scales in rings round a point, small inside, large outside, like the tail of
// a peacock. keep(x, y) leaves some of them out.
function fan(cx, cy, r0, r1, s0, s1, { squeeze = 1, turn = 0.3, high = 0.05, base = 0.01, keep = () => true } = {}) {
  const list = []
  let r = r1, i = 0
  while (r > r0) {
    const t = (r - r0) / (r1 - r0), s = s0 + (s1 - s0) * t, n = Math.max(6, round((2 * PI * r) / (s * 1.55)))
    for (let q = 0; q < n; q++) {
      const a = ((q + (i % 2) / 2) / n) * 2 * PI + turn * t, x = cx + r * cos(a) * squeeze, y = cy + r * sin(a)
      if (keep(x, y)) list.push(scale(x, y, s, high * (0.6 + 0.4 * t), base + 0.03 * t, a))
    }
    r -= s * 0.92
    i++
  }
  return list
}
// A chain of limbs through points [x, y, r].
const chain = (points, high, over = 0) => points.slice(1).map(([x, y, r], i) => limb(points[i][0], points[i][1], points[i][2], x, y, r, high ?? Math.min(points[i][2], r) * 1.2, over))
const hand = (x, y, a, over, s = 1) => [egg(x, y, 0.075 * s, 0.05 * s, a, 0.07, over), ...[-0.5, -0.17, 0.17, 0.5].map((q) => limb(x + 0.05 * s * cos(a + q), y + 0.05 * s * sin(a + q), 0.02 * s, x + 0.17 * s * cos(a + q * 0.7), y + 0.17 * s * sin(a + q * 0.7), 0.013 * s, 0.045, over))]

// David with both arms along a staff, a round wing of scales behind him.
function hero() {
  const x = 1.95, o = 0.07
  return { w: 3.9, h: 2.46, shapes: [
    ...fan(x, 1.12, 0.2, 1.0, 0.035, 0.115, { turn: 0.9, keep: (a, b) => b < 1.86 && b > 0.12 && !(b > 1.55 && abs(a - x) > 0.72) }),
    ...fan(x, 2.12, 0.16, 0.34, 0.06, 0.085, { keep: (a, b) => b > 1.98 }),
    ...Array.from({ length: 9 }, (_, i) => { const a = (PI * (i + 0.5)) / 9; return ray(x + 0.3 * cos(a), 2.1 + 0.3 * sin(a), x + 0.52 * cos(a), 2.1 + 0.42 * sin(a), 0.026, 0.05) }),
    ...Array.from({ length: 16 }, (_, i) => { const a = PI * 1.02 + (PI * 0.96 * i) / 15; return ray(x + 1.02 * cos(a), 1.12 + 1.0 * sin(a), x + 1.19 * cos(a), 1.12 + 1.13 * sin(a), 0.022, 0.035) }),
    // The staff over his shoulders.
    limb(0.06, 1.8, 0.045, 3.84, 1.93, 0.045, 0.07, 0.03),
    // Legs, hips, belly, chest.
    ...chain([[x - 0.13, 1.14, 0.155], [x - 0.15, 0.76, 0.112], [x - 0.14, 0.4, 0.07]], 0.14, o), ...chain([[x + 0.13, 1.14, 0.155], [x + 0.18, 0.76, 0.112], [x + 0.2, 0.4, 0.07]], 0.14, o),
    egg(x - 0.15, 0.78, 0.08, 0.1, 0, 0.16, o), egg(x + 0.18, 0.78, 0.08, 0.1, 0, 0.16, o),
    egg(x, 1.2, 0.27, 0.19, 0, 0.17, o), limb(x, 1.22, 0.215, x, 1.55, 0.225, 0.16, o), egg(x, 1.68, 0.33, 0.2, 0, 0.18, o),
    egg(x - 0.13, 1.7, 0.13, 0.1, -0.2, 0.2, o), egg(x + 0.13, 1.7, 0.13, 0.1, 0.2, 0.2, o), limb(x, 1.4, 0.05, x, 1.62, 0.04, 0.165, o),
    // Arms.
    ...chain([[x - 0.3, 1.76, 0.105], [x - 0.74, 1.83, 0.08], [x - 1.26, 1.9, 0.05]], 0.12, o), ...chain([[x + 0.3, 1.77, 0.105], [x + 0.74, 1.88, 0.08], [x + 1.26, 1.97, 0.05]], 0.12, o),
    ...hand(x - 1.36, 1.9, PI + 0.25, 0.08), ...hand(x + 1.36, 1.98, -0.2, 0.08),
    // The belt of round buckles.
    ...Array.from({ length: 7 }, (_, i) => egg(x - 0.27 + i * 0.09, 1.31 + 0.012 * abs(i - 3), 0.047, 0.055, 0, 0.05, 0.2)), ...Array.from({ length: 11 }, (_, i) => egg(x - 0.27 + i * 0.054, 1.4, 0.026, 0.026, 0, 0.03, 0.21)), ...Array.from({ length: 11 }, (_, i) => egg(x - 0.27 + i * 0.054, 1.235, 0.026, 0.026, 0, 0.03, 0.21)),
    egg(x, 1.13, 0.075, 0.095, 0, 0.05, 0.22), egg(x, 1.31, 0.075, 0.075, 0, 0.06, 0.22),
    // Neck, face, long hair.
    limb(x, 1.82, 0.085, x, 2.0, 0.075, 0.12, o), egg(x, 2.12, 0.098, 0.145, 0, 0.17, o), limb(x, 2.15, 0.018, x, 2.08, 0.024, 0.045, 0.21),
    ...[-1, 1].flatMap((s) => [limb(x + s * 0.06, 2.24, 0.06, x + s * 0.125, 2.08, 0.05, 0.13, o), limb(x + s * 0.125, 2.08, 0.05, x + s * 0.15, 1.92, 0.035, 0.11, o)]),
    egg(x, 2.24, 0.1, 0.06, 0, 0.14, o),
    // His feet, and the beast they stand on.
    egg(x - 0.17, 0.35, 0.1, 0.055, 0.1, 0.13, 0.12), egg(x + 0.24, 0.35, 0.1, 0.055, -0.1, 0.13, 0.12),
    egg(x + 0.04, 0.18, 0.52, 0.17, 0, 0.17, 0.02), egg(x - 0.5, 0.15, 0.16, 0.12, -0.3, 0.15, 0.02), limb(x + 0.42, 0.1, 0.06, x + 0.68, 0.06, 0.035, 0.08, 0.02),
  ] }
}
// The horse with its heavy saddle.
function horse() {
  const o = 0.04
  return { w: 1.9, h: 2.1, shapes: [
    egg(0.95, 0.92, 0.55, 0.3, 0.03, 0.2, o), egg(0.52, 0.95, 0.25, 0.29, 0, 0.21, o), egg(1.36, 0.95, 0.24, 0.27, 0, 0.21, o),
    ...chain([[0.45, 0.78, 0.13], [0.42, 0.45, 0.075], [0.4, 0.12, 0.06]], 0.13, o), ...chain([[0.7, 0.75, 0.11], [0.72, 0.42, 0.065], [0.7, 0.12, 0.055]], 0.11, 0.01),
    ...chain([[1.22, 0.76, 0.11], [1.2, 0.42, 0.065], [1.2, 0.12, 0.055]], 0.11, 0.01), ...chain([[1.44, 0.78, 0.13], [1.47, 0.45, 0.075], [1.49, 0.12, 0.06]], 0.13, o),
    ...chain([[1.5, 1.05, 0.17], [1.66, 0.85, 0.13], [1.72, 0.6, 0.085], [1.7, 0.46, 0.07]], 0.16, o), limb(1.6, 1.12, 0.035, 1.68, 1.22, 0.02, 0.05, 0.1),
    ...chain([[0.32, 1.02, 0.05], [0.2, 0.8, 0.05], [0.2, 0.45, 0.03]], 0.06, 0.02),
    // Two planks on a strap.
    slab(0.94, 1.58, 1.55, 0.2, 0.05, 0.1, 0.02), slab(0.94, 1.84, 1.5, 0.17, 0.05, 0.08, 0.02), ...Array.from({ length: 12 }, (_, i) => egg(0.24 + i * 0.128, 1.7 + i * 0.0064, 0.035, 0.035, 0, 0.05, 0.02)),
    limb(0.88, 1.5, 0.05, 0.9, 1.1, 0.06, 0.05, 0.2), limb(1.04, 1.5, 0.05, 1.06, 1.1, 0.06, 0.05, 0.2), egg(0.97, 1.02, 0.14, 0.09, 0, 0.06, 0.22),
  ] }
}
// The lady of the lake: curls, a long body, braids as thick as ropes.
function lady() {
  const roll = dice(12), o = 0.05, curls = []
  for (let i = 0; i < 34; i++) {
    const a = 0.1 + (i / 34) * 3.6, r = 0.2 + roll() * 0.17, x = 0.82 + r * 1.25 * cos(a), y = 1.72 + r * 1.05 * sin(a)
    curls.push(egg(x, y, 0.1 + roll() * 0.04, 0.05, a + PI / 2 + roll() - 0.5, 0.06, 0.13))
  }
  const rope = (y0, y1, x0, x1, n, r, phase) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t
    return [0, 2.1, 4.2].map((q) => { const s = sin(i * 0.95 + q + phase); return egg(x, y + s * r * 0.75, 0.13, r * 0.52, 0.5 * cos(i * 0.95 + q + phase), 0.1 + 0.05 * cos(i * 0.95 + q + phase), 0.05) })
  }).flat()
  return { w: 5.6, h: 2.4, shapes: [
    egg(0.8, 1.7, 0.33, 0.27, 0.1, 0.17, 0.02), ...curls,
    egg(0.62, 1.46, 0.13, 0.17, 0.3, 0.17, o), limb(0.56, 1.44, 0.02, 0.5, 1.4, 0.03, 0.05, 0.18), egg(0.6, 1.34, 0.06, 0.025, 0.3, 0.04, 0.19),
    limb(0.82, 1.45, 0.11, 1.02, 1.2, 0.13, 0.15, o),
    // Back, waist, hip.
    limb(1.05, 1.08, 0.3, 1.75, 1.0, 0.26, 0.21, o), limb(1.75, 1.0, 0.26, 2.35, 1.12, 0.4, 0.23, o), egg(2.42, 1.12, 0.52, 0.44, 0.1, 0.26, o),
    egg(1.12, 0.92, 0.15, 0.15, 0, 0.26, o),
    // Both legs, and the feet.
    ...chain([[2.6, 1.02, 0.34], [3.55, 0.82, 0.2], [4.4, 0.66, 0.1], [4.72, 0.62, 0.055]], 0.2, o), ...chain([[2.5, 0.84, 0.28], [3.3, 0.5, 0.17], [4.05, 0.36, 0.09], [4.35, 0.32, 0.05]], 0.15, 0.03),
    egg(4.84, 0.65, 0.17, 0.06, 0.35, 0.1, o), egg(4.46, 0.32, 0.16, 0.055, 0.2, 0.09, 0.03),
    // The arm she rests on, and a wing-like sleeve.
    ...chain([[1.0, 1.0, 0.15], [0.62, 0.72, 0.11], [0.5, 0.34, 0.075]], 0.15, 0.1), ...hand(0.5, 0.22, -1.2, 0.1, 1.2), ...chain([[1.35, 0.86, 0.12], [1.5, 0.5, 0.085], [1.2, 0.22, 0.06]], 0.13, 0.06), ...hand(1.08, 0.18, PI + 0.3, 0.06, 1.1),
    ...rope(1.52, 1.98, 2.72, 4.75, 19, 0.17, 0),
    // The star at the end of the braid.
    ...Array.from({ length: 12 }, (_, i) => { const a = (i * PI) / 6; return ray(5.08 + 0.05 * cos(a), 2.04 + 0.05 * sin(a), 5.08 + 0.26 * cos(a), 2.04 + 0.26 * sin(a), 0.045, 0.08) }), egg(5.08, 2.04, 0.09, 0.09, 0, 0.09, 0.02),
  ] }
}
// A round shield of feathers with a crescent in it.
function shield() {
  return { w: 2.1, h: 2.4, shapes: [
    ...fan(1.05, 1.2, 0.42, 1.0, 0.075, 0.135, { squeeze: 0.86, turn: 0.2, high: 0.07 }),
    ...Array.from({ length: 28 }, (_, i) => { const a = (i * PI) / 14; return egg(1.05 + 0.4 * cos(a), 1.22 + 0.4 * sin(a), 0.05, 0.05, 0, 0.06, 0.07) }),
    [0.6, 0.8, 1.5, 1.66, (x, y) => (hypot(x - 1.05, y - 1.22) < 0.36 ? (hypot(x - 1.05, y - 1.22) > 0.24 && hypot(x - 1.14, y - 1.24) > 0.24 ? 0.15 : 0.07) : 0)],
    ...chain([[0.98, 1.0, 0.06], [1.02, 1.22, 0.05], [1.0, 1.4, 0.045]], 0.08, 0.08), ...chain([[1.14, 1.0, 0.06], [1.16, 1.2, 0.05], [1.18, 1.36, 0.045]], 0.08, 0.08),
  ] }
}
// Those who watch, small and close together.
function group() {
  const one = (x, h, t) => [...chain([[x, 0.08, 0.09], [x + t, h * 0.5, 0.115], [x + t, h * 0.76, 0.1]], 0.11, 0.02), egg(x + t, h * 0.9, 0.065, 0.09, 0, 0.12, 0.03), limb(x + t - 0.08, h * 0.7, 0.04, x + t - 0.02, h * 0.42, 0.03, 0.05, 0.11), limb(x + t + 0.08, h * 0.7, 0.04, x + t + 0.03, h * 0.46, 0.03, 0.05, 0.11), limb(x, 0.1, 0.02, x, h * 0.36, 0.015, 0.03, 0.12)]
  return { w: 1.2, h: 1.6, shapes: [...one(0.2, 1.36, 0.01), ...one(0.44, 1.5, 0), ...one(0.68, 1.46, 0.01), ...one(0.92, 1.4, -0.01)] }
}
// The one who sleeps in the rock until the world is just, under an arch of shells.
function sleeper() {
  const cx = 2.35, roll = dice(4), inside = (x, y, m = 0) => ((x - cx) / (1.82 - m)) ** 2 + ((y - 0.52) / (1.4 - m)) ** 2 < 1 && y > 0.5 + m
  const dots = []
  for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) {
    const x = 0.6 + i * 0.14 + (j % 2) * 0.07, y = 0.98 + j * 0.115
    if (inside(x, y, 0.12)) dots.push(egg(x, y, 0.032, 0.032, 0, 0.03, 0.035))
  }
  const shells = Array.from({ length: 15 }, (_, i) => {
    const a = PI * (0.02 + (0.96 * i) / 14), x = cx + 1.94 * cos(a), y = 0.5 + 1.52 * sin(a)
    return [scale(x, y, 0.19, 0.075, 0.03, a), egg(x, y, 0.05, 0.05, 0, 0.05, 0.08)]
  }).flat()
  return { w: 4.7, h: 2.3, shapes: [
    [0.4, 0.45, 4.3, 2.0, (x, y) => (inside(x, y) ? 0.035 : 0)], ...dots, ...shells,
    // The bed, the sleeper, his knees drawn a little, a hand on the breast.
    slab(cx, 0.6, 3.3, 0.14, 0, 0.12, 0.02),
    limb(1.35, 1.02, 0.25, 2.1, 0.98, 0.28, 0.2, 0.05), limb(2.1, 0.98, 0.28, 2.75, 0.98, 0.24, 0.19, 0.05), ...chain([[2.7, 1.0, 0.23], [3.35, 0.92, 0.15], [3.92, 0.8, 0.075]], 0.16, 0.05), ...chain([[2.6, 0.84, 0.18], [3.3, 0.76, 0.12], [3.86, 0.7, 0.07]], 0.18, 0.05),
    egg(1.02, 1.12, 0.17, 0.14, 0.35, 0.18, 0.05), limb(1.02, 1.2, 0.05, 0.86, 1.06, 0.05, 0.08, 0.15), ...Array.from({ length: 9 }, (_, i) => egg(0.84 + 0.05 * i, 1.22 + 0.05 * sin(i * 0.4) + roll() * 0.03, 0.06, 0.03, 0.6, 0.05, 0.13)),
    ...chain([[1.35, 1.2, 0.09], [1.75, 1.3, 0.075], [2.15, 1.14, 0.055]], 0.1, 0.17), ...hand(2.24, 1.1, -0.35, 0.2),
    // His round shield and, below, the sword of lightning.
    egg(3.4, 1.32, 0.27, 0.27, 0, 0.07, 0.05), egg(3.4, 1.32, 0.1, 0.1, 0, 0.06, 0.11),
    limb(0.95, 0.24, 0.055, 3.9, 0.24, 0.025, 0.07, 0.02), slab(0.86, 0.24, 0.07, 0.34, 0, 0.09, 0.02), limb(0.82, 0.24, 0.035, 0.5, 0.24, 0.035, 0.08, 0.02), egg(0.44, 0.24, 0.07, 0.07, 0, 0.09, 0.02),
  ] }
}
// Great Mher tears the lion in two. His hands are suns.
function mher() {
  const cx = 2.3, roll = dice(9), o = 0.08
  const sun = (x, y, a) => [...Array.from({ length: 15 }, (_, i) => { const q = (i * 2 * PI) / 15; return ray(x + 0.07 * cos(q), y + 0.07 * sin(q), x + 0.36 * cos(q), y + 0.36 * sin(q), 0.04, 0.05) }), ...hand(x, y, a, 0.07, 1.35)]
  const fur = Array.from({ length: 40 }, (_, i) => { const x = 1.62 + (i / 40) * 1.6 + roll() * 0.05, y = 1.62 - 0.05 * sin(i * 0.7) - roll() * 0.08; return limb(x, y + 0.18, 0.05, x - 0.03, y - 0.05, 0.015, 0.05, 0.16) })
  const mane = Array.from({ length: 16 }, (_, i) => { const a = -1.3 + i * 0.22; return limb(3.12 + 0.2 * cos(a), 2.36 + 0.3 * sin(a), 0.07, 3.12 + 0.4 * cos(a), 2.36 + 0.5 * sin(a), 0.02, 0.07, 0.1) })
  return { w: 4.6, h: 4.2, shapes: [
    // His legs under the lion.
    ...chain([[1.98, 1.72, 0.2], [1.62, 1.12, 0.15], [1.46, 0.62, 0.09]], 0.15, 0.05), ...chain([[2.62, 1.72, 0.2], [2.84, 1.12, 0.15], [2.98, 0.6, 0.09]], 0.15, 0.05), egg(1.36, 0.46, 0.17, 0.12, 0.4, 0.14, 0.05), egg(3.08, 0.44, 0.17, 0.12, -0.4, 0.14, 0.05),
    // The lion: body, hind legs to the left, forelegs to the right, tail, head.
    limb(1.62, 1.98, 0.26, 2.95, 1.9, 0.33, 0.2, o), ...fur,
    ...chain([[1.6, 2.08, 0.2], [1.12, 2.02, 0.12], [0.62, 2.2, 0.07]], 0.14, 0.05), ...chain([[1.6, 1.9, 0.18], [1.1, 1.86, 0.11], [0.6, 1.97, 0.07]], 0.15, 0.05), egg(0.5, 2.24, 0.13, 0.08, -0.3, 0.13, 0.05), egg(0.48, 2.0, 0.13, 0.08, -0.2, 0.13, 0.05),
    ...chain([[1.75, 2.2, 0.06], [1.3, 2.42, 0.045], [0.9, 2.62, 0.04], [0.62, 2.7, 0.035], [0.55, 2.92, 0.035]], 0.06, 0.03), ray(0.55, 2.88, 0.42, 3.14, 0.06, 0.07), ray(0.55, 2.88, 0.55, 3.18, 0.06, 0.07), ray(0.55, 2.88, 0.68, 3.12, 0.06, 0.07),
    ...chain([[3.1, 1.74, 0.16], [3.45, 1.66, 0.11], [3.82, 1.56, 0.075]], 0.13, 0.05), ...chain([[3.15, 1.96, 0.15], [3.5, 1.98, 0.1], [3.78, 2.1, 0.07]], 0.12, 0.05), egg(3.92, 1.52, 0.13, 0.09, -0.2, 0.13, 0.05), egg(3.88, 2.16, 0.12, 0.09, 0.5, 0.12, 0.05),
    ...mane, egg(3.1, 2.36, 0.26, 0.36, 0.25, 0.2, 0.07), egg(3.0, 2.6, 0.13, 0.12, 0, 0.2, 0.1), limb(2.9, 2.62, 0.05, 2.86, 2.74, 0.02, 0.1, 0.1),
    // Belt, back and shoulders, seen from behind his bowed head.
    limb(cx, 2.2, 0.27, cx, 2.62, 0.3, 0.19, 0.1), egg(cx, 2.78, 0.43, 0.26, 0, 0.22, 0.09), slab(cx, 2.24, 0.62, 0.16, -0.04, 0.05, 0.25), egg(cx, 2.24, 0.1, 0.1, 0, 0.06, 0.28), limb(cx, 2.4, 0.03, cx, 2.8, 0.02, 0.02, 0.27),
    egg(cx, 3.06, 0.17, 0.19, 0, 0.2, 0.12), ...Array.from({ length: 20 }, (_, i) => egg(cx + 0.15 * cos(i * 2.4) * ((i % 5) / 4 + 0.2), 3.12 + 0.13 * sin(i * 2.4) * ((i % 4) / 3 + 0.2), 0.05, 0.045, 0, 0.04, 0.3)),
    ...chain([[cx - 0.36, 2.86, 0.16], [cx - 0.66, 3.22, 0.12], [cx - 0.86, 3.66, 0.075]], 0.16, 0.08), ...chain([[cx + 0.36, 2.86, 0.16], [cx + 0.66, 3.22, 0.12], [cx + 0.86, 3.66, 0.075]], 0.16, 0.08),
    ...sun(cx - 0.9, 3.78, PI / 2 + 0.12), ...sun(cx + 0.9, 3.78, PI / 2 - 0.12),
  ] }
}

// Puts a carved picture on a wall. place: { x, y, z, ry } of its lower left corner, seen
// from the front. The stone it is made of is the stone of the wall.
export const davidReliefs = { hero, horse, lady, shield, group, sleeper, mher }
export function carve(k, material, name, place, { colour = '#9a7c5f', fine } = {}) {
  const { w, h, shapes } = davidReliefs[name](), g = carved(w, h, sculpture(shapes), fine)
  k.add(material, g, place.x, place.y, place.z, { ry: place.ry, colour })
  return { w, h, triangles: g.index.count / 3 }
}
