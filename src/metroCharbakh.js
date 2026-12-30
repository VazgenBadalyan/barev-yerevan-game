// Charbakh, 1996: the smallest station and the only one with a single track. One platform in
// the open air under a roof of corrugated sheet, a house of orange tuff with a wide white
// roof, a yard in front of it. The train goes back the way it came.
// The track, the far wall, the buffer and Ararat behind it belong to the open line
// (metroYards*.js); here is everything on the platform's side, and the name on the far wall.
import * as T from 'three'
import { dice, painted } from './outingKit.js'
import { agreed } from './outingPlaces.js'
import { metroParts, write } from './metroParts.js'
import { daylight, drift, flat, gleam, plate, polished, shaded, sheet, shape, speckle } from './metroWest.js'

const { PI, sin, cos, atan2, abs, max, min, hypot } = Math

// Metres. The rail lies at x 0, the platform on the +x side, −z is the end of the line.
const edge = 1.45, back = 5.9, z0 = -50, z1 = 46
const roof = { x0: -4.3, x1: 6.3, z0: -52, z1: 47, y: 3.5 }
const house = { x0: 9, x1: 22, z0: -13, z1: 14, high: 2.3, y: 3.15, top: 3.95 }
const room = { z0: -7, z1: 8, x1: 19.6 }
const street = -0.75, posts = Array.from({ length: 17 }, (_, i) => -50 + 6 * i)
// Glass fronts towards the platform, [z0, z1, which leaves stand open].
const fronts = [[-6.5, -1.2, [2, 3]], [-0.4, 4.8, [1, 2]]]

// The light of the hour, close to that over the open line: sun, sky, sunny ground, shady
// ground. Brighter in the shade than a camera would have it, as eyes get used to it.
const hours = [
  [0, [3.1, 2.8, 2.35], [1.02, 1.1, 1.22], [0.92, 0.84, 0.72], [0.24, 0.24, 0.24]],
  [0.35, [2.3, 1.35, 0.6], [0.66, 0.62, 0.74], [0.56, 0.4, 0.28], [0.15, 0.14, 0.16]],
  [0.65, [0, 0, 0], [0.09, 0.12, 0.22], [0.03, 0.035, 0.05], [0.03, 0.035, 0.05]],
  [1, [0, 0, 0], [0.032, 0.042, 0.075], [0.018, 0.018, 0.022], [0.018, 0.018, 0.022]],
]
function hour(evening) {
  let i = 0
  while (i < hours.length - 2 && hours[i + 1][0] < evening) i++
  const a = hours[i], b = hours[i + 1], t = max(0, min(1, (evening - a[0]) / (b[0] - a[0])))
  return [1, 2, 3, 4].map((k) => a[k].map((v, n) => v + (b[k][n] - v) * t))
}

