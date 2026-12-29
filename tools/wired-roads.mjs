// Street numbers change when the boundary expands. Bind the original
// trolleybus survey to the same directed road geometry at build time.
import pilot from './map-source/kentron.json' with {type:'json'}
import wired from './map-source/kentron-wires.json' with {type:'json'}

// A short road truncated by the old boundary may have only two
// vertices. Its cut end must sit on the *same directed segment* after
// extension. Coordinates are in decimetres, rounded and simplified.
function reaches(x,z,ax,az,bx,bz) {
  const dx=bx-ax, dz=bz-az
  const u=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)
  return u>0 && u<=1 && Math.hypot(x-ax-u*dx,z-az-u*dz)<=3
}
function continues(points,c) {
  if (points.length===4) {
    const [x,z,u,v]=points
    const end=c.length-2
    return (c[0]===x && c[1]===z && reaches(u,v,x,z,c[2],c[3])) ||
      (c[end]===u && c[end+1]===v && reaches(x,z,u,v,c[end-2],c[end-1]))
  }
  const offset=c.length-points.length
  return points.slice(0,-2).every((x,k)=>c[k]===x) ||
         points.slice(2).every((x,k)=>c[offset+2+k]===x)
}

export function wiredRoads(roads) {
  const byPath = new Map()
  roads.forEach((r,i)=>{
    const key = JSON.stringify(r)
    if (byPath.has(key)) byPath.set(key,null)
    else byPath.set(key,i)
  })
  const result = new Set()
  for(const row of wired) {
    const original = pilot.roads[row]
    let id = byPath.get(JSON.stringify(original))
    if (id===undefined) {
      // Clipping at the old border changes only the first or last point.
      // Require every other vertex, in order, and the same lane attributes.
      const [name,width,one,points] = original
      const candidates=[]
      roads.forEach(([n,w,d,c],i)=>{
        if (name!==n || w!==width || one!==d || c.length<points.length) return
        if (continues(points,c)) candidates.push(i)
      })
      if (candidates.length===1) id=candidates[0]
    }
    if (id==null || result.has(id)) throw Error('Review trolleybus survey at original road '+row)
    result.add(id)
  }
  return [...result].sort((a,b)=>a-b)
}
