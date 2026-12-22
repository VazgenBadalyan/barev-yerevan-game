// While the game runs with `npm run dev`, `await test.wishes.covers()` in the
// browser console takes each card's chat picture and saves it in web/cards.
import { mkdirSync, writeFileSync } from 'node:fs'

export const cardCovers = () => ({
  name: 'card-covers',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/card-cover', (req, res) => {
      const id = req.url.slice(1)
      const end = (code) => {
        res.statusCode = code
        res.end()
      }
      if (req.method !== 'POST' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return end(400)
      const parts = []
      let size = 0
      req.on('data', (part) => {
        size += part.length
        if (size > 1e6) req.destroy()
        else parts.push(part)
      })
      req.on('end', () => {
        const file = Buffer.concat(parts)
        // JPEG files start with these bytes.
        if (file.readUInt16BE?.(0) !== 0xffd8) return end(400)
        mkdirSync('web/cards', { recursive: true })
        writeFileSync('web/cards/' + id + '.jpg', file)
        end(204)
      })
    })
  },
})