// ---------------------------------------------------------------- the pictures
const blots = (g, W, H, roll, n, small, big, tones) => {
  for (let i = 0; i < n; i++) {
    const x = roll() * W, y = roll() * H, r = small + roll() * (big - small), tone = tones[(roll() * tones.length) | 0]
    for (const [i, j] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      const c = g.createRadialGradient(x + i, y + j, 0, x + i, y + j, r)
      c.addColorStop(0, `rgba(${tone})`)
      c.addColorStop(1, `rgba(${tone.replace(/[^,]+$/, '0')})`)
      g.fillStyle = c
      g.fillRect(x + i - r, y + j - r, r * 2, r * 2)
    }
  }
}
// Thirty years of asphalt: patches, cracks filled with tar, places that feet have polished.
const asphalt = () => painted(1024, 1024, (g, W, H) => {
  const roll = dice(41)
  g.fillStyle = '#8f8a81'
  g.fillRect(0, 0, W, H)
  blots(g, W, H, roll, 60, 40, 190, ['168,165,158,.2', '92,90,88,.2', '120,112,100,.16'])
  for (const [x, y, w, h, tone] of [[90, 60, 250, 420, 'rgba(80,80,80,.26)'], [560, 520, 330, 210, 'rgba(150,147,141,.24)'], [420, 130, 170, 260, 'rgba(82,81,80,.22)'], [130, 700, 300, 190, 'rgba(78,78,78,.24)']]) {
    g.fillStyle = tone
    g.beginPath()
    for (let i = 0; i < 24; i++) {
      const t = i / 24, side = (t * 4) | 0, k = (t * 4) % 1, j = () => (roll() - 0.5) * 11
      g.lineTo(x + [k, 1, 1 - k, 0][side] * w + j(), y + [0, k, 1, 1 - k][side] * h + j())
    }
    g.fill()
  }
  speckle(g, W, H, 26000, ['rgba(40,40,42,.3)', 'rgba(200,198,192,.24)', 'rgba(120,112,104,.26)', 'rgba(24,24,26,.26)'], roll, 2.2)
  for (let i = 0; i < 13; i++) {
    g.strokeStyle = `rgba(44,43,42,${0.2 + roll() * 0.22})`
    g.lineWidth = 1 + roll() * 2.4
    g.beginPath()
    let x = roll() * W, y = roll() * H, a = roll() * 6.3
    g.moveTo(x, y)
    for (let n = 0; n < 16; n++) g.lineTo((x += cos((a += (roll() - 0.5) * 0.9)) * 24), (y += sin(a) * 24))
    g.stroke()
  }
})
const concrete = () => painted(1024, 512, (g, W, H) => {
  const roll = dice(52)
  g.fillStyle = '#c6c1b7'
  g.fillRect(0, 0, W, H)
  blots(g, W, H, roll, 70, 30, 150, ['232,226,212,.2', '134,122,102,.2', '110,104,96,.16', '160,130,96,.08'])
  // Water runs down from the top and leaves its marks.
  for (let i = 0; i < 90; i++) {
    const x = roll() * W, h = 40 + roll() * 330, w = 4 + roll() * 22, c = g.createLinearGradient(0, 0, 0, h)
    c.addColorStop(0, `rgba(82,76,66,${0.05 + roll() * 0.09})`)
    c.addColorStop(1, 'rgba(82,72,58,0)')
    g.fillStyle = c
    g.fillRect(x, 0, w, h)
  }
  speckle(g, W, H, 12000, ['rgba(70,62,50,.24)', 'rgba(244,238,224,.26)', 'rgba(110,100,84,.2)'], roll, 2)
  for (const x of [0, 512]) {
    g.fillStyle = 'rgba(66,58,46,.6)'
    g.fillRect(x, 0, 3, H)
    g.fillStyle = 'rgba(238,230,214,.3)'
    g.fillRect(x + 3, 0, 2, H)
  }
  g.strokeStyle = 'rgba(66,58,46,.42)'
  for (let i = 0; i < 5; i++) {
    g.lineWidth = 0.8 + roll()
    g.beginPath()
    let x = roll() * W, y = roll() * H * 0.3
    g.moveTo(x, y)
    while (y < H && roll() > 0.05) g.lineTo((x += (roll() - 0.5) * 26), (y += 8 + roll() * 20))
    g.stroke()
  }
})
// Polished tuff: orange and red slabs in rows, with dark holes and pale pebbles.
const tuff = () => painted(1024, 1024, (g, W, H) => {
  const roll = dice(63), row = H / 8
  for (let r = 0; r < 8; r++) {
    let x = 0
    const first = 40 + roll() * 60
    while (x < W) {
      const w = min(W - x, x ? 130 + roll() * 170 : first), k = roll(), v = 0.94 + roll() * 0.1
      const [a, b, c] = k < 0.14 ? [199, 121, 88] : k < 0.3 ? [184, 100, 73] : k < 0.38 ? [190, 115, 87] : [192, 108, 78]
      g.fillStyle = `rgb(${(a * v) | 0},${(b * v) | 0},${(c * v) | 0})`
      g.fillRect(x, r * row, w, row)
      g.fillStyle = `rgba(255,214,180,${0.03 + roll() * 0.09})`
      g.fillRect(x + 1.5, r * row + 1.5, w, 2)
      g.fillStyle = 'rgba(96,44,30,.36)'
      g.fillRect(x, r * row, 1.4, row)
      x += w
    }
    g.fillStyle = 'rgba(82,32,20,.42)'
    g.fillRect(0, r * row, W, 1.8)
  }
  blots(g, W, H, roll, 90, 14, 110, ['232,150,108,.15', '120,44,30,.13', '96,60,50,.1'])
  // Rain and hands have rubbed over the joints for thirty years.
  for (let i = 0; i < 70; i++) {
    const x = roll() * W, y = roll() * H, h = 90 + roll() * 380, c = g.createLinearGradient(0, y, 0, y + h), tone = roll() < 0.5 ? '236,190,160' : '104,42,30'
    c.addColorStop(0, `rgba(${tone},0)`)
    c.addColorStop(0.3, `rgba(${tone},${0.05 + roll() * 0.08})`)
    c.addColorStop(1, `rgba(${tone},0)`)
    g.fillStyle = c
    g.fillRect(x, y, 3 + roll() * 26, h)
  }
  speckle(g, W, H, 9000, ['rgba(76,26,18,.42)', 'rgba(240,186,150,.32)', 'rgba(140,60,40,.4)'], roll, 2.4)
  for (let i = 0; i < 260; i++) {
    g.fillStyle = roll() < 0.55 ? 'rgba(40,20,16,.6)' : 'rgba(246,214,190,.55)'
    g.beginPath()
    g.ellipse(roll() * W, roll() * H, 1 + roll() * 3.4, 1 + roll() * 2.2, roll() * 3, 0, 7)
    g.fill()
  }
})
// Corrugated sheet from below. Its waves run across the platform.
const sheeting = () => painted(512, 1024, (g, W, H) => {
  const roll = dice(74), n = 24, h = H / n
  for (let i = 0; i < n; i++) {
    const c = g.createLinearGradient(0, i * h, 0, (i + 1) * h)
    for (const [at, v] of [[0, 0.5], [0.16, 0.66], [0.34, 1], [0.62, 1.08], [0.8, 0.82], [1, 0.5]]) c.addColorStop(at, `rgb(${(142 * v) | 0},${(156 * v) | 0},${(159 * v) | 0})`)
    g.fillStyle = c
    g.fillRect(0, i * h, W, h + 1)
  }
  blots(g, W, H, roll, 26, 30, 130, ['60,70,66,.2', '190,204,200,.12', '120,100,74,.12'])
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${roll() < 0.6 ? '222,230,226' : '86,70,52'},${0.06 + roll() * 0.14})`
    g.fillRect(roll() * W, ((roll() * n) | 0) * h + h * 0.3, 40 + roll() * 200, h * 0.4)
  }
  g.fillStyle = 'rgba(24,32,32,.5)'
  g.fillRect(0, 0, 3, H)
  g.fillRect(0, 0, W, 2)
})
const terrazzo = () => painted(512, 512, (g, W, H) => {
  const roll = dice(85)
  g.fillStyle = '#75716a'
  g.fillRect(0, 0, W, H)
  blots(g, W, H, roll, 24, 30, 120, ['168,160,146,.16', '92,88,80,.16'])
  speckle(g, W, H, 17000, ['rgba(176,170,158,.5)', 'rgba(50,48,45,.5)', 'rgba(120,104,88,.45)', 'rgba(142,138,130,.5)'], roll, 2.8)
})
// One window and one floor of the tall house on the other side of the yard.
const flats = () => painted(512, 512, (g, W, H) => {
  const roll = dice(96), row = H / 10
  for (let r = 0; r < 10; r++) {
    let x = -roll() * 60
    while (x < W) {
      const w = 62 + roll() * 40, v = 0.9 + roll() * 0.2
      g.fillStyle = `rgb(${(190 * v) | 0},${(152 * v) | 0},${(134 * v) | 0})`
      g.fillRect(x, r * row, w, row)
      g.fillStyle = 'rgba(120,96,84,.5)'
      g.fillRect(x, r * row, 1.4, row)
      x += w
    }
    g.fillStyle = 'rgba(120,96,84,.5)'
    g.fillRect(0, r * row, W, 1.4)
  }
  g.fillStyle = 'rgba(60,46,40,.35)'
  g.fillRect(150, 118, 216, 262)
  g.fillStyle = '#e4e0d6'
  g.fillRect(156, 126, 200, 246)
  const c = g.createLinearGradient(160, 130, 340, 370)
  for (const [at, tone] of [[0, '#6f8494'], [0.4, '#3c4750'], [0.7, '#4d5a63'], [1, '#2b3238']]) c.addColorStop(at, tone)
  g.fillStyle = c
  for (const x of [166, 262]) g.fillRect(x, 136, 84, 226)
  g.fillStyle = 'rgba(236,230,214,.4)'
  g.fillRect(166, 136, 40, 226)
  g.fillStyle = '#b3a596'
  g.fillRect(142, 372, 228, 12)
})
const leaves = () => painted(512, 512, (g, W, H) => {
  const roll = dice(17)
  for (let i = 0; i < 1100; i++) {
    const a = roll() * 6.3, r = Math.sqrt(roll()) * 232 * (0.72 + 0.28 * abs(cos(a * 2.5 + 1))), x = W / 2 + cos(a) * r, y = H / 2 + sin(a) * r, v = 0.55 + roll() * 0.6
    g.fillStyle = `rgb(${(122 * v) | 0},${(138 * v) | 0},${(80 * v) | 0})`
    g.beginPath()
    g.ellipse(x, y, 5 + roll() * 6, 2.6 + roll() * 2.4, roll() * 6.3, 0, 7)
    g.fill()
  }
}, { repeat: false })

// ---------------------------------------------------------------- plants
// A crown out of many small cards. Every card takes its light as part of the round crown.
function crown(roll, n, [rx, ry, rz], big) {
  const p = [], nor = [], uv = [], idx = []
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.4 + roll(), out = 0.55 + 0.45 * Math.sqrt(roll()), c = [cos(a) * r * rx * out, y * ry * out, sin(a) * r * rz * out]
    const s = big * (0.7 + roll() * 0.6), t = roll() * 6.3, tilt = (roll() - 0.5) * 2.6, u = [cos(t), 0, sin(t)], v = [-sin(t) * sin(tilt), cos(tilt), cos(t) * sin(tilt)], at = p.length / 3, l = hypot(...c) || 1
    for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.push(...c.map((q, k) => q + (u[k] * e + v[k] * f) * s))
      nor.push(...c.map((q, k) => q / l + (k === 1 ? 0.25 : 0)))
      uv.push((e + 1) / 2, (f + 1) / 2)
    }
    idx.push(at, at + 1, at + 2, at, at + 2, at + 3)
  }
  return shape(p, nor, uv, idx)
}
// A bough and what grows out of it, thinner every time it forks.
function bough(k, m, roll, at, way, l, r, forks) {
  const to = at.map((v, i) => v + way[i] * l)
  k.rod(m.rough, ...at, ...to, r, { colour: 0x6b6055, sides: r > 0.03 ? 6 : 3, r1: r * 0.55, caps: false })
  if (!forks) return
  for (let i = 0; i < 3; i++) {
    const t = i ? 0.45 + roll() * 0.4 : 1, bend = way.map((v, n) => v + (roll() - 0.5) * (i ? 1.5 : 0.7) + (n === 1 ? 0.12 : 0)), long = hypot(...bend) || 1
    bough(k, m, roll, at.map((v, n) => v + way[n] * l * t), bend.map((v) => v / long), l * (0.55 + roll() * 0.2), r * (i ? 0.42 : 0.55), forks - 1)
  }
}
function tree(k, stuff, m, roll, x, y, z, h, { bare = false, phone, wide = 0.34, green = 0xffffff } = {}) {
  const trunk = h * 0.34, r = h * 0.022
  k.rod(m.rough, x, y, z, x + (roll() - 0.5) * 0.3, y + trunk * 1.3, z + (roll() - 0.5) * 0.3, r, { colour: 0x7d6e5c, sides: 7, r1: r * 0.7 })
  if (bare) for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + roll(), up = 0.75 + roll() * 0.9, l = hypot(1, up)
    bough(k, m, roll, [x, y + trunk * (0.85 + i * 0.09), z], [cos(a) / l, up / l, sin(a) / l], h * (0.2 + roll() * 0.08), r * 0.5, phone ? 1 : 2)
  }
  else for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + roll(), l = h * (0.24 + roll() * 0.3), y0 = y + trunk * (0.8 + roll() * 0.5)
    k.rod(m.rough, x, y0, z, x + cos(a) * l * 0.6, y0 + l * 0.9, z + sin(a) * l * 0.6, r * 0.42, { colour: 0x74675a, sides: 5, r1: r * 0.14, caps: false })
  }
  if (!bare) k.add(stuff.leaves, crown(roll, phone ? 26 : 64, [h * wide, h * 0.36, h * wide], h * 0.13), x, y + h * 0.66, z, { colour: green })
}

// What the worn floor of the gate hall mirrors: the bright glass fronts on both sides, the
// orange walls, the white ceiling with its lamps.
const roomSeen = `
uniform vec2 bulbs[8];
uniform vec3 yard;uniform vec3 deck;
float band(float a,float b,float w,float v){return smoothstep(a,a+w*2.,v)*(1.-smoothstep(b-w*2.,b,v));}
vec3 seen(vec3 p,vec3 r,float soft){
  r.y=max(r.y,.006);
  float right=step(0.,r.x),far=step(0.,r.z);
  float tx=(mix(${(house.x0 + 0.12).toFixed(2)},${room.x1.toFixed(2)},right)-p.x)/(abs(r.x)<1e-3?mix(-1e-3,1e-3,right):r.x);
  float tz=(mix(${room.z0.toFixed(1)},${room.z1.toFixed(1)},far)-p.z)/(abs(r.z)<1e-3?mix(-1e-3,1e-3,far):r.z);
  float t=max(0.,min(tx,tz)),w=.03+soft*t;
  vec3 hit=p+r*t,col=vec3(.2,.085,.055);
  if(tx<tz){
    float open=right>.5?band(-3.,8.,w,hit.z):max(band(-6.5,-1.2,w,hit.z),band(-.4,4.8,w,hit.z));
    float bars=.72+.28*smoothstep(.0,.35,abs(fract((hit.z+.4)/1.06)-.5));
    col=mix(col,(right>.5?yard:deck)*bars*mix(.75,1.25,clamp(hit.y/3.,0.,1.)),open*band(.08,3.1,w,hit.y));
  }
  col=mix(col,vec3(.42,.41,.39),smoothstep(3.1-w,3.1+w,hit.y));
  for(int i=0;i<8;i++){
    vec3 to=vec3(bulbs[i].x,2.98,bulbs[i].y)-p;
    float u=max(0.,dot(to,r)),q=.05+soft*u*.5;
    vec3 off=to-r*u;
    off.y*=.36;
    col+=vec3(5.,5.2,5.4)*min(1.,.01/(q*q))*exp(-dot(off,off)/(q*q));
  }
  return col;
}`

// What the asphalt of the platform mirrors, polished by thirty years of shoes: the strip of
// bright sky between the roof and the walls, on both sides and at both ends.
const deckSeen = `
uniform vec3 air;
float soften(vec2 q){vec2 i=floor(q),f=fract(q);f*=f*(3.-2.*f);return mix(mix(dots(i),dots(i+vec2(1.,0.)),f.x),mix(dots(i+vec2(0.,1.)),dots(i+1.),f.x),f.y);}
// eave: how far to the edge of the roof, wall: to the wall behind it, high: its height,
// home: 1 where the roof of the house closes the gap.
vec3 strip(vec3 p,vec3 r,float soft,float eave,float wall,float high,float home){
  float y=p.y+r.y*max(0.,eave),w=.04+soft*max(0.,eave),up=p.y+r.y*wall,v=.05+soft*wall;
  float bright=smoothstep(high-v,high+v,up)*(1.-.9*home);
  bright*=.7+.3*smoothstep(.02,.02+w*.5,abs(fract((p.z+r.z*eave+50.)/6.+.5)-.5));
  return mix(mix(mix(vec3(.13,.115,.09),vec3(.17,.085,.06),home),air,bright),vec3(.075,.09,.095),smoothstep(3.5-w,3.5+w,y));
}
vec3 seen(vec3 p,vec3 r,float soft){
  r.y=max(r.y,.004);
  float right=step(0.,r.x),far=step(0.,r.z),ax=max(abs(r.x),1e-3),az=max(abs(r.z),1e-3);
  float side=(right>.5?${roof.x1.toFixed(1)}-p.x:p.x+${(-roof.x0).toFixed(1)})/ax,wall=(right>.5?9.1-p.x:p.x+5.6)/ax;
  float end=(far>.5?${roof.z1.toFixed(1)}-p.z:p.z+${(-roof.z0).toFixed(1)})/az,z=p.z+r.z*wall,w=1.+soft*wall;
  float home=right*smoothstep(-14.-w,-14.+w,z)*(1.-smoothstep(15.-w,15.+w,z));
  vec3 a=strip(p,r,soft,side,wall,mix(1.5,2.1,right),home),b=strip(p,r,soft,end,end+40.,2.4,0.);
  // Shoes do not polish evenly.
  float worn=.45+.8*soften(p.xz*.55)*soften(p.zx*1.7+9.);
  return mix(a,b,smoothstep(-.35,.35,(side-end)/(abs(side)+end)))*worn*1.35;
}`

export default async function charbakh({ heap, paint, plan, group, crowd, stage, phone, stop, light = {}, step }) {
  const before = new Set(paint.all), evening = light.evening ?? 0, dark = evening > 0.45, bare = !!light.winter
  const [sunTone, skyTone, sunny, shady] = hour(evening)
  const rest = async (share) => {
    await step(share)
    await new Promise((ok) => setTimeout(ok))
  }
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const ground = asphalt(), stuff = {
    asphalt: paint.lit({ map: ground, roughness: 0.5, mirror: 0.75 }),
    concrete: paint.lit({ map: concrete(), roughness: 0.95 }),
    tuff: paint.lit({ map: tuff(), roughness: 0.4, mirror: 0.8 }),
    sheet: paint.lit({ map: sheeting(), roughness: 0.6, mirror: 0.7 }),
  }
  await rest(0.1)
  const chips = terrazzo()
  Object.assign(stuff, {
    terrazzo: paint.lit({ map: chips, roughness: 0.36, mirror: 0.9 }),
    // What is let into that floor: the sun star and the strips.
    inlay: paint.lit({ map: chips, roughness: 0.36, mirror: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    flats: paint.lit({ map: flats(), roughness: 0.9 }),
    leaves: paint.lit({ map: leaves(), roughness: 1, alphaTest: 0.4, side: T.DoubleSide, mirror: 0 }),
    // Old window glass with a dark room behind it.
    pane: paint.lit({ roughness: 0.12, metalness: 0.4, mirror: 1.5 }),
  })
  await rest(0.2)

  const bulbs = [[11.4, -5], [11.4, -1.6], [11.4, 3], [11.4, 6.4], [16.8, -5], [16.8, -1.6], [16.8, 3], [16.8, 6.4]]
  Object.assign(stuff, { deck: polished(paint.lit({ map: ground, roughness: 0.6 }), {
    see: deckSeen, slabs: [500, 500], tilt: 0, soft: 0.16, face: 0.03, most: 0.5, name: 'charbakh deck',
    uniforms: { air: dark ? new T.Vector3(0.02, 0.026, 0.05) : new T.Vector3(0.8, 0.88, 0.98) },
  }), worn: polished(paint.lit({ map: chips, roughness: 0.4 }), {
    see: roomSeen, slabs: [500, 500], tilt: 0, soft: 0.13, face: 0.045, most: 0.62, name: 'charbakh',
    uniforms: { bulbs: bulbs.map((q) => new T.Vector2(...q)), yard: dark ? new T.Vector3(0.03, 0.035, 0.05) : new T.Vector3(1.05, 1.02, 0.96), deck: dark ? new T.Vector3(0.12, 0.11, 0.1) : new T.Vector3(0.5, 0.54, 0.58) },
  }) })
  const seed = { seed: 96 }, white = 0xd5d8d6, snow = 0xe6ebf2
  // Lamps: small ones under the white ceiling, always on; the globes on the platform at night.
  const globes = posts.filter((z, i) => i % 2 === 1), poles = [[31.4, 9.8], [31.4, -8.6]], sideLamps = [[17.2, house.z0], [17.2, house.z1]]
  const outside = (k) => {
    if (!dark) return k
    for (const z of globes) k.lamp(5.25, 2.75, z, { power: 0.8, colour: 0xfff0da, reach: 13 })
    // In the yard two lamps on posts, and two under the wide roof beside the door.
    for (const [x, z] of poles) k.lamp(x - 0.66, 3.36, z, { power: 3.4, colour: 0xffd9a6, reach: 27 })
    // One more on each end wall of the house.
    for (const [x, z] of sideLamps) k.lamp(x, 2.02, z + Math.sign(z) * 0.3, { power: 0.75, colour: 0xffe2bc, reach: 12 })
    for (const z of [-0.6, 5.6]) k.lamp(22.6, 2.75, z, { power: 0.5, colour: 0xffe2bc, reach: 9 })
    return k
  }
  const within = (k) => {
    for (const [x, z] of bulbs) k.lamp(x, 2.72, z, { power: dark ? 0.55 : 0.3, colour: 0xf2f6ff, reach: 9 })
    return k
  }

  // ---------------------------------------------------------------- the platform and its roof
  const open = outside(heap(seed)), long = z1 - z0, mid = (z0 + z1) / 2
  parts.platformEdge(open, { x: edge, side: -1, z0, z1, wide: 0.86, line: 'yellow', lineAt: 0.62, lineWide: 0.11, material: stuff.deck, stone: 0xf2f2ee, size: 3.1, below: 0x6a645a })
  open.box(stuff.deck, (edge + 0.86 + back) / 2, -0.06, mid, back - edge - 0.86, 0.12, long, { size: 5.3, cut: phone ? 2 : 1 })
  open.box(stuff.deck, (back + house.x0) / 2, -0.06, (house.z0 + house.z1) / 2, house.x0 - back, 0.12, house.z1 - house.z0, { size: 5.3, cut: phone ? 2 : 1, colour: 0xf4f0ec })
  open.box(stuff.concrete, back, -0.49, mid, 0.14, 1.02, long, { size: 3, cut: 3, colour: 0xd8d4cc })
  for (const z of [z0, z1]) open.box(stuff.concrete, (edge + back) / 2 + 0.2, -0.62, z, back - edge - 0.4, 1, 0.12, { size: 3 })
  plan.floor((edge + back) / 2, mid, back - edge, long)
  plan.floor((back + house.x0) / 2, (house.z0 + house.z1) / 2, house.x0 - back, house.z1 - house.z0)

  // Sheet on small beams on big beams on thin round posts.
  open.box(stuff.sheet, (roof.x0 + roof.x1) / 2, roof.y + 0.46, (roof.z0 + roof.z1) / 2, roof.x1 - roof.x0, 0.03, roof.z1 - roof.z0, { size: 4.1, cut: phone ? 2.4 : 1.3 })
  for (const x of [roof.x0, roof.x1]) open.box(m.gloss, x, roof.y + 0.42, (roof.z0 + roof.z1) / 2, 0.05, 0.14, roof.z1 - roof.z0, { colour: 0x93a2a2, cut: 3 })
  for (const z of posts) {
    const beam = { colour: 0x8b9da0, cut: phone ? 3 : 1.5 }
    open.box(m.gloss, 1, roof.y + 0.15, z, 10.4, 0.26, 0.05, beam).box(m.gloss, 1, roof.y + 0.02, z, 10.4, 0.035, 0.17, beam).box(m.gloss, 1, roof.y + 0.3, z, 10.4, 0.035, 0.17, beam)
    for (const [x, y] of [[-3.6, -1.15], [5.35, 0]]) {
      open.rod(m.gloss, x, y, z, x, roof.y, z, 0.14, { colour: x < 0 ? 0xc6cac9 : 0xa9b4b8, sides: phone ? 10 : 18, caps: false })
      open.box(m.gloss, x, roof.y - 0.015, z, 0.42, 0.03, 0.42, { colour: 0x8b9da0 })
      if (x > 0) open.rod(m.rough, x, 0, z, x, 0.025, z, 0.2, { colour: 0x77756f })
    }
    plan.round(5.35, z, 0.16, { h: 3.4, clear: true })
  }
  for (const x of [-4, -2, 0, 2, 4, 6]) open.box(m.gloss, x, roof.y + 0.38, (roof.z0 + roof.z1) / 2, 0.07, 0.12, roof.z1 - roof.z0, { colour: 0x7f9194, cut: phone ? 3 : 1.5 })
  // Lamps on the posts: bundles of red tubes under a white globe, once new and smart.
  for (const z of posts) {
    const lit = globes.includes(z)
    for (const s of [-1, 1]) {
      open.rod(m.gloss, 5.35, 2.62, z, 5.35, 2.62, z + s * 0.3, 0.014, { colour: 0xbfc4c4, sides: 6 })
      for (const [a, b, y] of [[0, 0.24, 0], [0.075, 0.33, -0.05], [-0.075, 0.33, 0.04]]) {
        open.rod(m.gloss, 5.35 + a, 2.2 + y, z + s * b, 5.35 + a, 2.56 + y, z + s * b, 0.036, { colour: 0xbe2028, sides: 8 })
        open.rod(m.gloss, 5.35 + a, 2.56 + y, z + s * b, 5.35 + a, 2.63 + y, z + s * b, 0.03, { colour: 0xe6e4de, sides: 8 })
      }
      if (lit) open.add(m.gloss, new T.SphereGeometry(0.115, phone ? 8 : 14, phone ? 6 : 10), 5.35, 2.78, z + s * 0.28, { colour: 0xf2efe6, glow: dark ? 2.6 : 0 })
    }
  }
  await rest(0.3)

  // Beside the platform: a strip of earth with plants behind a fence of bent white tubes,
  // and the wall of the yard.
  const roll = dice(33), rounded = (w, h, r, n) => {
    const p = []
    for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 1], [r - w / 2, r - h / 2, 2], [w / 2 - r, r - h / 2, 3]]) for (let i = 0; i <= n; i++) p.push(new T.Vector3(cx + r * cos((a + i / n) * PI / 2), cy + r * sin((a + i / n) * PI / 2), 0))
    return new T.CatmullRomCurve3(p, true, 'catmullrom', 0.1)
  }
  const pane = 1.36, big = new T.TubeGeometry(rounded(pane - 0.1, 0.82, 0.16, 2), phone ? 16 : 34, 0.021, phone ? 4 : 6, true), small = new T.TubeGeometry(rounded(pane - 0.46, 0.44, 0.1, 2), phone ? 12 : 26, 0.015, phone ? 4 : 5, true)
  function fence(k, xa, za, xb, zb, y = 0) {
    const l = hypot(xb - xa, zb - za), n = max(1, Math.round(l / pane))
    k.into(xa, y, za, atan2(-(zb - za), xb - xa))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n
      k.add(m.gloss, big.clone(), x, 0.56, 0, { colour: 0xdedfda }).add(m.gloss, small.clone(), x, 0.56, 0, { colour: 0xd3d4cf })
      if (!phone) for (let q = 1; q < 6; q++) k.rod(m.gloss, x - 0.42 + q * 0.14, 0.35, 0, x - 0.42 + q * 0.14, 0.77, 0, 0.004, { colour: 0xb9bab4, sides: 4, caps: false })
      for (const s of [-1, 1]) k.rod(m.gloss, x + s * 0.38, -0.02, 0, x + s * 0.38, 0.16, 0, 0.018, { colour: 0xdedfda, sides: 6, caps: false }).rod(m.gloss, x + s * 0.32, 0.56, 0, x + s * 0.62, 0.56, 0, 0.012, { colour: 0xdedfda, sides: 5, caps: false })
    }
    k.out()
    plan.fence(xa, za, xb, zb, { y, h: 1, thick: 0.14, clear: true })
  }
  const side = outside(heap(seed)), gardens = [[z0, house.z0], [house.z1, z1]]
  for (const [a, b] of gardens) {
    fence(side, back - 0.08, a, back - 0.08, b)
    side.box(m.rough, 7.6, -0.2, (a + b) / 2, 3.2, 0.2, b - a, { colour: bare ? snow : 0x8a7660, size: 1.3, cut: 1.5 })
  }
  for (const [a, b] of [[-62, house.z0], [house.z1, z1]]) {
    side.box(stuff.concrete, 9.2, 0.62, (a + b) / 2, 0.2, 2.9, b - a, { size: 3, cut: phone ? 3 : 1.5, colour: 0xf0e8da })
    side.box(stuff.concrete, 9.2, 2.1, (a + b) / 2, 0.32, 0.09, b - a, { size: 3, cut: 3, colour: 0xe2dacb })
    if (bare) side.box(m.rough, 9.2, 2.17, (a + b) / 2, 0.28, 0.06, b - a - 0.1, { cut: 3, colour: snow })
  }
  for (const z of [z0, z1]) parts.barrier(side, { from: [edge + 0.25, z + (z < 0 ? 0.2 : -0.2)], to: [back - 0.1, z + (z < 0 ? 0.2 : -0.2)], colour: 0xdedfda })
  side.box(m.gloss, 9.04, 1.05, -17.2, 0.16, 0.5, 0.38, { colour: 0xb3202c, cut: 1 }).box(m.gloss, 9.03, 1.3, -19.6, 0.14, 0.62, 0.44, { colour: 0x6b7076, cut: 1 })
  for (const [a, b] of gardens) for (let z = a + 1.4; z < b - 1; z += 1.3 + roll() * (phone ? 5 : 2.6)) {
    const s = 0.34 + roll() * 0.5, x = 6.7 + roll() * 1.7
    if (!bare) side.add(stuff.leaves, crown(roll, phone ? 7 : 15, [s, s * 0.8, s], s * 0.5), x, -0.1 + s * 0.55, z, { colour: [0xd6e4b4, 0xbcd2a0, 0xe6ecc0][(roll() * 3) | 0] })
    else for (let i = 0; i < 6; i++) side.rod(m.rough, x, -0.1, z, x + (roll() - 0.5) * s * 1.4, s * (0.6 + roll() * 0.6), z + (roll() - 0.5) * s * 1.4, 0.008, { colour: 0x77695a, sides: 4, caps: false, r1: 0.003 })
  }
  for (const [x, z, h] of [[7.6, -24, 5.6], [7.8, -40, 6.4], [7.5, 21, 5.2], [7.8, 37, 6]]) tree(side, stuff, m, roll, x, -0.1, z, h, { bare, phone, wide: 0.27, green: 0xdfe8c4 })
  await rest(0.42)

  // ---------------------------------------------------------------- the house, outside
  const walls = outside(heap(seed)), slab = 2.4
  // Tuff up to the windows, a strip of windows under the roof. face: 1 looks to +x or +z.
  function wall(k, along, at, a, b, face, { foot = 0, panes = true, louvre = -1, thick = 0.24, both = false } = {}) {
    const l = b - a, c = (a + b) / 2, h = house.high - foot, put = (mat, y, w, hh, d, more) => (along === 'z' ? k.box(mat, at - face * d.off, y, c + (d.at ?? 0), w, hh, d.l ?? l, more) : k.box(mat, c + (d.at ?? 0), y, at - face * d.off, d.l ?? l, hh, w, more))
    put(stuff.tuff, foot + h / 2, thick, h, { off: thick / 2 }, { size: slab, cut: phone ? 2 : 1 })
    if (foot < 0) put(stuff.concrete, foot + 0.19, 0.05, 0.4, { off: -0.02 }, { size: 3, cut: 2, colour: 0xb7b2a8 })
    if (!panes) return
    const n = max(1, Math.round(l / 1.3)), w = l / n
    for (let i = 0; i < n; i++) {
      const where = { l: w - 0.09, at: -l / 2 + (i + 0.5) * w }
      // At night somebody still works behind a few of them.
      const lit = dark && !both && i !== louvre && (i * 3 + n) % 5 < 2
      if (lit) put(m.gloss, 2.72, 0.02, 0.76, { off: 0.1, ...where }, { colour: i % 2 ? 0xe8bf7c : 0xdcc294, glow: 0.3, cut: 1 })
      else if (i === louvre) for (let q = 0; q < 9; q++) put(m.gloss, 2.42 + q * 0.075, 0.07, 0.05, { off: 0.09, ...where }, { colour: 0xd2d3cf })
      else put(stuff.pane, 2.72, 0.02, 0.76, { off: 0.1, ...where }, { colour: [0x5b6264, 0x687072, 0x545a5c][(i * 7 + (n % 5)) % 3], cut: 1 })
      // Behind some of them hangs a curtain that has gone grey.
      if (!phone && !both && !lit && i !== louvre && (i * 5 + n) % 4 === 1) for (let q = 0; q < 7; q++) put(m.matt, 2.7, 0.012 + 0.012 * (q % 2), 0.7, { off: 0.074, l: (w - 0.1) / 7, at: where.at + ((q - 3) * (w - 0.1)) / 7 }, { colour: q % 2 ? 0x959895 : 0xa1a39e })
      for (const y of [2.34, 3.1]) put(m.gloss, y, both ? 0.24 : 0.09, 0.07, { off: both ? 0.12 : 0.07, ...where, l: w }, { colour: white })
    }
    for (let i = 0; i <= n; i++) put(m.gloss, 2.72, both ? 0.22 : 0.09, 0.8, { off: both ? 0.12 : 0.07, l: 0.08, at: -l / 2 + (i * l) / n }, { colour: white })
  }
  wall(walls, 'z', house.x0, house.z0, fronts[0][0], -1, { louvre: 1 })
  wall(walls, 'z', house.x0, fronts[1][1], house.z1, -1, { louvre: 1 })
  walls.box(stuff.tuff, house.x0 + 0.2, house.y / 2, -0.8, 0.4, house.y, 0.8, { size: slab })
  wall(walls, 'x', house.z0, house.x0, house.x1, -1, { foot: street })
  wall(walls, 'x', house.z1, house.x0, house.x1, 1, { foot: street })
  const recess = { z0: -3, z1: 8 }
  wall(walls, 'z', house.x1, house.z0, recess.z0, 1, { foot: street })
  wall(walls, 'z', house.x1, recess.z1, house.z1, 1, { foot: street })
  wall(walls, 'x', recess.z0, room.x1, house.x1 - 0.24, 1, { panes: false })
  wall(walls, 'x', recess.z1, room.x1, house.x1 - 0.24, -1, { panes: false })
  for (const z of [recess.z0 - 0.12, recess.z1 + 0.12]) walls.box(stuff.concrete, (room.x1 + house.x1) / 2, 2.72, z, house.x1 - room.x1, 0.86, 0.2, { size: 3 })
  walls.box(stuff.tuff, 21.7, 1.55, 2.5, 0.52, 3.2, 0.52, { size: slab, cut: 0.8 })
  plan.wall(21.7, 2.5, 0.52, 0.52)
  for (const [a, b] of [[house.z0, fronts[0][0]], [fronts[0][1], fronts[1][0]], [fronts[1][1], house.z1]]) plan.wall(house.x0 + 0.14, (a + b) / 2, 0.4, b - a, { h: 3.2 })
  for (const [a, b] of [[house.z0, recess.z0], [recess.z1, house.z1]]) plan.wall(house.x1 - 0.12, (a + b) / 2, 0.3, b - a, { y: street, h: 4 })
  for (const z of [recess.z0 - 0.12, recess.z1 + 0.12]) plan.wall((room.x1 + house.x1) / 2, z, house.x1 - room.x1, 0.26, { h: 3.2 })
  // The wide roof: a thick white slab, and the ends of its beams under it.
  const rx = (7.6 + 23.6) / 2, rz = (house.z0 + house.z1) / 2, cast = { size: 3.4, colour: 0xfff8ea, cut: phone ? 2 : 1 }
  walls.box(stuff.concrete, rx, (house.y + house.top) / 2, rz, 16, house.top - house.y, 30, cast)
  walls.box(m.gloss, rx, house.top + 0.03, rz, 16.1, 0.05, 30.1, { colour: 0x6a645c, cut: 3 })
  if (bare) walls.box(m.rough, rx, house.top + 0.1, rz, 15.9, 0.1, 29.9, { colour: snow, cut: 4, soft: 0.03 }).box(m.rough, (roof.x0 + roof.x1) / 2, roof.y + 0.53, (roof.z0 + roof.z1) / 2, roof.x1 - roof.x0 - 0.1, 0.09, roof.z1 - roof.z0 - 0.1, { colour: snow, cut: 5 })
  // Its underside has no marks of rain.
  walls.box(m.rough, rx, house.y - 0.012, rz, 15.9, 0.022, 29.9, { colour: 0xcac4b8, cut: phone ? 2 : 1 })
  for (let z = -13; z <= 14.1; z += 4.5) for (const [x, w] of [[8.3, 1.4], [22.7, 1.5]]) walls.box(stuff.concrete, x, house.y - 0.2, z, w, 0.42, 0.44, { ...cast, colour: 0xf4eede })
  // An air conditioner that nobody has washed.
  walls.box(m.gloss, 22.2, 2.62, -4.1, 0.5, 0.46, 0.66, { colour: 0xc2b489, cut: 1 }).box(m.gloss, 22.46, 2.62, -4.02, 0.012, 0.36, 0.42, { colour: 0x6d6752 })
  await rest(0.5)

  // Glass in white frames. The leaves in the middle stand open all day.
  function front(k, at, a, b, n, opened, turn) {
    const w = (b - a) / n, frame = { colour: white, cut: 1.2 }
    for (const y of [0.05, 2.3, 3.1]) {
      const list = y < 1 ? Array.from({ length: n }, (_, i) => i).filter((i) => !opened.includes(i)).map((i) => [a + i * w, a + (i + 1) * w]) : [[a, b]]
      for (const [p, q] of list) k.box(m.gloss, at, y, (p + q) / 2, 0.09, y < 1 ? 0.1 : 0.08, q - p, frame)
    }
    for (let i = 0; i <= n; i++) k.box(m.gloss, at, 1.56, a + i * w, 0.09, 3.12, 0.065, frame)
    k.box(m.glass, at, 2.7, (a + b) / 2, 0.01, 0.74, b - a, { cut: 2 })
    for (let i = 0; i < n; i++) {
      const c = a + (i + 0.5) * w
      if (opened.includes(i)) {
        // Turned on its hinge at the outer post.
        const first = !opened.includes(i - 1), hinge = first ? a + i * w : a + (i + 1) * w, l = w - 0.06
        k.into(at, 0, hinge, turn > 0 ? 0 : PI)
        k.box(m.glass, l / 2, 1.16, 0, l, 2.1, 0.01, { cut: 2 })
        for (const y of [0.09, 2.2]) k.box(m.gloss, l / 2, y, 0, l, 0.12, 0.045, frame)
        for (const x of [0.03, l - 0.03]) k.box(m.gloss, x, 1.15, 0, 0.055, 2.2, 0.045, frame)
        k.rod(m.metal, l - 0.1, 0.85, 0.06, l - 0.1, 1.35, 0.06, 0.014, { colour: 0xb7bab8, sides: 6 })
        k.out()
        plan.fence(at, hinge, at + turn * l, hinge, { h: 2.2, thick: 0.08, clear: true })
      } else {
        k.box(m.glass, at, 1.2, c, 0.01, 2.14, w, { cut: 2 })
        for (const s of [-1, 1]) k.box(m.gloss, at, 1.2, c + s * (w / 2 - 0.06), 0.045, 2.14, 0.05, frame)
        k.box(m.gloss, at + 0.012, 1.02, c, 0.03, 0.05, w - 0.16, { colour: 0xb3202c, cut: 1.2 })
        plan.wall(at, c, 0.12, w, { h: 3, clear: true })
      }
    }
  }
  const inner = within(heap(seed))
  for (const [a, b, opened] of fronts) front(inner, house.x0 + 0.12, a, b, 5, opened, -1)
  front(inner, room.x1, recess.z0, recess.z1, 10, [4, 5], 1)

  // ---------------------------------------------------------------- the house, inside
  const cx = (house.x0 + room.x1) / 2, cz = (room.z0 + room.z1) / 2, rw = room.x1 - house.x0, rd = room.z1 - room.z0
  inner.box(stuff.worn, (house.x0 + room.x1) / 2, -0.06, cz, room.x1 - house.x0, 0.12, rd, { size: 1.7, cut: phone ? 2 : 0.9 })
  inner.box(stuff.terrazzo, (room.x1 + house.x1 + 0.1) / 2, -0.06, (recess.z0 + recess.z1) / 2, house.x1 - room.x1 + 0.1, 0.12, recess.z1 - recess.z0, { size: 1.7, cut: phone ? 2 : 0.9 })
  plan.floor((house.x0 + room.x1) / 2, cz, room.x1 - house.x0 + 0.3, rd)
  plan.floor((room.x1 + 22.4) / 2, (recess.z0 + recess.z1) / 2, 22.4 - room.x1 + 0.2, recess.z1 - recess.z0)
  wall(inner, 'x', room.z0, house.x0 + 0.24, room.x1, 1, {})
  wall(inner, 'x', room.z1, house.x0 + 0.24, room.x1, -1, {})
  wall(inner, 'z', room.x1, room.z0, recess.z0, -1, {})
  for (const z of [room.z0, room.z1]) plan.wall(cx, z + (z < 0 ? -0.12 : 0.12), rw, 0.26, { h: 3.2 })
  plan.wall(room.x1 + 0.1, (room.z0 + recess.z0) / 2, 0.24, recess.z0 - room.z0, { h: 3.2 })
  // Doors that only the staff uses.
  inner.box(m.gloss, 16.6, 1.04, room.z1 - 0.015, 0.92, 2.08, 0.05, { colour: 0xe2e0d8, cut: 1 }).box(stuff.pane, 16.6, 1.38, room.z1 - 0.045, 0.6, 1, 0.02, { colour: 0x4a5357, cut: 1 })
  for (const y of [1.21, 1.55]) inner.box(m.gloss, 16.6, y, room.z1 - 0.06, 0.6, 0.03, 0.02, { colour: 0xe2e0d8 })
  inner.box(m.gloss, 16.6, 1.38, room.z1 - 0.06, 0.03, 1, 0.02, { colour: 0xe2e0d8 })
  inner.box(m.gloss, 12, 1.04, room.z0 + 0.015, 0.92, 2.08, 0.05, { colour: 0x8b8f90, cut: 1 })
  // White ceiling: two beams that meet over the pillar, mouldings round four fields.
  const px = 14.3, pz = 0.4, cream = { colour: 0xf4f1ea, cut: phone ? 2 : 1 }
  inner.box(m.matt, cx, house.y - 0.02, cz, rw, 0.03, rd, { ...cream, cut: phone ? 1.6 : 0.7 })
  inner.box(m.matt, px, house.y - 0.17, cz, 0.42, 0.3, rd, cream).box(m.matt, cx, house.y - 0.17, pz, rw, 0.3, 0.42, cream)
  // Their outline: a small step, a hollow, a step.
  const cornice = [[0, 0.3], [0.03, 0.3], [0.035, 0.24], [0.06, 0.225], [0.075, 0.16], [0.12, 0.1], [0.19, 0.07], [0.2, 0.045], [0.24, 0.04], [0.25, 0]]
  for (const [xa, xb] of [[house.x0 + 0.2, px - 0.21], [px + 0.21, room.x1 - 0.06]]) for (const [za, zb] of [[room.z0, pz - 0.21], [pz + 0.21, room.z1]]) {
    const top = house.y - 0.035, corners = [[xa, za, 1, 1], [xb, za, -1, 1], [xb, zb, -1, -1], [xa, zb, 1, -1]]
    corners.forEach(([x, z, i, j], q) => {
      const [x1, z1, i1, j1] = corners[(q + 1) % 4], nx = q === 1 ? -1 : q === 3 ? 1 : 0, nz = q === 0 ? 1 : q === 2 ? -1 : 0, long = hypot(x1 - x, z1 - z)
      for (let n = 0; n + 1 < cornice.length; n++) {
        const [a0, d0] = cornice[n], [a1, d1] = cornice[n + 1], l = hypot(a1 - a0, d1 - d0), side = (d0 - d1) / l, down = -(a1 - a0) / l
        inner.add(m.matt, sheet(max(1, Math.round(long / (phone ? 2.4 : 1.2))), 1, (u, v) => {
          const out = a0 + (a1 - a0) * v, deep = d0 + (d1 - d0) * v
          return [x + i * out + (x1 + i1 * out - x - i * out) * u, top - deep, z + j * out + (z1 + j1 * out - z - j * out) * u, nx * side, down, nz * side, u, v]
        }), 0, 0, 0, { colour: 0xf4f1ea })
      }
    })
  }
  inner.box(stuff.tuff, px, 1.42, pz, 0.5, 2.84, 0.5, { size: slab, cut: 0.7 }).box(stuff.concrete, px, 0.09, pz, 0.54, 0.18, 0.54, { colour: 0xb7b2a8 })
  plan.wall(px, pz, 0.52, 0.52)
  for (const [x, z] of bulbs) {
    inner.rod(m.gloss, x, house.y - 0.03, z, x, house.y - 0.12, z, 0.035, { colour: 0xf0eee8, sides: 8 })
    // A lamp of bent glass tube, three turns.
    const turns = new T.CatmullRomCurve3(Array.from({ length: 19 }, (_, i) => new T.Vector3(cos(i) * 0.03, -i * 0.0062, sin(i) * 0.03)))
    inner.add(m.gloss, new T.TubeGeometry(turns, phone ? 18 : 34, 0.0095, 5), x, house.y - 0.13, z, { colour: 0xffffff, glow: 3 })
  }
  await rest(0.6)

  // The row of gates: the way in with three-armed bars, the booth, the pillar, the way out.
  const things = within(heap(seed)), red = { colour: 0xc0242c, h: 1 }
  parts.gates(things, { x: px, z: -1.75, yaw: -PI / 2, count: 3, kind: 'tripod' })
  parts.gates(things, { x: px, z: 3.6, yaw: PI / 2, count: 3, kind: 'white' })
  const by = [px - 0.35, 1.36], { seat } = parts.booth(things, { x: by[0], z: by[1], yaw: -PI / 2, kind: 'slats' })
  // Its round red front.
  // Sheet metal in thirteen waves.
  const ribs = 13
  things.add(m.gloss, sheet(phone ? 39 : 104, 1, (u, v) => {
    const a = PI * u, q = u * PI * 2 * ribs, r = 0.6 + 0.013 * cos(q), t = a + 0.75 * sin(q)
    return [sin(a) * r * 0.62, 2.26 * v, -cos(a) * r, sin(t), 0, -cos(t), u, v]
  }), by[0] + 0.6, 0.1, by[1], { colour: 0xb9202a })
  for (const [y, h] of [[0.05, 0.1], [2.38, 0.05]]) things.add(m.gloss, new T.CylinderGeometry(0.6, 0.6, h, phone ? 14 : 28).scale(0.62, 1, 1), by[0] + 0.6, y, by[1], { colour: 0x1f2022 })
  plan.wall(by[0] + 0.8, by[1], 0.5, 1.1, { clear: true })
  parts.barrier(things, { from: [px, room.z0 + 0.06], to: [px, -3.4], ...red })
  parts.barrier(things, { from: [px, 5.25], to: [px, room.z1 - 0.1], ...red })
  parts.barrier(things, { from: [px + 0.45, 0.4], to: [room.x1 - 2.1, 0.4], ...red })
  parts.barrier(things, { from: [px - 3.6, 6.9], to: [px - 0.2, 6.9], ...red })
  things.box(stuff.inlay, px + 1.05, -0.03, -1.75, 0.1, 0.062, 2.9, { size: 1.7, colour: 0xf2c21c })
  // The sun in the floor.
  const star = (r0, r1, n, turn = 0) => plate(Array.from({ length: n * 2 }, (_, i) => [(i % 2 ? r0 : r1) * sin((i / n) * PI + turn), (i % 2 ? r0 : r1) * cos((i / n) * PI + turn)]), [], 0.5)
  const lay = { rx: -PI / 2, size: 1.7 }
  things.add(stuff.inlay, star(0.5, 1.05, 8), 11.5, 0.004, 4, { ...lay, colour: 0xb85a4a })
  things.add(stuff.inlay, star(0.33, 0.35, 8, PI / 16), 11.5, 0.006, 4, { ...lay, colour: 0xf4ecd8 })
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4, kite = plate([[0, 0.46], [0.075, 0.64], [0, 0.86], [-0.075, 0.64]], [], 0.5)
    things.into(11.5, 0.006, 4, a).add(stuff.inlay, kite, 0, 0, 0, { ...lay, colour: 0xf4ecd8 }).out()
  }
  parts.clock(things, { x: 9.42, y: 2.62, z: -0.8, yaw: PI / 2, dir: 1, h: 0.15, second: false, colour: 0xeaf4ff })
  parts.plate(things, { x: px, y: 2.42, z: pz - 0.27, yaw: 0, kind: 'exit', glow: 0.5, both: true })
  for (const z of [5.9, 6.7]) parts.vending(things, { x: 19.05, z, yaw: -PI / 2, kind: 'orange' })
  parts.bin(things, { x: 18.9, z: -3.5, kind: 'steel' })
  parts.poster(things, { x: 11.2, y: 1.45, z: room.z1 - 0.01, yaw: 0, w: 0.8, h: 1.15, kind: 1 })
  parts.camera(things, { x: 9.5, y: 2.85, z: 7.6, yaw: 0.5 })
  await rest(0.68)

  // ---------------------------------------------------------------- things on the platform
  const items = outside(heap(seed)), seats = []
  for (const z of phone ? [-10, 9.2] : [-28, -10, -7.9, 9.2, 26]) seats.push(...parts.bench(items, { x: 5.35 + (abs(z) < 12 ? 1 : -0.75), z, yaw: -PI / 2, kind: 'red', w: 1.7 }).seats)
  // The cat that lives here, asleep on the second bench.
  const [catX, catZ] = [6.36, -7.5], fur = { colour: 0x17161a }
  for (const [x, y, z, a, b, c] of [[0, 0.09, 0, 0.13, 0.085, 0.19], [0.05, 0.1, 0.1, 0.1, 0.08, 0.11], [-0.05, 0.08, -0.14, 0.09, 0.07, 0.1], [-0.09, 0.09, 0.14, 0.062, 0.055, 0.065]]) items.add(m.matt, new T.SphereGeometry(1, 14, 10), catX + x, 0.47 + y, catZ + z, { s: [a, b, c], ...fur })
  for (const s of [-1, 1]) items.add(m.matt, new T.ConeGeometry(0.02, 0.045, 6), catX - 0.09 + s * 0.03, 0.62, catZ + 0.15, fur)
  items.add(m.matt, new T.TorusGeometry(0.17, 0.02, 6, 18, 3.4).rotateX(PI / 2), catX - 0.01, 0.5, catZ, { ...fur, ry: 1.9 })
  for (const z of [-21, 15]) parts.hanging(items, { x: 3.6, y: 2.98, z, yaw: 0, w: 1.3, h: 0.42, lines: 'exit', hang: 0.31, glow: dark ? 0.9 : 0.5, colour: 0xa9b0b0 })
  parts.clock(items, { x: 3.4, y: 3.12, z: 40, yaw: 0, dir: 1, h: 0.17, hang: 0.24 })
  parts.camera(items, { x: 5.1, y: 3.25, z: -13.9, yaw: 0 })
  for (const z of [-15, 13.4]) parts.bin(items, { x: 6.35, z, kind: 'dark' })

  // The name of the station on a frame of wire over the far wall, and the line under it.
  const far = -5.58, za = -9, zb = -3
  for (const z of [za, zb]) items.rod(m.gloss, far - 0.1, 1.4, z, far - 0.1, 2.52, z, 0.025, { colour: 0x8f8a80, sides: 6 })
  for (const y of [1.56, 2.5]) items.rod(m.gloss, far - 0.1, y, za, far - 0.1, y, zb, 0.02, { colour: 0x8f8a80, sides: 6 })
  if (!phone) {
    for (let z = za + 0.12; z < zb; z += 0.12) items.rod(m.gloss, far - 0.1, 1.56, z, far - 0.1, 2.5, z, 0.0035, { colour: 0x7d786e, sides: 3, caps: false })
    for (let y = 1.68; y < 2.5; y += 0.12) items.rod(m.gloss, far - 0.1, y, za, far - 0.1, y, zb, 0.0035, { colour: 0x7d786e, sides: 3, caps: false })
  }
  ;[...'ՉԱՐԲԱԽ'].forEach((c, i) => parts.letters(items, { text: c, x: far - 0.09, y: 1.77, z: zb - 0.5 - i, yaw: PI / 2, h: 0.5, deep: 0.03, look: 'charbakh', colour: 0x4a3328, material: m.gloss }))
  const names = ['ՇԵՆԳԱՎԻԹ', 'ԳՈՐԾԱՐԱՆԱՅԻՆ', 'ՍԱՍՈՒՆՑԻ ԴԱՎԻԹ', 'ԶՈՐԱՎԱՐ ԱՆԴՐԱՆԻԿ', 'ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ', 'ԵՐԻՏԱՍԱՐԴԱԿԱՆ', 'ՄԱՐՇԱԼ ԲԱՂՐԱՄՅԱՆ', 'ԲԱՐԵԿԱՄՈՒԹՅՈՒՆ']
  parts.board(items, { x: far, y: 0.86, z: -6.2, yaw: PI / 2, w: 5.2, h: 0.32, off: 0.03, key: 'route', dots: 210, draw: (g, W, H) => {
    g.fillStyle = '#8a7f6e'
    g.fillRect(-9, -9, W + 18, H + 18)
    for (const [o, tone] of [[0, '#a3222e'], [4, '#dfe0da']]) {
      g.fillStyle = tone
      g.beginPath()
      for (const [x, y] of [[o * 1.4, H / 2], [16 + o / 2, o], [W - 16 - o / 2, o], [W - o * 1.4, H / 2], [W - 16 - o / 2, H - o], [16 + o / 2, H - o]]) g.lineTo(x, y)
      g.fill()
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    names.forEach((q, i) => {
      const w = (W - 44) / names.length, x = 22 + w * (i + 0.5), words = q.split(' ')
      g.fillStyle = '#30353a'
      g.font = '700 5.4px "Noto Sans Armenian",sans-serif'
      words.forEach((t, n) => g.fillText(t, x, H / 2 + (n - (words.length - 1) / 2) * 7, w - 4))
      if (i) g.fillRect(x - w / 2 - 0.4, 5, 0.8, H - 10)
    })
  } })
  parts.board(items, { x: far, y: 1.22, z: -4.35, yaw: PI / 2, w: 0.62, h: 0.28, off: 0.03, key: 'here', dots: 300, draw: (g, W, H) => {
    g.fillStyle = '#a3222e'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#dfe0da'
    g.fillRect(4, 4, W - 8, H - 8)
    write(g, W, H, [['ՉԱՐԲԱԽ', 0.34, '#30353a', 700]])
  } })
  await rest(0.76)

  // ---------------------------------------------------------------- the street side
  const yard = outside(heap(seed))
  parts.stairs(yard, { x: 24.12, z: 2.5, y: street, yaw: -PI / 2, w: 11, rise: -street, step: 0.15, deep: 0.36, material: stuff.concrete, colour: 0xb9b4aa, nose: 0xa8a297, size: 3, rails: null })
  // The top step, from the threshold to the stairs.
  yard.box(stuff.concrete, 22.22, street / 2 - 0.002, 2.5, 0.24, -street, 11, { size: 3, colour: 0xb9b4aa, cut: 1 })
  for (const z of [-3.35, 8.35]) {
    yard.box(stuff.terrazzo, 23.2, street + 0.62, z, 2.2, 1.26, 0.6, { size: 1.7, colour: 0xb4b0aa, cut: 1 }).box(stuff.terrazzo, 23.2, street + 1.27, z, 2.3, 0.07, 0.7, { size: 1.7, colour: 0xdcd8d0 })
    plan.wall(23.2, z, 2.2, 0.6, { y: street, h: 1.6, clear: true })
  }
  // Asphalt. Where the shadow of the roofs ends, the mesh is cut, so the edge stays sharp.
  const reach = (y) => ((y - street) * 0.78) / 0.62, shadeOf = house.top + 0.05, ends = [house.z0 - 1.5, house.z1 + 1.5], lineA = 23.65 + reach(shadeOf), lineB = 9.36 + reach(2.14)
  const xs = [house.x1, 24, 26, 28, lineA, 32, 35, 39, 44, 50, 58], fields = [[9.3, lineB, 52], [lineB, house.x1 + 0.02, 52]]
  for (let i = 0; i + 1 < xs.length; i++) yard.add(stuff.asphalt, flat([xs[i], street, ends[1]], [xs[i + 1], street, ends[1]], [xs[i], street, ends[0]], { fine: 1.6, size: 5.3, from: [xs[i], 0] }), 0, 0, 0, { colour: 0xa3a09a })
  for (const s of [-1, 1]) for (const [a, b, w] of [...fields, [house.x1, 58, 52]]) {
    const [p, q] = s > 0 ? [w, ends[1]] : [ends[0], -64]
    yard.add(stuff.asphalt, flat([a, street, p], [b, street, p], [a, street, q], { fine: 3, size: 5.3, from: [a, 0] }), 0, 0, 0, { colour: bare ? 0xf4f7fb : s > 0 ? 0xa3a09a : 0xa89c8a })
  }
  // A strip of concrete along both ends of the house keeps the rain away from its feet.
  for (const z of [house.z0 - 0.75, house.z1 + 0.75]) yard.box(stuff.concrete, (9.3 + house.x1) / 2, street - 0.04, z, house.x1 - 9.3, 0.12, 1.52, { size: 3, cut: 1, colour: 0xb4aea4 })
  plan.floor(27.3, 0, 10.4, 26, street)
  // White barriers end the part you can walk on.
  fence(yard, 32, 11.6, 32, -9.5, street)
  fence(yard, 22.4, 12.6, 31.4, 12.6, street)
  plan.wall(27, -12.7, 11, 0.3, { y: street, h: 1.2, clear: true })
  plan.wall(32.2, 0, 0.3, 26, { y: street, h: 1.2, clear: true })
  if (bare) {
    // Snow that was pushed aside: against the fences and at the foot of the house.
    const heaps = [[31.3, 11.2, 0.9, 0.7], [30.9, 6.4, 0.5, 1.5], [31.2, 1.4, 0.55, 2], [31.3, -5.2, 0.5, 1.7], [30.6, -11.9, 1.5, 0.55], [27.2, -12.1, 2, 0.5], [23.6, -11.6, 1, 0.9], [22.7, -8.4, 0.5, 1.6], [24.4, 11.9, 1.9, 0.5], [28.4, 12, 1.7, 0.5], [22.7, 10.9, 0.5, 1.4]]
    // Each heap is one soft lump with an uneven edge and an uneven back.
    for (const [x, z, w, d] of heaps) {
      const [a, b, c] = [roll() * 6, roll() * 6, roll() * 6], high = 0.2 + roll() * 0.12, edge = (t) => 0.86 + 0.1 * sin(2 * t + a) + 0.08 * sin(3 * t + b) + 0.05 * sin(7 * t + c)
      const top = (t, r) => high * (1 - r * r) ** 1.4 * (0.75 + 0.25 * sin(r * cos(t) * w * 4 + a) * cos(r * sin(t) * d * 4 + b))
      yard.add(m.rough, sheet(phone ? 14 : 30, phone ? 3 : 7, (u, v) => {
        const t = u * PI * 2, r = edge(t) * v, nx = (cos(t) * high * 2.2 * v) / w, nz = (sin(t) * high * 2.2 * v) / d, l = hypot(nx, 1, nz)
        return [cos(t) * r * w, top(t, v), sin(t) * r * d, nx / l, 1 / l, nz / l, u * 4, v]
      }), x, street + 0.005, z, { colour: snow })
    }
    yard.box(m.rough, 34, street + 1.35, 21, 22, 0.07, 0.4, { colour: snow, cut: 3 })
  }
  // Two lamps, so nobody has to look for the door in the dark.
  for (const [x, z] of poles) {
    yard.rod(m.gloss, x, street, z, x, 3.35, z, 0.05, { colour: 0x8b9294, sides: 8 }).rod(m.gloss, x, 3.33, z, x - 0.62, 3.46, z, 0.026, { colour: 0x8b9294, sides: 6 })
    yard.box(m.gloss, x - 0.66, 3.45, z, 0.42, 0.08, 0.2, { colour: 0x6d7476, soft: 0.02 }).box(m.gloss, x - 0.66, 3.4, z, 0.34, 0.03, 0.15, { colour: 0xf2ecdc, glow: dark ? 2.6 : 0 })
    plan.round(x, z, 0.1, { y: street, h: 3.5, clear: true })
  }
  for (const [x, z] of sideLamps) {
    const s = Math.sign(z)
    yard.box(m.gloss, x, 2.02, z + s * 0.035, 0.2, 0.2, 0.07, { colour: 0x6d7476, soft: 0.02 }).add(m.gloss, new T.SphereGeometry(0.085, phone ? 8 : 14, phone ? 6 : 10), x, 2.02, z + s * 0.12, { colour: 0xf2ecdc, glow: dark ? 2.4 : 0 })
  }
  // The low wall of tuff, plant beds with kerbs, trees, the gate-keeper's hut with a red roof.
  yard.box(stuff.tuff, 34, street + 0.62, 21, 22, 1.24, 0.35, { size: slab, cut: 2 }).box(stuff.concrete, 34, street + 1.28, 21, 22.1, 0.08, 0.45, { size: 3, colour: 0xc9c2b4 })
  fence(yard, 23.6, -13.4, 31.6, -13.4, street)
  yard.box(m.rough, 38, street + 0.05, -8, 5, 0.18, 24, { colour: bare ? snow : 0x747350, size: 1.4, cut: 2 })
  for (const x of [35.4, 40.6]) yard.box(stuff.concrete, x, street + 0.08, -8, 0.16, 0.24, 24.2, { size: 3, colour: 0xd8d2c6, cut: 3 })
  for (const [x, z, h] of [[38, -17, 7.6], [37.4, -9.5, 8.6], [38.4, -1.4, 7.2], [24, -22, 8.4], [33, -24, 9], [26, 26, 7.4], [42, 16, 8.6], [17, -21, 8], [15, 25, 7.4], [19, 38, 9]].filter((_, i) => !phone || i % 2 === 0)) tree(yard, stuff, m, roll, x, street, z, h, { bare, phone })
  yard.box(stuff.flats, 40, street + 1.3, 27, 7, 2.6, 5, { size: 3.1, cut: 2 })
  yard.add(m.rough, new T.ConeGeometry(5, 1.5, 4, 1).rotateY(PI / 4).scale(1.1, 1, 0.8), 40, street + 3.35, 27, { colour: 0x9a4338 })
  // The house of flats across the yard, four floors.
  const ax = 31.5, az = -47, bx = 48.5, bz = 11, l = hypot(bx - ax, bz - az), ox = 16 * ((bz - az) / l), oz = -16 * ((bx - ax) / l), tall = 13.2
  yard.add(stuff.flats, flat([ax, street, az], [bx, street, bz], [ax, street + tall, az], { fine: 4, size: [3.2, 3.3] }), 0, 0, 0, { colour: 0xd6cdc6 }).add(stuff.flats, flat([ax + ox, street, az + oz], [ax, street, az], [ax + ox, street + tall, az + oz], { fine: 4, size: [3.2, 3.3] }), 0, 0, 0, { colour: 0xd6cdc6 }).add(stuff.flats, flat([bx, street, bz], [bx + ox, street, bz + oz], [bx, street + tall, bz], { fine: 4, size: [3.2, 3.3] }), 0, 0, 0, { colour: 0xd6cdc6 })
  yard.box(stuff.concrete, (ax + bx + ox) / 2, street + tall + 0.12, (az + bz + oz) / 2, 16.6, 0.3, l + 0.6, { ry: atan2(bx - ax, bz - az), size: 3, cut: 4, colour: 0xd8d2c6 })
  // Who is at home? The painted windows are 3.2 m apart, 1.7 m above each floor.
  if (dark) {
    const ux = (bx - ax) / l, uz = (bz - az) / l
    for (let i = 0; i < 18; i++) for (let floor = 0; floor < 4; floor++) {
      const luck = roll()
      if (luck > 0.3) continue
      for (const at of luck < 0.07 ? [1.3] : [1.3, 1.9]) {
        const u = i * 3.2 + at
        yard.box(m.gloss, ax + ux * u - uz * 0.03, street + floor * 3.3 + 1.7, az + uz * u + ux * 0.03, 0.5, 1.42, 0.012, { ry: atan2(-uz, ux), colour: [0xffc272, 0xeec88c, 0xffb45a, 0xd8d2bc][(luck * 40) % 4 | 0], glow: 0.24 + luck * 0.9, cut: 2 })
      }
    }
  }
  // A mast of steel lattice behind everything.
  for (let i = 0; i < 9; i++) for (let s = 0; s < 4; s++) {
    const w = (h) => 1.5 * (1 - h / 36), [y0, y1] = [i * 3.4, (i + 1) * 3.4], c = [[1, 1], [1, -1], [-1, -1], [-1, 1]], [a, b] = [c[s], c[(s + 1) % 4]], iron = { colour: 0x8f9698, sides: 4, caps: false }
    yard.rod(m.gloss, 24 + a[0] * w(y0), street + y0, 47 + a[1] * w(y0), 24 + a[0] * w(y1), street + y1, 47 + a[1] * w(y1), 0.05, iron)
    if (!phone) yard.rod(m.gloss, 24 + a[0] * w(y0), street + y0, 47 + a[1] * w(y0), 24 + b[0] * w(y1), street + y1, 47 + b[1] * w(y1), 0.028, iron)
  }
  await rest(0.84)

  // Letters of yellow metal on the tuff.
  const brass = { yaw: PI / 2, x: house.x1, look: 'charbakh', colour: 0xf0d48e, deep: 0.03, off: 0.014, align: 'left', material: m.gloss }
  for (const [y, from, ...words] of [[1.5, -4.75, ['ԿԱՐԵՆ ԴԵՄԻՐՃՅԱՆԻ', 0.18], ['ԱՆՎԱՆ', 0.115]], [1.27, -5.25, ['ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ', 0.13]], [0.8, -4.75, ['ՉԱՐԲԱԽ', 0.34, 0.5], ['ԿԱՅԱՐԱՆ', 0.14]]]) {
    let z = from
    for (const [text, h, gap = 0.16] of words) z -= parts.letters(yard, { ...brass, text, h, gap, z, y: h < 0.16 && words.length > 1 ? y + 0.03 : y }).w + 0.2
  }
  // The old sign of the metro at the corner: a white letter in a blue square.
  const sign = [22.75, -12.3]
  yard.rod(m.gloss, sign[0], street, sign[1], sign[0], 1.86, sign[1], 0.055, { colour: 0xd9d5c6 }).box(m.gloss, sign[0], 2.28, sign[1], 0.16, 0.86, 0.86, { colour: 0x1c1e22, soft: 0.05 })
  for (const s of [-1, 1]) parts.board(yard, { x: sign[0] + s * 0.081, y: 2.28, z: sign[1], yaw: (s * PI) / 2, w: 0.78, h: 0.78, off: 0.012, key: 'square', glow: dark ? 1.1 : 0, dots: 240, draw: (g, W, H) => {
    g.fillStyle = '#1c1e22'
    g.fillRect(-9, -9, W + 18, H + 18)
    for (const [o, tone] of [[2, '#eef1f4'], [5, '#1f5fc4']]) {
      g.fillStyle = tone
      g.beginPath()
      g.roundRect(o, o, W - o * 2, H - o * 2, 10)
      g.fill()
    }
    g.strokeStyle = '#f4f6f8'
    g.lineWidth = 9
    g.lineJoin = 'miter'
    g.beginPath()
    for (const [x, y] of [[0.24, 0.24], [0.24, 0.72], [0.55, 0.72], [0.55, 0.29], [0.79, 0.29]]) g.lineTo(x * W, y * H)
    g.stroke()
  } })
  // The arched board at the way in.
  const board = [30.6, -6.4]
  for (const s of [-1, 1]) yard.rod(m.gloss, board[0], street, board[1] + s * 0.86, board[0], street + 2.1, board[1] + s * 0.86, 0.03, { colour: 0xc9cbc8 })
  parts.board(yard, { x: board[0] + 0.03, y: street + 1.62, z: board[1], yaw: PI / 2, w: 1.64, h: 0.86, off: 0.02, key: 'arch', dots: 220, draw: (g, W, H) => arch(g, W, H) })
  parts.board(yard, { x: board[0] - 0.03, y: street + 1.62, z: board[1], yaw: -PI / 2, w: 1.64, h: 0.86, off: 0.02, key: 'arch', dots: 220, draw: (g, W, H) => arch(g, W, H) })
  yard.box(m.gloss, board[0], street + 1.62, board[1], 0.05, 0.92, 1.7, { colour: 0xc9cbc8 })
  plan.wall(board[0], board[1], 0.2, 1.8, { y: street, h: 2.2, clear: true })
  // An arrow of burnt clay, painted by hand: this way to the potters.
  const arrow = [[-0.34, 0.12], [0.16, 0.12], [0.16, 0.2], [0.36, 0], [0.16, -0.2], [0.16, -0.12], [-0.34, -0.12]], tip = [22.02, 1.02, -3.68]
  if (agreed.brutents) yard.add(m.gloss, new T.ExtrudeGeometry(new T.Shape(arrow.map((q) => new T.Vector2(...q))), { depth: 0.024, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), ...tip, { ry: PI / 2, colour: 0xb4623c })
  if (agreed.brutents) parts.board(yard, { x: tip[0] + 0.032, y: tip[1], z: tip[2] + 0.09, yaw: PI / 2, w: 0.46, h: 0.2, off: 0.006, key: 'clay', dots: 520, draw: (g, W, H) => {
    g.fillStyle = '#b4623c'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#efe3cb'
    g.beginPath()
    g.roundRect(1, 1, W - 2, H - 2, 3)
    g.fill()
    write(g, W, H, [['ԲՐՈՒՏԵՆՑ', 0.36, '#27506b', 700], ['BRUTENTS', 0.26, '#9c4a2c', 600]])
  } })
  await rest(0.88)

  // ---------------------------------------------------------------- light into everything
  const none = { ambient: 0x000000 }, lots = []
  for (const k of [open, side, walls, inner, things, items, yard]) {
    lots.push(k.done(group, none))
    await rest(0.89)
  }
  await rest(0.9)
  // What throws light back or takes it away, in big blocks.
  const day = (c) => c.map((v) => v * (dark ? 0.06 : 1)), stone = day([0.13, 0.055, 0.035]), grey = day([0.14, 0.13, 0.115]), pale = day([0.24, 0.225, 0.2]), y0 = street
  const blocks = [
    [roof.x0, 3.94, roof.z0, roof.x1, 3.98, roof.z1, day([0.075, 0.09, 0.092])],
    [7.6, house.y, -14.5, 23.6, house.top, 15.5, pale],
    [-5.9, -1.4, -64, -5.62, 1.5, 64, day([0.15, 0.125, 0.09])],
    [edge + 0.02, -1.1, z0, back, -0.01, z1, day([0.09, 0.088, 0.085])], [back, -1, house.z0, house.x1, -0.01, house.z1, day([0.1, 0.094, 0.085])],
    [9.1, y0, -62, 9.3, 2.1, house.z0, grey], [9.1, y0, house.z1, 9.3, 2.1, z1, grey],
    [9, 0, house.z0, 9.24, 3.1, fronts[0][0], stone], [9, 0, fronts[0][1], 9.4, 3.1, fronts[1][0], stone], [9, 0, fronts[1][1], 9.24, 3.1, house.z1, stone],
    [9, y0, house.z0, 22, 3.1, house.z0 + 0.24, stone], [9, y0, house.z1 - 0.24, 22, 3.1, house.z1, stone],
    [9.2, 0, room.z0 - 0.24, 19.6, 3.1, room.z0, stone], [9.2, 0, room.z1, 19.6, 3.1, room.z1 + 0.24, stone],
    [room.x1, 0, room.z0, room.x1 + 0.2, 3.1, recess.z0, stone],
    [21.76, y0, house.z0, 22, 3.1, recess.z0, stone], [21.76, y0, recess.z1, 22, 3.1, house.z1, stone],
    [room.x1, 0, recess.z0 - 0.24, 21.8, 3.1, recess.z0, stone], [room.x1, 0, recess.z1, 21.8, 3.1, recess.z1 + 0.24, stone],
    [22.1, y0, -3.65, 24.3, 0.5, -3.05, grey], [22.1, y0, 8.05, 24.3, 0.5, 8.65, grey],
    ...[[-47, 34, 50], [-32, 38, 54], [-18, 42, 58], [-3, 46, 62]].map(([z, a, b]) => [a, y0, z, b, 12.4, z + 14.5, day([0.62, 0.5, 0.4])]),
  ]
  const sky = { blocks, sun: { way: [-0.782, 0.623, 0], colour: sunTone[0] ? sunTone : null }, sky: skyTone, ground: Object.assign([...sunny], { shade: shady }), level: (x) => (x < 1.5 ? -1.1 : street), looks: phone ? 16 : 30, pause: () => rest(0.94) }
  for (const lot of lots) await daylight(lot, sky)
  // Where people walk, asphalt is darker and smoother; dust lies along the edges.
  const worn = drift(12)
  shaded(lots[0], stuff.deck, (x, y, z) => 0.8 + 0.4 * worn(z * 0.4, x * 0.7))
  await rest(0.97)
  const free = gleam({ stage, paint, group, before, at: [4, 1.6, 0], size: phone ? 64 : 128, sky: dark ? 0x0a0d14 : 0xaebfd0 })

  // ---------------------------------------------------------------- people
  const sit = (i, more) => seats[i] && crowd.add({ ...seats[i], ...more })
  if (phone) {
    sit(0, { style: 3, face: 4, shirt: 0x2f3947, serial: 4 })
    sit(2, { style: 1, face: 2, shirt: 0x26242a, serial: 2, name: 'the lady on the bench', lines: [['Կատվին մի՛ արթնացրեք։', 'Do not wake the cat.'], ['Գնացքը հետ է գնում նույն ճանապարհով։', 'The train goes back the way it came.']] })
  } else {
    sit(0, { style: 3, face: 4, shirt: 0x2f3947, serial: 4 })
    sit(2, { style: 1, face: 2, shirt: 0x26242a, serial: 2, name: 'the lady on the bench', lines: [['Կատվին մի՛ արթնացրեք։', 'Do not wake the cat.'], ['Գնացքը հետ է գնում նույն ճանապարհով։', 'The train goes back the way it came.']] })
    sit(7, { style: 5, face: 10, shirt: 0x4b4238, serial: 9 })
    sit(9, { style: 2, face: 13, shirt: 0x5c6a72, serial: 13 })
    crowd.add({ x: 4.6, z: -17.6, yaw: -PI / 2, pose: 'phone', style: 6, face: 12, shirt: 0x2f7f8c, serial: 6 })
    crowd.add({ x: 4.1, z: 20.4, yaw: -PI / 2, pose: 'stand', style: 4, face: 1, shirt: 0x7b7468, serial: 5 })
    crowd.add({ x: 28.6, z: 6.8, y: street, yaw: 2.4, pose: 'chat', style: 2, face: 9, shirt: 0x394a41, serial: 3 })
    crowd.add({ x: 29.3, z: 7.5, y: street, yaw: -0.8, pose: 'chat', style: 3, face: 14, shirt: 0x5a3b3a, serial: 8 })
  }
  crowd.add({ x: 3.4, z: -34, yaw: PI, style: 2, face: 7, shirt: 0x24303c, serial: 10, path: [[3.4, -38], [3.4, 30]], speed: 1.05 })
  crowd.add({ ...seat, style: 1, face: 5, shirt: 0xdfe6ee, serial: 11, name: 'the attendant', lines: [['Բարի գալո՛ւստ Չարբախ։', 'Welcome to Charbakh.'], ['Հաջորդ գնացքը շուտով կգա։', 'The next train comes soon.']] })
  crowd.add({ x: 16.4, z: -2.6, yaw: PI / 2, pose: 'stand', style: 3, face: 8, shirt: 0x2d3f66, serial: 12 })

  const lamp = new T.Color(0xf2e6d2), air = { hemisphere: [new T.Color(), dark ? 0x4a4640 : 0x9a9184, 1], sun: [0xfff0dc, dark ? 0 : 0.5, -0.5, 0.7, 0.3] }
  return {
    entry: { x: 18.4, z: 2.5, yaw: -PI / 2 }, platform: { x: 4, z: -2, yaw: 0 },
    exits: [
      { x: 26, z: 2.5, y: street, r: 2.3, text: 'Walk out to the street' },
      { x: 24.6, z: -4.9, y: street, r: 2.7, text: 'Walk to the Brutents workshop', visit: 'brutents' },
    ].filter((e) => !e.visit || agreed[e.visit]),
    lens: (p) => (p.x > house.x0 && p.x < room.x1 ? { back: 2.2, up: 1.62, side: 0.4, fov: 62 } : { back: 2.9, up: 1.68, side: 0.48, fov: 60 }),
    where: (p) => [stop.hy, stop.name, p.x > room.x1 ? 'THE YARD' : p.x > house.x0 ? 'GATE HALL' : 'YEREVAN METRO'],
    // In the evening the gate house is the bright place, then come the lamps of the platform.
    sky(p) {
      const { smoothstep } = T.MathUtils, inside = dark ? smoothstep(p.x, 8.2, 10.5) * (1 - smoothstep(p.x, 20.4, 22.6)) : 0, out = dark ? 1.15 - 0.3 * smoothstep(p.x, 9, 22) : 2.1
      air.hemisphere[0].set(dark ? 0x9aa3b4 : 0xdfe8f2).lerp(lamp, inside)
      air.hemisphere[2] = out + (1.9 - out) * inside
      return air
    },
    update(dt, t, you, tables) {
      parts.update(dt, t, you, tables)
    },
    dispose: () => {
      free()
      big.dispose()
      small.dispose()
    },
  }
}
// METRO / CHARBAKH under a low arch, as it stands in the yard.
function arch(g, W, H) {
  g.fillStyle = '#e9eaec'
  g.fillRect(-9, -9, W + 18, H + 18)
  g.fillStyle = '#2a2a9a'
  g.fillRect(-9, H * 0.88, W + 18, H * 0.2)
  g.strokeStyle = '#2a2a9a'
  g.lineWidth = H * 0.05
  g.beginPath()
  g.ellipse(W / 2, H * 0.52, W * 0.44, H * 0.42, 0, PI * 1.08, PI * 1.92)
  g.stroke()
  write(g, W, H, [['', 0.1], ['METRO', 0.24, '#2a2a9a', 800], ['CHARBAKH', 0.18, '#2a2a9a', 700]])
}
