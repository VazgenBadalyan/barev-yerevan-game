// What the city buses share: a tall box, a glass band, doors on the right, boards.
import { L, with_, K, P, net, round, lampCase, bright, drl, red, white, hole, is } from './kit.mjs'
import { mix } from './build.mjs'

export const fixed = (rgb, more) => with_(L.paint, { kind: K.fixed, rgb, depth: 0.0015, panel: 0, ...more })
export const hall = with_(L.glass, { kind: K.hall, rgb: 0x1b2229, depth: 0.002 })
export const board = { ...L.gloss, kind: K.board, rgb: 0x0c0d0e, depth: 0.004 }

export function busBody({ long, wide = 2.55, high, wheel = 0.478, axles, nose, tail, front = [0.42, 2.7], rear = [0.3, 3], rim, edge = 0.09 }) {
  const zn = long / 2, top = high
  return {
    long, wide, high, wheel, axles, arch: wheel + 0.075, sill: 0.34, size: 1.15, wheelIn: 0.05,
    foot: [[-zn, 0.36], [-zn + 0.6, 0.31], [0, 0.29], [zn - 0.6, 0.29], [zn, 0.33]], front, rear,
    section: [[0, 0.02], [0.2, 0.004], [0.6, 0.0], [1, 0.0]], waist: [[-zn, 0], [zn, 0]], flare: [0, 0], lean: 0.018, arc: 0.012, creases: [],
    nose, tail, belt: [[-zn, 1.2], [zn, 1.2]], cab: [-zn - 1, zn + 1, 0],
    line: [{ name: 'roof', at: [[zn - 0.2, top - 0.12], [zn - 0.75, top - 0.025], [zn - 1.6, top - 0.004], [zn - 2.6, top], [0, top], [-zn + 2.4, top], [-zn + 1.4, top - 0.004], [-zn + 0.6, top - 0.025], [-zn + 0.1, top - 0.09]], drop: 0.05, bow: [-0.05, 0.05], fold: edge }],
    frontFold: 0.07, rearFold: 0.06, nearF: 0.7, nearR: 0.3,
    rim: { size: 0.6, n: 10, windows: P.rims.holes(10, { r: 0.4, size: 0.062 }), face: 0x8d9195, deep: 0x141517, thick: 0.05, dish: 0.12, stand: 0.55, far: 5, wide: 0.6, ...rim },
  }
}
// The dark band of glass with its panes [z front, z rear, foot, head].
export function band(p, [z0, z1, y0, y1], list, { frame = L.gloss, r = 0.05 } = {}) {
  p.side([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], with_(frame, { depth: 0.001 }))
  for (const [a, b, lo = y0 + 0.05, hi = y1 - 0.05] of list) {
    p.side(round([[a, lo], [b, lo], [b, hi], [a, hi]], r, p.fine ? 3 : 1), hall, { uv: true })
    // Vent flaps along the head.
    if (p.fine && a - b > 0.9) p.seam([[a - 0.05, hi - 0.34], [b + 0.05, hi - 0.34]], { w: 0.018, look: L.black, lift: 0.004 })
  }
}
// Doors on the right: two wings of glass each, in a dark frame, a yellow rail inside.
export function door(p, z0, z1, { lo = 0.36, hi = 2.42, lift = 0.012, wings = 2 } = {}) {
  const { one, body: b, fine } = p, frame = with_(L.gloss, { rgb: 0x141618 }), x = (z, y) => b.skin(...p.S(z, y))[0]
  P.overlay(p, -1, z0, z1, lo, hi, frame, { lift: 0.006, n: fine ? 3 : 1 })
  for (let k = 0; k < wings; k++) {
    const a = mix(z0, z1, (k + 0.05) / wings), c = mix(z0, z1, (k + 0.95) / wings)
    P.overlay(p, -1, a, c, lo + 0.1, hi - 0.07, { ...hall }, { lift, n: fine ? 2 : 1, uv: true })
    if (fine) one.rod({ ...L.gloss, rgb: 0xd9a514 }, [-(x(a, 0.9) - 0.01), 0.85, mix(a, c, k ? 0.12 : 0.88)], [-(x(a, 1.7) - 0.01), 1.55, mix(a, c, k ? 0.12 : 0.88)], 0.014, 0.014, 5)
  }
}
// The mirror hangs from an arm before the corner of the roof.
export function hanger(p, top, { drop = 0.62, out = 0.13, ahead = 0.16, size = [0.24, 0.44, 0.13], look = L.dull } = {}) {
  const { half, body: b, fine } = p, w = b.w, zn = b.zn, foot = b.skin(...p.S(zn - 0.42, top)), at = [w + out, top - drop, zn - 0.05 + ahead]
  P.pod(half, at, size, look, { nu: fine ? 12 : 6, nv: fine ? 8 : 4, e: 0.5, turn: 0.12 })
  half.box(with_(L.chrome, { rgb: 0x8f979f }), [at[0], at[1], at[2] - size[2] * 0.46], [size[0] * 0.82, size[1] * 0.84, 0.01], { ry: 0.12 })
  half.rod(look, [foot[0] - 0.03, top, foot[2]], [w + out * 0.7, top + 0.05, zn - 0.02], 0.026, 0.024, fine ? 6 : 4); half.rod(look, [w + out * 0.7, top + 0.05, zn - 0.02], [at[0], at[1] + size[1] * 0.4, at[2]], 0.024, 0.024, fine ? 6 : 4)
}
// A box on the roof, slanted at its ends, with slots.
export function pod(p, z, long, high, { x = 0.85, look = L.paint, slots = 0, slope = 0.9 } = {}) {
  const { half, one, body: b, fine } = p, y = b.top(0, b.T(0, z)[1])[1] - 0.05, h = high + 0.05, a = long / 2, c = a - h * slope, q = x - 0.09
  const flat = (pts, n, l = look) => { const id = pts.map((v) => half.point(v, n, l)); half.quad(...id) }
  const n = Math.hypot(1, slope), e = Math.hypot(h, 0.09)
  flat([[0, y + h, z - c], [q, y + h, z - c], [q, y + h, z + c], [0, y + h, z + c]], [0, 1, 0]); flat([[x, y, z - a], [x, y, z + a], [q, y + h, z + c], [q, y + h, z - c]], [h / e, 0.09 / e, 0])
  for (const s of [1, -1]) flat([[0, y, z + s * a], [x, y, z + s * a], [q, y + h, z + s * c], [0, y + h, z + s * c]], [0, slope / n, s / n])
  if (fine) for (let i = 0; i < slots; i++) { const zs = mix(z + c * 0.86, z - c * 0.86, i / (slots - 1)); half.box(L.black, [q * 0.52, y + h + 0.002, zs], [q * 0.6, 0.006, 0.05]) }
}
// The windscreen around the corners, its black foot and the board above it.
export function screen(p, { y0, y1, wrap, sign, look = L.gloss }) {
  const { F, S, fine, m } = p, zn = m.long / 2, r = fine ? 4 : 2
  p.wrap(round([[...F(0, y0), 0], S(zn - wrap, y0 + 0.02), S(zn - wrap, y1), [...F(0, y1), 0]], 0.06, r), with_(look, { depth: 0.001 }), { fold: false })
  p.wrap(round([[...F(0, y0 + 0.05), 0], S(zn - wrap + 0.05, y0 + 0.09), S(zn - wrap + 0.05, sign[0] - 0.03), [...F(0, sign[0] - 0.03), 0]], 0.05, r), with_(L.glass, { depth: 0.003 }), { fold: false })
  p.front([[0, sign[0]], [sign[2], sign[0]], [sign[2], sign[1]], [0, sign[1]]], L.gloss)
}
// Boards are made once, so that the letters read the right way: front, back, side.
export function boards(p, { front, back, side }) {
  const { one, body: b, fine } = p
  const lay = (from, [y0, y1, x]) => { const s = from === 'front' ? 1 : -1, f = s > 0 ? p.F : p.B, n = fine ? 6 : 2; one.grid(n, 1, (i, j) => { const X = mix(-x, x, i / n) * s, q = b.skin(...f(Math.abs(X), mix(y0, y1, j))); return [X, q[1], q[2] + s * 0.012] }, board, { out: [0, 0, s], uv: (i, j) => [i / n, j] }) }
  lay('front', front); if (back) lay('back', back)
  if (side) P.overlay(p, -1, side[0], side[1], side[2], side[3], board, { lift: 0.014, n: 1, uv: true })
}
export { L, with_, K, P, net, round, lampCase, bright, drl, red, white, hole, is, mix }
