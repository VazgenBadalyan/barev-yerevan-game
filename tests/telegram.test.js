import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wishServer } from '../server/wishes.js'
import { sqlite } from '../server/local.mjs'
import { keyRequest, localIssuer } from '../server/pretend.mjs'
import { signDesk } from '../server/signIn.js'
import { telegramLimits } from '../server/telegram.js'

const key = 'a-key-only-for-this-test',
  token = '12345:only-for-this-test',
  home = 'https://city.example',
  at = [-6154, 3770.4, 45.8, 5.7],
  me = 77
// The smallest picture the server takes: a header with a size, and one scan.
const jpeg = (wide = 40, tall = 30) =>
  Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, tall >> 8, tall & 255, wide >> 8, wide & 255, 1, 1, 0x11, 0, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 1, 2, 3, 0xff, 0xd9]).toString('base64')

const signIn = { google: { id: 'g', secret: 's' } }
async function city({ bot = token } = {}) {
  const clock = { now: 1798000000000 },
    db = await sqlite(':memory:'),
    calls = [],
    work = [],
    pretend = { down: false, refuse: null }
  let note = 100
  const ask = async (url, { body }) => {
    const method = url.split('/').at(-1)
    const sent = body instanceof FormData ? { ...Object.fromEntries(body), form: true } : JSON.parse(body)
    assert.equal(url, `https://api.telegram.org/bot${token}/${method}`)
    if (pretend.down) throw new Error('no answer from ' + url)
    if (pretend.delay && method === 'sendMessage') await new Promise((resolve) => setTimeout(resolve, pretend.delay))
    const error = pretend.refuse?.(method, sent)
    if (error) return Response.json({ ok: false, error_code: error, description: 'Bad' })
    calls.push([method, sent])
    if (method === 'getMe') return Response.json({ ok: true, result: { username: 'city_bot' } })
    return Response.json({ ok: true, result: /^send/.test(method) ? { message_id: ++note } : true })
  }
  const fresh = () => wishServer({ db, key, salt: 'salt', now: () => clock.now, telegram: bot, signIn, ask, first: (id) => (id === 'first-1' ? { wish: 'A first message', name: 'Ani', place: 'Opera' } : null) })
  const handle = fresh()
  const http = async (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) => {
    const r = await handle(new Request(home + '/wishes/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip, (q) => work.push(q))
    const answer = { status: r.status, body: await r.json() }
    // What the visitor sees must never depend on Telegram.
    await Promise.all(work.splice(0))
    return answer
  }
  const admin = (method, path, body) => http(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + key } })
  const add = (wish, more = {}) => http('POST', '', { body: { wish, name: 'Ani', place: 'Paris', at, ...more } })
  const hook = () => calls.findLast(([method]) => method === 'setWebhook')[1]
  const hear = (update, secret = hook().secret_token) => http('POST', 'telegram', { body: update, headers: { 'x-telegram-bot-api-secret-token': secret } })
  const write = (text, id = me, type = 'private') => hear({ message: { message_id: 1, chat: { id, type }, text } })
  const press = (data, message_id, id = me, more = {}) => hear({ callback_query: { id: 'q', data, message: { message_id, chat: { id }, ...more } } })
  const connect = async () => {
    const { link } = (await admin('POST', 'telegram', { on: true })).body
    await write('/start ' + link.split('=')[1])
    return link
  }
  const of = (method) => calls.filter(([name]) => name === method).map(([, sent]) => sent)
  return { clock, db, calls, pretend, fresh, http, admin, add, hear, write, press, connect, of, hook }
}
const buttons = (sent) => (typeof sent.reply_markup === 'string' ? JSON.parse(sent.reply_markup) : sent.reply_markup).inline_keyboard.flat()

test('Without a bot nothing about Telegram exists', async () => {
  const { http, admin, add, calls, db } = await city({ bot: '' })
  assert.equal((await add('Hello')).status, 201)
  assert.equal((await admin('GET', 'list')).body.telegram, 'off')
  assert.equal((await admin('POST', 'telegram', { on: true })).status, 404)
  assert.equal((await http('POST', 'telegram', { body: {} })).status, 404)
  assert.deepEqual(calls, [])
  assert.deepEqual(await db.all("SELECT name FROM sqlite_master WHERE name IN ('telegram', 'told')"), [])
})

