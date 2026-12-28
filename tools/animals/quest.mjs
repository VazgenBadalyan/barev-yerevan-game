// Makes src/animalQuestPlan.json: which street dog can be led to which pulpulak, by pavements
// and lawns only, never over a carriageway. Needs the answers of questWays.mjs, one for each
// named dog: node tools/animals/quest.mjs <answers.json>. Where to look for the dog stands in
// city/dogs.json.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const answers = JSON.parse(readFileSync(process.argv[2])), { dogs } = read('../../src/animalPlan.json'), told = read('./city/dogs.json').dogs
// A walk that is worth the name, and not a march.
const least = 24, most = 142
const out = []
for (const d of dogs) {
  const a = d.name && answers[d.name.en]
  if (!a?.home || !a.come) continue
  const best = a.res.filter((q) => q.way && q.long >= least && q.long <= most).sort((p, q) => p.long - q.long)[0]
  // Nearer water that is too near would make the walk look silly.
  if (!best || a.res.some((q) => q.way && q.long < least)) continue
  const { place } = told.find((q) => q.name.en === d.name.en)
  out.push({ name: d.name, tap: best.id, long: Math.round(best.long), come: a.come, way: best.way, place })
}
writeFileSync(new URL('../../src/animalQuestPlan.json', import.meta.url), '[\n' + out.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n')
console.log(out.length, out.map((q) => q.name.en + ' ' + q.long + ' m').join(', '))
