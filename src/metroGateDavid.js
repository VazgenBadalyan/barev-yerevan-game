import { phone, scene } from './engine.js'
import { Shell } from './metroGateKit.js'
import { Cards, cells, doors, handrail, roundLamp } from './metroGateSouthKit.js'
import { box, east, floor, hall, northStair, parapet, posts, southStair, stone, west, westDoors, westStair } from './metroGateDavidPlan.js'
import { metroSign } from './metroSign.js'

// How the two street entrances of Sasuntsi David are drawn. Sevan street: a plain box of
// grey aluminium panels over the stairs, a black ceiling with rows of small square lights,
// after the photos of 2017. At the railway station there is no photo: two plain stairs of
// grey stone where OpenStreetMap has them, and the doors under the steps of the station.
const { abs, exp, hypot, max, min } = Math
const light = 0x8b8f92, black = 0x26282a, wall = 0x67645e, step = 0x9a958c, riser = 0x6b675f
const clamp = (v) => min(1, max(0, v))
const steps = { tread: { kind: 'paving', colour: step, gloss: 0.2, cut: 1.4 }, riser: { kind: 'plain', colour: riser, cut: 1.6 } }

// ---------------------------------------------------------------- Sevan street
const { x0, x1, z0, z1, ceiling, top, thick } = box, mid = (z0 + z1) / 2, run = westStair.w
const spots = []
for (let x = -0.9; x < 9.6; x += 1.5) for (let i = 0; i < 4; i++) spots.push([x, z0 + 0.8 + i * 1.6])
function westLight([x, y, z], n) {
  const inside = x > x0 - 0.01 && x < x1 && z > z0 - 0.02 && z < z1 + 0.02 && y < ceiling + 0.02
  if (!inside) return [n[1] < -0.5 ? 0.4 : 1, x < x0 && x > x0 - 5 && z > z0 - 1 && z < z1 + 1 ? 0.35 * exp((x - x0) / 2) * (n[1] > 0.5 ? 1 : 0.4) : 0]
  // The daylight comes in at the front and gets weaker down the stairs.
  const deep = hypot(max(0, x - x0), max(0, -y) * 1.4)
  return [max(0.34, 0.95 * exp(-deep / 5.5)) * (n[1] < -0.5 ? 0.6 : 1), n[1] < -0.5 ? 0.12 : 1.05 - 0.2 * clamp(-y / 3) + (x > 8.6 ? 0.35 : 0)]
}
function westBox(o) {
  const s = new Shell({ light: westLight })
  const panel = { kind: 'slabs', colour: light, gloss: 0.42, cut: 2.4, from: [0, 0.2] }, dark = { ...panel, colour: black, gloss: 0.5 }
  // The long sides outside, the front edges as thick as in the photo, the roof.
  s.quad([x1, -0.1, z0 - thick], [x0, -0.1, z0 - thick], [x0, top, z0 - thick], [x1, top, z0 - thick], panel)
  s.quad([x0, -0.1, z1 + thick], [x1, -0.1, z1 + thick], [x1, top, z1 + thick], [x0, top, z1 + thick], dark)
  s.quad([x1 + 0.1, -0.1, z1 + thick], [x1 + 0.1, -0.1, z0 - thick], [x1 + 0.1, top, z0 - thick], [x1 + 0.1, top, z1 + thick], panel)
  s.quad([x0, -0.1, z0 - thick], [x0, -0.1, z0], [x0, top, z0], [x0, top, z0 - thick], panel)
  s.quad([x0, -0.1, z1], [x0, -0.1, z1 + thick], [x0, top, z1 + thick], [x0, top, z1], dark)
  s.quad([x0, ceiling, z0], [x0, ceiling, z1], [x0, top, z1], [x0, top, z0], panel)
  s.quad([x0, top, z1 + thick], [x1 + 0.1, top, z1 + thick], [x1 + 0.1, top, z0 - thick], [x0, top, z0 - thick], { kind: 'plain', colour: 0x5c5f61, cut: 4 })
  // A thin shining edge round the opening.
  for (const [a, b] of [[z0 - 0.03, z0 + 0.03], [z1 - 0.03, z1 + 0.03]]) s.block([x0 - 0.03, 0, a], [x0 + 0.02, ceiling, b], { but: 'x+ y', kind: 'steel', colour: 0xb4b8ba, gloss: 0.6, cut: 9 })
  s.block([x0 - 0.03, ceiling - 0.03, z0], [x0 + 0.02, ceiling + 0.03, z1], { but: 'x+ z', kind: 'steel', colour: 0xb4b8ba, gloss: 0.6, cut: 9 })
  // The white board stands on the front and higher than the roof.
  s.block([x0 - 0.16, ceiling + 0.12, mid - 2.6], [x0 - 0.02, ceiling + 0.92, mid + 2.6], { kind: 'plain', colour: 0xc9ccd0, cut: 3 })
  s.block([x0 - 0.02, top, mid - 2.2], [x0 + 0.02, ceiling + 0.86, mid + 2.2], { but: 'x-', colour: 0x54585b, cut: 5 })
  return s.build('Sasuntsi David metro, box', o)
}
function westInside(o) {
  const s = new Shell({ light: westLight, snow: ([x]) => (x < x0 ? 0.5 : 0.02) }), glass = new Cards(), prints = new Cards()
  const face = { kind: 'slabs', colour: wall, gloss: 0.38, cut: 1.4 }, d = westDoors
  // Side walls go straight down from the ceiling to the steps.
  const low = (x) => (x < 0 ? -0.02 : max(floor, (x / run) * floor - 0.2))
  const xs = [x0, 0, 1.5, 3, 4.5, run, 8, d.x]
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]]
    s.quad([a, low(a), z0], [b, low(b), z0], [b, ceiling, z0], [a, ceiling, z0], face)
    s.quad([b, low(b), z1], [a, low(a), z1], [a, ceiling, z1], [b, ceiling, z1], face)
  }
  // The black ceiling and its lights, set a little deeper into it.
  s.quad([x0, ceiling, z0], [x1, ceiling, z0], [x1, ceiling, z1], [x0, ceiling, z1], { kind: 'slabs', colour: 0x17181a, gloss: 0.62, cut: 2, sky: 0.3 })
  for (const [x, z] of spots) s.quad([x - 0.09, ceiling - 0.012, z - 0.09], [x + 0.09, ceiling - 0.012, z - 0.09], [x + 0.09, ceiling - 0.012, z + 0.09], [x - 0.09, ceiling - 0.012, z + 0.09], { colour: 0xf4f8ff, lamp: 3, sky: 1, cut: 9 })
  s.quad([x0 - 0.3, 0.012, z1], [0, 0.012, z1], [0, 0.012, z0], [x0 - 0.3, 0.012, z0], { kind: 'paving', colour: step, gloss: 0.2 })
  s.stair(westStair, steps)
  s.quad([run - 0.35, floor, z1], [d.x + 5.6, floor, z1], [d.x + 5.6, floor, z0], [run - 0.35, floor, z0], { kind: 'paving', colour: 0x8a857b, gloss: 0.42, cut: 1.6 })
  s.quad([run + 0.1, floor + 0.012, z1], [run + 0.45, floor + 0.012, z1], [run + 0.45, floor + 0.012, z0], [run + 0.1, floor + 0.012, z0], { kind: 'grille', colour: 0x55585a })
  // Two steel channels for prams beside the northern wall, rails on both sides and one between.
  for (const z of [z0 + 0.36, z0 + 0.86]) s.bar([-0.1, 0.03, z], [run - 0.1, floor + 0.05, z], 0.2, 0.035, { kind: 'steel', colour: 0x8b9092, gloss: 0.5, cut: 3 })
  for (const z of [z0 + 1.12, z1 - 0.12]) handrail(s, [[-0.45, 0, z], [0, 0, z], [run, floor, z], [run + 0.5, floor, z]])
  // The wall over the doors with the name of the station, the doors, and what lies behind.
  s.quad([d.x, d.top, z0], [d.x, d.top, z1], [d.x, ceiling, z1], [d.x, ceiling, z0], { kind: 'concrete', colour: 0xb9b4a8, cut: 1.6 })
  for (const [a, b] of [[z0, mid - d.half], [mid + d.half, z1]]) s.quad([d.x, floor, a], [d.x, floor, b], [d.x, d.top, b], [d.x, d.top, a], { kind: 'slabs', colour: wall, gloss: 0.38 })
  doors(s, glass, prints, { x: d.x, z0: mid - d.half, z1: mid + d.half, y: floor, top: d.top, n: 5, to: -1 })
  s.quad([d.x, d.top, mid - d.half], [d.x + 5.6, d.top, mid - d.half], [d.x + 5.6, d.top, mid + d.half], [d.x, d.top, mid + d.half], { kind: 'plain', colour: 0xd9d2ba, lamp: 0.5, sky: 0.3 })
  for (const x of [1.3, 3.6]) roundLamp(s, d.x + x, d.top - 0.02, mid, 0.3)
  prints.quad([d.x + 0.06, floor, mid - d.half], [d.x + 5.6, floor, mid - d.half], [d.x + 5.6, d.top, mid - d.half], [d.x + 0.06, d.top, mid - d.half], cells.shop, [0.5, 0])
  prints.quad([d.x + 5.6, floor, mid + d.half], [d.x + 0.06, floor, mid + d.half], [d.x + 0.06, d.top, mid + d.half], [d.x + 5.6, d.top, mid + d.half], cells.caps, [0.5, 0])
  prints.board([d.x + 5.6, (floor + d.top) / 2, mid], d.half * 2, d.top - floor, 'x-', cells.hall, [0.42, 0])
  prints.board([x0 - 0.175, ceiling + 0.52, mid], 5.12, 0.72, 'x-', cells.white, [0.42, 0.25])
  s.block([d.x - 0.12, 0.62, mid - 1.36], [d.x, 1.74, mid + 1.36], { but: 'x+', colour: 0xc9ccd0 })
  prints.board([d.x - 0.135, 1.18, mid], 2.64, 1.04, 'x-', cells.david, [0.5, 0.3])
  // Striped posts in front keep the cars away.
  for (const q of posts) for (let i = 0; i < 4; i++) s.post(q.x, q.z, i * 0.24, (i + 1) * 0.24, 0.055, { n: 8, colour: i % 2 ? 0xe4e3de : 0x1d1e20, cap: i === 3 })
  metroSign(-44.2, -1.9, Math.PI / 2)
  return [s.build('Sasuntsi David metro, stairs', o, { shadow: false }), prints.pictures('Sasuntsi David metro, boards', o), glass.panes('Sasuntsi David metro, glass', o)]
}

