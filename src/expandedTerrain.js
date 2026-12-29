// Share the ordinary survey window and
// its rollback with cityStream. Never retain the encoded page or source grid.
import { stageTerrain as stagePilot } from './localTerrain.js'
export * from './localTerrain.js'

const step=12, pad=2
const key=(i,j)=>i+65536*j
let current

function unpack([i,j,side,whole,text]) {
  if (![288,576].includes(side) || !Number.isInteger(i) || !Number.isInteger(j) ||
      Math.abs(i)>32767 || Math.abs(j)>32767 || typeof whole!=='boolean') throw Error('Invalid ground page')
  const n=side/step+2*pad+1
  const binary=atob(text)
  if (binary.length!==n*n*(whole?2:3)) throw Error('Incomplete ground page')
  const dm=new Int16Array(n*n)
  for(let k=0;k<dm.length;k++)
    dm[k]=binary.charCodeAt(2*k) | (binary.charCodeAt(2*k+1)<<8)
  const mask=whole?null:new Uint8Array(n*n)
  if(mask) for(let k=0;k<mask.length;k++) mask[k]=binary.charCodeAt(2*n*n+k)
  return {i,j,n,side,dm,mask}
}

export function stageTerrain(pages) {
  const next=new Map(), original=[]
  let size=0, left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity
  for (const page of pages) {
    if (!page?.signed) {
      original.push(page)
      continue
    }
    const {signed,...pilot}=page
    original.push(pilot)
    const item=unpack(signed)
    const id=key(item.i,item.j)
    if ((size && size!==item.side) || next.has(id)) throw Error('Inconsistent ground window')
    size=item.side
    left=Math.min(left,item.i*size-pad*step)
    right=Math.max(right,(item.i+1)*size+pad*step)
    top=Math.min(top,item.j*size-pad*step)
    bottom=Math.max(bottom,(item.j+1)*size+pad*step)
    next.set(id,item)
  }
  const install=stagePilot(original)
  const window=size?{size,tiles:next,left,right,top,bottom}:null
  return () => {
    const old=current
    const rollback=install()
    current=window
    return () => { current=old; rollback() }
  }
}
export function installTerrain(pages) {
  stageTerrain(pages)()
}
export function signedBytes() {
  let total=0
  if(current) for(const row of current.tiles.values()) total+=row.dm.byteLength+(row.mask?.byteLength??0)
  return total
}

// Only a probe just outside the last selected page needs a neighbour.
// Bilinear interpolation needs the next sample to the east and south.
function adjacent(tiles,i,j,side,x,z) {
  for(let v=j-1;v<=j+1;v++) for(let u=i-1;u<=i+1;u++) {
    const page=tiles.get(key(u,v))
    if (page && x>=u*side-pad*step && x<(u+1)*side+pad*step &&
        z>=v*side-pad*step && z<(v+1)*side+pad*step) return page
  }
}

export function extendedElevation(x,z,wheel,pilot) {
  // Most distant terrain probes lie outside every signed page, even its apron.
  if (!current || x<current.left || x>=current.right || z<current.top || z>=current.bottom)
    return pilot(x,z,wheel)
  const {size,tiles}=current
  const i=Math.floor(x/size), j=Math.floor(z/size)
  const page=tiles.get(key(i,j)) ?? adjacent(tiles,i,j,size,x,z)
  if(!page) return pilot(x,z,wheel)
  const {dm,mask,n}=page
  const a=x/step-page.i*(size/step), b=z/step-page.j*(size/step)
  const col=Math.floor(a), row=Math.floor(b)
  const k=(row+pad)*n+col+pad
  const u=a-col, v=b-row
  let mix=1, slopeX=0, slopeZ=0
  if (mask) {
    const p=mask[k], q=mask[k+1], r=mask[k+n], s=mask[k+n+1]
    if (!(p|q|r|s)) return pilot(x,z,wheel)
    const top=p+(q-p)*u, bottom=r+(s-r)*u
    mix=(top+(bottom-top)*v)/255
    slopeX=((p-q)*(1-v)+(r-s)*v)/(255*step)
    slopeZ=(top-bottom)/(255*step)
  }
  const p=dm[k], q=dm[k+1], r=dm[k+n], s=dm[k+n+1]
  const top=p+(q-p)*u, bottom=r+(s-r)*u
  const h=(top+(bottom-top)*v)/10
  // Skip the old grid altogether in the outer city. At a transition
  // differentiate the blend as well as both surfaces for tyre contact.
  const old=mix===1 && !slopeX && !slopeZ ? h : pilot(x,z,wheel)
  if (wheel) {
    const dx=((p-q)*(1-v)+(r-s)*v)/(10*step)
    const dz=(top-bottom)/(10*step)
    wheel.gradeX=dx*mix+(mix===1?0:wheel.gradeX*(1-mix))+(h-old)*slopeX
    wheel.grade=dz*mix+(mix===1?0:wheel.grade*(1-mix))+(h-old)*slopeZ
  }
  return mix===1 ? h : old+(h-old)*mix
}
