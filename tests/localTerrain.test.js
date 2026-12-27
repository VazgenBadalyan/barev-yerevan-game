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
