import { streets } from '../streets.js'
import { baghramyanHouses } from '../baghramyanPlan.js'
import { mashtotsHouses } from '../mashtotsPlan.js'
import { upperHomes } from '../upperPlan.js'
import { aramHomes } from '../aramPlan.js'
import { crossHomes } from '../crossroadsPlan.js'
import { shopsOn, surfaceOf } from '../houseFacts/index.js'
import drawn from './stalinMap.json' with { type: 'json' }

// What one tuff house looks like: its design, its colours and which of its
// walls face a street. One plan per house, so that all fronts agree.

// Tests bring their own map.
let city
export const useCity = (map) => (city = map)
const map = () => city ?? streets

// Drawn after photos of the houses named in the notes. Colours are what one
// sees in the sun. Rough numbers: a wall, its ground floor, the cut trim.
export const designs = {
  // Mashtots 21: blind arches on tall pilasters, pairs of small arches on top.
  arcade: {
    walls: [
      [0xb99a8d, 0x8d7469, 0xcbb0a2],
      [0xcfa28b, 0x7a6860, 0xdfbda8],
      [0xc99b6c, 0x7d6a5e, 0xddb88f],
      [0xd3b18d, 0x8a7563, 0xe4cbae],
    ],
    span: 3.45,
    pane: 1.4,
    cornice: 'heavy',
  },
  // Mashtots, the house with the iron gallery: arches between small pilasters
  // under the roof, a loggia with columns in the middle.
  attic: {
    walls: [
      [0xc2a093, 0xa98a7d, 0xd3b8ab],
      [0xd6ad8a, 0xb18d70, 0xe6c8ac],
      [0xcfa79c, 0x9b8178, 0xe0c3ba],
      [0xc4ab8f, 0xa0886f, 0xd8c5ad],
    ],
    span: 3.35,
    pane: 1.3,
    cornice: 'dentils',
  },
  // Sayat-Nova 25: light plaster between dark red tuff.
  duet: {
    walls: [
      [0xe8d8b6, 0x6d605b, 0xa35c46],
      [0xe6d0bd, 0x665b57, 0x96574a],
      [0xe4cc98, 0x6f6059, 0xa8674a],
      [0xe9e0cf, 0x6b5f5a, 0x9c6554],
    ],
    surface: 36,
    span: 3.3,
    pane: 1.2,
    cornice: 'eaves',
  },
  // Nalbandyan 37, Abovyan 31: black tuff from top to bottom.
  basalt: {
    walls: [
      [0x625955, 0x4f4845, 0x83786f],
      [0x6f645e, 0x544c48, 0x968a80],
      [0x57504e, 0x494341, 0x7a716c],
    ],
    span: 3.1,
    pane: 1.25,
    cornice: 'plain',
  },
  // Mashtots 9: pink above black, a balustrade over the shops.
  terrace: {
    walls: [
      [0xdcaea1, 0x5d5551, 0x8f6c5e],
      [0xe0bfa6, 0x625855, 0x9a7560],
      [0xd9b38f, 0x5f5652, 0x8a6a58],
      [0xdfc3b8, 0x6a5f5b, 0xa07c70],
    ],
    span: 3.3,
    pane: 1.25,
    cornice: 'brackets',
  },
  // The light grey house at the brandy shop: grooved stone, deep eaves.
  grooves: {
    walls: [
      [0xd6cfc2, 0x9a9087, 0xe6e0d3],
      [0xd9ccb4, 0x988a78, 0xe9dfca],
      [0xc9beb2, 0x857a72, 0xdcd3c8],
    ],
    span: 3.4,
    pane: 1.2,
    cornice: 'eaves',
  },
  // Late 1950s: a smooth wall, flat light frames, a thin canopy over the shops.
  late: {
    walls: [
      [0xc99f8d, 0x8c7a70, 0xe6d9c6],
      [0xd6b48f, 0x8f7c69, 0xeadfcb],
      [0xb99c8c, 0x7d6d64, 0xdfd2c0],
      [0xd8ba84, 0x8f7d62, 0xeee2c8],
    ],
    span: 3.2,
    pane: 1.55,
    cornice: 'thin',
  },
  // Ministries, institutes, theatres.
  hall: {
    walls: [
      [0xcfa58a, 0x8b7669, 0xe2c6ae],
      [0xd9bb9b, 0x93806e, 0xead6bd],
      [0xc6a091, 0x80706a, 0xdcc2b6],
      [0xd8c5a4, 0x938470, 0xe9dcc4],
    ],
    span: 3.7,
    pane: 1.6,
    cornice: 'heavy',
  },
  // Schools and hospitals further out.
  school: {
    walls: [
      [0xe6d5b0, 0xa39482, 0xf1e8d3],
      [0xdfbda6, 0x978377, 0xf0dfcf],
      [0xd6ab95, 0x8f7b70, 0xeed8c8],
      [0xe5ddcb, 0x9d958a, 0xf3eee2],
    ],
    surface: 36,
    span: 3.5,
    pane: 1.95,
    cornice: 'thin',
  },
  // Most of the house is drawn elsewhere. Keep its stone, stay calm.
  guest: { walls: [[0, 0x665853, 0xd9bfa6]], span: 3.3, pane: 1.3, cornice: 'thin' },
}

