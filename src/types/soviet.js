import { insidePolygon } from '../streets.js'
import partly from './partly.json' with { type: 'json' }
import { bays, hash, sovietPlan, wallRole } from './sovietPlan.js'
import { wordWidth, write } from './stalinLetters.js'
import { roadAhead } from './stalinPlan.js'
import { goodsOf, shopAt, shopsOn } from '../houseFacts/index.js'
import {
  aerial, apron, balcony, cheek, cooler, deck, dish, downpipe, gas, glass, glazing, homePaint, laundry, portal, rail,
  sheetPaint, sill, tank,
} from './sovietParts.js'

// Soviet blocks of flats, three to sixteen floors. Six series and one design
// for institutes. sovietPlan.js picks the one the whole house follows, each
// wall then draws its own part of it: street side, yard side, ends and steps.
const concrete = 0xb3ada1
// Houses with some walls made by hand elsewhere. They keep their stone.
const shared = new Set(partly)
const fasciae = [0x2f4f45, 0x6f2f2b, 0x27405a, 0xd3c8b2, 0x3a3734, 0x5c5f61, 0x7a5a3a]
// What a shop sells: the word on the board and the picture behind the glass
// (12 to 20 of src/shopSheet.js, 57 to 63 of src/shopGlass.js).
const goods = [
  ['ԽԱՆՈՒԹ', 63], ['ՀԱՑ', 13], ['ԴԵՂԱՏՈՒՆ', 57], ['ՎԱՐՍԱՎԻՐԱՆՈՑ', 61], ['ՄՐԳԵՐ', 59], ['ԿՈՇԻԿ', 17],
  ['ԽԱՆՈՒԹ', 16], ['ԾԱՂԻԿՆԵՐ', 58], ['ՍՐՃԱՐԱՆ', 12], ['ՕՊՏԻԿԱ', 60], ['ԳՐԱՏՈՒՆ', 18], ['ԽԱՆՈՒԹ', 20],
]
const posters = [0xe9e2cf, 0xb8483c, 0xe3c35a, 0x5f8fa8]
const awnings = [0x8c3f36, 0xd8cfb8, 0x4f6b56, 0x7b6a52]
const frames = [0x2f2d2c, 0x2f2d2c, 0xe8e6df, 0x5a4334]

// housefronts.js has already put a plain wall and its foot into the buffer.
// Draw into the same two places, so that the house costs no second wall and
// nothing lies behind it to flicker through from far away.
export function resurface({ b, f, top }, draw) {
  const o = b.writer
  if (!o) return draw(0)
  const [x, z] = f.point(-f.width / 2, 0)
  for (let i = o.count - 8, n = 0; i >= 0 && n < 90; i -= 4, n++) {
    const p = i * 3
    if (o.pos[p + 7] !== top || Math.abs(o.pos[p] - x) > 1e-6 || Math.abs(o.pos[p + 2] - z) > 1e-6) continue
    const end = o.count
    o.count = i
    draw(0)
    o.count = Math.max(end, o.count)
    return
  }
  draw(0.03)
}

export function soviet(wall) {
  const { building, style, f, k, w, ground, top, floors, step, grade } = wall
  const mixed = shared.has(building.id) && !building.fact?.type
  let plan = sovietPlan(building, style)
  if (mixed) plan = { ...plan, name: floors < 9 ? 'stone' : plan.name, wall: wall.tint, end: wall.tint, kind: wall.b.kind }
  const { role, back, left, right } = wallRole(building, plan, k)
  const low = Math.min(grade(-w / 2), grade(w / 2)) - 0.72
  const c = {
    ...wall, plan, role, back, left, right, low,
    stairs: back === plan.yardStairs,
    floor: (j) => ground + step * j,
    home: (i, j) => hash(plan.own + i * 1009 + j * 131 + k * 65537),
    // Doors, shops and the way in keep their place on the ground floor.
    busy: (x, r) => wall.reserved(x, r) || (wall.door && Math.abs(wall.door.x - x) < r + 0.95),
  }
  // Shops that somebody saw on a photo, or null.
  c.seen = shopsOn(building, k)
  c.colour = role === 'end' ? plan.end : plan.wall
  c.kind = plan.kind || 35 + step / 10
  if (!mixed) resurface(wall, (z) => {
    if (plan.kind) {
      f.panel(0, low, top, z, w, c.colour, c.kind)
      f.panel(0, top - 0.5, top, z + (plan.name === 'gallery' ? 0.018 : 0.022), w, c.colour, 32, 0.9)
    } else {
      f.panel(0, ground - step * Math.ceil((ground - low) / step), top, z, w, c.colour, c.kind)
      if (plan.name === 'columns' && role === 'face') joints(c, z)
      f.panel(0, low, Math.min(ground + 0.5, low + 1.9), z + 0.034, w, 0x77726b, 38)
    }
  })
  if (!mixed) steps(c)
  if (role === 'end') end(c)
  else if (role === 'step') narrow(c)
  else designs[plan.name](c)
  cables(c)
  if (wall.door) portal(f, wall.add, wall.door.x, wall.door.y, plan.door, plan.own)
  roofEdge(c)
  if (wall.primary) roofLife(c)
  return true
}

