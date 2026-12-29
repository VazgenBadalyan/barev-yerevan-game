// Street numbers change when the boundary expands. Bind the original
// trolleybus survey to the same directed road geometry at build time.
import pilot from './map-source/kentron.json' with {type:'json'}
import wired from './map-source/kentron-wires.json' with {type:'json'}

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
        if (name!==n || w!==width || one!==d || c.length<points.length || points.length<6) return
        const offset = c.length-points.length
        if (points.slice(0,-2).every((x,k)=>c[k]===x) ||
            points.slice(2).every((x,k)=>c[offset+2+k]===x)) candidates.push(i)
      })
      if (candidates.length===1) id=candidates[0]
    }
    if (id==null || result.has(id)) throw Error('Review trolleybus survey at original road '+row)
    result.add(id)
  }
  return [...result].sort((a,b)=>a-b)
}
