import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { limits, wishServer } from '../server/wishes.js'
import { atOnce, known, named } from '../server/firstNames.js'
import { card } from '../server/telegram.js'
import { sqlite } from '../server/local.mjs'
import { cityPoint } from '../src/republicPlan.js'
import { atScreen, beforeScreen, firstView, screenEarly } from '../src/screenSpot.js'
import { screenTurns } from '../src/screenTurns.js'
import { begin, invite, languageOf, languages, linesOf, readText, startOf, textSize, wishes, wordsOf } from '../src/bigScreenWishes.js'

const key = 'a-key-only-for-this-test'
async function city() {
  const clock = { now: 1798700000000 }
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt', now: () => clock.now })
  const ask = async (method, path = '', { body, ip = '10.0.0.1', headers = {} } = {}) => {
    const r = await handle(new Request('http://city/' + path, { method, body: body && JSON.stringify(body), headers }), path.split('?')[0], ip)
    return { status: r.status, body: await r.json() }
  }
  const admin = (method, path, body) => ask(method, 'approve/' + path, { body, headers: { authorization: 'Bearer ' + key } })
  const put = (text, more = {}, ip) => ask('POST', 'screen', { body: { text, lang: 'hy', ...more }, ip })
  const texts = async () => (await ask('GET', 'screen')).body.map((q) => q.text)
  return { clock, db, ask, admin, put, texts }
}

test('There are ten lines to start with, each in three languages and with its own key', () => {
  assert.equal(wishes.length, 10)
  assert.equal(new Set(wishes.map((q) => q.key)).size, 10)
  for (const q of wishes)
    for (const lang of languages) {
      assert.ok(q[lang].endsWith(','), q.key + ' ' + lang)
      // Pressing one and writing on is found again, so another one can take its place.
      const { key, rest } = startOf(begin(q.key, lang, 'Ани'))
      assert.deepEqual([key, rest], [q.key, 'Ани'])
      assert.equal(startOf(begin(q.key, lang)).rest, '')
      assert.ok(Array.from(begin(q.key, lang)).length < textSize - 30)
    }
})

test('A message goes up the way it was typed, without what was left open at its end', () => {
  assert.equal(readText('  Мама,  я тебя люблю ❤️ '), 'Мама, я тебя люблю ❤️')
  assert.equal(readText('Happy New Year, '), 'Happy New Year')
  assert.equal(readText('Will you marry me, ?'), 'Will you marry me?')
  assert.equal(readText('Hi\u202e there\nYerevan'), 'Hi there Yerevan')
  assert.equal(readText('👨‍👩‍👧 2027'), '👨‍👩‍👧 2027')
  assert.equal(readText('a' + '\u0301'.repeat(30) + 'b').length < 6, true)
  for (const none of ['', ' ', ', ,', '?!', 'A', null, undefined]) assert.equal(readText(none), '')
  assert.equal(Array.from(readText('ա'.repeat(200))).length, textSize)
})

test('The name is big and what stands before it small, any other message is all big', () => {
  const both = (text) => Object.values(wordsOf({ text, sky: 'gold' }))
  assert.deepEqual(both('I love you, narine'), ['rose', 'I love you,', 'Narine'])
  assert.deepEqual(both('Will you marry me, Kate'), ['rose', 'Will you marry me,', 'Kate?'])
  assert.deepEqual(both('Will you marry me, Kate?'), ['rose', 'Will you marry me,', 'Kate?'])
  assert.deepEqual(both('Давай поженимся, Анна'), ['rose', 'Давай поженимся,', 'Анна'])
  assert.deepEqual(both('Happy New Year'), ['night', '', 'Happy New Year'])
  assert.deepEqual(both('Happy New Year, Ani, Aram and Nare'), ['night', 'Happy New Year,', 'Ani, Aram and Nare'])
  assert.deepEqual(both('Мама, я тебя люблю'), ['gold', 'Мама,', 'Я тебя люблю'])
  assert.deepEqual(both('Ani, Aram, Nare'), ['gold', '', 'Ani, Aram, Nare'])
  assert.deepEqual(both('I love you so much'), ['gold', '', 'I love you so much'])
  assert.deepEqual(both('Barevner from LA'), ['gold', '', 'Barevner from LA'])
  assert.equal(wordsOf({ text: 'Hello', sky: 'pink' }).sky, 'night')
  assert.equal(startOf('you’re late AGAIN, Aram').key, 'late')
  assert.equal(startOf("You're late again, Aram").key, 'late')
  assert.deepEqual(['Բարև, Անի', 'ԲԱՐԵՎ, Անի', 'Բարև՛, Անի'].map((text) => startOf(text).rest), ['Անի', 'Անի', 'Անի'])
  assert.deepEqual([startOf('Barev Ani'), startOf('Barev Ani', true).rest, startOf('Barevner', true)], [null, 'Ani', null])
  for (const lang of [...languages, 'de']) assert.ok(invite(lang).top && invite(lang).big)
})

