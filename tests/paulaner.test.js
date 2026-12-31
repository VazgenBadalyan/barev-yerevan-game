import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { hill } from '../src/sites.js'

// frontages.js needs a browser for its signs, so read its list of fronts as text.
const text = readFileSync('src/frontages.js', 'utf8')
const rows = [...text.split('const storefronts = [')[1].split('\n]')[0].matchAll(/^ {2}\[(-?1), ([\d.]+), '([^']+)', \d+, ([\d.]+)/gm)]
  .map(([, side, v, name, width]) => ({ side: +side, name, from: v - width / 2, to: +v + width / 2 }))

test('No two fronts on Tamanyan Street share a piece of wall', () => {
  assert.ok(rows.length > 14)
  for (const side of [-1, 1]) {
    const row = rows.filter((q) => q.side === side).sort((a, b) => a.from - b.from)
    for (let i = 1; i < row.length; i++) assert.ok(row[i].from > row[i - 1].to - 0.05, row[i - 1].name + ' and ' + row[i].name)
  }
})
test('Paulaner has the wall between Charles and the wing beside the Cascade', () => {
  const net = makeNetwork(JSON.parse(readFileSync('public/map/kentron.json')))
  const wall = net.blocks.find((b) => b.id === 512846992).pts.map((p) => hill.local(p.x, p.z)).filter((p) => p.x > -30 && p.x < -28)
  const ends = wall.map((p) => p.z).sort((a, b) => a - b)
  const paulaner = rows.find((q) => q.name === 'PAULANER'), charles = rows.find((q) => q.name === 'Charles')
  assert.ok(paulaner.from > ends[0] && paulaner.to < charles.from && charles.to < ends.at(-1))
  assert.match(text, /PAULANER: \['Paulaner Beerhouse', 'Պաուլաներ', 'Պաուլանէր', 'Пауланер'\]/)
})
