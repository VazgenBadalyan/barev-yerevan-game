// Use the same buffers as the adjoining tuff wings. No separate materials
// for a vault, a stone surround, a balcony or its underside.
import { passageStyle } from './passageSides.js'
import { archFactor, mixPoint } from './passagePlan.js'
import { dress } from './frontDress.js'
import { mosaic } from './hanra67.js'
import { band, balustrade, casement, iron, ledge, linen, opening, row, sides } from './amiryanStone.js'
const colours = {
  ochre: 0xe4ad70,
  cream: 0xefe1c5,
  plaster: 0xe4e0d5,
  sand: 0xe2cd9d,
  red: 0xad7969,
  rose: 0xbd8a75,
  slate: 0xc38463,
  segment: 0xc7916e,
  monumental: 0xe4a267,
  carved: 0xc57551,
  loggia: 0xb4876c,
  panel: 0xc29675,
  fan: 0xbf8369,
  glass: 0xe5e5d9,
  marble: 0xeddfc8,
  infill: 0xc4a58b,
}
const trim = 0xd9b799
const inside = 0x8b7565
// Below the vault nothing gets sun. Its stone is taken half way to a pale one, or a
// passage with a dark ground floor (Tumanyan 9) is a black hole from the street.
const pale = (hex) => {
  const half = (s, to) => (((hex >> s) & 255) + to) >> 1
  return (half(16, 0xcf) << 16) | (half(8, 0xbc) << 8) | half(0, 0xa6)
}
const xyz = (p, h) => [p.x, h, p.z]
function vault(b, q, paint) {
  const {
    pts: [a, c, d, e],
    rise,
    spring,
    top,
  } = q
  const flat = b.frame(0, 0)
  flat.quad(
    q.pts.map((p) => xyz(p, top + 0.014)),
    21,
    0x797372,
  )
  const n = rise ? 16 : 1
  let prev = [xyz(a, spring), xyz(e, spring)]
  for (let i = 1; i <= n; i++) {
    const t = (1 - Math.cos((i * Math.PI) / n)) / 2
    const h = spring + rise * archFactor(t)
    const next = [xyz(mixPoint(a, c, t), h), xyz(mixPoint(e, d, t), h)]
    flat.quad([prev[0], next[0], next[1], prev[1]], 1, paint, null, 0.66)
    prev = next
  }
  // Ceiling lights under the middle of the opening, pitched on the centreline.
  const theta = Math.atan2(q.exit.z - q.entry.z, q.exit.x - q.entry.x)
  for (const r of [0.23, 0.5, 0.77]) {
    const p = mixPoint(q.entry, q.exit, r)
    const lamp = b.frame(p.x, p.z, theta)
    const h = q.peak - 0.081
    for (const [w, d, y, col, kind] of [
      [0.62, 0.3, h, 0x433838, 21],
      [0.527, 0.224, h - 0.029, 0xffe5b1, 31],
    ]) {
      lamp.quad(
        [
          [-w, y, -d],
          [-w, y, d],
          [w, y, d],
          [w, y, -d],
        ],
        kind,
        col,
      )
    }
  }
}
// In local coordinates the face points towards the pavement. Cut the lower
// band into matching slices, leaving the roadway completely open.
function edgeStones(f, q, paint, low) {
  const w = f.width,
    r = w / 2,
    h = q.spring,
    rise = q.rise
  const n = q.form === 'radio' ? 2 : q.form === 'monumental' ? 3 : 1
  const top = q.peak + 0.283
  const lip = q.form === 'monumental' ? 0.38 : 0.13
  const start = q.grade - 0.37
  const base = q.form === 'ochre' ? 0x665958 : q.form === 'slate' ? 0x534b43 : paint
  for (const s of sides) {
    const u = s * (r + 0.093)
    f.panel(u, start, h + 0.053, 0.12, 0.23, base, low)
    ledge(f, u, h - 0.082, 0.234, 0.31, 0.182, 0.208, base)
    if (q.form === 'monumental')
      ledge(f, u + s * 0.254, (start + h) / 2, 0.224, 0.489, h - start, 0.355, paint, 1)
  }
  if (!rise) {
    ledge(f, 0, h + 0.146, 0.166, w + 0.421, 0.292, 0.244, base, low)
    if (q.form === 'panel') {
      row(17, w, (x, i) => band(f, x, h + 0.146, 0.186, w / 17 - 0.024, 0.215, i % 2 ? trim : base))
    }
    return
  }
  for (let j = 0; j < 16; j++) {
    const pt = (i, delta, z) => [
      Math.cos((Math.PI * i) / 16) * (r + delta),
      h + Math.sin((Math.PI * i) / 16) * (rise + delta),
      z,
    ]
    const a = pt(j, 0, 0.018),
      c = pt(j + 1, 0, 0.018)
    f.quad([a, c, [c[0], top, 0.018], [a[0], top, 0.018]], low, base)
    for (let i = 0; i < n; i++) {
      const u = i * 0.183,
        v = u + 0.182,
        z = lip + i * 0.098
      const p = pt(j, u, z),
        t = pt(j + 1, u, z)
      f.quad(
        [p, t, pt(j + 1, v, z), pt(j, v, z)],
        low,
        (i + j) % 3 === 0 ? base : paint,
        null,
        0.86 + 0.06 * ((j + i) % 3),
      )
      f.quad([p, t, pt(j + 1, u, -0.015), pt(j, u, -0.015)], 1, inside, null, 0.58)
    }
  }
}
// Hanrapetutyan 67. One window with an iron grille, a tin hood and an air
// conditioner stands above the narrow, single-storey gateway on each floor.
function flatsOver(f, q, show) {
  const { peak, top } = q,
    w = f.width
  const step = (top - peak - 0.3) / 3
  for (let i = 0; i < 3; i++) {
    const y = peak + 0.24 + i * step,
      l = Math.min(2.5, w * 0.6),
      h = Math.min(1.62, step - 1.14)
    casement(f, 0, y + 0.74, l, h, 0.06, q.id + i, show && i !== 2 ? 0x8a6242 : linen)
    if (!show) continue
    ledge(f, 0, y + h + 0.94, 0.42, l + 0.36, 0.07, 0.4, 0x6d3f33)
    if (!i) {
      row(13, l, (x) => band(f, x, y + 0.74 + h / 2, 0.3, 0.026, h, iron))
      for (const t of [0.05, 0.5, 0.95]) band(f, 0, y + 0.74 + h * t, 0.305, l, 0.04, iron)
    }
    if (i < 2) {
      ledge(f, -l * 0.33, y + 0.36, 0.42, 0.82, 0.56, 0.38, 0xe9e7e0)
      band(f, -l * 0.33 - 0.1, y + 0.36, 0.43, 0.42, 0.42, 0x4a4a49)
    }
  }
  if (!show) return
  // The raised arm of the car barrier, clear of the drive.
  const x = -w / 2 + 0.2
  ledge(f, x, q.grade + 0.5, 0.42, 0.26, 1.02, 0.24, 0xd7a93a)
  ledge(f, x, q.grade + 2.4, 0.36, 0.09, 2.9, 0.08, 0xf2eee3)
  for (let j = 0; j < 5; j++) band(f, x, q.grade + 1.2 + j * 0.6, 0.37, 0.094, 0.28, 0xb3392f)
}
// The house above the passage. Its windows are cut into the wall like all others.
function endWall(b, q, side, tint, kind, add) {
  const [a, c, d, e] = q.pts
  const [start, end] = side ? [d, e] : [a, c]
  const f = b.edge([start.x, start.z], [end.x, end.z]),
    w = f.width
  add &&= add(f)
  const { form, peak, top } = q
  const show = q.face === side,
    observed = passageStyle(q.id),
    paint = show
      ? (observed?.[0] ??
        (q.id === 218703447 || form === 'monumental' || form === 'infill' || form === 'fan' || form === 'plaster'
          ? colours[form]
          : tint))
      : tint
  if (show && observed) kind = 1
  if (form === 'plaster') kind = 21
  const accent = form === 'ochre' ? 0x655f5b : form === 'slate' ? 0x575957 : paint
  b.notes?.wall(q.id)
  f.panel(0, peak + 0.203, top, 0, w + 0.03, paint, kind)
  edgeStones(f, q, accent, kind)
  ledge(f, 0, top - 0.103, 0.323, w + 0.025, 0.207, 0.324, 0xc6a68c)
  band(f, 0, top - 0.326, 0.091, w, 0.139, 0x896f5f)
  if (form === 'plaster') return flatsOver(f, q, show)
  if (add && kind !== 21) dress(f, add, { id: q.id, front: show, floors: 2 }, () => upperFloors(f, q, side, paint, show))
  else upperFloors(f, q, side, paint, show)
}
function upperFloors(f, q, side, paint, show) {
  const { form, peak, top } = q,
    w = f.width
  if (form === 'radio' && show) {
    const mid = (top + peak) * 0.5
    for (const s of sides) {
      const x = s * w * 0.342
      for (const y of [mid - 2.667, mid + 1.12]) {
        opening(f, x, y, y + 1.426, 0.66, 0.541, 0.213, 0.148, 0xb7996f, 0.134, 0x554d42)
        casement(f, x, y + 0.018, 1.165, 1.361, 0.137, 2, linen)
      }
      band(f, x, peak + 0.665, 0.122, w * 0.278, 0.14, 0xb79466)
    }
    // Faceted relief between the top windows
    for (let i = 0; i < 10; i++) {
      const pt = (j) => [
        (j % 2 ? 0.704 : 1.047) * Math.sin((j * Math.PI) / 5),
        mid + 1.844 + (j % 2 ? 0.704 : 1.094) * Math.cos((j * Math.PI) / 5),
        0.159,
      ]
      f.quad(
        [pt(i), pt(i + 1), [0, mid + 1.844, 0.439], [0, mid + 1.844, 0.439]],
        1,
        i % 2 ? 0x995a36 : 0xa9704d,
      )
    }
    const x = -w * 0.5 + 0.377
    ledge(f, x, q.grade + 1.623, 0.331, 0.124, 3.235, 0.162, 0xf2eee3)
    for (let j = 0; j < 6; j++) band(f, x, q.grade + 0.226 + j * 0.494, 0.347, 0.13, 0.213, 0xa84032)
    return
  }
  const high = peak + 0.31,
    space = top - high - 0.364
  if (space < 1.39) return
  const count = Math.max(1, Math.round(space / 3.307)),
    step = space / count
  const fan = show && form === 'fan'
  const tower = show && (form === 'monumental' || form === 'marble')
  const depth = tower ? 0.26 : 0.141
  const single = show && ['red', 'loggia', 'fan', 'sand', 'slate', 'segment', 'panel'].includes(form)
  const bays = single ? 1 : w > 6.59 ? 3 : w > 4.65 ? 2 : 1
  if (fan) {
    for (const s of sides) ledge(f, s * (w / 2 - 0.16), high + step, 0.26, 0.325, step * 2, 0.227, trim, 1)
    ledge(f, 0, high + step * 2, 0.458, w + 0.195, 0.291, 0.421, trim)
  }
  if (tower)
    for (const s of sides)
      ledge(f, s * (w / 2 - 0.176), high + space / 2, 0.21, 0.335, space, 0.276, paint, 1)
  for (let i = 0; i < count; i++) {
    const y = high + i * step,
      seed = q.id + i * 13 + side
    if (show && (form === 'glass' || form === 'infill')) {
      const box = form === 'infill',
        z = box ? 0.73 : 0.197
      const color = box ? [0x8f4e3f, 0x9f9a85, 0xc4956b, 0x6e7476, 0xc5ada0][i % 5] : 0xdbdfd5
      ledge(f, 0, y + step / 2, z, w - 0.124, step - 0.041, z + 0.087, color)
      const n = box ? 5 : 7,
        gap = (w - 0.372) / n
      row(n, w - 0.372, (x, j) => {
        const height = box ? step * 0.54 : step * 0.797
        f.panel(
          x,
          y + step - height - 0.174,
          y + step - 0.174,
          z + 0.028,
          gap - 0.07,
          box ? 0x9fa8af : 0x588294,
          box ? 6 + ((j + seed) % 6) : 29,
        )
        if (box) band(f, x, y + step - 0.57, z + 0.058, gap, 0.058, 0x704637)
      })
      continue
    }
    if (!i && fan) {
      const r = Math.min(step * 0.57, w * 0.31)
      opening(f, 0, y + 0.146, y + 0.63, r, Math.min(step - 0.83, r), 0.204, 0.195, paint, 0.156, 0x423c39)
      for (const t of [-0.42, 0, 0.42]) band(f, t * r, y + 0.987, 0.126, 0.047, 1.543, linen)
      continue
    }
    const balcony =
      show &&
      (form === 'loggia' ||
        form === 'ochre' ||
        (form === 'slate' && i === 0) ||
        (form === 'segment' && i % 2 === 1))
    const base = y + Math.min(step * 0.208, 0.736),
      h = Math.min(2.11, step * 0.618)
    if (balcony) {
      const span = Math.min(w * 0.69, 3.36)
      f.panel(0, y + 0.124, y + step - 0.229, 0.054, span, 0x51433b, 21)
      casement(f, 0, y + 0.202, Math.min(span - 0.26, 2.22), Math.min(step - 0.522, 2.35), 0.087, seed)
      ledge(f, 0, y + 0.061, 0.834, span + 0.192, 0.188, 0.882, trim)
      balustrade(f, 0, y + 0.165, 0.777, span - 0.06, form === 'ochre' ? 0xe8b875 : trim)
      for (const s of sides) band(f, s * span * 0.49, y + 0.54, 0.389, 0.126, 0.856, paint)
    } else {
      const width = Math.min((w / bays) * 0.59, tower ? 1.27 : single ? 1.834 : 1.45)
      row(bays, w * 0.91, (x, j) =>
        casement(f, x, base, width, h, depth, seed + j, seed % 3 ? linen : 0x564c48),
      )
    }
    if (show && form === 'cream') band(f, 0, y + 0.05, 0.071, w, 0.29, linen)
  }
}
export function passageWall(b, f, wall, tint, kind, top, base, boxes) {
  const { plan: q, owner } = wall
  const w = f.width,
    paint = passageStyle(q.id)?.[1] ?? tint
  // The clipped sides used to carry whole storefronts, windows and balconies
  // inside the cut. Keep the visible masonry above a stepped roof.
  f.panel(0, base - 0.738, top, 0, w, tint, kind)
  f.panel(0, base - 0.72, q.spring + 0.064, 0.016, w, pale(paint), kind, 0.72)
  f.panel(0, base - 0.29, base + 0.621, 0.047, w, inside, 22, 0.84)
  band(f, 0, base + 0.641, 0.074, w, 0.117, 0xb69a7d)
  if (q.form === 'plaster') {
    // Children's colours along the wall under the mosaic wing.
    if (!owner) mosaic((...args) => f.quad(...args), 0, base + 0.8, base + 2.9, w * 0.72, 0.085, 23, 0.7)
    if (!owner) return
    vault(b, q, 0xb9b3a6)
    // The surveyed roof stops at the wide gap. Cover the strip up to the wall.
    const [a, c, d, e] = q.pts,
      out = (p, r) => mixPoint(r, p, 1 + 1.35 / Math.hypot(p.x - r.x, p.z - r.z))
    b.frame(0, 0).quad([out(a, c), c, d, out(e, d)].map((p) => xyz(p, q.top + 0.02)), 21, 0x797372)
    endWall(b, q, 0, tint, kind)
    endWall(b, q, 1, tint, kind)
    return
  }
  const pillars = Math.max(2, Math.round(w / 5.14))
  row(pillars, w, (u) => {
    ledge(f, u, (q.spring + base) / 2, 0.096, 0.271, q.spring - base + 0.22, 0.086, pale(paint), kind)
  })
  for (const s of sides) {
    const x = s * (w / 2 - 0.43)
    band(f, x, base + 1.085, 0.147, 0.174, 2.12, 0x7f6652)
    for (const t of [0.51, 0.91, 1.31]) band(f, x, base + t, 0.164, 0.186, 0.163, 0xedd094)
  }
  if (!owner) return
  vault(b, q, pale(paint))
  endWall(b, q, 0, tint, kind, boxes)
  endWall(b, q, 1, tint, kind, boxes)
}
