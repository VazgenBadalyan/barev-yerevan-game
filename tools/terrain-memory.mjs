// Compare the live survey buffers to full-width, double precision rows.
// Run after npm run squares. Count typed-array bytes separately from JS heap.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import * as local from '../src/localTerrain.js'
import { arrivalSite } from '../src/arrival.js'
import { nextRegion } from '../src/nextRegion.js'
const root=resolve(process.argv[2]??'public/map/city')
const read=name=>JSON.parse(readFileSync(resolve(root,name+'.json')))
const index=read('index'), pages=new Map()
for(const [key,entry] of Object.entries(index.squares))
  if(entry.local) pages.set(key,read(key).ground)

function check(place,point) {
  const {active}=nextRegion(index,point,{x:0,z:0})
  const sources=active.map(k=>pages.get(k)).filter(Boolean)
  const restore=local.stageTerrain(sources)()
  let before=0, after=0, samples=0
  try {
    const expected={}
    for(const page of sources) for(const [name,[left,top,slices]] of Object.entries(page)) {
      const rows=expected[name]??=[]
      const field=local[name]
      for(let i=0;i<slices.length;i++) {
        const row=rows[top+i]??=new Float64Array(field.width).fill(NaN)
        const slice=slices[i]
        if(name!=='grade') row.set(slice,left)
        else if(slice.length) row.set(slice.slice(1),slice[0])
      }
    }
    for(const [name,rows] of Object.entries(expected)) {
      const field=local[name]
      for(const [j,row] of rows.entries()) {
        if(!row) continue
        before+=row.byteLength
        after+=field.rows[j].byteLength
        for(let i=0;i<row.length;i++) {
          const actual=field.rows[j][i-(field.rows.left??0)]
          if(Number.isNaN(row[i])) {
            if(actual!==undefined && !Number.isNaN(actual)) assert.fail('Unexpected sample in '+place)
          } else {
            const value=name==='grade'?local.gorgeSample(j,i):local.sample(field,j,i)
            if(!Object.is(value,row[i])) assert.fail([place,name,j,i,value,row[i]].join(' '))
            samples++
          }
        }
      }
    }
    assert.ok(after<=before)
    return {place,before,after,samples}
  } finally { restore() }
}
for (const place of ['square','adonts','yeraz','komitas']) {
  const point=arrivalSite({search:'?start='+place},{},index.starts)
  const counts=check(place,point)
  assert.ok(counts.after<counts.before)
  console.log(counts)
}
let samples=0, peak=0, oldPeak=0
for(const name of Object.keys(index.squares)) {
  const [x,z]=name.split('_').map(v=>(Number(v)+.5)*index.side)
  const result=check(name,{x,z})
  samples+=result.samples
  peak=Math.max(peak,result.after)
  oldPeak=Math.max(oldPeak,result.before)
}
console.log({windows:Object.keys(index.squares).length,samples,oldPeak,peak})
