import { apply, turned } from './sightcentreClay.js'
import { bell, both, Cloth, column, ease, mask, set } from './matenadaranClay.js'

// Faces of the stone scholars. Each one is a relief on a soft column (see "mask"): the
// brow, sockets with eyes and lids, the nose, a moustache that hangs over the mouth, the
// edge of the beard. The numbers of "o" make the person; the hair is a lump of its own.
// y 0 is the line of the eyes, the crown lies at 0.116, a bare chin at -0.121.
const { sin, abs, exp, min, max } = Math

const dome = [[0.1165, 0, -0.004, 0.002, 0.002], [0.1135, 0, 0, 0.0185, 0.0155], [0.106, 0, 0, 0.0345, 0.037], [0.094, 0, 0, 0.0495, 0.0545], [0.078, 0, 0, 0.0615, 0.0695], [0.06, 0, 0, 0.068, 0.0795, 2.1], [0.04, 0, 0, 0.0705, 0.085, 2.2], [0.02, 0, 0, 0.0698, 0.0888, 2.3], [0, 0, 0, 0.0685, 0.0848, 2.3], [-0.02, 0, 0, 0.0675, 0.0858, 2.3]]
// Cheeks, jaw and chin of a shaven face; a beard brings its own rows.
const jaws = [[-0.045, 0, 0, 0.0645, 0.0885, 2.2], [-0.066, 0, 0, 0.0595, 0.0905, 2.15], [-0.085, 0, 0, 0.0515, 0.0895, 2.1], [-0.101, 0, 0, 0.039, 0.0885, 2.1], [-0.113, 0, 0.004, 0.024, 0.076, 2], [-0.121, 0, 0.01, 0.009, 0.05]]

