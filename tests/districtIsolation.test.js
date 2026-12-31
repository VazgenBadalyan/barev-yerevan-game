import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceCity, splitCity } from '../tools/split-city.mjs'
import { arrivalSite } from '../src/arrival.js'
import { nextRegion, parcelRadius } from '../src/nextRegion.js'
import { nearBounds, squareFiles, joinSquares } from '../src/citySquares.js'
import { regionSteps } from '../src/cityStream.js'
import { east, south } from '../src/streets.js'

const city=sourceCity()
const {index,files}=splitCity(city)
const still={x:0,z:0}
for(const start of ['adonts','yeraz','komitas','square']) {
  test(start+' only requests nearby building files and all buildings in view',()=>{
    const p=arrivalSite({search:'?start='+start},{})
    const plan=nextRegion(index,p,still)
    const square=start==='square'
    const avoid=square?'-d13404297':'-d13404218'
    const home=square?'-d13404218':'-d13404297'
    assert.equal(plan.centre,square)
    assert.ok(plan.files.some(name=>name.endsWith(home)))
    assert.ok(!plan.files.some(name=>name.endsWith(avoid)))
    const pages=new Map(plan.files.map(name=>[name,files.get(name)]))
    const omitted=new Set(squareFiles(index,plan.active).filter(name=>!pages.has(name)))
    for(const name of omitted) {
      assert.ok(index.parcels[name])
      assert.equal(nearBounds(index.parcels[name],p.x,p.z,parcelRadius),false)
    }
    const {data}=joinSquares(index,pages,plan.active,omitted)
    for(const kind of ['blocks','supplements']) {
      const rendered=new Set(data[kind])
      for(const row of city.data[kind]) {
        const xy=row[2]
        for(let i=0;i<xy.length;i+=2) {
          if(Math.hypot(east+xy[i]/10-p.x,south+xy[i+1]/10-p.z)<484+103) {
            assert.ok(rendered.has(row),'missing '+row[0])
            break
          }
        }
      }
    }
    const local=plan.files.find(name=>name.endsWith(home))
    pages.delete(local)
    assert.throws(()=>regionSteps(index,pages,plan.active,null,null,p).next(),/Missing city file/)
  })
}
