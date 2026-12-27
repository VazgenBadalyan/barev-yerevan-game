// What most cars have in common: a rounded body with a cabin, framed glass, doors,
// arches, mirrors and wheels. Each car brings its own lines, lamps and details.
import { area, block, both, box, circle, curve, discs, drawn, ease, either, flowing, grown, rounded, shade, turned } from './solid.mjs'

const { max, min, hypot, abs, PI, cos, sin } = Math
export const gap = (line, view = 'side', more = {}) => ({ view, line, wide: 0.006, to: 'trim_matte', fine: true, ...more })
// ---------------------------------------------------------------- wheels
// A flat piece of a wheel facing +x: an outline with a bevelled edge.
export function prism(poly, x, depth, bevel = 0.004) {
  const p = area(poly) > 0 ? poly : [...poly].reverse(), q = grown(p, -bevel), top = (a) => [x, a[0], a[1]], mid = (a) => [x - bevel * 0.8, a[0], a[1]], low = (a) => [x - depth, a[0], a[1]], t = []
  for (let i = 1; i + 1 < q.length; i++) t.push([top(q[0]), top(q[i]), top(q[i + 1])])
  for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; if (q.length === p.length) t.push([top(q[i]), mid(p[i]), mid(p[j])], [top(q[i]), mid(p[j]), top(q[j])]); t.push([mid(p[i]), low(p[i]), low(p[j])], [mid(p[i]), low(p[j]), mid(p[j])]) }
  return shade(t, 0.8)
}
export const outward = (tris) => tris.map((t) => { const u = [1, 2, 0].map((k) => t[1][k] - t[0][k]), w = [1, 2, 0].map((k) => t[2][k] - t[0][k]), ny = u[1] * w[2] - u[2] * w[1], nz = u[2] * w[0] - u[0] * w[2], nx = u[0] * w[1] - u[1] * w[0], y = (t[0][1] + t[1][1] + t[2][1]) / 3, z = (t[0][2] + t[1][2] + t[2][2]) / 3, l = hypot(nx, ny, nz); return (abs(nx) > l * 0.35 ? nx : ny * y + nz * z) < 0 ? [t[0], t[2], t[1]].map((v) => [v[0], v[1], v[2], -v[3], -v[4], -v[5]]) : t })
const spun = (p, a) => p.map(([r, s]) => [r * cos(a) - s * sin(a), r * sin(a) + s * cos(a)])
// spoke: outlines as [along the radius, across]; dark ones lie a little deeper.
export const alloy = ({ r, w, R, n, spoke = [], dark = [], cap = 0.032, dish = 0.014, bolts = 5 }) => (fine) => {
  const h = w / 2, seg = fine ? 52 : 14, list = [], x = h - dish
  list.push(['tire', outward(turned([[R - 0.004, h - 0.01], [R + 0.006, h + 0.001], [R + 0.03, h + 0.005], [(R + r) / 2 + 0.012, h + 0.005], [r - 0.016, h - 0.004], [r - 0.004, h - 0.016], [r, h - 0.034], [r, -h + 0.03], [r - 0.014, -h], [R, -h]], seg))])
  if (!fine) {
    list.push(['rim_machined', outward(turned([[R, h - 0.006], [0.0001, h - 0.02]], seg))], ['trim_matte', discs(h - 0.008, Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * 2 * PI) / n, o = (PI / n) * 0.55; return [[R * 0.4, 0], [R * 0.86, -o], [R * 0.86, o]].map(([q, b]) => [q * cos(a + b), q * sin(a + b)]) }))])
    return list
  }
  list.push(['rim_machined', outward(turned([[R + 0.004, h - 0.004], [R - 0.003, h - 0.001], [R - 0.009, h - 0.004], [R - 0.014, h - 0.02], [R - 0.024, h - 0.032], [R - 0.03, h - 0.09]], seg))])
  list.push(['trim_matte', outward(turned([[R - 0.02, h - 0.12], [0.0001, h - 0.12]], 30))], ['brake_disc', outward(turned([[0.05, h - 0.085], [R * 0.72, h - 0.085]], 36))], ['trim_gloss', block([h - 0.075, 0.02, R * 0.6], [0.05, R * 0.62, R * 0.24], 0.3, 4)])
  for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n + PI / 2; for (const p of spoke) list.push(['rim_machined', prism(spun(p, a), x, 0.034)]); for (const p of dark) list.push(['trim_gloss', prism(spun(p, a), x - 0.008, 0.03)]) }
  list.push(['rim_machined', prism(circle(0, 0, 0.062, 28), x + 0.001, 0.045, 0.006)], ['trim_gloss', prism(circle(0, 0, cap, 24), x + 0.006, 0.01, 0.003)])
  for (let i = 0; i < bolts; i++) { const a = ((i + 0.5) * 2 * PI) / bolts + PI / 2; list.push(['chrome', block([x + 0.001, 0.047 * cos(a), 0.047 * sin(a)], [0.012, 0.013, 0.013], 0.6, 2)]) }
  return list
}
// ---------------------------------------------------------------- body
// o.plan, o.flank, o.top, o.nose, o.tail, o.roof, o.screen, o.back and o.post are
// curves; see the cars for what each means.
export function car(o) {
  const { L, W, H, front, rear, arch, wheelY, low, cabin: k = {} } = o, R = { shoulder: 0.045, nose: 0.05, tail: 0.05, roof: 0.09, pillar: 0.06, foot: 0.03, sill: 0.035, ...o.radius }
  const lip = (z, y) => (o.lip ?? 0.012) * max(...[front, rear].map((c) => { const q = hypot(z - c, y - wheelY) - arch; return q < 0 ? 1 : 1 - ease(0.004, o.lipWide ?? 0.07, q) })) * ease(low, low + 0.12, y)
  const wide = (y, z) => o.plan(z) - o.flank(y, z) + lip(z, y), F = (x, y) => L - o.nose(y) - o.bow[0] * (abs(x) / W) ** o.bow[1], T = (x, y) => -L + o.tail(y) + o.sweep[0] * (abs(x) / W) ** o.sweep[1]
  const wind = (x, y) => o.screen(y) - (k.bow ?? 0.14) * (abs(x) / 0.7) ** 2.2, hind = (x, y) => o.back(y) + (k.sweep ?? 0.1) * (abs(x) / 0.7) ** 2.2, side = (y, z) => o.post(y) - (k.taper ?? 0.05) * ((z - (k.mid ?? -0.2)) / 1.2) ** 2
  const solid = (x, y, z) => {
    let b = both(x - wide(y, z), y - o.top(z) - (o.crown ?? 0.03) * (1 - (x / W) ** 2) - (o.press?.(x, z) ?? 0), R.shoulder)
    b = both(b, (z - F(x, y)) * 0.9, R.nose)
    b = both(b, (T(x, y) - z) * 0.9, R.tail)
    b = both(b, low + (o.rise ?? 0.05) * ease(L - 0.7, L, abs(z)) - y, R.sill)
    let c = both(x - side(y, z), y - o.roof(z) + (k.arc ?? 0.045) * (x / 0.6) ** 2.4, R.roof)
    c = both(c, (z - wind(x, y)) * 0.62, R.pillar)
    c = both(c, (hind(x, y) - z) * (k.steep ?? 0.62), R.pillar)
    c = both(c, low + 0.25 - y, 0.02)
    const d = either(b, c, R.foot)
    return o.more ? o.more(x, y, z, d) : d
  }
  const waist = o.waist, above = (x, y, z) => y > waist - 0.02 && y > o.top(z) - 0.06, below = (x, y) => y < (o.lid ?? waist + 0.05), D = o.doors
  const pane = (shape, i, r = 0.02) => { const s = rounded(shape, r, 5); return [{ view: 'side', from: 'trim_gloss frame', shape: s, to: 'glass', deep: 0.004 }] }
  const screenAt = o.windscreen, rearAt = o.rearWindow
  const cuts = [
    ...[front, rear].map((c) => ({ view: 'side', shape: circle(c, wheelY, arch, 52), to: 'gone', within: (x) => x > W * 0.6 })),
    ...(o.first ?? []),
    { view: 'side', shape: (D.frames ?? [D.glass]).map((g) => rounded(g, 0.03, 7)), to: 'trim_gloss frame', deep: 0.003, within: above, least: 0.3 },
    ...(o.bright ? [{ view: 'side', from: 'trim_gloss frame', line: o.bright, wide: 0.014, to: 'chrome', deep: -0.004, fine: true }] : []),
    ...D.panes.flatMap((p, i) => pane(p, i)),
    { view: 'front', shape: grown(rounded(screenAt, 0.05, 6), 0.014), to: 'trim_gloss seal', deep: 0.002, within: above, least: 0.1 }, { view: 'front', from: 'trim_gloss seal', shape: rounded(screenAt, 0.05, 6), to: 'glass', deep: 0.001, least: 0.1 },
    { view: 'rear', shape: grown(rounded(rearAt, 0.05, 6), 0.014), to: 'trim_gloss seal2', deep: 0.002, within: (x, y) => y > Math.min(...rearAt.map((p) => p[1])) - 0.03, least: 0.1 }, { view: 'rear', from: 'trim_gloss seal2', shape: rounded(rearAt, 0.05, 6), to: 'glass', deep: 0.001, least: 0.1 },
    ...D.gaps.map((l) => gap(flowing(l), 'side', { within: (x, y) => x > W * 0.5 })),
    ...(D.handles ?? []).flatMap(([z, y, tilt = 0]) => [{ view: 'side', shape: circle(z + 0.01, y, 0.052, 20, 0.024), to: 'paint', deep: 0.003, bowl: 0.012, fine: true }]),
    ...(o.cuts ?? []),
  ]
  // What is drawn on the front or back stays there, and the underside is dark.
  for (const c of cuts) if (c.view !== 'side' && c.view !== 'top' && !c.from) { const more = c.within, way = c.view === 'front' ? 1 : -1; c.within = (x, y, z) => (z * way > L - (o.ends ?? 0.62) || y > waist) && (!more || more(x, y, z)) }
  if (!o.tidy) cuts.push({ view: 'top', face: 'bottom', shape: box(0, -3, 2, 3), to: 'trim_matte', least: 0.45, within: (x, y) => y < low + 0.12 })
  const parts = (fine) => {
    const list = [], put = (m, t) => list.push([m, t])
    for (const c of [front, rear]) {
      const s0 = max(-0.35, Math.asin((low - 0.02 - wheelY) / arch)), n = fine ? 28 : 10, t = [], p = (u, x) => [x, wheelY + arch * sin(u), c + arch * cos(u)], N = (u) => [0, -sin(u), -cos(u)]
      for (let i = 0; i < n; i++) { const [u, w] = [i, i + 1].map((q) => s0 + (q / n) * (PI - 2 * s0)), X = (a) => { const [, y, z] = p(a, 0); return wide(y, z) - 0.004 }, q = [[...p(u, X(u)), ...N(u)], [...p(w, X(w)), ...N(w)], [...p(w, 0.45), ...N(w)], [...p(u, 0.45), ...N(u)]]; t.push([q[0], q[1], q[2]], [q[0], q[2], q[3]], [[0.45, wheelY, c, 1, 0, 0], [...p(u, 0.45), 1, 0, 0], [...p(w, 0.45), 1, 0, 0]]) }
      put('trim_matte', t)
    }
    if (o.mirror) {
      const [z, y, m = 'paint'] = o.mirror, x = side(y, z) + 0.13
      put(m, block([x, y, z], [0.2, 0.13, 0.125], 0.52, fine ? 9 : 3, [0, 0.16, 0])), put('trim_gloss', block([x - 0.12, y - 0.045, z + 0.03], [0.12, 0.04, 0.06], 0.5, 3))
      if (fine) put('mirror_glass', block([x - 0.008, y + 0.002, z - 0.055], [0.165, 0.1, 0.012], 0.35, 5, [0, 0.16, 0]))
    }
    if (fine) {
      for (const [z, y, tilt = 0] of D.handles ?? []) put(o.handles ?? 'paint', block([wide(y, z) + 0.012, y + 0.004, z], [0.022, 0.026, 0.17], 0.45, 5, [tilt, 0, 0]))
      for (const [x, u, a] of o.wipers ?? [[0.52, 0.56, 0.12], [-0.12, 0.54, 0.1]]) {
        const y0 = Math.min(...screenAt.map((p) => p[1])) + 0.012, at = (q) => { const X = x - q * cos(a), Y = y0 + q * sin(a); return [X, Y, wind(X, Y) + 0.016] }, line = [0, 1, 2, 3, 4, 5].map((i) => at((i / 5) * u))
        put('trim_matte whole', drawn([[-0.004, -0.008], [0.004, -0.008], [0.003, 0.005], [-0.003, 0.005]], line, [0, 0, 1]))
      }
    }
    o.parts?.(put, fine, { wide, F, T, side, wind, hind })
    return list
  }
  return { key: o.key, name: o.name, mass: o.mass, half: o.half ?? L, wide: W + 0.03, roof: H, stance: [W - o.tyre / 2 - 0.03, wheelY, front, rear], plates: o.plates, solid, cuts, parts, wheel: o.wheel, grain: o.grain, at: { wide, F, T, side } }
}
// A lens with a dark edge, set into the front or back.
let count = 0
export function lens(view, shape, to, { deep = 0.004, out = 0.004, inside = [], edge = 0.006, within, least = 0.08, bed = 'trim_gloss', from = 1.75 } = {}) {
  const id = ++count, a = bed + ' bed' + id, b = to + ' lens' + id
  // Lamps wrap around a corner, but never run along the side.
  if (view !== 'side') { const more = within, way = view === 'front' ? 1 : -1; within = (x, y, z) => z * way > from && (!more || more(x, y, z)) }
  return [{ view, shape: grown(shape, edge), to: a, deep, within, least }, { view, from: a, shape, to: b, deep: -out, least }, ...inside.map((c) => ({ view, from: b, least, fine: true, ...c }))]
}
