// The network clips measured outlines to the drivable surface. These are
// paired edges on one source outline with a mapped road passing through it.
import pairs from './passages.json' with { type: 'json' }
import { elevation } from './elevation.js'
import { plotId } from './plotVisit.js'

const possible = new Set(pairs.map(([a]) => parseInt(a, 10)))
const rounded = new Set([
  'radio',
  'ochre',
  'rose',
  'loggia',
  'slate',
  'segment',
  'monumental',
  'carved',
  'marble',
  'vault',
  'yellow',
])
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (q) => Math.max(0, Math.min(1, q))
export const mixPoint = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u })
export const archFactor = (t) => Math.sqrt(Math.max(0, 4 * t * (1 - t)))
// The import widens a gateway to the clearance of the mapped road. Bring one
// wall back in where the street photos show a much narrower opening.
const insets = new Map([['31856527,3302,7783', [2, 1.3]]])
export function narrowPassage(b, key) {
  const inset = insets.get(key)
  if (!inset) return
  const [k, by] = inset,
    n = b.pts.length
  const a = b.pts[k],
    d = b.pts[(k + 1) % n]
  // The aerial survey still ends at the mapped wall. The gateway roofs the rest.
  b.roofPts = b.pts.slice()
  // Both corners slide along their own facade, towards the other wing.
  for (const [i, from] of [
    [k, b.pts[k - 1]],
    [(k + 1) % n, b.pts[(k + 2) % n]],
  ]) {
    const p = i === k ? a : d,
      len = dist(from, p)
    b.pts[i] = { ...p, x: p.x + ((p.x - from.x) * by) / len, z: p.z + ((p.z - from.z) * by) / len }
  }
  // Doors stay where they were surveyed. Their offset counts from the middle
  // of a wall that is now a little longer.
  for (const q of b.profile?.entrances ?? []) {
    const from = b.pts[q.edge]
    q.offset = b.profile.sign * (dist(from, q) - dist(from, b.pts[(q.edge + 1) % n]) / 2)
  }
}
export function passagePlans(blocks, east, south) {
  const byKey = new Map()
  for (const b of blocks) if (possible.has(b.id)) byKey.set(plotId(b, east, south), b)
  const result = []
  for (const [first, k, second, m, way, limit, form, face] of pairs) {
    const left = byKey.get(first),
      right = byKey.get(second)
    if (!left || !right) continue
    const a = left.pts[k],
      b = left.pts[(k + 1) % left.pts.length]
    const c = right.pts[(m + 1) % right.pts.length],
      d = right.pts[m]
    const pts = [a, c, d, b]
    const ground = (points) => Math.max(...points.map((p) => elevation(p.x, p.z)))
    const grade = ground(pts),
      top = Math.min(ground(left.pts) + left.h, ground(right.pts) + right.h)
    const width = (dist(a, c) + dist(b, d)) / 2
    const entry = mixPoint(a, c, 0.5),
      exit = mixPoint(b, d, 0.5)
    const depth = dist(entry, exit),
      x = (exit.x - entry.x) / depth,
      z = (exit.z - entry.z) / depth
    const high =
      form === 'radio'
        ? 6.881
        : form === 'monumental'
          ? 14.4
          : form === 'marble'
            ? 12.36
            : form === 'slate'
              ? 7.36
              : 0
    const peak = Math.min(
      top - 0.69,
      grade + Math.max(high, limit ? limit + 0.43 : rounded.has(form) ? 5.742 : 4.296),
    )
    const rise = rounded.has(form)
      ? Math.min(peak - grade - 2.83, form === 'segment' ? 1.125 : width * 0.413)
      : 0
    const spring = peak - rise
    // Perpendicular distance from each inner wall also works when the
    // road enters at an angle. End faces need not be parallel.
    const lateral = (p) => x * (p.z - entry.z) - z * (p.x - entry.x)
    const lo = lateral(a),
      hi = lateral(c),
      dl = lateral(b) - lo,
      dh = lateral(d) - hi
    const axis = (u, v) => clamp(((u - entry.x) * x + (v - entry.z) * z) / depth)
    const soffit = (u, v) => {
      if (!rise) return peak
      const q = axis(u, v),
        start = lo + q * dl
      const t = (x * (v - entry.z) - z * (u - entry.x) - start) / (hi + q * dh - start)
      return spring + rise * archFactor(t)
    }
    const plan = {
      id: left.id,
      way,
      pts,
      grade,
      top,
      spring,
      peak,
      limit,
      form,
      face,
      rise,
      entry,
      exit,
      depth,
      width,
      soffit,
    }
    ;(left.passageWalls ??= new Map()).set(k, { plan, owner: true })
    ;(right.passageWalls ??= new Map()).set(m, { plan, owner: false })
    result.push(plan)
  }
  return result
}

export function beneath(site, x, z, y) {
  return site?.ceiling != null && (y < site.ceiling || (site.soffit && y < site.soffit(x, z)))
}
// Clip a rising ray against the underside even when it starts in the
// middle of an open span. Check only ceilings in the ray's current cell.
export function ceilingHit(roof, p, d, best, inside) {
  const { site, pts } = roof
  if (site?.ceiling == null) return best
  if (d.y <= 0 || p.y >= roof.h || p.y + d.y * best < site.ceiling) return best
  let lo = Math.max(0, (site.ceiling - p.y) / d.y)
  let hi = Math.min(best, ((site.peak ?? site.ceiling) - p.y) / d.y)
  if (hi <= 0) return best
  if (site.soffit && hi > lo) {
    const below = (t) => p.y + d.y * t < site.soffit(p.x + d.x * t, p.z + d.z * t)
    if (below(hi) && hi === best) return best
    for (let k = 0; k < 11; k++) {
      const mid = (lo + hi) / 2
      if (below(mid)) lo = mid
      else hi = mid
    }
  }
  if (hi > 0 && hi < best && inside(pts, p.x + hi * d.x, p.z + hi * d.z)) return hi
  return best
}
