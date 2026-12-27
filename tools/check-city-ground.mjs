// node --conditions=expanded tools/check-city-ground.mjs
// Build into memory only. Never add the inactive districts to the public map.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readGround } from './signed-pages.mjs'
import { terrainPages } from './terrain-pages.mjs'
import { areaAt } from '../src/region.js'
import { squareAt, squareFiles } from '../src/citySquares.js'
import { elevation, streetFloor } from '../src/elevation.js'
import { ground, tyreSurface } from '../src/terrain.js'
import { stageTerrain, installTerrain, signedBytes } from '#city-terrain'

const grid=readGround()
const atlas=JSON.parse(readFileSync('public/map/districts.json'))
const reference=new Map()
for (const side of [576,288]) {
  const {x0,z0,width,height,step,pad,bytes}=grid
  const index={side,squares:{}}, files=new Map()
  const west=x0+pad*step,north=z0+pad*step
  const east=x0+(width-pad-1)*step,south=z0+(height-pad-1)*step
  for(let x=west;x<east;x+=side) for(let z=north;z<south;z+=side)
    index.squares[squareAt(x,z,side)]={local:false,shared:[]}
  terrainPages({index,files},()=>{},false,grid)
  const pages=keys=>squareFiles(index,keys).map(k=>files.get(k).ground)
  // Check every edge two ways with only the square on one side resident.
  const overlap=new Map()
  let matches=0, samples=0, full=0, partial=0, maxPage=0
  for(const [key,file] of files) {
    const data=file.ground.signed
    if (!data) continue
    if(data[3]) full++
    else partial++
    installTerrain([file.ground])
    maxPage=Math.max(maxPage,signedBytes())
    const [x,z]=key.split('_').map(v=>Number(v)*side)
    for(let dz=0;dz<=side;dz+=step) for(let dx=0;dx<=side;dx+=step) {
      const X=x+dx,Z=z+dz
      const k=(Z-z0)/step*width+(X-x0)/step
      const mask=bytes[2*width*height+k]
      if(mask===255) {
        assert.equal(elevation(X,Z),bytes.readInt16LE(2*k)/10)
        samples++
      }
      if(dx && dz && dx!==side && dz!==side) continue
      const wheel={}
      const y=elevation(X+.25,Z+.25,wheel)
      assert.ok(Number.isFinite(y+wheel.gradeX+wheel.grade))
      const old=overlap.get(k)
      if(old) {
        assert.ok(Math.abs(old[0]-y)<1e-9 && Math.abs(old[1]-wheel.gradeX)<1e-9 &&
          Math.abs(old[2]-wheel.grade)<1e-9, 'seam '+key+' '+X+' '+Z)
        matches++
      } else overlap.set(k,[y,wheel.gradeX,wheel.grade])
    }
  }
  console.log(side,{full,partial,maxPage,samples,matches})
  assert.ok(matches>100000)
  installTerrain([])
  assert.equal(signedBytes(),0)
  let previous=0, peak=0
  for(let repeat=0;repeat<10;repeat++) {
    for(const [,name,,x,z] of atlas.districts) {
      const keys=areaAt(index,x,z,800)
      const activate=stageTerrain(pages(keys))
      assert.equal(signedBytes(),previous)
      const rollback=activate()
      const resident=signedBytes()
      const wheel={}
      const y=elevation(x,z,wheel)
      assert.ok(Number.isFinite(y+wheel.grade+wheel.gradeX))
      // Independent point samples of N40E044, before smoothing.
      const expected={Shengavit:-106,Erebuni:19,Nubarashen:157}
      if(name in expected) {
        assert.ok(Math.abs(y-expected[name])<2,name+' '+y)
        assert.equal(ground(x,z),streetFloor(x,z))
        tyreSurface(x,z,wheel)
        assert.equal(wheel.floor,y+.008)
      }
      rollback()
      assert.equal(signedBytes(),previous)
      activate()
      previous=signedBytes()
      assert.equal(previous,resident)
      peak=Math.max(peak,previous)
      if(!repeat) console.log(name,y.toFixed(2),'m',keys.length,'pages',resident,'signed bytes')
      if(reference.has(name)) assert.equal(y,reference.get(name))
      else reference.set(name,y)
    }
  }
  console.log('peak decoded signed bytes at 12 stops',peak)
  assert.ok(peak<256*1024)
  // Compare the existing window with and without the extension on every
  // original boundary vertex, including station, bridge, and gorge.
  const ring=JSON.parse(readFileSync('tools/map-source/kentron.json')).boundary
  const protectedPages=new Set()
  for(let i=0;i<ring.length;i+=2) protectedPages.add(squareAt(ring[i]/10-6000,ring[i+1]/10+3000,side))
  const inputs=pages(protectedPages)
  const read=()=>{
    const result=[]
    for(let i=0;i<ring.length;i+=2) {
      const wheel={}
      result.push(elevation(ring[i]/10-6000,ring[i+1]/10+3000,wheel),wheel.grade,wheel.gradeX)
    }
    return result
  }
  installTerrain(inputs.map(({signed,...pilot})=>pilot))
  const before=read()
  installTerrain(inputs)
  assert.deepEqual(read(),before)
  console.log('protected boundary samples identical',ring.length/2)
  for(const x of [-5990,-7000,-4600]) {
    const keys=new Set()
    for(let z=4000;z<=9300;z+=100) keys.add(squareAt(x,z,side))
    installTerrain(pages(keys))
    const profile=[]
    let grade=0, steepest
    for(let z=4000;z<=9200;z++) {
      const y=elevation(x,z)
      const slope=Math.abs(y-elevation(x,z+1))
      const mask=bytes[2*width*height+Math.round((z-z0)/12)*width+Math.round((x-x0)/12)]
      if(mask && slope>grade) {grade=slope;steepest=z}
      if(z%400===0)profile.push(Math.round(y))
    }
    console.log('south profile',x,profile.join(' '),'largest 1 m change',grade.toFixed(3),'at',steepest)
    assert.ok(grade<.26)
  }
  if (side===576) checkRoads(files)
  installTerrain([])
  assert.equal(signedBytes(),0)
}

