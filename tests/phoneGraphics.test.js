import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { buildSync } from 'esbuild'
import test from 'node:test'
import vm from 'node:vm'
import { firstMinute } from '../src/counting.js'
import { isPhone, paintSize, watchPhoneStart, whichDevice } from '../src/phoneGraphics.js'
import { firstFiles } from '../src/firstFiles.js'

test('A phone stays on its budget when rotated or connected to a pointer', () => {
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [440, 956]]) {
    assert.equal(isPhone({ width, height }, true, 5), true)
    assert.equal(isPhone({ width: height, height: width }, false, 5), true)
  }
  assert.equal(isPhone({ width: 430, height: 932 }, false, 0), false)
  assert.equal(isPhone({ width: 1024, height: 768 }, true, 5), false)
})

const iPad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
test('An iPad gets the small city of a phone, and computers and other tablets keep theirs', () => {
  const which = (width, height, userAgent, maxTouchPoints, coarse) =>
    whichDevice({ width, height }, coarse, { userAgent, maxTouchPoints })
  const phone = { phone: true, tablet: false }, tablet = { phone: true, tablet: true }, computer = { phone: false, tablet: false }
  for (const [width, height] of [[744, 1133], [820, 1180], [1024, 1366]]) {
    assert.deepEqual(which(width, height, iPad, 5, true), tablet)
    // With a keyboard and its trackpad.
    assert.deepEqual(which(width, height, iPad, 5, false), tablet)
    assert.deepEqual(which(height, width, 'Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) CriOS/140.0 Mobile/15E148', 5, true), tablet)
  }
  assert.deepEqual(which(390, 844, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X)', 5, true), phone)
  // An iPhone that asks for the desktop version of pages.
  assert.deepEqual(which(390, 844, iPad, 5, true), phone)
  // One that unfolds, closed and open.
  assert.deepEqual(which(400, 560, 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)', 5, true), phone)
  assert.deepEqual(which(640, 900, 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)', 5, true), tablet)
  assert.deepEqual(which(1512, 982, iPad, 0, false), computer)
  assert.deepEqual(which(1536, 1024, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0', 10, false), computer)
  assert.deepEqual(which(800, 1280, 'Mozilla/5.0 (Linux; Android 14; SM-X210) Chrome/140.0', 5, true), computer)
})

test('The city sign atlas fits before it is drawn, and labels remain readable', () => {
  const atlas = (phone, recovery, max = 16384) => paintSize(2048, 10018, phone, recovery, max)
  assert.deepEqual(atlas(false, false), [2048, 10018])
  const [w, h] = atlas(true, false)
  assert.ok(w * h * 4 < 10 * 1024 ** 2)
  assert.ok(h <= 4096 && Math.abs(w / h - 2048 / 10018) < 0.001)
  assert.ok(atlas(true, true)[1] <= 2048)
  assert.ok(atlas(false, false, 8192)[1] <= 8192)
  assert.deepEqual(paintSize(768, 50, true, false, 4096), [430, 28])
  assert.deepEqual(paintSize(16, 16, true, false, 4096), [16, 16])
  assert.deepEqual(paintSize(1536, 1536, true, false, 4096), [512, 512])
})

function session(clock = { now: 1e12 }) {
  const data = new Map(), kept = new Map()
  const store = (map) => ({ setItem: (k, v) => map.set(k, v), getItem: (k) => map.get(k) ?? null, removeItem: (k) => map.delete(k) })
  return () => {
    const win = new EventTarget()
    const again = new EventTarget()
    win.document = Object.assign(new EventTarget(), { hidden: false, getElementById: () => again })
    win.sessionStorage = store(data)
    win.localStorage = store(kept)
    return { win, again, ...watchPhoneStart(win, () => clock.now) }
  }
}

test('An interrupted launch or explicit retry gets a lighter opening for one visit', () => {
  const start = session()
  assert.equal(start().recovery, false)
  const retry = start()
  assert.equal(retry.recovery, true)
  retry.clear()
  const healthy = start()
  assert.equal(healthy.recovery, false)
  healthy.win.dispatchEvent(new Event('pagehide'))
  const failed = start()
  assert.equal(failed.recovery, false)
  failed.again.dispatchEvent(new Event('click'))
  failed.win.dispatchEvent(new Event('pagehide'))
  assert.equal(start().recovery, true)
  const privateTab = watchPhoneStart({ get sessionStorage() { throw Error('Blocked') } })
  assert.equal(privateTab.recovery, false)
  privateTab.clear()
})

test('A phone that gives up right after the opening gets the lighter city, for a week', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const clock = { now: 1e12 }, start = session(clock)
  const first = start()
  assert.equal(first.recovery, false)
  first.opened()
  // No goodbye: the browser closed the page by itself.
  const second = start()
  assert.equal(second.recovery, true)
  second.opened()
  t.mock.timers.tick(firstMinute)
  // It stood the first minute. The next visit is a normal one, and still lighter.
  const third = start()
  assert.equal(third.recovery, true)
  assert.equal(third.interrupted, false)
  third.win.dispatchEvent(new Event('pagehide'))
  clock.now += 8 * 24 * 3600e3
  assert.equal(start().recovery, false)
})

test('When even the lighter city does not stand, the page stops instead of opening for ever', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session()
  start().opened()
  start().opened()
  const third = start()
  assert.equal(third.interrupted, true)
  assert.equal(third.recovery, false)
})

test('Whoever comes back to the page that says there was trouble gets the lighter city again', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session()
  start().opened()
  start().opened()
  assert.equal(start().interrupted, true)
  // The phone closed that page in the background, without a goodbye.
  const back = start()
  assert.deepEqual([back.recovery, back.interrupted], [true, false])
  // It still is too much, so the page stops again instead of trying over and over.
  back.opened()
  assert.equal(start().interrupted, true)
  // The next time the city stands, and from then on nothing is in the way.
  start().opened()
  t.mock.timers.tick(firstMinute)
  assert.deepEqual([start()].map((q) => [q.recovery, q.interrupted]), [[true, false]])
})

test('A phone that lost its graphics in the first minute reopens the lighter city', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session(), one = start()
  one.opened()
  one.keep()
  // The page hides itself while it reloads, and the first minute may end meanwhile.
  one.win.document.hidden = true
  one.win.document.dispatchEvent(new Event('visibilitychange'))
  t.mock.timers.tick(firstMinute)
  one.win.dispatchEvent(new Event('pagehide'))
  assert.equal(start().recovery, true)
})

test('A phone with trouble last week gets a second quiet try too, and then the page stops', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session()
  start().opened()
  const lighter = start()
  lighter.opened()
  t.mock.timers.tick(firstMinute)
  // Days later the phone closes the page twice while the city is on its way.
  assert.deepEqual([start(), start(), start()].map((q) => [q.recovery, q.interrupted]), [[true, false], [true, false], [false, true]])
})