// Shops belong on the ground floor of these streets.
const trade =
  /Mashtots|Abovyan|Tumanyan|Sayat.Nova|Komitas|Baghramyan|Teryan|Saryan|Pushkin|Nalbandyan|Khanjyan|Moskovyan|Isahakyan|Amiryan|Tigran Mets|Khorenatsi|Aram Street|Buzand|Hanrapetutyan|Vardanants|Nersisyan|Kievyan|Koryun/i
const avenue = ['arcade', 'terrace', 'attic', 'duet', 'late', 'grooves']
const lanes = ['basalt', 'terrace', 'duet', 'attic', 'grooves', 'arcade', 'late']
const heights = ['attic', 'late', 'duet', 'arcade', 'grooves', 'terrace']
const learning = new Set(['school', 'kindergarten', 'hospital', 'college', 'clinic'])
const inner = (p) => Math.hypot(p.x + 6000, p.z - 3300) < 1250

// Walls of these houses that other files draw, and houses that could come here
// whole. Counted over the city, see notes/stalin.md. Parts of a building with
// one number are told apart by their corners.
const byName = (list, { id, pts }) => list[id + '/' + pts.length] ?? list[id]
const complete = Object.fromEntries(drawn.whole.map((name) => [name, true]))

// The hand made lists know the kind of front, but draw it flat. For these kinds
// this file has something better, two looks each, so that neighbours differ.
const looks = {
  arcades: ['arcade', 'attic'],
  basalt: ['basalt', 'basalt'],
  corbel: ['terrace', 'arcade'],
  corner: ['duet', 'terrace'],
  koghbatsi: ['attic', 'grooves'],
  loggia: ['attic', 'duet'],
  ochre: ['late', 'attic'],
  offWhite: ['grooves', 'late'],
  parkBay: ['late', 'duet'],
  portico: ['grooves', 'arcade'],
  residential: ['terrace', 'late'],
  rose: ['arcade', 'terrace'],
  rust: ['duet', 'grooves'],
  terraces: ['terrace', 'late'],
  veranda: ['attic', 'late'],
  yard: ['basalt', 'duet'],
}
const tables = [baghramyanHouses, mashtotsHouses, upperHomes, aramHomes, crossHomes]
const parts = [
  'kogh',
  'laneDesign',
  'southern',
  'west',
  'eastern',
  'centralBlock',
  'artsBlock',
  'riverBlock',
  'kocharBlock',
  'inside',
]
function listed(id, style) {
  for (const k of parts) if (style[k]) return style[k].style
  for (const m of tables) if (m.has(id)) return m.get(id).style
}
// Whether all walls of a house may come here. Asked by housefronts.js once the
// avenues are handed over, see notes/stalin.md.
export const takesFront = (building, style, type) =>
  type === 'stalin' && !!byName(complete, building) && !!looks[listed(building.id, style)]

