import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { drawSingly, drawTrial } from '../src/drawTrial.js'

const shelf = (data = new Map()) => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) })

test('Every iPhone gets one half by chance and stays in it', () => {
  for (const [luck, half] of [[0.1, 'single'], [0.9, 'groups']]) {
    const store = shelf()
    assert.equal(drawTrial(() => store, () => luck), half)
    assert.equal(drawTrial(() => store, () => 1 - luck), half)
  }
})
test('A phone that remembers nothing is in no half', () => {
  assert.equal(drawTrial(() => { throw new Error('closed') }), null)
  assert.equal(drawTrial(() => ({ getItem: () => null, setItem() {} }), () => 0.1), null)
})
test('Only drawing in groups is refused, everything else is asked as before', () => {
  const gl = { asked: [], getExtension(name) { assert.equal(this, gl); this.asked.push(name); return { name } } }
  drawSingly(gl)
  assert.equal(gl.getExtension('WEBGL_multi_draw'), null)
  assert.deepEqual(gl.getExtension('EXT_color_buffer_float'), { name: 'EXT_color_buffer_float' })
  assert.deepEqual(gl.asked, ['EXT_color_buffer_float'])
})
test('Only iPhones and iPads take part, before anything is drawn, and all say their half', () => {
  const engine = readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8'),
    main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.match(engine, /half = phone && safari \? drawTrial\(\) : null/)
  assert.ok(engine.indexOf('drawSingly(renderer') < engine.indexOf('openingView(renderer'))
  assert.match(main, /phoneLog\(\{[^}]*\bhalf\b/)
  assert.match(main, /startCounting\(\{[^\n]*half && \{ half \}/)
})
