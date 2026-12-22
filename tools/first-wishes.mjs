// The first wishes in the city, written for the game before anybody else left
// one. Drafts and edits live in community/first-wishes.json. Only those with a
// "yes" go into the game. Edit them at /drafts while `npm run dev` runs, or by
// hand followed by `npm run wishes`.
import { readFileSync, writeFileSync } from 'node:fs'
import { nameLimit, placeLimit, readSpot, tidy, wishLimit } from '../src/wishLink.js'

const root = new URL('../', import.meta.url)
const drafts = new URL('community/first-wishes.json', root)
export const files = { pins: new URL('src/wishPins.json', root), words: new URL('public/notes/first.json', root) }

export const readDrafts = () => JSON.parse(readFileSync(drafts, 'utf8'))
export const rows = (list) => '[\n' + list.map((q) => '  ' + JSON.stringify(q)).join(',\n') + '\n]\n'
export const saveDrafts = (list) => writeFileSync(drafts, rows(list))

export function check(q) {
  const wrong = []
  const text = (key, limit) => {
    if (typeof q[key] !== 'string' || !q[key] || tidy(q[key], limit) !== q[key]) wrong.push(`${{ hy: 'the Armenian', en: 'the English', name: 'the name', place: 'the place' }[key]} needs 1 to ${limit} characters`)
  }
  if (!/^first-\d{1,3}$/.test(q.id)) wrong.push('id must look like first-1')
  text('hy', wishLimit)
  text('en', wishLimit)
  text('name', nameLimit)
  text('place', placeLimit)
  if (!readSpot(q.at)) wrong.push('at must be [x, z, turn, tilt]')
  if (!['hy', 'en'].includes(q.show)) wrong.push('show must be hy or en')
  if (!['new', 'yes', 'no'].includes(q.state)) wrong.push('state must be new, yes or no')
  return wrong
}
// The spots ship with the game. The words download when the first one is opened.
export function inGame(list) {
  const chosen = list.filter((q) => q.state === 'yes')
  return {
    pins: chosen.length ? rows(chosen.map((q) => [q.id, ...q.at])) : '[]\n',
    words: JSON.stringify(
      Object.fromEntries(
        chosen.map((q) => [q.id, { wish: q[q.show], also: q[q.show === 'hy' ? 'en' : 'hy'], name: q.name, place: q.place }]),
      ),
    ) + '\n',
  }
}
export function build(list = readDrafts()) {
  const made = inGame(list)
  writeFileSync(files.pins, made.pins)
  writeFileSync(files.words, made.words)
  return list.filter((q) => q.state === 'yes').length
}

if (process.argv[1] && import.meta.url === new URL('file://' + encodeURI(process.argv[1])).href) {
  const list = readDrafts()
  const problems = list.flatMap((q) => check(q).map((s) => q.id + ': ' + s))
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  console.log(`${build(list)} of ${list.length} first wishes are in the game`)
}