// Steps in the plan under 1.8 m never get here. The wall before them puts the
// stone of the house on them.
function steps(c) {
  const { b, building, k, top, plan, ground } = c
  const { pts, profile: p } = building
  const n = pts.length
  for (let i = 1; i < n; i++) {
    const a = pts[(k + i) % n],
      d = pts[(k + i + 1) % n],
      w = Math.hypot(a.x - d.x, a.z - d.z)
    if (w >= 1.78) return
    if (w < 0.12) continue
    const f = p.sign === 1 ? b.edge([a.x, a.z], [d.x, d.z]) : b.edge([d.x, d.z], [a.x, a.z])
    f.panel(0, c.low, top, 0.03, w + 0.06, plan.wall, plan.kind ? 32.18 : 37)
    if (!plan.pitched) f.panel(0, top, top + parapet(c), 0, w, plan.wall, plan.kind ? 32 : 37)
    if (plan.kind) continue
    f.panel(0, c.low, Math.min(ground + 0.5, c.low + 1.9), 0.052, w + 0.06, 0x77726b, 38)
  }
}

// The panels between two stairs are as wide as the rooms, so that no joint
// runs through a window. facadeMaterial.js cuts a
// surface into pieces of about 3.2 m.
function joints(c, z) {
  const { f, ground, top } = c
  let from = null
  const put = (l, r) => f.panel((l + r) / 2, ground, top, z + 0.012, r - l, c.colour, c.kind)
  for (const { x, b, s } of columnRow(c)) {
    if (!s) from ??= x - b / 2
    if (!s) continue
    if (from != null) put(from, x - b / 2)
    from = null
    put(x - b / 2, x + b / 2)
  }
  if (from != null) put(from, c.w / 2)
}
const snap = (w, x) => {
  const n = Math.max(1, Math.round(w / 3.2))
  return w * ((Math.min(n - 1, Math.floor((x / w + 0.5) * n)) + 0.5) / n - 0.5)
}

const parapet = ({ plan, floors }) => (floors > 8 ? 0.85 : plan.name === 'columns' || plan.name === 'bands' ? 0.6 : 0.3)
function roofEdge(c) {
  const { f, add, top, w, plan, role } = c
  if (plan.pitched) {
    // The sheet metal of the roof ends in a thin dark line.
    const out = plan.name === 'gallery' && role === 'face' ? 1.3 : 0.42
    deck(f, 0, top - 0.02, w + 0.3, -0.05, out, 0x8a8377, 21, 0.7)
    f.panel(0, top - 0.03, top + 0.15, out, w + 0.3, 0x5a5650, 21)
    deck(f, 0, top + 0.15, w + 0.3, -0.1, out, 0x6d6a65)
    return
  }
  const h = parapet(c)
  f.panel(0, top, top + h, 0, w, c.colour, plan.kind ? Math.min(32, Math.floor(plan.kind)) : 37)
  f.panel(0, top, top + h, -0.24, w - 0.4, 0x9a948a, 21)
  deck(f, 0, top + h + 0.01, w + 0.08, -0.26, 0.07, 0x7d7f7e)
  f.panel(0, top + h - 0.1, top + h + 0.01, 0.07, w + 0.08, 0x747675, 21)
}

function windows(c, x, b, i, { from = 1, w = 1.5, lo = 0.88, high = 1.5, edge = 0xbdb4a5 } = {}) {
  const wide = Math.min(w, b - 0.6)
  if (wide < 0.5) return
  for (let j = from; j < c.floors; j++) {
    const y = c.floor(j) + lo,
      s = c.home(i, j)
    glass(c.f, x, y, y + Math.min(high, c.step - lo - 0.45), wide, s)
    sill(c.f, x, y, wide, edge)
    if (s % 11 === 3 && b > 2.6) cooler(c.f, c.add, x + wide / 2 + 0.52, y + 0.1, 0.04)
    else if (s % 37 === 5) dish(c.f, x + wide / 2 + 0.42, y + 0.5, 0.06, 0.42)
  }
}

// A shop in the ground floor: panes on the stone foot, a glass door on a step
// and a board with a plain word for what is sold (letters of the tuff houses).
function shop(c, x, wide, lo, seed, word, named, ground = c.ground) {
  const { f } = c,
    frame = frames[seed & 3],
    // The pale board hardly shows on pale stone.
    colour = fasciae[(seed >>> 3) % 7 === 3 && named ? 0 : (seed >>> 3) % 7],
    hi = ground + 2.5,
    side = seed & 64 ? 1 : -1,
    u = x + side * (wide / 2 - 0.52),
    [text, kind] = named ? [named.word, goodsOf(named) || 51] : goods[(seed >>> 7) % goods.length],
    tint = kind === 51 ? frame : 0xfff4d9
  // On a slope the door stays at the pavement and the glass over it grows.
  const y = c.grade(u)
  f.panel(u, y + 0.12, hi, 0.06, 1.04, frame, 21)
  f.panel(u, y + 0.24, y + 2.2, 0.085, 0.84, frame, 51)
  f.panel(u - side * 0.32, y + 1, y + 1.35, 0.11, 0.035, 0xc9c5b8, 21)
  if (hi - y > 2.6) f.panel(u, y + 2.28, hi - 0.06, 0.085, 0.84, frame, 51)
  c.add(u, y + 0.05, 0.38, 1.5, 0.14, 0.7, 0x9a9890)
  const glass = wide - 1.12,
    panes = Math.max(1, Math.round(glass / 2.3))
  if (glass > 0.7) {
    f.panel(x - side * 0.56, lo - 0.08, hi + 0.04, 0.056, glass + 0.1, frame, 21)
    for (let i = 0; i < panes; i++) {
      const at = x - side * 0.56 + glass * ((i + 0.5) / panes - 0.5)
      f.panel(at, lo, hi, 0.08, glass / panes - 0.07, tint, kind)
      // Notices stuck to the inside of a dark pane.
      const r = hash(seed + i * 7)
      if (kind === 51 && r % 3) f.panel(at - glass / panes / 4 + (r % 5) * 0.08, lo + 0.5 + (r % 4) * 0.12, lo + 1.05 + (r % 4) * 0.12, 0.105, 0.38, posters[(r >>> 5) & 3], 21, 0.9)
    }
  }
  f.panel(x, hi + 0.06, hi + 0.56, 0.13, wide + 0.12, colour, 21, 0.94)
  deck(f, x, hi + 0.06, wide + 0.12, 0, 0.13, 0x4a4744)
  if (!word || !text) return
  const size = Math.min(0.3, (wide * 0.8) / wordWidth(text))
  if (size > 0.11) write(f, text, x, hi + 0.31 - size / 2, size, 0.155, colour === 0xd3c8b2 ? 0x4a3024 : 0xf1e9d8)
}

