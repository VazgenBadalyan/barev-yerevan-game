// A page for looking through every highlight and writing down what to change.
// Only `npm run dev` has it. Comments stay in output/, outside the repository.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { readCards } from '../tools/cards.mjs'
import { reviewPage } from './reviewPage.js'

const file = 'output/highlight-comments.json'
const longest = 2000
export function comment(all, ids, id, text) {
  if (!ids.includes(id)) return { error: 'This highlight is not in the list.' }
  if (typeof text !== 'string' || text.length > longest) return { error: `Not saved: keep it under ${longest} letters.` }
  const next = { ...all }
  if (text.trim()) next[id] = text.trim()
  else delete next[id]
  return { next }
}
// What was done about earlier comments: { id: [comment, reply] }.
const answers = 'output/highlight-replies.json'
const read = (from = file) => (existsSync(from) ? JSON.parse(readFileSync(from, 'utf8')) : {})

export const highlightReview = () => ({
  name: 'highlight-review',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/drafts/highlights', async (req, res) => {
      const send = (status, type, body) => {
        res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
        res.end(body)
      }
      const json = (status, value) => send(status, 'application/json', JSON.stringify(value))
      const path = new URL(req.url, 'http://local').pathname.slice(1)
      if (req.method === 'GET' && !path) return send(200, 'text/html; charset=utf-8', reviewPage)
      const ids = readCards().map((q) => q.id)
      if (req.method === 'GET' && path === 'list') return json(200, { ids, comments: read(), replies: read(answers) })
      // Other websites cannot send this type without asking first.
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return json(404, { error: 'Nothing here' })
      let body = ''
      for await (const part of req) if (body.length < 20000) body += part
      try {
        const { next, error } = comment(read(), ids, path, JSON.parse(body).text)
        if (error) return json(400, { error })
        mkdirSync('output', { recursive: true })
        writeFileSync(file, JSON.stringify(next, null, 2) + '\n')
        json(200, { saved: true })
      } catch (error) {
        console.error(error)
        json(500, { error: 'It was not saved.' })
      }
    })
  },
})
