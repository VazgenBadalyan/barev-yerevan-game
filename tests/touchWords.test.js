import { test } from 'node:test'
import assert from 'node:assert/strict'
import { touchWords } from '../src/touchWords.js'

const says = (from, to) => assert.equal(touchWords(from), to)

test('Phones get hints without keys they do not have', () => {
  says('Y  Show   ·   Hold O for view', 'Show')
  says('Climb either staircase   ·   M  Travel', 'Climb either staircase')
  says('Hold O  ·  Mother Armenia', 'Mother Armenia')
  says('Cascade → Adonts  ·  Z to change time', 'Cascade → Adonts')
  says('R   Return to the nearest street', 'Return to the nearest street')
  says('Shift to boost  ·  Space to drift', '')
})

test('Use and View become things to tap', () => {
  says('E   Enter under the teal awning', 'Enter under the teal awning')
  says('Walk up to a display  ·  E to pick', 'Walk up to a display  ·  Tap to pick')
  says('Follow the marker · E to drink', 'Follow the marker  ·  Tap to drink')
  says('Reach the lookout and press E', 'Reach the lookout and tap')
  says('Run to the next landing  ·  Hold Q for Ararat', 'Run to the next landing  ·  Hold View for Ararat')
  says('A 2026 highlight! Click the star or walk up to it.', 'A 2026 highlight! Tap the star or walk up to it.')
})

test('Ordinary words, numbers and Armenian stay as they are', () => {
  for (const text of [
    'Follow the gold route on the map',
    'Pulpulak trail  ·  3 / 3',
    'Սառը ջուր  ·  18 s sprint boost',
    'Terrace 2  ·  114 steps  ·  Sprint boost',
    'Entrance 3 ahead  ·  Side arches to 6/1 & 4',
  ])
    says(text, text)
})
