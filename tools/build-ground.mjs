// Same three channels as the far-ground shader. Only the low-resolution
// picture crosses the network. No street or parcel objects are needed.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { landMap } from '../src/openLandMap.js'
import { size } from '../src/streets.js'
import { plot } from './build-vistas.mjs'

export async function buildGround(dir, net) {
  writeFileSync(resolve(dir,'land.bin'),gzipSync(landMap(net.blocks)))
  const xy=(p, dx=0, dz=0) => (p.x+dx).toFixed(2)+' '+(p.z+dz).toFixed(2)
  const shape=(pts, dx, dz) => 'M'+pts.map(p=>xy(p,dx,dz)).join('L')+'Z'
  const waters = new Set()
  for(let i=Math.floor(plot.x/size);i*size<plot.x+plot.w;i++)
    for(let j=Math.floor(plot.z/size);j*size<plot.z+plot.d;j++)
      for(const f of net.features(i,j)) if(f.type==='park' && f.w===2) waters.add(f)
  const routes=new Map()
  for(const {a,b,street} of net.edges) {
    const w=Math.round(street.w)
    if(!routes.has(w)) routes.set(w,[])
    routes.get(w).push('M'+xy(a)+'L'+xy(b))
  }
  const roads=Array.from(routes,([w,paths])=>'<path fill="none" stroke="white" stroke-linecap="round" stroke-width="'+(w+1.5)+'" d="'+paths.join('')+'"/>').join('')
  const water=[...waters].map(f=>'<path d="'+shape(f.pts)+'"/>').join('')
  const houses=net.blocks.filter(b=>b.h>3).map(b=>shape(b.pts,b.h*.42,-b.h*.3))
  const shadows=[]
  for(let i=0;i<houses.length;i+=60) shadows.push('<path d="'+houses.slice(i,i+60).join('')+'"/>')
  for(const metres of [4.63,9.26]) {
    const width=Math.round(plot.w/metres),height=Math.round(plot.d/metres)
    const rgb=Buffer.alloc(width*height*3)
    for (const [channel,drawing] of [roads,water,shadows.join('')].entries()) {
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g transform="scale('+(1/metres)+') translate('+(-plot.x)+' '+(-plot.z)+')">'+drawing+'</g></svg>'
      const alpha=await sharp(Buffer.from(svg)).extractChannel(3).raw().toBuffer()
      for(let i=0;i<alpha.length;i++) rgb[3*i+channel]=alpha[i]
    }
    await sharp(rgb,{raw:{width,height,channels:3}}).webp({lossless:true,effort:5}).toFile(resolve(dir,metres>5?'ground-small.webp':'ground.webp'))
  }
}
