import test from 'node:test'
import assert from 'node:assert/strict'
import { PlaneGeometry } from 'three'
import { elevation } from '../src/elevation.js'
import { groundNet, streetCuts } from '../src/groundMesh.js'

test('An interior hollow and a sloping shared edge both need ground triangles', () => {
  const cuts = (x,height) => streetCuts(x,0,144,height)
  assert.equal(cuts(0,()=>0),1)
  assert.equal(cuts(0,(x,z)=>x===72 && z===96 ? -1 : 0),48)
  const boundary = (x,z)=>x===144 && z===48 ? 1 : 0
  assert.equal(cuts(0,boundary),48)
  assert.equal(cuts(144,boundary),48)
})

test('At Malatia market and the airport the painted street and tyre contact agree below zero', () => {
  for (const [u,v] of [[-11059.79,4242.15],[-15845.39,6655.01]]) {
    const size=144, x=Math.floor(u/size)*size, z=Math.floor(v/size)*size
    assert.ok(elevation(u,v)<-50)
    const cuts=streetCuts(x,z,size,elevation)
    const geo=new PlaneGeometry(size,size,cuts,cuts)
    const pos=geo.attributes.position
    if (cuts>1) for(let n=0;n<pos.count;n++)
      pos.setZ(n,elevation(x+size/2+pos.getX(n),z+size/2-pos.getY(n)))
    const ground=groundNet(geo,size,cuts)
    for(let i=-12;i<=12;i++) for(let j=-12;j<=12;j++) {
      const dx=u+i*.25, dz=v+j*.25
      const gap=ground.height(dx-x,dz-z)-elevation(dx,dz)
      assert.ok(Math.abs(gap)<.05,'Pavement height error '+gap)
    }
    geo.dispose()
  }
})
