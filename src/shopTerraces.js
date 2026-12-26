// Tables outside: a wooden floor before the cafes of the four streets where people
// sit, with chairs, parasols and plants. Only where enough pavement stays free:
// people walk 0.85 to 2.1 m from the kerb (passersbyPlan.js), the door keeps a way of
// 1.3 m, and trees, crossings, stops and entrances of houses are left alone.
import { elevation } from './elevation.js'
import { size } from './streets.js'
import { stand } from './streetFurniture.js'
import { design, die, doorOf, servesOutside } from './shopFronts.js'
import { cloth, paper, plain, skin } from './shopSheet.js'

const streetsToSit = /^(Saryan|Abovyan|Tumanyan|Pushkin) Street$/
export const wayBeside = 2.25, // from the kerb to the floor
  wayToDoor = 1.3
const shallow = 1.35,
  deepest = 2.45,
  start = 0.42 // from the wall

// Metres to the nearest kerb of any street.
export const kerbOf = (net, x, z) => {
  let best = Infinity
  for (const e of net.near(x, z)) {
    const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
    best = Math.min(best, Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) - e.street.w / 2)
  }
  return best
}
// shops: { x, z, nx, nz, w, d, kind, role, name, seed, node }. stops: places
// where a visitor of the game is put on his feet.
export function planTerraces(net, shops, stops = []) {
  const found = [],
    tiles = new Map()
  const around = (x, z) => {
    const list = []
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        const a = Math.floor(x / size) + i,
          b = Math.floor(z / size) + j,
          key = a * 4096 + b
        if (!tiles.has(key)) {
          const doors = net.features(a, b).flatMap((q) => q.profile?.entrances ?? [q.profile?.gate, q.profile?.door].filter(Boolean))
          tiles.set(key, [
            ...net.fixtures(a, b).map((q) => [q.x, q.z, { tree: 0.55, crossing: 2.4, bus_stop: 3.2, traffic_signals: 1.2 }[q.kind] ?? 0.6]),
            ...doors.map((q) => [q.x, q.z, 1.7]),
          ])
        }
        list.push(...tiles.get(key))
      }
    return list
  }
  for (const shop of shops) {
    if (shop.role || shop.special) continue
    const plan = design(shop)
    if (!servesOutside(plan.trade)) continue
    const { x, z, nx, nz, w, seed } = shop
    const at = (a, d) => [x + nz * a + nx * d, z - nx * a + nz * d]
    if (!streetsToSit.test(net.nearest(...at(0, 2)).edge.street.en ?? '')) continue
    const door = doorOf(shop, plan)
    const half = w / 2 - 0.05,
      gaps = [-half, 0, half].map((a) => kerbOf(net, ...at(a, 0)))
    const depth = Math.min(deepest, Math.min(...gaps) - wayBeside - start)
    if (depth < shallow) continue
    const far = start + depth
    const things = around(x, z).concat(stops.map((q) => [q.x, q.z, 1.9]))
    const sides = door ? [[-half, door[0] - Math.max(wayToDoor, door[1] + 0.2) / 2], [door[0] + Math.max(wayToDoor, door[1] + 0.2) / 2, half]] : [[-half, half]]
    for (const [l, r] of sides) {
      if (r - l < 1.7) continue
      const heights = [[l, start], [r, start], [l, far], [r, far], [(l + r) / 2, far]].map((q) => elevation(...at(...q)))
      const lowest = Math.min(...heights),
        base = Math.max(...heights) + 0.05
      if (base - lowest > 0.24) continue
      let free = true
      for (let i = 0; free && i <= 6; i++)
        for (let j = 0; free && j <= 3; j++) {
          const p = at(l + ((r - l) * i) / 6, start + 0.35 + ((depth - 0.35) * j) / 3)
          free = !net.solid(...p, base + 0.2) && !net.contact(...p, 0.3, base + 0.2) && !net.solid(...p) && kerbOf(net, ...p) >= wayBeside - 0.02
        }
      if (!free) continue
      if (things.some(([X, Z, room]) => {
        const a = (X - x) * nz - (Z - z) * nx,
          d = (X - x) * nx + (Z - z) * nz
        return Math.hypot(Math.max(l - a, 0, a - r), Math.max(start - d, 0, d - far)) < room
      })) continue
      const n = Math.max(1, Math.floor((r - l - 0.1) / 1.85))
      found.push({ shop, plan, l, r, near: start, far, base, foot: lowest - base - 0.1, n, sets: Array.from({ length: n }, (_, i) => l + ((r - l) * (i + 0.5)) / n), seed: seed + Math.round(l * 7) })
    }
  }
  return found
}
// What one cannot walk through: table with its two chairs, plants.
export function solidsOf(t) {
  const { shop, near, far, base, l, r } = t,
    { x, z, nx, nz } = shop
  const box = (a, d, w, deep) => ({ x: x + nz * a + nx * d, z: z - nx * a + nz * d, c: nz, s: nx, w, d: deep, low: base - 2, top: base + 1.9 })
  const out = t.sets.map((a) => box(a, tableAt(t), 0.8, 0.33))
  if (r - l > 2.4 || far - near > 1.7) for (const a of plantsAt(t)) out.push(box(a, far - 0.17, 0.46, 0.15))
  return out
}
const tableAt = ({ near, far }) => near + (far - near) * 0.46
const plantsAt = ({ l, r }) => (r - l > 3.4 ? [l + 0.5, r - 0.5] : [(l + r) / 2])
export function standTerraces(net, terraces) {
  // Makes the network ask for things on the pavement too.
  stand({ kind: '' }, net)
  for (const t of terraces)
    for (const b of solidsOf(t)) {
      const reach = Math.hypot(b.w, b.d) + 1.7
      for (let i = Math.floor((b.x - reach) / 8); i <= Math.floor((b.x + reach) / 8); i++)
        for (let j = Math.floor((b.z - reach) / 8); j <= Math.floor((b.z + reach) / 8); j++) {
          const key = i * 65536 + j
          if (!net.furnished.has(key)) net.furnished.set(key, [])
          net.furnished.get(key).push(b)
        }
    }
}

