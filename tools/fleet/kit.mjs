// Everything a model needs in one import, and the lines most saloons and tall cars share.
export { L, with_, K, panels, net, round, circle, band, grown, mix, clamp, T } from './build.mjs'
export * as P from './parts.mjs'
import { L, with_, K, panels, net, round, band, mix } from './build.mjs'
import * as P from './parts.mjs'

export const paint = Object.fromEntries(Object.entries(panels).map(([k, panel]) => [k, with_(L.paint, { panel })]))
export const lampCase = with_(L.gloss, { kind: K.case, rgb: 0x24272b, depth: -0.004, wall: L.gap })
export const bright = with_(L.gloss, { kind: K.head, rgb: 0xe8eef5, depth: -0.022 })
export const drl = with_(L.gloss, { kind: K.drl, rgb: 0xf2f6fb, depth: -0.008 })
export const amber = with_(L.gloss, { kind: K.blink, rgb: 0xd9741d, depth: -0.006 })
export const red = { ...L.paint, kind: K.tail, rgb: 0x8d1117, depth: 0.003, side: L.gap }
export const darkRed = { ...red, rgb: 0x5a0c10 }
export const strip = { ...red, kind: K.strip, rgb: 0xc01a1c, depth: 0.004 }
export const white = { ...red, kind: K.reverse, rgb: 0xc9cdd2 }
export const reflector = { ...red, rgb: 0x7a1014, depth: 0.002 }
export const hole = with_(L.black, { depth: -0.03 })
export const is = (look) => (l) => l === look
export const kindIs = (k) => (l) => l.kind === k

