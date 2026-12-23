import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { cardPage } from '../tools/card-pages.mjs'
import { readCards } from '../tools/cards.mjs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const code = read('web/phone.js')

// Just enough of a browser to ask: would this visitor see the note?
function visit({ coarse, width, height, saved = null, dialog = true }) {
  const heard = {}
  const box = {
    screen: { width, height },
    matchMedia: () => ({ matches: coarse }),
    localStorage: { getItem: () => saved },
    document: { addEventListener: (kind, f) => (heard[kind] = f) },
    URL,
  }
  box.window = box
  if (dialog) box.HTMLDialogElement = class { showModal() {} }
  vm.runInNewContext(code, box)
  return { hold: () => box.phoneNote.hold('./play.html?start=wish'), heard }
}

test('Phones get the note in both directions, computers and tablets go straight in', () => {
  assert.equal(visit({ coarse: true, width: 390, height: 844 }).hold(), true)
  assert.equal(visit({ coarse: true, width: 844, height: 390 }).hold(), true)
  assert.equal(visit({ coarse: false, width: 1440, height: 900 }).hold(), false)
  assert.equal(visit({ coarse: false, width: 1366, height: 580 }).hold(), false)
  assert.equal(visit({ coarse: true, width: 744, height: 1133 }).hold(), false)
})

test('Someone who chose to play, or has an old browser, is not stopped', () => {
  assert.equal(visit({ coarse: true, width: 390, height: 844, saved: 'play' }).hold(), false)
  assert.equal(visit({ coarse: true, width: 390, height: 844, dialog: false }).hold(), false)
})

test('Only links into the game bring up the note', () => {
  const click = (href, saved) => {
    const { heard } = visit({ coarse: true, width: 390, height: 844, saved })
    let stopped = false
    try {
      heard.click({ target: { closest: () => ({ href }) }, preventDefault: () => (stopped = true) })
    } catch {
      // This small stand-in has no page to draw the note on.
      assert.ok(stopped)
    }
    return stopped
  }
  const game = 'https://example.org/yerevan/play.html?start=card&card=boo'
  assert.equal(click(game), true)
  assert.equal(click(game, 'play'), false)
  assert.equal(click('https://example.org/yerevan/credits.html'), false)
  assert.equal(click('https://www.openstreetmap.org/copyright'), false)
})

test('The home page and every card page carry the note, and the site ships it', () => {
  assert.ok(read('web/index.html').includes('<script src="./phone.js"></script>'))
  const html = cardPage(readCards()[0], { address: '', escape: (s) => s, cover: true, total: 1 })
  assert.ok(html.includes('<script src="../../phone.js" defer></script>'))
  // Pages count visits only on a site built with a counting key.
  assert.ok(!html.includes('visits.js'))
  assert.ok(cardPage(readCards()[0], { address: '', escape: (s) => s, cover: true, total: 1, counts: true }).includes('src="../../visits.js"'))
  assert.ok(read('tools/site.mjs').includes("copy('web/phone.js','phone.js')"))
})