test('Only the approval key makes a link, and only that link connects a chat, once', async () => {
  const { http, admin, add, write, connect, of, hook, clock } = await city()
  assert.equal((await http('POST', 'approve/telegram', { body: { on: true } })).status, 401)
  await add('Before anybody is connected')
  assert.deepEqual(of('sendMessage'), [])
  const first = (await admin('POST', 'telegram', { on: true })).body.link
  assert.match(first, /^https:\/\/t\.me\/city_bot\?start=[0-9a-z]{24}$/)
  assert.equal(hook().url, home + '/wishes/telegram')
  assert.match(hook().secret_token, /^[0-9a-f]{48}$/)
  assert.ok(!first.includes(hook().secret_token) && !hook().secret_token.includes(token))
  // A stranger who finds the bot hears nothing back.
  await write('/start', 5)
  await write('/start ' + 'a'.repeat(24), 5)
  await write('/waiting', 5)
  // A link in a group would let the whole group decide.
  await write('/start ' + first.split('=')[1], 5, 'group')
  clock.now += telegramLimits.link
  await write('/start ' + first.split('=')[1])
  assert.deepEqual(of('sendMessage'), [])
  assert.equal((await admin('GET', 'list')).body.telegram, 'ready')
  const second = await connect()
  const said = of('sendMessage')
  assert.match(said[0].text, /^Connected/)
  assert.match(said[1].text, /^Before anybody is connected/)
  assert.ok(said.every((q) => q.chat_id === String(me)))
  assert.equal((await admin('GET', 'list')).body.telegram, 'on')
  await write('/start ' + second.split('=')[1], 5)
  assert.equal(of('sendMessage').length, 2)
})

test('Only Telegram itself can press a button', async () => {
  const { hear, add, connect, admin, press, of } = await city()
  await connect()
  const { id } = (await add('More trees')).body
  const update = { callback_query: { id: 'q', data: 'shown:' + id, message: { message_id: 102, chat: { id: me } } } }
  for (const secret of ['', 'wrong', token]) assert.equal((await hear(update, secret)).status, 401)
  await press('shown:' + id, 102, 5)
  assert.equal((await admin('GET', 'list')).body.counts.waiting, 1)
  for (const data of ['', 'waiting:' + id, 'shown:', 'shown:first-1; DROP', 'other:' + id]) assert.equal((await press(data, 102)).status, 200)
  assert.equal((await admin('GET', 'list')).body.counts.waiting, 1)
  assert.deepEqual(of('editMessageText'), [])
})

