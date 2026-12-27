import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { wishServer } from '../server/wishes.js'
import { sqlite } from '../server/local.mjs'
import { keyRequest, localIssuer, pretendIssuer } from '../server/pretend.mjs'
import { signLimits } from '../server/signIn.js'
import { cityWishes } from '../src/cityWishes.js'
import { heartShelf } from '../src/hearts.js'
import { signBook } from '../src/signIn.js'
import { insideApp } from '../src/signWays.js'

const key = 'a-key-only-for-this-test',
  home = 'https://city.example',
  at = [-6154, 3770.4, 45.8, 5.7],
  own = 'k'.repeat(30),
  keys = { google: { id: 'g-id', secret: 'g-secret' }, telegram: { id: '777', secret: 't-secret' } }
const jpeg = (wide = 96, extra = 0) =>
  Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0, 6, 71, 80, 83, 33, 0xff, 0xc0, 0, 11, 8, 0, 96, wide >> 8, wide & 255, 1, 1, 0x11, 0, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, ...Array(extra).fill(5), 1, 2, 3, 0xff, 0xd9])
const url64 = (q) => Buffer.from(JSON.stringify(q)).toString('base64url')

async function city({ signIn = keys, who = {}, provider = {}, picture = jpeg(), refuse = false } = {}) {
  const clock = { now: 1798000000000 },
    db = await sqlite(':memory:'),
    sent = []
  const ask = async (url, options = {}) => {
    if (keyRequest(url)) return (provider.keys ?? await localIssuer()).keys()
    sent.push({ url, ...options, form: options.body ? Object.fromEntries(new URLSearchParams(options.body)) : null })
    if (/\/token$/.test(url)) {
      if (provider.redirect) return Response.redirect('https://different.example/token', 307)
      const google = url.includes('googleapis')
      const claims = { iss: google ? 'https://accounts.google.com' : 'https://oauth.telegram.org', aud: google ? 'g-id' : 777, sub: '1', exp: clock.now / 1000 + 600, name: 'Ani Petrosyan', picture: google ? 'https://lh3.googleusercontent.com/a/ani=s96-c' : 'https://cdn4.telesco.pe/file/ani.jpg', ...who }
      return refuse ? Response.json({ error: 'invalid_grant' }, { status: 400 }) : Response.json({ id_token: await (provider.signer ?? await localIssuer()).sign(claims) })
    }
    return new Response(picture, { headers: { 'content-type': 'image/jpeg' } })
  }
  const handle = wishServer({ db, first: (id) => id === 'first-1' && { wish: 'First' }, key, salt: 'salt', now: () => clock.now++, signIn, ask })
  const http = async (method, path, body, headers = {}) => {
    const r = await handle(new Request(home + '/wishes/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], '10.0.0.1')
    const type = r.headers.get('content-type') || ''
    return { status: r.status, headers: r.headers, body: type.includes('json') ? await r.json() : type.includes('image') ? Buffer.from(await r.arrayBuffer()) : await r.text() }
  }
  const admin = (method, path, body) => http(method, 'approve/' + path, body, { authorization: 'Bearer ' + key })
  const state = async (name = 'google') => new URL((await http('GET', `sign/${name}?state=${own}`)).headers.get('location')).searchParams.get('state')
  const enter = async (name = 'google', code = 'c0de') => (await http('POST', 'signed/' + name, { code, state: await state(name) })).body
  const { id } = (await http('POST', '', { wish: 'Papik used to bring me here', name: 'Nare', at })).body
  await admin('POST', id, { state: 'shown' })
  const comment = (more) => http('POST', id + '/comments', { words: 'Same, every Sunday', ...more })
  const talk = async () => (await http('GET', id + '/comments')).body
  return { clock, db, sent, http, admin, state, enter, id, comment, talk }
}

test('Without keys there is nothing to sign in with', async () => {
  const { http, talk } = await city({ signIn: { google: { id: 'only-half' } } })
  assert.equal((await http('GET', 'sign/google?state=' + own)).status, 404)
  assert.equal((await http('GET', 'signed/google')).status, 404)
  assert.equal('sign' in (await talk()), false)
  assert.equal((await http('GET', 'sign/constructor?state=' + own)).status, 404)
})

test('Signing in asks only for a name and a photo, and keeps the way back closed to others', async () => {
  const { http, sent, state, talk, id: shown } = await city()
  assert.deepEqual((await talk()).sign, ['google', 'telegram'])
  // Also under a message that still waits.
  const { body: late } = await http('POST', '', { wish: 'A new one', name: 'Aram', at })
  const none = await http('GET', late.id + '/comments')
  assert.deepEqual([none.status, none.body.sign], [404, ['google', 'telegram']])
  assert.deepEqual((await http('GET', 'news?of=' + shown)).body[0][1].sign, ['google', 'telegram'])
  for (const [name, door, id] of [['google', 'https://accounts.google.com/o/oauth2/v2/auth', 'g-id'], ['telegram', 'https://oauth.telegram.org/auth', '777']]) {
    const r = await http('GET', `sign/${name}?state=${own}`)
    assert.equal(r.status, 302)
    const to = new URL(r.headers.get('location')),
      asked = Object.fromEntries(to.searchParams)
    assert.equal(to.origin + to.pathname, door)
    assert.equal(asked.client_id, id)
    assert.equal(asked.scope, 'openid profile')
    assert.equal(asked.redirect_uri, `${home}/wishes/signed/${name}`)
    assert.ok(asked.state.startsWith(own + '-'))
    assert.ok(!r.headers.get('location').includes('secret'))
    const { status, body } = await http('POST', 'signed/' + name, { code: 'c0de', state: asked.state })
    assert.equal(status, 200)
    assert.deepEqual([body.name, body.via], ['Ani Petrosyan', name])
    const form = sent.findLast((q) => /\/token$/.test(q.url))
    assert.equal(form.redirect, 'manual')
    assert.equal(form.form.code, 'c0de')
    assert.equal(form.form.redirect_uri, asked.redirect_uri)
    // The proof matches what was promised at the start.
    assert.equal(createHash('sha256').update(form.form.code_verifier).digest('base64url'), asked.code_challenge)
    if (name === 'google') assert.equal(form.form.client_secret, 'g-secret')
    else assert.equal(form.headers.authorization, 'Basic ' + btoa('777:t-secret'))
  }
  // A small copy, without anything hidden in the file.
  assert.ok(sent.some((q) => q.url === 'https://lh3.googleusercontent.com/a/ani=s96-c-rj'))
  assert.equal((await http('GET', 'sign/google?state=short')).status, 404)
  const before = sent.length
  for (const wrong of [own, own + '-' + '0'.repeat(24), '', null, (await state()) + '0']) assert.equal((await http('POST', 'signed/google', { code: 'c0de', state: wrong })).status, 400)
  assert.equal((await http('POST', 'signed/google', { state: await state() })).status, 400)
  assert.equal((await http('POST', 'signed/telegram', { code: 'c0de', state: await state('google') })).status, 400)
  assert.equal(sent.length, before, 'a made-up way never reaches Google')
})

test('An answer that is old, for another site or not from there signs nobody in', async () => {
  for (const who of [{ aud: 'another-site' }, { iss: 'https://evil.example' }, { exp: 1 }, { name: ' ', given_name: '' }]) assert.ok((await (await city({ who })).enter()).error, JSON.stringify(who))
  assert.ok((await (await city({ refuse: true })).enter()).error)
})

test('A new message carries the name and photo of who signed in, after the yes', async () => {
  const { enter, admin, http, db } = await city()
  assert.deepEqual((await http('GET', 'sign')).body, { sign: ['google', 'telegram'] })
  const me = await enter()
  const leave = (more) => http('POST', '', { wish: 'We met here in 1998', name: 'Somebody famous', at, card: me.card, face: me.face, ...more })
  const { status, body } = await leave()
  assert.equal(status, 201)
  const [waiting] = (await admin('GET', 'list?state=waiting')).body.wishes
  assert.deepEqual([waiting.name, waiting.via, waiting.photo, waiting.face], ['Ani Petrosyan', 'google', 0, 1])
  // Nobody else sees the face before the yes, and the person who decides does.
  assert.equal((await http('GET', body.id + '/face')).status, 404)
  assert.equal((await http('GET', 'approve/' + body.id + '/face')).status, 401)
  assert.equal((await admin('GET', body.id + '/face')).body.toString('base64'), me.face)
  assert.equal((await admin('GET', body.id + '/photo')).status, 404)
  await admin('POST', body.id, { state: 'shown' })
  const { body: read } = await http('GET', body.id)
  assert.deepEqual([read.name, read.signed, read.face, read.photo], ['Ani Petrosyan', true, true, undefined])
  const photo = await http('GET', body.id + '/face')
  assert.equal(photo.headers.get('content-type'), 'image/jpeg')
  assert.equal(photo.body.toString('base64'), me.face)
  const page = (await http('GET', 'm/' + body.id)).body
  assert.match(page, new RegExp(`<header><img class="face" src="/wishes/${body.id}/face"`))
  // Its own photo and the one of its writer stay apart.
  const both = (await leave({ photo: jpeg(200).toString('base64') })).body
  await admin('POST', both.id, { state: 'shown' })
  assert.deepEqual((await http('GET', both.id)).body.photo, [200, 96])
  assert.notEqual((await http('GET', both.id + '/photo')).body.toString('base64'), me.face)
  assert.equal((await http('GET', both.id + '/face')).body.toString('base64'), me.face)
  // The photo of a refused message goes after a day, and everything goes with the message.
  await admin('POST', both.id, { state: 'refused' })
  assert.equal((await http('GET', both.id + '/face')).status, 404)
  assert.equal((await http('DELETE', body.id, undefined, { 'x-wish-lock': body.lock })).status, 200)
  assert.deepEqual((await db.all('SELECT comment FROM signed')).map((q) => q.comment), [both.id])
  // Without a card nothing changes.
  const plain = (await http('POST', '', { wish: 'Just me', name: 'Aram, Gyumri', at })).body
  await admin('POST', plain.id, { state: 'shown' })
  assert.deepEqual(Object.keys((await http('GET', plain.id)).body).sort(), ['at', 'id', 'name', 'place', 'wish'])
  assert.ok((await http('GET', 'm/' + plain.id)).body.includes('<header><i>A</i>'))
})

test('A face of a message goes with time, and stays with the messages in the city', async () => {
  const { clock, enter, admin, http, db } = await city()
  const me = await enter()
  const leave = async () => (await http('POST', '', { wish: 'We met here', at, card: me.card, face: me.face })).body.id
  const kept = await leave(),
    refused = await leave()
  await admin('POST', kept, { state: 'shown' })
  await admin('POST', refused, { state: 'refused' })
  clock.now += 2 * 86400000
  await http('POST', '', { wish: 'Another day', name: 'Aram', at })
  const faces = async () => Object.fromEntries((await db.all('SELECT comment, face FROM signed')).map((q) => [q.comment, !!q.face]))
  assert.deepEqual(await faces(), { [kept]: true, [refused]: false })
  clock.now += 31 * 86400000
  await http('POST', '', { wish: 'Another month', name: 'Aram', at })
  assert.deepEqual(await faces(), { [kept]: true })
})

test('A message with an old or changed card is not sent under another name', async () => {
  const { clock, enter, http, db } = await city()
  const me = await enter()
  const leave = (card) => http('POST', '', { wish: 'We met here', name: 'Me', at, card, face: me.face })
  assert.equal((await leave(me.card.replace(/.$/, (c) => (c === '0' ? '1' : '0')))).status, 401)
  clock.now += signLimits.card + 1000
  assert.equal((await leave(me.card)).status, 401)
  assert.equal((await db.all("SELECT id FROM wishes WHERE wish = 'We met here'")).length, 0)
})

test('A comment carries the name and photo of who signed in, after the yes', async () => {
  const subject = 'test-provider-subject', code = 'test-authorization-code'
  const { enter, comment, talk, admin, http, db } = await city({ who: { sub: subject } })
  const me = await enter('google', code)
  assert.ok(!Buffer.from(me.face, 'base64').includes('GPS!'))
  const { status, body } = await comment({ card: me.card, face: me.face, name: 'Somebody famous' })
  assert.equal(status, 201)
  const [waiting] = (await admin('GET', 'list?state=waiting')).body.wishes
  assert.deepEqual([waiting.name, waiting.via, waiting.photo], ['Ani Petrosyan', 'google', 1])
  assert.equal((await http('GET', body.id + '/photo')).status, 404)
  assert.equal((await http('GET', 'approve/' + body.id + '/photo')).status, 401)
  assert.equal((await admin('GET', body.id + '/photo')).body.length > 20, true)
  await admin('POST', body.id, { state: 'shown' })
  assert.deepEqual((await talk()).comments, [{ id: body.id, words: 'Same, every Sunday', name: 'Ani Petrosyan', signed: true, face: true }])
  const photo = await http('GET', body.id + '/photo')
  assert.equal(photo.headers.get('content-type'), 'image/jpeg')
  assert.equal(photo.body.toString('base64'), me.face)
  // Short strings such as 'sub' and 'c0de' can occur in random IDs and lock hashes.
  const rows = [...await db.all('SELECT * FROM signed'), ...await db.all('SELECT * FROM comments')]
  assert.ok(rows.every((row) => !Object.hasOwn(row, 'sub')))
  const kept = JSON.stringify(rows)
  for (const value of [subject, code, 'googleusercontent.com', me.card]) assert.ok(!kept.includes(value))
  await http('DELETE', body.id, undefined, { 'x-wish-lock': body.lock })
  assert.equal((await db.all('SELECT * FROM signed')).length, 0)
})

test('Nobody can write with a card they changed, or with another photo', async () => {
  const { enter, comment, clock, admin } = await city()
  const me = await enter()
  const [text, mark] = me.card.split('.')
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(text, 'base64url')), name: 'Charles Aznavour' })).toString('base64url')
  for (const card of [forged + '.' + mark, text, text + '.', 'x.y', 'x', 7]) assert.equal((await comment({ card, face: me.face })).status, 401, String(card).slice(0, 20))
  await comment({ card: me.card, face: jpeg(97).toString('base64') })
  const [q] = (await admin('GET', 'list?state=waiting')).body.wishes
  assert.deepEqual([q.name, q.photo], ['Ani Petrosyan', 0])
  clock.now += signLimits.card
  const late = await comment({ card: me.card, face: me.face })
  assert.equal(late.status, 401)
  assert.match(late.body.error, /signed out/)
  assert.equal((await comment({ name: 'Ani' })).status, 201, 'a typed name still works')
})

