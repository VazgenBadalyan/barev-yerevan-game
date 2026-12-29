// After building public/map/city, run with node --conditions=regional.
// Compare the actual regional files with the offline network at tyre level.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readCity} from './read-city.mjs'
import {areaAt} from '../src/region.js'
import {davtashenDeck} from '../src/davtashenPlan.js'
import {streetFloor} from '../src/elevation.js'
import {installTerrain, signedBytes, stageTerrain} from '../src/expandedTerrain.js'

function sample(x,z) {
  const wheel={}
  const h=streetFloor(x,z,wheel)
  const values=[h,wheel.gradeX,wheel.grade]
  assert(values.every(Number.isFinite),'Invalid floor at '+[x,z])
  return values
}
if(process.argv[2]==='--reference') {
  const {districtCourse}=await import('./district-route.mjs')
  const samples=[]
  for (const {points} of districtCourse(process.argv[3])) {
    for(let k=1;k<points.length;k++) {
      const [x,z]=points[k-1],dx=points[k][0]-x,dz=points[k][1]-z
      const n=Math.ceil(Math.hypot(dx,dz)/3)
      for(let i=0;i<n;i++) {
        const a=x+dx*i/n,b=z+dz*i/n
        samples.push([a,b,...sample(a,b)])
      }
    }
  }
  console.log(JSON.stringify(samples))
} else {
  assert(process.execArgv.includes('--conditions=regional'),'Run with --conditions=regional')
  const area=process.argv[2]??'davtashen'
  assert(['nubarashen','shengavit','erebuni','malatia','ajapnyak','avan','nor-nork','nork','davtashen'].includes(area))
  const samples=JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--reference',area],{maxBuffer:8*1024*1024}))
  const read=key=>readCity('public/map/city',key)
  const index=read('index'), pages=new Map()
  let id, windows=0, peak=0, bridge=0, west=0, maxError=0
  for(const [x,z,...expected] of samples) {
    const active=areaAt(index,x,z)
    if(id!==active.join()) {
      id=active.join()
      const data=active.map(key=>{
        if(!pages.has(key))pages.set(key,read(key).ground)
        return pages.get(key)
      })
      const before=signedBytes()
      const activate=stageTerrain(data)
      assert.equal(signedBytes(),before)
      const undo=activate()
      const row=sample(x,z)
      undo()
      assert.equal(signedBytes(),before)
      activate()
      assert.deepEqual(sample(x,z),row)
      peak=Math.max(peak,signedBytes())
      windows++
    }
    if(davtashenDeck(x,z)!==undefined)bridge++
    if(x< -9840)west++
    const values=sample(x,z)
    for(let k=0;k<3;k++) {
      const error=Math.abs(values[k]-expected[k])
      maxError=Math.max(error,maxError)
      assert(error<1e-6,'Floor mismatch at '+[x,z]+': '+values+' vs '+expected)
    }
  }
  installTerrain([])
  assert.equal(signedBytes(),0)
  assert(peak>0)
  if(area==='davtashen')assert(bridge>100 && west>100)
  else if(area==='nubarashen')assert(samples.some(([x,z])=>x> -3800 && z>13600) && samples.some(([x,z])=>z<8400))
  else if(area==='shengavit')assert(samples.some(([x,z])=>x< -7000 && z>12600) && samples.some(([x,z])=>x< -9600 && z>8000))
  else if(area==='erebuni')assert(samples.some(([x,z])=>x< -6400 && z>6000) && samples.some(([x,z])=>x> -2300 && z>7600))
  else if(area==='malatia')assert(samples.some(([x,z])=>x< -15500 && z>6300) && samples.some(([x,z])=>x> -11500 && z>4100))
  else if(area==='ajapnyak')assert(samples.some(([x])=>x< -12100) && samples.some(([,z])=>z< -800) && samples.some(([,z])=>z>2000))
  else if(area==='avan')assert(samples.some(([x,z])=>Math.abs(x)<180 && Math.abs(z)<390) && samples.some(([,z])=>z< -1800))
  else if(area==='nor-nork')assert(samples.some(([x])=>x>900) && samples.some(([x])=>x< -3000))
  else assert(samples.some(([x,z])=>x> -3600 && z>2600) && samples.some(([,z])=>z>4700))
  console.log(JSON.stringify({area,samples:samples.length,windows,bridge,west,peak,maxError}))
}
