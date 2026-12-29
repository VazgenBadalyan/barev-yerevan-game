import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { translator } from '../src/words.js'
import { challenges } from '../src/missionBook.js'
import { drivers } from '../src/parkingGuyPlan.js'
import { stations } from '../src/liveStations.js'
import { bumped, fleet, lines, passers } from '../src/toyCarsPlan.js'

// What the page shows, spelled the way it is put there.
const parking = readFileSync('src/parkingGuy.js', 'utf8')
const scolds = parking.match(/const scolds = \[(.+)\]/)[1].split(/',\s*'/).map((q) => q.replace(/^'|'$/g, ''))
const said = [
  ...challenges.find(([id]) => id === 'parking').slice(1, 5),
  ...drivers.flatMap((d) => [d.who, d.hello, d.thanks + '  + ֏200']), ...scolds,
  'Well. It is parked.  + ֏80', 'Okay, okay, that’s the barrier!', 'Forget it. I’ll park on the pavement!',
  'Be the parking guy', 'Car 2 of 5', 'No scratches', '1 scratch', '3 scratches', 'Left', 'Come', 'Stop', 'Right', 'Again', 'Leave',
  'Not a scratch. Legend!', 'Full house', 'The row has gaps', 'They all went home',
  '4 of 5 parked  ·  1 scratch  ·  + ֏1,240  ·  New best!', '5 of 5 parked  ·  0 scratches  ·  + ֏900  ·  Best ֏1,240',
  ...Object.values(lines).flat(), ...[...passers, ...bumped].map((q) => q.en), 'Valod', 'Talk to Valod',
  ...fleet.map((q) => 'Ride the ' + q.name + ' · ֏500'), 'Toy cars at the Opera', 'Turbo', 'Horn', 'Drive', 'Get off', 'Move away from the wall first',
  'NEXT HIGHLIGHT', 'Next highlight', 'Let’s go', 'Not now', 'Republic Square  ·  120 m away  ·  Follow the gold line',
  'Live radio', 'Next station', 'LIVE', 'Tuning…', 'No signal', ...stations.map((q) => q.info),
  'Each car remembers its song. Press N to skip or choose a track for the car or home stereo. F changes the live station while you drive.',
]
for (const lang of ['ru', 'hy'])
  test('The parking guy, the toy cars, the way to the next highlight and the live radio speak ' + lang, () => {
    const t = translator(Object.assign({}, ...JSON.parse(readFileSync(`public/words/${lang}.json`, 'utf8')).parts.map((q) => q.lines)))
    for (const line of said) {
      const to = t(line)
      assert.ok(to && !/[a-z]{3}/i.test(to), line + ' → ' + to)
    }
  })
