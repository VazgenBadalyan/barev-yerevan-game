// Mercedes-Benz G-Class (W463, G 63)
import { L, with_, K, P, T, net, round, band, lampCase, bright, drl, amber, red, white, hole, is, tall, doors, clad } from '../kit.mjs'
const zn = 2.33
const m = {
  long: 4.66, wide: 1.86, high: 1.955, wheel: 0.39, axles: [1.49, -1.36], arch: 0.445, sill: 0.45,
  foot: [[-2.33, 0.52], [-1.9, 0.5], [-1.4, 0.45], [1.4, 0.45], [2.0, 0.46], [2.33, 0.46]],
  front: [0.13, 3.4], rear: [0.1, 3.6],
  section: [[0, 0.02], [0.2, 0.006], [0.6, 0.0], [0.9, 0.004], [1, 0.01]],
  nose: [[0.44, 0.02], [0.5, 0.0], [0.7, 0.0], [0.76, 0.06], [0.8, 0.1], [1.05, 0.105], [1.18, 0.125]],
  tail: [[0.5, 0.01], [0.62, 0.0], [0.68, 0.01], [0.74, 0.05], [1.2, 0.055], [1.9, 0.1]],
  belt: [[-2.3, 1.2], [0, 1.2], [0.9, 1.2], [1.6, 1.15], [2.3, 1.1]], waist: [[-2.2, 0.03], [2.2, 0.03]],
  flare: [0, 0], lean: 0.12, arc: 0.03, cab: [-2.6, 0.95, 0.008], creases: [],
  line: tall({ zn, front: 1.145, hood: [0.5, 0.75, 0.92], cowl: [0.98, 1.255], head: [0.66, 1.83], peak: [-0.6, 1.945], end: [-2.2, 1.9], bend: 0.004, drop: { bonnet: [0.012, 0.03], screen: 0.02, roof: 0.03 }, bow: { screen: [-0.04, -0.03], roof: [-0.02, 0.03] }, fold: { bonnet: 0.022, screen: 0.02, roof: 0.035 } }),
  frontFold: 0.022, rearFold: 0.03, nearF: 0.25, nearR: 0.2, screen: { post: [0.05, 0.05], ends: [0.05, 0.03], corner: 0.05 },
  rim: { size: 0.68, n: 5, windows: P.rims.twins(5, { spoke: 0.06, gap: 0.14, foot: 0.35, inner: 0.22, outer: 0.635 }), face: 0x2b2d30, deep: 0x0c0d0e, side: 0x16181a, thick: 0.12, dish: 0.05, far: 3 }, wheelIn: -0.03,
}
function draw(p) {
  const { F, S, B, fine, half, one } = p, z = (y) => p.body.skin(0, y)[2]
  p.front(round([[0, 1.07], [0.42, 1.07], [0.42, 0.835], [0, 0.835]].map((q, i) => (i && i < 3 ? [...q, 0.015] : [...q, 0])), 0, 2), with_(L.chrome, { depth: 0.01 })); p.front([[0, 1.05], [0.402, 1.05], [0.402, 0.855], [0, 0.855]], net(1, 30, -0.03))
  for (const y of [0.905, 0.985]) p.front([[0, y], [0.4, y], [0.4, y + 0.02], [0, y + 0.02]], with_(L.chrome, { depth: -0.004 }), { only: (l) => l.kind === K.net }); P.badge(p, 'front', 0.955, 0.09, { high: 0.02 })
  const n = fine ? 22 : 10
  p.front(P.round_(0.64, 0.955, 0.105, n), with_(L.black, { depth: 0.004 })); P.bowl(p, 'front', 0.64, 0.955, 0.088, { depth: -0.006 }); p.front(round([[0.53, 0.83], [0.76, 0.83], [0.76, 0.795], [0.53, 0.795]], 0.006), with_(drl, { depth: 0.004 }))
  // The famous blinkers on the wings.
  { const x = 0.68, t = p.body.top(x, p.body.T(x, 1.98)[1]); half.box({ kind: K.blink, rgb: 0xd98b3c }, [x, t[1] + 0.025, t[2]], [0.12, 0.045, 0.1]); half.box(L.chrome, [x, t[1] + 0.004, t[2]], [0.14, 0.012, 0.13]) }
  p.front(round([[0, 0.7], [0.36, 0.7], [0.36, 0.53], [0, 0.53]], 0), net(1, 30, -0.02)); p.wrap(round([F(0.47, 0.7), F(0.82, 0.7), F(0.82, 0.54), F(0.5, 0.52)], 0.02), net(1, 30, -0.02)); p.front([[0.38, 0.735], [0.44, 0.735], [0.44, 0.51], [0.38, 0.51]], with_(L.chrome, { depth: 0.012 })); P.plate(p, 'front', 0.655, { off: 0.03 })
  // Upright windows, one by one.
  P.window(p, [[0.84, 1.245], [0.6, 1.77], [-0.02, 1.8], [-0.02, 1.245]]); P.window(p, [[-0.2, 1.245], [-0.2, 1.8], [-0.98, 1.8], [-0.98, 1.245]]); P.window(p, [[-1.16, 1.27], [-1.16, 1.8], [-2.05, 1.78], [-2.05, 1.27]])
  P.window(p, [[0, 1.28], [0.6, 1.28], [0.58, 1.75], [0, 1.75]], { from: 'back', r: 0 })
  p.wrap(round([B(0.62, 0.79), B(0.86, 0.79), B(0.86, 0.67), B(0.62, 0.67)], 0.012), red, { uv: true }); p.back([[0.64, 0.745], [0.73, 0.745], [0.73, 0.69], [0.64, 0.69]], white, { only: (l) => l.kind === K.tail }); P.plate(p, 'back', 0.6, { off: 0.014 })
  // The spare wheel in its drum.
  { const y = 1.06, zb = -zn - 0.09; one.shape(new T.CylinderGeometry(0.37, 0.385, 0.25, fine ? 26 : 12).rotateX(Math.PI / 2), L.gloss, new T.Matrix4().setPosition(-0.1, y, zb)); one.shape(new T.TorusGeometry(0.375, 0.016, 5, fine ? 26 : 12), L.chrome, new T.Matrix4().setPosition(-0.1, y, zb - 0.115)); if (fine) one.shape(new T.TorusGeometry(0.075, 0.009, 5, 18), L.chrome, new T.Matrix4().setPosition(-0.1, y, zb - 0.13)) }
  P.strip(p, 1.86, -2.2, 0.955, 0.985, 0, { h: 0.045, look: L.dull, out: 0.016 }); p.seam([[1.86, 0.956], [-2.2, 0.986]], { w: 0.012, look: L.chrome, lift: 0.019 })
  // Square arches that stand out from the flat sides.
  for (const k of [0, 1]) {
    const zc = m.axles[k], y0 = m.wheel, R0 = m.arch, R1 = m.arch + 0.085, k_ = fine ? 18 : 8, at = (R, a) => { const c = Math.cos(a), s = Math.sin(a), q = Math.max(Math.abs(c), Math.abs(s)) ** 0.35; return [zc + c * R / (R === R0 ? 1 : q), y0 + s * R / (R === R0 ? 1 : q)] }
    const ring = [[R1, 0.0], [R1, 0.052], [R0, 0.06], [R0, -0.03]]
    half.grid(k_, 3, (i, j) => { const a = -0.16 + (i / k_) * (Math.PI + 0.32), [zz, y] = at(ring[j][0], a), q = p.body.skin(...S(Math.max(-zn + 0.04, Math.min(zn - 0.04, zz)), Math.max(0.34, y))); return [q[0] + ring[j][1], Math.max(0.34, y), q[2]] }, L.paint, { normal: (i, j) => { const a = -0.16 + (i / k_) * (Math.PI + 0.32), c = Math.cos(a), sn = Math.sin(a), v = [[0.55, 0.83], [0.92, 0.38], [0.92, -0.3], [0.1, -1]][j], l = Math.hypot(v[0], v[1]); return [v[0] / l, (sn * v[1]) / l, (c * v[1]) / l] } })
  }
  p.edge(3, 1.0); doors(p, [[0.92, 1.24], [0.92, 0.86], [0.84, 0.5]], [[-0.11, 1.8], [-0.11, 0.8], [-0.11, 0.5]], [[-1.07, 1.8], [-1.07, 1.0], [-0.95, 0.75], [-0.86, 0.5]], [[0.84, 0.5], [-0.86, 0.5]]); p.seam([[0.92, 1.24], [0.68, 1.8], [-1.07, 1.83]])
  for (const [zh, y] of [[0.05, 1.03], [-0.9, 1.035]]) P.handle(p, zh, y, { long: 0.17, high: 0.028, out: 0.03, look: L.dull, cup: false })
  if (fine) for (const [zh, y] of [[0.93, 1.1], [0.93, 0.72], [-0.13, 1.1], [-0.13, 0.72]]) { const q = p.body.skin(...S(zh, y)); half.box(L.paint, [q[0] + 0.008, y, zh], [0.022, 0.07, 0.03]) }
  p.side(round([[1.35, 1.03], [1.08, 1.05], [1.08, 1.11], [1.33, 1.095]], 0.01), hole)
  // Running boards with the short exhausts below.
  half.box(L.dull, [0.9, 0.43, 0.02], [0.2, 0.05, 1.75]); half.box(L.chrome, [0.99, 0.445, 0.02], [0.02, 0.025, 1.75]); if (fine) for (const d of [0, 0.09]) half.rod(L.chrome, [0.72, 0.37, -0.62 - d], [0.98, 0.37, -0.62 - d], 0.035, 0.035, 9)
  P.mirror(p, 0.72, 1.3, { size: [0.2, 0.17, 0.11], out: 0.09 }); P.wipers(p, { arms: [[-0.56, 0.02, 0.6], [0.1, 0.68, 0.5]] })
}
export default { m, draw }
