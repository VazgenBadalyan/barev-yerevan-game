import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export function readGround(directory='work/kentron/city') {
  const meta = JSON.parse(readFileSync(join(directory,'ground.json')))
  const bytes = readFileSync(join(directory,'ground.bin'))
  if (digest(bytes)!==meta.sha256 || bytes.length!==meta.width*meta.height*3 ||
      meta.pilot!==digest(readFileSync('tools/map-source/kentron.json')) ||
      meta.step!==12 || meta.pad!==2 || meta.datum!==1018)
    throw Error('Stale or corrupt city grid. Rebuild with tools/city-ground.py')
  return {...meta,bytes}
}

// Only write squares already selected for buildings. No separate requests
// for terrain. No city grid in the pilot build or on protected interior pages.
export function signedPages({index,files},grid) {
  const {x0,z0,width,height,step,pad,bytes}=grid
  const {side}=index
  if (![288,576].includes(side) || step!==12 || pad!==2) throw Error('Invalid signed page layout')
  const n=side/step+2*pad+1
  const mask=width*height*2
  for (const [key,entry] of Object.entries(index.squares)) {
    const [i,j]=key.split('_').map(Number)
    const left=(i*side-x0)/step-pad, top=(j*side-z0)/step-pad
    // A clipped survey ends on a whole page boundary. The unselected
    // neighbouring pages use the original terrain at both grid sizes.
    if (grid.clip && (left+n<=pad*2+1 || top+n<=pad*2+1 ||
        left>=width-pad*2-1 || top>=height-pad*2-1)) continue
    if (!Number.isInteger(left) || !Number.isInteger(top) || left<0 || top<0 ||
        left+n>width || top+n>height) throw Error('Outside signed grid '+key)
    const data=Buffer.alloc(n*n*3)
    for (let k=0;k<n;k++) {
      const start=(top+k)*width+left
      bytes.copy(data,k*n*2,start*2,(start+n)*2)
      bytes.copy(data,n*n*2+k*n,mask+start,mask+start+n)
    }
    const weights=data.subarray(n*n*2)
    if (!weights.some(v=>v)) continue
    const whole=weights.every(v=>v===255)
    const packed=whole?data.subarray(0,n*n*2):data
    entry.local=true
    if (!files.has(key)) files.set(key,{})
    const page=files.get(key)
    page.ground ??= {}
    page.ground.signed=[i,j,side,whole,packed.toString('base64')]
  }
}
