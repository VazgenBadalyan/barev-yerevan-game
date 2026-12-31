import { davtashenDeck } from './davtashenPlan.js'
import { onKievyan, belowDeck } from './kievyanPlan.js'
import { onVictory } from './gorgePlan.js'

// Size each index by the largest value it must hold. Junction lists need
// two entries per edge even when all vertex IDs still fit in 16 bits.
const indices = (length, maximum) =>
  maximum <= 0xffff ? new Uint16Array(length) : new Uint32Array(length)

// Keep the original decimetres. Only junctions moved during kerb
// alignment need a double. The marker is outside the projected city.
function coordinates(points, adjusted) {
  const marker = 0x40000000
  const grid = new Int32Array(points)
  const exact = new Float64Array(adjusted.length / 3 * 2)
  for (let i=0; i<points.length; i++) {
    if (grid[i] !== points[i] || grid[i] >= marker) throw Error('Invalid road coordinate')
  }
  for (let k=0, j=0; k<adjusted.length; k+=3) {
    const i = 2*adjusted[k]
    grid[i] = marker + j
    exact[j++] = adjusted[k+1]
    grid[i+1] = marker + j
    exact[j++] = adjusted[k+2]
  }
  function at(i) {
    const q = grid[i]
    return q >= marker ? exact[q-marker] : (i%2 ? 3000 : -6000) + q*.1
  }
  return { at, bytes:grid.byteLength+exact.byteLength }
}

// Widths and route costs repeat across many streets. Preserve their
// original precision and avoid retaining the imported way arrays.
function attribute(ways, column) {
  const index = new Map()
  for (const way of ways) if (!index.has(way[column])) index.set(way[column],index.size)
  const codes = index.size <= 256 ? new Uint8Array(ways.length) : indices(ways.length,index.size-1)
  for (let i=0; i<ways.length; i++) codes[i] = index.get(ways[i][column])
  const values = Float64Array.from(index.keys())
  return { at: i => values[codes[i]], bytes:values.byteLength+codes.byteLength }
}