test('A photo that is too big, broken or from another place is left out, and the name stays', async () => {
  assert.equal((await (await city({ picture: jpeg(96, signLimits.photoBytes) })).enter()).face, '')
  assert.equal((await (await city({ picture: jpeg(2000) })).enter()).face, '')
  assert.equal((await (await city({ picture: Buffer.from('<svg/>') })).enter()).face, '')
  for (const picture of ['http://lh3.googleusercontent.com/a', 'https://evil.example/googleusercontent.com', 'https://evilgoogleusercontent.com/a', 'nonsense', undefined]) {
    const { enter, sent } = await city({ who: { picture } })
    assert.equal((await enter()).name, 'Ani Petrosyan')
    assert.equal(sent.length, 1, String(picture))
  }
})

test('A comment gets hearts like a message does, once it is in the city', async () => {
  const { comment, talk, admin, http, db, id, clock } = await city()
  const { body } = await comment({ name: 'Ani' })
  const like = (me, on = true) => http('POST', body.id + '/heart', { me, on })
  assert.equal((await like('a'.repeat(20))).status, 404)
  await admin('POST', body.id, { state: 'shown' })
  assert.deepEqual((await like('a'.repeat(20))).body, { hearts: 1 })
  assert.deepEqual((await like('a'.repeat(20))).body, { hearts: 1 })
  assert.deepEqual((await like('b'.repeat(20))).body, { hearts: 2 })
  assert.deepEqual((await like('b'.repeat(20), false)).body, { hearts: 1 })
  assert.equal((await http('POST', 'c_0000000000/heart', { me: 'a'.repeat(20), on: true })).status, 404)
  const { hearts, comments } = await talk()
  assert.equal(hearts, 0)
  assert.equal(comments[0].hearts, 1)
  // Refused for a month, then gone with its hearts.
  await admin('POST', body.id, { state: 'refused' })
  clock.now += 31 * 86400000
  await comment({ name: 'Later' })
  assert.deepEqual(await db.all('SELECT wish FROM hearts'), [])
  assert.ok(id)
})

