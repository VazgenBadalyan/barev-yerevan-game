import test from 'node:test'
import assert from 'node:assert/strict'
import { terrainPages } from '../tools/terrain-pages.mjs'
import { terrain,gorgeSample as fullGorge } from '../src/surveyedTerrain.js'
import * as local from '../src/localTerrain.js'
import { squareAt } from '../src/citySquares.js'

for (const side of [288,576]) test('Local terrain includes every original height and its adjacent samples at '+side+' m',()=>{
  const index={squares:{},side},files=new Map()
  for(const field of Object.values(terrain)) {
    const left=(field.x0??field.x)-6000, north=(field.z0??field.z)+3000
    const right=left+field.cell*(field.width??field.rows[0].length)
    const bottom=north+field.cell*field.rows.length
    for(let x=left;x<=right+side;x+=side) for(let z=north;z<=bottom+side;z+=side)
      index.squares[squareAt(x,z,side)]={}
  }
  terrainPages({index,files},()=>{},false)
  for(const [key,file] of files) {
    local.installTerrain([file.ground])
    const [x,z]=key.split('_').map(v=>Number(v)*side)
    for(const [name,field] of Object.entries(terrain)) {
      const left=(field.x0??field.x)-6000,north=(field.z0??field.z)+3000
      const width=field.width??field.rows[0].length
      const i0=Math.max(0,Math.floor((x-left)/field.cell)-1)
      const j0=Math.max(0,Math.floor((z-north)/field.cell)-1)
      const end=Math.min(width,Math.ceil((x+side-left)/field.cell)+2)
      const stop=Math.min(field.rows.length,Math.ceil((z+side-north)/field.cell)+2)
      for(let j=j0;j<stop;j++) for(let i=i0;i<end;i++){
        const value=name==='grade'?local.gorgeSample(j,i):local.sample(local[name],j,i)
        const expected=name==='grade'?fullGorge(j,i):field.rows[j][i]
        if(value!==expected) assert.fail([key,name,j,i,value,expected].join(' '))
      }
    }
  }
  local.installTerrain([])
  assert.equal(local.base.rows.length,0)
  assert.ok(Number.isFinite(local.sample(local.base,309,22)))
})

test('A narrow active window preserves exact values, empty gorge rows, and rollback',()=>{
  const fraction=1988.9700676678854
  const west={base:[122,7,[[120,121],[220,221]]],grade:[0,7,[[92,3,-4],[]]]}
  const east={base:[129,7,[[fraction,130],[229,230]]],grade:[0,7,[[100,5],[]]]}
  const restores=local.stageTerrain([west,east])()
  try {
    assert.equal(local.base.rows[7].length,9)
    assert.equal(local.base.rows[7].byteLength,72)
    assert.equal(local.base.rows[8].byteLength,72)
    assert.equal(local.sample(local.base,7,122),120)
    assert.equal(local.sample(local.base,7,129),fraction)
    assert.equal(local.sample(local.base,8,130),230)
    assert.ok(Number.isNaN(local.base.rows[7][3]))
    assert.equal(local.grade.rows[7].length,9)
    assert.equal(local.gorgeSample(7,93),-4)
    assert.equal(local.gorgeSample(7,100),5)
    assert.equal(local.gorgeSample(7,101),0)
    assert.equal(local.gorgeSample(8,96),0)
    const back=local.stageTerrain([east])()
    assert.equal(local.base.rows[7].length,2)
    assert.equal(local.gorgeSample(7,93),0)
    back()
    assert.equal(local.sample(local.base,7,122),120)
    assert.equal(local.sample(local.base,7,129),fraction)
    assert.equal(local.gorgeSample(7,93),-4)
  } finally { restores() }
  const rollback=local.stageTerrain([{grade:[0,7,[[],[]]]}])()
  assert.equal(local.gorgeSample(7,93),0)
  assert.equal(local.grade.rows[7].byteLength,0)
  rollback()
})
