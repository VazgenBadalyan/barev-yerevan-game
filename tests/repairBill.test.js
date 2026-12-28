import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { breakables } from '../src/breakables.js'
import { dram, prices, repairBill } from '../src/repairBill.js'
import { translator } from '../src/words.js'

test('everything that breaks has a name and a price', () => {
  for (const [kind, { what }] of Object.entries(breakables)) assert.ok(prices[what]?.[1] > 0, kind)
  assert.ok(prices.tree)
})
test('a bin or two are not worth a bill, a wild drive is', () => {
  const bill = repairBill()
  bill.add('bin'), bill.add('sign')
  assert.equal(bill.wild, false)
  for (let k = 0; k < 4; k++) bill.add('bollard')
  assert.equal(bill.wild, true)
  bill.close()
  assert.equal(bill.wild, false)
  bill.add('signal'), bill.add('lamp')
  assert.equal(bill.wild, true, 'two dear things are enough')
})
test('the bill is right, the dearest first, and never long', () => {
  const bill = repairBill()
  for (const what of ['lamp', 'lamp', 'bin', 'bin', 'bin', 'bench', 'tree', 'sign', 'bollard', 'chain', 'unknown']) bill.add(what)
  const { lines, total } = bill.close()
  assert.equal(total, 2 * 180000 + 3 * 25000 + 90000 + 100000 + 35000 + 15000 + 12000)
  assert.equal(lines.length, 5)
  assert.deepEqual(lines[0], { name: 'Street lamp', n: 2, cost: 360000 })
  assert.equal(lines.at(-1).name, 'Other things')
  assert.equal(lines.reduce((a, q) => a + q.cost, 0), total)
  assert.equal(lines.reduce((a, q) => a + q.n, 0), 10)
  assert.equal(dram(1240000), '֏1,240,000')
})
for (const lang of ['ru', 'hy'])
  test('The repair bill speaks ' + lang, () => {
    const t = translator(Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)))
    for (const line of [...Object.values(prices).map(([name]) => name), 'Other things', 'Apricot tree', 'Priceless', 'Total', 'Repair bill', 'The city forgives you.', 'Save picture', 'Share', 'Close', 'Easy, dear!']) {
      const to = t(line)
      assert.ok(to && !/[a-z]{3}/i.test(to), line + ' → ' + to)
    }
  })
