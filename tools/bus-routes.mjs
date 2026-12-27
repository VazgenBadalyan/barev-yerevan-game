// Works out where the city's buses drive and stop, from the names of the streets
// on a route. Run it again when the map changes: node tools/bus-routes.mjs
import fs from 'node:fs'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'

// Route 1 as the municipality announced it on 15 April 2023, the part inside
// this map: https://www.yerevan.am/hy/news/12m-man-maknishi-nor-avtobowsnern-arden-shahagortsvowm-en/
// 13 and 18 are from the city's list of routes, which names the buses too:
// https://www.yerevan.am/uploads/media/default/0002/45/b3c45ed0711b4ec4432758ac1b0dea88c49c8a14.pdf
// sign: what the front shows on the way back, then on the way out.
const routes = [
  {
    number: '1', bus: 'green-bus', buses: 12,
    sign: ['ՉԱՈՒՇԻ ՀՐԱՊԱՐԱԿ', 'ԳԱԶՊՐՈՄ ԱՐՄԵՆԻԱ'],
    streets: ['Tigran Mets Avenue', 'Republic Square', 'Mesrop Mashtots Avenue', 'Marshal Baghramyan Avenue', 'Komitas Avenue', 'Azatutyan Avenue'],
  },
  {
    number: '13', bus: 'blue-bus', buses: 10,
    sign: ['ՍԱՐԻ ԹԱՂ', 'ԳԱԶՊՐՈՄ ԱՐՄԵՆԻԱ'],
    streets: ['Tigran Mets Avenue', 'Nar-Dos Street', 'Charents Street', 'Sayat-Nova Avenue', 'Marshal Baghramyan Avenue', 'Komitas Avenue', 'Azatutyan Avenue'],
  },
  {
    number: '18', bus: 'blue-bus', buses: 10,
    sign: ['ՎԱՐԴԱՇԵՆ', 'ՍԻԼԻԿՅԱՆ ԹԱՂԱՄԱՍ'],
    streets: ['Tigran Mets Avenue', 'Khanjyan Street', 'Sayat-Nova Avenue', 'Charents Street', 'Koryun Street', 'Mesrop Mashtots Avenue', 'Marshal Baghramyan Avenue', 'Kievyan Street'],
    turnAt: 0.93,
  },
]
const net = makeNetwork(data), edges = new Set()
const seenNodes = new Set(), all = []
for (const [, , , c] of data.roads) all.push(c)
const { east, south } = await import('../src/streets.js')
for (const c of all) for (let i = 0; i < c.length; i += 2) for (const e of net.near(east + c[i] / 10, south + c[i + 1] / 10)) edges.add(e)
const names = (e) => e.street.en || ''
function path(streets, turnAt = 0.93) {
  // From one stretch of the first street back to it, touching each street in order.
  const steps = [...streets, ...streets.slice(0, -1).reverse()]
  const id = (e, sign, k) => e.a.id + ':' + e.b.id + ':' + sign + ':' + k
  const ends = [...edges].filter((e) => names(e) === streets[0])
  const last = [...edges].filter((e) => names(e) === streets.at(-1))
  const mid = last.reduce((s, e) => [s[0] + e.a.x / last.length, s[1] + e.a.z / last.length], [0, 0])
  // Begin well out along the first street, and turn round well out along the last.
  // The very ends of the map often lead nowhere.
  const away = (list, [x, z], share) => {
    const d = (e) => Math.hypot(e.a.x - x, e.a.z - z), most = Math.max(...list.map(d)), least = Math.min(...list.map(d))
    return list.filter((e) => e.length > 12 && d(e) <= least + (most - least) * share).sort((a, b) => d(b) - d(a))
  }
  const start = away(ends, mid, 0.9)[0], from = [start.a.x, start.a.z], far = new Set(away(last, from, turnAt).slice(0, 12))
  const top = streets.length - 1
  const queue = [[]], best = new Map(), back = new Map()
  const push = (cost, item) => {
    const slot = Math.floor(cost / 5)
    ;(queue[slot] ??= []).push([cost, item])
  }
  // Set off towards the centre.
  const first = start.street.one || (mid[0] - start.a.x) * start.nx + (mid[1] - start.a.z) * start.nz > 0 ? 1 : -1
  for (const sign of [first]) { const q = { e: start, sign, k: 0, turned: false }; best.set(id(start, sign, 0) + false, 0); push(0, q) }
  for (let slot = 0; slot < queue.length; slot++) {
    for (const [cost, q] of queue[slot] ?? []) {
      const here = id(q.e, q.sign, q.k) + q.turned
      if (best.get(here) < cost) continue
      if (q.k === steps.length - 1 && q.e === start && q.sign === first && cost > 100) {
        const out = []
        for (let key = here, s = q; s; ) { out.push(s); const p = back.get(key); if (!p) break; s = p.q; key = p.key }
        return out.reverse()
      }
      const node = q.sign > 0 ? q.e.b : q.e.a
      for (const l of node.links) {
        if (l.edge === q.e || (l.sign < 0 && l.edge.street.one) || l.edge.street.w < 5) continue
        const n = names(l.edge)
        let k = q.k, turned = q.turned || (k === top && far.has(l.edge))
        if (n === steps[k + 1] && (k !== top || turned)) k++
        const turn = 1 - (q.e.nx * l.edge.nx + q.e.nz * l.edge.nz) * q.sign * l.sign
        const c = cost + l.edge.length * (n === steps[k] || n === steps[k + 1] ? 1 : 3.2) + turn * 14
        const key = id(l.edge, l.sign, k) + turned
        if ((best.get(key) ?? Infinity) <= c) continue
        best.set(key, c), back.set(key, { q, key: here }), push(c, { e: l.edge, sign: l.sign, k, turned })
      }
    }
    queue[slot] = null
  }
  throw new Error("No way round, reached " + Math.max(...[...best.keys()].map((k) => +k.split(":")[3].match(/\d+/)[0])))
}
const out = []
for (const r of routes) {
  const legs = path(r.streets, r.turnAt).slice(0, -1)
  let s = 0
  const at = legs.map((q) => { const v = { ...q, s }; s += q.e.length; return v })
  // A stop belongs to the side of the road that the doors open to.
  const found = []
  for (const [kind, u, v] of data.fixtures) {
    if (kind !== 'bus_stop') continue
    const x = east + u / 10, z = south + v / 10
    let best
    for (const q of at) {
      const a = q.sign > 0 ? q.e.a : q.e.b, dx = q.e.nx * q.sign, dz = q.e.nz * q.sign, along = (x - a.x) * dx + (z - a.z) * dz, right = (z - a.z) * dx - (x - a.x) * dz
      if (along < -2 || along > q.e.length + 2 || right < 0.5 || right > q.e.street.w / 2 + 9) continue
      if (!best || right < best.right) best = { s: q.s + along, right }
    }
    if (best) found.push(best.s)
  }
  found.sort((a, b) => a - b)
  const stops = found.filter((v, i) => !i || v - found[i - 1] > 110).filter((v) => v > 20 && v < s - 20)
  // Where somebody who has just arrived may meet the first bus.
  const place = (d) => { const q = at.findLast((q) => q.s <= d), a = q.sign > 0 ? q.e.a : q.e.b; return [a.x + q.e.nx * q.sign * (d - q.s) - east, a.z + q.e.nz * q.sign * (d - q.s) - south] }
  const hello = stops.reduce((a, b) => { const d = (v) => { const [x, z] = place(v); return Math.hypot(x + 200, z - 800) }; return d(b) < d(a) ? b : a })
  const first = legs[0].sign > 0 ? legs[0].e.a : legs[0].e.b
  const point = (p) => [Math.round((p.x - east) * 100) / 100, Math.round((p.z - south) * 100) / 100]
  out.push({ number: r.number, bus: r.bus, buses: r.buses, sign: r.sign, half: Math.round(at.find((q) => q.turned)?.s ?? s / 2), length: Math.round(s), hello: Math.round(hello), stops: stops.map(Math.round), path: [point(first), ...legs.map((q) => point(q.sign > 0 ? q.e.b : q.e.a))] })
  const by = []
  for (const q of legs) { const n = names(q.e) || '(unnamed)'; if (by.at(-1)?.[0] === n) by.at(-1)[1] += q.e.length; else by.push([n, q.e.length]) }
  console.log('Route', r.number, (s / 1000).toFixed(1), 'km', stops.length, 'stops'); console.log(by.map(([n, l]) => n + ' ' + Math.round(l)).join(' → '))
}
fs.writeFileSync('src/busRoutes.json', JSON.stringify(out) + '\n')