function relief(o, fine) {
  const { brow = 0.0135, slant = 0, bow = 0, ridge = 0.0035, bushy = 0, deep = 1, open = 1, bag = 0, pupil = 0, wide = 1, long = 1, hook = 0, tip = 1, bone = 1, hollow = 1, fold = 0, furrow = 0, wrinkles = 0, m, lips = 0, rim, curl } = o
  return (x, y) => {
    const a = abs(x), t = (a - 0.0325) / 0.0185
    const edge = brow + slant * (min(a, 0.046) - 0.03) - bow * (a - 0.03) ** 2 - 0.25 * max(0, a - 0.046)
    let r = (ridge + (fine ? bushy * sin(a * 500 + y * 260) : 0)) * bell(y - edge - 0.006, 0.0072) * ease(0.066, 0.05, a)
    r -= 0.0215 * deep * ease(edge + 0.0035, edge - 0.0045, y) * ease(-0.031, -0.006, y) * ease(0.006, 0.0165, a) * ease(0.0625, 0.046, a)
    const e = t * t + ((y + 0.0035) / 0.0125) ** 2
    r += (0.0145 * deep - 0.0005) * max(0, 1 - e) ** 0.6
    if (abs(t) < 1.15) {
      const c = max(0, 1 - t * t), up = -0.0045 + 0.0078 * open * c ** 0.75, low = -0.0055 - 0.0056 * c ** 0.8
      r += 0.0034 * ease(up - 0.0011, up + 0.0011, y) * ease(up + 0.0085, up + 0.0045, y) * ease(1.12, 0.9, abs(t))
      r += 0.002 * ease(low + 0.001, low - 0.001, y) * ease(low - 0.008, low - 0.003, y) * ease(1.1, 0.8, abs(t))
      if (pupil) r -= pupil * bell(Math.hypot(a - 0.0325, y + 0.0035), 0.0042)
    }
    if (bag) r += bag * (0.0028 * bell(y + 0.0185 - 5 * (a - 0.033) ** 2, 0.0036) - 0.0026 * bell(y + 0.0255 - 5 * (a - 0.033) ** 2, 0.0032)) * ease(0.012, 0.02, a) * ease(0.054, 0.044, a)
    if (furrow) r -= furrow * 0.0034 * bell(a - 0.0068, 0.0032) * bell(y - brow - 0.006, 0.0095)
    if (wrinkles) for (const q of [0.041, 0.053, 0.065]) r -= wrinkles * 0.0018 * bell(y - q + 4 * x * x - 0.05 * x, 0.0036) * ease(0.055, 0.035, a)
    // The nose.
    const v = y < 0 ? y / long : y, w = (0.0072 + 0.0085 * ease(0.004, -0.04, v)) * wide
    const nose = (v > 0.008 ? 0.0085 * ease(0.026, 0.008, v) : 0.0085 + 0.017 * tip * ease(0.012, -0.05, v)) + 0.0045 * hook * bell(v + 0.013, 0.011)
    const under = ease(-0.0565, -0.0505, v + 0.12 * a)
    r = r * (1 - ease(w * 1.5, w * 0.6, a) * ease(0.02, 0.008, y) * under) + nose * ease(w * 1.42, w * 0.42, a) * under
    r += 0.0085 * bell(a - 0.0165 * wide, 0.0052) * bell(v + 0.045, 0.0075)
    r += 0.0034 * bone * bell(a - 0.047, 0.015) * bell(y + 0.024, 0.013) - 0.0032 * hollow * bell(a - 0.046, 0.013) * bell(y + 0.054, 0.013)
    if (fold) {
      const s = (-0.046 - y) / 0.034
      r -= fold * 0.0034 * bell(a - 0.022 - 0.015 * s, 0.0042) * ease(-0.15, 0.2, s) * ease(1.2, 0.8, s)
    }
    if (rim) r += rim.high * ease(0.003, -0.005, y - rim.y - rim.up * max(0, a - rim.from))
    let arch = -9
    if (m) {
      const { at = -0.0765, drop = 0.0205, side = 0.043, pow = 1.7, slope = 0.56, high = 0.0078, end = 0.058, mouth = 0.0052, gap = 0.039 } = m
      arch = at - drop * (a / side) ** pow
      const top = -0.0555 * long - 0.001 - slope * a, last = ease(end, end - 0.018, a)
      const roof = ease(arch - 0.0028, arch + 0.0036, y) * ease(top + 0.005, top - 0.006, y) * last
      r += (high + 0.05 * min(a, 0.03) + (fine ? 0.0008 * sin(a * 620 + y * 240) : 0)) * roof
      r -= mouth * ease(arch + 0.0014, arch - 0.0018, y) * ease(arch - 0.0115, arch - 0.0035, y) * ease(gap, 0.012, a)
      r += 0.0046 * bell(y - arch + 0.0145, 0.006) * ease(0.034, 0.012, a)
    }
    if (lips) {
      const l = y + 8 * x * x
      r += lips * (0.0046 * bell(l + 0.0645 - 0.0012 * bell(a - 0.006, 0.004), 0.0046) * ease(0.026, 0.012, a) + 0.0052 * bell(l + 0.0765, 0.0052) * ease(0.021, 0.01, a) - 0.0046 * bell(l + 0.0705, 0.0021) * ease(0.027, 0.02, a))
      r += 0.004 * bell(a, 0.014) * bell(y + 0.103, 0.01) - 0.0025 * bell(a, 0.014) * bell(y + 0.088, 0.005)
    }
    if (curl && fine) {
      const { high = 0.0013, from = -0.09, rise = 0.6, fx = 410, fy = 520 } = curl
      r += high * ease(from + 0.03, from, y - rise * max(0, a - 0.03)) * ease(arch - 0.014, arch - 0.024, arch < -1 ? -9.1 : y) * sin(x * fx + 2.4 * sin(y * fy * 0.5)) * sin(y * fy + 2 * sin(x * 230))
    }
    return r
  }
}

