// `npm run dev` has no Telegram bot and sends no emails. What they would bring to the
// writer of a message is on one page of this computer instead: /wishes/pretend. Everything
// before that is the real code. A published site never has this file.
import { escape } from './messagePage.js'

export const pretendToken = '1234567:' + 'pretend'.repeat(5)
const you = 5,
  owner = 7
const friends = [
  ['Sona, Yerevan', 'We sat here until midnight, eating sunflower seeds'],
  ['Aram', 'Mine too ❤️'],
  ['Lilit, Paris', 'Es el em karotel'],
]

export function pretendPost({ key, db }) {
  const chat = [],
    inbox = []
  let secret = '',
    said = 0,
    answers = 0
  // What Telegram would answer.
  async function bot(url, options) {
    const method = url.split('/').at(-1)
    const q = typeof options.body === 'string' ? JSON.parse(options.body) : Object.fromEntries(options.body)
    if (method === 'setWebhook') secret = q.secret_token
    if (method === 'sendMessage' && String(q.chat_id) === String(you)) chat.push({ from: 'bot', text: q.text, see: q.reply_markup?.inline_keyboard[0][0] })
    return Response.json({ ok: true, result: method === 'getMe' ? { username: 'pretend_bot' } : { message_id: ++said } })
  }
  const mail = async (q) => void inbox.push(q)

  function page(start) {
    const press = (name, value, text) => `<form method="post" action="/wishes/pretend"><button name="${name}" value="${escape(value)}">${text}</button></form>`
    return new Response(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">${start ? '' : '<meta http-equiv="refresh" content="4">'}<title>Pretend phone</title>
<style>body{margin:0;padding:26px 20px 60px;background:#e9edf2;color:#17202b;font:16px/1.45 system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px;max-width:860px;margin:20px auto 0}header{max-width:860px;margin:auto}h1{margin:0;font-size:22px}h2{margin:0 0 12px;font-size:16px}p{margin:6px 0 14px;color:#4b5866}section{padding:18px;border-radius:18px;background:#fff}form{display:inline-block;margin:0 8px 8px 0}button{padding:11px 18px;border:0;border-radius:20px;background:#17202b;color:#fff;font:600 15px system-ui;cursor:pointer}.note{width:fit-content;max-width:88%;margin:0 0 10px;padding:10px 14px;border-radius:16px;background:#e5f3fd;white-space:pre-line;overflow-wrap:anywhere}.you{margin-left:auto;background:#d9f7c9}.note a{display:block;margin-top:10px;padding:9px;border-radius:10px;background:#29a9ea;color:#fff;text-align:center;text-decoration:none;font-weight:600}iframe{width:100%;height:330px;border:1px solid #dbe1e8;border-radius:12px;background:#fff}</style>
<header><h1>Pretend phone</h1><p>This page is only on your computer. It shows what the writer of a message would get.</p>${press('do', 'answer', 'Let somebody answer, and say yes to it')}</header>
<main><section><h2>Telegram</h2>${chat.map((q) => `<div class="note${q.from === 'you' ? ' you' : ''}">${escape(q.text)}${q.see ? `<a href="${escape(q.see.url)}" target="_blank">${escape(q.see.text)}</a>` : ''}</div>`).join('') || (start ? '' : '<p>Nothing yet.</p>')}
${start ? press('text', '/start ' + start, 'Start') : chat.length ? press('text', '/stop', '/stop') : ''}</section>
<section><h2>Email</h2>${[...inbox].reverse().map((q) => `<p><b>${escape(q.subject)}</b><br>to ${escape(q.to)}</p><iframe sandbox="allow-popups allow-popups-to-escape-sandbox" srcdoc="${escape(q.html.replace('<body', '<base target="_blank"><body'))}"></iframe>`).join('') || '<p>Nothing yet.</p>'}</section></main>`,
      { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
    )
  }

  // Shows this page, and points the link that would open Telegram at it.
  function door(handle) {
    const send = (method, path, body, headers = {}) => handle(new Request('http://localhost/wishes/' + path, { method, body: JSON.stringify(body), headers }), path, 'pretend')
    const hear = (text, id) => send('POST', 'telegram', { message: { message_id: 1, chat: { id, type: 'private' }, from: { id }, text } }, { 'x-telegram-bot-api-secret-token': secret })
    const decide = (path, body) => send('POST', 'approve/' + path, body, { authorization: 'Bearer ' + key })
    // The bot works only while the person who decides is connected to it.
    const connected = decide('telegram', { on: true })
      .then((r) => r.json())
      .then(({ link }) => hear('/start ' + link.split('=')[1], owner))
    // Somebody answers the newest message whose writer wants to hear about it.
    async function answer() {
      const [q] = await db.all('SELECT wish FROM listeners WHERE since > 0 ORDER BY since DESC LIMIT 1')
      if (!q) return
      const [name, words] = friends[answers++ % friends.length]
      await decide(q.wish, { state: 'shown' })
      const { id } = await (await send('POST', q.wish + '/comments', { name, words })).json()
      if (id) await decide(id, { state: 'shown' })
    }
    return async (request, path, ...rest) => {
      await connected
      const { origin, searchParams } = new URL(request.url)
      if (path === 'pretend') {
        if (request.method !== 'POST') return page(searchParams.get('start') || '')
        const sent = new URLSearchParams(await request.text())
        if (sent.get('do') === 'answer') await answer()
        const text = sent.get('text')
        if (text) {
          chat.push({ from: 'you', text: text.split(' ')[0] })
          await hear(text, you)
        }
        return new Response(null, { status: 303, headers: { location: '/wishes/pretend' } })
      }
      const response = await handle(request, path, ...rest)
      if (request.method !== 'POST' || !path.endsWith('/tell') || !response.ok) return response
      return new Response((await response.text()).replace('https://t.me/pretend_bot', origin + '/wishes/pretend'), response)
    }
  }
  return { bot, mail, door }
}
