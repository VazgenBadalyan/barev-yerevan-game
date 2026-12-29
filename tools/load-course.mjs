import { readCity, readPacket, decodePacket } from './read-city.mjs'
// node --conditions=regional --expose-gc tools/load-course.mjs path/to/map/city
// Replay only the fetching, decoding and indexing part of a recorded drive.
// No browser, rendering or emulated latency. The timing is synchronous CPU
// time per replacement, i.e. an upper bound on a main-thread stall.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { areaAt,nearCentre } from '../src/region.js'
import { squareFiles, nearBounds } from '../src/citySquares.js'
import { prepareRegion } from '../src/cityStream.js'
import { nextRegion, canReuse, byteCache, streetCacheBytes, placementCacheBytes, skylineCacheBytes, batchFiles } from '../src/nextRegion.js'
import { routeGraph } from '../src/routeGraph.js'

if (!global.gc || !process.execArgv.includes('--conditions=regional')) throw Error('Use --conditions=regional --expose-gc')
const root=resolve(process.argv[2])
const driving=process.argv.includes('--driving')
const parse=name=>readCity(root,name)
const samples=[]
const course=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',
  "import {districtCourse} from './tools/district-route.mjs';console.log(JSON.stringify(districtCourse(process.argv[1])))",
  process.argv.includes('--nubarashen')?'nubarashen':process.argv.includes('--shengavit')?'shengavit':process.argv.includes('--erebuni')?'erebuni':process.argv.includes('--malatia')?'malatia':process.argv.includes('--ajapnyak')?'ajapnyak':process.argv.includes('--avan')?'avan':process.argv.includes('--nor-nork')?'nor-nork':process.argv.includes('--nork')?'nork':process.argv.includes('--davtashen')?'davtashen':process.argv.includes('--kanaker')?'kanaker':process.argv.includes('--addresses')?'addresses':process.argv.includes('--arabkir')?'arabkir':'boundary']))
for(const {name,points} of course) {
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    const n=Math.ceil(Math.hypot(dx,dz)/17)
    for(let k=0;k<n;k++) samples.push({x:x+dx*k/n,z:z+dz*k/n,name})
  }
  samples.push({x:points.at(-1)[0],z:points.at(-1)[1],name})
}
function measure() {
  for(let i=0;i<3;i++)global.gc()
  const {arrayBuffers,heapUsed}=process.memoryUsage()
  return (heapUsed+arrayBuffers)/1048576
}
const base=measure()
const phone=process.argv.includes('--phone')
const cache=byteCache(streetCacheBytes(phone))
let wanted,transfers=0,received=0
function fileData(file){
  if(!driving)return parse(file)
  let bytes=cache.take(file)
  if(!bytes) {
    bytes=readPacket(root,file)
    cache.put(file,bytes,wanted)
    transfers++
    received+=bytes.byteLength
  }
  return decodePacket(bytes)
}
const graph=routeGraph(parse('../routes')), index=parse('index'),shared=parse('shared')
shared.landOverview=new Uint8Array(gunzipSync(readFileSync(resolve(root,'land.bin'))))
const used=new Set(),asked=new Set(),results=[]
let previous,live,central,bytes=0
function build(row,active,files=squareFiles(index,active),centre=nearCentre(row.x,row.z)) {
  if(driving)wanted=batchFiles(files)
  const batch=new Map(files.map(f=>[f,fileData(f)]))
  const cues=centre?{...shared,...(central??=parse('centre'))}:shared
  const region=prepareRegion(index,batch,active,graph,cues,row)
  region.net.addRoofs(Object.assign({},...region.roofs.map(fileData)))
  wanted=undefined
  for(const file of files.concat(region.roofs)) asked.add(file)
  return region
}
for(const [i,row] of samples.entries()) {
  const {x,z}=row
  const next=samples[i+1]??row,dx=next.x-x,dz=next.z-z
  const k=34/(Math.hypot(dx,dz)||1)
  const plan=driving?nextRegion(index,row,{x:dx*k,z:dz*k},samples.slice(i+1,i+16),900):null
  const active=plan?.active??areaAt(index,x,z)
  for(const file of squareFiles(index,areaAt(index,x,z,484))) {
    if(index.parcels?.[file] && !nearBounds(index.parcels[file],x,z,484))continue
    used.add(file)
    used.add(file+'-roofs')
  }
  const id=plan?.key??(active.join('/')+nearCentre(x,z))
  if(plan ? canReuse(previous,live?.net.covered,plan,live?.net.activeSquares,index) : id===previous)continue
  previous=id
  const then=performance.now()
  const old=live?.net
  live=build(row,active,plan?.files,plan?.centre)
  old?.forget()
  const ms=performance.now()-then
  const mib=measure()-base
  if (driving && mib+(placementCacheBytes+skylineCacheBytes)/1048576>40)process.exitCode=1
  results.push({...row,ms,mib,blocks:live.net.blocks.length,files:asked.size})
}
let unused=0
for(const file of asked) {
  const size=readPacket(root,file).length
  bytes+=size
  if(!used.has(file)) unused+=size
}
const frames=results.map(q=>q.ms).sort((a,b)=>a-b)
console.log(JSON.stringify({side:index.side,driving,phone,transfers,received,cache:cache.stats(),requests:asked.size,bytes,unused,
  peak:Math.max(...results.map(q=>q.mib)),
  peakWithSkylineCache:Math.max(...results.map(q=>q.mib))+skylineCacheBytes/1048576,
  peakWithAllCaches:Math.max(...results.map(q=>q.mib))+(placementCacheBytes+skylineCacheBytes)/1048576,loads:results.length,
  p95:frames[Math.ceil(.95*frames.length)-1],worst:frames.at(-1),over100:frames.filter(t=>t>100).length,results}))