// The line along the middle: front edge, foot of the windscreen, its head, the highest
// point, the head of the rear window, its foot, the end of the boot.
export function saloon({ front, hood = [0.42, 0.75, 0.93], cowl, head, peak, rear, deck, end, lip = 0, bend = [0.012, 0.01], drop = {}, bow = {}, fold = {}, zn }) {
  const z0 = zn - 0.04, H = (k) => [mix(z0, cowl[0], [0.18, 0.5, 0.8][k]), mix(front, cowl[1], hood[k])]
  const mid = (a, b, t, up) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; return [mix(a[0], b[0], t) + n[0] * up * Math.sign(n[1]), mix(a[1], b[1], t) + Math.abs(n[1]) * up] }
  return [
    { name: 'bonnet', at: [[z0, front], H(0), H(1), H(2), [...cowl]], drop: drop.bonnet ?? [-0.01, 0.07], bow: 0, fold: fold.bonnet ?? 0.05 },
    { name: 'screen', at: [[...cowl], mid(cowl, head, 0.5, bend[0]), [...head]], drop: drop.screen ?? [0.06, 0.045], bow: bow.screen ?? [-0.16, -0.09], fold: fold.screen ?? 0.03 },
    { name: 'roof', at: [[...head], [mix(head[0], peak[0], 0.5), mix(head[1], peak[1], 0.78)], [...peak], [mix(peak[0], rear[0], 0.55), mix(peak[1], rear[1], 0.27)], [...rear]], drop: drop.roof ?? 0.035, bow: bow.roof ?? [-0.09, 0.08], fold: fold.roof ?? 0.045 },
    { name: 'back', at: [[...rear], mid(rear, deck, 0.5, bend[1]), [...deck]], drop: drop.back ?? 0.04, bow: bow.back ?? [0.08, 0.12], fold: fold.back ?? 0.04 },
    { name: 'boot', at: [[...deck], [mix(deck[0], -zn, 0.45), mix(deck[1], end, 0.4) + lip * 0.35], [mix(deck[0], -zn, 0.85), end + lip], [-zn, end + lip * 0.7]], drop: drop.boot ?? 0.045, bow: 0, fold: fold.boot ?? 0.05 },
  ]
}
// Doors: the gap before the front door, behind it, behind the rear door; the sill line.
export function doors(p, a, b, c, low, { handles = [], look, ...h } = {}) {
  p.seam(a); p.seam(b); if (c) p.seam(c)
  if (low) p.seam(low)
  for (const [z, y] of handles) P.handle(p, z, y, { look, ...h })
}
// The bumpers and the front wings, for cars that came with an accident: the gap between
// bumper and wing as two places on the side, the gap above the rear bumper as places on
// the wrapped skin, the gap before the front door.
export function repaired(p, [[z1, y1], [z2, y2]], rear, door) {
  const { F, S, B } = p
  p.area([F(0, 0.05), S(z1, 0.05), S(z1, y1), S(z2, y2), F(0.84, y2 + 0.02), F(0.5, y2 + 0.06), F(0.45, 1), F(0, 1)], panels.front)
  p.area([...rear, B(0, rear.at(-1)[1]), B(0, 0.05), [rear[0][0], 0.05]], panels.rear)
  p.area([...door.map(([z, y]) => S(z, y)), S(door.at(-1)[0], 0.05), S(z1, 0.05), S(z1, y1), S(z2, y2), S(z2, 1), S(door[0][0], 1)], panels.wing)
}
export const flap = (p, z, y, s = 0.08) => p.fine && P.outline(p, round([[z - s, y - s * 0.85], [z + s, y - s * 0.85], [z + s, y + s * 0.85], [z - s, y + s * 0.85]], s * 0.4), 0.0045)
// Slanting bars of light in a lamp.
export function bars(p, draw, list, only) { for (const q of list) p[draw](q, drl, { only }) }
// A glass roof between windscreen and rear window.
export function glassRoof(p, { from = 0.02, to = 0.02, side = 0.1, look = L.roofglass, name = 'roof', end = name } = {}) {
  const a = p.mark(name).from + from, b = p.mark(end).to - to, n = p.fine ? 8 : 4, line = Array.from({ length: n + 1 }, (_, i) => { const s = mix(a, b, i / n); return [p.body.at(s, 'half') - side, s] })
  p.top([[0, a], ...line, [0, b]], look, { way: true })
}
// Half an outline that crosses the middle: what lies left of it.
export const left = (poly) => P.clip(poly, [0, 0], [0, 1], -1)
// The line of a car with a steep tail: bonnet, windscreen and roof; what follows is
// drawn on the tail itself. "end": where the roof stops, [z about, height].
export function tall({ front, hood = [0.42, 0.75, 0.93], cowl, head, peak, end, bend = 0.012, drop = {}, bow = {}, fold = {}, zn }) {
  const z0 = zn - 0.04, H = (k) => [mix(z0, cowl[0], [0.18, 0.5, 0.8][k]), mix(front, cowl[1], hood[k])]
  const l = Math.hypot(head[0] - cowl[0], head[1] - cowl[1]), n = [Math.abs(head[1] - cowl[1]) / l, Math.abs(head[0] - cowl[0]) / l]
  return [
    { name: 'bonnet', at: [[z0, front], H(0), H(1), H(2), [...cowl]], drop: drop.bonnet ?? [-0.01, 0.06], bow: 0, fold: fold.bonnet ?? 0.05 },
    { name: 'screen', at: [[...cowl], [mix(cowl[0], head[0], 0.5) + n[0] * bend, mix(cowl[1], head[1], 0.5) + n[1] * bend], [...head]], drop: drop.screen ?? [0.055, 0.045], bow: bow.screen ?? [-0.16, -0.09], fold: fold.screen ?? 0.03 },
    { name: 'roof', at: [[...head], [mix(head[0], peak[0], 0.5), mix(head[1], peak[1], 0.78)], [...peak], [mix(peak[0], end[0], 0.55), mix(peak[1], end[1], 0.3)], [...end]], drop: drop.roof ?? 0.035, bow: bow.roof ?? [-0.09, 0.04], fold: fold.roof ?? 0.045 },
  ]
}
// Grey plastic along the lower edge and round the wheels.
export function clad(p, { low = 0.33, arch = 0.055, look = with_(L.dull, { depth: 0.006 }), front = true, back = true, up = low } = {}) {
  const { m, S, F, B } = p, zn = m.long / 2, y0 = m.wheel + (m.archUp ?? 0), n = p.fine ? 16 : 8
  const line = [[front ? F(0, up) : S(m.axles[0] + 0.3, low)], [S(zn - 0.55, up)], [S(m.axles[0], low)], [S(m.axles[1], low)], [S(-zn + 0.5, up)], [back ? B(0, up) : S(m.axles[1] - 0.3, low)]].flat()
  p.draw([...line, [line.at(-1)[0], 0.02], [line[0][0], 0.02]], look, { fold: false })
  if (arch) for (const k of [0, 1]) { const R = p.body.arch(k) + arch; p.draw(Array.from({ length: n + 1 }, (_, i) => { const a = -0.42 + (i / n) * (Math.PI + 0.84); return S(m.axles[k] + Math.cos(a) * R, Math.max(0.06, y0 + Math.sin(a) * R)) }), look, { fold: false }) }
  // The openings themselves stay open.
  for (const k of [0, 1]) { const R = p.body.arch(k); p.draw(Array.from({ length: n + 1 }, (_, i) => { const a = -0.42 + (i / n) * (Math.PI + 0.84); return S(m.axles[k] + Math.cos(a) * R, Math.max(0.06, y0 + Math.sin(a) * R)) }), null, { fold: false }) }
}
// A roof in a second colour, over its round edges as well.
export function roof(p, look, { z0 = 3, z1 = -3, from = -0.02, to = 0.02, side = true } = {}) {
  const a = p.mark('roof').from + from, b = p.mark('roof').to + to
  p.top([[0, a], [1.2, a], [1.2, b], [0, b]], look, { way: true })
  if (!side) return
  const r = p.body.rim.filter((q) => q.s >= a && q.s <= b && q.P[2] <= z0 && q.P[2] >= z1)
  if (r.length > 1) p.fold_.paint([[r[0].a, -0.01], [r.at(-1).a, -0.01], [r.at(-1).a, 0.11], [r[0].a, 0.11]], look)
}
// A strip that runs all along the nose or the tail, at a height or along points.
export const across = (p, from, y0, y1, x, look, o) => p[from]([[0, y0], [x, y0], [x, y1], [0, y1]], look, o)