test('Long messages break into two or three lines, a name never does without a reason', () => {
  const box = { width: (word) => word.length * 0.6, room: 900, tall: 264, most: 170 }
  assert.deepEqual(linesOf('Narine', box).lines, ['Narine'])
  assert.deepEqual(linesOf('Mary Ann', box).lines, ['Mary Ann'])
  const { lines, size } = linesOf('My dear grandma in Gyumri, I will come to see you very soon, I promise', box)
  assert.ok(lines.length > 1 && lines.length < 4)
  assert.ok(size > 40)
  assert.equal(lines.join(' '), 'My dear grandma in Gyumri, I will come to see you very soon, I promise')
  for (const line of lines) assert.ok(box.width(line) * size < 901)
  assert.deepEqual(linesOf('W'.repeat(80), box).lines.length, 1)
})

test('A message has the language of its letters', () => {
  assert.equal(languageOf('Անահիտ', 'en'), 'hy')
  assert.equal(languageOf('Анна', 'hy'), 'ru')
  assert.equal(languageOf('Emma', 'ru'), 'ru')
  assert.equal(languageOf('Emma', 'de'), 'en')
})

test('A ready line and a known first name go up at once, own words wait for a yes', async () => {
  const { ask, admin, put, texts } = await city()
  const ani = await put('Շնորհավոր Նոր տարի, անահիտ')
  assert.equal(ani.status, 201)
  assert.equal(ani.body.up, true)
  assert.equal(ani.body.text, 'Շնորհավոր Նոր տարի, Անահիտ')
  const [first] = (await ask('GET', 'screen')).body
  assert.deepEqual([first.id, first.text, first.lang, first.sky], [ani.body.id, 'Շնորհավոր Նոր տարի, Անահիտ', 'hy', 'night'])
  const own = await put('Grandma, I passed the exam!', { lang: 'en', sky: 'gold' })
  assert.equal(own.body.up, false)
  assert.equal((await texts()).length, 1)
  assert.equal((await ask('GET', 'screen/' + own.body.id)).status, 404)
  const [waiting] = (await admin('GET', 'list')).body.wishes
  assert.equal(waiting.wish, 'Grandma, I passed the exam!')
  assert.ok(waiting.screen)
  await admin('POST', own.body.id, { state: 'shown' })
  assert.equal((await texts()).length, 2)
  assert.deepEqual((await ask('GET', 'screen/' + own.body.id)).body, { id: own.body.id, text: 'Grandma, I passed the exam!', lang: 'en', sky: 'gold' })
  // Taken down again, and removed by its writer.
  await admin('POST', own.body.id, { state: 'refused' })
  assert.equal((await ask('DELETE', ani.body.id, { headers: { 'x-wish-lock': ani.body.lock } })).status, 200)
  assert.deepEqual(await texts(), [])
})

