// Run after npm run map:nubarashen. Compare the source outlines, safe approaches
// and both driving and walking routes from the existing city and back.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inCentre,storyClearance} from '../src/sites.js'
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
assert.ok(['Kanaker-Zeytun','Davtashen','Nork-Marash','Nor Nork','Avan','Ajapnyak','Malatia-Sebastia','Erebuni','Shengavit','Nubarashen','all'].includes(district))
const source = read('work/kentron/city/index.json')
assert.equal(data.timestamp, source.timestamp)
const eligible = new Set()
const outlines = new Map()
for (const line of readFileSync('work/kentron/city/buildings.jsonl','utf8').trimEnd().split('\n')) {
  if(district !== 'all' && !line.includes(district)) continue
  const row=JSON.parse(line)
  if(!row.district || (district!=='all' && row.district!==district) || row.excluded) continue
  eligible.add(row.id)
  const key=[row.kind,row.id,row.outer].join('/')
  assert(!outlines.has(key),'Duplicate outer ring '+key)
  outlines.set(key,row.id)
}
if (district === 'all') {
  // Count multipart buildings only once when checking the network.
  const districts = Object.values(source.districts)
  assert.equal(districts.length, 12)
  assert.equal(outlines.size, districts.reduce((n,d)=>n+d.eligible,0))
} else {
  assert.equal(outlines.size,source.districts[district].eligible)
  assert.equal(eligible.size,source.districts[district].distinct)
}
// The original curb models are built directly in the network. Count
// those here as well as ordinary buildings and supplementary outlines.
const net=makeNetwork(data), addresses=new Map(), parts=new Map()
for (const {id} of net.blocks) parts.set(id,(parts.get(id)??0)+1)
for (const id of outlines.values()) {
  assert.ok(parts.get(id)>0,'Missing building or wing '+id)
  parts.set(id,parts.get(id)-1)
}
for(const b of net.blocks) {
  const key=plotId(b,east,south)
  assert(!addresses.has(key),'Duplicate '+key)
  addresses.set(key,b)
}
const before=new Set(base.blocks.map(([id])=>id)), now=new Set(net.blocks.map(b=>b.id))
for(const id of [...eligible,...before]) assert(now.has(id),'Missing building '+id)
if (district === 'all') {
  assert(graph.bytes <= 2 * 1024 * 1024)
  console.log(JSON.stringify({districts:12,rings:outlines.size,ids:eligible.size,roadRows:data.roads.length,graph:graph.bytes}))
  process.exit(0)
}
const old = [...eligible].filter(id=>before.has(id)).length
const candidates=[...addresses].filter(([,b])=>eligible.has(b.id))
const anchor=net.nearest(-6908,1058,true)
// Include signature sites even where the source gives no house number.
// The second column is the name in the pinned city inventory.
const landmarks = new Map(district==='Nor Nork' ? [
  [564447937,'Megamall Armenia'],[49001184,'Nor Nork Community Center'],
  [135458358,'St. Grigor Lusavorich medical center'],
  [409012184,'Saint Sargis church of Nor Nork'],[1050860893,'Fridtjof Nansen Museum'],
] : district==='Avan' ? [
  [1425208985,'Cathedral of Avan'],[464742969,'Botanical museum'],
  [445016224,'FFA Technical centre'],[133345757,'Psychiatric clinic "Avan"'],
  [2416956,'School No 177 Aft. G. Starovoytova'],
] : district==='Ajapnyak' ? [
  [409135729,'Tumo Center for Creative Technologies'],[49835033,'"Armenia" Medical Centre'],
  [119509607,'Garage Masters’ Mall'],[425327581,'Latitude Art Space'],
  [82692877,'Plekhanov Russian University of Economics'],
] : district==='Malatia-Sebastia' ? [
  [26374409,'Yerevan Zvartnots International Airport'],[46771135,'Farm Market "Malatia"'],
  [406847498,'Malatia Mall'],[391003502,'Neptun Sport Complex'],
  [1126547478,'Holy Vartanants Martyrs Church'],
] : district==='Erebuni' ? [
  [17797379,'Yerevan railway station'],[820244230,'Erebuni Mall'],
  [49449975,'Erebuni Museum-Reservation'],[128105734,'Erebuni District Municipality'],
  [719566634,'Lusik Aguletsi House-Museum and Art Cafe'],
  [618833735,'Yerevan secondary school N 107'],
] : district==='Shengavit' ? [
  [33771226,'Yerevan Mall'],[374522005,'Komitas Museum-Institute'],
  [140180197,'Hayreniq Mall'],[218017449,'Hovik Hayrapetyan Equestrian Centre'],
  [140213700,'CHESS ACADEMY OF ARMENIA'],[57880951,'Petak'],
] : district==='Nubarashen' ? [
  [256082771,'School N175'],[496927085,'Green Way'],
  [496951735,'Մանկապարտեզ'],[496917944,'Թիվ 11 գիշերօթիկ դպրոց'],
  // The only church footprint in the district has no name tag.
  // Compare https://www.ghulyanarchitects.com/religious/church-of-the-holy-martyrs
  [1171521467,'Holy Martyrs Church, Nubarashen'],
] : [])
const stops=[]
for (const [key,b] of candidates) {
  const p=plotVisit(net,b)
  if(!p) continue
  const {en,number}=b.profile
  const landmark=landmarks.get(b.id)
  if(!landmark && (!number || !en)) continue
  const {x,z}=p,y=elevation(x,z)
  assert.ok(inCentre(x,z), 'Story location at '+key)
  if (district==='Nor Nork')assert.ok(storyClearance(x,z)>288,'Story slope at '+key)
  assert(!net.solid(x,z,y) && !net.contact(x,z,.7,y),key)
  const road=net.nearest(x,z,false,y)
  stops.push({key,x,z,en:en||landmark,number:number||'',landmark,yaw:p.yaw,street:road.edge.street.en,added:!before.has(b.id)})
}
console.log(JSON.stringify({district,old,eligible:outlines.size,distinct:eligible.size,roadRows:data.roads.length,stops:stops.length,blocks:net.blocks.length,graph:graph.bytes}))
const used = new Set()
for(const loc of stops.sort((a,b)=>Number(b.added)-Number(a.added))) {
  // A mall can be cut into several wings. Keep the first reachable
  // piece as the entrance and preserve its full three-part plot key.
  const id=Number(loc.key.split(',')[0])
  if (loc.landmark ? !landmarks.has(id) : used.has(loc.en)) continue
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
    if(loc.landmark)landmarks.delete(id)
  }
}
if (district === 'Kanaker-Zeytun') for (const en of ['Paruyr Sevak Street','Rubiniants Street','Lepsius Street','Karapet Ulnetsi Street']) assert(used.has(en),'Missing street '+en)
if (district === 'Davtashen') for (const en of ['Tigran Petrosyan Street','Aghababyan Street','Yeghvard highway','Ashtarak highway']) assert(used.has(en),'Missing street '+en)
if (district === 'Nork-Marash') for (const en of ['Armenak Armenakyan Street','Garegin Hovsepyan Street','Sero Khanzadyan Street','Norqi Ayginer Street']) assert(used.has(en),'Missing street '+en)

