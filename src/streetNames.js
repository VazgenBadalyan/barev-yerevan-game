// The signs with the names of the streets: a grey post at the crossing and for each
// of the two streets a blue plate that lies along it, Armenian above, Latin below.
import { museumClear } from './museumPlan.js'
import { centreClear } from './centrePlan.js'
import { eastClear } from './eastPlan.js'
import { metroClear } from './metroCourt.js'
import { westClear } from './kondPlan.js'
import { stationClear } from './stationPlan.js'
import { crossClear } from './crossroadsPlan.js'
import { aramClear } from './aramPlan.js'
import { upperClear } from './upperPlan.js'
import { mashtotsClear } from './mashtotsPlan.js'
import { plazaPoint } from './republicPlan.js'
import { capitals } from './shopLetters.js'
import { plain, skin, written } from './shopSheet.js'
import { kerbOf } from './shopTerraces.js'
import { east, south } from './streets.js'
import { middleOf } from './roadPlan.js'
import { breakables } from './breakables.js'

// Nobody who arrives before the Economics University wants the back of a plate in the picture.
const arrivals = (x, z) => Math.hypot(x - 803, z - 58) < 10
const kept = [arrivals, mashtotsClear, museumClear, centreClear, eastClear, metroClear, westClear, stationClear, crossClear, aramClear, upperClear]
const short = [
  [/ փողոց$/, ' փող.'], [/ պողոտա$/, ' պող.'], [/ հրապարակ$/, ' հրապ.'], [/ նրբանցք$/, ' նրբ.'], [/ փակուղի$/, ' փակ.'], [/ խճուղի$/, ' խճ.'],
  [/ Street$/, ' Str.'], [/ Avenue$/, ' Ave.'], [/ Square$/, ' Sq.'], [/ Highway$/, ' Hwy'], [/ Lane$/, ' Ln'],
]
// "Աբովյան փողոց" is written ԱԲՈՎՅԱՆ փող. on the plates of the city.
export function plateText(name) {
  for (const [long, end] of short) if (long.test(name)) return capitals(name.replace(long, '')) + end
  return capitals(name)
}
// One sign for each crossing of two streets with names. The answer holds the foot
// of the post and up to two plates with the direction they point to.
export function planStreetNames(net) {
  const signs = []
  for (const v of net.vertices.values()) {
    if (v.links.length < 3) continue
    const names = new Map()
    for (const l of v.links) {
      const { en, hy, w } = l.edge.street
      if (en && hy && /[A-Z]/i.test(en) && /[Ա-Ֆ]/u.test(hy) && (!names.has(en) || (w >= 7 && names.get(en).edge.street.w < 7))) names.set(en, l)
    }
    if (names.size < 2) continue
    const [rx, rz] = plazaPoint(v)
    if (Math.abs(rx) < 78 && Math.abs(rz) < 55) continue
    const found = spot(net, v, [...names.values()])
    if (found && !signs.some((q) => Math.hypot(q.x - found.x, q.z - found.z) < 16)) signs.push(found)
  }
  return signs
}
function spot(net, v, links) {
  // The post stands on the right hand side of who leaves the crossing.
  for (const { edge: e, sign } of links) {
    if (e.street.w < 7) continue
    const d = e.street.w * 0.5 + 1.23
    for (const along of [9.2, 14.2, 18.2]) {
      if (e.length < along + 0.5) break
      const x = v.x + sign * (e.nx * along - e.nz * d),
        z = v.z + sign * (e.nz * along + e.nx * d)
      // Not before a door, and never on a road.
      if (kept.some((f) => f(x - east, z - south)) || net.solid(x, z) || net.nearest(x, z).d < 3.4 || kerbOf(net, x, z) < 0.5 || middleOf(x, z, net)) continue
      const plates = links.slice().sort((p, q) => q.edge.street.w - p.edge.street.w).slice(0, 2).map(({ edge }) => {
        // Away from the crossing on the own street, over the pavement on the other.
        const out = [-e.nz * sign, e.nx * sign],
          way = [edge.nx, edge.nz]
        const turn = edge === e ? sign : Math.sign(way[0] * out[0] + way[1] * out[1]) || 1
        const u = [way[0] * turn, way[1] * turn],
          blocked = net.solid(x + u[0] * 1.9, z + u[1] * 1.9)
        return { hy: plateText(edge.street.hy), en: plateText(edge.street.en), u: blocked ? [-u[0], -u[1]] : u }
      })
      // Two plates in one line would hide each other.
      if (plates.length === 2 && plates[0].u[0] * plates[1].u[0] + plates[0].u[1] * plates[1].u[1] > 0.93) plates[1].u = plates[1].u.map((q) => -q)
      return { x, z, plates }
    }
  }
  return null
}
// The same street suffix occurs on hundreds of plates. Store it once in
// each alphabet. Both parts still use the full font and meet at the space.
function parts(text) {
  for (const [, suffix] of short)
    if (text.length > suffix.length && text.endsWith(suffix)) return [text.slice(0, -suffix.length), suffix]
  return [text]
}
export const plateWords = (signs) => signs.flatMap((s) => s.plates.flatMap((p) => [
  ...parts(p.hy).map(text=>[text,0]), ...parts(p.en).map(text=>[text,1]),
]))
function line(text, font, find) {
  const spans = parts(text).map(part=>find(part,font))
  if (spans.some(span=>!span)) return
  if (spans.length===2) {
    const [name,end]=spans
    // Crop the two interior gutters at the join. The leading space in
    // the suffix is measured by the same font that paints the letters.
    spans[0]={...name,right:name.right-name.padU,long:name.long-name.padLength}
    spans[1]={...end,left:end.left+end.padU,long:end.long-end.padLength}
  }
  return {spans,long:spans.reduce((sum,span)=>sum+span.long,0)}
}

