import { test } from 'node:test'
import assert from 'node:assert/strict'
import { publicLink } from '../tools/host-url.mjs'

test('The release URL excludes local paths, credentials, query parameters and fragments', () => {
  for (const input of ['file:///tmp/Game.html', 'http://localhost:5177/', 'https://127.0.0.1/',
      'https://10.1.0.1/', 'https://foo.local/', 'https://me@example.org/']) {
    assert.equal(publicLink(input), '')
  }
  assert.equal(publicLink('https://example.org/yerevan/?ref=feed#game'), 'https://example.org/yerevan/')
})
