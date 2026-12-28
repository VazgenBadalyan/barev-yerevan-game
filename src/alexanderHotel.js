import { label } from './engine.js'

// The Alexander, Abovyan and Pushkin Street, beside the painted carpet. Pale smooth stone:
// shop openings under brown awnings, a floor of round arches, a cornice, then the hotel
// floors with iron rails. Only the entrance on Abovyan has the dark, rough tuff of the
// old house. Seen on "Abovyan-Pushkin intersection in Yerevan" (Wikimedia Commons) and on
// two photos of the carpet from 2026. Guess: the walls to the yard.
const stone = 0xdfd5c0, trim = 0xd9d0bf, joint = 0xb3a996, pink = 0xc99a89, cloth = 0x6b625b, iron = 0x2b2a2c, basalt = 0x5b5552
const floor = 3.42, first = 11.7

function rails(e, x, y, w, out) {
  e.box(trim, x, y - 0.16, out / 2, w + 0.16, 0.3, out + 0.14)
  for (const k of [0.06, 0.98]) e.box(iron, x, y + k, out, w, 0.05, 0.05)
  const n = Math.round(w / 0.2)
  for (let i = 0; i <= n; i++) e.box(iron, x + (i / n - 0.5) * w, y + 0.52, out, 0.025, 0.92, 0.025, 0, false)
}
// One column of windows from the pavement to the roof.
function column(e, x, wide, arch, { floors = 8, seed = 0, back = false }) {
  e.panel(x, 0.1, 4.05, 0.04, wide + 0.5, joint, 21)
  e.window(x, 0.3, 3.95, wide, 0.05, seed, false)
  // cloth on a frame
  const l = x - wide / 2 - 0.12, r = x + wide / 2 + 0.12
  e.quad([[l, 3.35, 1.05], [r, 3.35, 1.05], [r, 4.3, 0.08], [l, 4.3, 0.08]], 21, cloth)
  e.quad([[l, 3.12, 1.05], [r, 3.12, 1.05], [r, 3.35, 1.05], [l, 3.35, 1.05]], 21, cloth)
  e.quad([[l, 3.35, 1.05], [l, 4.3, 0.08], [l, 3.35, 0.08], [l, 3.35, 1.05]], 21, cloth)
  e.quad([[r, 3.35, 0.08], [r, 4.3, 0.08], [r, 3.35, 1.05], [r, 3.35, 1.05]], 21, cloth)
  arch(e, x, 5.55, 8.15, wide * 0.44, 0.07, trim, 'pane')
  for (let j = 0; j < floors; j++) {
    const y = first + j * floor
    e.window(x, y, y + 2.45, 1.5, 0.05, seed + j, false)
    if (!back) rails(e, x, y, 1.75, 0.42)
  }
}
function courses(e, w) {
  for (const [y, h, d] of [[4.72, 0.2, 0.1], [10.05, 0.3, 0.16], [10.42, 0.34, 0.34], [38.7, 0.3, 0.2], [39.2, 0.5, 0.42]]) e.box(trim, 0, y, d / 2, w + d, h, d)
}
export function alexander(f, outline, { arch, balcony }) {
  outline(39.7, stone, (e, w) => {
    // smooth slabs, far finer than the tuff of the houses around
    e.panel(0, -0.4, 39.6, 0.022, w, stone, 34.25)
    courses(e, w)
    if (w < 4) {
      // the folds of the corner: grooves from top to bottom
      for (const k of [-0.36, -0.2, 0.2, 0.36]) e.box(joint, k * w, 24.4, 0.02, 0.07, 27, 0.05, 0, false)
      return
    }
    if (w < 28) {
      // towards Pushkin Street, the corner is at the left
      const n = 7, step = (w - 1.6) / n
      e.panel(step * 0.52, 11.2, 32.2, 0.04, step * 4, pink, 21)
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 1.3 + (i + 0.5) * step, deep = i > 1 && i < 6
        column(e, x, 2.35, arch, { seed: i * 3, back: deep })
        if (!deep) continue
        for (let j = 0; j < 6; j++) balcony(e, x, first - 0.12 + j * floor, 2.2, trim, 0.85)
        e.pillar(x - step / 2, 0.16, 11.2, 32.2, 0.24, pink)
      }
      e.box(trim, step * 0.52, 32.4, 0.3, step * 4.1, 0.5, 0.7)
      return
    }
    if (w > 31.5 && w < 33) {
      // Abovyan Street: two columns on both sides of the old front
      for (const [i, x] of [-14.2, -10.9, 10.9, 14.2].entries()) column(e, x, 2.3, arch, { seed: i * 5 })
      for (let i = 0; i < 5; i++) for (let j = 1; j < 8; j++) e.window((i - 2) * 3.4, first + j * floor, first + j * floor + 2.45, 1.7, 0.05, i + j, false)
      return
    }
    const n = Math.max(1, Math.round(w / 4.4))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      for (let j = 0; j < 10; j++) e.window(x, 1 + j * floor * 1.1, 3.2 + j * floor * 1.1, 1.6, 0.05, i + j, false)
    }
  })
  // The old front with the entrance.
  f.box(0x3b3736, 0, 6.25, 0.31, 18, 12.62, 0.7)
  for (let k = 0; k < 37; k++) f.box(0x4e4846, 0, 0.16 + k * 0.34, 0.69, 18.2, 0.25, 0.14, 0, false)
  for (let j = -3; j <= 3; j++) {
    f.window(j * 2.48, 8.96, 11.21, 1.53, 0.81, j)
    arch(f, j * 2.48, 4.83, 7.17, 0.81, 0.85, basalt)
    f.window(j * 2.48, 0.21, 3.78, 1.71, 0.84, j)
  }
  f.panel(0, 0, 4.14, 0.97, 9.72, 0xffddad, 14)
  balcony(f, 0, 4.29, 11.16, 0x353033, 2.94)
  f.sign(label('THE  ALEXANDER', '#272324', '#ffe0ad', 10), 0, 4.12, 3.16, 8.86, 0.76)
}
