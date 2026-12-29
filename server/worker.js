// The same wish server on Cloudflare Workers with a D1 database. See WISHES.md.
import { cloudMail } from './answerNotes.js'
import { wishServer } from './wishes.js'
import firstWords from '../public/notes/first.json' with { type: 'json' }

let handle
function connect(env) {
  return handle ??= wishServer({
    key: env.APPROVE_KEY,
    salt: env.SALT,
    telegram: env.TELEGRAM_TOKEN,
    signIn: {
      google: { id: env.GOOGLE_ID, secret: env.GOOGLE_SECRET },
      telegram: { id: env.TELEGRAM_ID, secret: env.TELEGRAM_SECRET },
    },
    mail: cloudMail(env),
    counts: env.COUNTING_HOST && { host: env.COUNTING_HOST, key: env.COUNTING_KEY },
    first: (id) => (Object.hasOwn(firstWords, id) ? firstWords[id] : null),
    db: {
      all: async (sql, ...values) => (await env.DB.prepare(sql).bind(...values).all()).results,
      run: async (sql, ...values) => (await env.DB.prepare(sql).bind(...values).run()).meta.changes,
    },
  })
}
export default {
  async scheduled(_controller, env) {
    if ((env.TELEGRAM_TOKEN || cloudMail(env)) && env.SALT && env.APPROVE_KEY) await connect(env).retryRemovals()
  },
  fetch(request, env, context) {
    if (!env.SALT || !env.APPROVE_KEY || env.APPROVE_KEY.length < 16)
      return new Response('Message service is being configured', { status: 503 })
    // /wishes is for the game, and /m/w_… is the page of one message.
    const path = new URL(request.url).pathname.replace(/^\/(wishes\/?)?/, '')
    return connect(env)(request, path, request.headers.get('cf-connecting-ip') || '', (work) => context.waitUntil(work))
  },
}
