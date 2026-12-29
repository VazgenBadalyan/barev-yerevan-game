import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { wishServer, limits } from '../server/wishes.js'
import { cloudMail, noteLimits } from '../server/answerNotes.js'
import { sqlite } from '../server/local.mjs'
import { cityWishes } from '../src/cityWishes.js'
import { translator } from '../src/words.js'

const key = 'a-key-only-for-this-test',
  token = '12345:only-for-this-test',
  home = 'https://city.example',
  at = [-6154, 3770.4, 45.8, 5.7],
  owner = 77,
  ani = 5
const writer = 'a'.repeat(20),
  friend = 'b'.repeat(20)

async function city({ bot = token, post = true } = {}) {
  const clock = { now: 1798000000000 },
    db = await sqlite(':memory:'),
    calls = [],
    mails = [],
    work = [],
    trouble = { chat: null, mail: null }
  let questions = 0
  const counted = Object.fromEntries(['all', 'run'].map((name) => [name, (...q) => (questions++, db[name](...q))]))
  const ask = async (url, { body }) => {
    const method = url.split('/').at(-1),
      sent = JSON.parse(body),
      error = await trouble.chat?.(method, sent)
    if (error) return Response.json({ ok: false, error_code: error, description: 'Bad' })
    calls.push([method, sent])
    return Response.json({ ok: true, result: method === 'getMe' ? { username: 'city_bot' } : { message_id: calls.length } })
  }
  const mail = async (q) => {
    if (trouble.mail) throw Object.assign(new Error('no'), { code: trouble.mail })
    mails.push(q)
  }
  const handle = wishServer({ db: counted, key, salt: 'salt', now: () => clock.now, telegram: bot, mail: post ? mail : null, ask })
  const raw = async (method, path, { body, ip = '10.0.0.1', headers = {} } = {}) => {
    questions = 0
    const r = await handle(new Request(home + '/wishes/' + path, { method, body: body && (typeof body === 'string' ? body : JSON.stringify(body)), headers }), path.split('?')[0], ip, (q) => work.push(q))
    await Promise.all(work.splice(0))
    return r
  }
  const http = async (...q) => {
    const r = await raw(...q)
    return { status: r.status, body: await r.json(), questions }
  }
  const admin = (method, path, body) => http(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + key } })
  const hear = (update) => http('POST', 'telegram', { body: update, headers: { 'x-telegram-bot-api-secret-token': calls.findLast(([m]) => m === 'setWebhook')[1].secret_token } })
  const write = (text, id = ani, type = 'private', lang = 'en') => hear({ message: { message_id: 1, chat: { id, type }, from: { id, language_code: lang }, text } })
  const connect = async () => write('/start ' + (await admin('POST', 'telegram', { on: true })).body.link.split('=')[1], owner)
  const yes = (id) => admin('POST', id, { state: 'shown' })
  // Ani leaves a message, and it is in the city.
  const leave = async (wish = 'Papik used to bring me here') => {
    const { id, lock } = (await http('POST', '', { body: { wish, name: 'Ani', place: 'Paris', at, me: writer } })).body
    await yes(id)
    return { id, lock, tell: (method, body, own = lock) => http(method, id + '/tell', { body, headers: { 'x-wish-lock': own } }) }
  }
  const answer = async (id, words, more = {}) => {
    const q = (await http('POST', id + '/comments', { body: { words, name: 'Sona', me: friend, ...more }, ip: '10.0.0.2' })).body
    return { ...q, decided: await yes(q.id) }
  }
  const to = (id) => calls.filter(([m, q]) => m === 'sendMessage' && String(q.chat_id) === String(id)).map(([, q]) => q)
  const start = async (q, id = ani) => {
    const { link } = (await q.tell('POST', { way: 'telegram', me: writer, lang: 'en' })).body
    await write('/start ' + link.split('start=')[1], id)
    return link
  }
  if (bot) await connect()
  return { clock, db, calls, mails, trouble, handle, raw, http, admin, write, yes, leave, answer, to, start, press: (data, message_id = 1) => hear({ callback_query: { id: 'q', data, message: { message_id, chat: { id: owner } } } }) }
}
const place = (url) => url.slice((home + '/wishes/').length)
const linkIn = (mail) => place(/https:\S+\/wishes\/tell\/\S+/.exec(mail.text)[0])