test('Leaving, or a page that was put aside, is not a phone that gave up', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const leave of [
    (q) => q.win.dispatchEvent(new Event('pagehide')),
    (q) => { q.win.document.hidden = true; q.win.document.dispatchEvent(new Event('visibilitychange')) },
  ]) {
    const start = session(), one = start()
    one.opened()
    leave(one)
    assert.equal(start().recovery, false)
  }
})

test('The next visit stops before the extra that was too much, and the city stays whole', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  // People, shadows, reflections, pictures, animals, and then all of them together.
  for (const [begun, name, most] of [[1, 'people', 0], [2, 'shadows', 1], [3, 'reflections', 2], [4, 'pictures', 3], [5, 'animals', 4], [6, 'all', 1]]) {
    const clock = { now: 1e12 }, start = session(clock), first = start()
    assert.equal(first.most, Infinity)
    first.opened()
    assert.equal(first.extra(), 'none')
    for (let i = 1; i <= begun; i++) first.begin(i)
    assert.equal(first.extra(), name)
    const next = start()
    assert.deepEqual([next.recovery, next.interrupted, next.most], [false, false, most], name)
    next.opened()
    t.mock.timers.tick(firstMinute)
    // Tomorrow as well, and after a week it gets another chance.
    const later = start()
    assert.deepEqual([later.recovery, later.most], [false, most], name)
    later.win.dispatchEvent(new Event('pagehide'))
    clock.now += 8 * 24 * 3600e3
    assert.equal(start().most, Infinity)
  }
})

test('A phone that gives up twice gets the lighter city, and never more than it had', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  for (const [begun, most] of [[1, 0], [3, 1]]) {
    const start = session(), first = start()
    first.opened()
    first.begin(begun)
    const second = start()
    second.opened()
    second.begin(5)
    const third = start()
    assert.deepEqual([third.recovery, third.interrupted, third.most], [true, false, most])
    third.opened()
    third.begin(1)
    assert.equal(start().interrupted, true)
  }
})

test('An extra that comes late is watched for a whole minute too', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session(), first = start()
  first.opened()
  t.mock.timers.tick(firstMinute - 1000)
  first.begin(4)
  t.mock.timers.tick(firstMinute - 1000)
  assert.equal(start().most, 3)
  const calm = session(), one = calm()
  one.opened()
  one.begin(4)
  t.mock.timers.tick(firstMinute)
  assert.equal(calm().most, Infinity)
  // In a private tab nothing can be remembered, and nothing breaks.
  const blocked = watchPhoneStart({ get sessionStorage() { throw Error('Blocked') } })
  blocked.begin(2)
  assert.equal(blocked.most, Infinity)
})