const blue = '#25479a',
  tall = 0.42,
  foot = 2.52,
  longest = 2.05
// The sign as a thing that a car can knock over. y: the height of the ground, part: the
// corners of a mesh that draw it, see breaking.js.
export function fallingSign(s, y, part) {
  const more = s.plates.flatMap(({ u, long = longest }) => [foot, foot + tall].map((h) => [u[0] * (0.16 + long), h, u[1] * (0.16 + long)]))
  return { kind: 'nameSign', rule: (s.rule ??= { ...breakables.nameSign, more }), x: s.x, y, z: s.z, angle: 0, parts: [part] }
}
// on(site): the maker of flat pieces, see shopSheet.js.
export function drawStreetName(on, s, find) {
  const steel = skin('metal', '#8b9094')
  const post = on({ x: s.x, z: s.z, nx: 0, nz: 1 })
  post.box(-0.04, 0.04, -0.1, foot + tall + 0.12, -0.04, 0.04, steel, 'flrk')
  post.box(-0.052, 0.052, foot + tall + 0.12, foot + tall + 0.15, -0.052, 0.052, plain('#5d6266'), 'flrkt')
  for (const plate of s.plates) {
    const { hy, en, u } = plate
    const lines = [[line(hy, 0, find), 0.19, tall, 0.27], [line(en, 1, find), 0, 0.19, 0.21]].filter(([q]) => q)
    if (!lines.length) continue
    const long = (plate.long = Math.max(1.1, Math.min(longest, Math.max(...lines.map(([q, , , h]) => q.long * h)) + 0.3)))
    for (const back of [false, true]) {
      // Seen from the back the plate starts at the right.
      const o = on(back ? { x: s.x, z: s.z, nx: u[1], nz: -u[0] } : { x: s.x, z: s.z, nx: -u[1], nz: u[0] })
      const l = back ? -0.16 - long : 0.16,
        r = l + long
      // The far end is cut at a slant.
      const end = (h) => (back ? l : r) + ((back ? 1 : -1) * 0.13 * (tall - h)) / tall
      const fill = (a, b, lo, hi) => {
        if (b - a > 0.002) o.face(a, b, foot + lo, foot + hi, 0.012, plain(blue, 0.12))
      }
      for (const [q, lo, hi, high] of lines) {
        const h = Math.min(high, (long - 0.26) / q.long, (hi - lo) * 1.3),
          w = q.long * h,
          middle = (l + r) / 2 + (back ? 0.05 : -0.05)
        const a = middle - w / 2,
          b = middle + w / 2,
          room = (hi - lo) / h
        // A row of letters is cut or framed so that the strips meet without a gap.
        const cut = Math.min(1, room),
          y0 = (lo + hi) / 2 - (h * cut) / 2,
          y1 = (lo + hi) / 2 + (h * cut) / 2
        let start = a
        for (const span of q.spans) {
          const m = (span.top + span.bottom) / 2,
            k = ((span.top - span.bottom) * cut) / 2,
            finish = start + span.long * h
          o.face(start, finish, foot + y0, foot + y1, 0.012, written({ ...span, bottom: m - k, top: m + k }, '#f7f8fa', { board: blue, raised: false, boardLight: 0.12, light: 0.45 }))
          start = finish
        }
        fill(a, b, lo, y0)
        fill(a, b, y1, hi)
        const slant = (p, fixed) =>
          o.quad(back
            ? [[p(lo), foot + lo, 0.012], [fixed, foot + lo, 0.012], [fixed, foot + hi, 0.012], [p(hi), foot + hi, 0.012]]
            : [[fixed, foot + lo, 0.012], [p(lo), foot + lo, 0.012], [p(hi), foot + hi, 0.012], [fixed, foot + hi, 0.012]], plain(blue, 0.12))
        if (back) {
          slant(end, a)
          fill(b, r, lo, hi)
        } else {
          fill(l, a, lo, hi)
          slant(end, b)
        }
      }
      if (!back) {
        o.level(l, end(tall), foot + tall, -0.012, 0.012, plain('#d9dcdf'), 1)
        o.level(l, end(0), foot, -0.012, 0.012, plain('#16306f'), -1)
        // The arm: two rods from the post, one above and one below the plate.
        for (const h of [0.05, tall - 0.05]) o.box(0.03, l, foot + h - 0.012, foot + h + 0.012, -0.012, 0.012, plain('#7d8286'), 'fkt')
      }
    }
  }
}
