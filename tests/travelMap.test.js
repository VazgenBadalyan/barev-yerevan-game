// The page behind "Travel": nothing that took somebody somewhere may get lost from it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const page = read('src/navigation.js'), game = read('src/game.js')
const html = page.slice(page.indexOf('<article class="travelMap"'), page.indexOf('</article>`'))

test('Every list, link and action of the map is on the page once', () => {
  const lists = 'landmarks oldTown boulevard mashtots vernissage parks streetArt tumanyan sayatNova tigran khorenatsi kond saryan nalbandyan hanra charents ringWalk campus kingPap shahumyan artsWalk isahakyan komitas moskovyan nork kozern narDos teryan pushkin kogh railTour westTour arshak kilikia aznavour cathedral gorge tashir'
  const rest = 'districts places wishes story back more less teleport go other clear unpick street roads atlas data riverData squareData yardData ridgeData pressData'
  for (const id of (lists + ' ' + rest).split(' ')) assert.equal(html.split(`id="${id}"`).length, 2, id)
  assert.match(html, /© OpenStreetMap contributors/)
  assert.match(html, /Overture Maps Foundation/)
})
test('All trips of one tap are there', () => {
  for (const name of ['Cascade', 'Republic Square', 'Opera', 'Northern Ave.', 'Mount Aragats', 'Lavash', 'Adonts', 'Underground', 'Monument drive'])
    assert.match(game, new RegExp(`\\['[A-Z]?', '${name.replace('.', '\\.')}'\\]`), name)
})
test('The new words are in both languages', () => {
  for (const lang of ['hy', 'ru']) {
    const known = Object.assign({}, ...JSON.parse(read(`public/words/${lang}.json`)).parts.map((p) => p.lines))
    for (const line of ['Teleport', 'Be there now', 'Navigate', 'Follow the gold line', 'Places', 'Where to?', 'Looking for it…', 'Nothing found. Try another spelling.', 'Address search is offline. Try again when connected.', 'Back to the list', 'Visit on foot', 'Drive here', 'Clear route'])
      assert.ok(known[line], lang + ': ' + line)
  }
})
