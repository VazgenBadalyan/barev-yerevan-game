// Khanjyan 9/3, drawn after two street views of 2024. Four corners of blue
// glass between four stone piers, narrow balconies in the slots, and two set
// back storeys with brown slats under a pale band. The north pier is a blank
// shaft that rises above the roof.
//
// In 2024 the top was still open: green netting on the north-west corner, a
// builder's hoist, a strip of the shaft without stone. All that is drawn
// finished. The lowest 17 m stand behind other houses in every picture we have,
// so the plain stone foot, its windows and its door are a guess.
import { band, row } from './amiryanStone.js'
import { elevation } from './elevation.js'

const ink = 0x30343b,
  stone = 0xe5dfca,
  shadow = 0xcdc9b5, // the same stone on walls that never see the sun
  joint = 0xc3b79e,
  coping = 0xcbc0a8,
  slat = 0x786d60,
  soffit = 0x5f574c,
  under = 0x7f817f, // concrete below a balcony or the glass
  lobby = 0x4a555f,
  tray = 0x4b5058,
  pale = 0xdfe3e4,
  sky = 0x7a90a6,
  strip = 0x70869c,
  shade = 0x3d4146,
  dark = 0x59616b,
  blend = 0x51617a // a window from afar, frame and glass in one
const glass = 29,
  lived = 29.1, // the same glass with rooms that light up in the evening
  room = 31 // a dark room at eye level, glows a little in the evening
// Seen from the street, 120 m away, two faces need 5 cm between them. With
// less the frames flicker through the panes.
const gap = 0.05

// Window casements as parts of a wing, from the free corner inwards. The middle
// one is on every floor. The other changes its place from floor to floor.
const middle = [0.405, 0.54],
  outer = [0.11, 0.265],
  inner = [0.77, 0.91]
export const casements = (fromTop) => [middle, fromTop % 2 ? inner : outer]
// Balcony fronts that were white in 2024, by side (south, east, north, west) and
// by left or right slot. All others are dark metal. No picture shows the slots
// marked with a star, they follow the other one of their side.
const white = [
  [[8, 9], []],
  [[9] /* star */, [2, 9]],
  [[2, 8, 9, 10], [8, 9, 10] /* star */],
  [[8, 9] /* star */, [8, 9]],
]
export const isPale = (side, s, floor) => white[side][s < 0 ? 0 : 1].includes(floor)

const quadAcross = (f, a, b, lo, hi, kind, tint, shade) =>
  f.quad(
    [
      [a[0], lo, a[1]],
      [b[0], lo, b[1]],
      [b[0], hi, b[1]],
      [a[0], hi, a[1]],
    ],
    kind,
    tint,
    null,
    shade,
  )
const flat = (f, x0, x1, z0, z1, y, tint, shade = 1) =>
  f.quad(
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    21,
    tint,
    null,
    shade,
  )