test('Only words that nobody can hurt with go up without a yes', () => {
  for (const good of ['Happy New Year', 'С Новым годом!', 'Happy New Year, Ani', 'I love you, mama ❤️', 'Ani', 'Barev, Ani, Aram and Nare!', 'Happy New Year Ani', 'С Новым годом Анна!', 'Բարև, Անի ջան', 'ԲԱՐԵՎ, ՍԵՎԱԿ', 'Спасибо тебе за все, мама', 'Ереван ждет тебя, Алена', 'mama jan', 'Ani, mama and Aram', 'Բարև՛, Անի և Արամ', 'I miss you so much, Mary Ann']) assert.ok(atOnce(good), good)
  for (const wait of ['Happy New Year, Jesus Loves You', 'I love you so much', 'Barev, Anna Dura', 'Ani 🇹🇷', 'Happy New Year, 🖕', 'Ani www.site.am', 'and', 'Barev, and', 'Barev, Nikol', 'С Новым годом, Вова баба', 'Вова, баба', 'Арам дочка', 'Barev, Rob Mom and Dad', 'Barev, Ani Everyone', 'Ani Aram Nare', 'Barev, аni', 'You’re late again, 123', '❤️']) assert.ok(!atOnce(wait), wait)
  assert.ok(known('Анна-Мария') && known('Mary Ann') && !known('Анна Дура') && !known(''))
  assert.equal(named('Barev, NARINE and mary ann!'), 'Barev, Narine and Mary Ann!')
  assert.equal(named('ani'), 'Ani')
  assert.equal(named('Happy New Year ani'), 'Happy New Year Ani')
  assert.equal(named('Barev, my DEAR city'), 'Barev, my DEAR city')
})

test('The server takes only real words, and puts its own sky behind a ready line', async () => {
  const { ask, put } = await city()
  for (const none of ['', ' , ', '?', null, 7]) assert.equal((await put(none)).status, 400, String(none))
  assert.equal((await ask('POST', 'screen', { body: {} })).status, 400)
  const odd = (await put({ a: 1 }, { sky: ['gold'], lang: { b: 2 } })).body
  assert.deepEqual([odd.sky, odd.lang, odd.up], ['night', 'en', false])
  assert.equal((await put('I love you, Ani', { sky: 'gold' })).body.sky, 'rose')
  assert.equal(Array.from((await put('б'.repeat(300))).body.text).length, textSize)
})

test('Names that were put up before whole messages stay, and an older game still understands', async () => {
  const { ask, db, texts, clock } = await city()
  assert.deepEqual(await texts(), [])
  await db.run("INSERT INTO comments (id, wish, words, name, state, made, decided, lock, who) VALUES ('c_0000000001', 'screen', 'Hayko', 'newyear en', 'shown', 1, 1, 'x', 'y')")
  assert.deepEqual(await texts(), ['Happy New Year, Hayko'])
  const { body } = await ask('POST', 'screen', { body: { name: 'Kate', wish: 'marry', lang: 'en' } })
  assert.deepEqual([body.up, body.name, body.text], [true, 'Kate', 'Will you marry me, Kate'])
  // An older game puts the question mark there itself.
  clock.now += 1000
  assert.equal((await ask('POST', 'screen', { body: { text: 'Will you marry me, Ani?' } })).body.name, 'Ani')
  assert.deepEqual((await ask('GET', 'screen')).body.map((q) => [q.wish, q.lang, q.name]), [['marry', 'en', 'Ani'], ['marry', 'en', 'Kate'], ['newyear', 'en', 'Hayko']])
  for (const bad of [{ name: 'Ani', wish: 'constructor', lang: 'en' }, { name: 'Ani', wish: 'newyear', lang: 'xx' }, { name: '', wish: 'newyear', lang: 'en' }]) assert.equal((await ask('POST', 'screen', { body: bad })).status, 400)
})

