import { existsSync, readFileSync } from 'node:fs'
import { east,south } from '../src/streets.js'

// Scheduled buses (present in the paving branch) construct a continuous loop
// on first sight. Keep only the surveyed segments that the timetable uses.
export function transitSegments(net,path='src/busRoutes.json') {
  if(!existsSync(path))return
  const routes=JSON.parse(readFileSync(path))
  // The chase needs exactly the same street markings as the buses. Share
  // their segments, adding only the missing stretches of the truck route.
  if (path === 'src/busRoutes.json') {
    const tow = JSON.parse(readFileSync(new URL('../src/towRoute.json', import.meta.url)))
    routes.push({ number: 'tow truck', path: tow.path })
  }
  const streets=[],ids=new Map(),edges=[],seen=new Set()
  for(const {number,path} of routes)for(let i=1;i<path.length;i++) {
    const [x,z]=path[i],[x0,z0]=path[i-1]
    const match=(p,u,v)=>Math.abs(p.x-(east+u))<.06 && Math.abs(p.z-(south+v))<.06
    const edge=net.near(east+x,south+z).find(({a,b,street})=>
      match(a,x0,z0)&&match(b,x,z) || !street.one&&match(b,x0,z0)&&match(a,x,z))
    if(!edge)throw Error('Missing segment on bus '+number+' at '+[x,z])
    if(seen.has(edge))continue
    seen.add(edge)
    const {street,a,b}=edge
    const {en,hy,pts,w,one,marking}=street
    if(!ids.has(street))ids.set(street,streets.push({en,hy,w,one,marking,pts:pts.map(({x,z})=>({x,z}))})-1)
    edges.push([ids.get(street),a.x,a.z,b.x,b.z])
  }
  return {streets,edges}
}