// No shop where the street has dropped away under the floor.
const level = ({ grade, ground }, x, w) => ground - Math.min(grade(x - w / 2), grade(x + w / 2)) < 1.1

// People walk below everything that stands out: on the uphill side of a slope the first
// balcony of a column may hang too low. Then the column starts one floor higher and the
// wall below has a plain window.
const clear = ({ f }, x, w, y, d) => {
  for (const u of [-w / 2, 0, w / 2]) for (const z of [0, d]) if (f.ground(x + u, z) > y - 2.2) return false
  return true
}
const firstOut = (c, x, w, drop, d) => {
  let j = 1
  while (j < c.floors && !clear(c, x, w, c.floor(j) - drop, d)) j++
  return j
}
function flat(c, x, w, j, seed, z = 0.055) {
  const y = c.floor(j) + 0.88
  glass(c.f, x, y, y + Math.min(1.5, c.step - 1.33), w, seed, z)
  sill(c.f, x, y, w, 0xb7ad9f)
}

// On the downhill side of a slope whole storeys stand under the ground floor.
const under = ({ ground, grade, step }, x) => Math.max(0, Math.floor((ground - grade(x) + 0.5) / step))
function cellar(c, x, w, i) {
  for (let j = 1; j <= under(c, x); j++) {
    const y = c.ground - c.step * j + 0.9
    if (c.door && Math.abs(c.door.x - x) < 2.2 && y < c.door.y + 3) continue
    glass(c.f, x, y, y + 1.45, w, c.home(i, 40 + j))
    sill(c.f, x, y, w, 0xc3baab)
  }
}

// Ground floor of one bay: barred window, flat turned into a shop, or shop.
function below(c, { x, b }, i, shops) {
  const { f, ground, plan } = c,
    s = c.home(i, 0)
  if (b < 1.7) return
  const wide = Math.min(b - 0.4, 4.8)
  const named = c.seen && shopAt(c.seen, (x - b / 2) / c.w + 0.5, (x + b / 2) / c.w + 0.5)
  if ((c.seen ? named : shops) && wide > 1.7 && !c.busy(x, wide / 2) && (named || level(c, x, wide))) {
    // A shop from a photo is there on a slope too, and goes down with the street.
    const deck = level(c, x, wide) ? ground : Math.max(c.grade(x - wide / 2), c.grade(x + wide / 2)) + 0.3
    // Two bays make one shop, with the word on the first of them. Shops from a
    // photo have it on every board.
    const own = hash(plan.own + (named ? c.seen.indexOf(named) + 50 : i >> 1) * 77)
    shop(c, x, wide, deck + 0.56, own, named || c.sold !== own, named, deck)
    c.sold = own
    if (deck < ground - 2.2) {
      glass(f, x, ground + 0.95, ground + 2.4, 1.45, s)
      sill(f, x, ground + 0.95, 1.45, 0xc3baab)
    }
    if (own % 5 === 1 && clear(c, x, wide, deck + 2.2, 1.05)) {
      const y = deck + 2.4
      f.quad([[x - wide / 2, y - 0.2, 1.05], [x + wide / 2, y - 0.2, 1.05], [x + wide / 2, y + 0.16, 0.14], [x - wide / 2, y + 0.16, 0.14]], 21, awnings[(own >>> 17) % 4], null, 0.94)
    }
    return
  }
  const count = b > 4.4 ? [-1, 1] : [0]
  for (const n of count) {
    const u = x + n * b * 0.23,
      r = s + n
    if (c.busy(u, 0.75)) continue
    cellar(c, u, Math.min(1.45, b - 0.6), i * 2 + n)
    // Two rooms sold as a small shop with a door of its own.
    if (c.primary && !c.seen && r % 9 === 4 && level(c, u, 2) && !c.busy(u, 1.3)) {
      shop(c, u, Math.min(2.6, b * (count.length > 1 ? 0.44 : 1) - 0.4), ground + 0.85, hash(r), true)
      continue
    }
    const wide = Math.min(1.45, b - 0.6),
      lo = ground + 0.95
    if (r % 5 < 2) f.panel(u, lo, lo + 1.4, 0.055, wide, (r >>> 5) & 1 ? 0xe8e6e0 : 0x6b665e, 56)
    else glass(f, u, lo, lo + 1.45, wide, r)
    sill(f, u, lo, wide, 0xc3baab)
  }
}
// Black wires of telephone, television and internet, strung over the stone.
function cables({ f, plan, w, k, top, step, floor, floors, role }) {
  if (w < 8 || role === 'step') return
  const s = hash(plan.own + k * 401)
  for (let i = 0; i < 1 + (s % 3); i++) {
    const r = hash(s + i * 17),
      x = w * (((r % 90) + 5) / 100 - 0.5),
      j = 1 + ((r >>> 8) % (floors - 1))
    f.panel(x, floor(j) + 0.5, top, 0.045, 0.022, 0x26272a, 21)
    if (r & 4096) f.panel(x + (x > 0 ? -1 : 1) * w * 0.14, floor(j) + 0.48, floor(j) + 0.505, 0.047, w * 0.28, 0x26272a, 21)
  }
  if (s & 256) f.panel(0, floor(1) - 0.24 - step * 0.02, floor(1) - 0.21 - step * 0.02, 0.05, w - 0.3, 0x26272a, 21)
}
const columnRow = (c) => row(c, { m: 3.25, stair: 2.8, per: 4 + (c.plan.own % 2) })
const row = (c, options) => bays(c.w, { ...options, stairs: c.stairs, at: c.door && c.stairs ? c.door.x : null })

