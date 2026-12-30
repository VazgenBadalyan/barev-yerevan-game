import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { translator } from '../src/words.js'

const code = readFileSync('src/followLine.js', 'utf8')
const reasons = Object.fromEntries([...code.match(/export const why = \{([\s\S]+?)\n\}/)[1].matchAll(/(\w+): '(.+)'/g)].map((q) => q.slice(1)))
const follow = code.match(/export const follow = '(.+)'/)[1]

test('the way to Instagram opens our page beside the game', () => {
  assert.match(code, /'https:\/\/www\.instagram\.com\/yerevanbarev\/'/)
  assert.match(code, /target = '_blank'/)
  assert.match(code, /rel = 'noopener'/)
  assert.match(code, /'keydown', \(e\) => e\.key === 'Enter' && e\.stopPropagation\(\)/)
})
test('every place that asks has its own words', () => {
  const asked = readdirSync('src').filter((f) => f.endsWith('.js') && f !== 'followLine.js')
    .flatMap((f) => [...readFileSync('src/' + f, 'utf8').matchAll(/followLine\('(\w+)'\)/g)].map((q) => q[1]))
  assert.deepEqual([...new Set(asked)].sort(), Object.keys(reasons).sort())
})
test('after a message it comes once, and a lost mission never asks', () => {
  assert.match(readFileSync('src/cityTalk.js', 'utf8'), /if \(just\) \{\n\s+find\('footer'\)\.after\(followLine\('message'\)\)/)
  assert.match(readFileSync('src/cakeRun.js', 'utf8'), /phase === 'done'\) card\.append\(followLine/)
  assert.match(readFileSync('src/narekChase.js', 'utf8'), /phase === 'saved'\) card\.append\(followLine/)
  assert.match(readFileSync('src/vardavar.js', 'utf8'), /follow\.hidden = paused \|\| !won \|\| index !== 2/)
  assert.match(readFileSync('src/parkingGuy.js', 'utf8'), /if \(rank\) q\('\.end'\)\.append\(followLine/)
})
for (const lang of ['ru', 'hy'])
  test('the line speaks ' + lang + ' and keeps our name', () => {
    const t = translator(Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)))
    for (const reason of Object.values(reasons)) assert.ok(t(reason) && !/[a-z]{3}/i.test(t(reason)), reason + ' → ' + t(reason))
    assert.match(t(follow), /@yerevanbarev/)
    assert.notEqual(t(follow), follow)
  })
