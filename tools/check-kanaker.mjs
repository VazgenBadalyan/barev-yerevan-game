// Run after npm run map:nork-marash. Compare the source outlines, safe approaches
// and both driving and walking routes from the existing city and back.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plotId, plotVisit} from '../src/plotVisit.js'
import {makeNetwork,east,south} from '../src/streets.js'
import {routeGraph} from '../src/routeGraph.js'
import {elevation} from '../src/elevation.js'

const read = file => JSON.parse(readFileSync(file))
const data=read('public/map/kentron.json'), graph=routeGraph(read('public/map/routes.json'))
const base=read('tools/map-source/kentron.json')
const labels = new Set(data.streetBook.map(r=>JSON.stringify(r)))
assert.equal(labels.size,data.streetBook.length,'Duplicate bilingual street records')
assert.deepEqual(data.streetBook.slice(0,base.streetBook.length),base.streetBook)
const district = process.argv[2] ?? 'Kanaker-Zeytun'
assert.ok(['Kanaker-Zeytun','Davtashen','Nork-Marash'].includes(district))
const source = read('work/kentron/city/index.json')
assert.equal(data.timestamp, source.timestamp)
const eligible = new Set()
const outlines = new Map()
for (const line of readFileSync('work/kentron/city/buildings.jsonl','utf8').trimEnd().split('\n')) {
  if(!line.includes(district)) continue
  const row=JSON.parse(line)
  if(row.district!==district || row.excluded) continue
  eligible.add(row.id)
  const key=[row.kind,row.id,row.outer].join('/')
  assert(!outlines.has(key),'Duplicate outer ring '+key)
  outlines.set(key,row.id)
}
assert.equal(outlines.size,source.districts[district].eligible)
assert.equal(eligible.size,source.districts[district].distinct)
const parts = new Map()
for (const b of data.blocks.concat(data.supplements)) parts.set(b[0],(parts.get(b[0])??0)+1)
for (const id of outlines.values()) {
  assert.ok(parts.get(id)>0,'Missing building or wing '+id)
  parts.set(id,parts.get(id)-1)
}
const net=makeNetwork(data), addresses=new Map()
for(const b of net.blocks) {
  const key=plotId(b,east,south)
  assert(!addresses.has(key),'Duplicate '+key)
  addresses.set(key,b)
}
const before=new Set(base.blocks.map(([id])=>id)), now=new Set(net.blocks.map(b=>b.id))
for(const id of [...eligible,...before]) assert(now.has(id),'Missing building '+id)
const old = [...eligible].filter(id=>before.has(id)).length
const candidates=[...addresses].filter(([,b])=>eligible.has(b.id))
const anchor=net.nearest(-6908,1058,true)
const stops=[]
for (const [key,b] of candidates) {
  const p=plotVisit(net,b)
  if(!p) continue
  const {en,number}=b.profile
  if(!number || !en) continue
  const {x,z}=p,y=elevation(x,z)
  assert(!net.solid(x,z,y) && !net.contact(x,z,.7,y),key)
  const road=net.nearest(x,z,false,y)
  stops.push({key,x,z,en,number,yaw:p.yaw,street:road.edge.street.en,added:!before.has(b.id)})
}
console.log(JSON.stringify({district,old,eligible:outlines.size,distinct:eligible.size,roadRows:data.roads.length,stops:stops.length,blocks:net.blocks.length,graph:graph.bytes}))
const used = new Set()
for(const loc of stops.sort((a,b)=>Number(b.added)-Number(a.added))) {
  if (used.has(loc.en)) continue
  const road=net.nearest(loc.x,loc.z,true)
  const paths=[]
  for(const a of [anchor,road]){
    const b = a===anchor?road:anchor
    for (const walking of [false,true]) {
      const trip=graph.route(a,b,walking)
      if(trip.length<2) break
      const d=trip.slice(1).reduce((sum,v,i)=>sum+Math.hypot(v.x-trip[i].x,v.z-trip[i].z),0)
      paths.push(Math.round(d))
    }
  }
  if(paths.length===4){
    console.log(JSON.stringify({...loc,paths}))
    used.add(loc.en)
  }
}
if (district === 'Kanaker-Zeytun') for (const en of ['Paruyr Sevak Street','Rubiniants Street','Lepsius Street','Karapet Ulnetsi Street']) assert(used.has(en),'Missing street '+en)
if (district === 'Davtashen') for (const en of ['Tigran Petrosyan Street','Aghababyan Street','Yeghvard highway','Ashtarak highway']) assert(used.has(en),'Missing street '+en)
if (district === 'Nork-Marash') for (const en of ['Armenak Armenakyan Street','Garegin Hovsepyan Street','Sero Khanzadyan Street','Norqi Ayginer Street']) assert(used.has(en),'Missing street '+en)
