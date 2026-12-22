// Serves the page for editing the first wishes. Only `npm run dev` has it.
import { build, check, readDrafts, saveDrafts } from '../tools/first-wishes.mjs'
import { draftsPage } from './draftsPage.js'

const editable = ['hy', 'en', 'name', 'show', 'state']
export function edit(list, id, change) {
  const q = list.find((o) => o.id === id)
  if (!q) return { error: 'This message is not in the list.' }
  const next = { ...q }
  for (const key of editable) if (typeof change?.[key] === 'string') next[key] = change[key].replace(/\s+/g, ' ').trim()
  const wrong = check(next)
  if (wrong.length) return { error: 'Not saved: ' + wrong.join(', ') + '.' }
  return { next: Object.assign(q, next) }
}
export const firstWishDrafts = () => ({
  name: 'first-wish-drafts',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/drafts', async (req, res) => {
      const send = (status, type, body) => {
        res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
        res.end(body)
      }
      const json = (status, value) => send(status, 'application/json', JSON.stringify(value))
      const path = new URL(req.url, 'http://local').pathname.slice(1)
      if (req.method === 'GET' && !path) return send(200, 'text/html; charset=utf-8', draftsPage)
      if (req.method === 'GET' && path === 'list') return json(200, readDrafts())
      // Other websites cannot send this type without asking first.
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return json(404, { error: 'Nothing here' })
      let text = ''
      for await (const part of req) if (text.length < 5000) text += part
      try {
        const list = readDrafts()
        const { next, error } = edit(list, path, JSON.parse(text))
        if (error) return json(400, { error })
        saveDrafts(list)
        build(list)
        json(200, next)
      } catch (error) {
        console.error(error)
        json(500, { error: 'It was not saved.' })
      }
    })
  },
})
