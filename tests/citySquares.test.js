import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceCity, splitCity } from '../tools/split-city.mjs'
import { stringify } from '../tools/build-map.mjs'
import { squareAt, squareFiles, joinSquares, wallColumns, squareCoverage } from '../src/citySquares.js'
import { east, south } from '../src/streets.js'

const city = sourceCity()
const roundTrip = object => JSON.parse(stringify(object))
function same(a, b, label) {
  // Keep a failed assertion small even for an entire district.
  assert.equal(a.length,b.length,label+' length')
  for (let i=0;i<a.length;++i) assert.deepEqual(a[i], b[i], label+' at '+i)
}

for (const side of [576,288]) {
  test(side+' m squares preserve all records, roof keys and collision order after transfer', () => {
    const { index, files, late } = splitCity(city,side)
    const all = Object.keys(index.squares)
    const pages = new Map([...files].map(([id, data]) => [id, roundTrip(data)]))
    assert.deepEqual(new Set(squareFiles(index,all)),new Set(pages.keys()))
    const combined = joinSquares(roundTrip(index),pages,all.reverse())
    for (const [name,rows] of Object.entries(city.data)) {
      if (Array.isArray(rows)) same(rows,combined.data[name],name)
      else assert.deepEqual(combined.data[name],rows,name)
    }
    same(city.surfaces,combined.surfaces,'hardscape')
    const walls = wallColumns(combined)
    for (const name of ['boxes','posts']) same(city.walls[name],walls[name],name)
    assert.deepEqual(Object.assign({},...late.values()),city.roofs)
    assert.equal([...late.values()].reduce((n,rows)=>n+Object.keys(rows).length,0),Object.keys(city.roofs).length)
  })

  test(side+' m squares have one owner per part and include all road and building corners across seams', () => {
    const { index,files } = splitCity(city,side)
    const parts = new Set()
    for (const [file, page] of files) {
      for (const kind of ['blocks','supplements','roads']) {
        for (const [,touches,row] of page[kind] || []) {
          const coords = row[kind==='roads'?3:2]
          if (kind!=='roads') {
            const key=[row[0],coords[0],coords[1]].join(',')
            assert.ok(!parts.has(key),key)
            parts.add(key)
          }
          for (let i=0;i<coords.length;i+=2) {
            const id = squareAt(east+coords[i]*.1,south+coords[i+1]*.1,side)
            if (touches) {
              assert.ok(touches.includes(id))
              assert.ok(index.squares[id].shared.includes(file))
            } else assert.equal(id,file)
          }
        }
      }
    }
    assert.equal(parts.size,city.data.blocks.length+city.data.supplements.length)
    for (const id of Object.keys(index.squares)) {
      const single = joinSquares(index,files,[id,id])
      const rows = single.data.blocks
      assert.equal(rows.length,single.data.profiles.length)
      assert.equal(rows.length+single.data.supplements.length,single.data.details.length)
      assert.equal(single.data.roads.length,single.data.markings.length)
      for (const garden of single.data.gardens) assert.ok(single.data.parks[garden[3]])
    }
  })
}
test('Floor coordinates and missing shared pages are handled at exact edges', () => {
  assert.equal(squareAt(-576, -0.1),'-1_-1')
  assert.equal(squareAt(-576.1, 576),'-2_1')
  const index = { squares: { '0_0':{shared:['other-edge']} } }
  assert.throws(()=>joinSquares(index,new Map(),['0_0']),/Missing city file other-edge/)
})

test('A new car survey changes only walls owned by that square', async () => {
  const { replaceWalls, wallRows } = await import('../src/citySquares.js')
  const box = [100,100,200,150,40,60,200]
  const old = wallColumns({boxes:[box],posts:[[-1,0,10,100],[0,0,10,100],[57600,0,10,100]]})
  const changed = wallColumns({boxes:[box],posts:[[1,0,-20,100],[57602,0,30,100]]})
  const merged = replaceWalls(old,changed,'0_0')
  assert.deepEqual(wallRows(merged.posts),[[-1,0,10,100],[1,0,-20,100],[57600,0,10,100]])
  assert.deepEqual(wallRows(merged.boxes),[box])
  assert.deepEqual(replaceWalls(city.walls,city.walls,'-11_6'),city.walls)
})

test('Regional collision coverage keeps seam contacts and empty spaces between squares', () => {
  const { contains, overlaps } = squareCoverage(['-1_0','0_-1','0_1'],576)
  assert.ok(contains(-.01,0))
  assert.ok(!contains(0,0))
  assert.ok(contains(0,-.01))
  assert.ok(!contains(576,576))
  assert.ok(!overlaps(0,0,575,575))
  assert.ok(overlaps(0,0,575,576))
  assert.ok(overlaps(-.01,0,575,575))
  assert.ok(overlaps(-600,-1200,600,1200))
  assert.ok(!overlaps(-1200,0,-576.001,575))
  assert.ok(overlaps(-1200,0,-576,575))
})
