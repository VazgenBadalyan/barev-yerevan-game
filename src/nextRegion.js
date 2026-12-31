import { areaAt, nearCentre } from './region.js'
import { squareAt, squareFiles, nearBounds } from './citySquares.js'

// One complete 144 m tile diagonal beyond the 484 m draw distance,
// rounded up with a little room for coordinates on a seam.
export const parcelRadius=695

// The camera can look behind the car. Keep the rendering ring even when
// following a route and only extend it in the direction of travel.
export function nextRegion(index,p,motion,route,latency=900,phone=false) {
  const {x,z}=p
  const speed=Math.hypot(motion.x,motion.z)
  const lead=speed<1 ? 0 : Math.min(205,speed*(1.4+Math.min(4,latency/1000)))
  const points=[{x,z}]
  if(lead) {
    const dx=motion.x/speed,dz=motion.z/speed
    points.push({x:x+dx*lead,z:z+dz*lead})
    if(route?.length>1) {
      let pos=p,left=lead
      for(const q of route) {
        const d=Math.hypot(q.x-pos.x,q.z-pos.z)
        if(d<1)continue
        if(pos===p && ((q.x-x)*dx+(q.z-z)*dz)<-5) break
        const f=Math.min(1,left/d)
        pos={x:pos.x+(q.x-pos.x)*f,z:pos.z+(q.z-pos.z)*f}
        left-=d
        if (left<=0) break
      }
      points.push(pos)
    }
  }
  const active=new Set()
  // A round buffer covers side roads at a turn. The existing ring behind
  // the player plus the file cache covers an immediate U-turn.
  // Touch builds the same 144 m squares out to 330 m and can keep them
  // for another 74 m. A full square reaches less than 102 m from its
  // centre. Leave room beyond that for the next 18 m movement check.
  const here = phone ? 528 : 610, ahead = phone ? 496 : 575
  for(const q of points) for(const id of areaAt(index,q.x,q.z,q===points[0]?here:ahead))active.add(id)
  const priority=new Map()
  for(const id of active) {
    const [a,b]=id.split('_').map(n=>(Number(n)+.5)*index.side)
    priority.set(id,Math.min(...points.map(({x,z})=>Math.hypot(a-x,b-z))))
  }
  const ordered=[...active].sort((a,b)=>priority.get(a)-priority.get(b))
  const centre=points.some(q=>nearCentre(q.x,q.z))
  // Include an extra tile diagonal beyond the 484 m draw distance so
  // turns and full tile construction cannot expose a clipped building.
  const files=[], omitted=[]
  for(const name of squareFiles(index,ordered)) {
    const box=index.parcels?.[name]
    if (!box || points.some(q=>nearBounds(box,q.x,q.z,parcelRadius))) files.push(name)
    else omitted.push(name)
  }
  const scope=[...active].sort().join('/')+(centre?'/centre':'')+'|'
  return {active:ordered, files, centre, points, scope, here, phone, key:scope+omitted.sort().join('/')}
}

// A distant building leaving the prefetch band need not rebuild every road.
// Keep the current window until a square changes or a previously skipped
// page approaches a predicted view. Desktop retains the original 620 m.
// On touch, allow 404 m of standing tiles plus a 102 m half diagonal
// and 44 m of travel before requiring another page.
export function canReuse(key,covered,plan,active,index) {
  if(key===plan.key) return true
  if(!key?.startsWith(plan.scope)) {
    // A turn can leave two rear squares behind at once. Let the next
    // addition retire them together, at most one 144 m tile beyond the
    // active ring. Stop, change centre or approach a new square and rebuild.
    const extra = active?.length - plan.active.length
    if (!key || plan.points.length < 2 || !(extra === 1 || extra === 2) ||
        key.includes('/centre|') !== plan.centre || !plan.active.every(id => active.includes(id))) return false
    const { x, z } = plan.points[0]
    const local = areaAt(index, x, z, plan.here + 144)
    if(!active.every(id=>local.includes(id)))return false
  }
  return plan.points.every(q=>covered(q.x,q.z,plan.phone ? 550 : 620))
}

export function hasRoad(index,squares,p,pad=30) {
  const {x,z}=p
  const here=squareAt(x,z,index.side)
  if (!index.squares[here]) return false
  return squares.includes(here) && areaAt(index,x,z,pad).every(id=>squares.includes(id))
}

// Retain compressed files only. Roofs, edges and parcels share the
// street budget. Distant views and ground cannot displace an active road.
export const streetCacheBytes = phone => (phone ? 1 : 1.5) * 1048576
export const placementCacheBytes = 1048576
export const skylineCacheBytes = 1.5 * 1048576

export function byteCache(limit) {
  let size=0,hits=0
  const values=new Map()
  function take(id) {
    const bytes=values.get(id)
    if(bytes) {
      values.delete(id)
      values.set(id,bytes)
      hits++
    }
    return bytes
  }
  // A batch may exceed the cache, especially when roofs follow roads on
  // phones. Evict old pages first. If every remaining page will be used in
  // this batch, decode a miss directly without displacing another hit.
  function put(id,bytes,wanted) {
    if(bytes.byteLength>limit) return
    size-=values.get(id)?.byteLength??0
    values.delete(id)
    if(size+bytes.byteLength>limit) {
      for(const [key,page] of values) {
        if(wanted?.has(key))continue
        size-=page.byteLength
        values.delete(key)
        if(size+bytes.byteLength<=limit)break
      }
      if(size+bytes.byteLength>limit)return
    }
    values.set(id,bytes)
    size+=bytes.byteLength
  }
  return {take,put,clear(){values.clear();size=0},stats:()=>({hits,size,files:values.size,limit})}
}

// Imports cannot be cancelled. Stop waiting on a superseded request and
// leave any late module in the browser cache without activating it.
export function duringLoad(signal, work) {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason)
    signal.addEventListener('abort', abort, {once:true})
    Promise.resolve(work).then(resolve, reject).finally(() => signal.removeEventListener('abort', abort))
  })
}

// Include late roofs without changing download order or retaining decoded
// pages in the cache. This set belongs to one replacement transaction.
export function batchFiles(files) {
  const keep=new Set(files)
  for(const name of files)keep.add(name+'-roofs')
  return keep
}

export const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
export async function buildInFrames(iterator,signal,progress=()=>{},ms=3) {
  for(;;) {
    signal.throwIfAborted()
    const until=performance.now()+ms
    do {
      const result=iterator.next()
      if (result.done) return result.value
    } while(performance.now()<until)
    progress()
    await nextFrame()
  }
}
