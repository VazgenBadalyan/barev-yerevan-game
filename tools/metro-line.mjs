// The course of the Yerevan metro for the game, from OpenStreetMap:
//   node tools/metro-line.mjs <answer of Overpass as a file>
// The question (one, few and slowly): everything railway=subway in Yerevan with its geometry,
//   [out:json];area["name:en"="Yerevan"]["admin_level"="4"]->.a;way["railway"="subway"](area.a);out tags geom;
// Writes src/metroLine.json: the middle between the two tracks, a point every few metres,
// and what the track runs through there. © OpenStreetMap contributors, ODbL 1.0
import { readFileSync, writeFileSync } from 'node:fs'

const { hypot, round, abs, max, min } = Math
const { elements } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const place = ({ lon, lat }) => [(lon - 44.515) * 85160 - 6000, (lat - 40.185) * -111040 + 3000]
const way = (id) => {
  const w = elements.find((e) => e.id === id), t = w.tags
  return { p: w.geometry.map(place), kind: t.tunnel ? 'tunnel' : t.bridge ? 'bridge' : t.cutting ? 'cutting' : 'open' }
}
// One track after the other, from Barekamutyun southwards, turned round where OSM runs north.
const south = [28321537, 668507518, 187645420, 187645418, 668507516, 26711949, 26711953, 668507514, 26711909, 26711907, 539643974, 1281934903, 1194031310, 539643973, 26712265, 539648649, 539648646, 33773009, 539648644]
const north = [557614449, 539472732, 668507517, 539472730, 539475397, 668507515, 539475395, 539472731, 668507513, 539642199, 539644113, 1194031311, 539644112, 539642203, 539648648, 539648645, 1157807196]
const branch = [539648650, 30132160]
// The kind of a point is what the track runs through on its way there.
function chain(ids, start) {
  let at = start
  const all = []
  for (const id of ids) {
    const { p, kind } = way(id), far = (q) => hypot(q[0] - at[0], q[1] - at[1])
    if (far(p.at(-1)) < far(p[0])) p.reverse()
    if (far(p[0]) > 12) throw new Error(`Way ${id} begins ${round(far(p[0]))} m away`)
    for (const q of p) if (!all.length || hypot(q[0] - all.at(-1)[0], q[1] - all.at(-1)[1]) > 0.3) all.push([...q, kind])
    at = p.at(-1)
  }
  return all
}
const nearest = (line, [x, z]) => {
  let best = null, d = Infinity
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1], [c, e] = line[i], l = (c - a) ** 2 + (e - b) ** 2, t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l))
    const q = [a + (c - a) * t, b + (e - b) * t], far = hypot(q[0] - x, q[1] - z)
    if (far < d) [best, d] = [q, far]
  }
  return best
}
// A point every "step" metres, and corners of the drawing rounded.
function even(line, step = 8) {
  const out = [[...line[0]]]
  let rest = step
  for (let i = 1; i < line.length; i++) {
    let [x, z] = line[i - 1]
    const [c, e, kind] = line[i]
    let l = hypot(c - x, e - z)
    while (l >= rest) {
      x += ((c - x) * rest) / l
      z += ((e - z) * rest) / l
      out.push([x, z, kind])
      l -= rest
      rest = step
    }
    rest -= l
  }
  for (let n = 0; n < 4; n++) for (let i = 1; i < out.length - 1; i++) for (const k of [0, 1]) out[i][k] = (out[i - 1][k] + 2 * out[i][k] + out[i + 1][k]) / 4
  return out
}
const a = chain(south, [-7743, 1654]), b = chain(north, [-7733, 1638])
const main = even(a.map(([x, z, kind]) => { const q = nearest(b, [x, z]); return [(x + q[0]) / 2, (z + q[1]) / 2, kind] }))
const side = even(chain(branch, [-8545, 7423]))
const kinds = ['tunnel', 'open', 'bridge', 'cutting']
const pack = (line) => line.map(([x, z, kind]) => [round(x * 10) / 10, round(z * 10) / 10, kinds.indexOf(kind)])
writeFileSync(new URL('../src/metroLine.json', import.meta.url), JSON.stringify({ credit: '© OpenStreetMap contributors, ODbL 1.0', kinds, step: 8, main: pack(main), branch: pack(side) }) + '\n')
const length = (l) => l.reduce((s, p, i) => (i ? s + hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0)
console.log('main', main.length, round(length(main)), 'm; branch', side.length, round(length(side)), 'm; tracks apart', round(max(...a.map((p) => hypot(p[0] - nearest(b, p)[0], p[1] - nearest(b, p)[1])))))
