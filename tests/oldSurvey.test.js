import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { gorgeSample as exactGorge, terrain } from '../src/surveyedTerrain.js'
import * as packed from '../src/oldSurvey.js'
import { oldSurvey } from '../tools/old-survey.mjs'
import survey from '../src/oldSurvey.json' with { type: 'json' }

test('The packed survey of the old city holds every original height', () => {
  assert.deepEqual(oldSurvey(false), survey, 'run npm run squares')
  for (const [name, { rows, ...info }] of Object.entries(terrain)) {
    const field = packed[name], at = name === 'grade' ? exactGorge : (j, i) => rows[j][i]
    for (const key of ['x', 'z', 'x0', 'z0', 'cell']) assert.equal(field[key], info[key], name + ' ' + key)
    assert.equal(field.height, rows.length)
    for (let j = 0; j < field.height; j++) for (let i = 0; i < field.width; i++) {
      const value = name === 'grade' ? packed.gorgeSample(j, i) : packed.sample(field, j, i)
      if (value !== at(j, i)) assert.fail([name, j, i, value, at(j, i)].join(' '))
    }
  }
  for (const [j, i] of [[-1, 5], [5, -1], [9999, 5], [5, 9999]]) assert.equal(packed.gorgeSample(j, i), 0)
})

// In the browser the plans are read before any street is here. The first build of the
// districts gave them a rough survey then: the Hrazdan stood up to 13 m too high, and
// steps in Kond were too tall to climb.
const plans = ['gorgePlan', 'kondSteps', 'yerazPlan', 'kentronWorksPlan', 'saryanPlan', 'saryanStairPlan', 'vineCourtPlan', 'monumentWalk',
  'firstLanePlan', 'eminStreet', 'writersCourt', 'campusCourt', 'metroPlan', 'teryanPlan', 'greenGarden', 'ysuCourt', 'moskovyanPlan', 'moskovyanWalk']
export const script = `
const out = {}
for (const plan of ${JSON.stringify(plans)}) {
  const file = await import(${JSON.stringify(new URL('../src/', import.meta.url).href)} + plan + '.js')
  const seen = new Set()
  const walk = (value, path, deep) => {
    if (typeof value === 'number') { if (Number.isFinite(value)) out[path] = value; return }
    if (!value || typeof value !== 'object' || seen.has(value) || deep > 5 || ArrayBuffer.isView(value)) return
    seen.add(value)
    for (const key of Object.keys(value).slice(0, 1500)) walk(value[key], path + '.' + key, deep + 1)
  }
  for (const key of Object.keys(file)) walk(file[key], plan + ':' + key, 0)
}
console.log(JSON.stringify(out))`
test('Before any street is here, the plans get the same heights as with the whole survey', () => {
  const read = (...how) => JSON.parse(execFileSync(process.execPath, [...how, '--input-type=module', '-e', script],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), maxBuffer: 1 << 28 }))
  const exact = read(), early = read('--conditions=expanded')
  assert.ok(Object.keys(exact).length > 3000)
  assert.deepEqual(Object.keys(early), Object.keys(exact))
  const off = Object.keys(exact).filter((key) => Math.abs(exact[key] - early[key]) > 1e-6)
  assert.deepEqual(off.slice(0, 10), [])
})
