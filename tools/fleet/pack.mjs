import { MeshoptSimplifier } from 'meshoptimizer'
// From rows of points to the arrays a car needs, equal points joined, the left half
// mirrored where asked. The same form src/carModels.js reads.
export function join(rows, index) {
  const at = new Map(), out = [], idx = [], id = new Int32Array(rows.length).fill(-1), r = (v, k) => Math.round(v * k)
  for (const i of index) {
    if (id[i] < 0) {
      const q = rows[i], key = [r(q.p[0], 8192), r(q.p[1], 8192), r(q.p[2], 8192), r(q.n[0], 40), r(q.n[1], 40), r(q.n[2], 40), q.kind, q.rgb, r(q.u, 500), r(q.v, 500), q.wheel, q.panel].join()
      let k = at.get(key)
      if (k === undefined) { k = out.push(q) - 1; at.set(key, k) }
      id[i] = k
    }
    idx.push(id[i])
  }
  const index2 = []
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]; if (a !== b && b !== c && c !== a) index2.push(a, b, c) }
  return { rows: out, index: index2 }
}
export const mirrored = ({ rows, index }) => {
  const idx = []
  for (let i = 0; i < index.length; i += 3) idx.push(index[i], index[i + 2], index[i + 1])
  return { rows: rows.map((q) => ({ ...q, p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] })), index: idx }
}
export const together = (...parts) => { const rows = [], index = []; for (const p of parts) { const n = rows.length; for (const q of p.rows) rows.push(q); for (const i of p.index) index.push(i + n) } return { rows, index } }
export function arrays({ rows, index }) {
  const n = rows.length, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), tint = new Uint8Array(n * 4), part = new Uint8Array(n * 4)
  rows.forEach((q, i) => {
    position.set(q.p, i * 3); normal.set(q.n, i * 3)
    tint.set([(q.rgb >> 16) & 255, (q.rgb >> 8) & 255, q.rgb & 255, q.kind], i * 4)
    part.set([Math.round(q.u * 255), Math.round(q.v * 255), q.wheel ?? 0, q.panel ?? 0], i * 4)
  })
  return { position, normal, tint, part, index: new Uint32Array(index) }
}

// Fewer faces where nobody can see the difference: "error" in metres.
export async function slim({ rows, index }, faces, error, weight = 0.3) {
  await MeshoptSimplifier.ready
  if (index.length / 3 <= faces && !error) return { rows, index }
  const pos = new Float32Array(rows.flatMap((r) => r.p)), look = new Float32Array(rows.flatMap((r) => r.n)), size = MeshoptSimplifier.getScale(pos, 3)
  const [list] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(index), pos, 3, look, 3, [weight, weight, weight], null, Math.min(index.length, Math.round(faces) * 3), error / size, ['Prune'])
  const map = new Map(), out = [], idx = Array.from(list, (i) => { if (!map.has(i)) map.set(i, out.push(rows[i]) - 1); return map.get(i) })
  return { rows: out, index: idx }
}

