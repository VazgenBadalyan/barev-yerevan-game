import test from 'node:test'
import assert from 'node:assert/strict'
import { newBoard, turns, moveOptions, opposite, play, choose, pips } from '../public/nardi/table.js'

test('Short play forces entry, hits, higher die and maximal usage', () => {
  const b = newBoard()
  const [a, r] = b.sides
  a.row.fill(0)
  r.row.fill(0)
  a.row[15] = 1
  a.bar = 1
  r.row[22] = 1
  r.row[23] = 2
  const choices = turns(b, 0, [1, 2])
  assert.ok(
    choices.length && choices.every((path) => path[0].from === -1 && path[0].to === 1 && path.length === 2),
  )
  assert.equal(play(b, 0, choices[0][0]).sides[1].bar, 1)
  r.row[22] = 2
  assert.equal(turns(b, 0, [1, 2]).length, 0)
  a.bar = 0
  a.row.fill(0)
  a.row[23] = 1
  assert.deepEqual(turns(b, 0, [3, 6]), [[{ from: 23, to: 24, die: 6 }]])
  a.row[19] = 2
  assert.ok(turns(b, 0, [6, 6]).every((s) => s[0].from === 19))
})
test('Long play protects the head, honors first doubles and forbids closed six-primes', () => {
  const b = newBoard(true)
  const [a, r] = b.sides
  for (const d of [3, 4, 6])
    assert.ok(turns(b, 0, [d, d]).some((path) => path.filter((m) => m.from === 0).length === 2))
  a.first = false
  assert.equal(turns(b, 0, [6, 6])[0].length, 1)
  a.row.fill(0)
  for (let i = 13; i <= 17; i++) a.row[i] = 1
  a.row[13] = 2
  const canBlock = () => turns(b, 0, [5, 1]).some((p) => p[0].from === 13 && p[0].to === 18)
  assert.ok(!canBlock())
  r.row[11] = 1
  assert.ok(canBlock())
})
for (const long of [false, true])
  test(
    (long ? 'Long' : 'Short') + ' games can finish at all three levels with no lost or overlapping men',
    () => {
      let seed = 42
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      const die = () => Math.floor(6 * random()) + 1
      for (let i = 1; i <= 3; i++) {
        let b = newBoard(long)
        assert.equal(pips(b.sides[1]), long ? 360 : 167)
        for (let n = 0; n < 600 && !b.sides.some((s) => s.off === 15); n++) {
          const who = n % 2
          const paths = turns(b, who, [die(), die()])
          const path = choose(b, who, paths, i, random)
          for (const m of path) {
            b = play(b, who, m)
            for (const a of b.sides) assert.equal(a.row.reduce((acc, v) => acc + v, 0) + a.off + a.bar, 15)
            assert.ok(!b.sides[0].row.some((v, j) => v && b.sides[1].row[opposite(j, long)]))
          }
          b.sides[who].first = false
        }
        assert.ok(b.sides.some((s) => s.off === 15))
      }
    },
  )

test('One checker can use both dice, in the only legal order if needed', () => {
  const b = newBoard()
  const paths = turns(b, 0, [5, 3])
  const start = moveOptions(paths).get(0)
  assert.ok(!start.has(5))
  const via = start.get(8)
  assert.deepEqual(via, [
    { from: 0, to: 3, die: 3 },
    { from: 3, to: 8, die: 5 },
  ])
  assert.deepEqual(start.get(3), via.slice(0, 1))
  assert.deepEqual(moveOptions(paths, start.get(3)).get(3).get(8), via.slice(1))
  assert.equal(moveOptions(paths, via).size, 0)
  b.sides[1].row[20] = 2
  assert.ok(
    !moveOptions(turns(b, 0, [5, 3]))
      .get(0)
      ?.has(8),
  )
})

test('A single click plays each hit, and both possible routes can still be played manually', () => {
  const board = newBoard()
  const rival = board.sides[1]
  rival.row.fill(0)
  for (const target of [2, 4, 6]) rival.row[opposite(target, false)] = 1
  const paths = turns(board, 0, [4, 2])
  const choices = moveOptions(paths).get(0)
  const route = choices.get(6)
  assert.deepEqual(
    route.map((m) => m.die),
    [4, 2],
  )
  const result = route.reduce((s, m) => play(s, 0, m), board)
  assert.equal(result.sides[1].bar, 2)
  assert.equal(result.sides[1].row[21], 1)
  assert.equal(result.sides[0].row[6], 1)
  assert.equal(moveOptions(paths, choices.get(2)).get(2).get(6)[0].die, 4)
})

test('Re-entering can continue on the same checker only when the bar clears', () => {
  const b = newBoard()
  b.sides[0].bar = 1
  const bar = () => moveOptions(turns(b, 0, [4, 1])).get(-1)
  assert.deepEqual(
    bar()
      .get(4)
      .map((m) => m.from),
    [-1, 3],
  )
  b.sides[0].bar = 2
  assert.deepEqual([...bar().keys()], [3, 0])
})

test('Either game can combine doubles, use remaining steps, and bear off exactly once', () => {
  for (const long of [false, true]) {
    const b = newBoard(long)
    const paths = turns(b, 0, [2, 2])
    const choices = moveOptions(paths).get(0)
    assert.equal(choices.get(8).length, 4)
    assert.equal(moveOptions(paths, choices.get(4)).get(4).get(8).length, 2)
    const [s, r] = b.sides
    s.row.fill(0)
    r.row.fill(0)
    s.row[19] = 1
    s.off = 14
    assert.equal(
      moveOptions(turns(b, 0, [3, 2]))
        .get(19)
        .get(24).length,
      2,
    )
    s.row[19] = 2
    s.off = 13
    assert.equal(
      moveOptions(turns(b, 0, [5, 2]))
        .get(19)
        .get(24).length,
      1,
    )
  }
})

test('Every shortcut offered from the opening position can finish a full legal turn', () => {
  for (const long of [false, true]) {
    const b = newBoard(long)
    for (let a = 1; a <= 6; a++) {
      for (let c = 1; c <= 6; c++) {
        const paths = turns(b, 0, [a, c])
        const seen = new Set()
        for (const path of paths) {
          for (let i = 0; i < path.length; i++) {
            const prefix = path.slice(0, i)
            const id = JSON.stringify(prefix)
            if (seen.has(id)) continue
            seen.add(id)
            const options = moveOptions(paths, prefix)
            for (const [start, targets] of options) {
              for (const [end, moves] of targets) {
                assert.equal(moves[0].from, start)
                assert.equal(moves.at(-1).to, end)
                for (let j = 1; j < moves.length; j++) assert.equal(moves[j - 1].to, moves[j].from)
                const played = prefix.concat(moves)
                assert.ok(
                  paths.some((candidate) =>
                    played.every(
                      ({ from, to, die }, k) =>
                        candidate[k]?.from === from && candidate[k].to === to && candidate[k].die === die,
                    ),
                  ),
                )
              }
            }
          }
        }
      }
    }
  }
})

test('Equal totals on different checkers never turn into a single drag', () => {
  const b = newBoard()
  b.sides[0].row.fill(0)
  b.sides[1].row.fill(0)
  b.sides[0].row[0] = 1
  b.sides[0].row[11] = 14
  b.sides[1].row[opposite(8, false)] = 2
  const paths = turns(b, 0, [5, 3])
  const opening = moveOptions(paths).get(0)
  assert.ok(opening.has(3) && opening.has(5))
  assert.ok(!opening.has(8))
  assert.deepEqual([...moveOptions(paths, opening.get(3)).keys()], [11])
})
