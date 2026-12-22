import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pageTitle } from '../src/pageTitle.js'

test('The offline game, share preview, and mission exit keep the same title', (t) => {
  const title = 'Barev, Yerevan!'
  for (const file of ['index.html', 'web/index.html']) {
    const html = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
    assert.ok(html.includes('<title>' + title + '</title>'))
    if (file === 'web/index.html') assert.ok(html.includes('property="og:title" content="' + title + '"'))
  }
  const old = globalThis.document
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  globalThis.document = { title }
  pageTitle('Vardavar')
  assert.equal(document.title, title + ' · Vardavar')
  pageTitle()
  assert.equal(document.title, title)
})