test('An extra that comes after the minute is over is watched as well', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const start = session(), one = start()
  one.opened()
  t.mock.timers.tick(firstMinute * 2)
  one.begin(2)
  assert.equal(start().most, 1)
  // A page that is on its way out does not start watching again.
  const other = session(), two = other()
  two.opened()
  two.dropped(false)
  two.begin(2)
  const next = other()
  assert.deepEqual([next.most, next.recovery], [Infinity, false])
})

test('Graphics that go in front of somebody blame the extra, and those that go in the background nobody', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const reopen = (shown, wait = 0) => {
    const start = session(), one = start()
    one.opened()
    one.begin(2)
    t.mock.timers.tick(wait)
    one.dropped(shown)
    one.win.dispatchEvent(new Event('pagehide'))
    return start()
  }
  assert.deepEqual([reopen(true).most, reopen(true).recovery], [1, false])
  assert.deepEqual([reopen(false).most, reopen(false).recovery], [Infinity, false])
  assert.equal(reopen(true, firstMinute).most, Infinity, 'it stood for a minute')
})

test('A phone that gives up on Mount Aragats blames nothing in the city', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const trip = (more = () => {}) => {
    const start = session(), one = start()
    one.opened()
    one.begin(5)
    t.mock.timers.tick(20e3)
    one.away(true)
    more(one)
    return start()
  }
  const calm = (q) => [q.most, q.recovery, q.interrupted]
  const whole = [Infinity, false, false]
  assert.deepEqual(calm(trip()), whole)
  // An extra can arrive meanwhile, the page can be put aside, and the graphics can go.
  assert.deepEqual(calm(trip((q) => q.begin(4))), whole)
  assert.deepEqual(calm(trip((q) => q.win.document.dispatchEvent(new Event('visibilitychange')))), whole)
  assert.deepEqual(calm(trip((q) => q.dropped(true))), whole)
  // Back in the city it is quiet until the next extra, and that one is watched.
  assert.deepEqual(calm(trip((q) => q.away(false))), whole)
  assert.equal(trip((q) => { q.away(false); q.begin(3) }).most, 2)
  // Somebody who comes for the mountain sets off before the city has opened.
  const start = session(), early = start()
  early.away(true)
  early.opened()
  assert.deepEqual(calm(start()), whole)
  // A page on its way out keeps the note it leaves for the next one.
  const other = session(), two = other()
  two.opened()
  two.keep()
  two.away(true)
  assert.equal(other().recovery, true)
})

test('What the heavier first version wrote down does not count for this one', () => {
  const win = new EventTarget(), kept = new Map([['yerevan.lighter.v1', String(1e12 - 1000)]]), data = new Map([['yerevan.opening', 'opened']])
  win.document = Object.assign(new EventTarget(), { hidden: false, getElementById: () => null })
  win.sessionStorage = { setItem: (k, v) => data.set(k, v), getItem: (k) => data.get(k) ?? null, removeItem: (k) => data.delete(k) }
  win.localStorage = { setItem: (k, v) => kept.set(k, v), getItem: (k) => kept.get(k) ?? null }
  const { recovery, interrupted, most } = watchPhoneStart(win, () => 1e12)
  assert.deepEqual([recovery, interrupted, most], [false, false, Infinity])
})