const hello = (name) => 'Barev, ' + name
test('One person cannot fill the whole screen', async () => {
  const { put, texts, clock } = await city()
  for (const name of ['Ani', 'Aram', 'Anna', 'Arman', 'Armen', 'Nare']) await put(hello(name))
  assert.equal((await texts()).length, limits.screenEach)
  clock.now += 1000
  await put(hello('Emma'), {}, '10.0.0.2')
  assert.equal((await texts())[0], hello('Emma'))
  // The same message takes one turn, whoever sends it.
  await put(hello('emma'), {}, '10.0.0.3')
  assert.equal((await texts()).filter((q) => q === hello('Emma')).length, 1)
})

test('A family on one WiFi has room for all its names, one connection not for the whole screen', async () => {
  const { ask, put, texts } = await city()
  const many = ['Ani', 'Aram', 'Anna', 'Arman', 'Armen', 'Nare', 'Emma', 'David', 'Kate', 'Tigran', 'Mane', 'Lilit', 'Gor', 'Hayk']
  for (const [i, name] of many.slice(0, 6).entries()) await put(hello(name), { me: String(i).repeat(24) })
  assert.equal((await texts()).length, 6)
  for (const [i, name] of many.slice(6).entries()) await put(hello(name), { me: 'abcdefgh'[i].repeat(24) })
  assert.equal((await texts()).length, limits.screenLine)
  // The screen does not use up the comments of the same connection.
  for (let i = many.length; i < limits.commentsPerDay + 1; i++) assert.equal((await put('Ani')).status, 201)
  assert.ok(limits.screenPerDay > limits.commentsPerDay)
  const { body } = await ask('POST', '', { body: { wish: 'Barev', name: 'A', place: 'B', at: ['1', '2', '0', '0'] } })
  assert.equal((await ask('POST', body.id + '/comments', { body: { words: 'Hi' } })).status, 201)
})

test('One browser and one connection can ask for so many own words a day, ready lines go on', async () => {
  const { put, admin } = await city(),
    me = 'a'.repeat(24)
  const first = await put('Own words', { me })
  await admin('POST', first.body.id, { state: 'shown' })
  for (let i = 1; i < limits.screenWordsEach; i++) assert.equal((await put('Own words number ' + i, { me })).status, 201)
  assert.equal((await put('One too many', { me })).status, 429)
  assert.equal((await put('Barev, Ani', { me })).status, 201)
  // A mobile network is one connection for many phones.
  for (let i = limits.screenWordsEach; i < limits.screenWordsPerDay; i++) assert.equal((await put('Own words number ' + i, { me: String(100000 + i).repeat(4) })).status, 201)
  assert.equal((await put('One too many', { me: 'b'.repeat(24) })).status, 429)
  assert.equal((await put('Own words from a neighbour', {}, '10.0.0.2')).status, 201)
})

test('A muted writer meets the same limit, and a message with its own No stays away', async () => {
  const { ask, put, admin, clock } = await city(),
    me = 'a'.repeat(24)
  const no = await put('Barev, Ani', { me })
  clock.now += 60000
  await admin('POST', no.body.id, { state: 'refused' })
  const bad = await put('Something rude', { me })
  await admin('POST', bad.body.id, { mute: true })
  assert.equal((await ask('GET', 'screen/' + no.body.id)).status, 404)
  for (let i = 0; i < limits.screenWordsPerDay; i++) await put('Barev, Aram', { me })
  assert.equal((await put('More own words', { me })).status, 201)
})

test('A muted writer cannot put up even a known name, and is not told', async () => {
  const { ask, put, texts, admin } = await city()
  const bad = await put('Something rude', { me: 'a'.repeat(24) })
  await admin('POST', bad.body.id, { mute: true })
  const next = await put('Barev, Ani', { me: 'a'.repeat(24) })
  assert.equal(next.body.up, true)
  assert.deepEqual(await texts(), [])
  assert.equal((await ask('GET', 'screen/' + next.body.id)).body.text, 'Barev, Ani')
  // The one that got a No of its own is gone, and so are own words.
  assert.equal((await ask('GET', 'screen/' + bad.body.id)).status, 404)
  const odd = await put('One more thing', { me: 'a'.repeat(24) })
  assert.equal(odd.body.up, false)
  assert.equal((await ask('GET', 'screen/' + odd.body.id)).status, 404)
})

