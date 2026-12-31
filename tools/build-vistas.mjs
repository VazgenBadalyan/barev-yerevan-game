// Produce the same distance-weighted meshes as the renderer, one sector
// per file. Never fetch a district's navigation data just to see its roofs.
import { gzipSync } from 'node:zlib'
import first from './map-source/first-stones.json' with { type: 'json' }
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { city } from '../src/houseFacts/node.mjs'
import { vistaBounds } from '../src/vistaRange.js'
import { groundFrame as plot } from '../src/groundPages.js'
import { sight } from '../src/sightIds.js'
import { east, south, size } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { vegetation, treeHeight } from '../src/vegetation.js'
import { assign, streetRows } from '../src/treePlan.js'
import { inReach } from '../src/hrazdanReach.js'
import { insidePolygon } from '../src/streets.js'
import { farther, openTrees } from '../src/openLandTrees.js'
import { Faces, farHouse, weight } from '../src/farShapes.js'

// The trees of a tile stand where the detailed ones will stand. The few rules
// for single courts and gardens are left out, nobody sees them from here.
const random = (n) => {
  const x = Math.sin(n * 217.17 + 4.35) * 43321.79
  return x - Math.floor(x)
}
function plant(streets, i, j) {
  const items = streets.features(i, j),
    found = []
  const parks = items.filter((f) => f.type === 'park')
  const put = (x, z, h, source) => {
    if (Math.floor(x / size) !== i || Math.floor(z / size) !== j) return
    h = treeHeight(vegetation(x - east, z - south), h, source, random(x * 0.541 + z * 0.827))
    if (h < 3.4 || streets.solid(x, z) || inReach(x, z, 0.8)) return
    found.push([x, z, h, 1])
  }
  for (const f of parks) if (f.w === 1) for (let k = 0; k < f.pts.length; k += 5) put(f.pts[k].x, f.pts[k].z, 8 + random(f.pts[k].x) * 7, 'park')
  for (const [x, z, h] of streetRows(streets, i, j, items)) put(x, z, h, 'row')
  for (let n = 0; n < 108; n++) {
    const hash = i * 7421 + j * 953 + n,
      x = (i + random(hash)) * size,
      z = (j + random(hash + 0.1)) * size
    const here = parks.filter((f) => insidePolygon(f.pts, x, z)),
      y = elevation(x, z)
    if (here.some((f) => f.w === 2) || (!here.length && n > 47 && !(y < -1.8 && y > -29))) continue
    if (streets.near(x, z).some((e) => {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w * 0.5 + 3.2
    })) continue
    put(x, z, (y < -1.8 ? 7.3 : 4.5) + random(hash + 0.17) * 9.5, here.length ? 'park' : 'infill')
  }
  for (const t of farther(openTrees(streets, i, j, items))) if (!found.some(([x, z]) => Math.abs(x - t[0]) < 3 && Math.abs(z - t[1]) < 3)) found.push(t)
  return assign(found, streets, items)
}

const block = 4, span = size * block
export async function buildVistas(dir) {
  const { streets, character, typeOf, quarryOf, deal } = await city()
  // Nobody's house changes its colour because more districts came.
  let id = 0
  deal(new Map(first.ids.map((step, k) => [id += step, Number(first.stones[k])])))
  const sectors = new Map()
  const get = (i,j) => {
    const key = i+'_'+j
    if (!sectors.has(key)) sectors.set(key, { i, j, blocks:[] })
    return sectors.get(key)
  }
  for (const b of streets.blocks) {
    if (b.curb || b.h < 2.4) continue
    get(Math.floor(b.pts[0].x/span),Math.floor(b.pts[0].z/span)).blocks.push(b)
  }
  for (let i=Math.floor(plot.x/span); i*span<plot.x+plot.w; i++)
    for (let j=Math.floor(plot.z/span); j*span<plot.z+plot.d; j++) get(i,j)
  const index=[]
  let bytes=0
  for (const [key, {i,j,blocks}] of sectors) {
    const x=(i+.5)*span, z=(j+.5)*span, base=Math.round(elevation(x,z))
    const out = new Faces(x,base,z,Math.max(16,blocks.length*40))
    const steps=[]
    for (const [b,w] of blocks.map(b=>[b,weight(b)]).sort((a,b)=>b[1]-a[1])) {
      if (w < 1500 && !steps.length) steps.push(out.indices)
      if (w < 380 && steps.length < 2) steps.push(out.indices)
      const special=b.custom || sight(b), style=character(b)
      farHouse(out,b,style,special?null:typeOf(b,style),special)
    }
    while (steps.length<3) steps.push(out.indices)
    const trees=[]
    for(let u=i*block;u<(i+1)*block;u++)
      for(let v=j*block;v<(j+1)*block;v++) trees.push(...plant(streets,u,v))
    if(!out.count && !trees.length) continue
    for(let k=trees.length-1;k>0;k--) {
      const r=Math.floor(random(k+i)*(k+1))
      ;[trees[k],trees[r]]=[trees[r],trees[k]]
    }
    const forest = new Int16Array(trees.length*7)
    for(const [k,[a,b,h,kind,angle=0,blue=0]] of trees.entries())
      forest.set([Math.round((a-x)*100),Math.round((b-z)*100),Math.round(h*100),kind,Math.round(angle*1000),blue,Math.round((elevation(a,b)-base-.04)*100)],k*7)
    const {position,normal,color,wall,index:indices}=out.arrays()
    // Neighbouring triangles repeat the same short steps. Store those
    // differences at the width WebGL uses, including the largest sectors.
    const deltas = out.count < 65536 ? new Uint16Array(indices.length) : new Uint32Array(indices.length)
    for (let k=0; k<indices.length; k++) deltas[k]=indices[k]-(k ? indices[k-1] : 0)
    const header=new Int32Array([2,base,out.count,trees.length,...steps])
    const raw=Buffer.concat([header,position,normal,color,wall,deltas,forest].map(v=>Buffer.from(v.buffer)))
    const packed=gzipSync(raw,{level:7})
    writeFileSync(resolve(dir,'view'+key+'.bin'),packed)
    bytes+=packed.length
    index.push([i,j,...vistaBounds(x,base,z,position,forest)])
  }
  console.log('Prepared',index.length,'views of the far city,',Math.round(bytes/1024),'KiB')
  return { views: index, quarryOf }
}
