// The old quarters on the hills: Kond, the village of Nork, Noragyugh, Sari
// Tagh, Kanaker and the slopes along Myasnikyan Avenue and Saralanj. Families
// built there with their own hands. On photos (Commons: Kond in Yerevan 1 to 4,
// Old Nork neighborhood 01 to 06, 8th & 9th lines, Saritagh 0663 to 0666) one
// sees rubble with beams of wood in it, grey brown cement that ends where the
// money did, volcanic blocks with pale mortar, old tin in five colours and
// summer roofs on steel posts. Hardly anything is pink and nothing is polished.
import { across, cheek, pane, post, slab, upwards } from './lowParts.js'
const paint = 21,
  rubble = 22,
  rough = 33,
  plaster = 36,
  blocks = 39,
  tin = 42

// [x from, to, z from, to, how much of it is older than 1920]
const areas = [
  [-7330, -6850, 3010, 3540, true], // Kond with Rustaveli Street
  [-3990, -2700, 2250, 3150, true], // the old village of Nork
  [-8300, -7380, 4300, 5300, false], // Noragyugh
  [-5800, -4750, 4500, 6350, false], // Sari Tagh
  [-4850, -3990, 2250, 3400, false], // Nork, towards the city
  [-4720, -1900, -3100, -200, false], // Kanaker
  [-4700, -2700, 1200, 2250, false], // along Myasnikyan Avenue
  [-6700, -5650, 1500, 2130, false], // between Saralanj and Antarayin Street
]
// 'old', 'hill' or null for the address record of a house.
const known = new WeakMap()
export function quarterOf(p) {
  if (!p?.door) return null
  let found = known.get(p)
  if (found !== undefined) return found
  const { x, z } = p.door
  const a = areas.find(([l, r, n, s]) => x > l && x < r && z > n && z < s)
  known.set(p, (found = a ? (a[4] ? 'old' : 'hill') : null))
  return found
}
// Shares of the designs, for two floors and for one.
export const shares = {
  old: {
    tall: [['old', 38], ['gallery', 24], ['raw', 16], ['lane', 14], ['merchant', 8]],
    flat: [['old', 50], ['lane', 26], ['raw', 16], ['merchant', 8]],
  },
  hill: {
    tall: [['raw', 27], ['old', 15], ['lane', 15], ['gallery', 14], ['villa', 13], ['clad', 8], ['plaster', 8]],
    flat: [['old', 36], ['lane', 26], ['raw', 24], ['cottage', 10], ['merchant', 4]],
  },
}
// Cement with the sand of the Hrazdan in it, never painted.
const cement = [0xa09486, 0xada192, 0x94897c, 0xb4a998, 0x9a9187, 0xa89a88]
// Blocks of tuff and slag from half a dozen quarries, cheap ones first.
const block = [0xa09684, 0x8a7a6c, 0x988c7c, 0x7a6d64, 0xa39a89, 0x94918b, 0x8e7c69]
const field = [0xa48e79, 0x97826f, 0xab957e, 0x8f7e6e, 0xa08872]
const tuffs = [0xa58c75, 0x9e8571, 0xa59078, 0x907b6b, 0x786a60, 0xa0846f, 0xa89983]
const wash = [0xc9c1b0, 0xb6bbb5, 0xbfae92, 0xb9a593, 0xaaa59a, 0xc4b7a0]
export const rust = [0x8a5a45, 0x7c5243, 0x96705a, 0x6d5148, 0x9a9b98, 0x86898a, 0x767c80, 0x8d8478, 0x6c7f80, 0xa8a59d]

