import { installTerrain } from '#city-terrain'
import { arrivalSite } from './arrival.js'
import { areaAt, nearCentre } from './region.js'
import { joinSquares, squareAt, squareFiles, wallColumns } from './citySquares.js'
import { mapData } from './mapData.js'
import { routeGraph } from './routeGraph.js'
import { makeNetwork, streets, useStreets } from './streets.js'
import { carWalls, useCarWalls } from './carWalls.js'

async function readPages(names, signal, concurrency = 6) {
  const pages = new Map()
  let next = 0
  async function worker() {
    while (next < names.length) {
      const name = names[next++]
      signal?.throwIfAborted()
      const data = await mapData('city/'+name,signal)
      signal?.throwIfAborted()
      pages.set(name,data)
    }
  }
  await Promise.all(Array.from({length:Math.min(concurrency,names.length)},worker))
  return pages
}

export function prepareRegion(index, files, active, graph, cues, spawn) {
  const {data,boxes,posts,surfaces} = joinSquares(index,files,active)
  installTerrain(active.map(key=>files.get(key)?.ground))
  data.surfaces = surfaces
  const resident = new Set(active)
  const contains = (x,z) => resident.has(squareAt(x,z,index.side))
  data.overlaps = (left,top,right,bottom) => {
    for(let i=Math.floor(left/index.side);i<=Math.floor(right/index.side);i++)
      for(let j=Math.floor(top/index.side);j<=Math.floor(bottom/index.side);j++)
        if(resident.has(i+'_'+j)) return true
    return false
  }
  const net=makeNetwork(data)
  const nearest = net.nearest
  net.nearest = (x,z,named,y) => contains(x,z) ? nearest(x,z,named,y) ?? graph.nearest(x,z,named,y)
    : graph.nearest(x,z,named,y)
  net.route = graph.route
  net.graph = graph
  net.cues = cues
  net.spawn = spawn
  net.resident = contains
  net.activeSquares = active
  net.officialNames = [...data.names, ...data.streetBook, ...index.gardens.map(([,en,hy])=>[en,hy])]
  for (const part of ['blocks','profiles','supplements','details','layouts','roads','paths','parks','markings','roadClass','surfaces']) delete data[part]
  if (cues.water) {
    for (const [key,value] of Object.entries(cues.water)) if(!net[key].length) net[key]=value
  }
  const walls=carWalls(wallColumns({boxes,posts}))
  const roofs=squareFiles(index,active).filter(name=>index.roofs.includes(name)).map(name=>name+'-roofs')
  return {net,walls,roofs}
}

let current
export async function loadLocalRoofs(region = current, patience = 8000) {
  const {net,roofs} = region
  region.extra ??= readPages(roofs,region.controller.signal,4).then(pages=>{
    if (region!==current) return
    net.addRoofs(Object.assign({},...pages.values()))
    net.roofed=true
  }).catch(error=>{
    if (error.name!=='AbortError') console.warn('The far roofs did not arrive',error)
  })
  let timer
  await Promise.race([region.extra,new Promise(resolve=>{timer=setTimeout(resolve,patience)})])
  clearTimeout(timer)
  net.awaited=false
}

export async function startCity() {
  const spawn = arrivalSite(location,window)
  const controller = new AbortController()
  const centre = nearCentre(spawn.x,spawn.z)
  const manifest = window.cityMap ? window.cityMap.then(response=>response.json()) : mapData('city/index')
  window.cityMap = null
  const roadBook = mapData('routes').then(routeGraph)
  const placements = mapData('city/shared')
  const attractions = centre ? mapData('city/centre') : null
  const [index,graph,shared,extra,files]=await Promise.all([
    manifest,roadBook,placements,attractions,
    manifest.then(index=>readPages(squareFiles(index,areaAt(index,spawn.x,spawn.z)),controller.signal)),
  ])
  const active=areaAt(index,spawn.x,spawn.z)
  const region=prepareRegion(index,files,active,graph,{...shared,...extra},spawn)
  files.clear()
  current={...region,index,controller}
  useStreets(region.net)
  useCarWalls(region.walls)
  if (new URLSearchParams(location.search).has('start') || location.hash) await loadLocalRoofs()
  return streets
}
