// From a prepared checkout, pass a JSON array of plot keys on stdin.
// Group equivalent starts so each distinct set of downloads is built once.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {readCity} from './read-city.mjs'
const load=name=>import(resolve('src',name+'.js'))
const read=name=>JSON.parse(readFileSync('public/map/'+name+'.json'))
const page=name=>readCity('public/map/city',name)
if(!process.execArgv.includes('--conditions=regional'))throw Error('Choose regional terrain and obstacles')
const {east,south}=await load('streets')
const {elevation}=await load('elevation')
const {nextRegion}=await load('nextRegion')
const {prepareRegion}=await load('cityStream')
const {routeGraph}=await load('routeGraph')
const {buildingPart}=await load('cityRecords')
const {courtVisit}=await load('courtAccess')
const {plotVisit}=await load('plotVisit')
const {arrivalSite}=await load('arrival')
const graph=routeGraph(read('routes'))
const index=page('index'),common=page('shared'),centre={...common,...page('centre')}
const groups=new Map()
const keys=JSON.parse(readFileSync(0))
for(const key of keys) {
  const p=arrivalSite({search:'?start=plot&plot='+key},{},index.starts)
  const plan=nextRegion(index,p,{x:0,z:0})
  if(!groups.has(plan.key))groups.set(plan.key,{plan,p,plots:[]})
  groups.get(plan.key).plots.push(key)
}
const issues=[]
let checked=0,most=0
for(const {plan,p,plots} of groups.values()) {
  const pages=new Map(plan.files.map(f=>[f,page(f)]))
  const {net,roofs}=prepareRegion(index,pages,plan.active,graph,plan.centre?centre:common,p)
  net.addRoofs(Object.assign({},...roofs.map(page)))
  most=Math.max(most,net.blocks.length)
  for(const key of plots) {
    checked++
    const b=buildingPart(net,key,east,south)
    if(!b) {issues.push([key,'building unavailable']);continue}
    const q=courtVisit(b,key,east,south)??plotVisit(net,b)
    if(!q) {issues.push([key,'no street view']);continue}
    const {x,z}=q
    if(!net.resident(x,z))issues.push([key,'ground unavailable'])
    else if(net.solid(x,z,elevation(x,z))||net.contact(x,z,.291,elevation(x,z)))issues.push([key,'obstructed'])
  }
  net.forget()
}
console.log(JSON.stringify({checked,groups:groups.size,most,issues}))
if(issues.length||!checked)process.exitCode=1
