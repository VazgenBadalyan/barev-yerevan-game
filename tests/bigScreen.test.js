import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { limits, wishServer } from '../server/wishes.js'
import { known } from '../server/firstNames.js'
import { card } from '../server/telegram.js'
import { sqlite } from '../server/local.mjs'
import { cityPoint } from '../src/republicPlan.js'
import { atScreen, beforeScreen, firstView, screenEarly } from '../src/screenSpot.js'
import { screenTurns } from '../src/screenTurns.js'
import { languageOf, languages, nameSize, readName, tidyName, wishes, wordsOf } from '../src/bigScreenWishes.js'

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
  const put = (name, more = {}, ip) => ask('POST', 'screen', { body: { name, wish: 'newyear', lang: 'hy', ...more }, ip })
  const names = async () => (await ask('GET', 'screen')).body.map((q) => q.name)
  return { clock, ask, admin, put, names }
}

test('There are ten wishes, each in three languages and with its own key', () => {
  assert.equal(wishes.length, 10)
  assert.equal(new Set(wishes.map((q) => q.key)).size, 10)
  for (const q of wishes) for (const lang of languages) assert.ok(q[lang].endsWith(','), q.key + ' ' + lang)
  assert.deepEqual(wordsOf({ wish: 'marry', name: 'Kate', lang: 'en' }), { sky: 'rose', top: 'Will you marry me,', name: 'Kate?' })
  assert.equal(wordsOf({ wish: 'marry', name: 'Анна', lang: 'ru' }).name, 'Анна')
})

test('A name has only letters, one or two words, and a capital', () => {
  assert.equal(readName('  анна-мария '), 'Анна-Мария')
  assert.equal(readName('mary ann'), 'Mary Ann')
  assert.equal(readName('NARINE'), 'Narine')
  assert.equal(readName('Անահիտ'), 'Անահիտ')
  assert.equal(readName('www.site.am/1'), 'Wwwsiteam')
  assert.equal(readName('❤️ 123 .'), '')
  assert.equal(readName('A'), '')
  assert.equal(readName("O'Neil"), "O'Neil")
  assert.ok(Array.from(tidyName('ա'.repeat(60))).length <= nameSize)
  assert.equal(readName('a\u202eb'), 'Ab')
  // Typing a space between two names must not eat it.
  assert.equal(tidyName('Mary '), 'Mary ')
})

test('The wish follows the letters of the name', () => {
  assert.equal(languageOf('Անահիտ', 'en'), 'hy')
  assert.equal(languageOf('Анна', 'hy'), 'ru')
  assert.equal(languageOf('Emma', 'ru'), 'ru')
  assert.equal(languageOf('Emma', 'de'), 'en')
})

test('A known first name goes up at once, everything else waits for a yes', async () => {
  const { ask, admin, put, names } = await city()
  const ani = await put('անահիտ')
  assert.equal(ani.status, 201)
  assert.equal(ani.body.up, true)
  assert.deepEqual((await ask('GET', 'screen')).body, [{ id: ani.body.id, wish: 'newyear', lang: 'hy', name: 'Անահիտ' }])
  const odd = await put('Zzyzx')
  assert.equal(odd.body.up, false)
  assert.deepEqual(await names(), ['Անահիտ'])
  assert.equal((await ask('GET', 'screen/' + odd.body.id)).status, 404)
  const [waiting] = (await admin('GET', 'list')).body.wishes
  assert.equal(waiting.wish, 'Շնորհավոր Նոր տարի, Zzyzx')
  assert.ok(waiting.screen)
  await admin('POST', odd.body.id, { state: 'shown' })
  assert.equal((await names()).length, 2)
  assert.equal((await ask('GET', 'screen/' + odd.body.id)).body.name, 'Zzyzx')
  // Taken down again, and removed by its writer.
  await admin('POST', odd.body.id, { state: 'refused' })
  assert.equal((await ask('DELETE', ani.body.id, { headers: { 'x-wish-lock': ani.body.lock } })).status, 200)
  assert.deepEqual(await names(), [])
})

test('Two known names in one go up, one unknown word in it does not', () => {
  assert.ok(known('Анна-Мария'))
  assert.ok(known('Mary Ann'))
  assert.ok(!known('Анна Дура'))
  assert.ok(!known('Nikol'))
})

test('The server takes only its own ten wishes and real letters', async () => {
  const { put } = await city()
  assert.equal((await put('Ani', { wish: 'constructor' })).status, 400)
  assert.equal((await put('Ani', { lang: 'xx' })).status, 400)
  assert.equal((await put('123')).status, 400)
  assert.equal((await put({ a: 1 }, { wish: ['newyear'] })).status, 400)
})

test('One person cannot fill the whole screen', async () => {
  const { put, names, clock } = await city()
  for (const name of ['Ani', 'Aram', 'Anna', 'Arman', 'Armen', 'Nare']) await put(name)
  assert.equal((await names()).length, limits.screenEach)
  clock.now += 1000
  await put('Emma', {}, '10.0.0.2')
  assert.equal((await names())[0], 'Emma')
  // The same name with the same wish takes one turn.
  await put('Emma', {}, '10.0.0.3')
  assert.equal((await names()).filter((q) => q === 'Emma').length, 1)
})