const light = (c) => (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255
function blend(a, b, t) {
  const part = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s
  return part(16) | part(8) | part(0)
}

function chooseDesign({ id, pts, profile: p }, style, whole) {
  if (style.formal) return learning.has(p.use) && !inner(pts[0]) ? 'school' : 'hall'
  if (light(style.tint) < 0.42) return 'basalt'
  // Houses on one side of a street count 2, 4, 6. Half of that goes through the
  // list, so that next door always looks different.
  const street = p.en || '',
    number = parseInt(p.number, 10),
    step = number ? (number >> 1) + (number % 2) * 3 : Math.abs(id)
  const known = whole && looks[listed(id, style)]
  if (known) return known[step % 2]
  const list = /Baghramyan|Proshyan|Kievyan/i.test(street)
    ? heights
    : /Mashtots|Komitas|Sayat|Tigran Mets|Khorenatsi/i.test(street)
      ? avenue
      : lanes
  return list[(step + street.length) % list.length]
}

// The nearest real street this wall looks at, if nothing stands in between.
export function roadAhead(x, z, nx, nz) {
  let found = null,
    best = 31
  // Without a city, as in the tests of a single wall, there is no street either.
  const net = map()
  for (const e of net?.near(x, z) ?? []) {
    const { street } = e
    if (!street.en && street.w < 7) continue
    const t = Math.max(0, Math.min(1, ((x - e.a.x) * e.nx + (z - e.a.z) * e.nz) / e.length))
    const dx = e.a.x + e.dx * t - x,
      dz = e.a.z + e.dz * t - z,
      d = Math.hypot(dx, dz),
      gap = d - street.w / 2
    if (gap >= best || dx * nx + dz * nz < d * 0.55) continue
    let free = true
    for (const q of [1.2, gap * 0.35, gap * 0.7, gap])
      if (q <= gap + 0.01 && q > 0.9 && net.solid(x + (dx / d) * q, z + (dz / d) * q)) free = false
    if (!free) continue
    best = gap
    found = street
  }
  return found
}

const plans = new WeakMap()
function walls({ pts, profile: p }, others) {
  const net = map(),
    edges = []
  for (const [k, a] of pts.entries()) {
    const d = pts[(k + 1) % pts.length],
      w = Math.hypot(d.x - a.x, d.z - a.z)
    if (w < 0.05) {
      edges.push({ w, nx: 0, nz: 0, road: null, small: true, hidden: true, front: false })
      continue
    }
    const nx = (p.sign * (a.z - d.z)) / w,
      nz = (p.sign * (d.x - a.x)) / w,
      x = (a.x + d.x) / 2,
      z = (a.z + d.z) / 2
    const stopped = [0.15, 0.5, 0.85].filter((t) =>
      net.solid(a.x + (d.x - a.x) * t + nx * 0.7, a.z + (d.z - a.z) * t + nz * 0.7),
    ).length
    const hidden = stopped === 3
    const road = hidden ? null : roadAhead(x, z, nx, nz)
    const front = !hidden && (!!road || k === p.front)
    // Free ground as wide as a street.
    const open = !hidden && [3, 6, 9, 12, 15].every((q) => !net.solid(x + nx * q, z + nz * q))
    edges.push({ w, nx, nz, road, front, open, small: w < 1.78, hidden, partly: stopped > 0 && !hidden, other: others.includes(k) })
  }
  return edges
}

export function housePlan(building, style, whole = false) {
  const known = plans.get(building)
  if (known) return known
  const { id, pts, profile: p } = building,
    // What a photo showed, see houseFacts/.
    fact = building.fact?.type === 'stalin' ? building.fact : null
  whole ||= !!fact
  const edges = whole ? walls(building, []) : walls(building, byName(drawn.others, building) ?? [])
  // Next to a larger front by another hand the rest stays calm. Where most of the
  // street side is ours, it gets a full design in the colour of that front.
  let ours = 0,
    theirs = 0
  for (const e of edges) {
    if (e.other) theirs += e.w
    else if (e.front) ours += e.w
  }
  const asked = fact && fact.design !== 'guest' && designs[fact.design] ? fact.design : null
  const name = asked ?? (theirs > ours ? 'guest' : chooseDesign(building, style, whole)),
    design = designs[name],
    seed = Math.abs((id * 7919) % 10007),
    guest = name === 'guest'
  // Public buildings show their good side to every square and car park.
  if (name === 'hall') for (const e of edges) e.front ||= e.open && !e.other
  const [, base, trim] = design.walls[(seed >> 2) % design.walls.length],
    { tint } = style
  const plan = {
    name,
    design,
    seed,
    // The colour of the stone is chosen for the whole city in wallTints.js, near
    // and far agree on it. Foot and trim follow it half way.
    wall: guest ? blend(tint, 0, 0.08) : tint,
    base: fact?.base ?? blend(base, blend(tint, 0, 0.35), 0.35),
    trim: fact?.trim ?? blend(trim, blend(tint, 0xffffff, 0.18), name === 'duet' || name === 'terrace' ? 0.15 : 0.5),
    kind: fact && surfaceOf(fact) ? surfaceOf(fact) : guest ? undefined : (name === 'duet' && light(tint) < 0.7) || (name === 'school' && seed % 2) ? 32 : (design.surface ?? 32),
    homes: !style.formal && !style.shop && !/office|hotel|commercial/.test(p.use),
    edges,
  }
  for (const [k, e] of edges.entries()) {
    e.shops = shopsOn(building, k)
    e.trade = e.shops ? e.shops.length > 0 : !!e.road && trade.test(e.road.en) && !style.formal
    // A wall with shops is a street front, whatever the map says.
    if (e.shops?.length && !e.hidden && !e.other) e.front = true
  }
  // Shops and the house number need a high ground floor. Beside a front by
  // another hand the floors stay level with that one.
  plan.raised = !theirs && edges.some((e, k) => e.front && ((e.trade && e.w > 5) || (k === p.front && p.number)))
  plans.set(building, plan)
  return plan
}
