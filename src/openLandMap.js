import {copyLandRows} from './landRows.js'
// What the land between the houses is used for, one small picture for the whole
// city: red gardens of family houses, green yards of the blocks of flats and public
// houses, blue works, garages and halls. 0 where nobody lives. Worked out from the
// outlines of the houses once at the start. Near tiles, the far ground and the plans
// for trees and plots all read it, so the land has the same use from any distance.
export const landFrame = { x: -20004, z: -3890, width: 2052, height: 1782, spacing: 12 }

const labour = new Set(['garage', 'garages', 'industrial', 'service', 'hangar', 'warehouse', 'substation', 'transportation', 'train_station', 'commercial'])
const family = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'outbuilding'])
const public_ = new Set(['school', 'kindergarten', 'university', 'college', 'hospital', 'clinic', 'office', 'government', 'hotel', 'civic', 'public', 'dormitory', 'apartments', 'apartment', 'residential', 'healthcare'])
// 0 garden, 1 yard, 2 works.
export function useOf(b, area) {
  const use = b.profile?.use
  if (family.has(use)) return b.h < 11 ? 0 : 1
  if (labour.has(use)) return 2
  if (public_.has(use)) return use === 'residential' && b.h < 9.6 && area < 420 ? 0 : 1
  if (b.h >= 10.4 && area > 140) return 1
  if (area < 420) return b.h < 10.4 ? 0 : 1
  // Large and low, and nobody said what it is: a hall.
  return b.h < 9.6 ? 2 : 1
}
// How far the use of a house reaches, in metres from its walls.
const reach = [23, 40, 34]

export function landMap(blocks) {
  const { x: x0, z: z0, width, height, spacing } = landFrame
  const data = new Uint8Array(width * height * 3)
  for (const b of blocks) {
    if (b.curb || b.h < 2.2 || b.pts.length < 3) continue
    let x = 0,
      z = 0,
      s = 0
    const n = b.pts.length
    for (let k = 0; k < n; k++) {
      const p = b.pts[k],
        q = b.pts[(k + 1) % n]
      x += p.x
      z += p.z
      s += p.x * q.z - q.x * p.z
    }
    x /= n
    z /= n
    const area = Math.abs(s / 2),
      kind = useOf(b, area)
    let r = 0
    for (const p of b.pts) r = Math.max(r, Math.abs(p.x - x), Math.abs(p.z - z))
    r = Math.min(r, 60)
    // A shed says less about the land around it than a house.
    const most = area < 26 ? 90 : 255,
      far = r + reach[kind]
    const i0 = Math.max(0, Math.ceil((x - far - x0) / spacing - 0.5)),
      i1 = Math.min(width - 1, Math.floor((x + far - x0) / spacing - 0.5)),
      j0 = Math.max(0, Math.ceil((z - far - z0) / spacing - 0.5)),
      j1 = Math.min(height - 1, Math.floor((z + far - z0) / spacing - 0.5))
    for (let j = j0; j <= j1; j++) {
      const dz = Math.max(0, Math.abs(z0 + (j + 0.5) * spacing - z) - r * 0.8)
      for (let i = i0; i <= i1; i++) {
        const dx = Math.max(0, Math.abs(x0 + (i + 0.5) * spacing - x) - r * 0.8)
        const v = most * Math.min(1, 1.5 * (1 - Math.sqrt(dx * dx + dz * dz) / (reach[kind] + r * 0.2)))
        const at = (j * width + i) * 3 + kind
        if (v > data[at]) data[at] = v
      }
    }
  }
  return data
}

// Is a surface of the map open ground? Building sites and waste land are, and so is a
// whole quarter of Arabkir that somebody drew as one square for walking, with its houses
// in it. No real square of the city is half as large.
const quarters = new WeakMap()
export function openSurface(f) {
  if (f.kind !== 'walk') return f.kind === 'gravel'
  if (!quarters.has(f)) {
    let s = 0
    for (let k = 0; k < f.pts.length; k++) {
      const p = f.pts[k],
        q = f.pts[(k + 1) % f.pts.length]
      s += p.x * q.z - q.x * p.z
    }
    quarters.set(f, Math.abs(s) > 60000)
  }
  return quarters.get(f)
}

const maps = new WeakMap()
// Share one RGB sampler between the distant survey and a moving window
// of full-resolution cells. This keeps the shader within mobile limits.
export const reduction = 3, localSide = 192, halo = 8
export const overviewWidth = landFrame.width / reduction
export const overviewHeight = landFrame.height / reduction
// A 256-cell crop covers 4.6 km from its centre. This leaves a full
// kilometre beyond the 3.4 km camera, even while the street window turns.
export const sheetWidth = 256, sheetHeight = sheetWidth + localSide

function crop(spawn) {
  const {x,z,spacing}=landFrame
  const left=Math.floor((spawn.x-x)/spacing)-localSide/2
  const top=Math.floor((spawn.z-z)/spacing)-localSide/2
  const origin=(offset,size)=>Math.max(0,Math.min(size-sheetWidth,
    Math.floor((offset+localSide/2)/reduction)-sheetWidth/2))
  const farLeft=origin(left,overviewWidth), farTop=origin(top,overviewHeight)
  return {left,top,farLeft,farTop}
}