test('The words on the screen never show up as comments or messages', async () => {
  const { ask, put } = await city()
  const { body } = await put('Ani')
  assert.deepEqual((await ask('GET')).body, [])
  assert.equal((await ask('GET', 'screen/comments')).status, 404)
  assert.equal((await ask('POST', body.id + '/heart', { body: { me: 'a'.repeat(24), on: true } })).status, 404)
})

test('Telegram says that the words are for the screen', () => {
  const { text } = card({ id: 'c_0123456789', wish: 'Barev, Ani', name: '', under: 'screen', screen: true, state: 'waiting' })
  assert.match(text, /^For the big screen on Republic Square:\n\nBarev, Ani/)
  assert.doesNotMatch(text, /No name|Comment on/)
})

test('Every line of the card is there in Armenian and Russian', () => {
  const code = readFileSync(new URL('../src/bigScreenCard.js', import.meta.url), 'utf8')
  const lines = [...code.matchAll(/say\('((?:[^'\\]|\\.)*)'\)/g)].map(([, q]) => q)
  assert.ok(lines.length > 10)
  for (const lang of ['hy', 'ru']) {
    const all = Object.assign({}, ...JSON.parse(readFileSync(new URL(`../public/words/${lang}.json`, import.meta.url), 'utf8')).parts.map((q) => q.lines))
    for (const line of lines) assert.ok(all[line], lang + ': ' + line)
  }
})

