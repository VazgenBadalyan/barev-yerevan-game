// Says who lives where: writes src/animalPlan.json from the lists in tools/animals/city.
//   node tools/animals/plan.mjs
// Dogs that people know by name stand where they are known. Around them come some without a
// name, in the mix that the reports of the last year show, where nobody else is near.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { animals } from '../../src/animalFacts.js'
import { catLook, looksOf } from './coats.mjs'

const here = (path) => new URL(path, import.meta.url)
const read = (name) => (existsSync(here('city/' + name)) ? JSON.parse(readFileSync(here('city/' + name))) : null)
const { hypot, round, sin, cos, PI } = Math
// The same city at every run.
let seed = 20261227
export const dice = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (table) => {
  let left = dice() * Object.values(table).reduce((a, b) => a + b, 0)
  for (const [name, w] of Object.entries(table)) if ((left -= w) <= 0) return name
  return Object.keys(table)[0]
}
const two = (v) => round(v * 100) / 100

// ------------------------------------------------------------------ dogs

const known = read('dogs.json')
const tags = { yellow: 1, red: 2, purple: 3, green: 4, pink: 5 }
const anyTag = () => +pick({ 5: 44, 4: 22, 1: 17, 2: 10, 3: 7 })
function bodyOf({ type, height }) {
  if (type === 'shepherd' && height >= 65) return 'gampr'
  return type
}
const says = (q, words) => words.test([q.text, ...(q.habits ?? [])].join(' '))
function temperOf(q) {
  if (says(q, /friendly|comes up|walks up|petted|treat|looks up|come to meet|comes to meet|be stroked|among people|sits next|waits at|look.* in the face/i)) return 'friendly'
  return q.sure ? 'calm' : pick({ friendly: 3, calm: 5, shy: 2 })
}
function dog(q) {
  const body = bodyOf(q.look), facts = animals[body] ?? animals.shepherd
  const high = facts.back ?? facts.joints[2][1] * 1.12 // the withers above the ground, metres
  const { look, ears, tail } = looksOf(body, q.look, dice)
  look.seed = two(dice())
  look.tag = q.tag ? (tags[q.tagColour] ?? anyTag()) : 0
  // A dog at a door or a café does not go far, the others make a longer round.
  const range = { door: 8, shop: 9, cafe: 9, steps: 10, yard: 16, station: 16, lawn: 18, square: 18 }[q.kind] ?? 14
  return {
    ...(q.name && { name: q.name }), x: q.x, z: q.z, body: animals[body] ? body : 'shepherd', size: two(q.look.height / 100 / high),
    temper: temperOf(q), range, ...(ears && { ears }), ...(tail && { tail }), ...(says(q, /fountain/) && { thirsty: true }),
    ...(dice() < 0.5 && { left: true }), look,
  }
}
const named = known.dogs.filter((q) => q.alive !== false)
const all = [...named]
// Friends that are told of but have no name.
const friends = [['luchik', 'black', 5], ['zhuk', 'fawn', 7], ['zhuk', 'patches', 9], ['kofeyka', 'black', 4], ['bagi', 'fawn', 8]]
const kinds = {
  fawn: { coat: ['#cdb48c', '#d9c4a0', '#e6dac2'], pattern: 'plain' }, wolf: { coat: ['#6b5f50', '#9a8b74', '#c9b99c'], pattern: 'saddle' },
  patches: { coat: ['#e2dccf', '#8a5a34', '#ebe5da'], pattern: 'patches' }, tan: { coat: ['#231f1d', '#2b2624', '#a8764a'], pattern: 'tan-points' },
  red: { coat: ['#8a4f2a', '#a3683a', '#d8c0a0'], pattern: 'plain' }, black: { coat: ['#1f1c1b', '#242120', '#ddd6c8'], pattern: 'socks' },
  white: { coat: ['#e0dacd', '#d6cdba', '#ebe6dc'], pattern: 'plain' },
}
const nameless = (x, z, coat = pick({ fawn: 22, wolf: 15, patches: 14, tan: 13, red: 10, black: 10, white: 9 })) => {
  const type = pick({ shepherd: 41, hound: 41, shaggy: 9, short: 4, small: 4 })
  const height = { shepherd: 58, hound: 55, shaggy: 48, short: 34, small: 38 }[type] + (dice() - 0.5) * 9
  return { x, z, tag: dice() < 0.61, look: { type, height, ears: pick({ down: 6, tipped: 3, up: 1 }), tail: pick({ bushy: 5, sabre: 3, down: 2, curl: 1 }), ...kinds[coat] } }
}
for (const [whose, coat, away] of friends) {
  const q = named.find((d) => d.key === whose), a = dice() * 2 * PI
  all.push(nameless(q.x + sin(a) * away, q.z + cos(a) * away, coat))
}
const gap = 230, more = 16
const places = known.nameless.map((p) => [p, dice()]).sort((a, b) => a[1] - b[1]).map(([p]) => p)
for (const [x, z] of places) {
  if (all.length >= named.length + friends.length + more) break
  if (all.every((q) => hypot(q.x - x, q.z - z) > gap)) all.push(nameless(x, z))
}
const dogs = all.map(dog)