test('A refused photo is gone after a day, and all of it with its message', async () => {
  const { enter, comment, admin, db, clock } = await city()
  const me = await enter()
  const { body } = await comment({ card: me.card, face: me.face })
  await admin('POST', body.id, { state: 'refused' })
  clock.now += 2 * 86400000
  await comment({ name: 'Later' })
  assert.deepEqual((await db.all('SELECT via, face FROM signed')).map((q) => ({ ...q })), [{ via: 'google', face: '' }])
})

test('The window that comes back works only in the browser that asked', async () => {
  const { http, state } = await city()
  const { body, headers } = await http('GET', 'signed/google?code=c0de&state=' + (await state()), undefined, { 'accept-language': 'ru' })
  assert.match(body, /<html lang="ru">/)
  assert.match(headers.get('content-security-policy'), /default-src 'none'/)
  assert.equal(headers.get('access-control-allow-origin'), null)
  const script = body.match(/<script nonce="\w+">([\s\S]*)<\/script>/)[1],
    say = body.match(/data-say="([^"]*)"/)[1].replace(/&quot;/g, '"')
  const open = async (kept, search, during, way = 'google') => {
    const store = new Map(Object.entries(kept)),
      parts = { p: {}, button: { hidden: true } },
      seen = { posts: [], closed: 0, went: '' }
    runInNewContext(script, {
      URLSearchParams,
      JSON,
      Object,
      AbortSignal,
      Promise,
      setTimeout: (f) => f(),
      URL,
      location: { search, pathname: '/wishes/signed/' + way, origin: home, href: home + '/wishes/signed/' + way + search, replace: (to) => (seen.went = to) },
      history: { replaceState() {} },
      localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
      document: { body: { dataset: { say } }, querySelector: (q) => parts[q] },
      window: { close: () => seen.closed++ },
      sessionStorage: { getItem: (k) => kept[k], removeItem: (k) => store.delete(k), setItem: (k) => (seen.failed = k) },
      fetch: async (path, { body }) => (seen.posts.push(JSON.parse(body)), during?.(store) ?? Response.json({ name: 'Ani' })),
    })
    await new Promise((r) => setTimeout(r, 5))
    return { ...seen, store, text: parts.p.textContent }
  }
  const full = await state(),
    search = '?code=c0de&state=' + full
  const active = 'yerevan.signing.v1', failure = 'yerevan.failed.v1', me = 'yerevan.me.v1', destination = 'yerevan.return.v1'
  const started = { [active]: JSON.stringify({ state: own, way: 'google' }) }
  const fine = await open(started, search)
  assert.deepEqual(fine.posts, [{ code: 'c0de', state: full }])
  assert.equal(JSON.parse(fine.store.get(me)).name, 'Ani')
  assert.equal(fine.store.has(active), false)
  assert.equal(fine.closed, 1)
  const stranger = await open({}, search)
  assert.deepEqual([stranger.posts.length, stranger.store.has(me)], [0, false])
  const next = 'z'.repeat(30)
  const newer = JSON.stringify({ state: next, way: 'google' })
  const other = await open({ [active]: newer, [destination]: JSON.stringify({ state: next, way: 'google', back: '/m/newer' }) }, search)
  assert.deepEqual([other.posts.length, other.went, other.store.get(active)], [0, '', newer])
  const wrongWay = await open(started, search, null, 'telegram')
  assert.deepEqual([wrongWay.posts.length, wrongWay.store.get(active)], [0, started[active]])
  const late = await open(started, search, (store) => { store.set(active, newer) })
  assert.deepEqual([late.posts.length, late.store.get(active), late.store.has(me)], [1, newer, false])
  const won = await open(Object.fromEntries(late.store), search.replace(own, next))
  assert.equal(JSON.parse(won.store.get(me)).name, 'Ani')
  const last = await open(started, search, (store) => {
    store.delete(active)
    store.set(me, 'newer account')
  })
  assert.equal(last.store.get(me), 'newer account')
  const error = '?error=server_error&state=' + full
  const cancel = '?error=access_denied&state=' + full
  for (const query of [error, cancel]) {
    const stale = await open({ [active]: newer }, query)
    assert.equal(stale.store.get(active), newer)
    assert.equal(stale.store.has(failure), false)
  }
  assert.equal((await open(started, cancel)).store.has(failure), false)
  assert.equal((await open(started, error)).store.get(failure), started[active])
  assert.equal((await open(started, search, () => new Response(null, { status: 400 }))).store.get(failure), started[active])
  const withBack = (back) => ({ ...started, [destination]: JSON.stringify({ state: own, way: 'google', back }) })
  const page = withBack('/m/w_0000000000')
  const back = await open(page, search)
  assert.equal(back.went, home + '/m/w_0000000000')
  assert.equal(back.failed, undefined)
  const failed = await open(page, error)
  assert.deepEqual([failed.went, failed.failed], [home + '/m/w_0000000000', 'yerevan.unsigned.v1'])
  assert.equal((await open(page, cancel)).failed, undefined)
  for (const wrong of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)']) assert.equal((await open(withBack(wrong), search)).went, '', wrong)
})