// Far away the borders between paint, glass and lamps may move a little: the shape is
// made simple as one skin, then every face asks the old one what it was made of.
export async function coarse({ rows, index }, faces, error, { colour = 0.35, normal = 0.12 } = {}) {
  await MeshoptSimplifier.ready
  const at = new Map(), pos = [], att = [], count = []
  const id = rows.map((q) => {
    const key = q.p.map((v) => Math.round(v * 220)).join()
    let k = at.get(key)
    if (k === undefined) { at.set(key, (k = count.length)); pos.push(...q.p); att.push(0, 0, 0, 0, 0, 0, 0); count.push(0) }
    const tone = q.kind === 2 || q.kind === 11 ? [0.1, 0.15, 0.9] : q.kind === 1 ? [0.6, 0.6, 0.6] : [(q.rgb >> 16) / 255, ((q.rgb >> 8) & 255) / 255, (q.rgb & 255) / 255]
    ;[...q.n, ...tone, q.kind / 20].forEach((v, i) => (att[k * 7 + i] += v)); count[k]++
    return k
  })
  count.forEach((c, k) => { for (let i = 0; i < 7; i++) att[k * 7 + i] /= c })
  const idx = []
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [id[index[i]], id[index[i + 1]], id[index[i + 2]]]; if (a !== b && b !== c && c !== a) idx.push(a, b, c) }
  const P = new Float32Array(pos), size = MeshoptSimplifier.getScale(P, 3)
  const [list] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(idx), P, 3, new Float32Array(att), 7, [normal, normal, normal, colour, colour, colour, colour], null, Math.min(idx.length, Math.round(faces) * 3), error / size, ['Prune'])
  // What the first shape is made of near a place.
  const tri = []
  for (let i = 0; i < index.length; i += 3) { const t = [rows[index[i]], rows[index[i + 1]], rows[index[i + 2]]], e = [0, 1, 2].map((k) => [Math.min(...t.map((q) => q.p[k])), Math.max(...t.map((q) => q.p[k]))]); tri.push({ t, e, look: `${t[0].kind},${t[0].rgb},${t[0].panel ?? 0}` }) }
  const nearest = (p, n, look) => {
    let best = Infinity, found = null
    for (const f of tri) {
      if (look && f.look !== look) continue
      let far = 0
      for (let k = 0; k < 3; k++) { const d = Math.max(f.e[k][0] - p[k], 0, p[k] - f.e[k][1]); far += d * d }
      if (far >= best) continue
      const nn = f.t[0].n, turn = n ? 1 - Math.max(0, nn[0] * n[0] + nn[1] * n[1] + nn[2] * n[2]) : 0, [d, w] = close(p, f.t[0].p, f.t[1].p, f.t[2].p), sum = d + turn * 0.01
      if (sum < best) { best = sum; found = { f, w } }
    }
    return found
  }
  const out = [], ids = new Map(), faces_ = []
  for (let i = 0; i < list.length; i += 3) {
    const t = [list[i], list[i + 1], list[i + 2]], c = t.map((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]])
    const u = [0, 1, 2].map((k) => c[1][k] - c[0][k]), v = [0, 1, 2].map((k) => c[2][k] - c[0][k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n)
    if (l < 1e-7) continue
    const votes = new Map()
    for (const w of [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6], [0.45, 0.45, 0.1], [0.1, 0.45, 0.45], [0.45, 0.1, 0.45]]) {
      const hit = nearest([0, 1, 2].map((k) => c[0][k] * w[0] + c[1][k] * w[1] + c[2][k] * w[2]), n.map((x) => x / l))
      if (hit) votes.set(hit.f.look, (votes.get(hit.f.look) ?? 0) + 1)
    }
    const look = [...votes].sort((a, b) => b[1] - a[1])[0][0]
    faces_.push(...t.map((k, j) => {
      const key = k + '|' + look
      if (!ids.has(key)) { const { f, w } = nearest(c[j], null, look), mean = (g) => g(f.t[0]) * w[0] + g(f.t[1]) * w[1] + g(f.t[2]) * w[2]; ids.set(key, out.push({ ...f.t[0], p: c[j], n: normalOf([0, 1, 2].map((q) => mean((g) => g.n[q]))), u: mean((q) => q.u), v: mean((q) => q.v) }) - 1) }
      return ids.get(key)
    }))
  }
  return { rows: out, index: faces_ }
}
const normalOf = (n) => { const l = Math.hypot(...n) || 1; return n.map((v) => v / l) }
// The place of a triangle nearest to p: squared distance and its shares of the corners.
function close(p, a, b, c) {
  const s = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], d = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2]
  const ab = s(b, a), ac = s(c, a), ap = s(p, a), d1 = d(ab, ap), d2 = d(ac, ap)
  const done = (w) => { const q = [0, 1, 2].map((k) => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] - p[k]); return [d(q, q), w] }
  if (d1 <= 0 && d2 <= 0) return done([1, 0, 0])
  const bp = s(p, b), d3 = d(ab, bp), d4 = d(ac, bp)
  if (d3 >= 0 && d4 <= d3) return done([0, 1, 0])
  const vc = d1 * d4 - d3 * d2
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3 || 1); return done([1 - v, v, 0]) }
  const cp = s(p, c), d5 = d(ab, cp), d6 = d(ac, cp)
  if (d6 >= 0 && d5 <= d6) return done([0, 0, 1])
  const vb = d5 * d2 - d1 * d6
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6 || 1); return done([1 - w, 0, w]) }
  const va = d3 * d6 - d5 * d4
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6) || 1); return done([0, 1 - w, w]) }
  const k = 1 / (va + vb + vc || 1)
  return done([1 - (vb + vc) * k, vb * k, vc * k])
}
