import { mapData } from './mapData.js'

// The first-minute marker needs only a municipal name. No search, asset
// requests, player coordinates or user-provided labels go to analytics.
export function districtAt(regions,{x,z}) {
  for (const [name,rings] of regions ?? []) {
    let inside=false
    for (const ring of rings) {
      for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2) {
        const a=ring[i+1], b=ring[j+1]
        if ((a>z)!==(b>z) && x < ring[i]+(ring[j]-ring[i])*(z-a)/(b-a)) inside=!inside
      }
    }
    if(inside)return name
  }
}

let loading
export function overview() {
  loading ??= mapData('districts').catch(error => {
    loading = undefined
    throw error
  })
  return loading
}

export function fitDistricts({bounds:[left,top,right,bottom]}, width, height) {
  const scale = .92*Math.min(width/(right-left),height/(bottom-top))
  return { x:(left+right)/2, z:(top+bottom)/2, scale }
}

function trace(c,coords) {
  c.moveTo(coords[0],coords[1])
  for (let i=2;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1])
}

// The playable footprint is drawn separately. District boundaries are
// administrative, and should never clip an existing drivable approach.
export function drawDistricts(c, atlas, scale) {
  c.save()
  for (const [id,,,,,rings] of atlas.districts) {
    c.beginPath()
    for (const ring of rings) trace(c,ring)
    c.fillStyle = id%2 ? '#203141' : '#253747'
    c.fill('evenodd')
  }
  c.strokeStyle = '#435969'
  c.lineWidth = 1.75/scale
  c.beginPath()
  for (const road of atlas.roads) trace(c,road)
  c.stroke()
  c.restore()
}

// Work in canvas pixels so a label keeps its clearance at every zoom.
// Place unobstructed names first. A marker in Kanaker must not push the
// district name over Nork-Marash. The atlas has only twelve entries.
export function districtLabels(atlas, scale, armenian, width, markers) {
  const placed = markers.map(({x,z},i)=>({x:x*scale,z:z*scale,w:i?19:31,h:i?19:31}))
  const overlaps = (a,b) => Math.abs(a.x-b.x)<a.w+b.w && Math.abs(a.z-b.z)<a.h+b.h
  const rows = atlas.districts.map(([,name,hy,x,z])=>{
    const title = armenian ? hy : name
    const words = scale<.074 && title.length>=10 ? title.split(/[- ]/) : [title]
    return {words,x:x*scale,z:z*scale,w:Math.max(...words.map(width))/2+6,h:words.length*12.5+3}
  })
  const blocked = q => placed.some(p=>overlaps(p,q))
  rows.sort((a,b)=>Number(blocked(a))-Number(blocked(b)))
  for(const label of rows) {
    const {x,z}=label
    if (blocked(label)) {
      // Choose the nearest free edge, including staggered positions.
      const xs=[x],zs=[z]
      for(const p of placed) {
        xs.push(p.x-p.w-label.w-1,p.x+p.w+label.w+1)
        zs.push(p.z-p.h-label.h-1,p.z+p.h+label.h+1)
      }
      let best=Infinity
      for(const u of xs) for(const v of zs) {
        const cost=(u-x)**2+(v-z)**2
        if(cost>=best || blocked({x:u,z:v,w:label.w,h:label.h}))continue
        best=cost
        label.x=u
        label.z=v
      }
    }
    placed.push(label)
  }
  return rows
}

export function districtNames(c, atlas, scale, outline, player, target) {
  c.save()
  c.lineWidth = 1.65/scale
  c.strokeStyle = '#8398aa'
  c.setLineDash([7/scale,5/scale])
  c.beginPath()
  for (const [,,,,,rings] of atlas.districts)
    for (const ring of rings) trace(c,ring)
  c.stroke()
  c.setLineDash([])
  c.strokeStyle = '#67e5cc'
  c.lineWidth = 2.7/scale
  c.beginPath()
  outline.forEach(({x,z},i)=>i ? c.lineTo(x,z) : c.moveTo(x,z))
  c.closePath()
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = 6/scale
  c.strokeStyle = '#11202e'
  c.font = 'bold '+(scale<.06?21:25)/scale+'px "Inter Variable","Noto Sans Armenian",sans-serif'
  const markers = target ? [player,target] : [player]
  const labels = districtLabels(atlas, scale, document.documentElement.lang==='hy',
    word=>c.measureText(word).width*scale,markers)
  c.fillStyle = '#f3f8fa'
  for (const {x,z,words} of labels) {
    for (const [i,word] of words.entries()) {
      const at = (z + (i-(words.length-1)/2)*25)/scale
      c.strokeText(word,x/scale,at)
      c.fillText(word,x/scale,at)
    }
  }
  c.restore()
}
