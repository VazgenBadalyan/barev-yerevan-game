// Reading and correcting the game's other languages on this computer:
// /drafts/armenian. Saves to public/words as you type. Only `npm run dev` has it.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { translationsPage } from './translationsPage.js'

const languages = { armenian: 'hy', russian: 'ru' }
const file = (lang) => 'public/words/' + lang + '.json'
// The parts the game fills in must stay: {} is a number, {place} some words.
const names = (line) => (line.match(/\{[a-z]+\}/g) || []).sort().join()
const numbers = (line) => (line.match(/\{\d*\}/g) || []).length
export function correct(words, change) {
  if (typeof change?.ready === 'boolean') return { ...words, ready: change.ready }
  const part = words.parts[change?.part]
  if (!part) return { error: 'This part is not in the list.' }
  if (typeof change.read === 'boolean') part.read = change.read
  else {
    const { en, to } = change
    if (!Object.hasOwn(part.lines, en) || typeof to !== 'string') return { error: 'This line is not in the list.' }
    const line = to.replace(/\s+/g, ' ').trim()
    if (line && (names(line) !== names(en) || numbers(line) !== numbers(en)))
      return { error: 'Not saved. Keep every { } from the English line: the game puts a number or a name there.' }
    part.lines[en] = line
  }
  return words
}
export const translations = () => ({
  name: 'translations',
  apply: 'serve',
  configureServer(server) {
    for (const [name, lang] of Object.entries(languages))
      server.middlewares.use('/drafts/' + name, async (req, res, next) => {
        if (!existsSync(file(lang))) return next()
        const send = (status, type, body) => {
          res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
          res.end(body)
        }
        const read = () => JSON.parse(readFileSync(file(lang), 'utf8'))
        const path = new URL(req.url, 'http://local').pathname
        if (req.method === 'GET' && path === '/') return send(200, 'text/html; charset=utf-8', translationsPage(name, lang))
        if (req.method === 'GET' && path === '/list') return send(200, 'application/json', JSON.stringify(read()))
        const answer = (status, value) => send(status, 'application/json', JSON.stringify(value))
        // Other websites cannot send this type without asking first.
        if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return answer(404, { error: 'Nothing here' })
        let text = ''
        for await (const part of req) if (text.length < 9000) text += part
        try {
          const words = correct(read(), JSON.parse(text))
          if (words.error) return answer(400, words)
          writeFileSync(file(lang) + '.new', JSON.stringify(words, null, 1) + '\n')
          renameSync(file(lang) + '.new', file(lang))
          answer(200, {})
        } catch (error) {
          console.error(error)
          answer(500, { error: 'It was not saved.' })
        }
      })
  },
})