const cloths = ['#e9dfca', '#efe8da', '#7e2a28', '#24473a', '#d8c39a', '#2c3a55']
export function drawTerrace(o, t) {
  const { l, r, near, far, foot, sets, plan, seed, shop } = t,
    of = (k) => die(seed, k)
  const wood = ['#8a6a4a', '#6f5138', '#a08463'][Math.floor(of(1) * 3)]
  o.level(l, r, 0, near, far, skin('deck', wood))
  o.box(l, r, foot, 0, near, far, skin('wood', wood), 'flr')
  const d = tableAt(t)
  const seat = ['#2a2826', '#5a3a26', '#e6e2d8', '#7a2a24', '#8a6a48'][Math.floor(of(2) * 5)],
    top = plan.trade === 'restaurant' && of(3) < 0.5 ? '#efe9dc' : ['#8a5f3a', '#d9d4c9', '#3a322c'][Math.floor(of(3) * 3)]
  // Under a wide awning nobody opens a parasol.
  const parasol = !(plan.awning && shop.d > 1.1) && plan.style !== 'cloth'
  const shade = parasol ? cloths[Math.floor(of(4) * cloths.length)] : null
  sets.forEach((a, i) => {
    o.box(a - 0.31, a + 0.31, 0.71, 0.75, d - 0.31, d + 0.31, plain(top), 'flrt')
    if (top === '#efe9dc') o.box(a - 0.32, a + 0.32, 0.5, 0.712, d - 0.32, d + 0.32, skin('fabric', top), 'flrk')
    const steel = plain('#2a2826')
    o.face(a - 0.025, a + 0.025, 0, 0.71, d, steel)
    o.side(a, 0, 0.71, d - 0.025, d + 0.025, steel, 1)
    o.level(a - 0.2, a + 0.2, 0.025, d - 0.2, d + 0.2, steel)
    // A glass with a candle, lit in the evening.
    o.box(a - 0.035, a + 0.035, 0.75, 0.84, d - 0.035, d + 0.035, plain('#e9c98a', 1.3), 'flrkt')
    for (const s of [-1, 1]) chair(o, a + s * 0.62, d + (of(i * 7 + s) - 0.5) * 0.12, s, seat)
    if (shade && (i % 2 === 0 || sets.length < 3)) umbrella(o, a, d, Math.min(1.25, (far - near) / 2 + 0.3, sets.length > 1 ? 1.25 : 1.05), shade, of(5) < 0.3)
  })
  if (r - l > 2.4 || far - near > 1.7)
    for (const a of plantsAt(t)) {
      const pot = skin('wood', of(6) < 0.5 ? '#3a3734' : '#7a5638')
      o.box(a - 0.45, a + 0.45, 0, 0.4, far - 0.31, far - 0.03, pot, 'flrkt')
      const leaf = skin('leaves', ['#4f7a3a', '#3f6a3a', '#6a8a4a'][Math.floor(of(7) * 3)], of(8), 0.46)
      o.face(a - 0.46, a + 0.46, 0.38, 0.84, far - 0.17, { ...leaf, at: [0, 0, 0.92, 0.46] })
      for (const s of [-0.22, 0.22]) o.side(a + s, 0.38, 0.8, far - 0.36, far + 0.02, { ...leaf, at: [s, 0, s + 0.38, 0.42] }, 1)
    }
  // The menu on a board at the way to the door.
  if (of(9) < 0.7) {
    const s = l > 0 ? -1 : 1,
      a = s > 0 ? r - 0.34 : l + 0.34
    const dark = plain('#2f2620')
    if (sets.every((q) => Math.abs(q - a) > 1.24) || far - d > 0.95) {
      const y = far - 0.12
      if (!plantsAt(t).some((q) => Math.abs(q - a) < 0.8)) {
        o.lean(a - 0.27, a + 0.27, 0.02, y, 0.95, y - 0.2, paper('menu', 0.25))
        o.lean(a + 0.27, a - 0.27, 0.02, y - 0.42, 0.95, y - 0.21, dark)
      }
    }
  }
}
function chair(o, a, d, s, tint) {
  const look = plain(tint)
  o.level(a - 0.2, a + 0.2, 0.45, d - 0.2, d + 0.2, look)
  o.face(a - 0.2, a + 0.2, 0.42, 0.45, d + 0.2, look)
  // The back stands on the far side of the table.
  o.side(a + s * 0.2, 0.58, 0.86, d - 0.19, d + 0.19, look, s)
  for (const v of [-0.185, 0.185]) {
    o.face(a + s * 0.2 - 0.017, a + s * 0.2 + 0.017, 0, 0.86, d + v, look)
    o.face(a - s * 0.18 - 0.017, a - s * 0.18 + 0.017, 0, 0.45, d + v, look)
  }
}
function umbrella(o, a, d, k, tint, striped) {
  const look = skin('fabric', tint),
    hem = 2.2,
    tip = 2.2 + k * 0.42
  const c = [[a - k, hem, d + k], [a + k, hem, d + k], [a + k, hem, d - k], [a - k, hem, d - k]]
  for (let i = 0; i < 4; i++) o.triangle(c[i], c[(i + 1) % 4], [a, tip, d], look)
  const edge = cloth(tint, '#f4efe4', { striped, scallops: true }),
    at = [0, 0, 2 * k, 0.17]
  o.face(a - k, a + k, hem - 0.17, hem, d + k, { ...edge, at })
  o.face(a + k, a - k, hem - 0.17, hem, d - k, { ...edge, at })
  o.side(a - k, hem - 0.17, hem, d - k, d + k, { ...edge, at }, -1)
  o.side(a + k, hem - 0.17, hem, d - k, d + k, { ...edge, at }, 1)
  const pole = plain('#b8a88e')
  o.face(a - 0.024, a + 0.024, 0.75, tip, d, pole)
  o.side(a, 0.75, tip, d - 0.024, d + 0.024, pole, 1)
}