// ---------------------------------------------------------------- railway station
const h = hall, under = h.ceiling, lamps = [-8.4, -5.2, -2, 2, 5.2, 8.4]
function eastLight([x, y, z], n) {
  if (y > -0.06) return [n[1] < -0.5 ? 0.4 : 1, 0]
  const covered = abs(z) < h.cover + 0.02
  if (covered) {
    const way = (h.cover - abs(z)) * 0.9 + (x < -h.half - 0.02 ? 1 : 0), near = min(...lamps.map((q) => abs(q - z)))
    return [max(0.32, 0.66 * exp(-way / 3)) * (n[1] < -0.5 ? 0.8 : 1), 0.8 + 0.4 * exp(-near) + (x < -h.half ? 0.25 : 0)]
  }
  const end = min(abs(abs(z) - h.cover) / 2, 1)
  return [(1 - 0.5 * clamp(-y / 3)) * (n[1] < -0.5 ? 0.6 : 1), 0.4 * exp(-(abs(z) - h.cover) / 2) * (y < -1 ? 1 : 0.3) * (0.6 + 0.4 * end)]
}
const eastSnow = ([x, y, z]) => {
  if (y > 0.5) return 1
  if (abs(z) < h.cover) return 0
  return 0.16 + 0.6 * clamp((abs(x) - 0.75) / 0.6) * clamp((y + 3.2) / 2)
}
function eastStairs(o) {
  const s = new Shell({ light: eastLight, snow: eastSnow }), glass = new Cards(), prints = new Cards()
  const face = { kind: 'slabs', colour: 0x9b9184, gloss: 0.2, cut: 1.3 }, cap = { kind: 'plain', colour: 0x7d7973, gloss: 0.12, cut: 2.4 }, inner = { kind: 'slabs', colour: 0xa39c90, gloss: 0.42, cut: 1.5 }
  const w = h.half, length = northStair.d, t = stone
  for (const [q, k] of [[northStair, -1], [southStair, 1]]) {
    s.stair(q, steps)
    const foot = k < 0 ? h.z0 : h.z1, head = foot + k * length, gate = k * h.cover
    s.quad(...((a, b) => [[-w, floor, b], [w, floor, b], [w, floor, a], [-w, floor, a]])(min(foot, gate), max(foot, gate)), { kind: 'paving', colour: 0x8a857b, gloss: 0.36, cut: 1.4 })
    s.quad(...((a, b) => [[-w, floor + 0.012, b], [w, floor + 0.012, b], [w, floor + 0.012, a], [-w, floor + 0.012, a]])(min(foot - k * 0.1, foot - k * 0.45), max(foot - k * 0.1, foot - k * 0.45)), { kind: 'grille', colour: 0x55585a })
    // Walls beside the stairs, with a low wall of the same stone above the street.
    const cuts = [gate, foot, foot + (k * length) / 3, foot + (k * length * 2) / 3, head]
    const low = (z) => max(floor, abs(z) > abs(foot) ? floor + ((abs(z) - abs(foot)) / length) * -floor - 0.2 : floor)
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = k > 0 ? [cuts[i - 1], cuts[i]] : [cuts[i], cuts[i - 1]]
      s.quad([-w, low(b), b], [-w, low(a), a], [-w, parapet, a], [-w, parapet, b], face)
      s.quad([w, low(a), a], [w, low(b), b], [w, parapet, b], [w, parapet, a], face)
      s.quad([-w - t, -0.1, a], [-w - t, -0.1, b], [-w - t, parapet, b], [-w - t, parapet, a], face)
      s.quad([w + t, -0.1, b], [w + t, -0.1, a], [w + t, parapet, a], [w + t, parapet, b], face)
      for (const x of [-1, 1]) s.block([x * (w + t / 2) - t / 2 - 0.05, parapet, a], [x * (w + t / 2) + t / 2 + 0.05, parapet + 0.08, b], { but: 'z', ...cap })
    }
    for (const x of [-1, 1]) {
      const a = x * (w + t / 2)
      s.block([a - t / 2 - 0.05, -0.1, min(head, head + k * 0.22)], [a + t / 2 + 0.05, parapet + 0.14, max(head, head + k * 0.22)], { but: 'y-', ...cap, kind: 'slabs' })
      handrail(s, [[x * (w - 0.1), 0, head], [x * (w - 0.1), floor, foot], [x * (w - 0.1), floor, foot - k * 0.5]])
    }
    // Over the way in: a low wall across and the board.
    const back = gate - k * t
    s.block([-w - t - 0.05, parapet, min(gate, back) - 0.05], [w + t + 0.05, parapet + 0.08, max(gate, back) + 0.05], cap)
    s.block([-w, under, min(gate, back)], [w, parapet, max(gate, back)], { but: 'x y+', ...face })
    prints.board([0, 0.2, gate + k * 0.02], 2.66, 0.4, k > 0 ? 'z+' : 'z-', cells.white, [0.45, 0.3])
    // The board with the name hangs from the ceiling before the doors.
    s.block([-0.62, -1.02, k * 3.6 - 0.05], [0.62, under, k * 3.6 + 0.05], { but: 'y+', colour: 0xb9bcc0 })
    prints.board([0, -0.77, k * 3.665], 1.22, 0.48, k > 0 ? 'z+' : 'z-', cells.david, [0.55, 0.3])
    metroSign(k > 0 ? w + 0.95 : w + 0.95, head + k * 0.55, 0)
  }
  // Beside the steps of the station: a plain passage, in the middle of its wall the doors.
  const c = h.cover, b = h.bay, x = -w - 0.06
  s.quad([-w, floor, c], [w, floor, c], [w, floor, -c], [-w, floor, -c], { kind: 'paving', colour: 0x969088, gloss: 0.45, cut: 1.6 })
  s.quad([-w, under, -c], [w, under, -c], [w, under, c], [-w, under, c], { colour: 0xe2e0d6, cut: 1.6 })
  s.quad([w, floor, -c], [w, floor, c], [w, under, c], [w, under, -c], inner)
  for (const [a, e] of [[-c, -b], [b, c]]) s.quad([-w, floor, e], [-w, floor, a], [-w, under, a], [-w, under, e], inner)
  s.block([-w - 0.12, h.head, -b], [-w + 0.03, under, b], { but: 'y+ z', kind: 'steel', colour: 0xcfd2d1, gloss: 0.4 })
  for (const k of [-1, 1]) s.quad(...((q) => (k < 0 ? q : q.reverse()))([[x - 0.1, floor, k * b], [-w, floor, k * b], [-w, h.head, k * b], [x - 0.1, h.head, k * b]]), inner)
  for (const z of lamps) roundLamp(s, 0, under - 0.02, z, 0.26)
  doors(s, glass, prints, { x, z0: -b, z1: b, y: floor, top: h.head, n: 5, to: 1 })
  const end = x - 4, over = h.head
  s.quad([end, floor, b], [x, floor, b], [x, floor, -b], [end, floor, -b], { kind: 'paving', colour: 0x969088, gloss: 0.45, cut: 1.6 })
  s.quad([end, over, -b], [x, over, -b], [x, over, b], [end, over, b], { colour: 0xe2e0d6, cut: 1.6 })
  prints.quad([end, floor, -b], [x - 0.06, floor, -b], [x - 0.06, over, -b], [end, over, -b], cells.caps, [0.5, 0])
  prints.quad([x - 0.06, floor, b], [end, floor, b], [end, over, b], [x - 0.06, over, b], cells.shop, [0.5, 0])
  prints.board([end, (floor + over) / 2, 0], b * 2, over - floor, 'x+', cells.hall, [0.42, 0])
  roundLamp(s, x - 1.6, over - 0.02, 0, 0.3)
  return [s.build('Sasuntsi David metro, stairs at the station', o, { shadow: false }), prints.pictures('Sasuntsi David metro, boards at the station', o), glass.panes('Sasuntsi David metro, glass at the station', o)]
}

const gate = (site, name, draw, seen, near) => (build) => {
  let parts = null
  // A phone draws a place only when it is shown for the first time, see whenNear.js.
  const place = build(site, name, () => (parts = draw(scene)), 0), first = max(seen, near)
  return (p) => {
    const d = hypot(p.x - site.origin.x, p.z - site.origin.z)
    place.visible = d < first
    if (!parts || d >= first) return
    const [far, close] = parts.far ? [parts.far, parts.near] : [[], parts]
    for (const m of far) m.visible = d < seen
    for (const m of close) m.visible = d < near
  }
}
export const gateDavidWest = gate(west, 'Sasuntsi David metro, Sevan street', (o) => ({ far: [westBox(o)], near: westInside(o) }), phone ? 260 : 600, phone ? 90 : 150)
export const gateDavidEast = gate(east, 'Sasuntsi David metro, railway station', eastStairs, 0, phone ? 90 : 150)
