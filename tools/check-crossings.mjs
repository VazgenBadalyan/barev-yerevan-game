// Check the combined checkout against the independent paving checkout.
// node --conditions=regional tools/check-crossings.mjs /combined /paving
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
const page=name=>read(combined,'public/map/city/'+name+'.json')
const index=page('index'),common=page('shared'),centre=page('centre')
const {signPosts}=await load(combined,'cityCues')
const boards = Object.entries(index.squares)
  .flatMap(([id,square]) => square.local ? page(id).boards ?? [] : [])
  .sort((a,b) => a[0] - b[0]).map(row => row[2])
assert.deepEqual(boards,signPosts(original),'Sign positions differ from the full paving survey')
const routes=read(other,'src/busRoutes.json')
const key=({a,b,street})=>[a.x,a.z,b.x,b.z,street.w,street.one,street.en,street.marking]
const result={regions:0,roads:0,crossings:0,lanes:0,floors:0,walls:0,busSegments:0,borders:0}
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
    const find=n=>n.near(x+east,z+south).find(e=>matches(e.a,u,v)&&matches(e.b,x,z)||matches(e.a,x,z)&&matches(e.b,u,v))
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
console.log(JSON.stringify(result))
