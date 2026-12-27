// What most cars have: windows between posts, door gaps, handles, mirrors, wipers,
// plates, lamps, exhausts, roof rails and wheels with real spokes.
import { Out, L, with_, K, panels, T, mix, clamp, soft, curve, round, dense, circle, band, grown, unit, along } from './build.mjs'
import { Sheet } from './sheet.mjs'
const { hypot, abs, min, max, sin, cos, PI, sign } = Math

// Keep what lies on the side of the line a-b where the test is positive.
export function clip(poly, a, b, s = 1) {
  const d = (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * s, out = []
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], dp = d(p), dq = d(q)
    if (dp >= 0) out.push(p)
    if (dp * dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }
  })
  return out
}
// The panes of a window line, cut apart by its posts [z above, z below, width].
export function panes(shape, posts, gap = 0.012) {
  const all = [...posts].sort((a, b) => b[1] - a[1]), out = [], [y0, y1] = [min(...shape.map((p) => p[1])), max(...shape.map((p) => p[1]))]
  for (let i = 0; i <= all.length; i++) {
    let poly = grown(shape, -gap)
    const line = (p, d) => { const z = (y) => mix(p[1], p[0], (y - y0) / (y1 - y0)) + d; return [[z(0), 0], [z(3), 3]] }
    if (i > 0) { const [a, b] = line(all[i - 1], -all[i - 1][2] / 2); poly = clip(poly, a, b, 1) }
    if (i < all.length) { const [a, b] = line(all[i], all[i].at(2) / 2); poly = clip(poly, a, b, -1) }
    if (poly.length > 2) out.push(poly)
  }
  return out
}

// Gaps of the doors, bonnet, boot and flaps, seen from the side unless said otherwise.
export const seams = (pen, list, o) => list.forEach((p) => pen.seam(p, o))
export function handle(pen, z, y, { long = 0.21, high = 0.03, out = 0.03, look = with_(L.paint, { panel: panels.doors }), turn = 0, cup = true, flush = false } = {}) {
  const [u] = pen.S(z, y)
  if (flush) { pen.side(round([[z - long / 2, y - high / 2], [z + long / 2, y - high / 2], [z + long / 2, y + high / 2], [z - long / 2, y + high / 2]], high / 2.2, 3), with_(look, { depth: 0.001, wall: L.gap })); if (pen.fine) outline(pen, round([[z - long / 2, y - high / 2], [z + long / 2, y - high / 2], [z + long / 2, y + high / 2], [z - long / 2, y + high / 2]], high / 2.2, 2), 0.004); return }
  if (pen.fine && cup) pen.side(circle(z + 0.01, y - 0.004, long * 0.36, 14, high * 0.95), with_(L.paint, { panel: panels.doors, depth: -0.012 }))
  pen.bump(u, y, long, high, out, look, { turn, nu: pen.fine ? 9 : 2, nv: pen.fine ? 4 : 2 })
}
export const outline = (pen, poly, w = 0.005, from = 'side', look = L.gap) => pen.seam([...poly, poly[0]], { w, from, look })

