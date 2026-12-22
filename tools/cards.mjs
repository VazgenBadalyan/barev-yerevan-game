// Check every file in public/cards and rebuild the short list of spots that
// ships with the game. Run `npm run cards` after adding or editing a card.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { isFree } from '../src/photoLicense.js'

const year = 2026 // storyYear in src/cityCards.js

export const folder = new URL('../public/cards/', import.meta.url)
const list = new URL('../src/cardPins.json', import.meta.url)

export function check(id, q) {
  const wrong = []
  const text = (key, limit) => {
    const v = q[key]
    if (typeof v !== 'string' || !v.trim() || v !== v.trim()) wrong.push(key + ' is missing')
    else if (v.length > limit) wrong.push(`${key} has ${v.length} characters, the limit is ${limit}`)
    else if (/[<>*_\n]/.test(v)) wrong.push(key + ' must be plain words')
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 48) wrong.push('use small letters, numbers and dashes in the file name')
  text('title', 44)
  text('place', 40)
  text('when', 24)
  if (!String(q.when).endsWith(String(year))) wrong.push('when must end with ' + year)
  text('text', 240)
  if (!Array.isArray(q.sources) || !q.sources.length || !q.sources.every((s) => /^https:\/\/\S+$/.test(s)))
    wrong.push('add at least one https source')
  if (q.language !== undefined) text('language', 20)
  if (q.more !== undefined) text('more', 24)
  if (q.photo !== undefined) {
    const { about, by, license, link, size, ...rest } = q.photo
    if (![about, by].every((s) => typeof s === 'string' && s.trim() && s.length <= 90 && !/[<>\n]/.test(s))) wrong.push('photo needs about and by')
    // An old year under a highlight of this year reads like a mistake.
    if ((String(about).match(/\b\d{4}\b/g) || []).some((n) => +n !== year)) wrong.push('photo about must not name another year')
    if (!isFree(license)) wrong.push('photo needs a free licence: Public domain, CC0, CC BY or CC BY-SA with its version')
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+$/.test(link)) wrong.push('photo needs its Wikimedia Commons page')
    if (!Array.isArray(size) || size.length !== 2 || !size.every((n) => Number.isInteger(n) && n > 0)) wrong.push('photo needs its size in pixels')
    if (Object.keys(rest).length) wrong.push('unknown photo ' + Object.keys(rest).join(', '))
    if (!existsSync(new URL(`../public/photos/${id}.jpg`, import.meta.url))) wrong.push(`public/photos/${id}.jpg is missing`)
  }
  // A picture that stays on its publisher's site: shown from there, with credit.
  if (q.press !== undefined) {
    const { src, about, by, link, size, ...rest } = q.press
    if (q.photo) wrong.push('use photo or press, not both')
    if (![about, by].every((s) => typeof s === 'string' && s.trim() && s.length <= 90 && !/[<>\n]/.test(s))) wrong.push('press needs about and by')
    if ((String(about).match(/\b\d{4}\b/g) || []).some((n) => +n !== year)) wrong.push('press about must not name another year')
    if (![src, link].every((s) => /^https:\/\/\S+$/.test(s))) wrong.push('press needs https addresses in src and link')
    if (!Array.isArray(size) || size.length !== 2 || !size.every((n) => Number.isInteger(n) && n > 0)) wrong.push('press needs its size in pixels')
    if (Object.keys(rest).length) wrong.push('unknown press ' + Object.keys(rest).join(', '))
  }
  if (q.video !== undefined) {
    const { id: film, by, play = 'Play', ...rest } = q.video
    if (!q.photo && !q.press) wrong.push('a video needs a picture to start from')
    if (!/^[\w-]{11}$/.test(film)) wrong.push('video needs its YouTube id')
    if (![by, play].every((s) => typeof s === 'string' && s.trim() && !/[<>\n]/.test(s)) || by.length > 60 || play.length > 24) wrong.push('video needs by, and play is at most 24 letters')
    if (Object.keys(rest).length) wrong.push('unknown video ' + Object.keys(rest).join(', '))
  }
  const at = q.at
  if (!Array.isArray(at) || at.length < 4 || at.length > 5 || !at.every(Number.isFinite))
    wrong.push('at must be [x, z, turn, tilt] in the game, in degrees')
  const extra = Object.keys(q).filter((k) => !['title', 'place', 'when', 'text', 'sources', 'more', 'language', 'photo', 'press', 'video', 'at'].includes(k))
  if (extra.length) wrong.push('unknown ' + extra.join(', '))
  return wrong
}
export function readCards() {
  return readdirSync(folder)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ id: f.slice(0, -5), ...JSON.parse(readFileSync(new URL(f, folder), 'utf8')) }))
}
export const pinList = (cards) => '[\n' + cards.map((q) => '  ' + JSON.stringify([q.id, ...q.at])).join(',\n') + '\n]\n'

if (process.argv[1] && import.meta.url === new URL('file://' + encodeURI(process.argv[1])).href) {
  const cards = readCards()
  const problems = cards.flatMap(({ id, ...q }) => check(id, q).map((s) => id + ': ' + s))
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  writeFileSync(list, pinList(cards))
  console.log(cards.length + ' highlights listed in src/cardPins.json')
}
