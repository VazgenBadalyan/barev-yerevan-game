// The same wish server on Cloudflare Workers with a D1 database. See WISHES.md.
import { wishServer } from './wishes.js'
import firstWords from '../public/notes/first.json' with { type: 'json' }

let handle
export default {
  fetch(request, env, context) {
    if (!env.SALT || !env.APPROVE_KEY || env.APPROVE_KEY.length < 16)
      return new Response('Message service is being configured', { status: 503 })
    handle ??= wishServer({
      key: env.APPROVE_KEY,
      salt: env.SALT,
      telegram: env.TELEGRAM_TOKEN,
      counts: env.COUNTING_HOST && { host: env.COUNTING_HOST, key: env.COUNTING_KEY },
      first: (id) => (Object.hasOwn(firstWords, id) ? firstWords[id].wish : ''),
      db: {
        all: async (sql, ...values) => (await env.DB.prepare(sql).bind(...values).all()).results,
        run: async (sql, ...values) => (await env.DB.prepare(sql).bind(...values).run()).meta.changes,
      },
    })
    // /wishes is for the game, and /m/w_… is the page of one message.
    const path = new URL(request.url).pathname.replace(/^\/(wishes\/?)?/, '')
    return handle(request, path, request.headers.get('cf-connecting-ip') || '', (work) => context.waitUntil(work))
  },
}
