import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readWish, wishLink } from '../src/wishLink.js'
import { placeCards, shelfLimit, wishShelf } from '../src/wishShelf.js'

const spot = { x: -6154, z: 3770.4, yaw: 0.8, pitch: 0.1 }
const card = (wish, at = {}) => ({ name: 'Ani', place: 'Republic Square', wish, spot: { ...spot, ...at } })
function memory(value) {
  const data = new Map(value === undefined ? [] : [['yerevan.wishes.v1', value]])
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}

test('A saved wish is still there after closing the game, with the lock to remove it', () => {
  const store = memory()
  const { card: first, stored } = wishShelf(store).save({ ...card('Peace'), id: 'w_abcdefghij', lock: 'key' })
  assert.ok(stored)
  const later = wishShelf(store)
  assert.deepEqual(later.all().map((q) => [q.id, q.from, q.name, q.wish, q.lock]), [['w_abcdefghij', 'mine', 'Ani', 'Peace', 'key']])
  assert.ok(later.has(first.id))
  assert.ok(later.remove(first.id))
  assert.equal(wishShelf(store).all().length, 0)
})

test('A message by somebody who signed in keeps that, and a plain one says nothing about it', () => {
  const store = memory(),
    shelf = wishShelf(store)
  shelf.save({ ...card('Peace'), id: 'w_abcdefghij', lock: 'key', signed: true })
  shelf.save({ ...card('Bread'), id: 'w_bbcdefghij', lock: 'key' })
  assert.deepEqual(wishShelf(store).all().map((q) => q.signed), [true, undefined])
})

test('You hear once that your message is out, also after closing the game', () => {
  const store = memory(),
    s = wishShelf(store)
  s.save({ ...card('Peace'), id: 'w_abcdefghij', lock: 'key' })
  s.save({ ...card('Hello', { x: -6100 }), id: 'w_bcdefghijk' }, 'friend')
  assert.equal(s.approve('w_bcdefghijk'), false)
  assert.equal(s.approve('w_abcdefghij'), true)
  assert.equal(s.approve('w_abcdefghij'), false)
  assert.equal(wishShelf(store).approve('w_abcdefghij'), false)
  assert.equal(wishShelf(store).all()[0].live, true)
})

test('Opening the same link twice keeps one card, and your own link stays yours', () => {
  const s = wishShelf(memory())
  s.save(card('From a friend'), 'friend')
  s.save(card('From a friend'), 'friend')
  s.save(card('Mine'))
  s.save(card('Mine'), 'friend')
  assert.deepEqual(s.all().map((q) => q.from), ['friend', 'mine'])
})

test('A full shelf drops cards from links before it drops yours', () => {
  const s = wishShelf(memory())
  s.save(card('Mine'))
  for (let i = 0; i < shelfLimit + 5; i++) s.save(card('Friend ' + i), 'friend')
  assert.equal(s.all().length, shelfLimit)
  assert.equal(s.all()[0].wish, 'Mine')
})

test('Broken or blocked storage never stops the game or loses the current card', () => {
  for (const bad of ['{', 'null', '{"a":1}', '[null,{"link":5},{"link":"?start=wish&at=x"}]'])
    assert.equal(wishShelf(memory(bad)).all().length, 0, bad)
  const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('full') } }
  const s = wishShelf(blocked)
  const saved = s.save(card('Peace'))
  assert.equal(saved.stored, false)
  assert.equal(s.all().length, 1)
})

test('A link finds the card that is already here', () => {
  const s = wishShelf(memory()),
    mine = s.save({ ...card('Peace'), id: 'w_abcdefghij', lock: 'key' }).card
  assert.equal(s.find({ ...card('Other words'), id: 'w_abcdefghij' }), mine)
  assert.equal(s.find({ ...card('Peace'), id: 'w_bcdefghijk' }), null)
  assert.equal(s.all().length, 1)
})

test('A link can never replace a wish that is already here', () => {
  const s = wishShelf(memory())
  s.save({ ...card('Mine'), id: 'w_abcdefghij', lock: 'key' })
  s.save({ ...card('Changed words'), id: 'w_abcdefghij' }, 'friend')
  assert.deepEqual(s.all().map((q) => [q.wish, q.from, q.lock]), [['Mine', 'mine', 'key']])
})

test('Somebody can write many messages in one day, and all of them stay here', () => {
  const s = wishShelf(memory(), () => 1798000000000)
  for (let i = 0; i < 40; i++) assert.equal(s.save(card('Mine ' + i)).stored, true)
  assert.equal(s.all().length, 40)
})

test('A shared link keeps the name the city gave the wish', () => {
  const url = new URL(wishLink('https://example.org/', { ...card('Peace'), id: 'w_abcdefghij' }))
  const { card: kept } = wishShelf(memory()).save(readWish(url.search, url.hash), 'friend')
  assert.deepEqual([kept.id, kept.wish, kept.from], ['w_abcdefghij', 'Peace', 'friend'])
})

test('Cards made at the same view hang side by side', () => {
  const placed = placeCards([1, 2, 3, 4].map((n) => card('Wish ' + n)))
  for (const a of placed) for (const b of placed) assert.ok(a === b || Math.hypot(a.x - b.x, a.z - b.z) > 1.2)
})
