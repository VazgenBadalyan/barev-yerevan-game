import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

test('the browser summary includes both address sections, their rendering cost and a final-leg pause', t => {
  const dir = mkdtempSync(join(tmpdir(), 'city-addresses-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const write = (name, data) => writeFileSync(join(dir, name), JSON.stringify(data))
  const read = name => JSON.parse(readFileSync(join(dir, name), 'utf8'))
  write('browser-rss.jsonl', { time: 1.2, rssKiB: 2048, gpu: 512, renderer: 512 })
  const key = 'addresses-desktop-square'
  const end = { time: 1500, lost: false }
  const trips = Array.from({ length: 5 }, (_, i) => ({
    name: 'Street ' + i, end, intervals: [16, i === 4 ? 175 : 17],
    p95: 17, worst: i === 4 ? 175 : 17, stalls: i === 4 ? 1 : 0, blocked: 0,
    draw: { calls: 180 + i, triangles: 650000 + i },
  }))
  const name = key + '-1.json'
  write(name, { start: { time: 1100, ms: 400, maps: [] }, settled: end, trips, travel: [], errors: [] })
  const script = fileURLToPath(new URL('../tools/summarize-city.mjs', import.meta.url))
  execFileSync(process.execPath, [script, dir])
  const metrics = read('measurements.json')[key]
  assert.equal(metrics.peakMiB.median, 2)
  assert.equal(metrics.drawCalls3.median, 183)
  assert.equal(metrics.triangles4.median, 650004)
  assert.equal(metrics.stalls4.max, 1)
  assert.deepEqual(read('pauses.json')[name].map(p => [p.route, p.ms]), [['Street 4', 175]])
})
