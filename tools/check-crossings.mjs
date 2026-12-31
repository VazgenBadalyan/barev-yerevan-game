import { readCity } from './read-city.mjs'
// Check the combined checkout against a clean checkout of the detailed city.
// node --conditions=regional tools/check-crossings.mjs /combined /main
import { strict as assert } from 'node:assert'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { districtCourse } from './district-route.mjs'
const [combined,other]=process.argv.slice(2).map(q=>resolve(q))
const read=(root,path)=>JSON.parse(readFileSync(resolve(root,path)))
const load=(root,name)=>import(resolve(root,'src',name+'.js'))
const { makeNetwork,east,south,size }=await load(other,'streets')
const original=makeNetwork(read(other,'public/map/kentron.json'))
const {carWall}=await load(other,'carWalls')
const {streetFloor:floor}=await load(other,'elevation')
const {streetFloor}=await load(combined,'elevation')
const {prepareRegion}=await load(combined,'cityStream')
const {nextRegion}=await load(combined,'nextRegion')
const {squareAt}=await load(combined,'citySquares')
const {routeGraph}=await load(combined,'routeGraph')
const graph=routeGraph(read(combined,'public/map/routes.json'))
const page=name=>readCity(resolve(combined,'public/map/city'),name)
const index=page('index'),common=page('shared'),centre=page('centre')
const {planStreetNames}=await load(other,'streetNames')
const {squareFiles,joinSquares}=await load(combined,'citySquares')
const squares=Object.keys(index.squares)
// A few checked or estimated building heights differ from upstream. Use
// all the local survey pages as the reference for camera occlusion, and
// separately count any resulting change to a ray against upstream.
const {stageTerrain}=await load(combined,'expandedTerrain')
const restore=stageTerrain(squares.map(id=>page(id).ground))()
const {makeNetwork:fullNetwork}=await load(combined,'streets')
const unstreamed=fullNetwork(read(combined,'public/map/kentron.json'))
restore()
const signs=()=>{
  const files=new Map(squareFiles(index,squares).map(f=>[f,page(f)]))
  return joinSquares(index,files,squares).streetDetail.plates
}
const localNames=signs()
// Living stretches add their own solid boxes before the plates are placed.
// Check both complete surveys with the same ordering, including those boxes.
const {survey,wanted}=await load(other,'living/plan')
const {frame}=await load(other,'sites')
const {readdirSync}=await import('node:fs')
const stretches = new Map(), lots = new Map()
const copy=makeNetwork(read(other,'public/map/kentron.json'))
for(const name of wanted(readdirSync(resolve(other,'src/living/streets')).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)).sort(),'')) {
  const s=survey(name,await load(other,'living/streets/'+name),copy)
  copy.registerSite(frame(0,0,0),s.solids)
  stretches.set(name, s)
  for (const [i, piece] of s.pieces.entries()) {
    if (!lots.has(piece.key)) lots.set(piece.key, [])
    lots.get(piece.key).push([name,i])
  }
}
const baseline = planStreetNames(copy)
if (process.argv.includes('--extension')) {
  // New intersections add signs. Check every tile against an independent
  // full build, then compare each existing sign with the two-district city.
  const activate = stageTerrain(squares.map(id=>page(id).ground))()
  const expanded = fullNetwork(read(combined,'public/map/kentron.json'))
  for (const s of stretches.values()) expanded.registerSite(frame(0,0,0),s.solids)
  const expected=planStreetNames(expanded)
  activate()
  assert.deepEqual(localNames,expected,'A street sign was lost while splitting the new map')
  const unique=new Set(localNames.map(s=>JSON.stringify(s)))
  const changed=baseline.filter(s=>!unique.has(JSON.stringify(s)))
  assert.deepEqual(changed,[],'An original street sign moved or disappeared')
} else assert.deepEqual(localNames,baseline,'Bilingual street plates differ from the full survey')
const routes=read(other,'src/busRoutes.json')
const key=({a,b,street})=>[a.x,a.z,b.x,b.z,street.w,street.one,street.en,street.marking]
const result={regions:0,roads:0,crossings:0,lanes:0,floors:0,walls:0,rays:0,changedSightlines:0,busSegments:0,borders:0}
const {lanes}=await load(other,'junctions')
const fresh=(x,z)=>{
  result.regions++
  const plan=nextRegion(index,{x,z},{x:0,z:0})
  const pages=new Map(plan.files.map(f=>[f,page(f)]))
  return prepareRegion(index,pages,plan.active,graph,plan.centre?{...common,...centre}:common,{x,z})
}
function checkBuses(net) {
  for (const {number,path} of routes)for(let i=1;i<path.length;i++) {
    const [u,v]=path[i-1],[x,z]=path[i]
    const matches=(a,x,z)=>Math.abs(a.x-east-x)<.06&&Math.abs(a.z-south-z)<.06
    const find=n=>(n.busNear??n.near)(x+east,z+south).find(e=>matches(e.a,u,v)&&matches(e.b,x,z)||matches(e.a,x,z)&&matches(e.b,u,v))
    const full=find(original),local=find(net)
    assert.ok(local && full,number+' at '+[x,z])
    assert.deepEqual(key(local),key(full))
    assert.deepEqual(lanes(local.street,1),lanes(full.street,1))
    result.busSegments++
  }
}
const near=(p,q,d)=>Math.hypot(p.x-q.x,p.z-q.z)<d
function check(x,z) {
  const {net,walls}=fresh(x,z)
  for(let i=Math.floor((x-170)/size);i<=Math.floor((x+170)/size);i++)
    for(let j=Math.floor((z-170)/size);j<=Math.floor((z+170)/size);j++){
      const crossings=n=>n.fixtures(i,j).filter(f=>f.kind==='crossing')
      assert.deepEqual(crossings(net),crossings(original))
      result.crossings+=crossings(net).length
    }
  for(let i=-128;i<=128;i+=64) for(let j=-128;j<=128;j+=64) {
    const road=n=>n.near(x+i,z+j)
    assert.deepEqual(road(net).map(key),road(original).map(key))
    result.roads+=road(net).length
    for(const edge of road(net)) {
      if(!near(edge.a,{x,z},188))continue
      for(const way of [-1,1]) {
        const exits=e=>(way===1?e.a:e.b).links.map(q=>[q.sign,...key(q.edge)])
        const full=road(original).find(e=>e.a.x===edge.a.x&&e.a.z===edge.a.z&&e.b.x===edge.b.x&&e.b.z===edge.b.z)
        assert.deepEqual(exits(edge),exits(full))
        result.lanes++
      }
    }
  }
  for(let i=-65;i<65;i+=2.5) for(let j=-65;j<65;j+=2.5) {
    const a=x+i,b=z+j,y=floor(a,b)
    assert.equal(streetFloor(a,b),y)
    result.floors++
    // Include camera occlusion, even at a position where a car and a
    // pedestrian both have clearance. Test both sides of an oblique ray.
    const eye = {x:a, y:y + 1.7, z:b}
    for (const sign of [-1, 1]) {
      const direction = {x:sign * .6, y:.12, z:sign * .8}
      const hit=net.rayDistance(eye,direction,12)
      assert.equal(hit,unstreamed.rayDistance(eye,direction,12))
      if(hit!==original.rayDistance(eye,direction,12))result.changedSightlines++
      result.rays++
    }
    for(const r of [.35,.93]) {
      assert.deepEqual(net.contact(a,b,r,y),original.contact(a,b,r,y))
      result.walls++
    }
    assert.deepEqual(walls(a,b,.93,y),carWall(a,b,.93,y))
    result.walls++
  }
  if(result.regions<4 || result.regions%5===0)checkBuses(net)
}
check(-5293,-20)
check(-6154,3770)
for(const {points} of districtCourse()){
  let prior
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],steps=Math.ceil(Math.hypot(u-x,v-z)/7)
    for(let k=0;k<=steps;k++){
      const a=x+(u-x)*k/steps,b=z+(v-z)*k/steps,id=squareAt(a,b,index.side)
      if(prior && id!==prior.id){
        check(prior.a,prior.b)
        check(a,b)
        result.borders++
      }
      prior={id,a,b}
    }
  }
}
// The same photograph-based street must be drawable with just the pages
// requested from that street. Check its wall keys and actually run the
// builder. A full-map survey would hide a missing neighbouring wall.
const {run,newKit}=await load(combined,'living/plan')
const {Pen}=await load(combined,'living/pen')
const modules = new Map()
for (const name of stretches.keys()) modules.set(name,await load(combined,'living/streets/'+name))
let pieces=0
const visits=result.regions
for (const [key, expected] of lots) {
  const i=Math.round(key/2000), j=key-2000*i
  const {net}=fresh((i+.5)*size,(j+.5)*size)
  const names=net.detail.living.flatMap(row=>row.pieces.flatMap(([k],index)=>k===key?[[row.name,index]]:[]))
  assert.deepEqual(names,expected,'Changed street detail on tile '+key)
  for (const [name,k] of expected) {
    const row=net.detail.living.find(q=>q.name===name), ref=stretches.get(name)
    const module=modules.get(name)
    assert.deepEqual(row.walls.map(([id])=>id),[...ref.walls.keys()])
    assert.deepEqual(row.pieces[k][1],ref.pieces[k].walls)
    run(module,module.places[k],newKit(net,new Pen(true)))
    pieces++
  }
  net.forget()
}
result.regions=visits
Object.assign(result,{plates:localNames.length,stretches:stretches.size,tiles:lots.size,pieces})
console.log(JSON.stringify(result))
