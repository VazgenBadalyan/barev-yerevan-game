import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { isPhone, paintSize, watchPhoneStart } from '../src/phoneGraphics.js'

test('A phone stays on its budget when rotated or connected to a pointer', () => {
  assert.equal(isPhone({ width: 430, height: 932 }, true, 5), true)
  assert.equal(isPhone({ width: 932, height: 430 }, false, 5), true)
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

const script = readFileSync(new URL('../web/load.js', import.meta.url), 'utf8')
function loader() {
  const win = new EventTarget()
  const elements = { loading: {}, game: new EventTarget(), progress: {}, bar: {}, again: { hidden: true } }
  const document = { querySelector: selector => elements[selector.slice(1)], getElementById: id => elements[id] }
  vm.runInNewContext(script, { window: win, navigator: { onLine: true }, document })
  return { ...elements, win }
}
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