test('Somebody who asked hears about an answer in Telegram, once', async () => {
  const { leave, answer, start, to, yes, admin } = await city()
  const mine = await leave()
  assert.deepEqual((await mine.tell('GET')).body, { ways: ['telegram', 'email'], on: [], waits: [] })
  const link = await start(mine)
  assert.match(link, /^https:\/\/t\.me\/city_bot\?start=w_[0-9a-z]{10}-[0-9a-f]{24}$/)
  assert.ok(link.split('start=')[1].length <= 64)
  assert.match(to(ani)[0].text, /^You’ll hear from me here/)
  assert.deepEqual((await mine.tell('GET')).body.on, ['telegram'])
  // Asking again changes nothing for somebody who hears already.
  assert.deepEqual((await mine.tell('POST', { way: 'telegram' })).body, { on: true })
  const { id } = await answer(mine.id, 'We sat here until midnight')
  assert.equal(to(ani).length, 2)
  const note = to(ani)[1]
  assert.equal(note.text, 'Somebody answered your message\n“Papik used to bring me here”\n\nWe sat here until midnight\nSona\n\n/stop ends these notes.')
  assert.equal(note.text.slice(note.entities[0].offset, note.entities[0].offset + note.entities[0].length), 'We sat here until midnight')
  assert.equal(note.reply_markup.inline_keyboard[0][0].url, home + '/m/' + mine.id)
  await admin('POST', id, { state: 'refused' })
  await yes(id)
  assert.equal(to(ani).length, 2)
})

test('Nobody hears anything without asking, before the yes, or about their own answer', async () => {
  const { leave, answer, start, to, http, admin, mails } = await city()
  const quiet = await leave('Nobody asked here')
  await answer(quiet.id, 'Hello')
  assert.equal(to(ani).length, 0)
  const mine = await leave()
  await start(mine)
  const waits = (await http('POST', mine.id + '/comments', { body: { words: 'Still waits', me: friend } })).body
  assert.equal(to(ani).length, 1)
  await admin('POST', waits.id, { state: 'refused' })
  assert.equal(to(ani).length, 1)
  await answer(mine.id, 'I forgot to say', { me: writer })
  assert.equal(to(ani).length, 1)
  await answer(quiet.id, 'Hello again')
  assert.equal(to(ani).length, 1)
  assert.deepEqual(mails, [])
})

test('A yes in the Telegram chat of the owner sends the note too', async () => {
  const { leave, start, to, http, press } = await city()
  const mine = await leave()
  await start(mine)
  const { id } = (await http('POST', mine.id + '/comments', { body: { words: 'barev', me: friend } })).body
  await press('shown:' + id)
  assert.match(to(ani).at(-1).text, /barev\n\n\/stop/)
})

test('An answer waits until its message is in the city too', async () => {
  const { leave, answer, start, to, admin, yes } = await city()
  const mine = await leave()
  await start(mine)
  await admin('POST', mine.id, { state: 'waiting' })
  await answer(mine.id, 'From a link')
  assert.equal(to(ani).length, 1)
  await yes(mine.id)
  assert.match(to(ani).at(-1).text, /From a link/)
})

test('Only the writer can ask, and only for a real message', async () => {
  const { leave, http } = await city()
  const mine = await leave()
  for (const method of ['GET', 'POST', 'DELETE'])
    for (const lock of ['', 'wrong', mine.id]) assert.equal((await mine.tell(method, method === 'POST' ? { way: 'telegram' } : undefined, lock)).status, 404)
  assert.equal((await http('GET', 'first-1/tell')).status, 404)
  for (const way of ['', 'sms', 'constructor', null]) assert.equal((await mine.tell('POST', { way })).status, 404)
})

