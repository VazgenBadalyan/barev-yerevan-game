// Retain only the elevation window around Davtashen. The pilot mask protects
// the bridge and earlier streets. Taper outside the playable border to join
// the old backdrop, keeping both neighbouring page grids exactly in sync.
import {readGround} from './signed-pages.mjs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const west=-21*576, north=-6*576, east=-10*576, south=2*576
const step=12, pad=2
const width=(east-west)/step+2*pad+1, height=(south-north)/step+2*pad+1
const grid={x0:west-pad*step,z0:north-pad*step,width,height,step,pad,clip:true}
const file=new URL('./map-source/davtashen-ground.json',import.meta.url)
const hash=a=>createHash('sha256').update(a).digest('hex')
export function decodeWest(snapshot){
  const bytes=gunzipSync(Buffer.from(snapshot.gzip,'base64'))
  if (hash(bytes)!==snapshot.digest) throw Error('Damaged elevation window')
  if(bytes.length!==width*height*3) throw Error('Check the Davtashen survey dimensions')
  return {...grid,bytes}
}
function crop(full){
  const block=width*height
  const bytes=Buffer.alloc(block*3)
  for(let v=0;v<height;v++)for(let u=0;u<width;u++) {
    const x=grid.x0+step*u,z=grid.z0+step*v, k=v*width+u
    const i=(x-full.x0)/step,j=(z-full.z0)/step
    if (i<0||j<0||i>=full.width||j>=full.height) throw Error('Invalid elevation extent')
    const n=j*full.width+i
    const t=Math.min(1,Math.max(0,Math.min(x-west,east-x,z-north,south-z)/288))
    const weight=Math.round(full.bytes[2*full.width*full.height+n]*t*t*(3-2*t))
    bytes[2*block+k]=weight
    if(weight)bytes.writeInt16LE(full.bytes.readInt16LE(n*2),k*2)
  }
  return bytes
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const full=readGround(), bytes=crop(full)
  const snapshot={source:full.elevation,tile:full.tile,osm:full.osm,digest:hash(bytes),gzip:gzipSync(bytes,{level:9}).toString('base64')}
  decodeWest(snapshot)
  writeFileSync(file,JSON.stringify(snapshot)+'\n')
  console.log('Davtashen',hash(bytes),'from',full.elevation,full.tile)
}