// As tools/site.mjs packs it, without a key for the counts and with one.
const pack = (COUNTING) => buildSync({
  entryPoints: [fileURLToPath(new URL('../web/load.js', import.meta.url))],
  bundle: true, write: false, target: 'safari13', define: { 'import.meta.env': JSON.stringify({ COUNTING }) },
}).outputFiles[0].text
const script = pack(null)
const counted = pack({ key: 'phc_test', host: 'https://eu.i.posthog.com' })
const destination = 'https://example.com/play?start=pavel'
function loader({ city, phone = false, ipad = false, gl = true, data = new Map(), share, preload = false, counts = false, answer, from = '', again = false, random = crypto, hidden = false } = {}) {
  if (ipad) phone = true
  const sent = [], page = { reloads: 0, clock: 0, waits: [] }
  const win = Object.assign(new EventTarget(), { phoneTextures: { 'models/aram.glb': './models/phone/aram.glb' }, webTextures: {} })
  const scripts = [], asked = []
  const elements = {
    loading: { classList: { add() {} } }, progress: {}, bar: {},
    game: Object.assign(new EventTarget(), { getContext: () => gl ? {} : null }),
    again: Object.assign(new EventTarget(), { hidden: true }), desktopLink: { hidden: true },
  }
  const document = Object.assign(new EventTarget(), {
    hidden, referrer: from,
    getElementById: id => elements[id],
    currentScript: { dataset: { game: './assets/test.js', city } },
    createElement: tag => ({ tagName: tag.toUpperCase(), relList: { supports: () => preload } }),
    head: { append: s => scripts.push(s) },
  })
  win.document = document
  win.sessionStorage = {
    getItem: k => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: k => data.delete(k),
  }
  vm.runInNewContext(counts ? counted : script, {
    window: win, document, sessionStorage: win.sessionStorage, localStorage: { getItem: () => null, setItem() {} },
    location: { href: destination, search: '?start=pavel', origin: 'https://example.com', hostname: 'example.com', protocol: 'https:', reload: () => { page.reloads++; win.dispatchEvent(new Event('pagehide')) } },
    navigator: { onLine: true, maxTouchPoints: phone ? 5 : 0, share, userAgent: ipad ? iPad : phone ? 'iPhone Safari' : 'Windows Chrome' },
    addEventListener: win.addEventListener.bind(win), performance: { now: () => page.clock, getEntriesByType: () => [{ type: again ? 'reload' : 'navigate' }] }, URL, URLSearchParams, crypto: random,
    setInterval: (tick) => ((page.tick = tick), 1), clearInterval() {}, clearTimeout() {}, setTimeout: (go, ms) => { page.waits.push(ms); queueMicrotask(go) },
    screen: ipad ? { width: 820, height: 1180 } : { width: phone ? 375 : 1440, height: phone ? 667 : 900 },
    matchMedia: () => ({ matches: phone }),
    Response, DecompressionStream,
    async fetch(url, options) {
      if (url.includes('posthog') && page.offline) throw TypeError('Load failed')
      if (url.includes('posthog')) return sent.push(...JSON.parse(options.body).batch)
      asked.push(url)
      const given = answer?.(url, options)
      if (given instanceof Error) throw given
      if (given) return given
      if (url.includes('dining')) throw Error('Failed to fetch')
      return new Response('contents of ' + url)
    },
  })
  const events = () => sent.map(({ event, properties: { why, step, reason, again, error, seconds } }) => JSON.parse(JSON.stringify({ event, why, step, reason, again, error, seconds })))
  return { ...elements, document, win, scripts, asked, page, sent, events }
}
const settled = () => new Promise((ok) => setTimeout(ok, 5))

test('Unsupported phones can send the exact destination without fetching the city', async () => {
  let sent
  const { scripts, asked, progress, again, desktopLink } = loader({
    phone: true, gl: false, share: ({ url }) => { sent = url },
  })
  assert.equal(scripts.length, 0)
  assert.deepEqual(asked, [])
  assert.match(progress.textContent, /desktop or laptop/)
  assert.equal(again.hidden, true)
  assert.equal(desktopLink.hidden, false)
  assert.equal(sent, undefined)
  await desktopLink.onclick()
  assert.equal(sent, destination)
  assert.equal(loader().scripts[0].src, './assets/test.js')
})

test('Two interrupted launches stop an automatic crash loop and offer a manual retry', () => {
  const data = new Map()
  const open = () => loader({ phone: true, data })
  assert.equal(open().scripts.length, 1)
  const recovery = open()
  assert.equal(recovery.scripts.length, 1)
  assert.equal(recovery.win.phoneStart.recovery, true)
  const blocked = open()
  assert.equal(blocked.scripts.length, 0)
  assert.match(blocked.progress.textContent, /desktop or laptop/)
  assert.equal(blocked.again.hidden, false)
  blocked.again.dispatchEvent(new Event('click'))
  blocked.win.dispatchEvent(new Event('pagehide'))
  const retry = open()
  assert.equal(retry.scripts.length, 1)
  assert.equal(retry.win.phoneStart.recovery, true)
  retry.win.phoneStart.clear()
  assert.equal(open().win.phoneStart.recovery, false)
})

test('An iPad that closes the page gets a lighter city, and then a way out instead of another crash', () => {
  const data = new Map(), open = () => loader({ ipad: true, data })
  assert.equal(open().win.phoneStart.recovery, false)
  assert.equal(open().win.phoneStart.recovery, true)
  const { scripts, progress, desktopLink } = open()
  assert.equal(scripts.length, 0)
  assert.equal(desktopLink.hidden, false)
  assert.match(progress.textContent, /^This tablet had trouble/)
  assert.match(loader({ ipad: true, gl: false }).progress.textContent, /on this tablet\./)
  for (const language of ['hy', 'ru']) {
    const words = readFileSync(new URL('../public/words/' + language + '.json', import.meta.url), 'utf8')
    assert.ok(words.includes(JSON.stringify(progress.textContent)))
  }
})

test('Graphics that come back open the city anew every time, those that stay away only once in two minutes', () => {
  const data = new Map(), { win, page, bar, progress } = loader({ phone: true, data })
  win.cityStopped(true)
  win.cityStopped(true)
  assert.equal(page.reloads, 2)
  win.cityStopped()
  assert.equal(page.reloads, 3)
  win.cityStopped()
  assert.equal(page.reloads, 3)
  assert.equal(bar.hidden, true)
  assert.match(progress.textContent, /stopped drawing/)
})