// A round, closed body between a front and a back; colour by height.
export function pod(out, c, size, look, { nu = 10, nv = 7, e = 0.7, turn = 0, tilt = 0 } = {}) {
  const pw = (v, k) => sign(v) * abs(v) ** k, ct = cos(turn), st = sin(turn)
  out.grid(nu, nv, (i, j) => {
    const a = (i / nu) * 2 * PI, b = (j / nv - 0.5) * PI
    const x = pw(cos(b), e) * pw(cos(a), e) * size[0] / 2, y = pw(sin(b), e) * size[1] / 2, z = pw(cos(b), e) * pw(sin(a), e) * size[2] / 2
    return [c[0] + x * ct + z * st, c[1] + y + x * tilt, c[2] - x * st + z * ct]
  }, (i, j) => (typeof look === 'function' ? look(i / nu, j / nv) : look), { out: (p) => [p[0] - c[0], p[1] - c[1], p[2] - c[2]] })
}
// The outside mirror: a shell in the colour of the car, a dark foot, the glass behind.
export function mirror(pen, z, y, { size = [0.2, 0.135, 0.115], out = 0.1, lower = L.dull, shell = with_(L.paint, { panel: panels.mirror }), lamp = true, foot = 0.05, turn = 0.16, drop = 0.03 } = {}) {
  const { half, body: b, fine } = pen, [x0] = b.skin(...pen.S(z, y)), x = x0 + out + size[0] * 0.3
  const f = fine ? {} : { nu: 6, nv: 4 }
  pod(half, [x, y, z], size, (i, j) => (j < 0.3 ? lower : shell), { ...f, turn, e: 0.72, nu: fine ? 12 : 6, nv: fine ? 8 : 4 })
  half.box(with_(L.chrome, { rgb: 0x8f979f }), [x + 0.002, y + 0.002, z - size[2] * 0.47], [size[0] * 0.8, size[1] * 0.72, 0.008], { ry: turn })
  if (fine && lamp) half.box({ kind: K.blink, rgb: 0xd8872c }, [x + size[0] * 0.2, y + size[1] * 0.02, z + size[2] * 0.4], [size[0] * 0.42, 0.012, 0.012], { ry: turn + 0.35 })
  half.rod(lower, [x0 - 0.02, y - drop - 0.02, z + 0.012], [x - size[0] * 0.22, y - size[1] * 0.3, z], foot * 0.62, foot * 0.4, fine ? 7 : 4)
  if (fine) half.box(lower, [x0 - 0.004, y - drop - 0.012, z + 0.01], [0.022, 0.05, 0.14], { rx: -0.12 })
}
// A number plate in its frame, leaning like the metal behind it. "from": front or back;
// it is made once, not mirrored.
export function plate(pen, from, y, { x = 0, wide = 0.52, high = 0.112, off = 0.012, tilt } = {}) {
  const { one, body: b } = pen, back = from === 'back', s = back ? -1 : 1
  const far = (X, Y) => s * b.skin(...(back ? pen.B(abs(X), Y) : pen.F(abs(X), Y)))[2], h = high / 2
  const lean = tilt ?? clamp(Math.atan2(far(x, y + h) - far(x, y - h), high), -0.75, 0.3)
  const need = max(...[-1, 0, 1].flatMap((i) => [0, 0.5, 1].map((j) => far(x + (j * wide) / 2, y + i * h * cos(lean)) - i * h * sin(lean))))
  const z = s * (need + 0.007 + max(0, off - 0.012))
  const at = (i, j, d) => [x + (i - 0.5) * (wide + d) * (back ? -1 : 1), y + (j - 0.5) * (high + d) * cos(lean), z + s * ((j - 0.5) * (high + d) * sin(lean))]
  const n = unit([0, -sin(lean), s * cos(lean)])
  const face = (d, l, lift) => one.quad(...[[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const q = at(i, j, d); return one.point([q[0], q[1] + n[1] * lift, q[2] + n[2] * lift], n, l, i, j) }))
  if (pen.fine) one.box(L.dull, [x, y - n[1] * 0.006, z - n[2] * 0.006], [wide + 0.024, high + 0.022, 0.014], { rx: s * lean })
  face(0, { kind: K.plate, rgb: 0xffffff }, 0.0035)
}
// The window of a steep tail, drawn as half an outline [x, y] seen from behind.
export function rear(pen, poly, { frame = 0.03, black = true } = {}) {
  const o = round(poly, 0, pen.fine ? 4 : 2)
  if (black && pen.fine) pen.back(o, with_(L.gloss, { depth: -0.003, wall: L.gap }))
  pen.back(pen.fine ? inner(o, frame) : o, with_(L.glass, { depth: -0.005, wall: L.gap }))
}
// Half an outline made smaller, except along the middle of the car.
export const inner = (poly, d) => { const all = [...poly, ...poly.filter((q) => q[0] > 1e-6).reverse().map(([x, y]) => [-x, y])]; return clip(grown(all, -d), [0, 0], [0, 3], -1) }
// The edge over the rear window: a flat wing that goes on where the roof ends.
export function wing(pen, { x = 0.55, long = 0.14, in: into = 0.1, thick = 0.025, look = L.paint, under = L.gloss, sweep = 0.05, tip = -0.016 } = {}) {
  const { half, body: b, fine } = pen, n = fine ? 9 : 3, e = b.length
  const path = [[-into, 0.004], [-into * 0.75, 0.011], [long * 0.5, 0.009], [long, tip], [long - 0.004, tip - thick * 0.7], [long * 0.5, -thick - 0.006], [-into * 0.2, -thick - 0.02]]
  half.grid(n, path.length - 1, (i, j) => {
    const X = (i / n) * x, k = (X / x) ** 2, [d, h] = path[j], s = e + (d > 0 ? d * (1 - k * sweep / long * 1.2) : d), p = b.top(X, s), m = b.topNormal(X + 0.001, min(s, e - 0.02))
    return [p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h]
  }, (i, j) => (j >= 3 ? under : look), { normal: (i, j) => {
    const a = path[max(0, j - 1)], c = path[min(path.length - 1, j + 1)], m = b.topNormal((i / n) * x + 0.001, e - 0.02), back = unit([0, m[2], -m[1]]), d = c[0] - a[0], h = c[1] - a[1]
    return unit([0, 1, 2].map((q) => m[q] * d - back[q] * h))
  } })
}
// A bumper of its own: a bar that follows the body from the middle to a place on the side.
export function bumper(pen, from, y0, y1, out, end, look = L.dull, { strip, r = 0.35, into = 0.02 } = {}) {
  const { half, body: b, fine } = pen, u0 = from === 'front' ? 0 : b.around, u1 = pen.S(end, (y0 + y1) / 2)[0], n = fine ? 16 : 6, h = y1 - y0
  const prof = [[y0 + h * 0.12, -into], [y0, out * 0.55], [y0 + h * 0.18, out], [y1 - h * 0.18, out], [y1, out * 0.6], [y1 - h * 0.02, -into]], mid = (y0 + y1) / 2
  const at = (t, y, d) => { const u = mix(u0, u1, t), p = b.skin(u, mid), q = b.skinNormal(u, mid), l = hypot(q[0], q[2]) || 1, k = t > 0.94 ? (1 - t) / 0.06 : 1; return [max(0, p[0] + (q[0] / l) * d * mix(0.3, 1, k)), y, p[2] + (q[2] / l) * d * mix(0.3, 1, k)] }
  const nor = (t, dy, dd) => { const q = b.skinNormal(mix(u0, u1, t), mid), l = hypot(q[0], q[2]) || 1; return unit([(q[0] / l) * dy, -dd, (q[2] / l) * dy]) }
  half.grid(n, prof.length - 1, (i, j) => at(i / n, ...prof[j]), look, { normal: (i, j) => { const a = prof[max(0, j - 1)], c = prof[min(prof.length - 1, j + 1)]; return nor(i / n, c[0] - a[0], c[1] - a[1]) } })
  if (strip) half.grid(n, 1, (i, j) => at((i / n) * (strip.to ?? 0.9), mix(y0, y1, strip.at) + (j - 0.5) * strip.high, out + 0.004), strip.look, { normal: (i) => nor((i / n) * (strip.to ?? 0.9), 1, 0) })
}
// A protecting strip along the doors.
export function strip(pen, z0, z1, y0, y1, high, { h = 0.045, look = L.dull, out = 0.012 } = {}) {
  const { half, body: b, fine } = pen, n = fine ? 12 : 3
  half.grid(n, 3, (i, j) => { const z = mix(z0, z1, i / n), y = mix(y0, y1, i / n) + ([-0.5, -0.32, 0.32, 0.5][j]) * h, [u] = pen.S(z, y), p = b.skin(u, y); return [p[0] + ([0, 1, 1, 0][j] * (i && i < n ? 1 : 0.2)) * out, y, p[2]] }, look, { normal: (i, j) => unit([1, [-0.8, -0.2, 0.2, 0.8][j], 0]) })
}
export function antenna(pen, z, { x = 0, long = 0.4, lean = 0.75 } = {}) {
  if (!pen.fine) return
  const [, s] = pen.body.T(x, z), p = pen.body.top(x, s)
  pen.one.rod(L.black, p, [p[0], p[1] + long * cos(lean), p[2] - long * sin(lean)], 0.006, 0.002, 4)
}
// The upright ring on the bonnet of older saloons.
export function mascot(pen, z) {
  if (!pen.fine) return
  const [, s] = pen.body.T(0, z), p = pen.body.top(0, s)
  pen.one.shape(new T.TorusGeometry(0.036, 0.0045, 4, 14), L.chrome, new T.Matrix4().setPosition(p[0], p[1] + 0.052, p[2]))
  pen.one.rod(L.chrome, p, [p[0], p[1] + 0.018, p[2]], 0.012, 0.005, 6)
}
export const round_ = (x, y, r, n = 18) => circle(x, y, r, n)
// A single window: rubber or bright edge, dark frame, glass. "from": side, front or back.
export function window(pen, poly, { from = 'side', trim = L.rubber, edge = 0.014, frame = 0.02, glass = L.glass, r = 0.05, uv = false } = {}) {
  const o = round(poly, r, pen.fine ? 3 : 1), half = from !== 'side' && min(...poly.map((q) => q[0])) < 0.02
  if (trim) pen[from](half ? inner(o, -edge) : grown(o, edge), with_(trim, { depth: 0.004 }))
  if (frame && pen.fine) pen[from](o, with_(L.gloss, { depth: -0.003, wall: L.gap }))
  pen[from](frame && pen.fine ? (half ? inner(o, frame) : grown(o, -frame)) : o, with_(glass, { depth: -0.006, wall: L.gap }), { uv })
}
// A panel laid on one side of the car only: side 1 is left, -1 right.
export function overlay(pen, side, z0, z1, y0, y1, look, { lift = 0.012, n = 3, uv = false } = {}) {
  const { one, body: b } = pen
  one.grid(n, 2, (i, j) => { const z = mix(z0, z1, i / n), y = mix(y0, y1, j / 2), p = b.skin(...pen.S(z, y)); return [side * (p[0] + lift), y, z] }, look, { out: [side, 0, 0], uv: uv ? (i, j) => [side > 0 ? 1 - i / n : i / n, j / 2] : undefined })
}
export function rearWiper(pen, x, y, { long = 0.34, turn = 0.1 } = {}) {
  if (!pen.fine) return
  const { one, body: b } = pen, P_ = (X, Y, d) => { const q = b.skin(...pen.B(abs(X), Y)); return [X, Y, q[2] - d] }
  one.rod(L.black, P_(x, y, 0.018), P_(x + long * cos(turn), y + long * sin(turn), 0.014), 0.012, 0.007, 5)
  one.box(L.black, P_(x, y, 0.01), [0.05, 0.045, 0.03])
}
// Two arms resting at the foot of the windscreen (made once).
export function wipers(pen, { arms = [[-0.52, 0.08, 0.6], [0.16, 0.76, 0.52]], up = 0.05 } = {}) {
  if (!pen.fine) return
  const { one, body: b } = pen, q = pen.mark('screen')
  for (const [x0, x1] of arms) {
    const P = (x, s, d) => { const p = b.top(abs(x), q.from + s), n = b.topNormal(abs(x) + 0.001, q.from + s); return [x + (x < 0 ? -n[0] : n[0]) * d, p[1] + n[1] * d, p[2] + n[2] * d] }
    one.rod(L.black, P(x0, -0.03, 0.012), P(mix(x0, x1, 0.55), up + 0.035, 0.022), 0.009, 0.006, 5)
    one.rod(L.black, P(x0 + (x1 - x0) * 0.1, up + 0.01, 0.012), P(x1, up + 0.055, 0.012), 0.008, 0.007, 4)
  }
}
export function fin(pen, z, { size = [0.05, 0.055, 0.17], look = L.paint } = {}) {
  const { one, body: b } = pen, [, s] = b.T(0, z), p = b.top(0, s), t = b.topNormal(0.001, s)
  const lean = Math.atan2(-t[2], t[1]), rows = pen.fine ? 5 : 2
  one.grid(pen.fine ? 6 : 4, rows, (i, j) => {
    const a = (i / (pen.fine ? 6 : 4)) * 2 * PI, k = j / rows, w = (1 - k) ** 0.8, z_ = sin(a) * 0.5 * size[2] * mix(1, 0.25, k) - k * size[2] * 0.38, x = cos(a) * 0.5 * size[0] * max(0.12, w), y = k * size[1] - 0.004
    return [p[0] + x, p[1] + y * cos(lean) - z_ * sin(-lean), p[2] + z_ * cos(lean) + y * sin(-lean) * -1]
  }, look, { out: (q) => [q[0], 0.35, q[2] - p[2]] })
}
export function rails(pen, z0, z1, { x = 0.06, high = 0.045, look = L.satin, r = 0.013 } = {}) {
  const { half, body: b, fine } = pen, n = fine ? 9 : 3, pts = Array.from({ length: n + 1 }, (_, i) => {
    const z = mix(z0, z1, i / n), [, s] = b.T(0.5, z), X = b.at(s, 'half') - x, p = b.top(X, s), k = Math.min(1, min(i, n - i) / (fine ? 1.4 : 1)); return [X, p[1] + high * k + (k ? 0 : -0.005), z]
  })
  for (let i = 0; i < n; i++) half.rod(look, pts[i], pts[i + 1], r, r, fine ? 6 : 4)
}
export function pipe(pen, x, y, { r = 0.034, back = 0.03, wide = 1, both = true, look = L.chrome } = {}) {
  const { body: b, fine } = pen, out = both ? pen.half : pen.one, z = b.skin(...pen.B(abs(x), y + 0.06))[2]
  const m = new T.Matrix4().makeRotationX(PI / 2).setPosition(x, y, z + 0.05 - back)
  m.scale(new T.Vector3(wide, 1, 1))
  out.shape(new T.CylinderGeometry(r, r, 0.14, fine ? 12 : 6, 1, true), look, m)
  out.shape(new T.CircleGeometry(r * 0.96, fine ? 12 : 6).rotateY(PI), L.gap, new T.Matrix4().makeScale(wide, 1, 1).setPosition(x, y, z - back + 0.0))
}
// A round lamp bowl within a lamp: centre, radius; "from" front, side or back.
export function bowl(pen, from, x, y, r, { ry = r, kind = K.head, rgb = 0xe9eef4, depth = -0.02, only, ring = 0, ringLook = L.satin } = {}) {
  const draw = { front: 'front', side: 'side', back: 'back' }[from], n = pen.fine ? 16 : 7, around = with_(ringLook, { depth: depth + 0.012 })
  if (ring && pen.fine) pen[draw](circle(x, y, r + ring, n, ry + ring), around, { only })
  // The red of a round lamp says: one bowl, not two side by side.
  const one = kind === K.head ? 0x400000 | (rgb & 0xffff) : rgb
  pen[draw](circle(x, y, r, n, ry), { ...L.paint, kind, rgb: one, depth, panel: 0, wall: with_(L.satin, {}) }, { uv: true, only: only && ((l) => l === around || only(l)) })
}
export const badge = (pen, from, y, r, { look = L.chrome, high = 0.008, ry = r, back = L.gloss, x = 0 } = {}) => {
  const { one, body: b } = pen, tail = from === 'back', [u] = tail ? pen.B(x, y) : pen.F(x, y), q = b.on(u, y)
  const n = pen.fine ? 14 : 6
  const disc = (k, d, l) => { const m = one.rows.length; one.point([q.p[0], q.p[1], q.p[2] + q.n[2] * d], q.n, l); for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, X = q.p[0] + cos(a) * r * k, Y = q.p[1] + sin(a) * ry * k, z = b.on(tail ? pen.B(abs(X), Y)[0] : pen.F(abs(X), Y)[0], Y).p[2]; one.point([X, Y, z + q.n[2] * d], q.n, l); if (i) one.face(m, m + i, m + i + 1) } }
  if (pen.fine) disc(1, high, look)
  if (pen.fine) disc(0.86, high + 0.002, back)
  return disc
}

