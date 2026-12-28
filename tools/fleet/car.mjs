// One car, all its parts: draw(name, level) -> { half, one, wheel, m }.
import { Pen, Out, common } from './build.mjs'
import { wheel } from './parts.mjs'
import { join, mirrored, together, slim, coarse } from './pack.mjs'

const here = import.meta.url.replace(/car\.mjs.*$/, 'models/')
export const load = async (name) => (await import(/* @vite-ignore */ `${here}${name}.mjs`)).default
export function draw(model, level) {
  const m = structuredClone(model.m), j = (o) => join(o.rows, o.index)
  // Flat bodies are given face by face instead of being bent from lines.
  if (model.build) { const d = model.build(level, m); return { m, cover: j(d.cover), half: j(d.half), lines: j(d.lines), one: j(d.one) } }
  Object.assign(m, model.live ?? {})
  const pen = new Pen(m, level)
  common(pen)
  model.draw(pen)
  pen.bonnetAndBoot()
  const cover = new Out()
  cover.sheet(pen.skin_, (u, y) => pen.body.skin(u, y), (u, y) => pen.body.skinNormal(u, y))
  cover.sheet(pen.fold_, (a, v) => pen.body.fold(a, v), (a, v) => pen.body.foldNormal(a, v))
  cover.sheet(pen.top_, (x, s) => pen.body.top(x, s), (x, s) => pen.body.topNormal(Math.max(x, 1e-4), s))
  return { m, pen, cover: j(cover), half: j(pen.half), lines: j(pen.lines), one: j(pen.one) }
}
// Faces of the sheet metal and the small parts of the left half, of a wheel; and how far
// a face may leave the true shape.
export const budget = [{ cover: 4600, half: 1500, wheel: 1100, error: 0.0028 }, { cover: 1150, half: 260, wheel: 230, error: 0.024 }, { cover: 380, half: 0, wheel: 60, error: 0.3 }]
export async function pieces(model, level) {
  const d = draw(model, Math.min(level, 1)), k = budget[level], w = wheel(d.m.rim, level), scale = d.m.size ?? 1
  const cover = level === 2 ? await coarse(d.cover, k.cover * scale, k.error) : await slim(d.cover, k.cover * scale, k.error, 0.25)
  const half = level === 2 ? cover : together(cover, await slim(d.half, k.half * scale, level ? 0.012 : 0.003, 0.2), d.lines)
  const count = (r) => r.index.length / 3
  // The simpler skin lies up to a hand further out: the plates stay before it.
  if (level === 2) for (const q of d.one.rows) if (q.kind === 8 || q.kind === 12) q.p = q.p.map((v, i) => v + q.n[i] * 0.035)
  return { m: d.m, half, one: d.one, wheel: await slim(join(w.rows, w.index), k.wheel, level ? 0.09 : 0.012, level ? 0.05 : 0.12), counts: [count(d.cover), count(cover), count(d.half), count(d.lines)] }
}
export function wheelsOf(m, W) {
  const out = [], wide = (m.rim.wide ?? 0.33) * m.wheel, inset = m.wheelIn ?? 0.03
  for (const [k, z] of m.axles.entries()) for (const s of [1, -1]) {
    const X = m.wide / 2 - inset - wide - (m.track?.[k] ?? 0)
    let part = { rows: W.rows.map((q) => ({ ...q, p: [q.p[0] * m.wheel + X, q.p[1] * m.wheel + m.wheel, q.p[2] * m.wheel + z], wheel: k * 2 + (s > 0 ? 1 : 2) })), index: W.index }
    if (s < 0) part = mirrored(part)
    out.push(part)
  }
  return together(...out)
}
export const whole = async (model, level) => { const d = await pieces(model, level); return { ...d, all: together(d.half, mirrored(d.half), d.one, wheelsOf(d.m, d.wheel)) } }
