import { landRows } from './landRows.mjs'
// Draw the three channels of the far-ground shader together. Export a small
// overview and lossless pieces. No street or parcel objects cross with them.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { landMap, landFrame, reduction, landSections, overviewWidth, overviewHeight, sheetWidth, sheetHeight, halo } from '../src/openLandMap.js'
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

// The full land raster exists only while building the map. Bake each
// overlapping patch from that same grid, including at the district limits.
export function landPages({index,files},pixels) {
  const {x,z,width,height,spacing}=landFrame
  const n=index.side/spacing+2*halo
  for(const [key,entry] of Object.entries(index.squares)) {
    const [i,j]=key.split('_').map(Number)
    const left=Math.floor((i*index.side-x)/spacing)-halo
    const top=Math.floor((j*index.side-z)/spacing)-halo
    const patch=new Uint8Array(n*n*3)
    for(let v=Math.max(0,-top);v<Math.min(n,height-top);v++){
      const lo=Math.max(0,-left), hi=Math.min(n,width-left)
      if (hi<=lo) break
      const row=((v+top)*width+left)*3
      patch.set(pixels.subarray(row+lo*3,row+hi*3),(v*n+lo)*3)
    }
    if(!patch.some(Boolean))continue
    if(!files.has(key)) files.set(key,{})
    files.get(key).land=Buffer.from(packLand(patch)).toString('base64')
    entry.local=true
  }
  const coarse=new Uint8Array(overviewWidth*overviewHeight*3)
  for(let j=0;j<overviewHeight;j++)for(let i=0;i<overviewWidth;i++)for(let k=0;k<3;k++){
    let sum=0
    for(let v=0;v<reduction;v++)for(let u=0;u<reduction;u++)
      sum+=pixels[((j*reduction+v)*width+i*reduction+u)*3+k]
    coarse[(j*overviewWidth+i)*3+k]=Math.round(sum/(reduction*reduction))
  }
  return coarse
}

export function writeLandSections(dir, overview) {
  for (const {name,u,v,width,height} of landSections()) {
    const pixels = new Uint8Array(width*height*3)
    for (let y=0; y<height; y++) {
      const at = 3*((y+v)*overviewWidth+u)
      pixels.set(overview.subarray(at,at+width*3),y*width*3)
    }
    writeFileSync(resolve(dir,name+'.bin'),gzipSync(packLand(pixels),{level:9}))
  }
}

export async function buildGround(dir, net, city) {
  const overview=landPages(city,landMap(net.blocks))
  writeLandSections(dir,overview)
  const rows=landRows(overview,overviewWidth,overviewHeight)
  const bytes=rows.length+sheetWidth*sheetHeight*3
  if (bytes>=1024*1024) throw Error('Land survey exceeds 1 MiB with the moving texture')
  console.log('Land survey and texture',bytes,'bytes')
  writeFileSync(resolve(dir,'land.bin'),gzipSync(rows,{level:9}))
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
