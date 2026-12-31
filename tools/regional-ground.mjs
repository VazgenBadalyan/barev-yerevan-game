// Retain only survey areas outside the original playable streets. Protect
// the bridge and earlier streets with the pilot mask. Taper outside the playable border to join
// the old backdrop, keeping both neighbouring page grids exactly in sync.
import {storyClearance} from '../src/sites.js'
import {readGround,trimSurvey} from './signed-pages.mjs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const nubarashen=process.argv.includes('--nubarashen')
const shengavit=nubarashen||process.argv.includes('--shengavit')
const erebuni=shengavit||process.argv.includes('--erebuni')
const malatia=erebuni||process.argv.includes('--malatia')
const ajapnyak=malatia||process.argv.includes('--ajapnyak')
const avan=ajapnyak||process.argv.includes('--avan')
const areas=[
  ...(nubarashen ? [[-14,13,6,30]] : []), // Nubarashen
  ...(shengavit ? [[-25,7,-7,26]] : []), // Shengavit
  ...(erebuni ? [[-13,6,8,23]] : []), // Erebuni
  ...(malatia ? [[-35,1,-13,15]] : []), // Malatia-Sebastia and Zvartnots
  ...(ajapnyak ? [[-30,-6,-13,6]] : []), // Ajapnyak
  [-21,-6,-10,2], // Davtashen
  [-10,2,-3,10],  // Nork-Marash
  [-8,avan?-6:-1,4,11], // Nor Nork and Avan
].map(row=>row.map(q=>q*576))
const west=Math.min(...areas.map(a=>a[0])), north=Math.min(...areas.map(a=>a[1]))
const east=Math.max(...areas.map(a=>a[2])), south=Math.max(...areas.map(a=>a[3]))
const step=12, pad=2
const width=(east-west)/step+2*pad+1, height=(south-north)/step+2*pad+1
const grid={x0:west-pad*step,z0:north-pad*step,width,height,step,pad,clip:true}
const file=new URL('../work/kentron/expansion/regional-ground.json',import.meta.url)
const hash=a=>createHash('sha256').update(a).digest('hex')
export function decodeGroundWindow(snapshot){
  const bytes=gunzipSync(Buffer.from(snapshot.gzip,'base64'))
  if (hash(bytes)!==snapshot.digest) throw Error('Damaged elevation window')
  // The map compiler also opens the saved survey in a separate process.
  // Old snapshots predate the western extension and used the original grid.
  const dims=snapshot.grid??grid
  if(![dims.width,dims.height,dims.x0,dims.z0].every(Number.isSafeInteger)||
     dims.width<=0||dims.height<=0||dims.step!==step||dims.pad!==pad||
     dims.clip!==true||bytes.length!==dims.width*dims.height*3) throw Error('Check the regional survey dimensions')
  return {...dims,bytes}
}
function crop(full){
  const block=width*height
  const bytes=Buffer.alloc(block*3)
  for(let v=0;v<height;v++)for(let u=0;u<width;u++) {
    const x=grid.x0+step*u,z=grid.z0+step*v, k=v*width+u
    const i=(x-full.x0)/step,j=(z-full.z0)/step
    if (i<0||j<0||i>=full.width||j>=full.height) throw Error('Invalid elevation extent')
    const n=j*full.width+i
    let inside=0
    for(const [w,n,e,s] of areas)inside=Math.max(inside,Math.min(x-w,e-x,z-n,s-z))
    // Keep the original story courtyard and the promenade flat. No Nor
    // Nork streets touch this buffer, even at the northern approach.
    const clearance=avan?Infinity:storyClearance(x,z)
    const t=Math.max(0,Math.min(1,inside/288,clearance/288))
    const weight=Math.round(full.bytes[2*full.width*full.height+n]*t*t*(3-2*t))
    bytes[2*block+k]=weight
    bytes.writeInt16LE(full.bytes.readInt16LE(n*2),k*2)
  }
  return trimSurvey(bytes,width,height)
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const full=readGround(), bytes=crop(full)
  const snapshot={grid,source:full.elevation,tile:full.tile,osm:full.osm,digest:hash(bytes),gzip:gzipSync(bytes,{level:9}).toString('base64')}
  decodeGroundWindow(snapshot)
  mkdirSync(new URL('./',file),{recursive:true})
  writeFileSync(file,JSON.stringify(snapshot)+'\n')
  console.log('Regional survey',hash(bytes),'from',full.elevation,full.tile)
}
