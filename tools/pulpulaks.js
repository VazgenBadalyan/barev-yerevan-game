// Which kind of stone stands at which drinking fountain, and which way it looks. The
// answer lies in pulpulakPlan.json, the game only reads that. After a change here:
//   node tools/pulpulaks.js
// What the map says about a fountain comes first (OpenStreetMap, 27 December 2026). For
// the others the shares below are a guess from some 25 photographs.
import { insidePolygon } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { avenueAngle } from '../src/northPlan.js'
import { angle } from '../src/republicPlan.js'

const { hypot, sin, cos, atan2, PI, round } = Math
// The ones people know. A number is the way they look, in degrees.
export const known = {
  663429310: ['seven', (-angle * 180) / PI],
  10916150756: ['north', (-avenueAngle * 180) / PI],
  9086514436: ['table'],
  614334755: ['flower'],
  703779271: ['pillar'],
  11140814605: ['sarkis'],
  12438844663: ['kond'],
  4250488801: ['trays'],
  // The stepped stone of Tsitsernakaberd is known from a photograph only, the map has no
  // point for it. It stands at the next fountain of that park.
  10308320819: ['stepped'],
  6766666587: ['caring'],
}
// stele=khachkar
const khachkars = new Set([4313643389, 4336112701, 4508460096, 4568494313, 4942830223, 10690709105, 11140814505, 11883007038, 14186990299])
// More than one mouth to drink from.
const pairs = new Set([10995386575, 11141809207])
// memorial=pulpulak, put up in memory of somebody.
const memorials = new Set([
  631461902, 631461903, 1400877529, 1957100018, 3370901675, 3587869953, 3613316433, 3839031482, 4110399045, 4110482199, 4141872210,
  4292592486, 4313712798, 4317602389, 4346516501, 4368819290, 4372035899, 4372110193, 4372111290, 4462603158, 4673069109, 4791821123,
  4942817722, 5013377622, 5624328321, 5627093921, 5854205186, 5898691985, 6467425585, 6618511486, 6771116685, 9671930766, 9776643869,
  9787598581, 9811337075, 9946807462, 10075025030, 10096261520, 10139495675, 10286257087, 10542612451, 10542612453, 10951676534,
  10951676536, 11035348010, 11035348011, 11040330582, 11483779697, 11843245773, 11916196070, 11966747471, 11982827569, 11983101369,
  12043387568, 12164554495, 12167186851, 12167186889, 12300313693, 12323984517, 12323984538, 12339316715, 12372904748, 12372904776,
  12382736733, 12438568789, 12452279760, 12513357086, 12532926149, 12535175554, 12648595351, 12648595352, 12648595381, 12648595406,
  12648595408, 12773367243, 12790567758, 12797147153, 12802042599, 12811102477, 12833586345, 12899300090, 12988464442, 12996499143,
  13064384758, 13064416967, 13064416993, 13097270884, 13131802074, 13141908441, 13141908452, 13141908459, 13146923601, 13151383764,
  13276802784, 13485249270, 13485269914, 13816293362, 13875945714, 13972319308, 13972319309, 13993769761, 13993770678, 14112089155,
  14127260930, 14186873453, 14321866406,
])
// fountain=stone_block
const blocks = new Set([12769269590])

const shares = {
  centre: { pillar: 0.32, slab: 0.14, bowl: 0.23, column: 0.12, vase: 0.09, table: 0.08, pair: 0.02 },
  park: { pillar: 0.24, slab: 0.12, bowl: 0.22, column: 0.12, vase: 0.18, table: 0.02, pair: 0.08, wall: 0.02 },
  yard: { pillar: 0.4, slab: 0.32, bowl: 0.06, column: 0.11, vase: 0.05, pair: 0.03, wall: 0.03 },
  street: { pillar: 0.42, slab: 0.22, bowl: 0.11, column: 0.12, vase: 0.07, table: 0.02, pair: 0.02, wall: 0.02 },
}
// Two of these do not stand side by side.
const rare = new Set(['bowl', 'column', 'vase', 'table', 'pair', 'wall'])
const forms = {
  pillar: ['pillar', 'pillar', 'pillar', 'pillar on a step'],
  slab: ['slab eternity', 'slab cross', 'slab plain'],
  vase: ['vase', 'vase facets'],
}

const number = (id) => (typeof id === 'number' ? id : [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 1e9, 7))
const share = (id, k = 7919) => ((number(id) * k) % 1000) / 1000