test('Startup distinguishes a failed drawing surface, lost WebGL context and a download error', () => {
  for (const [error, expected] of [
    [Error('City canvas unavailable'), /draw the city/],
    [new Event('webglcontextlost'), /draw the city/],
    [new Event('webglcontextcreationerror'), /graphics acceleration/],
    [Error('Failed to fetch'), /downloading/],
    [TypeError('Load failed'), /downloading/],
  ]) {
    const { game, bar, win, progress, again } = loader()
    if (error instanceof Event) game.dispatchEvent(error)
    else win.cityLoadFailed(error)
    win.cityLoadFailed(new Error('later error'))
    assert.equal(bar.hidden, true)
    assert.equal(again.hidden, false)
    assert.match(progress.textContent, expected)
  }
  const { loading, win, again } = loader()
  loading.hidden = true
  win.cityLoadFailed()
  assert.equal(again.hidden, true)
})

test('A privacy blocker can reject optional scripts without stopping the city', async () => {
  for (const phone of [true, false]) {
    const { win, scripts, bar, progress, again, page } = loader({ phone, answer: (url, options) => options?.method === 'HEAD' && Error('Failed to fetch') })
    const blocked = new Event('error')
    Object.defineProperty(blocked, 'target', { value: { tagName: 'SCRIPT', src: 'https://stats.example.com/beacon.js' } })
    win.dispatchEvent(blocked)
    win.dispatchEvent(Object.assign(new Event('error'), {
      filename: 'https://stats.example.com/beacon.js', error: Error('Optional counter blocked'),
    }))
    assert.ok(!bar.hidden)
    assert.equal(again.hidden, true)
    const [game] = scripts
    game.onerror({ type: 'error', target: game })
    assert.match(progress.textContent, /Trying again/)
    await settled()
    // Without a connection there is no page to come back to.
    assert.equal(page.reloads, 0)
    assert.equal(bar.hidden, true)
    assert.match(progress.textContent, /downloading/)
    assert.equal(again.hidden, false)
  }
})

test('An exception in the game module still offers recovery', () => {
  const { win, scripts, bar, progress } = loader({ phone: true })
  win.dispatchEvent(Object.assign(new Event('error'), {
    filename: scripts[0].src, error: Error('City canvas unavailable'),
  }))
  assert.equal(bar.hidden, true)
  assert.match(progress.textContent, /draw the city/)
})

test('A phone gets the game and the map first, then the first view while it reads the game', async () => {
  const { win, scripts, asked } = loader({ phone: true, preload: true })
  assert.deepEqual(asked, ['./map/city/index.json'])
  assert.deepEqual(scripts.map((q) => [q.tagName, q.rel, q.href]), [['LINK', 'modulepreload', './assets/test.js']])
  scripts[0].onload()
  assert.equal(scripts[1].src, './assets/test.js')
  assert.ok(asked.includes('./models/phone/aram.glb') && asked.length > firstFiles.length)
  assert.equal(await (await win.firstFiles['./models/phone/aram.glb']).text(), 'contents of ./models/phone/aram.glb')
  assert.equal(await (await win.cityMap).text(), 'contents of ./map/city/index.json')
  await assert.rejects(win.firstFiles['./textures/dining.png'], /Failed to fetch/)
  // A computer, an older phone browser and a second attempt keep the plain start.
  const data = new Map([['yerevan.opening', 'loading']])
  for (const plain of [{ preload: true }, { phone: true }, { phone: true, preload: true, data }]) {
    const start = loader(plain)
    assert.deepEqual(start.scripts.map((q) => q.tagName), ['SCRIPT'])
    assert.deepEqual(start.asked, ['./map/city/index.json'])
  }
})

const missing = () => Object.assign(Error('Failed to fetch ./models/phone/aram.glb (404)'), { status: 404 })
test('A page from before the last release starts over once with the new one', async () => {
  const data = new Map()
  const old = loader({ data, counts: true, phone: true })
  old.win.cityStep('game here')
  old.page.clock = 4000
  old.win.cityLoadFailed(missing())
  old.win.cityLoadFailed(Error('later error'))
  assert.equal(old.page.reloads, 1)
  assert.ok(!old.bar.hidden, 'no error on the screen while it starts over')
  assert.deepEqual(old.events(), [
    { event: 'loading step', step: 'page', seconds: 0 },
    { event: 'loading step', step: 'game here', seconds: 0 },
    { event: 'loading step', step: 'starts over', reason: 'new version', error: 'Error: Failed to fetch ./models/phone/aram.glb (404)', seconds: 4 },
  ])
  // It does not go round in circles when that did not help.
  const fresh = loader({ data, counts: true, phone: true })
  assert.equal(fresh.events()[0].again, 'new version')
  assert.equal(fresh.win.phoneStart.recovery, false)
  fresh.win.cityLoadFailed(missing())
  assert.equal(fresh.page.reloads, 0)
  assert.equal(fresh.bar.hidden, true)
  assert.equal(fresh.again.hidden, false)
  // Once the city has opened, the next release may do it again.
  const later = loader({ data, phone: true })
  later.win.cityOpened()
  assert.equal(data.has('yerevan.startOver'), false)
})

