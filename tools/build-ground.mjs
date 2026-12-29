// Draw the three channels of the far-ground shader together. Export a small
// overview and lossless pieces. No street or parcel objects cross with them.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { landMap } from '../src/openLandMap.js'
import { size } from '../src/streets.js'
import { groundColumns, groundRows, groundLayout, groundFrame as plot } from '../src/groundPages.js'

export function packLand(pixels) {
  const n = pixels.length / 3, raw = new Uint8Array(n * 3)
  for (let i = 0; i < n; i++) {
    raw[i] = pixels[3*i]
    raw[n+i] = pixels[3*i+1]
    raw[2*n+i] = pixels[3*i+2]
  }
  return raw
}

export async function groundPages(dir, rgb, layout) {
  const { width, height, name, overviewWidth, overviewHeight, patch } = layout
  const image = () => sharp(rgb, { raw: { width, height, channels: 3 } })
  const write = (im, file) => im.webp({ lossless: true, effort: 5 }).toFile(resolve(dir, file+'.webp'))
  await write(image().resize(overviewWidth, overviewHeight, {fit:'fill', kernel:'cubic'}), name)
  for (let id = 0; id < groundColumns * groundRows; id++) {
    const page = patch(id)
    await write(image().extract(page.crop), page.name)
  }
}

export async function buildGround(dir, net) {
  writeFileSync(resolve(dir,'land.bin'),gzipSync(packLand(landMap(net.blocks)),{level:9}))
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
  for(const layout of [groundLayout(false), groundLayout(true)]) {
    const { width, height, metres } = layout
    const rgb=Buffer.alloc(width*height*3)
    for (const [channel,drawing] of [roads,water,shadows.join('')].entries()) {
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g transform="scale('+(1/metres)+') translate('+(-plot.x)+' '+(-plot.z)+')">'+drawing+'</g></svg>'
      const alpha=await sharp(Buffer.from(svg)).extractChannel(3).raw().toBuffer()
      for(let i=0;i<alpha.length;i++) rgb[3*i+channel]=alpha[i]
    }
    await groundPages(dir,rgb,layout)
  }
}
