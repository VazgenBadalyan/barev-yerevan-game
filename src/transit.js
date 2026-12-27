// Index both endpoints because either direction can be in the timetable.
// Do not keep a reference to any vertex of a temporary local graph.
export function transitNear({streets,edges}) {
  const index=new Map()
  const key=(x,z)=>Math.round(x*10)*1e6+Math.round(z*10)
  for(const [i,x,z,u,v] of edges) {
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz)
    const edge={street:streets[i],a:{x,z},b:{x:u,z:v},dx,dz,length,nx:dx/length,nz:dz/length}
    for(const id of [key(x,z),key(u,v)]) {
      if(!index.has(id))index.set(id,[])
      index.get(id).push(edge)
    }
  }
  return (x,z)=>index.get(key(x,z))??[]
}