test('A link works for one person and one day, and the bot stays silent for everybody else', async () => {
  const { leave, answer, to, write, clock } = await city()
  const mine = await leave()
  const ask = async () => (await mine.tell('POST', { way: 'telegram', lang: 'ru' })).body.link.split('start=')[1]
  const first = await ask(),
    second = await ask()
  assert.notEqual(first, second)
  await write('/start ' + first)
  assert.match(to(ani).at(-1).text, /^This link doesn’t work/)
  await write('/start ' + second, ani, 'group')
  await write('/start ' + mine.id + '-' + '0'.repeat(24), 6, 'private', 'hy')
  assert.match(to(6).at(-1).text, /^Այս հղումն/)
  clock.now += noteLimits.link + 1
  await write('/start ' + second)
  assert.match(to(ani).at(-1).text, /^This link doesn’t work/)
  const third = await ask()
  await write('/start ' + third)
  assert.match(to(ani).at(-1).text, /^Напишу сюда/)
  // Somebody else with the same link gets nothing, and Ani keeps hers.
  await write('/start ' + third, 6)
  assert.match(to(6).at(-1).text, /^This link doesn’t work/)
  await answer(mine.id, 'barev')
  assert.match(to(ani).at(-1).text, /^На твою записку ответили\n«Papik/)
  const before = to(9).length
  for (const text of ['hello', '/start', '/stop', '/waiting']) await write(text, 9)
  assert.equal(to(9).length, before)
})

test('Stop works in Telegram and in the game', async () => {
  const { leave, answer, start, to, write } = await city()
  const mine = await leave(),
    other = await leave('Second')
  await start(mine)
  await start(other)
  await write('/stop')
  assert.equal(to(ani).at(-1).text, 'Done. No more notes about answers.')
  const said = to(ani).length
  await answer(mine.id, 'one')
  await answer(other.id, 'two')
  await write('/stop')
  assert.equal(to(ani).length, said)
  await start(mine)
  assert.deepEqual((await mine.tell('DELETE')).body, { stopped: true })
  assert.deepEqual((await mine.tell('DELETE')).body, { stopped: false })
  await answer(mine.id, 'three')
  assert.equal(to(ani).length, said + 1)
})

test('The owner can hear about answers too, and keeps the approval commands', async () => {
  const { leave, answer, start, to, write } = await city()
  const mine = await leave()
  await start(mine, owner)
  await answer(mine.id, 'barev')
  assert.ok(to(owner).some((q) => /^Somebody answered/.test(q.text)))
  await write('/waiting', owner)
  assert.equal(to(owner).at(-1).text, 'Nothing is waiting.')
  await write('/stop', owner)
  assert.match(to(owner).at(-1).text, /^Done/)
  await write('/stop', owner)
  assert.match(to(owner).at(-1).text, /^New messages come here/)
})

