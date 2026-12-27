import { signedPages } from './signed-pages.mjs'
import { writeFileSync } from 'node:fs'
import { terrain, gorgeSample } from '../src/surveyedTerrain.js'

// The backdrop uses a sparse grid. Local squares include every original
// height, plus enough neighbours for interpolation, normals and tyre probes.
export function terrainPages({index,files},save,write=true,grid) {
  if (grid) signedPages({index,files},grid)
  const overview={}
  save('river',terrain.grade)
  for (const [name,source] of Object.entries(terrain)) {
    const {rows,...info}=source
    const {cell}=info
    const x0=(info.x0 ?? info.x)-6000, z0=(info.z0 ?? info.z)+3000
    const height=rows.length,width=source.width ?? rows[0].length
    const at=name==='grade' ? gorgeSample : (j,i)=>rows[j][i]
    const step=Math.max(1,Math.round(72/cell))
    const rough=Array.from({length:Math.ceil((height-1)/step)+1},(_,j)=>
      Array.from({length:Math.ceil((width-1)/step)+1},(_,i)=>
        at(Math.min(height-1,j*step),Math.min(width-1,i*step))))
    overview[name]={...info,height,width,step,rough}
    const {side}=index
    for(const [key,entry] of Object.entries(index.squares)) {
      if (grid && files.get(key)?.ground?.signed?.[3]) continue
      const [x,z]=key.split('_').map(Number).map(v=>v*side)
      // The base grid extends by clamping its outermost row or column.
      const clip=(v,n)=>name==='base'?Math.max(0,Math.min(n-1,v)):v
      const span=(a,origin,n)=>[
        Math.max(0,clip(Math.floor((a-origin)/cell),n)-2),
        Math.min(n,clip(Math.ceil((a+side-origin)/cell),n)+3)]
      const [i,end]=span(x,x0,width), [j,stop]=span(z,z0,height)
      if (i>=end || j>=stop) continue
      const slices=[]
      for(let k=j;k<stop;k++) {
        if (name!=='grade') slices.push(rows[k].slice(i,end))
        else {
          const offset=rows[k][0]
          const a=Math.max(i,offset), b=Math.min(end,offset+rows[k].length-1)
          slices.push(b<=a?[]:[a,...rows[k].slice(a-offset+1,b-offset+1)])
        }
      }
      entry.local=true
      if (!files.has(key)) files.set(key,{})
      const page=files.get(key)
      ;(page.ground ??= {})[name]=[i,j,slices]
    }
  }
  const file='src/terrainOverview.json'
  if (write) writeFileSync(file,JSON.stringify(overview)+'\n')
}
