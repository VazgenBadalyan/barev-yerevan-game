import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { buildSync } from 'esbuild'
import test from 'node:test'
import vm from 'node:vm'
import { isPhone, paintSize, watchPhoneStart } from '../src/phoneGraphics.js'

test('A phone stays on its budget when rotated or connected to a pointer', () => {
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [440, 956]]) {
    assert.equal(isPhone({ width, height }, true, 5), true)
    assert.equal(isPhone({ width: height, height: width }, false, 5), true)
  }
  assert.equal(isPhone({ width: 430, height: 932 }, false, 0), false)
  assert.equal(isPhone({ width: 1024, height: 768 }, true, 5), false)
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

function session() {
  const data = new Map()
  return () => {
    const win = new EventTarget()
    const again = new EventTarget()
    win.document = { getElementById: () => again }
    win.sessionStorage = {
      setItem: (k, v) => data.set(k, v),
      getItem: k => data.get(k),
      removeItem: k => data.delete(k),
    }
    return { win, again, ...watchPhoneStart(win) }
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

const script = buildSync({
  entryPoints: [fileURLToPath(new URL('../web/load.js', import.meta.url))],
  bundle: true, write: false, target: 'safari13',
}).outputFiles[0].text
const destination = 'https://example.com/play?start=pavel'
function loader({ phone = false, gl = true, data = new Map(), share, preload = false } = {}) {
  const win = Object.assign(new EventTarget(), { phoneTextures: { 'models/aram.glb': './models/phone/aram.glb' }, webTextures: {} })
  const scripts = [], asked = []
  const elements = {
    loading: {}, progress: {}, bar: {},
    game: Object.assign(new EventTarget(), { getContext: () => gl ? {} : null }),
    again: Object.assign(new EventTarget(), { hidden: true }), desktopLink: { hidden: true },
  }
  const document = {
    getElementById: id => elements[id],
    currentScript: { dataset: { game: './assets/test.js' } },
    createElement: tag => ({ tagName: tag.toUpperCase(), relList: { supports: () => preload } }),
    head: { append: s => scripts.push(s) },
  }
  win.document = document
  win.sessionStorage = {
    getItem: k => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: k => data.delete(k),
  }
  vm.runInNewContext(script, {
    window: win, document, location: { href: destination },
    navigator: { onLine: true, maxTouchPoints: phone ? 5 : 0, share },
    screen: { width: phone ? 375 : 1440, height: phone ? 667 : 900 },
    matchMedia: () => ({ matches: phone }),
    Response,
    async fetch(url) {
      asked.push(url)
      if (url.includes('shops')) throw Error('Failed to fetch')
      return new Response('contents of ' + url)
    },
  })
  return { ...elements, win, scripts, asked }
}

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

test('Startup distinguishes a failed drawing surface, lost WebGL context and a download error', () => {
  for (const [error, expected] of [
    [Error('City canvas unavailable'), /draw the city/],
    [new Event('webglcontextlost'), /draw the city/],
    [new Event('webglcontextcreationerror'), /WebGL 2/],
    [Error('Failed to fetch'), /downloading/],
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

test('A privacy blocker can reject optional scripts without stopping the city', () => {
  for (const phone of [true, false]) {
    const { win, scripts, bar, progress, again } = loader({ phone })
    const blocked = new Event('error')
    Object.defineProperty(blocked, 'target', { value: { tagName: 'SCRIPT', src: 'https://stats.example.com/beacon.js' } })
    win.dispatchEvent(blocked)
    win.dispatchEvent(Object.assign(new Event('error'), {
      filename: 'https://stats.example.com/beacon.js', error: Error('Optional counter blocked'),
    }))
    assert.ok(!bar.hidden)
    assert.equal(again.hidden, true)
    const [game] = scripts
    game.onerror({ target: game })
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
  assert.deepEqual(asked, ['./map/kentron.json'])
  assert.deepEqual(scripts.map((q) => [q.tagName, q.rel, q.href]), [['LINK', 'modulepreload', './assets/test.js']])
  scripts[0].onload()
  assert.equal(scripts[1].src, './assets/test.js')
  assert.ok(asked.includes('./models/phone/aram.glb') && asked.length > 5)
  assert.equal(await (await win.firstFiles['./models/phone/aram.glb']).text(), 'contents of ./models/phone/aram.glb')
  assert.equal(await (await win.cityMap).text(), 'contents of ./map/kentron.json')
  await assert.rejects(win.firstFiles['./textures/shops.png'], /Failed to fetch/)
  // A computer, an older phone browser and a second attempt keep the plain start.
  const data = new Map([['yerevan.opening', 'loading']])
  for (const plain of [{ preload: true }, { phone: true }, { phone: true, preload: true, data }]) {
    const start = loader(plain)
    assert.deepEqual(start.scripts.map((q) => q.tagName), ['SCRIPT'])
    assert.deepEqual(start.asked, ['./map/kentron.json'])
  }
})