const storage = () => {
  const kept = new Map()
  return { kept, getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }
}
const card = 'e30.' + 'a'.repeat(64)

test('The game opens the window from a tap and hears when somebody signed in', () => {
  const store = storage(),
    page = new EventTarget(),
    opened = []
  page.open = (address) => (opened.push(address), {})
  const book = signBook(store, page)
  assert.equal(book.me, null)
  assert.equal(book.start('/wishes', 'google'), true)
  const { state } = JSON.parse(store.kept.get('yerevan.signing.v1'))
  assert.match(state, /^[0-9a-z]{30}$/)
  assert.deepEqual(opened, ['/wishes/sign/google?state=' + state])
  let news = 0
  book.watch(() => news++)
  page.dispatchEvent(new Event('focus'))
  assert.equal(news, 0)
  store.setItem('yerevan.me.v1', JSON.stringify({ name: 'Ani\u202e', via: 'google', card, face: 'AAAA' }))
  // A phone may tell only when the game is on screen again, and then twice.
  page.dispatchEvent(new Event('focus'))
  page.dispatchEvent(new Event('storage'))
  assert.equal(news, 1)
  assert.deepEqual(book.me, { name: 'Ani', via: 'google', card, face: 'AAAA' })
  book.out()
  assert.equal(book.me, null)
  assert.equal(book.asked, false)
  book.ask()
  assert.equal(book.asked, true)
  page.open = () => null
  assert.equal(book.start('/wishes', 'google'), false, 'the browser kept it closed')
  assert.equal(signBook({ getItem: () => null, setItem: () => { throw new Error('full') } }, { open: () => assert.fail('it could never come back') }).start('/wishes', 'google'), false)
})