// ---------------------------------------------------------------- wheels
// Radius 1, the face looks to +x, the middle of the tyre at x = 0. "spec":
//  size: where tyre and metal meet (0.62 .. 0.78); wide: half of the tyre;
//  form: a list of windows for one of n equal parts, drawn as [angle share, radius] or
//  through windows(n) -> polygons in the plane; face and deep: the colours.
export function wheel(spec, level) {
  const out = new Out(), { size = 0.72, wide = 0.33, n = 5, face = 0xb9bec4, deep = 0x17181a, cap = 0.13, dish = 0.06, rimWide = 0.045, windows, lugs = 5, tyre = 0x17181a, whole = false, paintTwo } = spec
  const fine = level === 0, seg = fine ? 28 : level === 1 ? 14 : 10
  const ring = (profile, look, wheel_ = 1, segs = seg) => out.grid(segs, profile.length - 1, (i, j) => { const a = (i / segs) * 2 * PI, [x, r] = profile[j]; return [x, sin(a) * r, cos(a) * r] }, look, { normal: (i, j) => {
    const a = (i / segs) * 2 * PI, p = profile[max(0, j - 1)], q = profile[min(profile.length - 1, j + 1)], nx = -(q[1] - p[1]), nr = q[0] - p[0], l = hypot(nx, nr) || 1, s = profile.flip ? -1 : 1
    return [(nx / l) * -s, (nr / l) * -s * sin(a), (nr / l) * -s * cos(a)]
  }, wheel: wheel_ })
  const rubber = { kind: K.plain, rgb: tyre }, metal = { kind: K.metal, rgb: face, depth: 0 }, dark = { kind: K.plain, rgb: deep, depth: 0 }
  const w = wide
  // The inner side: the wall of the tyre, closed by the dark of the drum.
  const back = (r, k = level === 2 ? 6 : seg / 2) => out.grid(k, 1, (i, j) => { const a = (i / k) * 2 * PI; return [-w * (j ? 0.95 : 0.7), sin(a) * r * j, cos(a) * r * j] }, rubber, { normal: () => [-1, 0, 0] })
  if (level === 2) {
    // Far away the face is a drawing.
    const at = (i, j) => { const a = (i / seg) * 2 * PI; return [w * 0.96, sin(a) * j, cos(a) * j] }
    out.grid(seg, 1, at, { kind: K.wheel, rgb: (spec.far ?? 0) << 16 }, { normal: () => [1, 0, 0], uv: (i, j) => { const a = (i / seg) * 2 * PI; return [0.5 + (cos(a) * j) / 2, 0.5 + (sin(a) * j) / 2] } })
    ring([[w * 0.96, 1], [-w, 1]], rubber); back(1)
    return out
  }
  // The tyre: side wall, shoulder, tread.
  const prof = fine ? [[w * 0.78, size + 0.012], [w * 0.97, size + 0.07], [w * 1.0, (size + 1) / 2 + 0.02], [w * 0.9, 0.955], [w * 0.74, 0.994], [w * 0.3, 1], [-w * 0.74, 0.997], [-w * 0.95, 0.94]] : [[w * 0.84, size + 0.01], [w * 0.98, (size + 1) / 2], [w * 0.76, 0.99], [-w * 0.8, 0.99]]
  ring(prof, rubber); back(prof.at(-1)[1])
  // The edge of the rim and the barrel going in.
  ring(fine ? [[w * 0.62, size - rimWide - 0.012], [w * 0.8, size - rimWide * 0.55], [w * 0.83, size], [w * 0.77, size + 0.014]] : [[w * 0.7, size - rimWide], [w * 0.8, size + 0.01]], metal)
  const barrel = [[-w * 0.5, size - rimWide - 0.03], [w * 0.62, size - rimWide - 0.01]]
  if (fine) ring(barrel, { kind: K.metal, rgb: spec.barrel ?? 0x3a3d41 })
  // What one sees through the holes: the disc of the brake and the dark behind it.
  out.grid(fine ? 18 : 8, 1, (i, j) => { const a = (i / (fine ? 18 : 8)) * 2 * PI, r = j * (size - rimWide); return [-w * 0.32, sin(a) * r, cos(a) * r] }, dark, { normal: () => [1, 0, 0], wheel: 1 })
  if (fine && !whole) ring([[-w * 0.12, 0.2], [-w * 0.12, 0.46]], { kind: K.metal, rgb: 0x5b5e62 }, 1, 20)
  // The face, one part of n, drawn in [angle, radius].
  const R = size - rimWide * 0.5, x0 = w * (spec.stand ?? 0.66), prof2 = spec.profile ? curve(spec.profile) : (r) => x0 - dish * (1 - soft(0.1, R, r)) * 1.0
  const step = (2 * PI) / n, na = max(2, Math.round((fine ? 22 : 10) / n)), rs = fine ? [0, cap, 0.3, 0.46, R].filter((r, i, a) => r <= R && (!i || r > a[i - 1])) : [0, cap, 0.4, R]
  const sheet = new Sheet(Array.from({ length: na + 1 }, (_, i) => -step / 2 + (i / na) * step), rs, metal)
  const polar = (poly) => dense(poly, fine ? 0.09 : 0.4).map(([x, y]) => [Math.atan2(x, y), hypot(x, y)])
  const thick = spec.thick ?? 0.12, hole = !fine ? dark : { ...dark, depth: -thick, wall: { kind: K.metal, rgb: spec.side ?? 0x4a4d51 } }
  for (const poly of windows ?? []) sheet.paint(polar(poly.points ?? poly), poly.look ? { ...metal, ...poly.look } : { ...hole, hole: true })
  // Openings are holes: their walls stay, the floor goes.
  const place = (a, r) => [prof2(r), cos(a) * r, sin(a) * r], normal = (a, r) => { const d = (prof2(r + 0.01) - prof2(r - 0.01)) / 0.02; return unit([1, -d * cos(a), -d * sin(a)]) }
  const part = new Out()
  part.sheet(sheet, place, normal)
  const kept = new Out(); kept.rows = part.rows
  for (let i = 0; i < part.index.length; i += 3) { const t = part.index.slice(i, i + 3); if (!fine || !t.every((v) => part.rows[v].kind === K.plain && part.rows[v].rgb === deep && part.rows[v].p[0] < prof2(hypot(part.rows[v].p[1], part.rows[v].p[2])) - thick * 0.6 && part.rows[v].n[0] > 0.5)) kept.index.push(...t) }
  for (let k = 0; k < n; k++) {
    const a = k * step, c = cos(a), s = sin(a), from = out.rows.length, turn = (v) => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]
    for (const q of kept.rows) out.rows.push({ ...q, p: turn(q.p), n: turn(q.n), wheel: 1 })
    for (const i of kept.index) out.index.push(from + i)
  }
  if (fine) {
    // The cap in the middle and the bolts around it.
    ring([[prof2(cap * 0.7) + 0.022, 0.0001], [prof2(cap * 0.7) + 0.02, cap * 0.52], [prof2(cap * 0.7) + 0.002, cap * 0.62]], { kind: K.metal, rgb: spec.capLook ?? 0x202225 }, 1, 12)
    for (let k = 0; k < lugs; k++) { const a = ((k + 0.5) / lugs) * 2 * PI, r = cap * 1.32; out.shape(new T.CylinderGeometry(0.022, 0.022, 0.03, 5).rotateZ(PI / 2), { kind: K.metal, rgb: 0x6d7176 }, new T.Matrix4().setPosition(prof2(r) + 0.004, cos(a) * r, sin(a) * r), 1) }
  }
  for (const q of out.rows) q.wheel = 1
  return out
}
// Windows of common rims, in the plane with +y along the middle of the part.
const from = (a, r) => [sin(a) * r, cos(a) * r]
export const rims = {
  // n plain spokes: the window lies between two of them, so half a part to each side.
  spokes: (n, { inner = 0.2, outer = 0.665, foot = 0.075, head = 0.06, bend = 0 } = {}) => {
    const h = PI / n
    const side = (s) => { const pts = []; for (let k = 0; k <= 4; k++) { const r = mix(inner, outer, k / 4), w = mix(foot, head, k / 4) / 2; pts.push(from(s * (h - Math.asin(min(0.98, w / r))) + bend * (k / 4) ** 1.5, r)) } return pts }
    const l = side(-1), r = side(1).reverse(), top = []
    for (let k = 1; k < 4; k++) { const a = mix(Math.atan2(l.at(-1)[0], l.at(-1)[1]), Math.atan2(r[0][0], r[0][1]), k / 4); top.push(from(a, outer)) }
    return [round([...l, ...top, ...r], 0.03, 2)]
  },
  // Pairs of spokes: a wide window and a narrow one within the pair.
  twins: (n, { inner = 0.2, outer = 0.665, spoke = 0.05, gap = 0.17, foot = 0.6 } = {}) => {
    const h = PI / n, wide = [], s = spoke
    const edge = (sg, k) => { const r = mix(inner, outer, k), off = mix(gap * foot, gap, k) / 2 + s; return from(sg * (h - Math.asin(min(0.95, off / r))), r) }
    const l = [0, 0.5, 1].map((k) => edge(-1, k)), r = [1, 0.5, 0].map((k) => edge(1, k))
    wide.push(round([...l, from(0, outer), ...r], 0.025, 2))
    // The narrow window is split by the border of the part, so it is drawn twice.
    const slot = (sg) => { const c = sg * h, P = (r, w) => from(c - (sg * w) / 2 / r, r), i = inner + 0.1; return [from(c * 1.02, i), P(i, gap * foot * 1.1), P(outer, gap), from(c * 1.02, outer)] }
    return [...wide, slot(-1), slot(1)]
  },
  // Ten or so small holes near the edge of a pressed steel wheel.
  holes: (n, { r = 0.5, size = 0.055, ry = size } = {}) => [circle(0, r, size, 10, ry)],
}
