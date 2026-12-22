import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stories } from '../src/cityCards.js'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('The front page opens real highlights, and says where each one is', () => {
  const html = read('web/index.html')
  const moments = [...html.matchAll(/<a class="moment" href="\.\/play\.html\?start=card(?:&amp;card=([\w-]+))?">\s*<strong>([^<]+)<\/strong>/g)]
  assert.equal(moments.length, html.split('class="moment"').length - 1, 'every moment opens a highlight')
  const named = moments.filter(([, id]) => id)
  assert.ok(named.length >= 3)
  for (const [, id, label] of named) {
    assert.ok(stories.some((q) => q.id === id), id + ' is not a highlight')
    assert.ok(label.startsWith(JSON.parse(read(`public/cards/${id}.json`)).place), id + ' is somewhere else')
  }
  assert.equal(moments.length - named.length, 1, 'and one goes to the nearest hidden one')
})

test('Leaving a message from the front page needs no spot, and goes away without a message server', () => {
  assert.match(read('web/index.html'), / {2}<a class="way celebrate" href="\.\/play\.html\?start=wish">[^]*?<\/a>\n/)
  assert.match(read('web/index.html'), /, leave a message for 2027/)
})
