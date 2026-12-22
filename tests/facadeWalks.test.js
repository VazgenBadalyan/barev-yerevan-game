import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { readFileSync } from 'node:fs'
import views from '../src/facadeWalks.json' with { type: 'json' }
import { streetWalks } from '../src/streetStudy.js'
import { makeNetwork, east, south } from '../src/streets.js'
import { addressGuide } from '../src/addressGuide.js'
import { plotId } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(data)
const fronts = [
  'Tamanyan',
  'Saryan',
  'KondSteps',
  'Pushkin',
  'Buzand',
  'Teryan',
  'ParonyanWalk',
  'Deghatan',
  'Vardanants',
  'Academy',
  'CharentsWalk',
  'Zavaryan',
  'Byron',
  'MarketWalk',
  'MashtotsWalk',
  'AbovyanWalk',
  'Pyunik',
  'SayatNovaWalk',
  'VineCourt',
  'Sarmen',
  'Hanrapetutyan',
  'TumanyanWalk',
  'Corners',
  'AvenueYards',
  'NorthernWalk',
  'KhanjyanWalk',
  'LeoWalk',
  'WindowWalk',
  'UpperLane',
  'MetroWalk',
  'Proshyan',
  'AssemblyWalk',
  'ParonyanRow',
  'ParonyanBend',
  'ParonyanClub',
  'Israyelyan',
  'Simeon',
].flatMap((g) =>
  JSON.parse(readFileSync(new URL('../previews/Kentron/' + g + '/Fronts.json', import.meta.url))),
)
const publishedPhotos = new Map([
  [326693266, 3],
  [457736523, 4],
  [168365221, 9],
  [542146079, 7],
  [503513249, 20],
  [82681437, 21],
])
const lines = addressGuide(net.blocks)
test('Named façade walks match the comparison links one to one', () => {
  const walks = streetWalks()
  assert.equal(Object.keys(views).length, fronts.length)
  for (const f of fronts) assert.ok(walks.some((w) => w.name === f.title && w.id === f.id))
})
for (const q of fronts)
  test(q.title + ' has a clear starting point and a card on the correct wall', () => {
    const key = [q.id, q.x, q.z].join(',')
    const b = net.blocks.find((b) => b.id === q.id && plotId(b, east, south) === key)
    assert.ok(b)
    if (q.gallery === 'Israyelyan' && q.id === 218635810)
      assert.equal(q.reference, 'https://domophoto.ru/photo/335695/?vid=403053')
    else if (q.gallery === 'Simeon' && [1193351271, 470392549, 991664972].includes(q.id)) {
      const url = new URL(q.reference)
      assert.equal(url.origin, 'https://yandex.com')
      assert.equal(url.pathname, '/maps/10262/yerevan/')
      assert.ok(url.searchParams.has('panorama[point]'))
    } else if (q.gallery === 'Academy')
      assert.equal(
        q.reference,
        'https://www.primeminister.am/files/pics/2023/07/11/' +
          (q.id === 1202409048 ? '38221.jpg' : '38228.jpg'),
      )
    else if (q.id === 33292768)
      assert.equal(
        q.reference,
        'https://hyurservice.com/en/hotel-booking-armenia/median-hotel-city-center-yerevan',
      )
    else if (q.id === 1332572833) assert.equal(q.reference, 'https://www.coffeehouse.am/en/branches')
    else if (q.gallery === 'AssemblyWalk' && publishedPhotos.has(q.id))
      assert.equal(
        q.reference,
        'https://commons.wikimedia.org/wiki/File:Derenik_Demirchyan_Street' +
          publishedPhotos.get(q.id) +
          '.jpg',
      )
    else if (q.gallery === 'Pyunik')
      assert.ok(
        q.id === 1005877372
          ? q.reference === 'https://www.europlan-online.de/pyunik-training-centre-kr/stadion-69.html'
          : q.reference.startsWith('https://commons.wikimedia.org/wiki/File:'),
      )
    else assert.ok(q.reference.startsWith('https://www.google.com/maps/@?api=1&map_action=pano&'))
    const [a, c, angle, pitch, tx, tz, nx, nz] = views[key][2]
    const x = a + east,
      z = c + south,
      y = elevation(x, z)
    assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.86, y), key)
    const rd = net.nearest(x, z, false, y)
    assert.ok(rd.d > rd.edge.street.w * 0.5 + 1, key)
    assert.ok(Number.isFinite(angle) && Math.abs(pitch) < 0.72)
    assert.ok((a - tx) * nx + (c - tz) * nz > 0)
    const start = b.pts[q.edge],
      end = b.pts[(q.edge + 1) % b.pts.length]
    assert.ok(Math.abs((start.x - east - tx) * nx + (start.z - south - tz) * nz) < 0.03, key)
    assert.ok(Math.abs((end.x - east - tx) * nx + (end.z - south - tz) * nz) < 0.03, key)
    const cards = []
    lines.nearby(x, z, (p) => {
      if (p.id === b.id && p.ring === key && p.named) cards.push(p)
    })
    assert.equal(cards.length, 1, key)
    if (q.title.includes(' · ')) assert.equal(cards[0].name, q.title)
    assert.ok(cards[0].story.includes(q.note))
  })