test('A phone that comes back from Mount Aragats opens a new page, even after a release', () => {
  const data = new Map()
  const up = loader({ data, phone: true })
  up.win.phoneStart.opened()
  up.win.cityOpened()
  up.win.phoneStart.away(true)
  up.win.cityAgain('back from Aragats')
  assert.equal(up.page.reloads, 1)
  const home = loader({ data, counts: true, phone: true })
  assert.equal(home.events()[0].again, 'back from Aragats')
  assert.equal(home.win.phoneStart.recovery, false, 'nothing went wrong')
  // There was a release meanwhile, and the files of this page are no more.
  home.win.cityLoadFailed(missing())
  assert.equal(home.page.reloads, 1)
  const fresh = loader({ data, counts: true, phone: true })
  assert.equal(fresh.events()[0].again, 'new version')
  fresh.win.cityLoadFailed(missing())
  assert.equal(fresh.page.reloads, 0)
  // The lighter city comes back as the lighter city.
  const weak = new Map([['yerevan.opening', 'loading']])
  const light = loader({ data: weak, phone: true })
  assert.equal(light.win.phoneStart.recovery, true)
  light.win.phoneStart.opened()
  light.win.phoneStart.away(true)
  light.win.cityAgain('back from Aragats')
  const again = loader({ data: weak, phone: true }).win.phoneStart
  assert.deepEqual([again.recovery, again.interrupted], [true, false])
})

test('The page before has to be out of memory before a phone loads the city again', async () => {
  const back = (more) => loader({ data: new Map([['yerevan.startOver', 'back from Aragats']]), ...more })
  const home = back({ phone: true })
  assert.equal(home.win.phoneStart.recovery, false, 'the opening is watched from the first moment')
  assert.deepEqual([home.scripts.length, home.asked.length], [0, 0])
  assert.ok(home.page.waits.includes(2500))
  await settled()
  assert.deepEqual(home.scripts.map((q) => q.src), ['./assets/test.js'])
  // Nobody else waits.
  for (const q of [back({}), loader({ phone: true }), loader({ phone: true, data: new Map([['yerevan.startOver', 'new version']]) })]) assert.equal(q.scripts.length, 1)
})

test('A lost game file is asked for again under a new address when the connection is back', async () => {
  let heads = 0
  const event = { type: 'error', target: { tagName: 'SCRIPT' } }
  const start = loader({ counts: true, answer: (url, options) => options?.method === 'HEAD' && (++heads < 3 ? TypeError('Load failed') : new Response(null, { status: 200 })) })
  for (let i = 0; i < 4; i++) {
    start.scripts.at(-1).onerror(event)
    assert.match(start.progress.textContent, /Trying again/)
    await settled()
  }
  assert.deepEqual(start.scripts.map((q) => q.src), ['./assets/test.js', './assets/test.js?again=1', './assets/test.js?again=2', './assets/test.js?again=3'])
  assert.equal(start.page.reloads, 0)
  assert.equal(start.bar.hidden, true, 'in the end it says so')
  assert.deepEqual(start.events().map((q) => q.step + ' ' + q.error), ['page undefined', 'game lost error SCRIPT', 'game lost error SCRIPT', 'game lost error SCRIPT', 'page error SCRIPT'])
  // An error in the game that did arrive is still noticed.
  const second = loader({ answer: (url, options) => options?.method === 'HEAD' && new Response(null) })
  second.scripts[0].onerror(event)
  await settled()
  second.win.dispatchEvent(Object.assign(new Event('error'), { filename: second.scripts[1].src, error: Error('City canvas unavailable') }))
  assert.match(second.progress.textContent, /draw the city/)
  // The game file of an old page is no more.
  const old = loader({ counts: true, answer: (url, options) => options?.method === 'HEAD' && new Response(null, { status: 404 }) })
  old.scripts[0].onerror(event)
  await settled()
  assert.equal(old.page.reloads, 1)
  assert.deepEqual([old.scripts.length, old.events().at(-1).step, old.events().at(-1).reason], [1, 'starts over', 'new version'])
})

test('Starting over keeps the lighter opening, and needs a memory', () => {
  const data = new Map([['yerevan.opening', 'loading']])
  const light = loader({ phone: true, data })
  light.win.cityLoadFailed(missing())
  assert.equal(light.page.reloads, 1)
  assert.equal(loader({ phone: true, data }).win.phoneStart.recovery, true)
  const blank = loader({ data: { get() { throw Error('no') }, set() { throw Error('no') }, delete() { throw Error('no') } } })
  blank.win.cityLoadFailed(missing())
  assert.equal(blank.page.reloads, 0)
  assert.equal(blank.bar.hidden, true)
})

