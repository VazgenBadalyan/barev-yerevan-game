import { landWindow, readLand } from './openLandMap.js'
import { packedMap } from './vistaData.js'
import { transitNear } from './transit.js'
import { stageTerrain } from '#city-terrain'
import { overlook } from './republicPlan.js'
import { arrivalSite } from './arrival.js'
import { nextRegion, canReuse, parcelRadius, hasRoad, byteCache, streetCacheBytes, placementCacheBytes, skylineCacheBytes, duringLoad, batchFiles, nextFrame, buildInFrames } from './nextRegion.js'
import { nearCentre } from './region.js'
import { inCentre, onStreetMap } from './sites.js'
import { tileDetails, joinSquares, squareAt, squareCoverage, squareFiles, wallColumns, nearBounds } from './citySquares.js'
import { mapData } from './mapData.js'
import { unpackRoads } from './roadPacket.js'
import { routeGraph } from './routeGraph.js'
import { size, networkSteps, streets, useStreets } from './streets.js'
import { reclaim } from './breaking.js'
import { carWalls, useCarWalls } from './carWalls.js'

const decode=new TextDecoder()
let cache
export const distantFiles=byteCache(skylineCacheBytes)
async function readPages(names, signal, concurrency = 6, progress, paced=false, wanted) {
  const pages = new Map()
  let next = 0, batch=performance.now()
  async function parse(plain) {
    if(paced && performance.now()-batch>2.5) {
      await nextFrame()
      signal.throwIfAborted()
      batch=performance.now()
    }
    return JSON.parse(decode.decode(plain))
  }
  async function worker() {
    while (next < names.length) {
      const name = names[next++]
      pages.set(name,await packedMap(name,signal,cache,wanted,parse))
      progress?.(pages.size,names.length)
    }
  }
  await Promise.all(Array.from({length:Math.min(concurrency,names.length)},worker))
  return pages
}

export function prepareRegion(...args) {
  const iterator=regionSteps(...args)
  for(;;) {
    const step=iterator.next()
    if(step.done) {
      step.value.activate()
      return step.value
    }
  }
}

export function* regionSteps(index, files, active, graph, cues, spawn) {
  const names=squareFiles(index,active)
  // Only a distant parcel may be absent. A failed or malformed request
  // inside the draw ring must fail the replacement and keep the old road.
  const skipped=new Set()
  const omitted=[]
  for(const name of names) {
    const box=index.parcels?.[name]
    if (box && !files.has(name) && !nearBounds(box,spawn.x,spawn.z,parcelRadius)) {
      skipped.add(name)
      omitted.push(box)
    }
  }
  const {data,boxes,posts,surfaces,streetDetail} = joinSquares(index,files,active,skipped)
  const activate=stageTerrain(active.map(key=>files.get(key)?.ground))
  data.surfaces = surfaces
  data.works = streetDetail.works
  const {contains, overlaps} = squareCoverage(active, index.side)
  data.overlaps = overlaps
  yield
  const builder=networkSteps(data)
  let net
  // A pending region must never change the ground or suspension of the live
  // one. Switch the grid only for the synchronous portion of each batch.
  for(;;) {
    const restore=activate()
    let step
    try { step=builder.next() } finally { restore() }
    if(step.done) { net=step.value;break }
    yield
  }
  const nearest = net.nearest
  net.nearest = (x,z,named,y) => contains(x,z) ? nearest(x,z,named,y) ?? graph.nearest(x,z,named,y)
    : graph.nearest(x,z,named,y)
  if (cues.transit) {
    const near=net.near
    const timetable=graph.transit ??= transitNear(cues.transit)
    // Timetable-only segments have no junctions. Never hand one to a
    // car, a pedestrian or a kerb planner as a traversable street.
    net.towNear=timetable
    net.busNear=(x,z)=>contains(x,z)?near(x,z):timetable(x,z)
  }
  net.route = graph.route
  net.graph = graph
  net.cues = cues.landOverview
    ? {...cues,land:landWindow(cues.landOverview,files,active,index.side,spawn)}
    : cues
  net.detail = streetDetail
  net.spawn = spawn
  net.covered = (x,z,r) => !omitted.some(box=>nearBounds(box,x,z,r))
  net.resident = (x,z) => contains(x,z) && net.covered(x,z,103)
  net.activeSquares = active
  net.squareSide = index.side
  net.officialNames = [...data.names, ...data.streetBook, ...index.gardens.map(([,en,hy])=>[en,hy])]
  for (const part of ['blocks','profiles','supplements','details','layouts','roads','paths','parks','markings','roadClass','roadRows','surfaces']) delete data[part]
  if (cues.water) {
    for (const [key,value] of Object.entries(cues.water)) if(!net[key].length) net[key]=value
  }
  yield
  const walls=carWalls(wallColumns({boxes,posts}))
  const roofs=names.filter(name=>files.get(name) && index.roofs.includes(name)).map(name=>name+'-roofs')
  return {net,walls,roofs,activate}
}