// One face of a glass corner. x runs from the free corner (at) to the slot (to).
function wing(f, q, at, to, d, fine) {
  const { foot, step, glazed, shoulder } = q
  const w = Math.abs(to - at),
    s = Math.sign(to - at),
    mid = (at + to) / 2,
    x = (t) => at + s * w * t,
    top = shoulder + 0.4
  if (!fine) {
    f.panel(mid, foot, top, d, w, sky, lived)
    for (let i = 0; i <= glazed; i++) f.panel(mid, foot + i * step - 0.4, foot + i * step + 0.27, d + 0.07, w, strip, glass)
  }
  for (let i = 0; i < glazed; i++) {
    const y = foot + i * step,
      lo = y + 0.27,
      hi = y + step - 0.44,
      open = casements(glazed - 1 - i)
    if (fine) {
      // Panes end at the casements, wide ones have a joint in the middle.
      const cuts = [0, ...open.flat(), 1].sort((a, b) => a - b)
      const joints = cuts.flatMap((t, j) => {
        const next = cuts[j + 1]
        return next - t > 0.17 ? [t, (t + next) / 2] : [t]
      })
      for (const [j, t] of joints.entries()) {
        const next = joints[j + 1]
        if (next === undefined) continue
        const seed = (i * 5 + j * 3 + Math.round(Math.abs(d + at))) % 7
        f.panel((x(t) + x(next)) / 2, lo, hi, d, (next - t) * w, seed === 2 ? 0x8a9fb5 : sky, seed < 2 ? lived : glass)
        if (t > 0) f.panel(x(t), lo, hi, d + gap, 0.05, ink, 21)
      }
      f.panel(mid, i ? y - 0.44 : y, lo, d, w, strip, glass)
      for (const h of [y - 0.44, lo]) if (h > foot) band(f, mid, h, d + 1.6 * gap, w, 0.045, ink)
      for (const t of [0.265, 0.54, 0.77]) f.panel(x(t), y - (i ? 0.44 : 0), lo, d + gap, 0.035, 0x47587a, 21)
    }
    for (const [a, b] of open) {
      const c = x((a + b) / 2),
        wide = (b - a) * w
      f.panel(c, lo + 0.05, hi - 0.03, d + (fine ? 1.2 * gap : 0.09), wide + 0.1, fine ? ink : blend, fine ? 21 : lived)
      if (fine) f.panel(c, lo + 0.17, hi - 0.15, d + 2.4 * gap, wide - 0.14, 0x647a90, (i + at) % 3 < 1 ? lived : glass)
    }
  }
  if (!fine) return
  // Head of the glass, the free corner and the return into the slot.
  f.panel(mid, shoulder - 0.44, top, d, w, strip, glass)
  band(f, mid, top, d + gap, w, 0.07, ink)
  f.panel(at + s * 0.04, foot, top, d + 1.4 * gap, 0.08, ink, 21)
}
// The slot between glass and stone: a glazed door and a balcony on every floor.
function slot(f, q, k, s, half, d, fine) {
  const { foot, step, glazed, recess } = q,
    x = s * (half + recess / 2),
    free = s * (half + recess), // the side of the glass, the pier closes the other one
    back = d - recess,
    out = d + 0.8
  if (!fine) f.panel(x, foot, q.shoulder, back, recess, dark, lived)
  else quadAcross(f, [free, back], [free, d], foot, q.shoulder + 0.4, 21, ink, 0.8)
  for (let i = 0; i <= glazed; i++) {
    const y = foot + i * step,
      tint = isPale(k, s, i) ? pale : tray
    if (fine && i < glazed) {
      // Glass from the floor to just under the balcony above.
      f.panel(x, y, y + step, back, recess, ink, 21)
      for (const r of [-1, 1]) f.panel(x + r * 0.34, y + 0.18, y + 3.2, back + gap, 0.58, sky, (i + k + s) % 3 ? glass : lived)
    }
    // The lowest slot has no balcony, the wall of the foot closes it. At the top
    // only the north has one, the others have a stone cover over the slot.
    if (!i) continue
    if (i === glazed && k !== 2) {
      f.panel(x, y - 0.4, y + 0.03, out, recess, stone, 21)
      flat(f, x - recess / 2, x + recess / 2, back, out, y - 0.4, under, 0.7)
      flat(f, x - recess / 2, x + recess / 2, back, out, y + 0.03, coping)
      quadAcross(f, [free, d], [free, out], y - 0.4, y + 0.03, 21, stone, 0.9)
      continue
    }
    f.panel(x, y - 0.12, y + 0.84, out, recess, tint, 21)
    quadAcross(f, [free, d], [free, out], y - 0.12, y + 0.84, 21, tint, 0.8)
    flat(f, x - recess / 2, x + recess / 2, back, out, y - 0.12, tint === pale ? under : tint, 0.6)
    if (!fine) continue
    flat(f, x - recess / 2, x + recess / 2, back, out - 0.06, y, 0x8d8982)
    band(f, x, y + 0.86, out + 0.02, recess, 0.05, ink)
    f.panel(x, y + 0.88, y + 1.12, out - 0.03, recess, 0xa9bccb, glass)
  }
}
// Stone box of a pier, with its two sides, its top and the courses of its stone.
const courses = (lo, hi) => Array.from({ length: Math.floor((hi - lo - 0.3) / 0.6) }, (_, i) => lo + (i + 1) * 0.6)
function shaft(f, half, back, front, lo, hi, fine, blank = false, [left, right] = [stone, stone]) {
  f.panel(0, lo, hi, front, half * 2, blank ? shadow : stone, 21)
  for (const s of [-1, 1]) quadAcross(f, [s * half, back], [s * half, front], lo, hi, 21, s < 0 ? left : right, 0.94)
  flat(f, -half, half, back, front, hi, coping)
  if (!fine) return
  band(f, 0, hi - 0.06, front + 0.06, half * 2 + 0.12, 0.12, coping)
  // Long slabs in courses of 0.6 m, every other course moved by half a slab.
  for (const [c, y] of courses(lo, hi).entries()) {
    band(f, 0, y, front + 0.03, half * 2, 0.022, joint)
    if (blank) row(4, half * 2, (x) => band(f, x + (c % 2 ? 0.46 : 0), y - 0.3, front + 0.03, 0.02, 0.6, joint))
    for (const s of [-1, 1])
      quadAcross(f, [s * (half + 0.03), back], [s * (half + 0.03), front], y - 0.011, y + 0.011, 21, joint, 1)
  }
}
// Two columns of three part windows, as seen on the south side. Below the glass
// the same rhythm runs on for three floors, which is a guess.
export const hidden = 3
function grid(f, q, half, front, fine, tint) {
  const w = half * 0.62,
    { foot, step, glazed } = q
  for (let i = -hidden; i < glazed + 2; i++) {
    const y = foot + i * step
    if (y + 2.95 > q.crown) continue
    for (const s of [-1, 1]) {
      const x = s * half * 0.435
      f.panel(x, y + 0.42, y + 3.02, front + (fine ? 1.2 * gap : 0.08), w, fine ? ink : blend, fine ? 21 : lived)
      if (!fine) continue
      for (const [a, b] of [
        [0.03, 0.31],
        [0.345, 0.655],
        [0.69, 0.97],
      ])
        f.panel(x + ((a + b) / 2 - 0.5) * w, y + 0.52, y + 2.92, front + 2.2 * gap, (b - a) * w, tint, (i * 2 + s + front) % 5 < 2 ? lived : glass)
      // The sill throws a line of shade on the stone.
      band(f, x, y + 0.38, front + 2.2 * gap, w + 0.12, 0.08, coping)
    }
  }
}
// The foot is not in any picture. Plain stone, plain windows.
function base(f, q, k, w, d, half, front, fine) {
  const top = q.foot,
    rows = Array.from({ length: hidden }, (_, i) => top - (i + 1) * q.step + 0.42),
    face = d - q.inset,
    side = w - q.inset
  const [gx, gz] = f.point(0, front),
    low = elevation(gx, gz) - 0.4
  for (const s of [-1, 1]) {
    const span = side - half,
      x = s * (half + span / 2)
    f.panel(x, low, top, face, span, stone, 21, 0.97)
    if (fine) {
      for (const y of courses(0.6, top)) band(f, x, y, face + 0.03, span, 0.022, joint)
      band(f, x, low + 0.75, face + 0.07, span, 0.7, 0x8c8378)
    }
    const n = Math.round(span / 2.6)
    for (const y of rows)
      row(n, span, (u) => {
        f.panel(u, y, y + 2.6, face + (fine ? 1.2 * gap : 0.08), 1.36, fine ? ink : blend, fine ? 21 : lived)
        if (fine) f.panel(u, y + 0.1, y + 2.5, face + 2.2 * gap, 1.16, 0x6f8598, (u + y + k) % 2 < 0.8 ? lived : glass)
      }, x)
    // At eye level the street painted into the glass would show as a chequered
    // pattern. Dark rooms instead, with a cross bar.
    row(n, span, (u) => {
      f.panel(u, 1, 4.8, face + (fine ? 1.2 * gap : 0.08), 1.7, fine ? ink : lobby, 21)
      if (!fine) return
      f.panel(u, 1.1, 3.5, face + 2.2 * gap, 1.5, lobby, room, 0.8)
      f.panel(u, 3.6, 4.7, face + 2.2 * gap, 1.5, lobby, room, 0.7)
    }, x)
    // Underside of the glass above.
    flat(f, s * half, s * w, face - 0.1, d, top, under, 0.7)
  }
  if (k !== 3 || !fine) return
  // Entrance on the side of the lane.
  f.panel(0, 0, 3.3, front + 1.2 * gap, 3.6, ink, 21)
  for (const x of [-1.15, 0, 1.15]) f.panel(x, 0.12, 3.18, front + 2.2 * gap, 1.05, lobby, room, 0.75)
  flat(f, -2.3, 2.3, front, front + 1.5, 3.5, tray)
  flat(f, -2.3, 2.3, front, front + 1.5, 3.32, tray, 0.6)
  f.panel(0, 3.32, 3.5, front + 1.5, 4.6, tray, 21)
  for (const x of [-2.3, 2.3]) quadAcross(f, [x, front], [x, front + 1.5], 3.32, 3.5, 21, tray, 0.8)
}
// The octagon of the two upper storeys, clockwise from the south-west cut.
export const crownRing = [
  [-8.6, 10.2],
  [8.6, 10.2],
  [12.8, 6.6],
  [12.8, -6.6],
  [8.6, -10.2],
  [-8.6, -10.2],
  [-12.8, -6.6],
  [-12.8, 6.6],
]
function crown(f, q, fine) {
  const { shoulder, band: head, crown: top, step } = q,
    n = crownRing.length
  const inside = (r) => crownRing.map(([x, z]) => [x - Math.sign(x) * r, z - Math.sign(z) * r])
  const ring = crownRing,
    wall = inside(1.5),
    lip = inside(0.45)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      [a, b] = [ring[i], ring[j]]
    quadAcross(f, a, b, head, top, 21, i > 2 && i < 6 ? shadow : stone, 1)
    quadAcross(f, lip[i], lip[j], top - 1, top, 21, stone, 0.8)
    quadAcross(f, wall[i], wall[j], shoulder, head, lived, shade, 1)
    for (const [r, y, tint] of [
      [lip, top, coping],
      [wall, head, soffit],
    ])
      f.quad(
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [r[j][0], y, r[j][1]],
          [r[i][0], y, r[i][1]],
        ],
        21,
        tint,
        null,
        1,
      )
    // The floor between the two storeys, seen in the gaps between the slats.
    const middleFloor = shoulder + step
    const shy = inside(0.25)
    quadAcross(f, shy[i], shy[j], middleFloor - 0.35, middleFloor + 0.4, 21, coping, 1)
    f.quad(
      [
        [shy[i][0], middleFloor - 0.35, shy[i][1]],
        [shy[j][0], middleFloor - 0.35, shy[j][1]],
        [wall[j][0], middleFloor - 0.35, wall[j][1]],
        [wall[i][0], middleFloor - 0.35, wall[i][1]],
      ],
      21,
      soffit,
      null,
      0.8,
    )
    // Slats, as far as the pictures show them. On the long sides a panel near
    // the pier and a short piece on the corner, then one panel around it.
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (b[0] - a[0]) / long,
      dz = (b[1] - a[1]) / long
    const at = (t) => [a[0] + dx * t, a[1] + dz * t]
    const runs =
      i % 4 === 0
        ? (i ? [[1.3, 3.5], [0, 0.45]] : [[0.9, 3], [0, 0.18]]).concat([
            [long - 3.55, long - 1.35],
            [long - 0.5, long],
          ])
        : i % 4 === 1
          ? [[0, 3.3]]
          : i % 4 === 3
            ? [[long - 3.3, long]]
            : []
    for (const [t0, t1] of runs) {
      quadAcross(f, at(t0), at(t1), shoulder, head, 21, slat, 1)
      if (!fine) continue
      const count = Math.round((t1 - t0) / 0.26)
      for (let c = 0; c <= count; c++) {
        // A thin dark gap just outside the panel.
        const t = t0 + 0.03 + ((t1 - t0 - 0.06) * c) / count,
          p = at(t - 0.018),
          r = at(t + 0.018),
          o = 0.03
        // Away from the middle of the tower, whichever way the side runs.
        const sign = Math.sign(-dz * a[0] + dx * a[1])
        const push = ([x, z]) => [x - dz * o * sign, z + dx * o * sign]
        quadAcross(f, push(p), push(r), shoulder, head, 21, 0x574b41, 1)
      }
    }
  }
  // Roof, fan by fan. It ends inside the band, or its edge draws a line on it.
  for (let i = 1; i < n - 1; i++)
    f.quad([lip[0], lip[i], lip[i + 1], lip[i + 1]].map(([x, z]) => [x, top - 1, z]), 21, 0x9a958d)
}
export function khanjyanTower(b, q, fine = true) {
  const { site, foot, shoulder } = q
  const f = b.frame(site.origin.x, site.origin.z, site.angle)
  for (const [k, { half, front }] of q.piers.entries()) {
    const side = f.shift(0, 0, (-k * Math.PI) / 2),
      [w, d] = k % 2 ? [q.deep, q.wide] : [q.wide, q.deep]
    for (const s of [-1, 1]) {
      wing(side, q, s * w, s * (half + q.recess), d, fine)
      slot(side, q, k, s, half, d, fine)
    }
    const top = [q.grid, q.slab, q.top, q.slab][k]
    shaft(side, half, k === 2 ? 9 : d - q.recess, front, -0.4 + elevation(...side.point(0, front)), top, fine, k === 2, [[stone, stone], [stone, shadow], [shadow, shadow], [shadow, stone]][k])
    if (k !== 2) grid(side, q, half, front, fine, k ? 0x58687f : 0x6f8598)
    base(side, q, k, w, d, half, front, fine)
    // Head of the stairs on the roof. From Khanjyan Street it shows over the
    // south pier, a little to the left. How far back it goes is a guess.
    if (!k) shaft(side, q.head.half, q.head.back, q.head.front, q.crown - 1, q.head.top, false)
    // The shaft closes the gap to the roof behind it.
    if (k === 2) quadAcross(side, [-half, 9], [half, 9], q.crown - 1.1, top, 21, stone, 0.96)
  }
  flat(f, -q.wide, q.wide, -q.deep, q.deep, shoulder - gap, 0x9a958d)
  flat(f, -q.wide + 0.8, q.wide - 0.8, -q.deep + 0.8, q.deep - 0.8, foot + 0.05, under)
  crown(f, q, fine)
}
