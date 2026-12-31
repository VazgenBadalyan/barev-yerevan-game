import { mapData } from './mapData.js'
import { say } from './words.js'

// A road in each district, close to a recognizable stop. Label positions
// on the overview are for typesetting and can fall on roofs or steep slopes.
// Choosing a district uses the normal route and travel controls.
export const districtStops = [
  { name: 'Ajapnyak', hy: 'Աջափնյակ', x: -9045.93, z: 1733.26 },
  { name: 'Arabkir', hy: 'Արաբկիր', x: -6930.86, z: 1081.81 },
  { name: 'Avan', hy: 'Ավան', x: -2439.59, z: -815.32 },
  { name: 'Davtashen', hy: 'Դավթաշեն', x: -8136.29, z: -735.41 },
  { name: 'Erebuni', hy: 'Էրեբունի', x: -4314.02, z: 7916.02 },
  { name: 'Kanaker-Zeytun', hy: 'Քանաքեռ-Զեյթուն', x: -3306.03, z: 358.81 },
  { name: 'Kentron', hy: 'Կենտրոն', x: -6189.52, z: 3798.17 },
  { name: 'Malatia-Sebastia', hy: 'Մալաթիա-Սեբաստիա', x: -11959.1, z: 4205.6 },
  { name: 'Nor Nork', hy: 'Նոր Նորք', x: -1662.15, z: 1339.3 },
  { name: 'Nork-Marash', hy: 'Նորք-Մարաշ', x: -3849.59, z: 4270.85 },
  { name: 'Nubarashen', hy: 'Նուբարաշեն', x: -3288.12, z: 14148.34 },
  { name: 'Shengavit', hy: 'Շենգավիթ', x: -7275.21, z: 6379.67 },
]

// The first-minute marker needs only a municipal name. No search, asset
// requests, player coordinates or user-provided labels go to analytics.
export function districtAt(regions,{x,z}, cache) {
  for (const [name,rings] of regions ?? []) {
    let inside=false
    for (const ring of rings) {
      for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2) {
        const a=ring[i+1], b=ring[j+1]
        // Reuse the result for a short walk only when no boundary segment
        // could intersect the square. On a border, recheck even a small step.
        if (cache?.radius && (a >= z-16 || b >= z-16) && (a <= z+16 || b <= z+16) &&
          (ring[i] >= x-16 || ring[j] >= x-16) && (ring[i] <= x+16 || ring[j] <= x+16)) cache.radius = 0
        if ((a>z)!==(b>z) && x < ring[i]+(ring[j]-ring[i])*(z-a)/(b-a)) inside=!inside
      }
    }
    if(inside)return name
  }
}

// Same translated names as the map, without fetching the overview to show the HUD.
const localNames = {
  Ajapnyak: 'ԱՋԱՓՆՅԱԿ', Arabkir: 'ԱՐԱԲԿԻՐ', Avan: 'ԱՎԱՆ', Davtashen: 'ԴԱՎԹԱՇԵՆ',
  Erebuni: 'ԷՐԵԲՈՒՆԻ', 'Kanaker-Zeytun': 'ՔԱՆԱՔԵՌ-ԶԵՅԹՈՒՆ', Kentron: 'ԿԵՆՏՐՈՆ',
  'Malatia-Sebastia': 'ՄԱԼԱԹԻԱ-ՍԵԲԱՍՏԻԱ', 'Nor Nork': 'ՆՈՐ ՆՈՐՔ',
  'Nork-Marash': 'ՆՈՐՔ ՄԱՐԱՇ', Nubarashen: 'ՆՈՒԲԱՐԱՇԵՆ', Shengavit: 'ՇԵՆԳԱՎԻԹ',
}
export function districtReader() {
  let previous, x, z, label
  const cache = { radius: 0 }
  return (regions, p) => {
    if (label && previous === regions && Math.abs(p.x-x) <= cache.radius && Math.abs(p.z-z) <= cache.radius) return label
    previous = regions
    x = p.x
    z = p.z
    cache.radius = 16
    const name = districtAt(regions, p, cache)
    const hy = localNames[name]
    label = {name: name ?? 'Yerevan', hy: hy ?? 'ԵՐԵՎԱՆ', area: hy ? 'YEREVAN   •   ' + hy : 'ԵՐԵՎԱՆ   •   YEREVAN'}
    return label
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
export function districtLabels(atlas, scale, armenian, width, markers, translate = name => name) {
  const placed = markers.map(({x,z},i)=>({x:x*scale,z:z*scale,w:i?19:31,h:i?19:31}))
  const overlaps = (a,b) => Math.abs(a.x-b.x)<a.w+b.w && Math.abs(a.z-b.z)<a.h+b.h
  const rows = atlas.districts.map(([,name,hy,x,z])=>{
    const title = armenian ? hy : translate(name)
    const words = scale<.074 && title.length>=10 ? title.split(/[- ]/) : [title]
    return {name,words,x:x*scale,z:z*scale,w:Math.max(...words.map(width))/2+6,h:words.length*12.5+3}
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
    word=>c.measureText(word).width*scale,markers,say)
  c.fillStyle = '#f3f8fa'
  for (const {x,z,words} of labels) {
    for (const [i,word] of words.entries()) {
      const at = (z + (i-(words.length-1)/2)*25)/scale
      c.strokeText(word,x/scale,at)
      c.fillText(word,x/scale,at)
    }
  }
  c.restore()
  return labels
}

// Crowded labels can move away from their geographic centres, and long
// district names wrap. Use the final text bounds in either language.
export function districtHit(labels, scale, pos) {
  const label = labels.find(q => Math.abs(pos.x * scale - q.x) <= q.w &&
    Math.abs(pos.z * scale - q.z) <= q.h)
  return label && districtStops.find(stop => stop.name === label.name)
}