function checkRoads(files) {
  // Independent end-to-end check of the quantized surface at a different
  // spacing from the projection probes. Process one central survey area.
  const subset=[]
  for(const [key,page] of files) {
    const [x,z]=key.split('_').map(n=>Number(n)*576)
    if (x>=-12600 && x<=-1200 && z>=-4608 && z<=10000) subset.push(page.ground)
  }
  installTerrain(subset)
  const {x0,z0,width,height,step,bytes}=grid
  function sample(x,z) {
    if(x< -11500 || x> -1900 || z>9300 || z< -3900) return
    const mask=bytes[2*width*height+Math.round((z-z0)/step)*width+Math.round((x-x0)/step)]
    if (mask) return elevation(x,z)
  }
  const selected=new Set(['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street'])
  let total=0, over=0, max=0, sari=0
  for(const row of readFileSync('work/kentron/city/roads.jsonl','utf8').trim().split('\n')) {
    const {line,tags,id}=JSON.parse(row)
    if (!selected.has(tags.highway) || tags.bridge || tags.tunnel || tags.access==='private') continue
    for(let i=1;i<line.length;i++) {
      const [x,z]=line[i-1], dx=line[i][0]-x,dz=line[i][1]-z
      const d=Math.hypot(dx,dz),n=Math.ceil(d/4)
      if(d<.01) continue
      for(let j=0;j<n;j++) {
        const X=x+dx*j/n,Z=z+dz*j/n
        const a=sample(X,Z),b=sample(X+dx/n,Z+dz/n)
        if(a==null || b==null) continue
        const slope=Math.abs(a-b)*n/d
        total++
        if(slope>.20) over++
        if(id===213681063) sari=Math.max(sari,slope)
        max=Math.max(max,slope)
      }
    }
  }
  console.log('Quantized approaches',{total,over,max,sari})
  assert.ok(total>160000 && sari>0 && max<.20)
}
