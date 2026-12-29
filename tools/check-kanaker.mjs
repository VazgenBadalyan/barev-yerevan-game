// Run after npm run map:kanaker. Compare the source outlines, safe approaches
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
const district = 'Kanaker-Zeytun'
const source = read('work/kentron/city/index.json')
assert.equal(data.timestamp, source.timestamp)
const eligible = new Set()
for (const line of readFileSync('work/kentron/city/buildings.jsonl','utf8').trimEnd().split('\n')) {
  if(!line.includes(district)) continue
  const row=JSON.parse(line)
  if(row.district===district && !row.excluded) eligible.add(row.id)
}
assert.equal(eligible.size,source.districts[district].eligible)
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
console.log(JSON.stringify({district,old,eligible:eligible.size,roadRows:data.roads.length,stops:stops.length,blocks:net.blocks.length,graph:graph.bytes}))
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
for (const en of ['Paruyr Sevak Street','Rubiniants Street','Lepsius Street','Karapet Ulnetsi Street']) assert(used.has(en),'Missing street '+en)
