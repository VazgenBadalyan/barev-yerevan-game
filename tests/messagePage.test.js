import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { wishServer } from '../server/wishes.js'
import { existsSync, readdirSync, statSync } from 'node:fs'
import sharp from 'sharp'
import { language } from '../server/messagePage.js'
import { nearestView } from '../src/nearestView.js'
import views from '../server/views.json' with { type: 'json' }
import { sqlite } from '../server/local.mjs'
import { packWords } from '../src/wishLink.js'

const key = 'a-key-only-for-this-test',
  at = [-6154, 3770.4, 45.8, 5.7]
async function city(more = {}) {
  let now = 1798000000000
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => ++now, ...more })
  const ask = (method, path, body, headers = {}) => handle(new Request('https://city.example/' + path, { method, body: body && JSON.stringify(body), headers }), path, '10.0.0.1')
  const add = async (wish, more = {}) => (await ask('POST', '', { wish, name: 'Ani, Gyumri', place: 'Opera', at, ...more })).json()
  const decide = (id, state) => ask('POST', 'approve/' + id, { state }, { authorization: 'Bearer ' + key })
  const page = async (id, lang = 'en-GB') => {
    const r = await ask('GET', 'm/' + id, undefined, { 'accept-language': lang })
    return { status: r.status, headers: r.headers, html: await r.text() }
  }
  return { ask, add, decide, page, db }
}