test('A family on one WiFi has room for all its names, one connection not for the whole screen', async () => {
  const { ask, put, names } = await city()
  const many = ['Ani', 'Aram', 'Anna', 'Arman', 'Armen', 'Nare', 'Emma', 'David', 'Kate', 'Tigran', 'Mane', 'Lilit', 'Gor', 'Hayk']
  for (const [i, name] of many.slice(0, 6).entries()) await put(name, { me: String(i).repeat(24) })
  assert.equal((await names()).length, 6)
  for (const [i, name] of many.slice(6).entries()) await put(name, { me: 'abcdefgh'[i].repeat(24) })
  assert.equal((await names()).length, limits.screenLine)
  // Names do not use up the comments of the same connection.
  for (let i = many.length; i < limits.commentsPerDay + 1; i++) assert.equal((await put('Ani')).status, 201)
  assert.ok(limits.namesPerDay > limits.commentsPerDay)
  const { body } = await ask('POST', '', { body: { wish: 'Barev', name: 'A', place: 'B', at: ['1', '2', '0', '0'] } })
  assert.equal((await ask('POST', body.id + '/comments', { body: { words: 'Hi' } })).status, 201)
})

test('A muted writer cannot put up even a known name, and is not told', async () => {
  const { ask, put, names, admin } = await city()
  const bad = await put('Qwerty', { me: 'a'.repeat(24) })
  await admin('POST', bad.body.id, { mute: true })
  const next = await put('Ani', { me: 'a'.repeat(24) })
  assert.equal(next.body.up, true)
  assert.deepEqual(await names(), [])
  assert.equal((await ask('GET', 'screen/' + next.body.id)).body.name, 'Ani')
  // The one that got a No of its own is gone, and so is an unusual one.
  assert.equal((await ask('GET', 'screen/' + bad.body.id)).status, 404)
  const odd = await put('Zzyzx', { me: 'a'.repeat(24) })
  assert.equal(odd.body.up, false)
  assert.equal((await ask('GET', 'screen/' + odd.body.id)).status, 404)
})

test('Names never show up as comments or messages', async () => {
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

test('A shared name opens a page with the name on it, and nothing else on the address', async () => {
  const db = await sqlite(':memory:')
  const handle = wishServer({ db, key, salt: 'salt' })
  const page = async (id, method = 'GET') => handle(new Request('https://city/m/' + id, { method }), 'm/' + id, '10.0.0.1')
  const { id } = await (await handle(new Request('https://city/screen', { method: 'POST', body: JSON.stringify({ name: 'Անահիտ', wish: 'waits', lang: 'hy' }) }), 'screen', '10.0.0.1')).json()
  const shown = await page(id),
    html = await shown.text()
  assert.equal(shown.status, 200)
  assert.match(html, /<meta property="og:title" content="Անահիտ, քո անունը/)
  assert.match(html, new RegExp('start=screen&amp;id=' + id))
  assert.match(html, /<h1[^>]*>Անահիտ<\/h1>/)
  assert.equal(await (await page(id, 'HEAD')).text(), '')
  // One that waits for its yes says no name at all.
  const odd = await (await handle(new Request('https://city/screen', { method: 'POST', body: JSON.stringify({ name: 'Zzyzx', wish: 'waits', lang: 'ru' }) }), 'screen', '10.0.0.1')).json()
  const waits = await page(odd.id)
  assert.equal(waits.status, 404)
  assert.doesNotMatch(await waits.text(), /Zzyzx/)
})

test('The page of a name has its four skies and one picture for the chats, all light', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const { wishes } = await import('../src/bigScreenWishes.js')
  const files = [...new Set(wishes.map((q) => q.sky)), 'link'].map((name) => name + '.jpg').sort()
  assert.deepEqual(readdirSync('web/screen').sort(), files)
  for (const name of files) assert.ok(statSync('web/screen/' + name).size < 130000, name)
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /readdirSync\('web\/screen'\)/)
})
test('Everybody on the list gets a turn, also when the list is asked for again and again', () => {
  const turns = screenTurns({ lang: 'en', now: new Date(2027, 1, 1) })
  const list = Array.from({ length: 24 }, (_, i) => ({ id: 'c_' + i, name: 'N' + i, wish: 'love', lang: 'en' }))
  const seen = new Map()
  turns.set(list)
  for (let i = 0; i < 90; i++) {
    if (i % 5 === 4) turns.set(list)
    const { name } = turns.next()
    seen.set(name, (seen.get(name) || 0) + 1)
  }
  for (const q of list) assert.ok(seen.get(q.name) >= 2, q.name)
  assert.ok(seen.get('Your name') >= 2)
  // Whoever is new comes next, and nobody is skipped or seen twice because of it.
  const some = screenTurns({ lang: 'en' })
  some.set(list.slice(0, 5))
  assert.deepEqual([some.next().name, some.next().name], ['N0', 'N1'])
  some.set([{ ...list[9], id: 'c_new', name: 'New' }, ...list.slice(1, 5)])
  assert.deepEqual([some.next().name, some.next().name, some.next().name], ['New', 'N2', 'N3'])
})
test('After each stranger comes the name somebody is there for', () => {
  const turns = screenTurns({ lang: 'en', now: new Date(2027, 1, 1) })
  turns.set(['Anna', 'Emma', 'David'].map((name, i) => ({ id: 'c_' + i, name, wish: 'love', lang: 'en' })))
  turns.invite({ id: 'c_9', name: 'Narine', wish: 'love', lang: 'en' })
  const seen = Array.from({ length: 6 }, () => turns.next().name)
  assert.equal(seen.filter((name) => name === 'Narine').length, 3)
  assert.equal(new Set(seen).size, 4)
})
test('A name can be put up from both sides, but not from its edge or from far away', async () => {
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