if (district === 'Nor Nork') {
  for (const en of ['Gai Avenue','Moldovakan Street','Davit Bek Street','Bagrevand Street','Ivan Tevosyan Street','Razmik Street'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}
if (district === 'Avan') {
  for (const en of ['Hrachya Acharyan Street','Marshal Babajanyan Street','General Safaryan Street','Marshal Khudyakov Street','Tsarav Aghbyur Street'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}
if (district === 'Ajapnyak') {
  for (const en of ['Halabyan Street','Shinararneri Street','Bashinjaghyan Street','Margarian Street','Gevorg Chaush Street','Mazmanian Street','Ashtarak highway'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}
if (district === 'Malatia-Sebastia') {
  for (const en of ['Sebastia Street','Gusan Sheram Street','Arno Babajanian Street','Zoravar Andranik Street','Admiral Isakov Avenue','Tichina Street','Raffi Street'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}
if (district === 'Erebuni') {
  for (const en of ['Erebuni Street','Tigran Mets Avenue','Davit Bek Street','Sasuntsi Davit Street','Burnazyan Street','Muratsan Street','Artsakh Avenue'])
    assert(used.has(en),'Missing street '+en)
  assert(stops.some(s=>s.key.startsWith('49449975,') && s.en==='Erebuni Street' && s.number==='38'))
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}

if (district === 'Shengavit') {
  for (const en of ['Arshakuniats Avenue','Bagratunyats Avenue','Shirak Street','Noragavit 1st Street'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}

if (district === 'Nubarashen') {
  for (const en of ['Nubarashen 11th Street','Nubarashen 15th Street','Nubarashen 6th Street'])
    assert(used.has(en),'Missing street '+en)
  assert.equal(landmarks.size,0,'Check access to '+[...landmarks.values()].join(', '))
}
