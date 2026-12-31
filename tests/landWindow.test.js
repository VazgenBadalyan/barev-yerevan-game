import {landRows} from '../tools/landRows.mjs'
import {copyLandRows} from '../src/landRows.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {landFrame,landSections,readLand,landWindow,landUse,localSide,reduction,overviewWidth,overviewHeight,sheetWidth,sheetHeight} from '../src/openLandMap.js'
import {landPages,writeLandSections} from '../tools/build-ground.mjs'
import {areaAt} from '../src/region.js'

// A non-uniform source catches a transposition or one-pixel change at a seam.
const full = Uint8Array.from({length:landFrame.width*landFrame.height*3},(_,i)=>(i*613+(i>>9))%251)
for(const side of [288,576]) test('Land survey matches the complete map across the old eastern edge at '+side+' m',()=>{
  const squares={}, files=new Map(), index={side,squares}
  for(let i=Math.floor(-14300/side);i<=9;i++)for(let j=-6;j<=14;j++) squares[i+'_'+j]={}
  const raw=landPages({index,files},full)
  const overview=landRows(raw,overviewWidth,overviewHeight)
  const reference={cues:{land:full}}
  const read=spawn=>{
    const active=areaAt(index,spawn.x,spawn.z)
    const pages=new Map(active.map(id=>[id,files.get(id)]))
    const land=landWindow(overview,pages,active,side,spawn)
    assert.equal(land.pixels.length,3*sheetWidth*sheetHeight)
    assert.equal(land.pixels.length,344064)
    for(let u=-645;u<=645;u+=15)for(let v=-645;v<=645;v+=15) {
      if(u*u+v*v>645**2)continue
      const x=spawn.x+u,z=spawn.z+v
      assert.deepEqual(landUse({cues:{land}},x,z),landUse(reference,x,z),[x,z].join())
    }
    // Sample the original distant survey across the full camera range,
    // including where the crop must stop moving at a city boundary.
    const step=landFrame.spacing*reduction
    for (const dx of [-3500,-2200,-1000,0,1000,2200,3500]) for(const dz of [-1200,0,1350]) {
      if (Math.hypot(dx,dz)<700) continue
      const x=spawn.x+dx, z=spawn.z+dz
      if(x<landFrame.x||z<landFrame.z||x+60>landFrame.x+step*overviewWidth||z+60>landFrame.z+step*overviewHeight)continue
      const u=Math.floor((x-landFrame.x)/step),v=Math.floor((z-landFrame.z)/step)
      const at=3*((v-land.farTop+localSide)*sheetWidth+(u-land.farLeft))
      assert.deepEqual(land.pixels.subarray(at,at+3),raw.subarray(3*(v*overviewWidth+u),3*(v*overviewWidth+u)+3))
    }
    const id=active.find(key=>pages.get(key)?.land)
    assert.ok(id)
    pages.set(id,{land:'AAAA'})
    assert.throws(()=>landWindow(overview,pages,active,side,spawn),/Invalid land page/)
    return land.pixels
  }
  const start={x:-1260.01,z:1152.01}
  const before=read(start)
  read({x:-12410.14,z:103.22})
  read({x:986.073,z:2863.18})
  read({x:-.01,z:575.97})
  assert.deepEqual(read(start),before)
  assert.throws(()=>landWindow(overview.subarray(1),files,[],side,start),/Invalid land overview/)
})

test('Empty strips are omitted without changing any colour or crossing a row',()=>{
  const w=79, h=52
  const src=new Uint8Array(w*h*3)
  for(let i=0;i<w*h;i++){
    if (i%17===2 || i%17===4 || (i%w<7 && i>7*w) || i%w>72) src[i*3+i%3]=i%237+1
  }
  const data=landRows(src,w,h)
  assert.ok(data.length<src.length)
  for (const [left,top,side] of [[0,0,52],[27,0,52],[0,8,31],[23,19,24],[77,50,2]]) {
    const pixels=new Uint8Array(side*side*3)
    copyLandRows(data,w,h,left,top,pixels,0,side)
    for(let i=0;i<side;i++){
      const j=((top+i)*w+left)*3
      assert.deepEqual(pixels.subarray(3*i*side,3*(i+1)*side),src.subarray(j,j+3*side))
    }
  }
  const bad=data.slice()
  const v=new DataView(bad.buffer)
  v.setUint16(v.getUint32(4,true)+2,65535,true)
  assert.throws(()=>copyLandRows(bad,w,h,0,0,new Uint8Array(3),0,1),/Invalid land run/)
  const empty=landRows(new Uint8Array(overviewWidth*overviewHeight*3),overviewWidth,overviewHeight)
  assert.ok(sheetWidth*sheetHeight*3+empty.length<1024*1024)
})

test('Travel fetches only the new parts of the same survey and cancels atomically',async t=>{
  const {mkdtempSync,rmSync,readFileSync}=await import('node:fs')
  const {tmpdir}=await import('node:os')
  const {join}=await import('node:path')
  const {gunzipSync}=await import('node:zlib')
  const dir=mkdtempSync(join(tmpdir(),'survey-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const raw=full.subarray(0,overviewWidth*overviewHeight*3)
  const whole=landRows(raw,overviewWidth,overviewHeight)
  writeLandSections(dir,raw)
  const requests=[]
  const get=name=>{
    requests.push(name)
    return gunzipSync(readFileSync(join(dir,name+'.bin')))
  }
  let current
  for(const [x,z] of [[-6941,807],[-6900,835],[-6000,3800],[-4500,6500],[-3200,14100],[-19600,-3710],[4250,17000],[-6941,807]]) {
    const spawn={x,z}, keys=Array.from(landSections(spawn),s=>s.name)
    requests.length=0
    const next=await readLand(spawn,current,get)
    assert.deepEqual(requests,keys.filter(k=>!current?.has(k)))
    assert.equal(next.size,keys.length)
    assert.ok(next.size <= 9)
    const window=data=>landWindow(data,new Map(),[],576,spawn)
    assert.deepEqual(window(next),window(whole))
    const bytes=[...next.values()].reduce((n,a)=>n+a.byteLength,0)
    assert.ok(bytes+sheetWidth*sheetHeight*3<1024*1024)
    current=next
  }
  const before=[...current.keys()]
  const far={x:-18900,z:16900}
  await assert.rejects(readLand(far,current,async()=>{throw Error('cancelled')}),/cancelled/)
  await assert.rejects(readLand(far,current,()=>new Uint8Array(1)),/Invalid land section/)
  assert.deepEqual([...current.keys()],before)
})