test('The map is asked for again when it got lost', async () => {
  let times = 0
  const { win, progress } = loader({ answer: (url) => url.includes('city/index') && ++times < 3 && TypeError('Load failed') })
  let told = 0
  const tell = win.cityDropped
  win.cityDropped = () => { told++; tell(); assert.match(progress.textContent, /connection dropped/) }
  assert.equal(await (await win.cityMap).text(), 'contents of ./map/city/index.json')
  assert.equal(times, 3)
  assert.equal(told, 2)
  assert.equal(progress.textContent, 'Loading Yerevan…', 'and says so')
})

test('The page tells how far people got, from its first second', () => {
  // Leaving, going to another app and coming back.
  const gone = loader({ counts: true, phone: true })
  assert.equal(gone.sent.length, 1, 'before the game is here')
  assert.equal(gone.sent[0].properties.$os, 'iOS')
  gone.document.hidden = true
  gone.document.dispatchEvent(new Event('visibilitychange'))
  gone.document.hidden = false
  gone.document.dispatchEvent(new Event('visibilitychange'))
  gone.page.clock = 9000
  gone.win.dispatchEvent(new Event('pagehide'))
  assert.deepEqual(gone.events().slice(1), [
    { event: 'loading step', step: 'went away', seconds: 0 },
    { event: 'city did not open', why: 'left', step: 'page', seconds: 9 },
  ])
  // No 3D at all, and a second city that was killed.
  const { events } = loader({ counts: true, phone: true, gl: false })
  assert.deepEqual(events().at(-1), { event: 'city did not open', why: 'error', step: 'page', error: 'webglcontextcreationerror', seconds: 0 })
  // Everybody counts once, and nobody after the city has opened.
  const fine = loader({ counts: true })
  fine.win.cityOpened()
  fine.win.cityStep('late')
  fine.win.dispatchEvent(new Event('pagehide'))
  assert.equal(fine.sent.length, 1)
  assert.equal(loader().sent.length, 0, 'nothing without a key')
})

test('A page that was killed is reported when the browser opens it again', () => {
  const data = new Map()
  const start = loader({ counts: true, phone: true, data })
  start.win.cityStep('files here')
  start.page.clock = 21000
  start.page.tick()
  const again = loader({ counts: true, phone: true, data })
  assert.deepEqual(again.events()[0], { event: 'city did not open', why: 'crashed', step: 'files here', seconds: 21 })
  // The phone may also close a page that somebody left for another app.
  again.document.hidden = true
  again.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(loader({ counts: true, phone: true, data }).events()[0].why, 'closed while away')
  // Most of them are killed just after the city opened.
  const short = new Map()
  loader({ counts: true, phone: true, data: short }).win.cityOpened()
  const next = loader({ counts: true, phone: true, data: short })
  assert.deepEqual(next.events()[0], { event: 'city crashed', seconds: 0 })
  assert.equal(next.sent[0].properties.lighter, false)
  assert.equal(next.sent[0].properties.late, false)
  for (const name of ['Arabkir', 'Kentron', 'a private map pin']) {
    const notes = new Map()
    loader({ counts: true, phone: true, data: notes }).win.cityOpened(() => name)
    const visit = loader({ counts: true, phone: true, data: notes })
    assert.equal(visit.sent[0].properties.district, name === 'a private map pin' ? undefined : name)
  }
  // One that opened and was left leaves nothing behind.
  const calm = new Map(), good = loader({ counts: true, data: calm })
  good.win.cityOpened()
  good.win.dispatchEvent(new Event('pagehide'))
  assert.equal(loader({ counts: true, data: calm }).events().length, 1)
})

test('A phone that gives up long after the opening tells what it was doing', () => {
  const data = new Map(), first = loader({ counts: true, phone: true, data })
  first.win.cityOpened()
  first.win.cityState = () => ({ doing: 'driving', moved: 310, refused: 2 })
  first.win.cityCounts.add('activity started', { activity: 'piano' })
  first.page.tick()
  const key = 'yerevan.loading.v1', kept = JSON.parse(data.get(key))
  assert.equal(kept.build ?? '', first.win.cityBuild)
  // It stood for three minutes, and then the page was silent for seven seconds.
  data.set(key, JSON.stringify({ ...kept, city: 180, at: Date.now() - 7000 }))
  const told = loader({ counts: true, phone: true, data }).sent[0]
  assert.equal(told.event, 'city crashed')
  const { seconds, late, silent, doing, moved, refused, pause, last, screen } = told.properties
  assert.deepEqual({ seconds, late, silent, doing, moved, refused, pause, last, screen },
    { seconds: 180, late: true, silent: 7, doing: 'driving', moved: 310, refused: 2, pause: 0, last: 'piano', screen: '375x667@1' })
  // Somebody who looks at another app, or leaves, did not see it give up.
  for (const [type, how] of [['visibilitychange', (q) => { q.document.hidden = true; q.document.dispatchEvent(new Event('visibilitychange')) }], ['pagehide', (q) => q.win.dispatchEvent(new Event('pagehide'))]]) {
    const calm = new Map(), one = loader({ counts: true, phone: true, data: calm })
    one.win.cityOpened()
    one.page.tick()
    how(one)
    assert.equal(calm.has(key), false, type)
  }
})

