import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { firstLanguage, translator, withoutNumbers } from '../src/words.js'
import { correct } from '../server/translations.mjs'

const lines = {
  'Leave a message': 'Մի խոսք թող',
  '{} of {} highlights found': 'Գտնված է {}-ը {}-ից',
  '{} July {}': '{2} թ. հուլիսի {1}',
  'Talk to {name}': 'Խոսել. {name}',
  Ani: 'Անի',
  Missions: 'Միսիաներ',
  'Sound · Off': 'Ձայն · անջատված',
  Off: 'Դուրս',
}
test('finds a line with its numbers, names, keys and arrows', () => {
  const t = translator(lines)
  assert.equal(t('Leave a message'), 'Մի խոսք թող')
  assert.equal(t('  Leave a\n message '), '  Մի խոսք թող ')
  assert.equal(t('3 of 47 highlights found'), 'Գտնված է 3-ը 47-ից')
  assert.equal(t('12 July 2026'), '2026 թ. հուլիսի 12')
  assert.equal(t('E   Talk to Ani'), 'E   Խոսել. Անի')
  assert.equal(t('Missions →'), 'Միսիաներ →')
  assert.equal(t('Missions · Ani'), 'Միսիաներ · Անի')
  assert.equal(t('Sound · Off'), 'Ձայն · անջատված')
})
test('builds joined lines only when every piece is known', () => {
  const t = translator({
    ...lines,
    'at {site}': '{site}',
    'at {site}, in Russian': '{site}, ռուսերեն',
    'Walk to {name}': 'Գնա {name}',
    'E to enter': 'E՝ մտնելու համար',
    'Hold Q for Ararat': 'Պահիր Q՝ Արարատի համար',
    Tap: 'Սեղմիր',
    View: 'Նայել',
    Map: 'Քարտեզ',
    '“Left foot, jan!”': '«Ձախ ոտքը, ջա՛ն»',
    'To Ani': 'Անիի կենացը',
    'may your door always be open. Կենացը!': 'ձեր դուռը միշտ բաց լինի։ Կենա՜ցը',
    'Good coffee.': 'Լավ սուրճ ա։',
    'It is {} dram.': '{} դրամ ա։',
  })
  assert.equal(t('at cp24.com, in Russian'), 'cp24.com, ռուսերեն')
  assert.equal(t('at unn.ua'), 'unn.ua')
  assert.equal(t('Ani   “Left foot, jan!”'), 'Անի «Ձախ ոտքը, ջա՛ն»')
  assert.equal(t('To Ani, may your door always be open. Կենացը!'), 'Անիի կենացը, ձեր դուռը միշտ բաց լինի։ Կենա՜ցը')
  assert.equal(t('Good coffee. It is 5 dram.'), 'Լավ սուրճ ա։ 5 դրամ ա։')
  assert.equal(t('Good coffee. Something new.'), undefined)
  assert.equal(t('M  Map  ·  Ani'), 'M  Քարտեզ · Անի')
  assert.equal(t('Tap to enter'), 'Սեղմիր՝ մտնելու համար')
  assert.equal(t('Hold View for Ararat'), 'Պահիր «Նայել»՝ Արարատի համար')
  assert.equal(t('Walk to Ani'), 'Գնա Անի')
  assert.equal(t('Walk to the moon'), undefined)
  assert.equal(t('A Leave a message'), undefined)
})
test('leaves unknown lines in English and reports them once', () => {
  const missed = []
  const t = translator(lines, (line) => missed.push(line))
  assert.equal(t('Something 5 new'), undefined)
  assert.equal(t('Something 5 new'), undefined)
  assert.deepEqual(missed, ['Something {} new'])
  assert.equal(t('18:42'), undefined)
})
test('starts with your choice, then the browser, then English', () => {
  const store = { getItem: () => null }
  assert.equal(firstLanguage(['hy'], { search: '', spoken: ['ru-RU', 'hy-AM'], store }), 'hy')
  assert.equal(firstLanguage(['hy'], { search: '', spoken: ['en-US', 'hy'], store }), 'en')
  assert.equal(firstLanguage(['hy'], { search: '', spoken: ['hy'], store: { getItem: () => 'en' } }), 'en')
  assert.equal(firstLanguage(['hy'], { search: '?lang=hy', spoken: ['en'], store }), 'hy')
  assert.equal(firstLanguage([], { search: '?lang=hy', spoken: ['hy'], store }), 'en')
})
const names = (line) => (line.match(/\{[a-z]+\}/g) || []).sort().join()
const numbers = (line) => (line.match(/\{\d*\}/g) || []).length
for (const file of readdirSync('public/words').filter((q) => q.endsWith('.json'))) {
  const words = JSON.parse(readFileSync('public/words/' + file, 'utf8'))
  const all = Object.assign({}, ...words.parts.map((q) => q.lines))
  test(file + ' keeps every number and name, and no line twice', () => {
    assert.equal(Object.keys(all).length, words.parts.reduce((n, q) => n + Object.keys(q.lines).length, 0))
    for (const [en, to] of Object.entries(all)) {
      if (!to) continue
      assert.equal(names(to), names(en), en)
      assert.equal(numbers(to), numbers(en), en)
    }
  })
  test(file + ' has every highlight', () => {
    const map = JSON.parse(readFileSync('public/map/kentron.json', 'utf8'))
    const streets = Object.fromEntries([...map.names, ...map.streetBook])
    const t = translator({ ...streets, ...all })
    for (const name of readdirSync('public/cards').filter((q) => q.endsWith('.json'))) {
      const card = JSON.parse(readFileSync('public/cards/' + name, 'utf8'))
      for (const key of ['title', 'text', 'when', 'place'])
        if (/[A-Za-z]{2}/.test(card[key])) assert.ok(t(card[key]), `${name} ${key}: ${withoutNumbers(card[key])}`)
    }
  })
}
test('the reading page saves only complete lines', () => {
  const words = () => ({ ready: false, parts: [{ name: 'Map', read: false, lines: { '{} m': '{} մ', Map: 'Քարտեզ' } }] })
  assert.equal(correct(words(), { part: 0, en: 'Map', to: ' Մեծ   քարտեզ ' }).parts[0].lines.Map, 'Մեծ քարտեզ')
  assert.match(correct(words(), { part: 0, en: '{} m', to: 'մ' }).error, /number/)
  assert.ok(correct(words(), { part: 0, en: 'constructor', to: 'x' }).error)
  assert.ok(correct(words(), { part: 4, en: 'Map', to: 'x' }).error)
  assert.equal(correct(words(), { ready: true }).ready, true)
  assert.equal(correct(words(), { part: 0, read: true }).parts[0].read, true)
})