// A number from 0 to 1 that belongs to a house, n says which one of many.
export const dice = (id, n = 0) => {
  let h = Math.imul(id ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
// One of [name, share], and the next one where the house next door has the same.
export function dealt(list, id) {
  const all = list.reduce((s, [, n]) => s + n, 0)
  const one = (who) => {
    let at = dice(who, 1) * all
    return Math.max(0, list.findIndex(([, n]) => (at -= n) < 0))
  }
  const n = one(id)
  return list[n === one(id - 1) ? (n + 1) % list.length : n][0]
}
export function quarterDesign(quarter, floors, id) {
  const name = dealt(shares[quarter][floors < 2 ? 'flat' : 'tall'], id)
  return name === 'gallery' && floors < 2 ? 'old' : name
}
const pick = (list, r) => list[Math.floor(r * list.length)]
// The surface of the street wall and of the others, like surface() in lowPlan.js.
export function quarterSkin(quarter, design, id) {
  if (!quarter) return null
  const r = (n) => dice(id, n)
  const old = quarter === 'old',
    many = r(4),
    a = r(2),
    b = r(3)
  const stone = [rubble, pick(field, a)],
    grey = [plaster, pick(cement, a)],
    bare = [blocks, pick(block, b)]
  const skin = ([kind, wall], [backKind, back]) => ({ kind, wall, backKind, back })
  if (design === 'raw') return skin([blocks, pick(block, a)], [blocks, pick(block, a)])
  if (design === 'old') {
    if (many < (old ? 0.5 : 0.24)) return skin(stone, stone)
    if (many < (old ? 0.62 : 0.4)) return skin([rough, pick([0x8b7566, 0x6f625a, 0x9d8571], a)], stone)
    if (many < 0.86) return skin(grey, old ? stone : bare)
    return skin([plaster, pick(wash, a)], old ? stone : grey)
  }
  if (design === 'gallery') return many < 0.55 ? skin(old ? stone : grey, stone) : skin([32, pick(tuffs, a)], bare)
  if (design === 'lane') return many < 0.4 ? skin(grey, bare) : many < 0.75 ? skin(bare, bare) : skin([rough, pick([0x8b7566, 0x9d8571, 0x74665d], a)], bare)
  if (design === 'villa' || design === 'clad') return skin([32, pick(tuffs, a)], many < 0.5 ? bare : grey)
  if (design === 'plaster' || design === 'cottage') return skin([plaster, many < 0.5 ? pick(wash, a) : pick(cement, a)], many < 0.7 ? bare : grey)
  return { kind: 40, wall: pick([0x6b6159, 0x7a6c61, 0x8a6f60, 0x5c5551], a), backKind: rubble, back: pick(field, b) }
}

// The wall itself. Where the cement ran out the stones or blocks show, on the
// upper floor or along one end. Two panels side by side, nothing on top.
export function wallOf(q, kind, tint, foot) {
  const { f, w, half, plan, bottom, top, ground, step, floors, k } = q
  const r = (n) => dice(plan.id + k * 104729, n),
    base = Math.floor(kind)
  const whole = () => f.panel(0, bottom, top, 0, w, tint, kind + foot, 0.94)
  if (![rubble, rough, plaster, blocks].includes(base) || w < 4 || r(70) > 0.46) return whole()
  const other = base === plaster ? [r(71) < 0.6 ? blocks : rubble, pick(block, r(72))] : [plaster, pick(cement, r(72))]
  if (base === plaster && plan.quarter === 'old') other[0] = rubble
  if (floors > 1 && r(73) < 0.55) {
    // Cement as high as a ladder reached, blocks above.
    const y = ground + step - 0.12,
      up = base === plaster ? other : [kind, tint],
      low = base === plaster ? [kind, tint] : other
    f.panel(0, bottom, y, 0, w, low[1], low[0] + (low[0] >= 32 ? foot : 0), 0.97)
    f.panel(0, y, top, 0, w, up[1], up[0], 0.94)
    return
  }
  const cut = w * (0.28 + 0.4 * r(74)),
    side = r(75) < 0.5 ? -1 : 1
  f.panel(side * (half - cut / 2), bottom, top, 0, cut, other[1], other[0], 0.94)
  f.panel(-side * (cut / 2), bottom, top, 0, w - cut, tint, kind + foot, 0.94)
}
// Beams of poplar lie in the rubble, one below the windows and one above them.
// They hold the wall together when the earth shakes.
export function beams(q) {
  const { f, w, plan, ground, step, floors, top } = q
  if (Math.floor(q.kind) !== rubble || w < 3 || dice(plan.id, 76) < 0.25) return
  const wood = pick([0x6f6156, 0x857668, 0x5d5048], dice(plan.id, 110))
  for (let j = 0; j < floors; j++)
    for (const y of j ? [0.74, 2.5] : [2.5]) {
      const at = ground + j * step + y
      if (at + 0.3 < top) f.panel(0, at, at + 0.11, 0.02, w, wood, paint)
    }
}

// A window in rubble: a flat arch of dressed stones, a sill, often iron bars
// (Commons, Old Nork neighborhood 01 to 06).
export function arched({ f, plan }, x, lo, hi, w) {
  const stone = pick([0xb3a48f, 0xa3917d, 0xc0b5a2], dice(plan.id, 118)),
    l = x - w / 2 - 0.16,
    r = x + w / 2 + 0.16
  f.panel(x, lo - 0.12, hi + 0.04, 0.02, w + 0.32, stone, paint)
  f.quad([[l, hi + 0.04, 0.02], [r, hi + 0.04, 0.02], [r - 0.24, hi + 0.2, 0.02], [l + 0.24, hi + 0.2, 0.02]], paint, stone)
  pane(f, x, lo, hi, w, dice(plan.id + Math.round(x * 3), 27) < 0.6 ? 56 : 49, plan.wood, stone)
}

// Point of the map in the frame of the wall.
const local = (f, { x, z }) => [(x - f.X) * f.cos - (z - f.Z) * f.sin, (x - f.X) * f.sin + (z - f.Z) * f.cos]
// A summer room on the flat roof: a sheet of tin on posts, open to the wind.
export function summerRoof(q) {
  const { f, building, plan, k, top, half, w } = q,
    { pts, profile } = building
  const seen = building.roofSurvey ?? building.earlierRoof
  if (plan.roof.shape !== 'flat' && !(seen && /[FX]/.test(seen[0]))) return false
  if (k !== profile.front || pts.length !== 4 || w < 4.2) return false
  if (dice(plan.id, 77) > (plan.quarter === 'old' ? 0.3 : 0.42)) return false
  const back = [pts[(k + 2) % 4], pts[(k + 3) % 4]].map((p) => local(f, p)).sort((a, b) => a[0] - b[0])
  const deep = -(back[0][1] + back[1][1]) / 2
  if (deep < 3.4 || back[1][0] - back[0][0] < 3) return false
  // Some cover the whole roof, some only the half over the street or the yard.
  const share = dice(plan.id, 78) < 0.45 ? 1 : 0.55,
    d = Math.min(deep * share, 7.5),
    from = dice(plan.id, 79) < 0.6 ? 0 : deep - d
  const l0 = -half + 0.12,
    r0 = half - 0.12
  // Left and right end of the roof at a depth z behind the street wall.
  const at = (s, z) => (s < 0 ? l0 + ((back[0][0] + 0.12 - l0) * z) / deep : r0 + ((back[1][0] - 0.12 - r0) * z) / deep)
  const front = 2.25 + 0.3 * dice(plan.id, 80),
    fall = 0.45 + 0.35 * dice(plan.id, 81),
    y0 = top + front,
    y1 = top + front - fall
  const tint = pick(rust, dice(plan.id, 82)),
    o = 0.45
  const z0 = -from + o,
    z1 = -(from + d) - o
  const roof = [[at(-1, from) - o, y0, z0], [at(1, from) + o, y0, z0], [at(1, from + d) + o, y1, z1], [at(-1, from + d) - o, y1, z1]]
  f.quad(roof, tin, tint, roof.map(([x, , z]) => [x * across, -z * upwards]))
  f.panel((roof[0][0] + roof[1][0]) / 2, y0 - 0.1, y0 + 0.02, z0, roof[1][0] - roof[0][0], tint, paint, 0.8)
  const steel = 0x5a5650,
    bays = w > 7 ? 2 : 1
  for (let i = 0; i <= bays; i++)
    for (const [z, y] of [[from + 0.16, y0], [from + d - 0.16, y1]]) {
      const x = at(-1, z) + ((at(1, z) - at(-1, z)) * i) / bays + (i ? (i === bays ? -0.1 : 0) : 0.1)
      post(f, x, top, y - 0.02, -z, 0.075, steel)
    }
  // A low wall of blocks or a railing along the street.
  if (from) return true
  if (dice(plan.id, 83) < 0.5) f.panel(0, top + 0.1, top + 0.92, -0.06, w - 0.3, pick(block, dice(plan.id, 84)), blocks)
  else for (const y of [0.45, 0.92]) f.panel(0, top + y, top + y + 0.05, -0.06, w - 0.3, steel, paint)
  return true
}
// Aerials stand on every second roof, long after the cable came.
export function mast(q) {
  const { f, plan, k, top, half, w } = q
  if (k !== q.building.profile.front || w < 3.5 || dice(plan.id, 85) > 0.4) return
  const x = -plan.flip * half * 0.5,
    h = 2.6 + 1.6 * dice(plan.id, 86),
    z = -0.9
  f.panel(x, top, top + h, z, 0.045, 0x55524d, paint)
  cheek(f, x, z - 0.022, z + 0.022, top, top + h, 0x55524d)
  for (const [y, s] of [[h - 0.12, 0.5], [h - 0.42, 0.72], [h - 0.72, 0.6]]) f.panel(x, top + y, top + y + 0.03, z + 0.01, s * 2, 0x6f6c66, paint)
}
// A newer sheet of tin has rusted for a while as well: a third of the way from
// the colour of the roof to another one.
function newer(tint, r) {
  const other = pick(rust, r)
  return [16, 8, 0].reduce((c, s) => c | (Math.round(((tint >> s) & 255) * 0.65 + ((other >> s) & 255) * 0.35) << s), 0)
}
// Sheets of another colour on a roof that was mended. "roof" is a slope seen
// from the front of the wall: low edge, left and right end, high edge.
export function mended(f, [a, b, c, d], tint, r) {
  const lift = 0.035,
    at = (s, t) => {
      const u = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * s),
        v = [0, 1, 2].map((i) => d[i] + (c[i] - d[i]) * s)
      const p = u.map((n, i) => n + (v[i] - n) * t)
      return [p[0], p[1] + lift, p[2] + lift * 0.4]
    }
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]),
    high = Math.hypot(d[1] - a[1], d[2] - a[2])
  if (long < 4 || high < 1.6) return
  for (let i = 0; i < (long > 8 ? 2 : 1); i++) {
    const s = 0.12 + 0.6 * r(90 + i),
      w = Math.min(0.88 - s, (1 + 1.6 * r(92 + i)) / long),
      t = 0.05 + 0.35 * r(94 + i),
      h = Math.min(0.9 - t, 0.35 + 0.35 * r(96 + i))
    if (w * long < 0.6) continue
    const other = newer(tint, r(98 + i))
    const run = high * h * upwards
    f.quad([at(s, t), at(s + w, t), at(s + w, t + h), at(s, t + h)], tin, other, [[0, 0], [w * long * across, 0], [w * long * across, run], [0, run]])
  }
}
// The same for a roof seen from the air: a sheet in the middle of its two
// largest slopes.
export function mendedFromAbove(q) {
  const { f, building, plan, k, top } = q,
    seen = building.roofSurvey ?? building.earlierRoof
  if (k !== building.profile.front || !seen || /[FX]/.test(seen[0])) return
  const [, , , at, tris] = seen,
    o = building.pts[0]
  const node = (i) => {
    const [x, z] = local(f, { x: o.x + at[3 * i] / 100, z: o.z + at[3 * i + 2] / 100 })
    return [x, top + 0.071 + at[3 * i + 1] / 100, z]
  }
  const minus = (a, b) => a.map((v, i) => v - b[i]),
    size = (a) => Math.hypot(...a),
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
  const list = []
  for (let i = 0; i < tris.length; i += 3) {
    const t = [0, 1, 2].map((j) => node(tris[i + j]))
    const e = t.map((p, j) => minus(t[(j + 1) % 3], p)),
      l = e.map(size),
      s = (l[0] + l[1] + l[2]) / 2,
      r = Math.sqrt(Math.max(0, ((s - l[0]) * (s - l[1]) * (s - l[2])) / s))
    if (r > 0.75) list.push({ t, e, l, r, s })
  }
  list.sort((a, b) => b.r - a.r)
  for (const [n, { t, e, l, r, s }] of list.slice(0, 2).entries()) {
    if (dice(plan.id, 112 + n) < 0.4) continue
    // The middle of the circle that fits into the triangle.
    const m = [0, 1, 2].map((i) => (t[0][i] * l[1] + t[1][i] * l[2] + t[2][i] * l[0]) / (2 * s))
    const long = l.indexOf(Math.max(...l)),
      u = e[long].map((v) => v / l[long]),
      side = e[(long + 1) % 3],
      along = dot(side, u),
      v0 = side.map((v, i) => v - along * u[i]),
      v = v0.map((x) => x / (size(v0) || 1))
    // One or two sheets, in the direction of the eaves or across it.
    const wide = Math.min(2.4, r * (0.55 + 0.3 * dice(plan.id, 88 + n))),
      thin = Math.min(0.75, Math.sqrt(Math.max(0.01, r * r * 0.92 - wide * wide)) * (0.45 + 0.3 * dice(plan.id, 114 + n)))
    const [a, b] = dice(plan.id, 116 + n) < 0.4 ? [thin, wide] : [wide, thin]
    // Counted so that the light side is up.
    const up = u[2] * v[0] > u[0] * v[2] ? 1 : -1
    const p = (x, y) => m.map((c, i) => c + u[i] * x * a + v[i] * y * up * b + (i === 1 ? 0.045 : 0))
    f.quad([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tin, newer(plan.tin, dice(plan.id, 100 + n)), [[0, 0], [2 * a * across, 0], [2 * a * across, 2 * b * upwards], [0, 2 * b * upwards]])
  }
}
// The yellow box of the gas works, at the height of a head.
export function gasBox(q) {
  const { f, half, plan, grade, k, reserved } = q,
    x = -plan.flip * (half - 0.55)
  if (half < 2.4 || dice(plan.id + k, 87) > 0.42 || reserved(x, 0.4)) return
  const y = grade(x) + 1.55
  const [paintwork, rim] = dice(plan.id, 111) < 0.75 ? [[0xb98d33, 0x86662a], [0xc79a2e, 0x937026], [0xb5924a, 0x826a38]][plan.id % 3] : [0x9a9c98, 0x6f716e]
  slab(f, x, y, y + 0.4, 0, 0.23, 0.34, rim, 'fts')
  // A door with a dark joint round it, vents and a lock.
  f.panel(x, y + 0.03, y + 0.37, 0.252, 0.28, paintwork, paint, 1.04)
  for (const v of [0.285, 0.315]) f.panel(x, y + v, y + v + 0.012, 0.273, 0.16, 0x3f3a33, paint, 0.7)
  f.panel(x - plan.flip * 0.11, y + 0.17, y + 0.23, 0.273, 0.028, 0x4a4640, paint)
  f.panel(x + 0.06, y - 1.5, y, 0.07, 0.04, plan.pipe, paint)
}
