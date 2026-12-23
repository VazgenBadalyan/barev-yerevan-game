import test from 'node:test'
import assert from 'node:assert/strict'
import { shareButtons, shareMenu } from '../src/shareButtons.js'

function card({ host = 'game.example', protocol = 'https:', clipboard = true } = {}) {
  const copied = []
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
  set('location', { protocol, hostname: host })
  set('navigator', clipboard ? { clipboard: { writeText: async (text) => void copied.push(text) } } : {})
  const parts = {}
  const find = (s) => (parts[s] ??= { textContent: s === '[data-share]' ? 'Share' : '', hidden: true, classList: { add(name) { this.has = name } } })
  return { find, copied }
}
const words = { text: () => 'https://game.example/?wish=1', copied: 'Link copied.' }

test('Share opens the menu of a phone and Copy link stays next to it', async () => {
  const { find, copied } = card()
  let opened = 0
  const main = shareButtons(find, { ...words, menu: async () => void opened++ })
  assert.equal(main, find('[data-share]'))
  assert.equal(find('[data-link]').hidden, false)
  await main.onclick()
  assert.equal(opened, 1)
  assert.deepEqual(copied, [])
})
test('Without a share menu there is one Share button and it copies the link', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { find, copied } = card()
  const main = shareButtons(find, words)
  assert.equal(main.hidden, false)
  assert.equal(find('[data-link]').hidden, true)
  await main.onclick()
  await main.onclick()
  assert.equal(main.textContent, 'Copied ✓')
  assert.equal(find('[role=status]').textContent, 'Link copied.')
  t.mock.timers.tick(2500)
  assert.equal(main.textContent, 'Share')
  assert.equal(copied.length, 2)
})
test('A saved copy of the game has no link, so there is no Share button', () => {
  const { find } = card({ protocol: 'file:', host: '' })
  assert.equal(shareButtons(find, words), null)
  assert.equal(find('[data-share]').hidden, true)
})
test('Closing the share menu says nothing, a broken one copies the link', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { find, copied } = card()
  const fail = (name) => shareButtons(find, { ...words, menu: () => Promise.reject(Object.assign(new Error(), { name })) }).onclick()
  await fail('AbortError')
  assert.equal(find('[role=status]').textContent, '')
  await fail('NotAllowedError')
  assert.equal(copied.length, 1)
  assert.equal(find('[data-share]').textContent, 'Copied ✓')
  t.mock.timers.tick(2500)
  assert.equal(find('[data-share]').textContent, 'Share')
})
test('Only phones and tablets get the share menu, because a Mac breaks the link', (t) => {
  t.after(() => delete globalThis.matchMedia)
  const share = async () => {}
  for (const [touch, nav, menu] of [[true, { share }, true], [false, { share }, false], [true, {}, false]]) {
    Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true })
    globalThis.matchMedia = () => ({ matches: touch })
    assert.equal(shareMenu(), menu)
  }
})
