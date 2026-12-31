import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stations } from '../src/metroPlan.js'
import { flights, youth } from '../src/metroGateYouthPlan.js'

const read = (path) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8')

test('The sign over a metro entrance has its look', () => {
  const game = read('game.js')
  assert.ok(game.includes("metroPin.id = 'metroEntry'"))
  assert.ok(game.includes("import './metroEntry.css'"))
  assert.match(read('metroEntry.css'), /#metroEntry \{\s*position: absolute;/)
})
test('Out of Yeritasardakan one looks at the wide stairs, not at the wall', () => {
  const { exit } = stations.find((q) => q.id === 'yeritasardakan'), top = youth.world(...flights[0].at)
  const to = Math.atan2(top.x - exit.x, -(top.z - exit.z)), off = Math.atan2(Math.sin(exit.yaw - to), Math.cos(exit.yaw - to))
  assert.ok(Math.abs(off) < 0.25, 'off by ' + off)
})
test('Trains run on straight past the ends of the line, so their cars never meet', () => {
  assert.ok(!/max\(1, min\(way\.length - 1/.test(read('metroVisit.js')))
})
