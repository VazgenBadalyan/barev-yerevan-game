import { roadLevel } from '../src/gorgePlan.js'
import { addressIndex } from '../src/address.js'
import { east, south, makeNetwork } from '../src/streets.js'
import { sourceCity } from './split-city.mjs'
import { stringify } from './build-map.mjs'
import { resolve } from 'node:path'
import { initial } from '../src/mapData.js'
import { plotKeys } from './plot-keys.mjs'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Build from the same aligned streets as the simulation. Parallel lanes,
// grade separation and route weights must survive removal of distant geometry.
export function graphData(net) {
  const names=[], titles=new Map(), points=[], ways=[], adjusted=[]
  // Most points are integer decimetres. A kerb alignment can move a
  // junction off that grid. Keep its exact position for snapping and A*.
  for (const {x,z,id} of net.vertices.values()) {
    points[2*id]=Math.round((x-east)*10)
    points[2*id+1]=Math.round((z-south)*10)
    if (east+points[2*id]*.1!==x || south+points[2*id+1]*.1!==z) adjusted.push(id,x,z)
  }
  let prior
  for (const {street} of net.edges) {
    if (street===prior) continue
    prior=street
    const {en,hy,w,one,cost,pts}=street
    const k=JSON.stringify([en,hy])
    if (!titles.has(k)) titles.set(k,names.push([en,hy])-1)
    const bits=(one?1:0) | (roadLevel(street)===-Infinity?2:0)
    ways.push([titles.get(k),w,bits,cost,pts.map(p=>p.id)])
  }
  return { names,points,ways,count:net.edges.length,...(adjusted.length && {adjusted}) }
}

// Search must be able to find a safe door without fetching the 3D buildings
// around every candidate. Retain aliases as references to one destination.
export function addresses(net) {
  const { matches, locate } = addressIndex(net)
  const shards = new Map()
  const destinations = new Map()
  for (const [key,entry] of matches) {
    const id = initial(key)
    if (!shards.has(id)) shards.set(id,{ entries:[], keys:[], found:new Map() })
    const {entries, keys, found} = shards.get(id)
    if (!found.has(entry)) {
      if (!destinations.has(entry)) {
        const { door, ...destination } = locate(entry)
        const { name,hy,id } = entry
        const {x,z,walk} = destination
        const base = [name,hy,id]
        const plain = destination.name===name && destination.hy===hy && destination.id===id &&
          Object.keys(destination).every(k=>['name','hy','id','x','z','walk'].includes(k))
        const pose = walk?.[0]
        if (plain && !walk) destinations.set(entry,[...base,x,z])
        else if (plain && walk?.length===1 && pose.visit && pose.x===x && pose.z===z &&
          Object.keys(pose).length===5 && Number.isFinite(pose.pitch) && Number.isFinite(pose.yaw))
          destinations.set(entry,[...base,x,z,pose.yaw,pose.pitch])
        else destinations.set(entry,[...base,destination])
      }
      found.set(entry,entries.push(destinations.get(entry))-1)
    }
    keys.push([key,found.get(entry)])
  }
  for (const shard of shards.values()) delete shard.found
  return shards
}

export function writeAtlas(net) {
  const write = (name,data) => writeFileSync(new URL('../public/map/'+name+'.json',import.meta.url),stringify(data))
  write('routes',graphData(net))
  const pilot = JSON.parse(readFileSync(new URL('./map-source/kentron.json',import.meta.url)))
  write('plotKeys', plotKeys(pilot.blocks, sourceCity().data.blocks))
  const shards = addresses(net)
  mkdirSync(new URL('../public/map/search/', import.meta.url),{recursive:true})
  for (const [key,shard] of shards) write('search/'+key,shard)
  write('search/index',[...shards.keys()])
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  writeAtlas(makeNetwork(sourceCity().data))