// Align the grid between the Square and Komitas. Both starts fit
// four pages with identical survey pixels. At most three pieces
// across and three down overlap a view. Even nine complete pieces plus the
// moving texture fit in 1 MiB. Keep the three channels separate on disk.
const columns = 144, rows = 176
export function* landSections(spawn) {
  const {farLeft,farTop} = spawn ? crop(spawn) : {farLeft:0,farTop:0}
  const right = spawn ? farLeft+sheetWidth : overviewWidth
  const bottom = spawn ? farTop+sheetWidth : overviewHeight
  const start = (metres, origin, span) => Math.floor((metres-origin)/(landFrame.spacing*reduction)) % span - span
  for (let z=start(2300,landFrame.z,rows); z<bottom; z+=rows) {
    if (z+rows<=farTop) continue
    for (let x=start(-6500,landFrame.x,columns); x<right; x+=columns) {
      if (x+columns<=farLeft) continue
      const u=Math.max(0,x), v=Math.max(0,z)
      yield {name:'land-'+u+'_'+v, u,v,
        width:Math.min(overviewWidth,x+columns)-u, height:Math.min(overviewHeight,z+rows)-v}
    }
  }
}

// Reuse only overlapping pages. The old set stays untouched until the new
// road, collisions and land have arrived together, including on cancellation.
export async function readLand(spawn, previous, load) {
  const pages = new Map()
  await Promise.all(Array.from(landSections(spawn), async section => {
    const {name,width,height}=section
    const bytes=previous?.get(name) ?? new Uint8Array(await load(name))
    if (bytes.length!==3*width*height) throw Error('Invalid land section '+name)
    pages.set(name,bytes)
  }))
  return pages
}

export function landWindow(overview, files, active, side, spawn) {
  const {x,z,spacing}=landFrame
  const {left,top,farLeft,farTop}=crop(spawn)
  const pixels=new Uint8Array(sheetWidth*sheetHeight*3)
  if (overview instanceof Map) {
    for (const {name,u,v,width,height} of landSections(spawn)) {
      const bytes=overview.get(name), n=width*height
      for (let j=Math.max(v,farTop);j<Math.min(v+height,farTop+sheetWidth);j++) {
        for (let i=Math.max(u,farLeft);i<Math.min(u+width,farLeft+sheetWidth);i++) {
          const a=(j-v)*width+i-u, k=3*((localSide+j-farTop)*sheetWidth+i-farLeft)
          pixels[k]=bytes[a]
          pixels[k+1]=bytes[n+a]
          pixels[k+2]=bytes[2*n+a]
        }
      }
    }
  } else {
    // Whole-survey tools and older saved datasets use the sparse rows.
    copyLandRows(overview,overviewWidth,overviewHeight,farLeft,farTop,pixels,localSide*sheetWidth*3,sheetWidth)
  }
  const n=side/spacing+2*halo
  for (const id of active) {
    const encoded=files.get(id)?.land
    if (!encoded) continue
    const bytes=atob(encoded)
    if (bytes.length!==n*n*3) throw Error('Invalid land page '+id)
    const [i,j]=id.split('_').map(Number)
    const dx=Math.floor((i*side-x)/spacing)-halo-left
    const dz=Math.floor((j*side-z)/spacing)-halo-top
    const end=Math.min(n,localSide-dx)
    for(let v=Math.max(0,-dz); v<Math.min(n,localSide-dz); v++) {
      const row=(v+dz)*sheetWidth+dx
      for(let u=Math.max(0,-dx);u<end;u++) {
        const at=v*n+u, to=(row+u)*3
        pixels[to]=bytes.charCodeAt(at)
        pixels[to+1]=bytes.charCodeAt(at+n*n)
        pixels[to+2]=bytes.charCodeAt(at+n*n*2)
      }
    }
  }
  return {pixels,left,top,farLeft,farTop}
}

// The three uses at a place, 0 to 1. Between the dots as the graphics card does it.
export function landUse(net, x, z) {
  let data = net.cues?.land ?? maps.get(net.blocks)
  if (!data) maps.set(net.blocks, (data = landMap(net.blocks)))
  const { x: x0, z: z0, width, height, spacing } = landFrame
  let u = Math.max(0, Math.min(width - 1.001, (x - x0) / spacing - 0.5)),
    v = Math.max(0, Math.min(height - 1.001, (z - z0) / spacing - 0.5))
  let stride = width
  if (data.pixels) {
    stride=sheetWidth
    const dx=u-data.left, dz=v-data.top
    // The eight-cell apron extends beyond the 610 metre selection radius.
    if ((dx-localSide/2)**2+(dz-localSide/2)**2 <= (660/spacing)**2) {
      u=dx
      v=dz
    } else {
      u=Math.max(0,Math.min(sheetWidth-1.001,(u+.5)/reduction-.5-data.farLeft))
      v=localSide+Math.max(0,Math.min(sheetWidth-1.001,(v+.5)/reduction-.5-data.farTop))
    }
    data=data.pixels
  }
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = (j * stride + i) * 3,
    w = stride * 3
  const out = [0, 0, 0]
  for (let c = 0; c < 3; c++)
    out[c] = ((data[k + c] * (1 - a) + data[k + 3 + c] * a) * (1 - b) + (data[k + w + c] * (1 - a) + data[k + w + 3 + c] * a) * b) / 255
  return out
}
export const landPixels = (net) => net.cues?.land ?? (landUse(net, 0, 0), maps.get(net.blocks))

// Keep only the three measured channels. Both CPU interpolation and the
// renderer read the same interleaved RGB triplets. Alpha was always 255.
export function unpackLand(bytes) {
  const n = landFrame.width * landFrame.height
  if (bytes.length !== 3 * n) throw Error('Invalid land survey')
  const data = new Uint8Array(3 * n)
  for (let i = 0; i < n; i++) {
    data[3*i] = bytes[i]
    data[3*i+1] = bytes[n+i]
    data[3*i+2] = bytes[2*n+i]
  }
  return data
}