// The column of the stairs: small windows between the floors, or a lattice.
function stairway(c, { x, b }, lattice, edge) {
  const { f, plan, ground, step, top, floors } = c
  const wide = Math.min(lattice ? 1.9 : 1.25, b - 0.5)
  if (lattice) {
    f.panel(x, ground + step + 0.05, top - 0.75, 0.05, wide + 0.3, edge ?? 0x8f897e, 21)
    f.panel(x, ground + step + 0.2, top - 0.9, 0.075, wide, 0xb9b3a8, 46)
  } else
    for (let j = 1; j < floors; j++) {
      const y = c.floor(j) + 0.05
      f.panel(x, y, y + 1.2, 0.055, wide, 0x6d6a63, 52)
      sill(f, x, y, wide, 0xc3baab)
    }
  if (!c.door || Math.abs(c.door.x - x) > b) {
    if (!c.reserved(x, 1)) portal(f, c.add, x, c.grade(x), plan.door, hash(plan.own + Math.round(x)))
  }
}
const shopsAt = ({ primary, style, plan, building, floors }) =>
  primary && (style.shop || (floors > 3 && !!building.profile.en && plan.own % 7 < 3))

const designs = {
  // Tuff slabs, one window to a room and a column of small balconies.
  stone(c) {
    const { f, add, plan, floors, step, w, ground, top } = c
    const m = 3 + (plan.own % 5) * 0.1
    const list = row(c, { m, stair: 2.9, per: 4 + ((plan.own >>> 4) & 1) })
    const column = 1 + ((plan.own >>> 6) & 1)
    const own = { colour: 0xb9b0a0, kind: 36 }
    const shops = shopsAt(c)
    for (const cell of list) {
      const { x, b, i, s, q } = cell
      if (s) {
        stairway(c, cell, false)
        continue
      }
      if (cell.blank) continue
      below(c, cell, i, shops)
      if (floors < 4 ? q !== column || !c.stairs : q !== column) {
        windows(c, x, b, i)
        continue
      }
      for (let j = 1; j < floors; j++) {
        const y = c.floor(j),
          seed = c.home(i, j)
        if (!clear(c, x, 2.7, y - 0.1, 1.02)) {
          flat(c, x, 1.5, j, seed)
          continue
        }
        glass(f, x, y + 0.12, y + 2.38, 1.5, seed)
        balcony(f, add, x, y, Math.min(2.7, b - 0.25), 1.02, y + step - 0.5, seed >>> 2, own)
      }
    }
    f.panel(0, top - 0.62, top - 0.5, 0.07, w, 0xc3b9a8, 21, 0.9)
    // Rain pipes between every third and fourth window.
    for (const { x, b, q, s } of list) if (!s && q === 3) downpipe(f, x - b / 2, c.grade(x - b / 2), top)
    if (c.primary && plan.own % 3) gasLine(c, list)
  },
  // Piers of stone with a balcony from pier to pier on every floor. Behind it
  // each household has painted its own piece of wall.
  gallery(c) {
    const { f, floors, step, top, plan } = c
    const list = row(c, { m: 5.5, stair: 3, per: 2 + (plan.own % 2) })
    const d = 1.1,
      first = c.floor(1),
      starts = list.map(({ x, b }) => firstOut(c, x, b, 0.3, d + 0.06))
    const own = { colour: 0xb5afa3, kind: 35.1 }
    const shops = shopsAt(c)
    for (const cell of list) {
      const { x, b, i, s } = cell
      if (s) stairway(c, cell, plan.own % 5 < 2)
      else below(c, cell, i, shops)
      if (s || b < 2.4) continue
      const wide = b - 0.44
      for (const n of i && !list[i - 1].s ? [1] : [-1, 1]) {
        // One pier serves two balconies.
        const u = x + (n * b) / 2 - (n === 1 && i === list.length - 1 ? 0.22 : 0) + (n === -1 && !i ? 0.22 : 0)
        const next = list[i + n],
          foot = c.floor(next && !next.s && next.b >= 2.4 ? Math.min(starts[i], starts[i + n]) : starts[i]) - 0.3
        f.panel(u, foot, top - 0.03, d + 0.06, 0.44, plan.wall, 32, 0.95)
        for (const e of [-0.22, 0.22]) cheek(f, u + e, 0, d + 0.06, foot, top - 0.03, plan.wall, 32)
      }
      for (let j = 1; j < floors; j++) {
        const y = c.floor(j),
          seed = c.home(i, j),
          lo = y + 0.05,
          hi = y + 1.02,
          mode = seed % 20
        if (j < starts[i]) {
          for (const e of [-0.24, 0.24]) flat(c, x + e * wide, 1.5, j, seed >>> 3)
          continue
        }
        f.panel(x, y - 0.11, lo, d, wide, 0xaaa498, 21)
        deck(f, x, y - 0.11, wide, 0, d, 0x9a9488, 21, 0.6)
        if (mode < 6) {
          apron(f, x, lo, hi, d, wide, seed >>> 3, own)
          glazing(f, x, hi, y + step - 0.11, d, wide, seed)
          if (mode === 1) cooler(f, c.add, x + wide * 0.28, y + 0.6, d)
          continue
        }
        f.panel(x, lo - 0.1, y + step - 0.11, 0.04, wide, homePaint(seed), 36, 0.62)
        const side = seed & 32 ? 1 : -1
        glass(f, x - side * wide * 0.24, y + 0.9, y + 2.35, 1.5, seed >>> 3, 0.06)
        glass(f, x + side * wide * 0.24, y + 0.1, y + 2.35, 1.5, seed >>> 3, 0.06)
        if (mode < 13) rail(f, x, lo, hi, d, wide, [0x55554f, 0x6d5a48, 0xd6d2c6, 0x4f6a5c][(seed >>> 9) & 3])
        else apron(f, x, lo, hi, d, wide, seed >>> 3, own)
        if (mode === 7 || mode === 8 || mode === 14 || mode === 15) laundry(f, x, hi + 0.42, d - 0.12, Math.min(3.4, wide), seed)
        else if (mode === 9) dish(f, x + side * wide * 0.4, hi + 0.35, d, 0.52)
        else if (mode === 16) cooler(f, c.add, x, y + 1.6, 0.04)
        else if (mode === 17) deckShade(c, x, wide, y + step - 0.2, d, seed)
      }
    }
    for (const { x, b, i, s } of list) if (!s && i % 2 === 1) downpipe(f, x + b / 2, c.grade(x + b / 2), top, first > c.ground + 1 ? 0.1 : 0.05)
    if (!plan.pitched) {
      deck(f, 0, top - 0.04, c.w, 0, d + 0.12, 0x9a9488, 21, 0.6)
      f.panel(0, top - 0.05, top + 0.14, d + 0.12, c.w, 0x8f897d, 21)
      deck(f, 0, top + 0.14, c.w, 0, d + 0.12, 0x85827b)
    }
  },
  // Every floor is one long balcony, nearly all of it closed in, each flat in
  // its own way (after Agatangeghos 12).
  bands(c) {
    const { f, floors, step, top, plan, w } = c
    const list = row(c, { m: 4.4, stair: 3.1, per: 3 })
    const d = 0.95
    const own = { colour: [0x8f9791, 0xb39488, 0xb1ada2][plan.own % 3], kind: [42, 32, 35.1][plan.own % 3] }
    const shops = shopsAt(c) || (c.primary && plan.own % 5 < 3)
    for (const cell of list) {
      if (cell.s) stairway(c, cell, true)
      else below(c, cell, cell.i, shops)
    }
    // Runs of flats between the stairs share one slab a floor.
    const runs = []
    for (const cell of list) {
      if (cell.s || cell.blank) continue
      const last = runs[runs.length - 1]
      if (last && Math.abs(last.r - (cell.x - cell.b / 2)) < 0.01) {
        last.r = cell.x + cell.b / 2
        last.cells.push(cell)
      } else runs.push({ l: cell.x - cell.b / 2, r: cell.x + cell.b / 2, cells: [cell] })
    }
    for (const { l, r, cells } of runs) {
      const mid = (l + r) / 2,
        wide = r - l,
        start = firstOut(c, mid, wide, 0.2, d + 0.05)
      for (let j = 1; j < floors; j++) {
        const y = c.floor(j)
        if (j >= start) {
          f.panel(mid, y - 0.2, y + 0.04, d + 0.03, wide, concrete, 37)
          deck(f, mid, y - 0.2, wide, 0, d + 0.03, 0x99938a, 21, 0.6)
        }
        let open = true
        for (const [n, { x, b, i }] of cells.entries()) {
          const seed = c.home(i, j),
            closed = seed % 10 < 7
          // The walls between flats stand in one line, some a little aside.
          const shift = (e) => (e === 0 || e === cells.length ? 0 : ((hash(plan.own + (cells[0].i + e) * 53) % 5) - 2) * 0.22)
          const a = x - b / 2 + shift(n),
            z = x + b / 2 + shift(n + 1),
            u = (a + z) / 2,
            g = z - a,
            hi = y + 1.02,
            up = y + step - 0.2
          if (j < start) {
            flat(c, u, Math.min(2.2, g - 1), j, seed >>> 3)
            continue
          }
          apron(f, u, y + 0.04, hi, d, g, seed >>> 3, own)
          if (closed) glazing(f, u, hi, up, d, g, seed)
          else {
            f.panel(u, y + 0.04, up, 0.035, g, homePaint(seed), 36, 0.55)
            glass(f, u, y + 0.5, y + 2.4, Math.min(2.2, g - 1), seed >>> 3, 0.065)
            const kind = seed % 10
            if (kind === 7) laundry(f, u, hi + 0.45, d - 0.1, Math.min(3, g), seed)
            else if (kind === 8 && seed & 64) dish(f, u + g * 0.3, hi + 0.3, d, 0.45)
          }
          if (closed && seed % 13 === 2) cooler(f, c.add, u + g * 0.2, y + 0.55, d)
          if (n && closed === open) cheek(f, a, 0, d, y, up, 0xa8a094, 36, 0.85)
          open = !closed
        }
      }
      // Blind wall above the last windows, in the yellow stone of the ends.
      const cap = top - 0.2
      f.panel(mid, cap, top + 0.62, d + 0.05, wide, 0xb8a382, 34)
      deck(f, mid, cap, wide, 0, d + 0.05, 0x99938a, 21, 0.6)
      deck(f, mid, top + 0.62, wide, -0.2, d + 0.05, 0x85827b)
      // One wall closes each end of the run. Cut into floors it let the sun
      // through at every slab.
      for (const e of [l, r]) cheek(f, e, 0, d + 0.05, c.floor(start) - 0.2, top + 0.62, plan.wall, 37)
    }
  },
  // Concrete panels with stacks of loggias in frames, lattice at the stairs.
  columns(c) {
    const { f, floors, step, top, plan } = c
    const per = 4 + (plan.own % 2)
    const list = columnRow(c)
    const d = 0.92
    const own = { colour: plan.accent, kind: plan.own & 8 ? 42 : 36 }
    const inner = 1 + ((plan.own >>> 5) & 1)
    const shops = shopsAt(c)
    for (const cell of list) {
      const { x, b, i, s, q } = cell
      if (s) {
        stairway(c, cell, true, plan.accent)
        continue
      }
      if (cell.blank) continue
      below(c, cell, i, shops)
      if (q !== inner && !(per === 5 && q === 3)) {
        windows(c, x, b, i, { edge: 0x9f998e })
        continue
      }
      const wide = b - 0.16,
        start = firstOut(c, x, wide + 0.2, 0.2, d),
        first = c.floor(start) - 0.2
      for (const e of [-wide / 2, wide / 2]) {
        cheek(f, x + e, 0, d, first, top + 0.1, 0xaea89c, 37)
        f.panel(x + e, first, top + 0.1, d + 0.01, 0.2, 0xaea89c, 21, 0.95)
      }
      for (let j = 1; j < floors; j++) {
        const y = c.floor(j),
          seed = c.home(i, j),
          mode = seed % 16,
          hi = y + 1.02,
          up = y + step - 0.12
        if (j < start) {
          flat(c, x, 1.6, j, seed >>> 3)
          continue
        }
        f.panel(x, y - 0.12, y + 0.04, d - 0.02, wide, concrete, 21)
        deck(f, x, y - 0.12, wide, 0, d - 0.02, 0x99938a, 21, 0.6)
        apron(f, x, y + 0.04, hi, d - 0.03, wide, (seed >>> 3) - ((seed >>> 3) % 20) + (mode < 9 ? 0 : (seed >>> 3) % 20), own)
        if (mode < 9) {
          glazing(f, x, hi, up, d - 0.03, wide, seed)
          if (mode === 2) cooler(f, c.add, x + 0.6, y + 0.55, d - 0.02)
          continue
        }
        f.panel(x, y + 0.04, up, 0.035, wide, homePaint(seed), 36, 0.5)
        glass(f, x, y + 0.2, y + 2.4, 1.6, seed >>> 3, 0.06)
        if (mode === 9 || mode === 10) laundry(f, x, hi + 0.42, d - 0.14, wide * 0.9, seed)
        else if (mode === 11) dish(f, x - wide * 0.3, hi + 0.3, d, 0.42)
        else if (mode === 12) deckShade(c, x, wide, up, d, seed)
      }
      deck(f, x, top + 0.1, wide + 0.2, 0, d, 0x85827b)
      f.panel(x, top - 0.12, top + 0.1, d - 0.02, wide, concrete, 21)
      deck(f, x, top - 0.12, wide, 0, d - 0.02, 0x99938a, 21, 0.6)
    }
    if (c.primary && plan.own % 4 < 2) gasLine(c, list)
  },
  // Stone tower of one stair with string courses and a deep slot of balconies.
  point(c) {
    const { f, add, floors, step, top, plan, w } = c
    const slot = c.stairs || plan.own % 3 === 0
    const list = slot && w > 9 ? bays(w, { m: 3.3, stair: 3, per: 9, at: c.door ? c.door.x : 0 }) : bays(w, { m: 3.3, stairs: false })
    const own = { colour: 0xb5aa9a, kind: 36 }
    const shops = shopsAt(c)
    for (let j = 1; j < floors; j++) f.panel(0, c.floor(j) - 0.11, c.floor(j) + 0.09, 0.03, w, 0xbfb6a6, 21, 0.92)
    for (const cell of list) {
      const { x, b, i, s, q } = cell
      if (cell.blank) continue
      if (!s) {
        below(c, cell, i, shops)
        if (!slot && i === 1 && list.length > 3) {
          for (let j = 1; j < floors; j++) {
            const seed = c.home(i, j),
              y = c.floor(j)
            if (!clear(c, x, 2.7, y - 0.1, 1)) {
              flat(c, x, 1.5, j, seed)
              continue
            }
            glass(f, x, y + 0.12, y + 2.38, 1.5, seed)
            balcony(f, add, x, y, Math.min(2.7, b - 0.3), 1, y + step - 0.45, seed >>> 2, own)
          }
        } else windows(c, x, b, i, { w: i % 3 === 1 ? 1.1 : 1.5, edge: 0xcbc2b1 })
        continue
      }
      const wide = Math.min(2.7, b - 0.2),
        lo = c.floor(1) - 0.1
      f.panel(x, lo, top - 0.3, 0.05, wide, 0x5d5249, 21, 0.85)
      for (const e of [-1, 1]) f.panel(x + e * (wide / 2 + 0.09), lo, top - 0.3, 0.075, 0.18, 0xc4bbab, 21)
      for (let j = 1; j < floors; j++) {
        const y = c.floor(j),
          seed = c.home(i, j)
        if (!clear(c, x, wide, y - 0.12, 0.55)) {
          flat(c, x, 1.5, j, seed, 0.075)
          continue
        }
        f.panel(x, y - 0.12, y + 0.06, 0.55, wide, 0xaaa396, 21)
        deck(f, x, y - 0.12, wide, 0.05, 0.55, 0x8d877c, 21, 0.6)
        apron(f, x, y + 0.06, y + 1, 0.54, wide, seed >>> 3, own)
        for (const e of [-1, 1]) cheek(f, x + (e * wide) / 2, 0, 0.55, y - 0.12, y + 1, 0x9c9588)
        if (seed % 3 === 0) glazing(f, x, y + 1, y + step - 0.12, 0.54, wide, seed)
        else glass(f, x, y + 0.3, y + 2.4, 1.5, seed, 0.075)
      }
      if (!c.door && c.stairs && !c.reserved(x, 1)) portal(f, add, x, c.grade(x), plan.door, plan.own)
      else if (!c.stairs) below(c, cell, i, false)
    }
    f.panel(0, top - 0.42, top - 0.22, 0.1, w, 0xbfb6a6, 21)
    if (c.primary && plan.own % 4 < 2) gasLine(c, list)
  },
  // Tower with a balcony round every floor, open at the recess of the lift.
  rings(c) {
    const { f, floors, step, top, plan, w } = c
    const d = 1.05,
      a = -w / 2 - (c.left ? d : 0),
      z = w / 2 + (c.right ? d : 0)
    const open = w > 12 ? 2.6 : 0,
      at = c.door ? Math.max(-w / 4, Math.min(w / 4, c.door.x)) : ((plan.own >>> 3) % 3) * w * 0.12 - w * 0.12
    const list = bays(w, { m: 3.3, stairs: false })
    const parts = open ? [[a, at - open / 2], [at + open / 2, z]] : [[a, z]]
    const own = { colour: 0xb2aa9b, kind: 35.1 }
    for (const cell of list) below(c, cell, cell.i, false)
    if (open) {
      f.panel(at, c.floor(1), top, 0.05, open, 0x6a625a, 21, 0.8)
      f.panel(at, c.floor(1) + 0.2, top - 0.3, 0.075, open * 0.55, 0xa9a398, 46)
    }
    for (let j = 1; j < floors; j++) {
      const y = c.floor(j),
        hi = y + 1.08
      for (const [l, r] of parts) {
        const x = (l + r) / 2,
          wide = r - l
        if (!clear(c, x, wide, y - 0.18, d)) continue
        f.panel(x, y - 0.13, y + 0.03, d - 0.03, wide - 0.06, 0x979186, 21)
        deck(f, x, y - 0.13, wide, 0, d, 0x9a9488, 21, 0.55)
        const n = Math.max(1, Math.round(wide / 5.2)),
          g = wide / n
        for (let i = 0; i < n; i++) {
          const u = l + (i + 0.5) * g,
            seed = c.home(i + (l > at ? 40 : 0), j)
          if (seed % 9 === 0) f.panel(u, y + 0.03, hi, d, g, sheetPaint(seed), 42, 0.96)
          else f.panel(u, y + 0.03, hi, d, g - 0.06, own.colour, own.kind, 0.96)
          if (seed % 10 < 3) {
            glazing(f, u, hi, y + step - 0.18, d - 0.02, g, seed)
            for (const e of [-g / 2, g / 2]) cheek(f, u + e, 0, d - 0.02, y, y + step - 0.18, 0xa8a094, 36, 0.85)
          } else if (seed % 10 === 4) laundry(f, u, hi + 0.42, d - 0.1, Math.min(3.2, g), seed)
          else if (seed % 10 === 5) dish(f, u + g * 0.3, hi + 0.35, d, 0.5)
        }
        for (const e of [l, r]) if (e !== a || !c.left) if (e !== z || !c.right) cheek(f, e, 0, d, y - 0.18, hi, 0xaba598)
      }
      for (const { x, b, i } of list) {
        if (open && Math.abs(x - at) < open / 2 + Math.min(2.1, b - 0.8) / 2 + 0.05) continue
        glass(f, x, y + 0.35, y + 2.42, Math.min(2.1, b - 0.8), c.home(i, j) >>> 3)
      }
    }
    // Roof plate over the last balcony with a railing of steel.
    deck(f, (a + z) / 2, top - 0.1, z - a, 0, d + 0.05, 0x99938a, 21, 0.55)
    f.panel((a + z) / 2, top - 0.1, top + 0.24, d + 0.05, z - a, concrete, 37)
    deck(f, (a + z) / 2, top + 0.24, z - a, -0.2, d + 0.05, 0x85827b)
    rail(f, (a + z) / 2, top + 0.24, top + 1.2, d - 0.1, z - a, 0x5d5b56)
  },
  // Institutes, clinics and offices: window bands between bands of stone.
  ribbon(c) {
    const { f, floors, step, plan } = c
    const list = bays(c.w, { m: 3.4, stairs: false })
    const mullion = plan.own & 2 ? 0xcfc7b8 : 0x9b9184
    for (const { x, b, i } of list) {
      for (let j = -under(c, x); j < floors; j++) {
        const y = c.floor(j) + 0.85
        if (j < 1 && c.busy(x, b / 2 - 0.2)) continue
        f.panel(x, y, y + Math.min(1.85, step - 1.3), 0.055, b - 0.36, (c.home(i, j) & 7) < 6 ? 0xe9e7e0 : 0x7d6a55, 48)
        if (c.home(i, j) % 17 === 2) cooler(f, c.add, x + b * 0.2, y - 0.38, 0.04)
      }
      f.panel(x - b / 2, c.busy(x - b / 2, 0.3) ? c.floor(1) + 0.2 : c.ground + 0.6, c.top - 0.5, 0.09, 0.24, mullion, 21, 0.94)
    }
    for (let j = 1; j < floors; j++) f.panel(0, c.floor(j) + 0.73, c.floor(j) + 0.85, 0.11, c.w, 0xc9c0b0, 21)
    // At the ground floor the string course stops at the way in.
    let l = -c.w / 2
    const line = (r) => r - l > 0.3 && f.panel((l + r) / 2, c.ground + 0.73, c.ground + 0.85, 0.11, r - l, 0xc9c0b0, 21)
    if (c.door) {
      line(c.door.x - 1)
      l = c.door.x + 1
    }
    line(c.w / 2)
  },
}

