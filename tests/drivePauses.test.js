import test from 'node:test'
import assert from 'node:assert/strict'
import { drivePauses } from '../tools/drive-pauses.mjs'

test('route offsets include prior pauses and restart for each leg', () => {
  const trip = {name: 'Return', intervals: [100, 200, 100, 150], end: {time: 50550}}
  const samples = [49.9, 50.1, 50.31, 52].map(time => ({time}))
  const pauses = drivePauses(trip, 34, samples)
  assert.deepEqual(pauses.map(p => [p.frame, p.ms, p.metres, p.sampleGapMs]),
    [[1, 200, 3.4, 210], [3, 150, 13.6, 1690]])
  assert.equal(pauses[0].approximateUTC, '1970-01-01T00:00:50.100Z')
  assert.equal(pauses[1].regionChangedInWindow, null)
  assert.equal(drivePauses(trip, 148, [])[0].metres, 14.8)
  assert.equal(drivePauses(trip, 148, [])[0].sampleGapMs, null)
})

test('a switch belongs only to the window ending at its poll, including a partial last window', () => {
  const intervals = Array(35).fill(16.7)
  for (const i of [0, 1, 15, 16, 30, 31, 34]) intervals[i] = 150
  const coverage = [0, 15, 35].map(frame => ({frame}))
  const pauses = drivePauses({intervals, coverage, end: {time: 7000}}, 34, [])
  assert.deepEqual(pauses.map(p => [p.pollFrame, p.regionChangedInWindow]), [
    [0, false], [15, true], [15, true], [30, false], [30, false], [35, true], [35, true],
  ])
  assert.equal(drivePauses({intervals, coverage: [], end: {time: 7000}}, 34, [])[0].pollFrame, null)
  assert.deepEqual(drivePauses({intervals: [16, 100], coverage, end: {time: 7000}}, 34, []), [])
})