test('A shared message opens a page with its words, and nothing else on the address', async () => {
  const db = await sqlite(':memory:'),
    handle = wishServer({ db, key, salt: 'salt' })
  const page = async (id, method = 'GET') => handle(new Request('https://city/m/' + id, { method }), 'm/' + id, '10.0.0.1')
  const send = async (text, more) => (await handle(new Request('https://city/screen', { method: 'POST', body: JSON.stringify({ text, ...more }) }), 'screen', '10.0.0.1')).json()
  const { id } = await send('Երևանը քեզ սպասում է, Անահիտ')
  const shown = await page(id),
    html = await shown.text()
  assert.equal(shown.status, 200)
  assert.match(html, /<meta property="og:title" content="Անահիտ, քո անունը/)
  assert.match(html, new RegExp('start=screen&amp;id=' + id))
  assert.match(html, /<p style="font-size:4\.7cqw">Երևանը քեզ սպասում է,<\/p><h1[^>]*><span>Անահիտ<\/span><\/h1>/)
  assert.equal(await (await page(id, 'HEAD')).text(), '')
  // One that waits for its yes says nothing at all. After it the page has every word.
  const own = await send('Grandma <b>Rosa</b>, we are coming home in the summer', { lang: 'en', sky: 'dawn' })
  const waits = await page(own.id)
  assert.equal(waits.status, 404)
  assert.doesNotMatch(await waits.text(), /Rosa/)
  await handle(new Request('http://city/approve/' + own.id, { method: 'POST', body: JSON.stringify({ state: 'shown' }), headers: { authorization: 'Bearer ' + key } }), 'approve/' + own.id, '10.0.0.1')
  const words = await (await page(own.id)).text()
  assert.match(words, /og:title" content="“Grandma &#60;b&#62;Rosa/)
  assert.match(words, /screen\/dawn\.jpg/)
  assert.doesNotMatch(words, /<b>|undefined|null/)
  assert.ok(words.match(/<h1.*<\/h1>/)[0].split('<span>').length > 2)
  // An emoji keeps its colours, and a long first line gets smaller letters instead of a second line.
  const glad = await (await page((await send('Թող բոլոր երազանքներդ իրականանան, Անի ❤️')).id)).text()
  assert.match(glad, /Անի <i>❤️<\/i><\/span>/)
  assert.ok(Number(glad.match(/<p style="font-size:([\d.]+)cqw/)[1]) < 4.7)
})

test('The page of a message has its four skies and one picture for the chats, all light', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const { wishes } = await import('../src/bigScreenWishes.js')
  const files = [...new Set(wishes.map((q) => q.sky)), 'link'].map((name) => name + '.jpg').sort()
  assert.deepEqual(readdirSync('web/screen').sort(), files)
  for (const name of files) assert.ok(statSync('web/screen/' + name).size < 130000, name)
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /readdirSync\('web\/screen'\)/)
})
test('Everybody on the list gets a turn, also when the list is asked for again and again', () => {
  const turns = screenTurns({ lang: 'en', now: new Date(2027, 1, 1) })
  const list = Array.from({ length: 24 }, (_, i) => ({ id: 'c_' + i, text: 'N' + i, sky: 'rose', lang: 'en' }))
  const seen = new Map()
  turns.set(list)
  for (let i = 0; i < 90; i++) {
    if (i % 5 === 4) turns.set(list)
    const { big } = turns.next()
    seen.set(big, (seen.get(big) || 0) + 1)
  }
  for (const q of list) assert.ok(seen.get(q.text) >= 2, q.text)
  assert.ok(seen.get('Your words') >= 2)
  // Whoever is new comes next, and nobody is skipped or seen twice because of it.
  const some = screenTurns({ lang: 'en' })
  some.set(list.slice(0, 5))
  assert.deepEqual([some.next().big, some.next().big], ['N0', 'N1'])
  some.set([{ ...list[9], id: 'c_new', text: 'New' }, ...list.slice(1, 5)])
  assert.deepEqual([some.next().big, some.next().big, some.next().big], ['New', 'N2', 'N3'])
})
test('After each stranger comes the message somebody is there for', () => {
  const turns = screenTurns({ lang: 'en', now: new Date(2027, 1, 1) })
  turns.set(['Anna', 'Emma', 'David'].map((name, i) => ({ id: 'c_' + i, text: 'I love you, ' + name, lang: 'en' })))
  turns.invite({ id: 'c_9', text: 'I love you, Narine', lang: 'en' })
  const seen = Array.from({ length: 6 }, () => turns.next().big)
  assert.equal(seen.filter((big) => big === 'Narine').length, 3)
  assert.equal(new Set(seen).size, 4)
})
test('The screen can be written on from both sides, but not from its edge or from far away', async () => {
  const { atScreen, nearScreen } = await import('../src/screenSpot.js')
  for (const [x, z, near] of [[0, 9, true], [0, -9, true], [0, 0.2, false], [11, 5, false], [0, 15, false], [0, -13, false]]) assert.equal(nearScreen({ ...atScreen(x, z), y: 0.2 }), near, `${x} ${z}`)
})

test('A new player begins on the plaza with the whole screen in the picture and the tree beside it', () => {
  const tree = cityPoint(2, 0)
  // The city's camera: how wide it sees, on a phone and on a computer.
  for (const [upright, half] of [[true, 0.3], [false, 0.82]]) {
    const q = firstView(upright)
    const aside = (p) => {
      const a = Math.atan2(p.x - q.x, q.z - p.z) - q.yaw
      return Math.atan2(Math.sin(a), Math.cos(a))
    }
    assert.ok(beforeScreen(q).z < -15, 'on the side of the plaza')
    // The camera stands about five metres behind the player.
    for (const x of [-7.2, 7.2]) assert.ok(Math.abs(aside(atScreen(x, 0))) < half, `${upright} ${x} ${aside(atScreen(x, 0))}`)
    if (!upright) assert.ok(Math.abs(aside(tree)) < half)
  }
})

test('The big screen comes along with the other files, and the city opens without it when it is lost', async () => {
  let ready = 0
  await screenEarly(async () => ({ prepare: async () => ready++ }))
  assert.equal(ready, 1, 'its letters and its mountain too')
  await screenEarly(() => Promise.reject(new Error('no connection')))
  // Asked for before anybody waits for the other files, and only where it is in the picture.
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  const early = main.indexOf("if (view === 'screen') screenEarly()")
  assert.ok(early > 0 && early < main.indexOf('const files = await'))
})
