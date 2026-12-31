import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dropdown, houseNumber, searchNames } from '../src/mapSearch.js'
import { key } from '../src/address.js'

const opera = { id: 1 }, cascade = { id: 2 }, cafe = { id: 3 }
const house = (name, hy) => ({ name, hy })
const homes = [house('Abovyan 1', 'Աբովյան 1'), house('Abovyan 10', 'Աբովյան 10'), house('Abovyan 2', 'Աբովյան 2'), house('Mashtots 5', 'Մաշտոց 5'), house('Aragats Street 1', 'Արագածի փողոց 1')]
const offers = {
  places: [['Opera Theatre', opera], ['Օպերա', opera], ['The Cascade', cascade], ['Mount Aragats', 'Mount Aragats']],
  streets: [['Abovyan Street', { e: 1 }], ['Աբովյան փողոց', { e: 2 }], ['Mashtots Avenue', { e: 3 }]],
  houses: new Map(homes.flatMap((h) => [[key(h.name), h], [key(h.hy), h]])),
  shops: [['Cafe Abovyan', cafe], ['Opera Theatre', { id: 9 }]],
  translate: (name) => ({ 'Opera Theatre': 'Оперный театр' })[name] ?? name,
}
test('Typing on the map offers streets, places, houses and shops, the best first', () => {
  assert.deepEqual(searchNames('abov', offers), ['Abovyan Street', 'Abovyan 1', 'Abovyan 2', 'Abovyan 10', 'Cafe Abovyan'])
  assert.deepEqual(searchNames('Abovyan 1', offers).slice(0, 2), ['Abovyan 1', 'Abovyan 10'])
  assert.deepEqual(searchNames('1 abovyan', offers).slice(0, 2), ['Abovyan 1', 'Abovyan 10'])
  assert.deepEqual(searchNames('casc', offers), ['The Cascade'])
  assert.deepEqual(searchNames('mount', offers), ['Mount Aragats'])
  assert.deepEqual(searchNames('aragats', offers), ['Mount Aragats', 'Aragats Street 1'])
  assert.deepEqual(searchNames('', offers), [])
  assert.deepEqual(searchNames('zzz', offers), [])
})
test('An Armenian street with a house number is found without its ending', () => {
  const house = (hy) => ({ hy, name: hy })
  const houses = new Map([['կոմիտասի15', house('Կոմիտասի 15')], ['կոմիտասի152', house('Կոմիտասի 15/2')], ['կոմիտասի25', house('Կոմիտասի 25')], ['կոմիտասյան15', house('Կոմիտասյան 15')]])
  const some = { places: [], streets: new Map(), houses }
  assert.deepEqual(searchNames('Կոմիտաս 15', some), ['Կոմիտասի 15', 'Կոմիտասի 15/2'])
  assert.deepEqual(searchNames('Կոմիտասի 15', some), ['Կոմիտասի 15', 'Կոմիտասի 15/2'])
  // Enter goes to that very house, not to the first that begins like it.
  const wanted = houseNumber('Կոմիտաս 15')
  assert.deepEqual([...houses.keys()].filter((k) => wanted.of(k) === wanted.number), ['կոմիտասի15'])
  for (const other of ['Komitas 15', 'Կոմիտաս', '15']) assert.equal(houseNumber(other).number, undefined, other)
})
test('It works in Armenian and Russian too, and a place comes once', () => {
  assert.deepEqual(searchNames('աբով', offers), ['Աբովյան փողոց', 'Աբովյան 1', 'Աբովյան 2', 'Աբովյան 10'])
  assert.deepEqual(searchNames('опер', offers), ['Opera Theatre'])
  assert.deepEqual(searchNames('oper', offers), ['Opera Theatre'])
})

// Just enough of a page for the list.
function page() {
  const make = () => {
    const on = {}, attributes = {}
    return {
      children: [], dataset: {}, hidden: true, value: '', on, attributes,
      setAttribute: (k, v) => (attributes[k] = String(v)), removeAttribute: (k) => delete attributes[k],
      addEventListener: (k, f) => (on[k] ??= []).push(f), dispatchEvent: (e) => (on[e.type] ?? []).forEach((f) => f(e)),
      replaceChildren(...all) { this.children = all }, append() {}, scrollIntoView() {}, closest() { return this },
    }
  }
  globalThis.document = { createElement: make }
  return { input: make(), list: make() }
}
test('The list opens while typing and answers to keys, a click and a tap', () => {
  const { input, list } = page()
  let picked = []
  const it = dropdown(input, list, (typed) => (typed ? ['One', 'Two', 'Three'] : []), () => picked.push(input.value))
  const press = (key) => it.key({ key, preventDefault() {} })
  const type = (text) => { input.value = text; input.dispatchEvent({ type: 'input' }) }
  assert.equal(press('ArrowDown'), false)
  type('t')
  assert.equal(list.hidden, false)
  assert.equal(input.attributes['aria-expanded'], 'true')
  assert.equal(press('Enter'), false, 'nothing chosen yet, so the search takes what was typed')
  press('ArrowDown'); press('ArrowDown')
  assert.equal(input.attributes['aria-activedescendant'], 'road1')
  assert.equal(press('Enter'), true)
  assert.deepEqual(picked, ['Two'])
  assert.equal(list.hidden, true)
  type('t'); press('ArrowUp'); press('Enter')
  assert.deepEqual(picked, ['Two', 'Three'])
  type('t')
  assert.equal(press('Escape'), true, 'the first Escape closes the list and not the map')
  assert.equal(press('Escape'), false)
  type('t')
  list.dispatchEvent({ type: 'click', target: list.children[0] })
  assert.deepEqual(picked, ['Two', 'Three', 'One'])
  type('t'); type('')
  assert.equal(list.hidden, true)
})
test('No list of the browser is left on the map, some browsers never show it', () => {
  const map = readFileSync(new URL('../src/navigation.js', import.meta.url), 'utf8')
  assert.doesNotMatch(map, /<datalist|list="roads"/)
})

test('Late house results respect keyboard choices, dismissal and subsequent searches', () => {
  const { input, list } = page()
  const updates = [], chosen = []
  const it = dropdown(input, list, (typed, update) => {
    updates.push(update)
    return [typed + ' Street']
  }, () => chosen.push(input.value))
  const type = value => { input.value = value; input.dispatchEvent({ type:'input' }) }
  const press = key => it.key({ key, preventDefault() {} })
  type('Ab')
  type('Ko')
  updates[0](['Abovyan 18'])
  assert.equal(list.children[0].dataset.name, 'Ko Street')
  press('ArrowDown')
  updates[1](['Ko 1','Ko Street'])
  press('Enter')
  assert.deepEqual(chosen,['Ko Street'])
  for (const dismiss of [() => press('Escape'), () => input.dispatchEvent({type:'blur'}), () => it.close()]) {
    type('Ab')
    dismiss()
    updates.at(-1)(['Abovyan 18'])
    assert.equal(list.hidden,true)
  }
})