// City-wide connectivity, including alleys and separate bridge levels. No
// meshes, building profiles, street markings or links into a resident square.
// Node numbers come from the original projection so route ties stay stable.
export function routeGraph({ names, points, ways, count, adjusted=[] }) {
  const nodes = points.length / 2
  const {at:xy,bytes:coordinateBytes} = coordinates(points, adjusted)
  // Adjacent edges share their middle point. Store a single run of
  // vertices per street, one more slot than the number of edges.
  const vertices = indices(count+ways.length,nodes-1), way = indices(count,ways.length-1)
  const vertex = k => vertices[(k>>1)+way[k>>1]+(k&1)]
  const start = indices(ways.length+1,count), titles = indices(ways.length,names.length-1)
  const flags = new Uint8Array(ways.length), weights = attribute(ways,3)
  const widths = attribute(ways,1), bounds = new Int16Array(ways.length*4)
  let edgeCount = 0
  for (let i=0;i<ways.length;++i) {
    const [name, , bits, , ids] = ways[i]
    start[i] = edgeCount
    vertices[edgeCount+i] = ids[0]
    titles[i] = name
    flags[i] = bits
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity
    for (let k=0;k<ids.length;k++) {
      const id = ids[k], x = xy(2*id), z = xy(2*id+1)
      left = Math.min(left,x)
      top = Math.min(top,z)
      right = Math.max(right,x)
      bottom = Math.max(bottom,z)
      if (k && id!==ids[k-1]) {
        vertices[edgeCount+i+1] = id
        way[edgeCount++] = i
      }
    }
    if (left < -32768 || top < -32768 || right > 32767 || bottom > 32767)
      throw Error('Road outside the city grid')
    bounds.set([Math.floor(left),Math.floor(top),Math.ceil(right),Math.ceil(bottom)],i*4)
  }
  start[ways.length] = edgeCount
  if (edgeCount!==count) throw Error('Incorrect road count')
  const point = id => ({id, x:xy(id*2), z:xy(id*2+1)})
  function road(i) {
    const [en,hy] = names[titles[i]]
    const pts = [point(vertices[start[i]+i])]
    for(let j=start[i];j<start[i+1];j++) pts.push(point(vertices[j+i+1]))
    return { type:'road', en, hy, pts, one:flags[i]&1, w:widths.at(i), cost:weights.at(i) }
  }
  function segment(n) {
    const a=point(vertex(2*n)), b=point(vertex(2*n+1))
    const dx=b.x-a.x, dz=b.z-a.z, length=Math.hypot(dx,dz)
    return { id:n, street:road(way[n]), a,b,dx,dz,length,nx:dx/length,nz:dz/length }
  }
  function* roads(left, top, right, bottom) {
    for (let i=0;i<titles.length;++i) {
      const j = 4*i
      if (bounds[j]>right || bounds[j+1]>bottom || bounds[j+2]<left || bounds[j+3]<top) continue
      yield road(i)
    }
  }
  function streetsByName(p) {
    const byName = new Map()
    for (let n=0;n<count;++n) {
      const id=vertex(2*n), dx=p.x-xy(2*id), dz=p.z-xy(2*id+1), d=dx*dx+dz*dz
      for (const title of names[titles[way[n]]]) {
        if (!title || byName.get(title)?.d<=d) continue
        byName.set(title,{n,d})
      }
    }
    const matches = new Map()
    for (const [name,{n}] of byName) {
      const a=point(vertex(2*n)), b=point(vertex(2*n+1))
      matches.set(name,{a, dx:b.x-a.x,dz:b.z-a.z,street:{en:names[titles[way[n]]][0]}})
    }
    return matches
  }
  function nearest(x,z,named=false,y) {
    const northern=Number.isFinite(y) && onKievyan(x,z,4)
    const deck=Number.isFinite(y) ? davtashenDeck(x,z,4) : undefined
    const crossing=deck!==undefined || northern || (Number.isFinite(y) && onVictory(x,z,4))
    const below=deck!==undefined ? y<deck-4 : northern ? belowDeck(y) : y < -3.55
    let best=Infinity, hit=-1, f, d, X, Z
    // Match the local road index's 64 m cell plus its 23 m snap margin.
    const cellX=Math.floor(x/64)*64, cellZ=Math.floor(z/64)*64
    function search(local) {
      for (let i=0;i<titles.length;++i) {
        const j=4*i, margin=local?87:best
        if (bounds[j]>x+margin || bounds[j+1]>z+margin || bounds[j+2]<x-margin || bounds[j+3]<z-margin) continue
        const penalty=(named&&!names[titles[i]][0]?48:0)+(crossing && below!==!!(flags[i]&2)?112:0)
        for (let n=start[i];n<start[i+1];++n) {
          const a=2*vertices[n+i], b=2*vertices[n+i+1]
          const x1=xy(a), z1=xy(a+1), x2=xy(b), z2=xy(b+1)
          if (local && (Math.max(x1,x2)<cellX-23 || Math.max(z1,z2)<cellZ-23 ||
              Math.min(x1,x2)>=cellX+87 || Math.min(z1,z2)>=cellZ+87)) continue
          const dx=x2-x1, dz=z2-z1, length=Math.hypot(dx,dz)
          const t=Math.min(1,Math.max(0,((x-x1)*(dx/length)+(z-z1)*(dz/length))/length))
          const u=x1+t*dx,v=z1+t*dz,gap=Math.hypot(x-u,z-v)
          if (gap+penalty>=best) continue
          hit=n
          best=gap+penalty
          X=u
          Z=v
          f=t
          d=gap
        }
      }
    }
    search(true)
    if (hit<0 || (!named && best>23)) search(false)
    if (hit<0) return
    const edge=segment(hit)
    return { x:X,z:Z,d,f,edge,yaw:Math.atan2(edge.dx,-edge.dz) }
  }
  function route(from,to,walking=false) {
    const a=nearest(from.x,from.z,false,from.y), b=nearest(to.x,to.z,false,to.y)
    if (!a || !b) return []
    const one = n => !walking && (flags[way[n]]&1)
    if (a.edge.id===b.edge.id && (!one(a.edge.id) || a.f<=b.f)) return [a,b]
    // Only pathfinding needs the junction lists. Let these go with the
    // search scratch space, including after a failed route. Keep the
    // original edge order so equal-cost paths use the same turns.
    const noLink = count*2
    const first = indices(nodes,noLink).fill(noLink), next = indices(noLink,noLink)
    for (let k=noLink-1;k>=0;--k) {
      const i = vertex(k)
      next[k] = first[i]
      first[i] = k
    }
    const cost = new Float64Array(nodes).fill(Infinity)
    const previous = (nodes<=0x8000 ? new Int16Array(nodes) : new Int32Array(nodes)).fill(-1)
    const heap=[]
    const gap=(n,p)=>Math.hypot(xy(2*n)-p.x,xy(2*n+1)-p.z)
    function visit(n,g,prev=-1) {
      if (g>=cost[n]) return
      cost[n]=g
      previous[n]=prev
      const q={n,g,f:g+gap(n,b)}
      let i=heap.length
      while(i>0 && heap[(i-1)>>1].f>q.f) {
        heap[i]=heap[(i-1)>>1]
        i=(i-1)>>1
      }
      heap[i]=q
    }
    if(!one(a.edge.id) || a.f<1e-6) visit(a.edge.a.id,gap(a.edge.a.id,a)*a.edge.street.cost)
    visit(a.edge.b.id,gap(a.edge.b.id,a)*a.edge.street.cost)
    let win=Infinity, last=-1
    while(heap.length) {
      const {n,f,g}=heap[0], q=heap.pop()
      if(heap.length) {
        let i=0
        while(2*i+1<heap.length) {
          let j=2*i+1
          if(j+1<heap.length && heap[j+1].f<heap[j].f) j++
          if(heap[j].f>=q.f) break
          heap[i]=heap[j]
          i=j
        }
        heap[i]=q
      }
      if(f>=win) break
      if(g>cost[n]) continue
      if(n===b.edge.a.id || (n===b.edge.b.id && (!one(b.edge.id) || b.f>1-1e-6))) {
        const end=g+gap(n,b)*b.edge.street.cost
        if(end<win) { last=n; win=end }
        continue
      }
      for(let k=first[n];k!==noLink;k=next[k]) {
        const e=k>>1
        if((k&1) && one(e)) continue
        const dest=vertex(k^1)
        const length=Math.hypot(xy(2*dest)-xy(2*n),xy(2*dest+1)-xy(2*n+1))
        visit(dest,g+length*weights.at(way[e]),n)
      }
    }
    if(last<0) return []
    const path=[b]
    // Keep the junction choice, not the adjacency buffers, for spoken turns.
    while (last >= 0) {
      const p = point(last), target = path.at(-1)
      p.degree = 0
      for (let k = first[last]; k !== noLink; k = next[k]) {
        ++p.degree
        if (target !== b && vertex(k ^ 1) === target.id && p.outgoing === undefined)
          p.outgoing = names[titles[way[k >> 1]]][0]
      }
      path.push(p)
      last = previous[last]
    }
    path.push(a)
    return path.reverse()
  }
  const bytes = coordinateBytes + widths.bytes + weights.bytes +
    [vertices,way,start,titles,flags,bounds].reduce((s,v)=>s+v.byteLength,0)
  return {nearest,route,roads,streetsByName,bytes,nodes,count}
}