// ------------------------------------------------------------------ cats

const purring = read('cats.json')
function cat(q) {
  const fluffy = dice() < 0.14, body = q.size === 'young' ? 'kitten' : fluffy ? 'fluffy' : dice() < 0.3 ? 'tom' : 'cat'
  return {
    x: q.x, z: q.z, body: animals[body] ? body : 'cat', size: two(0.94 + 0.12 * dice()),
    temper: /walks up|fountain|bronze/.test(q.habit + q.place) || dice() < 0.3 ? 'tame' : 'wary',
    range: { sits: 6, sleeps: 5 }[q.habit?.split(' ')[0]] ?? 9, ...(q.on === 'car' && { car: true }), look: catLook(q, dice),
  }
}
const some = purring.cats.filter((q) => q.pattern !== 'grey')
const cats = [...purring.cats, ...purring.yards.map(([x, z]) => {
  // A coat like that of one of the real ones, as often as they are seen.
  const pattern = pick(purring.percent), like = some.filter((q) => q.pattern === pattern)
  return { ...like[(dice() * like.length) | 0], x, z, on: 'ground', habit: '', place: '', size: dice() < 0.15 ? 'young' : 'adult' }
})].map(cat)

// ------------------------------------------------------------------ birds

const feathered = read('birds.json')
const reach = { pigeon: 22, sparrow: 14, crow: 35, rook: 40, blackbird: 16, magpie: 32, dove: 16, swift: 90 }
const birds = []
const flock = (kind, x, z, count) => {
  // Two groups of one kind do not share a place.
  if (birds.every((q) => q.kind !== kind || hypot(q.x - x, q.z - z) > 60)) birds.push({ kind, x, z, count, range: reach[kind] })
}
for (const [kind, x, z, count] of feathered.more) flock(kind, x, z, count)
for (const { kind, usual: [few, many], places } of feathered.birds) for (const [x, z] of places) flock(kind, x, z, round(few + (many - few) * dice() ** 1.4))
// At dusk the crows of the centre turn together over the roofs before they leave to sleep.
for (const [x, z, count] of [[-6654, 4090, 26], [-6090, 3760, 20], [-6560, 3700, 18]]) birds.push({ kind: 'crow', x, z, count, range: 70, gather: true })

writeFileSync(here('../../src/animalPlan.json'), `{\n "dogs": [\n${dogs.map((q) => '  ' + JSON.stringify(q)).join(',\n')}\n ],\n "cats": [\n${cats.map((q) => '  ' + JSON.stringify(q)).join(',\n')}\n ],\n "birds": [\n${birds.map((q) => '  ' + JSON.stringify(q)).join(',\n')}\n ]\n}\n`)
const near = (x, z, r) => dogs.filter((q) => hypot(q.x - x, q.z - z) < r).length
console.log(dogs.length, 'dogs,', named.length, 'with a name;', cats.length, 'cats;', birds.length, 'groups of birds with', birds.reduce((a, q) => a + q.count, 0))
console.log('within 300 m of Republic Square', near(-6080, 3790, 300), ' Northern Avenue', near(-6000, 3200, 300), ' Opera', near(-6000, 2700, 300), ' Cascade', near(-5960, 2450, 300))
