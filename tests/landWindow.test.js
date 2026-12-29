import test from 'node:test'
import assert from 'node:assert/strict'
import {landFrame,landWindow,landUse,localSide,reduction,overviewWidth,overviewHeight,sheetWidth,sheetHeight} from '../src/openLandMap.js'
import {landPages} from '../tools/build-ground.mjs'
import {areaAt} from '../src/region.js'

// A non-uniform source catches a transposition or one-pixel change at a seam.
const full = Uint8Array.from({length:landFrame.width*landFrame.height*3},(_,i)=>(i*613+(i>>9))%251)
for(const side of [288,576]) test('Land survey matches the complete map across the old eastern edge at '+side+' m',()=>{
  const squares={}, files=new Map(), index={side,squares}
  for(let i=Math.floor(-14300/side);i<=9;i++)for(let j=-6;j<=14;j++) squares[i+'_'+j]={}
  const overview=landPages({index,files},full)
  const reference={cues:{land:full}}
  const read=spawn=>{
    const active=areaAt(index,spawn.x,spawn.z)
    const pages=new Map(active.map(id=>[id,files.get(id)]))
    const land=landWindow(overview,pages,active,side,spawn)
    assert.equal(land.pixels.length,3*sheetWidth*sheetHeight)
    assert.ok(land.pixels.length+overview.length<1024*1024)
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
      assert.deepEqual(land.pixels.subarray(at,at+3),overview.subarray(3*(v*overviewWidth+u),3*(v*overviewWidth+u)+3))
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