test('A new message arrives with Yes and No, and one press decides', async () => {
  const { http, add, connect, press, of } = await city()
  await connect()
  const { id } = (await add('Papik <b>used</b> to bring me here 🌳')).body
  const sent = of('sendMessage').at(-1)
  assert.equal(sent.text, 'Papik <b>used</b> to bring me here 🌳\nAni · Paris')
  assert.equal(sent.parse_mode, undefined)
  const [bold] = sent.entities
  assert.equal(sent.text.slice(bold.offset, bold.offset + bold.length), 'Papik <b>used</b> to bring me here 🌳')
  assert.deepEqual(buttons(sent).map((b) => [b.text, b.callback_data]), [['No', 'refused:' + id], ['Yes', 'shown:' + id], ['No, and mute this writer', 'muted:' + id]])
  assert.equal((await http('GET', id)).status, 404)
  await press('shown:' + id, 102)
  assert.equal((await http('GET', id)).status, 200)
  assert.equal(of('answerCallbackQuery').at(-1).text, 'It’s in the city.')
  const after = of('editMessageText').at(-1)
  assert.equal(after.message_id, 102)
  assert.match(after.text, /In the city$/)
  const [down, see] = buttons(after)
  assert.equal(down.callback_data, 'refused:' + id)
  assert.match(see.url, /^https:\/\/city\.example\/\?start=wish&at=-6154,3770\.4,45\.8,5\.7#m=/)
  await press('refused:' + id, 102)
  assert.equal((await http('GET', id)).status, 404)
  assert.deepEqual(buttons(of('editMessageText').at(-1)).map((b) => b.callback_data), ['shown:' + id, 'muted:' + id])
})

test('Comments and reported messages come too', async () => {
  const { http, admin, add, connect, press, of } = await city()
  await connect()
  const { id } = (await add('More trees')).body
  await admin('POST', id, { state: 'shown' })
  // Decided on the approval page, so the note in the chat follows.
  assert.match(of('editMessageText').at(-1).text, /In the city$/)
  const comment = (await http('POST', id + '/comments', { body: { words: 'mine too', name: 'Lilit' } })).body
  const sent = of('sendMessage').at(-1)
  assert.equal(sent.text, 'Comment on: More trees\n\nmine too\nLilit')
  assert.equal(sent.text.slice(sent.entities[0].offset, sent.entities[0].offset + sent.entities[0].length), 'mine too')
  await press('shown:' + comment.id, 103)
  assert.equal((await http('GET', id + '/comments')).body.comments.length, 1)
  await http('POST', 'first-1/comments', { body: { words: 'barev' } })
  assert.match(of('sendMessage').at(-1).text, /^Comment on: A first message\n\nbarev\nNo name$/)
  const before = of('sendMessage').length
  for (const ip of ['1.1.1.1', '2.2.2.2']) await http('POST', id + '/report', { ip })
  assert.equal(of('sendMessage').length, before)
  await http('POST', id + '/report', { ip: '3.3.3.3' })
  assert.match(of('sendMessage').at(-1).text, /^3 people reported this/)
  // Its first note goes, so there is one note for each message.
  assert.equal(of('deleteMessage').at(-1).message_id, 102)
})

test('A photo arrives with its message, and one Telegram refuses holds nothing up', async () => {
  const { add, connect, press, pretend, of } = await city()
  await connect()
  const { id } = (await add('Kond', { photo: jpeg() })).body
  const [sent] = of('sendPhoto')
  assert.equal(sent.caption, 'Kond\nAni · Paris')
  assert.equal(sent.photo.type, 'image/jpeg')
  assert.deepEqual(buttons(sent).map((b) => b.text), ['No', 'Yes', 'No, and mute this writer'])
  await press('shown:' + id, 102, me, { photo: [{}] })
  assert.match(of('editMessageCaption').at(-1).caption, /In the city$/)
  pretend.refuse = (method) => method === 'sendPhoto' && 400
  await add('Odd', { photo: jpeg() })
  assert.match(of('sendMessage').at(-1).text, /^Odd\nAni · Paris\n\n📷 It has a photo/)
  await add('Next')
  assert.match(of('sendMessage').at(-1).text, /^Next/)
  assert.equal(of('sendMessage').filter((q) => q.text.startsWith('Odd')).length, 1)
})

test('When its writer removes a message, it leaves the chat with its comments', async () => {
  const { http, add, connect, press, pretend, of } = await city()
  await connect()
  const { id, lock } = (await add('More trees')).body
  const comment = (await http('POST', id + '/comments', { body: { words: 'yes' } })).body
  await http('DELETE', id, { headers: { 'x-wish-lock': lock } })
  assert.deepEqual(of('deleteMessage').map((q) => q.message_id).sort(), [102, 103])
  await press('shown:' + comment.id, 103)
  assert.equal(of('answerCallbackQuery').at(-1).text, 'Its writer removed this message.')
  // Telegram deletes nothing older than two days, so then the words go.
  const old = (await add('Old')).body
  pretend.refuse = (method) => method === 'deleteMessage' && 400
  await http('DELETE', old.id, { headers: { 'x-wish-lock': old.lock } })
  assert.equal(of('editMessageText').at(-1).text, 'Its writer removed this message.')
})

test('What you refused loses its words after 30 days, and the chat still says that it was you', async () => {
  const { clock, db, http, admin, add, connect, press, pretend, of, fresh } = await city()
  await connect()
  const day = 86400000
  const words = (await add('Insult')).body, photo = (await add('Odd', { photo: jpeg() })).body
  const comment = (await http('POST', words.id + '/comments', { body: { words: 'An answer to it' } })).body
  const bad = (await http('POST', 'first-1/comments', { body: { words: 'Another insult' } })).body
  const kept = (await add('More trees')).body, taken = (await add('My own')).body
  await press('shown:' + comment.id, 104)
  await press('shown:' + kept.id, 106)
  await press('refused:' + words.id, 102)
  await press('refused:' + photo.id, 103, me, { photo: [{}] })
  await press('refused:' + bad.id, 105)
  await press('refused:' + taken.id, 107)
  clock.now += 3 * day
  pretend.refuse = (method) => method === 'deleteMessage' && 400
  // One of them goes the usual way, by its own writer.
  await http('DELETE', taken.id, { headers: { 'x-wish-lock': taken.lock } })
  const own = of('editMessageText').at(-1)
  assert.deepEqual([own.message_id, own.text], [107, 'Its writer removed this message.'])
  clock.now += 26 * day
  await add('On day 29')
  await fresh().retryRemovals()
  assert.equal((await admin('GET', 'list?state=refused')).body.wishes.length, 3)
  const texts = of('editMessageText').length, captions = of('editMessageCaption').length, asked = []
  clock.now += 2 * day
  await add('On day 31')
  assert.equal((await admin('GET', 'list?state=refused')).body.wishes.length, 0)
  // Telegram may be away just then. The next run brings it.
  pretend.down = true
  await fresh().retryRemovals()
  pretend.down = false
  pretend.refuse = (method) => void asked.push(method)
  clock.now += 300000
  await fresh().retryRemovals()
  const line = '🚫 Erased, 30 days after a No.'
  const text = of('editMessageText').slice(texts), caption = of('editMessageCaption').slice(captions)
  assert.deepEqual(text.map((q) => [q.message_id, q.text, q.reply_markup]).sort(), [102, 104, 105].map((n) => [n, line, undefined]))
  assert.deepEqual(caption.map((q) => [q.message_id, q.caption, q.reply_markup]), [[103, line, undefined]])
  assert.ok(!asked.includes('deleteMessage'))
  assert.deepEqual(await db.all('SELECT * FROM telegram_removals'), [])
  assert.deepEqual((await db.all('SELECT note FROM told WHERE note < 108')).map((q) => q.note), [106])
  // Once done it stays done, and what is in the city keeps its note.
  clock.now += 300000
  asked.length = 0
  await fresh().retryRemovals()
  assert.deepEqual(asked, [])
})

test('When Telegram is down the visitor sees no difference, and the next message brings both', async () => {
  const errors = []
  const { error } = console
  console.error = (...q) => errors.push(q.join(' '))
  try {
    const { add, connect, pretend, admin, of } = await city()
    await connect()
    pretend.down = true
    assert.equal((await add('One')).status, 201)
    assert.equal((await admin('POST', 'telegram', { on: true })).status, 502)
    pretend.down = false
    pretend.refuse = (method) => method === 'sendMessage' && 429
    assert.equal((await add('Two')).status, 201)
    pretend.refuse = null
    await add('Three')
    assert.deepEqual(of('sendMessage').slice(1).map((q) => q.text.split('\n')[0]).sort(), ['One', 'Three', 'Two'])
    assert.equal(errors.length, 3)
    assert.ok(errors.every((line) => !line.includes(token)))
  } finally {
    console.error = error
  }
})

test('A busy day becomes one line, and /waiting shows the oldest first', async () => {
  const { add, clock, connect, press, write, admin, of, db } = await city()
  await connect()
  await write('/waiting')
  assert.equal(of('sendMessage').at(-1).text, 'Nothing is waiting.')
  for (let i = 1; i <= telegramLimits.busy + 5; i++) {
    clock.now += 1000
    await db.run("UPDATE wishes SET who = ''")
    await add('Message ' + i)
  }
  const each = of('sendMessage').filter((q) => q.text.startsWith('Message '))
  assert.equal(each.length, telegramLimits.busy)
  assert.equal(of('sendMessage').at(-1).text, telegramLimits.busy + 1 + ' messages are waiting, so I stopped sending each one.')
  await press('more', 500)
  const five = of('sendMessage').slice(-telegramLimits.page - 1)
  assert.deepEqual(five.map((q) => q.text.split('\n')[0]), ['Message 1', 'Message 2', 'Message 3', 'Message 4', 'Message 5', telegramLimits.busy + ' more after these.'])
  await write('hello?')
  assert.match(of('sendMessage').at(-1).text, /waiting shows everything/)
  assert.equal((await admin('POST', 'telegram', { on: false })).body.telegram, 'ready')
  assert.match(of('sendMessage').at(-1).text, /^Disconnected/)
  const n = of('sendMessage').length
  await add('After')
  await press('shown:w_0000000000', 1)
  assert.equal(of('sendMessage').length, n)
})

test('One press mutes a writer, and their next messages stay out of the chat', async () => {
  const { http, add, connect, press, of } = await city()
  await connect()
  const me = 't'.repeat(24),
    first = (await add('Insult 1', { me })).body.id,
    second = (await add('Insult 2', { me })).body.id
  await press('muted:' + first, 102)
  assert.equal(of('answerCallbackQuery').at(-1).text, 'Refused and muted. 1 more from this writer refused too.')
  const [one, two] = of('editMessageText').slice(-2)
  assert.deepEqual([one.message_id, two.message_id], [102, 103])
  assert.match(one.text, /Refused\. Nobody else will see it\.\n\n🔇 You muted this writer\. The mute ends on \d+ \w+\.$/)
  assert.match(two.text, /🔇 From a writer you muted\./)
  assert.deepEqual(buttons(one).map((b) => [b.text, b.callback_data]), [['Put it in the city', 'shown:' + first], ['Unmute this writer', 'unmuted:' + first]])
  const before = of('sendMessage').length
  assert.equal((await add('Insult 3', { me })).status, 201)
  assert.equal((await http('POST', 'first-1/comments', { body: { words: 'Insult 4', me }, ip: '7.7.7.7' })).status, 201)
  assert.equal(of('sendMessage').length, before)
  await press('unmuted:' + second, 103)
  assert.equal(of('answerCallbackQuery').at(-1).text, 'Unmuted. New messages come to you again.')
  await add('Sorry', { me })
  assert.match(of('sendMessage').at(-1).text, /^Sorry/)
  assert.equal(of('sendMessage').length, before + 1)
})

async function signedPhoto(clock) {
  const claims = { sub: '1', iss: 'https://accounts.google.com', aud: 'g', exp: clock.now / 1000 + 60, name: 'Ani Petrosyan', picture: 'https://lh3.googleusercontent.com/a' }
  const issuer = await localIssuer()
  const desk = signDesk({ keys: signIn, salt: 'salt', now: () => clock.now, ask: async (url) => {
    if (keyRequest(url)) return issuer.keys()
    return /token$/.test(url) ? Response.json({ id_token: await issuer.sign(claims) }) : new Response(Buffer.from(jpeg(), 'base64'))
  } })
  const state = new URL(await desk.start('google', 'k'.repeat(30), home)).searchParams.get('state')
  return desk.finish('google', { code: 'c', state }, home)
}

test('A comment from somebody who signed in arrives with their photo', async () => {
  const { clock, http, connect, press, of } = await city()
  await connect()
  const { card, face } = await signedPhoto(clock)
  const { id } = (await http('POST', 'first-1/comments', { body: { words: 'Mine too', card, face } })).body
  const [note] = of('sendPhoto')
  assert.equal(note.caption, 'Comment on: A first message\n\nMine too\nAni Petrosyan · signed in with Google')
  assert.equal(Buffer.from(await note.photo.arrayBuffer()).toString('base64'), face)
  assert.deepEqual(buttons(note).map((q) => q.text).slice(0, 2), ['No', 'Yes'])
  await press('shown:' + id, 101, me, {})
  assert.equal((await http('GET', 'first-1/comments')).body.comments[0].name, 'Ani Petrosyan')
})

test('A message from somebody who signed in arrives with their photo, or says where it is', async () => {
  const { clock, http, connect, press, of } = await city()
  await connect()
  const { card, face } = await signedPhoto(clock)
  const leave = async (more) => (await http('POST', '', { body: { wish: 'We met here', place: 'Opera', at, card, face, ...more } })).body.id
  const id = await leave()
  const [note] = of('sendPhoto')
  assert.equal(note.caption, 'We met here\nAni Petrosyan · signed in with Google · Opera\n\n🙂 The photo is their profile photo.')
  assert.equal(Buffer.from(await note.photo.arrayBuffer()).toString('base64'), face)
  await press('shown:' + id, 101, me, {})
  assert.equal((await http('GET', id)).body.face, true)
  // The chat has room for one photo, and the one in the message comes first.
  await leave({ photo: jpeg(50, 20) })
  const both = of('sendPhoto').at(-1)
  assert.match(both.caption, /Their profile photo will be beside it\. It is on the approval page\.$/)
  assert.equal(Buffer.from(await both.photo.arrayBuffer()).toString('base64'), jpeg(50, 20))
})

test('An email for updates goes to the chat, once, and the city keeps no copy', async () => {
  const { clock, db, http, connect, of, pretend } = await city()
  const join = (email, more = {}, ip) => http('POST', 'updates', { body: { email, from: 'front', lang: 'hy', ...more }, ip })
  assert.equal((await join('ani@example.com')).status, 503, 'nobody would see it')
  await connect()
  const before = of('sendMessage').length
  const notes = () => of('sendMessage').slice(before)
  assert.equal((await join(' ani@example.com ')).status, 201)
  assert.equal(notes()[0].text, '✉️ New sign-up for updates\nani@example.com\nFrom the front page, in Armenian')
  assert.equal(notes()[0].text.slice(notes()[0].entities[0].offset).slice(0, notes()[0].entities[0].length), 'New sign-up for updates')
  assert.equal(notes()[0].chat_id, String(me))
  // The same person again, also from another page, brings no second note.
  assert.equal((await join('Ani@Example.com', { from: 'message' })).status, 201)
  assert.equal(notes().length, 1)
  assert.ok(!JSON.stringify(await db.all('SELECT * FROM signups')).includes('ani'))
  for (const wrong of ['', 'ani', 'ani@', '@example.com', 'ani@example', 'a b@example.com', 'ani@example..com', 'x'.repeat(70) + '@example.com', { a: 1 }, null, 'ani@example.com, bob@example.com']) assert.equal((await join(wrong)).status, 400, String(wrong))
  // A script fills in every field it finds.
  assert.equal((await join('script@example.com', { blank: 'Yerevan' })).status, 200)
  assert.equal(notes().length, 1)
  // While Telegram is down the person hears it, because no other copy exists.
  pretend.down = true
  assert.equal((await join('bob@example.com')).status, 503)
  pretend.down = false
  assert.equal((await join('bob@example.com', { from: 'constructor', lang: 'toString' })).status, 201)
  assert.equal(notes()[1].text, '✉️ New sign-up for updates\nbob@example.com\nFrom the site')
  // A school shares one connection. A browser may fill in a city by itself, and that is still a person.
  for (let i = 0; i < 38; i++) assert.equal((await join(i + '@example.com', { city: 'Yerevan' })).status, 201)
  assert.equal((await join('late@example.com')).status, 429)
  assert.equal((await join('late@example.com', {}, '10.0.0.2')).status, 201)
  clock.now += 3 * 86400000
  assert.equal((await join('ani@example.com')).status, 201, 'the code is gone after two days')
  assert.equal((await db.all('SELECT * FROM signups')).length, 1)
})

test('A free host allows 50 questions to the database in one request, and that is enough', async () => {
  const { clock, db, http, add, connect } = await city()
  await connect()
  // Every request may meet a server that has just started.
  const asked = async (work) => {
    let n = 0
    const counting = { all: (...q) => (n++, db.all(...q)), run: (...q) => (n++, db.run(...q)) }
    const later = [],
      fresh = wishServer({ db: counting, key, salt: 'salt', now: () => clock.now, telegram: token, signIn, counts: { host: 'https://count.example', key: 'k' }, first: (id) => (id === 'first-1' ? { wish: 'A first message' } : null), ask: async () => Response.json({ ok: true, result: { message_id: 900 } }) })
    const r = await work((path, body, headers = {}) => fresh(new Request(home + '/wishes/' + path, { method: 'POST', body: JSON.stringify(body), headers }), path, '10.0.0.1', (q) => later.push(q)))
    await Promise.all(later)
    return { n, status: r.status, body: await r.json() }
  }
  await asked((send) => send('', { wish: 'The tables', at }))
  const me = 't'.repeat(24)
  const first = (await add('Insult', { me })).body.id
  for (let i = 0; i < 60; i++) await add('Insult ' + i, { me })
  for (let i = 0; i < 20; i++) await http('POST', 'first-1/comments', { body: { words: 'Insult', me } })
  const sent = await asked((send) => send('', { wish: 'With a photo', at, me: 'g'.repeat(24), photo: jpeg() }))
  assert.equal(sent.status, 201)
  assert.ok(sent.n <= 45, sent.n + ' for a message')
  const { card, face } = await signedPhoto(clock)
  const known = await asked((send) => send('', { wish: 'With a photo and a face', at, me: 'g'.repeat(24), photo: jpeg(), card, face }))
  assert.equal(known.status, 201)
  assert.ok(known.n <= 45, known.n + ' for a message by somebody who signed in')
  const said = await asked((send) => send('first-1/comments', { words: 'Hello', me: 'g'.repeat(24) }))
  assert.equal(said.status, 201)
  assert.ok(said.n <= 45, said.n + ' for a comment')
  const muted = await asked((send) => send('approve/' + first, { mute: true }, { authorization: 'Bearer ' + key }))
  assert.equal(muted.body.refused.length, 85)
  assert.ok(muted.n <= 45, muted.n + ' for a mute')
})

test('After an outage the bot retries all 22 deleted notes, including 21 photos', async () => {
  const { clock, db, http, add, connect, pretend, of, fresh } = await city()
  await connect()
  const { id, lock } = (await add('Memory')).body
  const { card, face } = await signedPhoto(clock)
  for (let i = 0; i < 21; i++) {
    const response = await http('POST', id + '/comments', { body: { words: 'My memory ' + i, card, face } })
    assert.equal(response.status, 201)
  }
  assert.equal(of('sendPhoto').length, 21)
  pretend.down = true
  assert.equal((await http('DELETE', id, { headers: { 'x-wish-lock': lock } })).status, 200)
  const queued = () => db.all('SELECT note, photo FROM telegram_removals')
  assert.equal((await queued()).length, 22)
  assert.equal((await queued()).filter((q) => q.photo).length, 21)
  pretend.down = false
  await add('Another message must not discard the queue')
  clock.now += 300000
  pretend.refuse = (method, sent) => method === 'deleteMessage' && sent.message_id === 105 && 429
  await fresh().retryRemovals()
  assert.equal((await queued()).length, 3)
  assert.equal(of('editMessageCaption').length, 0)
  pretend.refuse = null
  clock.now += 300000
  await Promise.all([fresh().retryRemovals(), fresh().retryRemovals()])
  assert.deepEqual(await queued(), [])
  assert.deepEqual(of('deleteMessage').map((q) => q.message_id).sort(), Array.from({ length: 22 }, (_, i) => i + 102))
  // An interrupted background job never got as far as copying a deleted note to the queue.
  await db.run("INSERT INTO told VALUES ('missing', 777, 1, '')")
  await fresh().retryRemovals()
  assert.equal(of('deleteMessage').at(-1).message_id, 777)
})

test('Separate Workers reserve an email once and can recover abandoned or failed reservations', async () => {
  const { db, connect, pretend, of, fresh } = await city()
  await connect()
  const send = async (email) => {
    const request = new Request(home + '/wishes/updates', { method: 'POST', body: JSON.stringify({ email }) })
    const result = await fresh()(request, 'updates', '10.0.0.1')
    return [result.status, await result.json()]
  }
  pretend.delay = 80
  const both = await Promise.all([send('test@example.com'), send('TEST@example.com')])
  assert.deepEqual(both, [[201, { sent: true }], [201, { sent: true }]])
  assert.equal(of('sendMessage').filter((q) => q.text.includes('@')).length, 1)
  const [{ code }] = await db.all('SELECT code FROM signups')
  await db.run('DELETE FROM signups')
  await db.run("INSERT INTO signup_claims VALUES (?, 'crashed', 1)", code)
  pretend.down = true
  assert.equal((await send('test@example.com'))[0], 503)
  assert.deepEqual(await db.all('SELECT * FROM signup_claims'), [])
  pretend.down = false
  assert.deepEqual(await send('test@example.com'), both[0])
  assert.deepEqual(await send('test@example.com'), both[0])
  assert.equal(of('sendMessage').filter((q) => q.text.includes('@')).length, 2)
})
