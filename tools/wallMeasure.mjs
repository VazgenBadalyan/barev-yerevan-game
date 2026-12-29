// The measuring part of wall-heights.js, without the game around it.

// Places along a wall to look at. One in the middle of a post, one every two metres of a long
// wall, and along the four edges of something wide. half: how far to look around each.
export function places(b) {
  const [a, c, e] = b.pts, across = Math.hypot(c.x - a.x, c.z - a.z), along = Math.hypot(e.x - c.x, e.z - c.z)
  if (!(across > 0.02 && along > 0.02)) return []
  const u = [(c.x - a.x) / across, (c.z - a.z) / across], v = [(e.x - c.x) / along, (e.z - c.z) / along]
  const mid = { x: (a.x + e.x) / 2, z: (a.z + e.z) / 2 }, out = []
  const line = (dir, long, off, side, thick) => {
    const n = Math.max(1, Math.min(60, Math.round(long / 2)))
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n - 0.5) * long
      out.push({ x: mid.x + dir[0] * t + off[0] * side, z: mid.z + dir[1] * t + off[1] * side, dir, half: [Math.min(0.6, long / n / 2), thick], t: (i + 0.5) / n })
    }
  }
  if (along <= 1.2) line(u, across, v, 0, along / 2 + 0.06)
  else if (across <= 1.2) line(v, along, u, 0, across / 2 + 0.06)
  else {
    for (const s of [-1, 1]) line(u, across, v, s * (along / 2 - 0.2), 0.26), line(v, along, u, s * (across / 2 - 0.2), 0.26)
  }
  return out
}
// What a triangle covers in height inside a small upright box: cut it at the four sides.
export function covers(tri, X, Z, [ux, uz], [a, d]) {
  let poly = [0, 3, 6].map((i) => { const x = tri[i] - X, z = tri[i + 2] - Z; return [x * ux + z * uz, z * ux - x * uz, tri[i + 1]] })
  for (const [k, sign, limit] of [[0, 1, a], [0, -1, a], [1, 1, d], [1, -1, d]]) {
    const next = []
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], fp = limit - sign * p[k], fq = limit - sign * q[k]
      if (fp >= 0) next.push(p)
      if (fp >= 0 !== fq >= 0) { const t = fp / (fp - fq); next.push(p.map((v, j) => v + (q[j] - v) * t)) }
    }
    if (next.length < 3) return null
    poly = next
  }
  const ys = poly.map((p) => p[2])
  return [Math.min(...ys), Math.max(...ys)]
}
// How high something stands there without a gap, from the ground up. Bars of a fence count.
export function drawnTop(parts, floor, gap = 0.45) {
  let top = floor + 0.06
  for (const [lo, hi] of parts.sort((p, q) => p[0] - q[0])) if (lo <= top + gap && hi > top) top = hi
  return top
}
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
// The heights that are wrong, as src/drawnHeights.json has them: the name of a wall, see
// wallKey() in streets.js, and its real top in centimetres above the map. A long wall gets
// one for each piece of it.
export function fixes(list, wallKey) {
  const out = {}
  for (const w of list) {
    if (w.site.ledge || w.site.deck) continue
    const [a, b, c] = w.pts, across = Math.hypot(b.x - a.x, b.z - a.z), along = Math.hypot(c.x - b.x, c.z - b.z)
    const stored = middle(w.at.map((q) => q.stored)), drawn = middle(w.at.map((q) => q.drawn))
    // The trunk of a tree, whose leaves were not measured. Nobody climbs that.
    if (Math.max(across, along) < 0.7 && stored > 1.5) continue
    // Only the edges of something wide were measured. It may be hollow, or rise in the middle.
    if (Math.min(across, along) > 1.2) continue
    // Something nobody sees that keeps people out of the river.
    if (stored > 3 && drawn < 0.5) continue
    // Nothing is drawn, or only here and there: that is no wall one sees.
    if (w.at.filter((q) => q.drawn >= 0.3).length < 0.7 * w.at.length) continue
    // Only ever lower. What is higher is mostly a parasol or a branch above it.
    if (w.at.filter((q) => q.stored - q.drawn > 0.15).length < 0.3 * w.at.length) continue
    const tops = w.at.map((q) => Math.round((q.floor + Math.min(q.stored, Math.max(q.drawn, 0.3))) * 100))
    const thin = Math.min(across, along) <= 1.2
    out[wallKey(w.pts, w.h)] = thin && Math.max(...tops) - Math.min(...tops) > 15 ? tops : [middle(tops)]
  }
  return out
}
