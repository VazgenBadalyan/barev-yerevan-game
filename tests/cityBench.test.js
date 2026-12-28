import test from 'node:test'
import assert from 'node:assert/strict'
import { Shelf } from '../src/shelf.js'
import { paintLater } from '../src/paintLater.js'
import { textureStorage } from '../tools/city-bench.mjs'

test('memory sampling never creates a deferred canvas or takes ownership of a waiting one', () => {
  let paints=0
  const make=()=>{paints++; return {width:256,height:128}}
  const later=paintLater({},make)
  const shelf=new Shelf()
  shelf.open=true
  const canvas=make()
  const picture={source:{},addEventListener(){}}
  shelf.add(picture,canvas,make)
  const deferred=shelf.add({source:{},addEventListener(){}},null,make)
  for(const texture of [picture,deferred,{source:later}]) assert.equal(textureStorage(texture),null)
  assert.equal(paints,1)
  assert.equal(shelf.waiting.size,1)
  picture.onUpdate({version:1})
  assert.equal(canvas.width,0)
  assert.equal(shelf.waiting.size,0)
})

test('benchmark estimates plain and layered sources, cube faces and compressed mip levels', () => {
  const image={width:64,height:32}
  const estimate=(data,generateMipmaps=false)=>textureStorage({source:{data},generateMipmaps})
  assert.equal(estimate(image),8192)
  assert.equal(estimate({...image,depth:3},true),32768)
  assert.equal(estimate(Array(6).fill(image)),49152)
  assert.equal(textureStorage({mipmaps:[16,4,1].map(n=>({data:new Uint8Array(n)}))}),21)
})