function deckShade(c, x, wide, y, d, seed) {
  const colour = sheetPaint(seed >>> 7)
  c.f.quad([[x - wide / 2, y - 0.9, d + 0.02], [x + wide / 2, y - 0.9, d + 0.02], [x + wide / 2, y, d - 0.02], [x - wide / 2, y, d - 0.02]], 21, colour, null, 0.9)
}
function gasLine(c, list) {
  const colour = c.plan.own & 16 ? 0xc79a3a : 0x9b9d98
  const rises = list.filter((q) => !q.s && !q.blank && q.q === 1).map((q) => q.x - q.b / 2 + 0.25)
  const y = c.floor(1) - 0.05,
    side = c.plan.own & 32 ? 1 : -1,
    x = side * (c.w / 2 - 0.45)
  gas(c.f, -c.w / 2 + 0.2, c.w / 2 - 0.2, y, c.top - c.step * 0.8, rises, colour)
  // It comes out of the ground at one corner, through a tin box with the tap.
  if (c.busy(x, 0.5) || c.home(0, 0) % 9 === 4) return
  const lo = c.grade(x)
  c.f.panel(x, lo, y, 0.16, 0.055, colour, 21)
  c.add(x, lo + 1.15, 0.17, 0.46, 0.62, 0.3, colour === 0x9b9d98 ? 0xa9aba6 : 0xb98f3c)
}