let current, pending, shared, central, prepareCentre, prepareSurface, last, failure
let latency=900, swaps=0, cancelled=0
// The same observers install on first use and on each atomic swap. Never
// attach temporary walls to the permanent landmark registry.
const observers = new Set()
export function onRegion(observer) {
  observers.add(observer)
  observer(streets)
  return () => observers.delete(observer)
}
const scenery=new Map()
const details = tileDetails(size)
// Share the allowance between small placement decisions. A charge per
// record bounds the number of map entries, including empty courts.
const placements = byteCache(placementCacheBytes)
const still={x:0,z:0}

function install(region) {
  const previous=current
  previous?.controller.abort()
  const {net}=region
  region.activate()
  details.retire(net.resident)
  net.whenTileLeaves = details.keep
  net.placements = placements
  const add=net.registerSite
  net.localSite=add
  net.furnished=undefined
  for(const [walls,site] of scenery) add(site,walls)
  net.registerSite=(site,walls)=>{
    if(walls.length) scenery.set(walls,site)
    add(site,walls)
    return ()=>scenery.delete(walls)
  }
  if(previous) {
    net.signals.time=streets.signals.time
    const release=streets.forget
    // Controllers, guides and renderers keep a stable reference. Exchange
    // all indices before the next frame, then release the old graph.
    Object.assign(streets,net)
    region.net=streets
    release()
    ++swaps
  }
  current=region
  useStreets(region.net)
  useCarWalls(region.walls)
  for (const observe of observers) observe(region.net)
  if (previous) reclaim(region.net, region.walls)
  last=undefined
  failure=undefined
}

let prepareStreets, disposeStreams
export function setSurfaceBuilder(build, prepare, dispose) {
  prepareSurface = build
  prepareStreets = prepare
  disposeStreams = dispose
}
export function setCentreBuilder(build) { prepareCentre=build }
export function streamStats() {
  return {cache:cache?.stats(),distant:distantFiles.stats(),placements:placements.stats(),latency,swaps,cancelled,sites:scenery.size,loading:!!pending,
    active:current?.net.activeSquares,failed:failure?.error.message}
}
export function stopStreaming() {
  cancelRegion()
  current?.controller.abort()
  disposeStreams?.()
  disposeStreams = prepareStreets = undefined
  cache?.clear()
  distantFiles.clear()
  details.retire(() => false)
  placements.clear()
  scenery.clear()
  observers.clear()
  // This is the permanent phone exit. The ordinary region swap must
  // preserve the graph for routing and keep its stable object reference.
  if (current) for (const key of ['graph','route','nearest','busNear','towNear','cues','detail','covered','resident',
      'localSite','registerSite','officialNames','activeSquares','signals']) delete current.net[key]
  current=shared=central=prepareCentre=prepareSurface=last=failure=undefined
  stageTerrain([])()
  useCarWalls(null)
}
export function cancelRegion() {
  if(pending) { pending.controller.abort(); ++cancelled }
  pending=last=undefined
}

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

export async function startCity(phone=false) {
  distantFiles.clear()
  cache=byteCache(streetCacheBytes(phone))
  let spawn
  const controller=new AbortController()
  const manifest=window.cityMap ? window.cityMap.then(res=>res.json()) : mapData('city/index')
  window.cityMap=null
  const query = new URLSearchParams(location.search)
  let plot = query.get('start') === 'plot' && query.get('plot')
  const aliases = plot ? mapData('plotKeys',controller.signal) : null
  const request=Promise.all([manifest, aliases]).then(([index, keys])=>{
    if (keys && Object.hasOwn(keys,plot)) plot = keys[plot]
    spawn=arrivalSite(location,window,index.starts,plot || undefined)
    // A broken old link can point beyond every file. Always start on
    // drawable ground while the normal link validation runs in game().
    if (!index.squares[squareAt(spawn.x,spawn.z,index.side)]) spawn=overlook
    return nextRegion(index,spawn,still,null,900,phone)
  })
  const readGlobal = (name,parse) => packedMap(name,controller.signal,undefined,undefined,parse)
  const [index,plan,graph,cues,extra,files,land]=await Promise.all([
    manifest,request,readGlobal('links',unpackRoads).then(routeGraph),
    readGlobal('shared',plain=>JSON.parse(decode.decode(plain))),
    request.then(plan=>plan.centre?mapData('city/centre'):null),
    request.then(plan=>readPages(plan.files,controller.signal)),
    request.then(()=>readLand(spawn,null,name=>packedMap(name,controller.signal))),
  ])
  shared=cues
  central=extra
  const region=prepareRegion(index,files,plan.active,graph,{...shared,...central,landOverview:land},spawn)
  files.clear()
  if (plot) region.net.startPlot = plot
  install({...region,index,controller,key:plan.key,phone:plan.phone})
  if (new URLSearchParams(location.search).has('start') || location.hash) await loadLocalRoofs()
  return streets
}

