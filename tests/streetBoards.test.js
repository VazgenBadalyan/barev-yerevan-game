import assert from 'node:assert/strict'
import test from 'node:test'
import { squareAt, squareFiles, joinSquares } from '../src/citySquares.js'
import { sourceCity, splitCity } from '../tools/split-city.mjs'
import { streetPages } from '../tools/detail-pages.mjs'
import { makeNetwork, size } from '../src/streets.js'
import { design, lettersOf } from '../src/shopFronts.js'
import { plan } from '../src/shopLetters.js'
import { nextRegion } from '../src/nextRegion.js'
import { arrivalSite } from '../src/arrival.js'
import pilot from '../tools/map-source/kentron.json' with {type:'json'}
import { plateWords } from '../src/streetNames.js'
import { accept, reset, piecesOn, shopTaken } from '../src/living/plan.js'

test('The full street survey survives page edges, eviction and return at both grid sizes', async () => {
  const source = sourceCity()
  const net = makeNetwork(sourceCity().data)
  const { parking, ...details } = await streetPages(net)
  assert.ok(!('letters' in details))
  // The four added hand-built sections replace five generic shop fronts.
  assert.equal(details.living.length,62)
  // The first district extension adds 41 bilingual signs and 21 shop fronts.
  // Davtashen adds 22 signs and 15 fronts. Nork-Marash adds 23 and 2.
  // Nor Nork adds 87 signs and 63 fronts. Avan adds 61 and 22.
  // Ajapnyak keeps every previous plate and adds 151 signs and 35 fronts.
  // Malatia-Sebastia and the wider import add 117 signs and 47 fronts.
  // Erebuni adds 199 signs and 19 fronts.
  // Shengavit adds 178 signs and 122 fronts.
  // Nubarashen adds 13 signs and one shop front.
  assert.equal(details.plates.length,468 + 41 + 22 + 23 + 87 + 61 + 151 + 117 + 199 + 178 + 13)
  assert.equal(details.fronts.length,1171 + 21 + 15 + 2 + 63 + 22 + 35 + 47 + 19 + 122 + 1)
  // Only the wall of Karapet Ulnetsi 59/5 was recut across a shop.
  // Its sign follows the wall by 7 m. Retain the business and orientation.
  const placed = new Set(source.data.shops.map(row=>JSON.stringify(row)))
  const changed = pilot.shops.filter(row=>!placed.has(JSON.stringify(row)))
  assert.deepEqual(changed.map(r=>r[0]),[466749885])
  const [id,x,z,nx,nz,...spec] = changed[0]
  const shop = source.data.shops.find(r=>r[0]===id)
  assert.deepEqual(shop.slice(5),spec)
  assert.ok(Math.hypot(shop[1]-x,shop[2]-z)<=70)
  assert.ok(nx*shop[3]+nz*shop[4]>.999)
  assert.ok(details.fronts.some(q=>q.id===id))
  assert.equal(details.terraces.length,32)
  assert.equal(parking.length,2)
  // Shops and street names now paint their own active tile. Verify the
  // complete bilingual inventory without requiring a global GPU sheet.
  const tiles = new Map()
  function add(site, words) {
    const key = squareAt(site.x, site.z, size)
    if (!tiles.has(key)) tiles.set(key, [])
    tiles.get(key).push(...words)
  }
  for (const q of details.fronts) add(q, lettersOf(design(q)))
  for (const q of details.plates) add(q, plateWords([q]))
  const atlas = new Set()
  for (const words of tiles.values()) {
    const local = plan(words, (_, text) => text.length * 18, true)
    for (const [text, font] of words) {
      const spot = local.find(text, font)
      assert.ok(spot && spot.left >= 0 && spot.right <= 1 && spot.top <= 1 && spot.bottom >= 0)
      atlas.add(JSON.stringify([text, font]))
    }
  }
  assert.equal(atlas.size, 2890)
  for (const q of plateWords(details.plates)) assert.ok(atlas.has(JSON.stringify(q)))
  for (const {x,z} of details.plates) {
    assert.ok(!net.solid(x,z))
    assert.ok(net.nearest(x,z).d >= 3.4)
  }
  for (const side of [288,576]) {
    const {index, files} = splitCity(source,side,details)
    const all = joinSquares(index,files,Object.keys(index.squares)).streetDetail
    for (const key of ['plates','fronts','terraces']) assert.deepEqual(all[key],details[key])
    assert.deepEqual(all.living,details.living.map(s=>s.row))
    let first
    for (const start of ['square','adonts','yeraz','komitas','square']) {
      const p = arrivalSite({ search:'?start='+start }, {})
      const {active} = nextRegion(index,p,{x:0,z:0})
      const pages = new Map(squareFiles(index,active).map(id=>[id,files.get(id)]))
      const detail = joinSquares(index,pages,active).streetDetail
      for (const key of ['plates','fronts','terraces']) {
        const here = q => active.includes(squareAt((q.shop??q).x,(q.shop??q).z,side))
        assert.deepEqual(detail[key].filter(here),details[key].filter(here))
        assert.ok(detail[key].length < details[key].length)
      }
      assert.ok(detail.living.length < all.living.length)
      reset()
      for (const s of detail.living) {
        const pieces = s.pieces.map(([key,walls])=>({key,walls}))
        accept({...s, walls:new Map(s.walls), pieces})
      }
      for (const s of detail.living) for (const [key] of s.pieces) assert.ok(piecesOn(key).length)
      for (const s of detail.fronts) assert.ok(!shopTaken([s.id,(s.x+6000)*10,(s.z-3000)*10,s.nx,s.nz]))
      if (start==='square') {
        if (first) assert.deepEqual(detail,first)
        first=detail
      }
    }
  }
  reset()
})