// End walls are closed, with one column of windows or none.
function end(c) {
  const { f, plan, w, floors, ground } = c
  // One house in five has a blank gable, but not where the street sees it. A wide
  // one lights the corner rooms: bare, it would stand as an empty box in the view.
  const n = plan.own % 5
  const shown = n || c.side || roadAhead(f.X, f.Z, f.sin, f.cos)
  const list = !shown ? (w < 12.5 ? [] : [w * 0.2]) : n === 0 && w > 12 ? [-w * 0.24, w * 0.2] : n < 4 || w < 10 ? [plan.own & 64 ? w * 0.22 : 0] : [-w * 0.26, w * 0.26]
  for (const [i, at] of list.entries()) {
    const x = plan.kind ? at : snap(w, at)
    windows(c, x, 3, i, { w: plan.name === 'gallery' ? 1.1 : 1.35 })
    if (!c.busy(x, 0.8)) below(c, { x, b: 3 }, i, false)
  }
  if (plan.name === 'ribbon' || plan.name === 'bands' || plan.name === 'columns') return
  if (floors > 3 && plan.own % 4 === 1) f.panel(0, ground + c.step - 0.1, ground + c.step + 0.08, 0.07, w, 0xc9bfae, 21)
}
function narrow(c) {
  const { w, plan } = c
  if (w < 3.4 || (w < 4.4 && plan.own % 3 === 0)) return
  const at = w > 7.5 ? [-w / 4, w / 4] : [0]
  for (const [i, x] of at.entries()) windows(c, plan.kind ? x : snap(w, x), 2.4, i, { w: 1.05, from: 1 })
}