function place(q, net, parks) {
  if (parks.some((p) => insidePolygon(p, q.x, q.z))) return 'park'
  const r = net.nearest(q.x, q.z)
  if (!q.street || !r || r.d - r.edge.street.w / 2 > 12) return 'yard'
  return q.x > -7100 && q.x < -5000 && q.z > 2100 && q.z < 4400 ? 'centre' : 'street'
}
const level = (q) => {
  const y = ground(q.x, q.z)
  for (let k = 0; k < 8; k++) if (Math.abs(ground(q.x + sin((k * PI) / 4) * 0.55, q.z + cos((k * PI) / 4) * 0.55) - y) > 0.05) return false
  return true
}
function pick(mix, luck, without) {
  const list = Object.entries(mix).filter(([kind]) => !without.has(kind))
  let left = luck * list.reduce((n, [, k]) => n + k, 0)
  for (const [kind, k] of list) if ((left -= k) < 0) return kind
  return 'pillar'
}
// Along the street, with the good side to the most open place.
function facing(q, net) {
  const r = net.nearest(q.x, q.z),
    y = ground(q.x, q.z)
  const along = r ? atan2(r.edge.dx, r.edge.dz) : 0,
    road = r ? atan2(r.x - q.x, r.z - q.z) : 0
  let best = 0,
    most = -1
  for (let k = 0; k < 4; k++) {
    const a = along + (k * PI) / 2
    let free = 0
    for (; free < 9; free += 0.5) {
      const x = q.x + sin(a) * (free + 0.5),
        z = q.z + cos(a) * (free + 0.5)
      if (net.solid(x, z, y) || net.contact(x, z, 0.4, y)) break
    }
    const score = free + cos(a - road) * 0.7
    if (score > most) {
      most = score
      best = a
    }
  }
  return (best * 180) / PI
}
// taps: the list of invitations.js, net: the streets, parks: their outlines.
export function choose(taps, net, parks) {
  const plan = {},
    taken = []
  const drawn = taps.filter((q) => !q.existing || q.seven).sort((a, b) => number(a.id) - number(b.id))
  for (const q of drawn.filter((q) => known[q.id])) taken.push([q, known[q.id][0]])
  for (const q of drawn) {
    let [kind, turn] = known[q.id] ?? []
    if (!kind) {
      const near = new Set(taken.filter(([p, k]) => rare.has(k) && hypot(p.x - q.x, p.z - q.z) < 60).map(([, k]) => k))
      if (khachkars.has(q.id)) kind = 'wall'
      else if (pairs.has(q.id)) kind = 'pair'
      else if (blocks.has(q.id)) kind = 'pillar'
      else if (memorials.has(q.id)) kind = q.id % 3 ? 'slab' : 'pillar'
      else kind = pick(shares[place(q, net, parks)], share(q.id), near)
      taken.push([q, kind])
      const list = forms[kind]
      if (list) kind = list[Math.floor(share(q.id, 104729) * list.length)]
      // A broad foot does not lie across a kerb.
      if ((kind === 'pillar on a step' || kind === 'column') && !level(q)) kind = 'pillar'
    }
    plan[q.id] = [kind, round(((turn ?? facing(q, net)) % 360) * 10) / 10]
  }
  return plan
}
export async function writePlan() {
  const { readFileSync } = await import('node:fs')
  const { taps } = await import('../src/invitations.js')
  const { makeNetwork } = await import('../src/streets.js')
  const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
  const parks = data.parks
    .filter(([w]) => w !== 2)
    .map(([, line]) => line.reduce((list, n, i) => (i % 2 ? (list.at(-1).z = n / 10 + 3000) : list.push({ x: n / 10 - 6000, z: 0 }), list), []))
  return choose(taps, makeNetwork(data), parks)
}
if (globalThis.process?.argv?.[1]?.endsWith('tools/pulpulaks.js')) {
  const { writeFileSync } = await import('node:fs')
  const plan = await writePlan()
  writeFileSync(new URL('../src/pulpulakPlan.json', import.meta.url), '{\n' + Object.entries(plan).map(([id, q]) => ` "${id}": ${JSON.stringify(q)}`).join(',\n') + '\n}\n')
  const count = {}
  for (const [kind] of Object.values(plan)) count[kind] = (count[kind] ?? 0) + 1
  console.log(Object.keys(plan).length, 'fountains', count)
}
