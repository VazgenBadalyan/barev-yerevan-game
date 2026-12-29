// Where a hand strokes an animal: along the head, the nape, the withers, the back and the
// rump, for each body. At each of these places the skin is measured all round, so that the
// hand lies on it however the animal sits or lies. Writes src/animalBacks.json.
//   node tools/animals/backs.mjs       after bake.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fourLegs } from '../../src/animalRig.js'
import { animals } from '../../src/animalFacts.js'
import { points } from './settle.mjs'

const J = fourLegs.at, near = 0.02
const ears = new Set(['earL', 'earR', 'tipL', 'tipR'].map((q) => J[q]))
export const turns = [-90, -60, -30, 0, 30, 60, 90]
const file = readFileSync(new URL('../../public/models/animals-near.glb', import.meta.url)), result = {}
const round = (v) => Math.round(v * 1000) / 1000
for (const [name, { joints, wings }] of Object.entries(animals)) {
  if (wings) continue
  const skin = (await points(file, name + '-0')).filter((q) => q.stuff === 0 && !ears.has(q.by.reduce((a, b) => (b[1] > a[1] ? b : a))[0]))
  const at = (j) => joints[J[j]], mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t)
  const high = at('chest')[1]
  // A place on the line of the bones, and the way that line runs there.
  const stations = [
    ['crown', mix(at('head'), at('jaw'), 0.1), [0, -0.25, 1]],
    ['nape', mix(at('neck'), at('head'), 0.52), null],
    ['withers', mix(at('chest'), at('spine'), 0.1), [0, 0, 1]],
    ['back', at('spine'), [0, 0, 1]],
    ['rump', mix(at('hips'), at('spine'), 0.1), [0, 0, 1]],
  ]
  result[name] = stations.map(([place, c, way]) => {
    let d = way ?? at('head').map((v, k) => v - at('neck')[k])
    const l = Math.hypot(...d)
    d = d.map((v) => v / l)
    const up = [0, d[2], -d[1]], by = new Map()
    const slab = Math.max(near, high * 0.035)
    const list = skin.map((q) => {
      const v = q.p.map((x, k) => x - c[k]), along = v[1] * d[1] + v[2] * d[2], a = v[1] * up[1] + v[2] * up[2]
      return { q, along, r: Math.hypot(v[0], a), turn: (Math.atan2(v[0], a) * 180) / Math.PI }
    }).filter((q) => Math.abs(q.along) < slab && q.r < high * 0.55)
    // The skin has few points here and there: look a little further round until there are some.
    const r = turns.map((turn) => {
      for (let wide = 14; wide < 90; wide += 6) {
        const some = list.filter((q) => Math.abs(q.turn - turn) < wide).map((q) => q.r).sort((a, b) => a - b)
        if (some.length > 1) return some[some.length >> 1]
      }
    })
    // Which joints carry the skin on top.
    let sum = 0
    for (const { q, turn } of list) if (Math.abs(turn) < 70) for (const [j, w] of q.by) by.set(j, (by.get(j) ?? 0) + w), (sum += w)
    const carried = [...by].map(([j, w]) => [j, w / sum]).filter(([, w]) => w > 0.06).sort((a, b) => b[1] - a[1]).slice(0, 3)
    const all = carried.reduce((s, [, w]) => s + w, 0)
    return { place, at: c.map(round), way: d.map(round), r: r.map(round), by: carried.map(([j, w]) => [j, round(w / all)]) }
  })
  console.log(name, high, result[name].map((q) => q.place + ' ' + q.r.join('/') + ' ' + q.by.map(([j, w]) => fourLegs.names[j] + w).join('+')).join(' | '))
}
writeFileSync(new URL('../../src/animalBacks.json', import.meta.url), JSON.stringify(result).replace(/("\w+":\[\{)/g, '\n$1').replace(/\}\]\}$/, '}]\n}\n'))