// What stands on the roof. Only the street wall of a house puts it there.
function roofLife(c) {
  const { f, add, building, top, plan, floors, w } = c
  const inside = (x, z, r) =>
    [[-r, -r], [r, -r], [r, r], [-r, r]].every(([u, v]) => insidePolygon(building.pts, ...f.point(x + u, z + v)))
  const count = Math.min(9, 2 + Math.round(plan.long / 11))
  const base = plan.pitched ? top + 0.1 : top
  for (let i = 0; i < count; i++) {
    const s = hash(plan.own + i * 211)
    const x = w * ((i + 0.2 + ((s >>> 4) % 7) / 10) / count - 0.5),
      z = -0.8 - (s % 5) * 0.7
    if (!inside(x, z, 0.2)) continue
    if (s % 4 === 3) dish(f, x, base + 0.75, z, 0.55)
    else aerial(f, x, base, z, s >>> 7)
  }
  if (plan.pitched || plan.roofed) return
  const deep = Math.min(6.5, 3.4 + (plan.own % 4))
  if (floors > 8) {
    // Lift houses, one to a stair, with a water tank beside some.
    const n = Math.max(1, Math.round(w / 26))
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      if (!inside(x, -deep, 2.1)) continue
      add(x, top + 1.45, -deep, 4.2, 2.9, 3.6, plan.name === 'point' ? plan.wall : 0xaaa396)
      add(x, top + 2.98, -deep, 4.7, 0.2, 4.1, 0x77736c)
      if (hash(plan.own + i) % 3 === 0 && inside(x + 4.6, -deep, 1.4)) tank(add, x + 4, top, -deep, plan.own >>> 3)
    }
  } else if (floors > 3 && plan.own % 4 === 0 && inside(w * 0.24 + 0.6, -deep, 1.5)) tank(add, w * 0.24, top, -deep, plan.own >>> 3)
}
