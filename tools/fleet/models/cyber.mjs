// Tesla Cybertruck: flat sheets of steel, set side by side
import { L, with_, K, P, net, drl, red } from '../kit.mjs'
import { Out, mix } from '../build.mjs'
const zn = 2.8415, w = 1.012
const m = {
  long: 5.683, wide: 2.03, high: 1.79, wheel: 0.432, axles: [1.98, -1.655], arch: 0.5, wheelIn: 0.05,
  rim: { size: 0.62, n: 7, windows: P.rims.twins(7, { spoke: 0.09, gap: 0.05, foot: 0.24, inner: 0.16, outer: 0.6 }), face: 0x3a3c3f, deep: 0x0d0e0f, side: 0x1c1d1f, thick: 0.09, dish: 0.03, far: 3, wide: 0.6 },
}
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
function build(level) {
  const fine = level === 0, cover = new Out(), half = new Out(), lines = new Out(), one = new Out()
  const steel = L.paint, black = with_(L.dull, { rgb: 0x17191b }), glass = L.glass, dark = L.roofglass
  // A flat piece with its corners in order; "toward" tells its outer side.
  const flat = (pts, look, toward, { lift = 0, to = cover, uv } = {}) => {
    let n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
    if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) n = n.map((v) => -v)
    const id = pts.map((p, i) => to.point([Math.max(0, p[0] + n[0] * lift), p[1] + n[1] * lift, p[2] + n[2] * lift], n, look, ...(uv?.[i] ?? [0, 0])))
    for (let i = 1; i < id.length - 1; i++) to.face(id[0], id[i], id[i + 1])
  }
  const SIDE = [1, 0.1, 0], UP = [0.1, 1, 0], AHEAD = [0, 0.2, 1], BACK = [0, 0.2, -1]
  // The four lines of the body: crease along the side, edge of the roof, foot.
  const crease = (z) => [z > 2.3 ? mix(w, 0.955, (z - 2.3) / 0.42) : z < -2.4 ? mix(w, 0.965, (-2.4 - z) / 0.42) : w, mix(1.15, 0.95, (z + zn) / (2 * zn)), z]
  const peak = [0.66, 1.775, 0.3], nose = [0.9, 1.0, 2.62], tail = [0.87, 1.235, -2.79]
  const edge = (z) => { const [a, t] = z > peak[2] ? [nose, (z - peak[2]) / (nose[2] - peak[2])] : [tail, (z - peak[2]) / (tail[2] - peak[2])]; return [mix(peak[0], a[0], t), mix(peak[1], a[1], t), z] }
  const foot = (y, z) => { const c = crease(z), t = (c[1] - y) / (c[1] - 0.42); return [c[0] - 0.075 * t, y, z - (z > 2.3 ? 0.06 : z < -2.3 ? -0.03 : 0) * t] }
  // Side below the crease, cut out over the wheels at sharp corners.
  const cut = (k, d) => { const z = m.axles[k], s = k ? -1 : 1; return [[z + s * (0.56 + d), 0.4], [z + s * (0.38 + d * 0.8), 0.85 + d], [z - s * (0.34 + d * 0.8), 0.885 + d], [z - s * (0.62 + d), 0.4]] }
  const [a, b] = [cut(0, 0.055), cut(1, 0.055)], sill = 0.5
  const on = (line, y, i) => { const [p, q] = [line[i], line[i + 1]]; return [mix(p[0], q[0], (y - p[1]) / (q[1] - p[1])), y] }
  const S = ([z, y]) => (y >= crease(z)[1] ? crease(z) : foot(y, z)), c = (z) => { const q = crease(z); return [z, q[1]] }
  const strip = (pts, look, o) => flat(pts.map(S), look, SIDE, o)
  // Each piece spans from an arch line to the crease.
  strip([c(2.72), [2.68, 0.62], on(a, 0.62, 0), a[1], c(a[1][0])], steel); strip([c(a[1][0]), a[1], a[2], c(a[2][0])], steel)
  const doorAt = [1.02, -0.02, -1.0], stops = [a[2][0], ...doorAt, b[2][0]]
  strip([c(a[2][0]), a[2], on(a, sill, 2), [doorAt[0], sill], c(doorAt[0])], steel); strip([c(doorAt[0]), [doorAt[0], sill], [doorAt[1], sill], c(doorAt[1])], steel); strip([c(doorAt[1]), [doorAt[1], sill], [doorAt[2], sill], c(doorAt[2])], steel)
  strip([c(doorAt[2]), [doorAt[2], sill], on(b, sill, 2), b[2], c(b[2][0])], steel); strip([c(b[2][0]), b[2], b[1], c(b[1][0])], steel); strip([c(b[1][0]), b[1], on(b, 0.62, 0), [-2.79, 0.62], c(-2.82)], steel); void stops
  // Black arches stand out; black sills with a step.
  for (const k of [0, 1]) {
    const o = cut(k, 0.07), i = cut(k, 0)
    for (let j = 0; j < 3; j++) {
      const q = [o[j], o[j + 1], i[j + 1], i[j]].map(([z, y]) => { const p = foot(y, Math.max(-2.8, Math.min(2.72, z))); return [p[0] + 0.035, p[1], p[2]] }), r = [o[j], o[j + 1]].map(([z, y]) => foot(y, Math.max(-2.8, Math.min(2.72, z))))
      flat(q, black, SIDE); flat([r[0], r[1], q[1], q[0]], black, [0.2, j === 1 ? 1 : 0.3, (j === 0) === (k === 0) ? 1 : -1])
      const deep = q.slice(2).map((p) => [0.62, p[1], p[2]]); flat([q[3], q[2], deep[0], deep[1]], L.black, [0, j === 1 ? -1 : 0, j === 1 ? 0 : (j === 0) === (k === 0) ? -1 : 1])
    }
    flat([[0.63, 0.35, m.axles[k] - 0.7], [0.63, 0.35, m.axles[k] + 0.7], [0.63, 1.0, m.axles[k] + 0.5], [0.63, 1.0, m.axles[k] - 0.5]], L.gap, [1, 0, 0])
  }
  { const z0 = on(a, 0.45, 2)[0] - 0.02, z1 = on(b, 0.45, 2)[0] + 0.02; flat([foot(sill, z0), foot(sill, z1), [w - 0.05, 0.36, z1], [w - 0.05, 0.36, z0]], black, SIDE, { lift: 0.012 }); flat([[w - 0.05, 0.36, z0], [w - 0.05, 0.36, z1], [0, 0.34, z1], [0, 0.34, z0]], L.gap, [0, -1, 0]) }
  // Side above the crease: sheet, then glass and posts on it. t runs from crease to roof.
  const U = (z, t) => { const p = crease(z), q = edge(z); return [mix(p[0], q[0], t), mix(p[1], q[1], t), z] }
  const cloth = (z0, z1, n, look) => { for (let i = 0; i < n; i++) { const p = mix(z0, z1, i / n), q = mix(z0, z1, (i + 1) / n); flat([U(p, 0), U(q, 0), U(q, 1), U(p, 1)], look, [1, 0.6, 0]) } }
  cloth(2.62, 1.5, 1, steel); cloth(1.5, 0.3, 2, steel); cloth(0.3, -1.2, 2, steel); cloth(-1.2, -2.79, 1, steel); flat([crease(2.72), crease(2.62), edge(2.62)], steel, [1, 1, 0.4]); flat([crease(-2.79), crease(-2.82), edge(-2.79)], steel, [1, 0.5, -0.2])
  const pane = (pts, look, lift) => flat(pts.map(([z, t]) => U(z, t)), look, [1, 0.6, 0], { lift })
  // Lower edge of the glass a hand above the crease, upper edge just under the roof.
  const lo = (z) => 0.055 / (edge(z)[1] - crease(z)[1]), hi = (z) => 1 - 0.07 / (edge(z)[1] - crease(z)[1]), P_ = (z, up) => [z, up ? hi(z) : lo(z)]
  const frame = (z, d) => [z, d > 0 ? hi(z) + 0.022 : lo(z) - 0.03]
  pane([frame(1.72, -1), frame(0.3, -1), frame(0.3, 1)], L.gloss, 0.008); pane([frame(0.3, -1), frame(-1.06, -1), frame(-1.42, 1), frame(0.3, 1)], L.gloss, 0.008)
  pane([P_(1.52, 0), P_(1.02, 0), P_(1.02, 1)], glass, 0.013); pane([P_(0.96, 0), P_(0.3, 0), P_(0.3, 1), P_(0.96, 1)], glass, 0.013); pane([P_(0.3, 0), P_(0.0, 0), P_(0.0, 1), P_(0.3, 1)], glass, 0.013); pane([P_(-0.07, 0), P_(-1.02, 0), P_(-1.34, 1), P_(-0.07, 1)], glass, 0.013)
  // Bonnet and windscreen are one plane, roof and bed cover another.
  const A = (x, t) => [mix(nose[0], peak[0], t) * x, mix(nose[1], peak[1], t) + 0.012 * (1 - x), mix(nose[2] + 0.13 * (1 - x), peak[2], t)], R = (x, t) => [mix(peak[0], tail[0], t) * x, mix(peak[1], tail[1], t) + 0.012 * (1 - x), mix(peak[2], tail[2], t)]
  const plane = (f, x0, x1, t0, t1, look, o) => flat([f(x0, t0), f(x1, t0), f(x1, t1), f(x0, t1)], look, UP, o)
  plane(A, 0, 1, 0, 0.36, steel); plane(A, 0, 1, 0.36, 1, L.gloss); plane(A, 0, 0.945, 0.375, 0.985, glass, { lift: 0.004 }); plane(R, 0, 1, 0, 0.4, L.gloss); plane(R, 0, 0.95, 0.012, 0.385, dark, { lift: 0.004 }); plane(R, 0, 1, 0.4, 1, steel); plane(R, 0, 0.88, 0.41, 0.985, black, { lift: 0.003 })
  if (fine) for (let i = 0; i < 26; i++) plane(R, 0, 0.87, 0.415 + i * 0.022, 0.42 + i * 0.022, L.gloss, { lift: 0.006, to: half })
  // The nose: steel, a line of light along its edge, black below.
  const NX = [0, 0.62, 0.955], N = (k, y) => { const z = [zn - 0.03, zn - 0.06, 2.72][k]; return [NX[k] * (y < 0.6 ? 0.98 : 1), y, z - (y < 0.93 ? (0.93 - y) * 0.16 : (y - 0.93) * 1.3) - (y < 0.55 ? 0.02 : 0)] }
  for (const k of [0, 1]) {
    const sheet = (y0, y1, look, o) => flat([N(k, y0), N(k + 1, y0), N(k + 1, y1), N(k, y1)], look, AHEAD, o)
    sheet(0.93, 1.0, steel); sheet(0.6, 0.93, steel); sheet(0.34, 0.6, black, { lift: 0.01 }); sheet(0.945, 0.985, L.gloss, { lift: 0.003 }); sheet(0.955, 0.975, with_(drl, { rgb: 0xf2f6fb }), { lift: 0.006 })
  }
  flat([N(2, 1.0), [0.955, 0.93, 2.72], nose], steel, [1, 1, 1]); flat([A(0, 0), A(1, 0), N(2, 1.0), N(1, 1.0), N(0, 1.0)], steel, UP)
  // Lamps sit low, in the black.
  { const p = N(1, 0.52), q = N(2, 0.52); for (const [t, s] of [[0.2, 0.07], [0.5, 0.07]]) half.box({ kind: K.head, rgb: 0xe8eef5 }, [mix(p[0], q[0], t), 0.53, mix(p[2], q[2], t) + 0.012], [0.12, s, 0.02], { ry: 0.35 }) }
  // The tail: steel gate, a red line above it, black bumper.
  const T_ = (x, y) => [x * (y < 0.6 ? 0.97 : 1), y, -2.82 + (y < 1.0 ? (1.0 - y) * 0.03 : 0) + (y > 1.2 ? 0.03 : 0)]
  const gate = (x0, x1, y0, y1, look, o) => flat([T_(x0, y0), T_(x1, y0), T_(x1, y1), T_(x0, y1)], look, BACK, o)
  gate(0, 0.965, 0.62, 1.15, steel); flat([T_(0, 1.15), T_(0.965, 1.15), [tail[0], tail[1], tail[2]], [0, tail[1] + 0.012, tail[2]]], L.gloss, BACK); gate(0, 0.96, 0.36, 0.62, black, { lift: 0.03 }); flat([[0, 1.165, -2.822], [0.94, 1.165, -2.822], [0.885, 1.205, -2.81], [0, 1.205, -2.81]], with_(red, { kind: K.strip, rgb: 0xc01a1c }), BACK, { lift: 0.006, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
  flat([[0.72, 0.5, -2.86], [0.92, 0.5, -2.86], [0.92, 0.56, -2.86], [0.72, 0.56, -2.86]], { kind: K.tail, rgb: 0x8d1117 }, BACK, { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
  // Gaps between the sheets.
  const seam = (pts, wide = 0.007) => { for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]], d = unit(sub(q, p)), out = [0.97, 0.24, 0], s = unit(cross(d, out)).map((v) => v * wide * 0.5), e = out.map((v) => v * 0.006); flat([sub(p, s), sub(q, s), q.map((v, k) => v + s[k]), p.map((v, k) => v + s[k])].map((v) => v.map((n, k) => n + e[k])), L.gap, SIDE, { to: lines }) } }
  if (level < 2) {
    seam([foot(sill, 1.02), crease(1.02), U(1.02, lo(1.02))]); seam([foot(sill, -0.02), crease(-0.02), U(-0.02, lo(-0.02))]); seam([foot(sill, -1.0), crease(-1.0), U(-1.0, lo(-1))]); seam([foot(0.62, 2.45), crease(2.45)])
    for (const [p, q] of [[T_(0.8, 0.63), T_(0.8, 1.15)]]) flat([p, [p[0] + 0.008, p[1], p[2]], [q[0] + 0.008, q[1], q[2]], q], L.gap, BACK, { lift: 0.003, to: lines })
    for (const [x0, x1, t0, t1] of [[0, 0.93, 0.34, 0.346], [0.925, 0.932, 0.02, 0.34], [0, 0.93, 0.02, 0.025]]) plane(A, x0, x1, t0, t1, L.gap, { lift: 0.003, to: lines })
    // Mirrors on a flat arm, one long wiper, plates.
    const at = U(1.22, lo(1.22)); half.rod(L.dull, [at[0] - 0.03, at[1] - 0.02, at[2]], [at[0] + 0.13, at[1] + 0.05, at[2]], 0.02, 0.018, fine ? 6 : 4); half.box(black, [at[0] + 0.2, at[1] + 0.09, at[2]], [0.22, 0.15, 0.09], { ry: 0.12, r: fine ? 0.02 : 0 }); half.box(with_(L.chrome, { rgb: 0x8f979f }), [at[0] + 0.2, at[1] + 0.09, at[2] - 0.046], [0.19, 0.12, 0.006], { ry: 0.12 })
    { const p = A(0.1, 0.37), q = A(-0.62, 0.8); one.rod(L.black, [p[0] + 0.45, p[1] + 0.02, p[2]], [q[0] - 0.1, q[1] + 0.018, q[2]], 0.012, 0.007, 4) }
    const plate = (y, z, s) => { one.box(L.dull, [0, y, z - s * 0.006], [0.544, 0.134, 0.014]); const id = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => one.point([(i - 0.5) * 0.52 * s, y + (j - 0.5) * 0.112, z + s * 0.004], [0, 0, s], { kind: K.plate, rgb: 0xffffff }, i, j)); one.quad(...id) }
    plate(0.52, zn - 0.05, 1); plate(0.5, -2.866, -1)
  }
  return { cover, half, lines, one }
}
export default { m, build }