const steps = (a, b, d) => Array.from({ length: Math.max(1, Math.round((b - a) / d)) }, (_, i, n = Math.max(1, Math.round((b - a) / d))) => a + ((b - a) * i) / n)
// The head on its neck: "at", "turn" and "size" set it, "neckTo" is the point of the body
// where the neck begins; "more(h)" adds ears and hair to the lump behind the face.
export function portrait(o, fine, { at, turn = [0, 0, 0], size = 1.06, neckTo, neck = 0.053, broad = 1.13, flare = 0 }, more, cell) {
  const rows = [...dome.map((q) => (q[0] < 0.07 ? [q[0], q[1], q[2], q[3] * (o.face ?? 1), ...q.slice(4)] : q)), ...(o.rows ?? jaws)], last = rows.at(-1)
  rows.push([last[0] - 0.004, 0, last[2] + 0.004, 0.002, 0.003])
  const base = column(rows), end = rows.at(-1)[0]
  const across = fine ? [...steps(0, 0.84, 0.042), 0.84, 0.91, 0.97, 1.12, 1.4, 1.75, 2.15, 1 + Math.PI / 2] : [0, 0.2, 0.42, 0.64, 0.84, 1, 1.5, 2, 1 + Math.PI / 2]
  const high = fine
    ? [...steps(end, -0.114, 0.0066), ...steps(max(end, -0.114), -0.054, 0.0027), ...steps(-0.054, -0.019, 0.004), ...steps(-0.019, 0.03, 0.0023), ...steps(0.03, 0.1165, 0.0085), 0.1165]
    : [...steps(end, -0.1, 0.02), ...steps(max(end, -0.1), 0.03, 0.0105), ...steps(0.03, 0.1165, 0.018), 0.1165]
  const back = (y) => 0.3 + 0.86 * ease(-0.07, 0.035, y)
  const face = mask(base, relief(o, fine), across, high, fine ? 1 : 0, back)
  const h = new Cloth([-0.17, flare ? -0.36 : -0.3, flare ? -0.27 : -0.19], [0.17, 0.17, 0.2], cell)
  let foot = [0, -0.2, -0.04]
  if (neckTo) {
    const n = turned(turn), d = neckTo.map((v, i) => (v - at[i]) / size)
    foot = [0, 1, 2].map((i) => n[0][i] * d[0] + n[1][i] * d[1] + n[2][i] * d[2])
  }
  h.limb([0, -0.03, -0.03], foot, neck * 0.98, neck * (flare ? 1 : 1.08), { k: 0.02 })
  // A bare neck widens into the shoulders.
  if (flare) {
    const n = turned(turn), way = [n[1][0], n[1][1], n[1][2]], on = (d, z) => foot.map((v, i) => v + way[i] * d + n[2][i] * z)
    h.chain([[...on(0.055, 0), neck * 0.96], [...on(0.012, 0.002), neck], [...on(-0.025, 0.003), neck * (1 + flare * 0.42)], [...on(-0.06, 0.007), neck * (1 + flare)]], { k: 0.03 })
  }
  more?.(h)
  // The heads are broad: everything is a little wider than it was drawn.
  return [face, h.skin(0.02, 1)].map((s) => {
    const { position: p, normal: n } = s
    for (let i = 0; i < p.length; i += 3) {
      p[i] *= broad
      const l = Math.hypot((n[i] /= broad), n[i + 1], n[i + 2]) || 1
      for (let j = 0; j < 3; j++) n[i + j] /= l
    }
    return set(s, at, turn, size)
  })
}
export function ears(h, big = 1, out = 0) {
  for (const s of both) {
    h.egg([s * (0.071 + out), -0.012, -0.012], [0.0095, 0.031 * big, 0.0195 * big], { k: 0.006, turn: [0.18, s * (0.35 + 0.8 * (big - 1)), 0] })
    h.egg([s * (0.0815 + out), -0.008, -0.004], [0.0062, 0.017 * big, 0.0092], { k: 0.004, cut: true, turn: [0.18, s * 0.45, 0] })
  }
}
export const hairline = (f, o) => f + 0.016 * exp(min(0, o) * 60)