// Central landmarks are built once, even when the first trip there is
// cancelled. Their geometry must always use that first complete candidate.
// Keep registering permanent sites in the live registry so that install()
// can replay them for this or any subsequent region.
function centreStep(region, steps) {
  if (!current) throw new DOMException('City closed', 'AbortError')
  const live = streets, {net} = region
  const restore = region.activate(), register = net.registerSite
  try {
    net.registerSite = live.registerSite
    useStreets(net)
    return steps.next()
  } finally {
    net.registerSite = register
    useStreets(live)
    restore()
  }
}

async function replace(plan,spawn,progress,fast) {
  cancelRegion()
  const controller=new AbortController()
  const {signal}=controller
  const then=performance.now()
  const {index}=current
  const job={controller,key:plan.key,spawn,fast}
  pending=job
  // On a weak connection the whole way can take long. Only a stop ends it.
  let timeout
  const alive=()=>{
    clearTimeout(timeout)
    timeout=setTimeout(()=>controller.abort(Object.assign(new Error('The road took too long to load'),{slow:true})),15000)
  }
  const report=amount=>{ alive(); progress?.(amount) }
  alive()
  try {
    const wanted=batchFiles(plan.files)
    const [files,extra,landOverview]=await Promise.all([
      readPages(plan.files,signal,fast?6:4,(n,total)=>report(.6*n/total),!fast,wanted),
      plan.centre ? central ?? mapData('city/centre',signal) : null,
      readLand(spawn,streets.cues.landOverview,name=>packedMap(name,signal)),
    ])
    signal.throwIfAborted()
    const cues={...shared,...extra,landOverview}
    const builder=regionSteps(index,files,plan.active,streets.graph,cues,spawn)
    let fraction=.6
    const region=await buildInFrames(builder,signal,()=>report(fraction+=(.83-fraction)*.17),fast?9:3)
    files.clear()
    report(.84)
    // No network dependency may strand the player on a different graph.
    // Resolve central code and facade imports against the candidate first.
    const [roofs, centreModule] = await duringLoad(signal, Promise.all([
      readPages(region.roofs,signal,4,(n,total)=>report(.84+.1*n/total),!fast,wanted),
      extra && prepareCentre?.load(),
      prepareStreets?.(region.net, spawn),
    ]))
    signal.throwIfAborted()
    region.net.addRoofs(Object.assign({},...roofs.values()))
    roofs.clear()
    region.net.roofed=true
    region.net.awaited=false
    if(extra) central=extra
    if (centreModule && prepareCentre) {
      await duringLoad(signal, prepareCentre.build(centreModule, steps => { alive(); return centreStep(region, steps) }))
      signal.throwIfAborted()
    }
    // No yield after this point. Escape can always return to the old graph
    // until the new one has everything needed to place the player.
    install({...region,index,controller,key:plan.key,phone:plan.phone})
    latency=.7*latency+.3*(performance.now()-then)
    progress?.(1)
    return true
  } catch(error) {
    if(signal.aborted && pending!==job)return false
    if(signal.aborted)error=signal.reason
    controller.abort()
    if(!fast) failure={key:plan.key,spawn,error}
    throw error
  } finally {
    clearTimeout(timeout)
    if(pending===job) pending=null
  }
}

// Check only after meaningful movement. Hysteresis avoids discarding a
// nearly complete replacement for every change to the steering angle. What is
// on its way still reaches more than 200 m ahead after such a distance. With a
// shorter one a car on 3G outran every load and stood before an empty road.
export function followRoad(p,motion=still,route) {
  if(!current || !inCentre(p.x, p.z) || pending?.fast)return
  if(last && Math.hypot(p.x-last.x,p.z-last.z)<18 && Math.hypot(motion.x-last.dx,motion.z-last.dz)<13)return
  last={x:p.x,z:p.z,dx:motion.x,dz:motion.z}
  const plan=nextRegion(current.index,p,motion,route,latency,current.phone)
  if(canReuse(current.key,streets.covered,plan,streets.activeSquares,current.index)) {
    if(pending)cancelRegion()
    failure=undefined
    return
  }
  if(pending && (pending.key===plan.key || Math.hypot(p.x-pending.spawn.x,p.z-pending.spawn.z)<300))return
  if(plan.key===failure?.key)return
  replace(plan,{x:p.x,z:p.z},null,false).catch(()=>{})
}
export function readyAt(p,pad=35) {
  if(!current || !onStreetMap(p.x, p.z))return true
  if(pad>100 && nearCentre(p.x,p.z) && (!streets.cues.water || prepareCentre))return false
  return streets.covered(p.x,p.z,pad) && hasRoad(current.index,streets.activeSquares,p,pad)
}
export async function travelTo(p,progress) {
  if(!current || !onStreetMap(p.x, p.z)) { cancelRegion();return true }
  const plan=nextRegion(current.index,p,still,null,900,current.phone)
  if(plan.key===current.key && !(plan.centre && prepareCentre)) {
    cancelRegion()
  } else if(!await replace(plan,{x:p.x,z:p.z},amount=>progress?.(.91*amount),true)) return false
  const active=current
  if(active.key!==plan.key)return false
  // Make the ground and touching seams drawable before moving the player.
  prepareSurface?.(p)
  progress?.(1)
  return true
}
