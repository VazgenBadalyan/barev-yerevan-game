import assert from 'node:assert/strict'
import test from 'node:test'
import { squareAt, squareFiles, joinSquares } from '../src/citySquares.js'
import { sourceCity, splitCity } from '../tools/split-city.mjs'
import { streetPages } from '../tools/detail-pages.mjs'
import { makeNetwork } from '../src/streets.js'
import { nextRegion } from '../src/nextRegion.js'
import { arrivalSite } from '../src/arrival.js'
import { plateWords } from '../src/streetNames.js'
import { accept, reset, piecesOn, shopTaken } from '../src/living/plan.js'

test('The full street survey survives page edges, eviction and return at both grid sizes', async () => {
  const source = sourceCity()
  const net = makeNetwork(sourceCity().data)
  const { parking, letters, ...details } = await streetPages(net)
  // The four added hand-built sections replace five generic shop fronts.
  assert.equal(details.living.length,62)
  assert.equal(details.plates.length,468)
  assert.equal(details.fronts.length,1171)
  assert.equal(details.terraces.length,32)
  assert.equal(parking.length,2)
  const atlas = new Set(letters.map(q=>JSON.stringify(q)))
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