test('A page that loads anew still knows what brought the visitor', () => {
  const data = new Map(), came = ({ sent }) => [sent[0].properties.arrived, sent[0].properties.site]
  const open = (how) => loader({ counts: true, data, ...how })
  assert.deepEqual(came(open({ from: 'https://t.co/abc' })), ['place link', 't.co'])
  const anew = open({ from: 'https://example.com/play', again: true })
  assert.deepEqual(came(anew), ['place link', 't.co'])
  // The game itself counts with the same answer.
  assert.equal(anew.win.cityCame.site, 't.co')
  assert.equal(anew.win.cityCounts.visits, 0)
  // A new visit in the same tab has its own.
  assert.deepEqual(came(open({ from: 'https://www.linkedin.com/' })), ['place link', 'www.linkedin.com'])
})

test('A browser that refuses to count still opens the city', () => {
  // The first thing the counts need is a random name.
  const { scripts, win, sent } = loader({ counts: true, random: { getRandomValues() { throw Error('no') } } })
  assert.equal(scripts[0].src, './assets/test.js')
  assert.equal(sent.length, 0)
  win.cityStep('game here')
  win.cityOpened()
})

test('A failure without a connection is told by the next try', async () => {
  const data = new Map()
  const cut = loader({ counts: true, data })
  cut.page.offline = true
  cut.page.clock = 41000
  cut.win.cityLoadFailed(TypeError('Load failed'))
  await settled()
  cut.win.dispatchEvent(new Event('pagehide'))
  assert.equal(cut.events().length, 1)
  const next = loader({ counts: true, data })
  assert.deepEqual(next.events()[0], { event: 'city did not open', why: 'error', step: 'page', error: 'TypeError: Load failed', seconds: 41 })
  // With a connection it is told once.
  next.win.cityLoadFailed(TypeError('Load failed'))
  await settled()
  assert.equal(next.events().length, 3)
  assert.equal(loader({ counts: true, data }).events().length, 1)
})

test('A lost game file does not come back behind another error', async () => {
  const { win, scripts, bar } = loader({ answer: (url, options) => options?.method === 'HEAD' && new Response(null) })
  scripts[0].onerror({ type: 'error', target: { tagName: 'SCRIPT' } })
  win.cityLoadFailed(Error('City canvas unavailable'))
  await settled()
  assert.equal(bar.hidden, true)
  assert.equal(scripts.length, 1)
})

test('A tab that was opened in the background and closed by the phone did not crash', () => {
  const data = new Map()
  loader({ counts: true, data, hidden: true })
  assert.equal(loader({ counts: true, data }).events()[0].why, 'closed while away')
  // A browser without a memory is not a page that started over.
  const blank = loader({ counts: true, data: { get() { throw Error('no') }, set() { throw Error('no') }, delete() { throw Error('no') } } })
  assert.equal(blank.events()[0].again, undefined)
})

test('A phone that gives up before the city is open tells its half of a trial', () => {
  const data = new Map(), first = loader({ counts: true, phone: true, data })
  first.win.cityHalf = 'single'
  first.win.cityStep('files here')
  const told = loader({ counts: true, phone: true, data }).sent[0]
  assert.equal(told.event, 'city did not open')
  assert.equal(told.properties.why, 'crashed')
  assert.equal(told.properties.half, 'single')
  const left = loader({ counts: true, phone: true })
  left.win.cityHalf = 'groups'
  left.win.dispatchEvent(new Event('pagehide'))
  assert.equal(left.sent.at(-1).properties.half, 'groups')
  // Everybody else says nothing about it.
  const other = loader({ counts: true })
  other.win.dispatchEvent(new Event('pagehide'))
  assert.ok(!('half' in other.sent.at(-1).properties))
})

test('the early map index inflates on phone and desktop with one request', async () => {
  const city = './map/city/index.bin'
  const data = '{"street":"Աբովյան"}'
  for (const phone of [true, false]) {
    const {win, asked} = loader({phone, city, answer: () => new Response(gzipSync(data))})
    assert.equal(await (await win.cityMap).text(), data)
    assert.deepEqual(asked, [city])
  }
})
