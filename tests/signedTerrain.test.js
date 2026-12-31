import test from 'node:test'
import assert from 'node:assert/strict'
import { signedPages, trimSurvey } from '../tools/signed-pages.mjs'
import { extendedElevation, installTerrain, stageTerrain, signedBytes } from '../src/expandedTerrain.js'
import { roughGround } from '../src/roughGround.js'
import overview from '../src/roughGround.json' with { type: 'json' }

const fallback=(x,z,wheel)=>{
  if (wheel) wheel.gradeX=wheel.grade=0
  return 4
}
const height=(x,z,wheel)=>extendedElevation(x,z,wheel,fallback)
// Beyond the loaded pages lies the rough survey of the outer city.
const rough=roughGround(overview), away=(x,z)=>rough(x,z) ?? 4
function fixture(side,blend=false) {
  const n=side/12, width=2*n+5, height=n+5
  const bytes=Buffer.alloc(width*height*3)
  for(let row=0;row<height;row++) for(let col=0;col<width;col++) {
    const k=row*width+col
    bytes.writeInt16LE(-1300+(col-2-n)*3+(row-2)*5,2*k)
    bytes[2*width*height+k]=blend ? Math.min(255,Math.max(0,(col-2-n)*20)):255
  }
  const city={index:{side,squares:{'-1_0':{},'0_0':{}}},files:new Map()}
  signedPages(city,{x0:-side-24,z0:-24,step:12,pad:2,width,height,bytes})
  return [...city.files.values()].map(file=>file.ground)
}
for(const side of [288,576]) {
  test('Signed terrain uses only selected pages and supports rollback at '+side+' m',()=>{
    const [west,east]=fixture(side)
    const stage=stageTerrain([west])
    assert.equal(signedBytes(),0)
    assert.equal(height(-2,0),away(-2,0))
    const remove=stage()
    assert.equal(signedBytes(),2*(side/12+5)**2)
    const edge=height(1,8)
    assert.ok(edge<0)
    const restore=stageTerrain([east])()
    assert.equal(height(-42,0),away(-42,0))
    assert.equal(height(1,8),edge)
    const wheel={}
    assert.equal(height(0,0,wheel),-130)
    assert.equal(wheel.gradeX,-3/120)
    assert.equal(wheel.grade,-5/120)
    assert.throws(()=>stageTerrain([east,east]))
    assert.throws(()=>stageTerrain([{signed:[0,0,side,true,'AA==']}]))
    assert.equal(height(0,0),-130)
    restore()
    assert.equal(height(42,0),away(42,0))
    remove()
    assert.equal(signedBytes(),0)
    assert.equal(height(-1,0),away(-1,0))
  })
  test('Signed terrain differentiates the blend at '+side+' m',()=>{
    installTerrain(fixture(side,true))
    try {
      assert.equal(height(-2,3),4)
      const wheel={}
      const x=50.5,z=11.5,d=.001
      const h=height(x,z,wheel)
      assert.ok(h<0 && h>-130)
      assert.ok(Math.abs((height(x-d,z)-height(x+d,z))/(2*d)-wheel.gradeX)<1e-8)
      assert.ok(Math.abs((height(x,z-d)-height(x,z+d))/(2*d)-wheel.grade)<1e-8)
    } finally { installTerrain([]) }
    assert.equal(signedBytes(),0)
  })
}

for (const side of [288,576]) {
  test('A clipped survey keeps original pages outside its edges at '+side+' m',()=>{
    const width=side/12+5, height=width
    const bytes=Buffer.alloc(width*height*3)
    bytes.fill(255,2*width*height)
    const squares={'-1_0':{},'0_-1':{},'0_0':{},'1_0':{},'0_1':{}}
    const city={index:{side,squares},files:new Map([['1_0',{ground:{original:1}}]])}
    const grid={x0:-24,z0:-24,step:12,pad:2,width,height,bytes}
    assert.throws(()=>signedPages(city,grid),/Outside signed grid/)
    signedPages(city,{...grid,clip:true})
    assert.deepEqual(city.files.get('1_0'),{ground:{original:1}})
    assert.equal(city.files.size,2)
    assert.deepEqual(city.files.get('0_0').ground.signed.slice(0,4),[0,0,side,true])
  })
}

test('A blend retains all four corner heights even where three weights vanish',()=>{
  const bytes=Buffer.alloc(5*5*3)
  for(let k=0;k<25;k++)bytes.writeInt16LE(-450+k,2*k)
  bytes[50+12]=7
  const trimmed=trimSurvey(bytes,5,5)
  for(let k=0;k<25;k++){
    const keep=Math.abs(k%5-2)<=1 && Math.abs(Math.floor(k/5)-2)<=1
    assert.equal(trimmed.readInt16LE(2*k),keep?-450+k:0)
    assert.equal(trimmed[50+k],k===12?7:0)
  }
})
