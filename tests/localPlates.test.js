import test from 'node:test'
import assert from 'node:assert/strict'
import { localPlates } from '../src/localPlates.js'

function sign(x,y,w,h) {
  return [x+1,y+h-1,x+w-1,y+h-1,x+w-1,y+1,x+1,y+h-1,x+w-1,y+1,x+1,y+1]
}

test('Only used street labels are packed and a narrow storefront keeps its original crop', () => {
  const header = 32*107, start = header+46*140
  const street = sign(256*5, 32*91, 256,32)
  const number = sign(64*17,header+46*132,64,46)
  const menu = sign(512*2+48,start+86*73,416,86)
  const uv = [...street,...number,...menu,...number]
  const {cells,width,height} = localPlates(uv,header,start)
  assert.equal(cells.length,3)
  assert.ok(width*height <= 512*(86+46+32))
  assert.deepEqual(uv.slice(12,24),uv.slice(36))
  const pixel = (p) => [Math.round(uv[p]*width), Math.round((1-uv[p+1])*height)]
  for(const [kind,id,p,crop] of [['street',91*8+5,0,0],['number',132*32+17,12,0],['shop',73*4+2,24,48]]) {
    const {index,left,top,w,h}=cells.find(q=>q.kind===kind)
    assert.equal(index,id)
    assert.deepEqual(pixel(p),[left+crop+1,top+h-1])
    assert.deepEqual(pixel(p+4),[left+w-crop-1,top+1])
  }
})

test('Large batches keep label boundaries aligned with whole pixels and never overlap',()=>{
  const uv=[]
  for(let i=0;i<602;i++)uv.push(...sign((i%32)*64, 96+Math.floor(i/32)*46,64,46))
  const { cells,width,height }=localPlates(uv,96,96+46*20)
  assert.equal(cells.length,602)
  const slots=new Set()
  for(const {left,top,w,h} of cells) {
    assert.ok(left+w<=width&&top+h<=height)
    assert.equal(left%w+top%h,0)
    slots.add(top*width+left)
  }
  assert.equal(slots.size,602)
})
