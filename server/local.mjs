// Runs the wish server inside `npm run dev` and `npm run preview`. Wishes and the
// approval key stay in the .wishes folder on this computer, outside Git.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { join } from 'node:path'
import { readDrafts } from '../tools/first-wishes.mjs'
import { pretendAsk, pretendDoor, pretendKeys } from './pretend.mjs'
import { pretendPost, pretendToken } from './pretendPost.mjs'
import { wishServer } from './wishes.js'

export async function sqlite(file) {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(file)
  // Two copies of the game on this computer may share the file.
  db.exec('PRAGMA busy_timeout = 2000')
  return {
    all: async (sql, ...values) => db.prepare(sql).all(...values),
    run: async (sql, ...values) => Number(db.prepare(sql).run(...values).changes),
    close: () => db.close(),
  }
}
// A first message, unless it was refused.
export const first = (id, drafts = readDrafts) => {
  const q = id.startsWith('first-') && drafts().find((q) => q.id === id && q.state !== 'no')
  return q ? { wish: q[q.show], name: q.name, place: q.place } : null
}
export async function openLocal(dir = '.wishes') {
  mkdirSync(dir, { recursive: true })
  const file = join(dir, 'keys.json')
  if (!existsSync(file))
    writeFileSync(file, JSON.stringify({ key: randomBytes(18).toString('base64url'), salt: randomBytes(18).toString('base64url') }), { mode: 0o600 })
  const { key, salt } = JSON.parse(readFileSync(file, 'utf8'))
  const db = await sqlite(join(dir, 'wishes.db')),
    post = pretendPost({ key, db }),
    ask = (url, options) => (url.startsWith('https://api.telegram.org/') ? post.bot(url, options) : pretendAsk(url, options))
  return { key, handle: post.door(pretendDoor(wishServer({ db, key, salt, first, signIn: pretendKeys, telegram: pretendToken, mail: post.mail, ask }))) }
}
// While somebody works on the first wishes, the game on this computer shows all
// of them, except the refused ones. The published game has only those with a yes.
export function withDrafts(handle, drafts = readDrafts) {
  return async (request, path, ip) => {
    if (request.method !== 'GET' || (path && !/^first-\d+$/.test(path))) return handle(request, path, ip)
    const list = drafts().filter((q) => q.state !== 'no')
    const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
    if (!path) {
      const others = await handle(request, path, ip)
      return others.ok ? json([...list.map((q) => [q.id, ...q.at]), ...(await others.json())]) : others
    }
    const q = list.find((q) => q.id === path)
    if (!q) return json({ error: 'This message is not in the city.' }, 404)
    return json({ at: q.at, wish: q[q.show], also: q[q.show === 'hy' ? 'en' : 'hy'], name: q.name, place: q.place })
  }
}
// Node gives requests in its own form. Turn one into a web request and back.
export function middleware(open, under = '') {
  return async (req, res) => {
    const parts = []
    let size = 0
    for await (const part of req) if ((size += part.length) <= 420000) parts.push(part)
    const url = new URL(req.url, 'http://' + (req.headers.host || 'local'))
    const request = new Request(url, {
      method: req.method,
      headers: Object.entries(req.headers).filter(([k, v]) => typeof v === 'string' && !k.startsWith(':')),
      body: size && !['GET', 'HEAD'].includes(req.method) ? Buffer.concat(parts) : undefined,
    })
    const response = await (await open()).handle(request, under + url.pathname.slice(1), req.socket.remoteAddress)
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
  }
}
export function localWishes(dir) {
  let opened
  const open = () => (opened ??= openLocal(dir).then((q) => ({ ...q, handle: withDrafts(q.handle) })))
  const attach = (server) => {
    server.middlewares.use('/wishes', middleware(open))
    server.middlewares.use('/m', middleware(open, 'm/'))
    server.httpServer?.once('listening', () =>
      open().then(({ key }) => {
        const { port } = server.httpServer.address()
        console.log(`  Approve messages: http://localhost:${port}/wishes/approve#${key}\n  Pretend Telegram and email: http://localhost:${port}/wishes/pretend`)
      }),
    )
  }
  return { name: 'local-wishes', configureServer: attach, configurePreviewServer: attach }
}