test('What somebody put in the storage by hand is not a card', () => {
  for (const q of ['{broken', 'null', '7', JSON.stringify({ name: 'Ani' }), JSON.stringify({ name: 'Ani', card: 'x' }), JSON.stringify({ name: ' ', card })]) {
    const store = storage()
    store.setItem('yerevan.me.v1', q)
    assert.equal(signBook(store).me, null, q)
  }
  const store = storage()
  store.setItem('yerevan.me.v1', JSON.stringify({ name: 'Ani', card, face: '"><script>' }))
  assert.equal(signBook(store).me.face, '')
})

test('Apps that open pages inside themselves are told apart from browsers', () => {
  const phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
  for (const agent of [phone + 'Mobile/15E148', phone + 'Mobile/15E148 Instagram 300.0', phone + 'Mobile/15E148 [FBAN/FBIOS;FBAV/480]', 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36']) assert.equal(insideApp(agent), true, agent)
  for (const agent of [phone + 'Version/19.0 Mobile/15E148 Safari/604.1', phone + 'CriOS/130 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/19 Safari/605.1.15', '', undefined]) assert.equal(insideApp(agent), false, String(agent))
})

test('The game sends the card with a comment, and the heart of a comment by its own name', async () => {
  const asked = []
  let answer = { hearts: 1, comments: [{ id: 'c_abcdefghij', words: 'me too', name: 'Ani', hearts: 2, signed: true, face: true }], sign: ['google', 'constructor', 7] }
  globalThis.location ??= { href: home + '/play', origin: home }
  const game = cityWishes(async (path, { body } = {}) => (asked.push([path, body && JSON.parse(body)]), Response.json(answer)), [])
  await game.open('/wishes')
  assert.deepEqual(game.ways, [])
  const [comment] = (await game.talk('first-1')).comments
  assert.deepEqual(comment, { id: 'c_abcdefghij', words: 'me too', name: 'Ani', hearts: 2, signed: true, face: true })
  assert.deepEqual(game.ways, ['google'])
  assert.equal(game.face(comment.id), '/wishes/c_abcdefghij/photo')
  answer = { hearts: 3 }
  assert.deepEqual(await game.heart(comment.id, 'a'.repeat(20), true, 'first-1'), { hearts: 3 })
  assert.deepEqual(asked.at(-1), ['/wishes/c_abcdefghij/heart', { me: 'a'.repeat(20), on: true }])
  // The next look at the message asks again, so the new heart is counted.
  const before = asked.length
  await game.talk('first-1')
  assert.equal(asked.length, before + 1)
  await game.comment('first-1', { words: 'hi', name: 'Ani' }, 'a'.repeat(20), { card, face: 'AAAA' })
  assert.deepEqual(asked.at(-1)[1], { words: 'hi', name: 'Ani', me: 'a'.repeat(20), card, face: 'AAAA' })
  await game.comment('first-1', { words: 'hi', name: '' }, 'a'.repeat(20))
  assert.deepEqual(Object.keys(asked.at(-1)[1]), ['words', 'name', 'me'])
  // A message that waits for its yes can be answered too.
  const waiting = cityWishes(async (path) => (path === '/wishes' ? Response.json([]) : Response.json({ error: 'no', sign: ['telegram'] }, { status: 404 })), [])
  await waiting.open('/wishes')
  assert.deepEqual(await waiting.talk('w_abcdefghij'), { hearts: 0, comments: [] })
  assert.deepEqual(waiting.ways, ['telegram'])
  // The news about your own message say it as well, because its bubble does not ask again.
  const told = cityWishes(async (path) => Response.json(path === '/wishes' ? [] : path.includes('/news') ? [['first-1', { hearts: 1, comments: [], sign: ['google'] }]] : { hearts: 1, comments: [] }), [])
  await told.open('/wishes')
  assert.equal((await told.news(['first-1'])).length, 1)
  await told.talk('first-1')
  assert.deepEqual(told.ways, ['google'])
  assert.equal(game.canSignIn, true)
  // A copy of the game at another address cannot share the storage of the site.
  await game.open('https://another.example/wishes')
  await game.talk('first-2')
  assert.deepEqual(game.ways, [])
  assert.equal(game.canSignIn, false)
  await game.comment('first-2', { words: 'hi', name: 'Ani', signed: true }, 'a'.repeat(20), { card, face: 'AAAA' })
  assert.deepEqual(asked.at(-1)[1], { words: 'hi', name: '', me: 'a'.repeat(20) })
  await game.comment('first-2', { words: 'hi', name: 'Guest' })
  assert.deepEqual(asked.at(-1)[1], { words: 'hi', name: 'Guest' })
})

test('Somebody who writes a message first can sign in too, only on the site itself', async () => {
  const asked = [], before = globalThis.location
  globalThis.location = new URL(home + '/play')
  try {
    const card = 'card', me = { name: 'Ani', card, face: 'AAAA' }
    const game = cityWishes(async (path, { body, redirect } = {}) => {
      asked.push([path, body && JSON.parse(body), redirect])
      return Response.json(path.endsWith('/sign') ? { sign: ['google', 'telegram', 'other'] } : path.endsWith('/wishes') ? [] : { id: 'w_abcdefghij', wish: 'Hi', name: 'Ani', at, signed: true, face: true })
    }, [])
    await game.open('/wishes')
    assert.deepEqual(game.ways, [])
    assert.deepEqual(await game.findWays(), ['google', 'telegram'])
    await game.findWays()
    assert.equal(asked.filter(([path]) => path === '/wishes/sign').length, 1)
    await game.send({ wish: 'Hi', name: 'Ani' }, at, 'photo', 'm', me)
    assert.deepEqual(asked.at(-1).slice(1), [{ wish: 'Hi', name: 'Ani', place: '', at, me: 'm', photo: 'photo', card, face: 'AAAA' }, 'error'])
    const read = await game.read('w_abcdefghij')
    assert.deepEqual([read.signed, read.face, game.face(read.id), game.face('c_abcdefghij')], [true, true, '/wishes/w_abcdefghij/face', '/wishes/c_abcdefghij/photo'])
    // The card goes to no other address, and neither does the name that came with it.
    await game.open('https://another.example/wishes')
    const count = asked.length
    assert.deepEqual(await game.findWays(), [])
    assert.equal(asked.length, count)
    await game.send({ wish: 'Hi', name: 'Ani' }, at, null, 'm', me)
    assert.deepEqual(asked.at(-1).slice(1), [{ wish: 'Hi', name: '', place: '', at, me: 'm' }, undefined])
  } finally {
    globalThis.location = before
  }
})

test('The hearts you gave to comments are remembered with the others', () => {
  const store = storage(),
    shelf = heartShelf(store)
  shelf.set('w_abcdefghij', true)
  shelf.set('c_abcdefghij', true)
  const again = heartShelf(store)
  assert.ok(again.has('w_abcdefghij') && again.has('c_abcdefghij'))
  assert.equal(again.me, shelf.me)
})

test('Only the opener of a failed attempt receives one retry notice', () => {
  const store = storage(), page = new EventTarget()
  page.open = () => ({})
  const book = signBook(store, page)
  let failures = 0
  book.watch(() => {})
  book.start('/wishes', 'telegram', () => failures++)
  const attempt = store.getItem('yerevan.signing.v1')
  store.setItem('yerevan.failed.v1', JSON.stringify({ state: own, way: 'google' }))
  page.dispatchEvent(new Event('focus'))
  assert.equal(failures, 0)
  store.removeItem('yerevan.signing.v1')
  store.setItem('yerevan.failed.v1', attempt)
  page.dispatchEvent(new Event('storage'))
  page.dispatchEvent(new Event('focus'))
  assert.equal(failures, 1)
  book.start('/wishes', 'google')
  book.out()
  assert.equal(store.getItem('yerevan.signing.v1'), null)
  page.open = () => null
  assert.equal(book.start('/wishes', 'google'), false)
  assert.equal(store.getItem('yerevan.signing.v1'), null)
})

test('Provider signatures are checked, rotation works and a missing key cannot sign in', async () => {
  const provider = {}
  const { enter } = await city({ provider })
  assert.ok((await enter()).card)
  provider.signer = await pretendIssuer('local')
  assert.ok((await enter()).error, 'different signing key with the same id')
  provider.signer = { sign: (who) => url64({ alg: 'none' }) + '.' + url64(who) + '.' }
  assert.ok((await enter()).error)
  provider.keys = provider.signer = await pretendIssuer('rotated')
  assert.ok((await enter()).card)
  provider.keys = { keys: () => new Response(null, { status: 503 }) }
  assert.ok((await enter('telegram')).error)
  provider.keys = provider.signer = await pretendIssuer('telegram', 'ES256')
  assert.ok((await enter('telegram')).card)
  for (const who of [{ sub: '' }, { aud: ['g-id', 'other'] }, { azp: 'other' }]) assert.ok((await (await city({ who })).enter()).error)
})

test('A hidden thread hides photos and rejects hearts without blocking moderation or built-in messages', async () => {
  const { id, db, http, admin, comment, enter } = await city()
  const { card, face } = await enter()
  const { body: c } = await comment({ card, face })
  await admin('POST', c.id, { state: 'shown' })
  const photo = () => http('GET', c.id + '/photo')
  assert.equal((await photo()).headers.get('cache-control'), 'no-store')
  for (const state of ['waiting', 'refused']) {
    await db.run('UPDATE wishes SET state = ? WHERE id = ?', state, id)
    assert.equal((await photo()).status, 404)
    assert.equal((await http('POST', c.id + '/heart', { me: own })).status, 404)
    assert.equal((await admin('GET', c.id + '/photo')).status, 200)
    assert.deepEqual(await db.all('SELECT * FROM hearts'), [])
  }
  await admin('POST', id, { state: 'shown' })
  assert.equal((await photo()).status, 200)
  assert.equal((await http('POST', c.id + '/heart', { me: own })).body.hearts, 1)
  const { body: first } = await http('POST', 'first-1/comments', { card, face, words: 'hello' })
  await admin('POST', first.id, { state: 'shown' })
  assert.equal((await http('GET', first.id + '/photo')).status, 200)
  assert.equal((await http('POST', first.id + '/heart', { me: own })).body.hearts, 1)
})

test('A redirect from a token endpoint stops the exchange before any further fetch', async () => {
  for (const way of ['google', 'telegram']) {
    const { sent, enter } = await city({ provider: { redirect: true } })
    assert.ok((await enter(way)).error)
    assert.equal(sent.length, 1)
    assert.equal(sent[0].redirect, 'manual')
  }
})
