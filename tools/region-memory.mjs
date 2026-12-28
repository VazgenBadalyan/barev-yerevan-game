import { unpackLand } from '../src/openLandMap.js'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read=name=>JSON.parse(readFileSync(resolve(process.argv[2],name+'.json')))
const sample=()=>{
  for(let i=0;i<3;i++) global.gc()
  const {heapUsed,arrayBuffers}=process.memoryUsage()
  return {heapUsed,arrayBuffers}
}
if(process.argv[3]) {
  const base=sample()
  const {prepareRegion}=await import('../src/cityStream.js')
  const {routeGraph}=await import('../src/routeGraph.js')
  const {nextRegion}=await import('../src/nextRegion.js')
  const {arrivalSite}=await import('../src/arrival.js')
  const loaded=sample()
  function build(){
    const graph=routeGraph(JSON.parse(readFileSync('public/map/routes.json')))
    const index=read('index'), {x,z}=arrivalSite({search:'?start='+process.argv[3]}, {})
    const {active,files,centre}=nextRegion(index,{x,z},{x:0,z:0})
    const pages=new Map(files.map(file=>[file,read(file)]))
    const cues={...read('shared'),...centre?read('centre'):{}}
    cues.land=unpackLand(gunzipSync(readFileSync(resolve(process.argv[2], 'land.bin'))))
    const region=prepareRegion(index,pages,active,graph,cues,{x,z})
    pages.clear()
    return {graph,index,active,files,...region}
  }
  const city=build(), built=sample()
  function roofs(){
    const extra=city.files.filter(f=>city.index.roofs.includes(f)).map(f=>read(f+'-roofs'))
    city.net.addRoofs(Object.assign({}, ...extra))
  }
  roofs()
  const final=sample()
  const diff=(a,b)=>(a.heapUsed+a.arrayBuffers-b.heapUsed-b.arrayBuffers)/1048576
  console.log(JSON.stringify({imports:diff(loaded,base),built:diff(built,loaded),total:diff(final,loaded),
    blocks:city.net.blocks.length,links:city.net.edges.length,files:city.files.length,active:city.active}))
} else {
  const {createHash}=await import('node:crypto')
  const hash=createHash('sha256').update(readFileSync(resolve(process.argv[2],'index.json'))).digest('hex')
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
  for(const site of ['square','adonts','yeraz','komitas']) {
    const runs=Array.from({length:5},()=>JSON.parse(execFileSync(process.execPath,
      ['--conditions=regional','--expose-gc',fileURLToPath(import.meta.url),process.argv[2],site])))
    runs.sort((a,b)=>a.total-b.total)
    console.log(JSON.stringify({site,commit,node:process.version,hash,median:runs[2].total,runs}))
  }
}