test('An email needs one press before anything comes, and every email can stop them', async () => {
  const { leave, answer, mails, raw } = await city()
  const mine = await leave('Buy <b>gold</b>')
  assert.equal((await mine.tell('POST', { way: 'email', email: 'not an email' })).status, 400)
  assert.deepEqual((await mine.tell('POST', { way: 'email', email: ' ani@example.com ', lang: 'en', me: writer })).body, { sent: true })
  assert.equal(mails.length, 1)
  assert.equal(mails[0].to, 'ani@example.com')
  // The address may be a stranger's, so the first email carries no words of a visitor.
  assert.ok(!/gold/.test(JSON.stringify(mails[0])))
  assert.deepEqual((await mine.tell('GET')).body, { ways: ['telegram', 'email'], on: [], waits: ['email'] })
  await answer(mine.id, 'too early')
  assert.equal(mails.length, 1)
  const path = linkIn(mails[0])
  // A mail app that looks at the link changes nothing.
  assert.match(await (await raw('GET', path)).text(), /Yes, write to me/)
  assert.deepEqual((await mine.tell('GET')).body.on, [])
  const page = await raw('POST', path, { body: 'do=yes' })
  assert.match(await page.text(), /We’ll write when/)
  assert.match(page.headers.get('content-security-policy'), /default-src 'none'/)
  assert.deepEqual((await mine.tell('GET')).body.on, ['email'])
  await answer(mine.id, 'A <i>friend</i>')
  assert.equal(mails.length, 2)
  assert.match(mails[1].html, /Buy &#60;b&#62;gold/)
  assert.match(mails[1].html, /A &#60;i&#62;friend/)
  assert.match(mails[1].text, new RegExp(home + '/m/' + mine.id))
  assert.equal(place(mails[1].stop), path)
  // The button of the mail app itself.
  await raw('POST', path, { body: 'List-Unsubscribe=One-Click' })
  await answer(mine.id, 'after')
  assert.equal(mails.length, 2)
  assert.match(await (await raw('GET', path)).text(), /doesn’t work any more/)
})

test('Nobody can fill a stranger’s inbox', async () => {
  const { leave, mails } = await city()
  let last
  for (let n = 0; n < 5; n++) {
    const mine = await leave('Message ' + n)
    last = await mine.tell('POST', { way: 'email', email: n % 2 ? 'Ani@example.com' : 'ani@example.com' })
  }
  assert.equal(mails.length, noteLimits.asks)
  assert.equal(last.status, 429)
  const mine = await leave()
  for (let n = 0; n < limits.emailsPerPerson + 3; n++) last = await mine.tell('POST', { way: 'email', email: `n${n}@example.com` })
  assert.equal(last.status, 429)
  assert.equal(mails.length, limits.emailsPerPerson)
})

test('A popular message sends a few notes a day', async () => {
  const { leave, answer, start, to, clock } = await city()
  const mine = await leave()
  await start(mine)
  for (let n = 0; n < noteLimits.perDay + 3; n++) await answer(mine.id, 'Answer ' + n)
  assert.equal(to(ani).length, 1 + noteLimits.perDay)
  clock.now += 86400000
  await answer(mine.id, 'Next day')
  assert.equal(to(ani).length, 2 + noteLimits.perDay)
})

test('What fails is tried again by the timer, and not for ever', async () => {
  const { leave, answer, start, to, trouble, handle, clock, db } = await city()
  const mine = await leave()
  await start(mine)
  trouble.chat = (method, q) => method === 'sendMessage' && String(q.chat_id) === String(ani) && 429
  const { decided } = await answer(mine.id, 'barev')
  assert.equal(decided.status, 200)
  await handle.retryRemovals()
  assert.equal(to(ani).length, 1)
  trouble.chat = null
  // Too soon for another try.
  await handle.retryRemovals()
  assert.equal(to(ani).length, 1)
  clock.now += noteLimits.lease
  await handle.retryRemovals()
  await handle.retryRemovals()
  assert.equal(to(ani).length, 2)
  trouble.chat = (method, q) => method === 'sendMessage' && String(q.chat_id) === String(ani) && 500
  await answer(mine.id, 'lost')
  let tries = 0
  trouble.chat = (method, q) => method === 'sendMessage' && String(q.chat_id) === String(ani) && ++tries && 500
  for (let n = 0; n < 3 * 288; n++) {
    clock.now += 300000
    await handle.retryRemovals()
  }
  assert.ok(tries > 3 && tries < 15, tries + ' tries')
  assert.equal((await db.all('SELECT * FROM listeners')).length, 1)
})

test('Somebody who blocked the bot is forgotten, and an email that does not go out is not kept', async () => {
  const { leave, answer, start, trouble, db, mails, raw } = await city()
  const mine = await leave()
  await start(mine)
  trouble.chat = (method, q) => method === 'sendMessage' && String(q.chat_id) === String(ani) && 403
  await answer(mine.id, 'barev')
  assert.deepEqual(await db.all('SELECT * FROM listeners'), [])
  trouble.mail = 'E_INTERNAL_SERVER_ERROR'
  assert.equal((await mine.tell('POST', { way: 'email', email: 'ani@example.com' })).status, 503)
  assert.deepEqual(await db.all('SELECT * FROM listeners'), [])
  trouble.mail = null
  await mine.tell('POST', { way: 'email', email: 'ani@example.com' })
  await raw('POST', linkIn(mails[0]), { body: 'do=yes' })
  trouble.mail = 'E_RECIPIENT_SUPPRESSED'
  await answer(mine.id, 'barev')
  assert.deepEqual(await db.all('SELECT * FROM listeners'), [])
})

test('Everything goes with the message, and what nobody confirmed goes after a day', async () => {
  const { leave, answer, start, db, http, clock } = await city()
  const mine = await leave()
  await start(mine)
  await answer(mine.id, 'barev')
  await http('DELETE', mine.id, { headers: { 'x-wish-lock': mine.lock } })
  assert.deepEqual(await db.all('SELECT * FROM listeners'), [])
  const other = await leave('Second')
  assert.deepEqual(await db.all('SELECT * FROM answer_notes'), [])
  await other.tell('POST', { way: 'email', email: 'ani@example.com' })
  clock.now += noteLimits.link + 1
  await leave('Third')
  assert.deepEqual(await db.all('SELECT * FROM listeners'), [])
  // Only a code of the address stays for the limit, and that goes too.
  assert.ok(!JSON.stringify(await db.all('SELECT * FROM signups')).includes('ani@'))
  clock.now += 2 * 86400000
  await leave('Fourth')
  assert.deepEqual(await db.all('SELECT * FROM signups'), [])
})

test('Without a bot and without emails there is nothing to ask for', async () => {
  const none = await city({ bot: '', post: false }),
    quiet = await none.leave()
  assert.equal((await quiet.tell('GET')).status, 404)
  assert.deepEqual(await none.db.all("SELECT name FROM sqlite_master WHERE name IN ('listeners', 'answer_notes')"), [])
  await none.handle.retryRemovals()
  const post = await city({ bot: '' }),
    mine = await post.leave()
  assert.deepEqual((await mine.tell('GET')).body.ways, ['email'])
  await mine.tell('POST', { way: 'email', email: 'ani@example.com' })
  await post.raw('POST', linkIn(post.mails[0]), { body: 'do=yes' })
  await post.answer(mine.id, 'barev')
  assert.equal(post.mails.length, 2)
  assert.deepEqual((await (await city({ post: false })).leave().then((q) => q.tell('GET'))).body.ways, ['telegram'])
})

test('A yes stays far below the 50 questions a free host allows', async () => {
  const { leave, answer, start, mails, raw } = await city()
  const mine = await leave()
  await start(mine)
  await mine.tell('POST', { way: 'email', email: 'ani@example.com' })
  await raw('POST', linkIn(mails[0]), { body: 'do=yes' })
  const { decided } = await answer(mine.id, 'barev')
  assert.equal(mails.length, 2)
  assert.ok(decided.questions < 25, decided.questions + ' questions')
})

test('Cloudflare gets a sender and a way to stop, and no email without both settings', async () => {
  const sent = []
  const EMAIL = { send: async (q) => sent.push(q) }
  assert.equal(cloudMail({ EMAIL }), null)
  assert.equal(cloudMail({ MAIL_FROM: 'a@city.example' }), null)
  await cloudMail({ EMAIL, MAIL_FROM: 'a@city.example' })({ to: 'b@x.am', subject: 's', text: 't', html: 'h', stop: 'https://city.example/wishes/tell/x' })
  assert.deepEqual(sent, [{ to: 'b@x.am', subject: 's', text: 't', html: 'h', from: { email: 'a@city.example', name: 'Barev, Yerevan!' }, headers: { 'List-Unsubscribe': '<https://city.example/wishes/tell/x>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }])
})

test('The game says all of it in Armenian and Russian', () => {
  const said = [
    ...['Tell me when somebody answers', 'Where should we tell you?', 'Email', 'Open Telegram', 'Press Start in Telegram, and you’re done.', 'Choose again', 'Your email'],
    ...['Only about answers to this message. You can stop any time.', 'Check your email and press the button in it.', 'Turn it off'],
    ...['Telegram will tell you when somebody answers.', 'You’ll get an email when somebody answers.'],
  ]
  const game = readFileSync('src/tellMe.js', 'utf8'),
    server = readFileSync('server/answerNotes.js', 'utf8') + readFileSync('server/wishes.js', 'utf8').match(/async function spend[^]+?\n  }\n/)[0]
  for (const line of said) assert.ok(game.includes(line), line)
  const errors = [...server.matchAll(/error: '([^']+)'/g)].map((q) => q[1])
  assert.ok(errors.length > 4)
  for (const lang of ['hy', 'ru']) {
    const t = translator(Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)))
    for (const line of [...said, ...errors]) assert.ok(t(line) && t(line) !== line, lang + ': ' + line)
  }
})

test('The game asks for its own message only, and shows the lock to nobody else', async () => {
  const asked = [],
    city = cityWishes(async (url, options) => (asked.push([options.method || 'GET', url, options.headers?.['x-wish-lock'], options.body]), Response.json({ ways: [], on: [], waits: [] })), [])
  globalThis.location = { href: 'https://city.example/play', origin: 'https://city.example' }
  await city.open('/wishes')
  asked.length = 0
  await city.listeners('w_aaaaaaaaaa', 'secret')
  await city.listen('w_aaaaaaaaaa', 'secret', { way: 'telegram', lang: 'hy' })
  await city.hush('w_aaaaaaaaaa', 'secret')
  assert.deepEqual(asked, [
    ['GET', '/wishes/w_aaaaaaaaaa/tell', 'secret', undefined],
    ['POST', '/wishes/w_aaaaaaaaaa/tell', 'secret', '{"way":"telegram","lang":"hy"}'],
    ['DELETE', '/wishes/w_aaaaaaaaaa/tell', 'secret', undefined],
  ])
  // The counts never hear an address or a message.
  assert.deepEqual(readFileSync('src/tellMe.js', 'utf8').match(/tally\(.+\)/g), ["tally('answer notes on', { way: news.on[0] })"])
})

test('While the bot is disconnected nobody gets notes they cannot stop', async () => {
  const { leave, answer, start, to, admin, mails, raw, write } = await city()
  const mine = await leave()
  await start(mine)
  await mine.tell('POST', { way: 'email', email: 'ani@example.com' })
  await raw('POST', linkIn(mails[0]), { body: 'do=yes' })
  await admin('POST', 'telegram', { on: false })
  await answer(mine.id, 'barev')
  assert.equal(to(ani).length, 1)
  assert.equal(mails.length, 2)
  // Back within two days, the note still comes, and /stop works again.
  await write('/start ' + (await admin('POST', 'telegram', { on: true })).body.link.split('=')[1], owner)
  assert.match(to(ani).at(-1).text, /barev/)
  assert.equal(mails.length, 2)
})

test('An email that failed does not count', async () => {
  const { leave, trouble, mails, db } = await city()
  const mine = await leave()
  trouble.mail = 'E_INTERNAL_SERVER_ERROR'
  for (let n = 0; n < noteLimits.asks + 2; n++) assert.equal((await mine.tell('POST', { way: 'email', email: 'ani@example.com' })).status, 503)
  assert.deepEqual(await db.all('SELECT * FROM signups'), [])
  trouble.mail = null
  assert.deepEqual((await mine.tell('POST', { way: 'email', email: 'ani@example.com' })).body, { sent: true })
  assert.equal(mails.length, 1)
})

test('One confirmed address is enough for all messages of the same browser, and only for that one', async () => {
  const { leave, answer, mails, raw } = await city()
  const first = await leave('First')
  await first.tell('POST', { way: 'email', email: 'ani@example.com', me: writer })
  // Not confirmed yet, so another message asks too.
  const second = await leave('Second')
  assert.deepEqual((await second.tell('POST', { way: 'email', email: 'ani@example.com', me: writer })).body, { sent: true })
  await raw('POST', linkIn(mails[0]), { body: 'do=yes' })
  for (let n = 0; n < 5; n++) {
    const more = await leave('More ' + n)
    assert.deepEqual((await more.tell('POST', { way: 'email', email: 'ani@example.com', me: writer })).body, { on: true })
    assert.deepEqual((await more.tell('GET')).body.on, ['email'])
  }
  assert.equal(mails.length, 2)
  // Another browser, another address, or a browser without a name has to confirm.
  const other = await leave('Other')
  for (const q of [{ email: 'ani@example.com', me: friend }, { email: 'aram@example.com', me: writer }]) assert.deepEqual((await other.tell('POST', { way: 'email', ...q })).body, { sent: true })
  assert.equal((await other.tell('POST', { way: 'email', email: 'ani@example.com' })).status, 429)
  await answer(first.id, 'barev')
  assert.equal(mails.length, 5)
})

test('Nobody hears about their own answer, however late its yes comes', async () => {
  const { leave, start, to, http, yes, clock, db } = await city()
  const mine = await leave()
  await start(mine)
  const { id } = (await http('POST', mine.id + '/comments', { body: { words: 'I forgot to say', me: writer } })).body
  clock.now += 3 * 86400000
  await leave('Somebody else, so the city forgets who wrote')
  assert.equal((await db.all('SELECT browser FROM writers WHERE id = ?', id))[0].browser, '')
  await yes(id)
  assert.equal(to(ani).length, 1)
})

test('Whoever blocked the bot is forgotten under all their messages', async () => {
  const { leave, answer, start, trouble, db } = await city()
  const mine = await leave(),
    other = await leave('Second'),
    theirs = await leave('Third')
  await start(mine)
  await start(other)
  await start(theirs, 6)
  trouble.chat = (method, q) => method === 'sendMessage' && String(q.chat_id) === String(ani) && 403
  await answer(mine.id, 'barev')
  assert.deepEqual((await db.all('SELECT wish, address FROM listeners')).map((q) => ({ ...q })), [{ wish: theirs.id, address: '6' }])
})

test('Somebody who left while the bot was asked for its name holds up nobody else', async () => {
  const { leave, trouble } = await city()
  const mine = await leave()
  trouble.chat = (method) => method === 'getMe' && new Promise(() => {})
  void mine.tell('POST', { way: 'telegram' })
  await new Promise((done) => setTimeout(done, 30))
  trouble.chat = null
  assert.match((await mine.tell('POST', { way: 'telegram' })).body.link, /^https:\/\/t\.me\/city_bot/)
})

test('Stop in one email stops them for every message', async () => {
  const { leave, answer, mails, raw, db } = await city()
  const first = await leave('First'),
    second = await leave('Second')
  for (const [mine, email] of [[first, 'ani@example.com'], [second, 'Ani@example.com']]) {
    await mine.tell('POST', { way: 'email', email })
    await raw('POST', linkIn(mails.at(-1)), { body: 'do=yes' })
  }
  const other = await leave('Third')
  await other.tell('POST', { way: 'email', email: 'sona@example.com' })
  await raw('POST', linkIn(mails.at(-1)), { body: 'do=yes' })
  await raw('POST', linkIn(mails[0]), { body: 'List-Unsubscribe=One-Click' })
  assert.deepEqual((await db.all('SELECT address FROM listeners')).map((q) => q.address), ['sona@example.com'])
  const sent = mails.length
  await answer(second.id, 'barev')
  assert.equal(mails.length, sent)
  await answer(other.id, 'barev')
  assert.equal(mails.length, sent + 1)
})