test('A shared message has a page with its words, for people and for chat previews', async () => {
  const { add, decide, page } = await city()
  const { id } = await add('More trees & "shade" <script>alert(1)</script>')
  const other = await add('Peace')
  await decide(id, 'shown')
  await decide(other.id, 'shown')
  const { status, headers, html } = await page(id)
  assert.equal(status, 200)
  assert.match(headers.get('content-type'), /^text\/html/)
  assert.equal(headers.get('x-robots-tag'), 'noindex')
  // Nobody's words turn into code.
  assert.ok(!html.includes('<script>alert'))
  assert.match(html, /<h1>More trees &#38; &#34;shade&#34; &#60;script&#62;/)
  assert.match(html, /og:title" content="“More trees &#38; /)
  assert.match(html, /og:description" content="Ani, Gyumri · Opera\. Open it/)
  // The picture in a chat is the place where it was written.
  assert.match(html, /og:image" content="https:\/\/city\.example\/views\/singing-fountains\.jpg"/)
  assert.match(html, /og:image:width" content="1080">\n<meta property="og:image:height" content="900"/)
  assert.ok(html.includes(`og:url" content="https://city.example/m/${id}"`))
  // It leads to the spot, to other messages and to writing one.
  assert.match(html, /id="spot" href="\/\?start=wish&#38;at=-6154,3770\.4,45\.8,5\.7#m=/)
  assert.ok(html.includes(`<a href="/m/${other.id}">Peace<small>Ani, Gyumri · Opera</small></a>`))
  assert.match(html, /href="\/\?start=wish">Leave your own</)
})

test('The page never tells the words of a message without its yes', async () => {
  const { add, decide, page } = await city()
  const { id } = await add('A secret for now')
  const waiting = await page(id)
  assert.equal(waiting.status, 200)
  assert.ok(!waiting.html.includes('secret') && !waiting.html.includes('Gyumri'))
  assert.match(waiting.html, /og:title" content="Somebody left you a message in Yerevan"/)
  await decide(id, 'refused')
  const refused = await page(id)
  assert.equal(refused.status, 404)
  // Then the link cannot bring the words back either.
  assert.ok(!refused.html.includes('id="message"') && refused.html.includes('not in the city any more'))
  assert.equal((await page('w_0000000000')).status, 404)
  await decide(id, 'shown')
  assert.match((await page(id)).html, /A secret for now/)
})

test('The page reads the words that travel in the link, in every alphabet', async () => {
  const { add, page } = await city()
  const { id } = await add('Something')
  const { html } = await page(id)
  const script = html.match(/<script nonce="[^"]+">([^]*?)<\/script>/)[1]
  const words = runInNewContext(script.slice(script.indexOf('function words'), script.indexOf('// Until a message')) + ';words', { atob })
  for (const line of ['Ես քեզ սիրում եմ, Երևան', 'Скучаю по этому двору', 'See you in 2027 🎉 👩‍👩‍👧', 'a\nb\nc']) assert.equal(words(packWords(line)), line)
  assert.equal(words('%%%'), '')
})

test('The page shows hearts, answers and a photo, and speaks the language of the browser', async () => {
  const { ask, add, decide, page } = await city({ counts: { host: 'https://count.example' } })
  const { id } = await add('Papik used to bring me here')
  await decide(id, 'shown')
  await ask('POST', id + '/heart', { me: 'abcdefghij0123456789', on: true })
  const { id: said } = await (await ask('POST', id + '/comments', { words: 'Mine <b>too</b>', name: 'Aram' })).json()
  assert.ok(!(await page(id)).html.includes('Mine'))
  await decide(said, 'shown')
  const { html, headers } = await page(id, 'hy-AM,hy;q=0.9,en;q=0.8')
  assert.match(html, /<html lang="hy">/)
  assert.match(html, /Տեսնել տեղում/)
  assert.match(html, /"hearts":1/)
  assert.match(html, /<li><span><b>Aram<\/b>Mine &#60;b&#62;too/)
  // Nobody can sign in or leave an email here, because this city has no keys and no chat.
  assert.ok(!html.includes('data-way') && !html.includes('type="email"'))
  // Counting is there only when the site counts.
  assert.match(headers.get('content-security-policy'), /connect-src 'self' https:\/\/count\.example;/)
  assert.match(html, /src="\/visits\.js"/)
  assert.ok(!(await (await city()).page('w_0000000000')).html.includes('visits.js'))
  assert.deepEqual(['ru-RU,ru;q=0.9', 'fr,ru;q=0.5', 'de-DE', '', null].map(language), ['ru', 'ru', 'en', 'en', 'en'])
})

test('The page offers what this city has: ways to sign in, faces and hearts on comments', async () => {
  const keys = { id: 'x', secret: 'y' }
  const { ask, add, decide, page, db } = await city({ signIn: { google: keys, telegram: keys } })
  const { id } = await add('Papik used to bring me here')
  await decide(id, 'shown')
  const said = []
  for (const name of ['Ani "A" <P>', 'Aram']) {
    said.push((await (await ask('POST', id + '/comments', { words: 'Mine too', name })).json()).id)
    await decide(said.at(-1), 'shown')
  }
  await db.run('INSERT INTO signed (comment, via, face) VALUES (?, ?, ?)', said[0], 'google', '')
  await db.run('INSERT INTO signed (comment, via, face) VALUES (?, ?, ?)', said[1], 'telegram', 'AAAA')
  await ask('POST', said[1] + '/heart', { me: 'abcdefghij0123456789', on: true })
  const { html, headers } = await page(id)
  assert.deepEqual(html.match(/data-way="\w+"/g), ['data-way="google"', 'data-way="telegram"'])
  assert.match(html, /<i class="face" aria-hidden="true">A<\/i><span><b>Ani &#34;A&#34; &#60;P&#62;<\/b>/)
  assert.ok(html.includes(`src="/wishes/${said[1]}/photo"`))
  assert.ok(html.includes(`data-id="${said[1]}" data-n="1"`))
  assert.match(headers.get('content-security-policy'), /img-src 'self' data:;/)
  // Google refuses to sign anybody in inside another app.
  const inside = await ask('GET', 'm/' + id, undefined, { 'user-agent': 'Mozilla/5.0 (iPhone) Instagram 300.0' })
  assert.deepEqual((await inside.text()).match(/data-way="\w+"/g), ['data-way="telegram"'])
})

test('A message that came with the game has a page too', async () => {
  const { page } = await city({ first: (id) => (id === 'first-1' ? { wish: 'Get ready', name: 'Ani, Glendale', place: 'Opera' } : null) })
  const { status, html } = await page('first-1')
  assert.equal(status, 200)
  assert.match(html, /<h1>Get ready<\/h1>/)
  assert.equal((await page('first-2')).status, 404)
})

test('The page shows the place where the message was left', async () => {
  const { add, decide, page } = await city()
  const [name, x, z, turn] = views[0]
  const { id } = await add('Right here', { at: [x + 4, z, turn, 0] })
  // The picture is there from the start. It tells nothing about the words.
  assert.ok((await page(id)).html.includes(`url(/views/${name}.jpg)`))
  await decide(id, 'shown')
  assert.ok((await page(id)).html.includes(`url(/views/${name}.jpg)`))
  // Too far from every picture, Ararat stays.
  const far = await add('On the edge of the map', { at: [-9000, 9000, 0, 0] })
  assert.ok(!(await page(far.id)).html.includes('/views/'))
  assert.match((await page(far.id)).html, /og:image" content="https:\/\/city\.example\/cover\.jpg"/)
  await decide(id, 'refused')
  assert.ok(!(await page(id)).html.includes('/views/'))
})

test('The nearest picture that looks the same way wins', () => {
  const list = [['north', 0, 0, 0], ['south', 5, 0, 180], ['away', 80, 0, 180]]
  const from = (x, turn) => nearestView({ x, z: 0, yaw: (turn * Math.PI) / 180 }, list)
  assert.equal(from(0, 10), '/views/north.jpg')
  assert.equal(from(0, -170), '/views/south.jpg')
  assert.equal(from(75, 0), '/views/away.jpg')
  assert.equal(from(400, 0), '')
  assert.equal(nearestView(null, list), '')
})

test('Every place has its picture, and none is heavy', async () => {
  const waiting = ['tall', 'wide'].flatMap((shape) => [shape, shape + '-winter']).map((name) => `opening-${name}.webp`)
  assert.deepEqual(readdirSync('web/views').sort(), [...views.map(([name]) => name + '.jpg'), ...waiting].sort())
  // The first view of the city, on the page that loads the game.
  for (const name of waiting) assert.ok(statSync('web/views/' + name).size < 160000, name)
  for (const [name, ...at] of views) {
    assert.match(name, /^[a-z0-9-]+$/)
    assert.ok(at.length === 3 && at.every(Number.isFinite))
    assert.ok(existsSync(`web/views/${name}.jpg`) && statSync(`web/views/${name}.jpg`).size < 170000, name)
    const { width, height } = await sharp(`web/views/${name}.jpg`).metadata()
    assert.deepEqual([width, height], [1080, 900], name)
  }
})
