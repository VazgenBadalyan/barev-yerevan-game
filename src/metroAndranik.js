// Zoravar Andranik from the inside: seven round openings on each side, each in a square
// frame of dark red granite that leans in with the wall, white walls bent like a barrel,
// the stone bench along their foot, and a floor that mirrors it all. Above, under the old
// cinema, the gate hall with its star of lamps.
//
// −z leads to Sasuntsi David and to the end without a way out, +z to Republic Square and
// to the escalators.
import * as T from 'three'
import { escalatorSize, metroParts, write } from './metroParts.js'
import { painted } from './outingKit.js'
import { along, bend, between, dull, learn, pictures, polish, setUp, sheet, stains, veins } from './metroGranite.js'

const { PI, sin, cos, sqrt, asin, atan2, abs, max, floor, hypot, round } = Math
// One opening every ten metres. The last thirty metres before the escalators have none.
const pitch = 10, open = [-45, -35, -25, -15, -5, 5, 15], blind = [25, 35, 45], half = 50
// The upright cut. lean: the frames come in by this much for every metre of height.
const foot = 3, lean = 0.175, barrel = 3.55, middle = 0.9, ledge = 2.86, crown = 4.9, axis = 8
const seat = 0.46, wide = 2.1, hole = 1.83
const front = (y) => foot - lean * y, wall = (y) => sqrt(barrel * barrel - (y - middle) ** 2)
// The way up: a white room, the escalators, the gate hall under the old cinema.
const footEnd = 57, rise = 15, lanes = ['down', 'still', 'up'], up = footEnd + escalatorSize({ rise, lanes }).run
const gate = { z0: up, z1: up + 19, x: 11, y: rise, h: 4.6 }
// The boxes that hang in the middle hall today, and their colours in the floor.
const boxes = Array.from({ length: 12 }, (_, i) => i * 5 - 40), tints = [[1.0, 0.6, 0.08], [0.25, 0.7, 0.95], [0.95, 0.16, 0.28], [0.45, 0.3, 0.95], [0.3, 0.8, 0.32]]
const boxHigh = 3.12

// What a polished stone sees in the halls: frames with round holes, white walls, the vault.
const f = (v) => v.toFixed(3)
const room = `
vec3 tints(float i){return i<.5?vec3(${tints[0]}):i<1.5?vec3(${tints[1]}):i<2.5?vec3(${tints[2]}):i<3.5?vec3(${tints[3]}):vec3(${tints[4]});}
vec3 room(vec3 p,vec3 r,float zone,float soft){
  vec3 o=p;p.x-=zone*${f(axis)};
  float s=r.x<0.?-1.:1.,q=r.x+s*${f(lean)}*r.y;
  float t=(s*(${f(foot)}-${f(lean)}*p.y)-p.x)/(abs(q)<.002?s*.002:q);
  vec3 h=p+r*t;float b=.03+soft*min(abs(t),14.)*1.1;
  vec2 m=p.xy-vec2(0.,1.15);
  float a=dot(r.xy,r.xy)+1e-5,c=dot(m,r.xy),d=c*c-a*(dot(m,m)-14.),high=p.y+r.y*(sqrt(max(d,0.))-c)/a;
  vec3 up=mix(vec3(.74,.73,.68),vec3(.3,.295,.27),smoothstep(2.9,4.5,high));
  vec3 low=mix(vec3(.3,.31,.33),vec3(.56,.57,.6),smoothstep(.3,2.8,h.y));
  if(zone>.5&&s>0.)low=mix(vec3(.02),vec3(.3,.31,.3),smoothstep(-.15-b,-.15+b,h.y));
  else{
    vec3 stone=vec3(.05,.026,.021)+.045*smoothstep(1.4,2.9,h.y);
    float k=mod(h.z,${f(pitch)})-${f(pitch / 2)},has=1.-smoothstep(19.8,20.2,h.z);
    float frame=(1.-smoothstep(-b,b,abs(k)-${f(wide)}))*has,gap=(1.-smoothstep(-b,b,length(vec2(k,h.y-${f(middle)}))-${f(hole)}))*has;
    low=mix(low,stone,max(frame,1.-smoothstep(${f(seat)}-b,${f(seat)}+b,h.y)));
    low=mix(low,vec3(.012,.01,.009),gap);
  }
  float y=t>0.?h.y:high;
  vec3 all=mix(low,up,smoothstep(${f(ledge)}-b,${f(ledge)}+b,y));
  if(t<=0.)all=vec3(.03,.024,.02);
  all=mix(vec3(.06,.035,.03),all,smoothstep(-b-.02,b,y));
  // The hanging boxes: the one that lies on the way up.
  if(zone<.5&&r.y>.02&&abs(r.z)>.05){
    float z=o.z+r.z*(${f(boxHigh)}-o.y)/r.y,i=floor(z/5.+.5);
    if(i>-8.5&&i<3.5){
      float n=(i*5.-o.z)/r.z;vec3 at=o+r*n;float w=.03+soft*n*.8;
      float on=(1.-smoothstep(-w,w,abs(at.x)-.7))*(1.-smoothstep(-w*2.,w*2.,abs(at.y-${f(boxHigh)})-.22))*step(0.,n);
      all=mix(all,tints(mod(i+20.,5.))*4.5,on*min(1.,.5/w));
    }
  }
  return all;
}`
const lamps = [
  { x: 2.53, y: 2.87, gap: wide, every: pitch, to: 20 }, { x: -2.53, y: 2.87, gap: wide, every: pitch, to: 20 }, { x: 0, y: crown - 0.13, from: 20.5, to: 49.5 },
  { x: axis - 2.53, y: 2.87, gap: wide, every: pitch, from: -half, to: half }, { x: 0, y: -99 }, { x: 0, y: -99 },
]
// The star on the ceiling of the gate hall: a small ring with six corners and eight long rays.
const star = (() => {
  const at = [0, gate.z0 + 9], ring = Array.from({ length: 6 }, (_, i) => [at[0] + 1.15 * cos((i * PI) / 3 + 0.2), at[1] + 0.8 * sin((i * PI) / 3 + 0.2)]), list = ring.map((q, i) => [...q, ...ring[(i + 1) % 6]])
  for (const [i, a, far] of [[0, 0.12, 9], [0, 0.72, 7.2], [1, 1.36, 6.6], [2, 2.2, 7.4], [3, 3.3, 9], [3, 3.86, 7.6], [4, 4.6, 6.4], [5, 5.5, 7.4]]) list.push([ring[i][0] + 0.12 * cos(a), ring[i][1] + 0.12 * sin(a), ring[i][0] + far * cos(a), ring[i][1] + far * sin(a)])
  return list
})()
const starRoom = `
const vec4 star[${star.length}]=vec4[](${star.map((q) => `vec4(${q.map((v) => v.toFixed(3))})`)});
vec3 room(vec3 p,vec3 r,float zone,float soft){
  if(zone>.5&&p.x<0.!=(p.x<0.))r.x=-r.x;
  float t=r.y>.001?(${f(gate.y + gate.h)}-p.y)/r.y:1e3;vec3 h=p+r*t;
  vec2 e=vec2(${f(gate.x)},${f((gate.z1 - gate.z0) / 2)}),c=vec2(0.,${f((gate.z0 + gate.z1) / 2)}),w=(sign(r.xz)*e-(p.xz-c))/(abs(r.xz)+1e-4)*sign(r.xz);
  float u=min(w.x,w.y),b=.05+soft*min(t,u);
  vec3 side=mix(vec3(.06,.042,.03),vec3(.16,.12,.08),smoothstep(0.,3.,p.y+r.y*u-${f(gate.y)}));
  vec3 top=vec3(.17,.165,.15);float lamp=0.;
  for(int i=0;i<${star.length};i++){vec2 a=h.xz-star[i].xy,q=star[i].zw-star[i].xy;float d=length(a-q*clamp(dot(a,q)/dot(q,q),0.,1.));lamp=max(lamp,exp(-d*d/(b*b)));}
  top+=lamp*min(1.,.05/b)*vec3(9.);
  return mix(side,top,smoothstep(-.4,.4,u-t));
}`

// Upright slabs of grey-white marble. The water of thirty years has run down some of them.
const marbleWall = () => painted(1024, 1024, (g, W, H) => {
  const cols = 7, high = [0, 0.37, 0.73, 1], w = W / cols
  let n = 0
  for (let r = 0; r < 3; r++) for (let i = 0; i < cols; i++) {
    const q = ((n * 37) % 11) / 11, x = i * w, y = high[r] * H, h = (high[r + 1] - high[r]) * H, l = 204 + q * 34
    n++
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.fillStyle = `rgb(${l},${l + 2},${l - 1 - q * 5})`
    g.fillRect(x, y, w, h)
    let seed = n * 7.3
    const roll = () => (seed = (seed * 16807.13) % 1000.7) / 1000.7
    veins(g, x, y, w, h, roll, { count: 7, strong: 0.34, turn: PI / 2 + (roll() - 0.5) * 0.6, colour: q > 0.6 ? '122,116,104' : '118,124,126' })
    for (let k = 0; k < 3; k++) {
      const s = g.createLinearGradient(0, y, 0, y + h), at = roll() * 0.7
      s.addColorStop(0, 'rgba(120,106,82,0)')
      s.addColorStop(at, 'rgba(120,106,82,0)')
      s.addColorStop(1, `rgba(104,88,62,${0.1 + roll() * 0.2 * (r + 1) * 0.5})`)
      g.fillStyle = s
      g.fillRect(x + roll() * w * 0.8, y, w * (0.1 + roll() * 0.5), h)
    }
    g.restore()
  }
  stains(g, W, H, { count: 26, seed: 31, colour: '84,74,58', strong: 0.12, tall: 2.6, big: 0.08 })
  g.fillStyle = 'rgba(34,32,30,.85)'
  for (let i = 0; i <= cols; i++) g.fillRect(i * w - 1.5, 0, 3, H)
  for (const y of high) g.fillRect(0, y * H - 1.2, W, 2.4)
})
// The brown travertine of the gate hall, laid in rows of different height.
const travertine = () => painted(1024, 1024, (g, W, H) => {
  const rowsOf = [0, 0.14, 0.33, 0.45, 0.64, 0.78, 1]
  let n = 0
  for (let r = 0; r + 1 < rowsOf.length; r++) {
    let x = -W * 0.1 * (r % 3)
    while (x < W) {
      const q = ((n * 29 + 5) % 13) / 13, w = W * (0.16 + 0.12 * (((n * 17) % 7) / 7)), y = rowsOf[r] * H, h = (rowsOf[r + 1] - rowsOf[r]) * H
      n++
      g.save()
      g.beginPath()
      g.rect(x, y, w, h)
      g.clip()
      g.fillStyle = `rgb(${160 + q * 14},${130 + q * 13},${97 + q * 12})`
      g.fillRect(x, y, w, h)
      // Clouds and small holes, not lines: it is stone, not wood.
      for (let i = 0; i < 40; i++) {
        const l = ((i * 53 + n * 31) % 100) / 100, big = 5 + ((i * 29 + n * 7) % 23)
        g.fillStyle = l > 0.5 ? `rgba(226,202,166,${0.13 * l})` : `rgba(84,58,36,${0.17 * (1 - l)})`
        g.beginPath()
        g.ellipse(x + (((i * 71 + n * 13) % 97) / 97) * w, y + (((i * 37 + n * 19) % 89) / 89) * h, big * 1.5, big * 0.6, l * 0.6, 0, 7)
        g.fill()
      }
      g.restore()
      g.fillStyle = 'rgba(50,36,26,.4)'
      g.fillRect(x, y, 1.6, h)
      g.fillRect(x, y, w, 1.6)
      x += w
    }
  }
})


// Quiet pictures for the hanging boxes: places everybody here knows, in five colours.
const views = [
  ['ԵՐԵՎԱՆ', '#f2b12e', '#c4631f', (g, W, H) => {
    for (const [x, y, r] of [[0.2, 0.55, 0.26], [0.31, 0.68, 0.22], [0.12, 0.76, 0.2]]) {
      const s = g.createRadialGradient(W * x - H * 0.06, H * y - H * 0.08, 1, W * x, H * y, H * r)
      s.addColorStop(0, '#ffd27a')
      s.addColorStop(1, '#e07a24')
      g.fillStyle = s
      g.beginPath()
      g.arc(W * x, H * y, H * r, 0, 7)
      g.fill()
      g.fillStyle = '#5e7f35'
      g.beginPath()
      g.ellipse(W * x + H * 0.1, H * (y - r) + 1, H * 0.12, H * 0.045, -0.5, 0, 7)
      g.fill()
    }
  }],
  ['ՍԵՎԱՆ', '#7fcbe6', '#1d5f86', (g, W, H) => {
    g.fillStyle = '#3f93b8'
    g.fillRect(-9, H * 0.6, W + 18, H)
    g.fillStyle = '#5c7466'
    g.beginPath()
    for (const [x, y] of [[0, 0.6], [0.08, 0.46], [0.2, 0.36], [0.34, 0.45], [0.46, 0.6]]) g.lineTo(W * x, H * y)
    g.fill()
    g.fillStyle = '#4a4540'
    for (const x of [0.17, 0.245]) {
      g.fillRect(W * x, H * 0.27, W * 0.035, H * 0.13)
      g.beginPath()
      for (const [i, j] of [[-0.004, 0.27], [0.0175, 0.16], [0.039, 0.27]]) g.lineTo(W * (x + i), H * j)
      g.fill()
    }
  }],
  ['ԱՐԱՐԱՏ', '#e8596e', '#7c1f3c', (g, W, H) => {
    g.fillStyle = '#b8405c'
    g.beginPath()
    for (const [x, y] of [[-0.05, 1.1], [0.03, 0.8], [0.13, 0.42], [0.18, 0.32], [0.22, 0.34], [0.33, 0.68], [0.39, 0.6], [0.43, 0.5], [0.5, 0.78], [0.6, 1.1]]) g.lineTo(W * x, H * y)
    g.fill()
    g.fillStyle = '#fbe4e2'
    g.beginPath()
    for (const [x, y] of [[0.115, 0.48], [0.13, 0.42], [0.18, 0.32], [0.22, 0.34], [0.255, 0.45], [0.23, 0.47], [0.2, 0.43], [0.165, 0.5], [0.145, 0.45]]) g.lineTo(W * x, H * y)
    g.fill()
  }],
  ['ՕՊԵՐԱ', '#9a86e0', '#3b2c7a', (g, W, H) => {
    g.fillStyle = '#5b479f'
    g.fillRect(W * 0.06, H * 0.42, W * 0.38, H * 0.5)
    g.fillRect(W * 0.12, H * 0.24, W * 0.26, H * 0.2)
    g.fillStyle = '#e8defc'
    for (let i = 0; i < 9; i++) {
      g.beginPath()
      g.roundRect(W * (0.075 + i * 0.041), H * 0.52, W * 0.022, H * 0.4, W * 0.011)
      g.fill()
    }
  }],
  ['ԿԱՍԿԱԴ', '#7cc77e', '#1f5c36', (g, W, H) => {
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#eef3dc' : '#d6e2bf'
      g.fillRect(W * (0.05 + i * 0.035), H * (0.84 - i * 0.12), W * (0.42 - i * 0.07), H * 0.12)
    }
    g.fillStyle = '#2f7a48'
    for (let i = 0; i < 6; i++) g.fillRect(W * (0.05 + i * 0.035), H * (0.94 - i * 0.12), W * (0.42 - i * 0.07), H * 0.02)
  }],
]
const boxPicture = (n) => (g, W, H) => {
  const [text, ground, ink, draw] = views[n], s = g.createLinearGradient(0, 0, W, H)
  s.addColorStop(0, ground)
  s.addColorStop(1, '#fff4dc')
  g.fillStyle = ground
  g.fillRect(-9, -9, W + 18, H + 18)
  g.globalAlpha = 0.45
  g.fillStyle = s
  g.fillRect(-9, -9, W + 18, H + 18)
  g.globalAlpha = 1
  draw(g, W, H)
  g.fillStyle = ink
  g.textAlign = 'center'
  g.font = `800 ${H * 0.27}px "Noto Sans Armenian","Inter",sans-serif`
  g.fillText(text, W * 0.74, H * 0.5, W * 0.44)
}
// What lies behind the street doors: the sunken way beside the cinema, stone walls and
// stairs, and daylight that falls in from above. Soft, as through old glass.
const outsidePicture = () => painted(512, 256, (g, W, H) => {
  const s = g.createLinearGradient(0, 0, 0, H)
  s.addColorStop(0, '#dfeaf2')
  s.addColorStop(0.18, '#c9cfcd')
  s.addColorStop(0.2, '#8b8376')
  s.addColorStop(0.7, '#a89d8b')
  s.addColorStop(0.72, '#8a8379')
  s.addColorStop(1, '#6d675f')
  g.filter = 'blur(3px)'
  g.fillStyle = s
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 26; i++) {
    g.fillStyle = i % 2 ? 'rgba(90,80,66,.22)' : 'rgba(226,214,192,.2)'
    g.fillRect(i * 20, H * 0.2, 11 + (i % 5), H * 0.52)
  }
  // The stairs up to the avenue, with the sun on them, and the dark rail of granite.
  for (let i = 0; i < 13; i++) {
    g.fillStyle = i % 2 ? '#d9d2c2' : '#a39a8a'
    g.fillRect(W * 0.56 + i * 8, H * (0.72 - i * 0.041), W * 0.44, H * 0.042)
  }
  g.fillStyle = '#2f3336'
  g.beginPath()
  for (const [x, y] of [[0.5, 0.75], [0.55, 0.6], [0.8, 0.1], [0.84, 0.1], [0.62, 0.62], [0.6, 0.78]]) g.lineTo(W * x, H * y)
  g.fill()
}, { repeat: false })

export default async function andranik({ heap, paint, plan, group, crowd, stage, phone, stop, track, step }) {
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const edge = track - 1.45, far = track + 1.78
  const below = new T.Group(), way = new T.Group(), above = new T.Group()
  group.add(below, way, above)

  // ---------------------------------------------------------------- the stone
  const inHall = { lamps, room, door: [foot, axis - foot], name: 'andranik' }
  const granitePicture = pictures.granite(), granite = polish(paint.lit({ map: granitePicture }), { ...inHall, gloss: 0.05, face: 0.06, tubes: 9 })
  await step(0.06)
  const plaster = dull(paint.lit({ map: pictures.plaster({ colour: '#eeebe0' }) })), white = dull(paint.lit({}))
  const floorPicture = pictures.granite({ colours: ['#8b6450', '#7b5643', '#98705a', '#684837', '#a68068', '#4b3427', '#ad9682'], tone: 0.06, size: 1.8, cols: 4, rows: 8, seed: 23, joint: 'rgba(58,36,30,.6)', light: 'rgba(226,200,184,.12)' })
  const slabsOf = { tilt: 0.018, size: [0.625, 0.3125, 0.5], grain: 0.3 }
  const ground = polish(paint.lit({ map: floorPicture }), { ...inHall, ...slabsOf, gloss: 0.055, face: 0.06, tubes: 9 })
  await step(0.12)
  const marble = polish(paint.lit({ map: marbleWall() }), { ...inHall, gloss: 0.1, face: 0.035, mirror: 0.6 })
  const grey = polish(paint.lit({ map: m.stone.map }), { ...inHall, gloss: 0.12, face: 0.035, mirror: 0.6 })
  await step(0.16)

  // ---------------------------------------------------------------- one bay
  const cold = 0xf1f5ff
  const ledgeLamps = (k, x, z, long, power) => k.lamp(x, ledge + 0.03, z, { long, ry: PI / 2, power, colour: cold, reach: 10 })
  const lampsOf = (k) => {
    for (const z of [-pitch, 0, pitch]) {
      for (const s of [-1, 1]) ledgeLamps(k, s * 2.45, z + pitch / 2, 5.6, 0.25)
      ledgeLamps(k, axis - 2.45, z + pitch / 2, 5.6, 0.35)
    }
  }
  // Both faces of a wall are the same, seen from the middle hall and from the platform.
  const mirrored = (k) => k.into(axis, 0, 0, { s: [-1, 1, 1] })
  const wallSheet = (z0, z1, y0, y1, n) => sheet(bend(n), bend(9), (u, v) => {
    const y = y0 + (y1 - y0) * v, z = z0 + (z1 - z0) * u
    return [wall(y), y, z, z / 5, (y * 1.06) / 5]
  })
  // The bench: blocks with a sloping front. The plinth of the corridor is the same, steeper.
  function band(k, z0, z1, n, { plinth = false, wood = false } = {}) {
    const top = plinth ? 0.62 : seat, back = wall(top), profile = plinth ? [[foot + 0.2, 0], [foot + 0.42, top], [back, top]] : [[foot + 0.02, 0], [foot + 0.2, seat], [back, seat]], deep = (z1 - z0) / n
    for (let i = 0; i < n; i++) {
      const cell = (i * 3 + (z0 > 0 ? 1 : 0)) % 5, tone = 1.3 + 0.25 * (((i * 7 + 3) % 5) / 5)
      for (const [a, t] of [[0, 0.92], [1, 0.4]]) {
        const [x0, y0] = profile[a], [x1, y1] = profile[a + 1]
        k.add(granite, sheet(2, 1, (u, v) => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, z0 + deep * (i + u), (cell + 0.01 + 0.98 * u) / 4, (2 * (cell % 3) + 0.03 + t * v) / 6]), 0, 0, 0, { colour: new T.Color(tone * 1.12, tone, tone * 0.96) })
      }
    }
    // The wooden seat on the side of the platform.
    if (wood) for (let i = 0; i < 4; i++) k.box(m.wood, foot + 0.26 + i * 0.085, seat + 0.035, (z0 + z1) / 2, 0.075, 0.045, wood, { colour: 0xd0a35f, size: 0.8, cut: 1.2, soft: 0.01 })
  }
  function shelf(k, z0, z1, tubes) {
    const z = (z0 + z1) / 2, long = z1 - z0
    k.box(white, 2.8, ledge + 0.03, z, 0.38, 0.05, long, { colour: 0xd9d8d2, cut: 1.5 })
    k.box(white, 2.605, ledge + 0.02, z, 0.05, 0.08, long, { colour: 0xb4b3ae, cut: 3 })
    for (let i = 0; i < tubes; i++) {
      const each = long / tubes, a = z0 + each * i + 0.05, b = a + each - 0.1
      k.rod(white, 2.54, ledge + 0.005, a, 2.54, ledge + 0.005, b, 0.032, { colour: 0xf4f8ff, glow: 3.6, sides: 6 })
      for (const e of [a - 0.02, b + 0.02]) k.box(white, 2.555, ledge + 0.008, e, 0.08, 0.05, 0.035, { colour: 0x9a9a96, cut: 9 })
    }
  }
  // From the shelf of the lamps over the platform to the top of the track wall.
  const sideCut = (v) => {
    const x0 = axis - 2.96, mid = (x0 + far) / 2, a = PI * v, low = 2.62 + (ledge - 2.62) * v
    return [mid + ((far - x0) / 2) * cos(a), low + (crown - low) * sin(a)]
  }
  const sideVault = (k) => k.add(plaster, sheet(bend(10), bend(20), (u, v) => {
    const [x, y] = sideCut(v), z = pitch * (u - 0.5)
    return [x, y, z, z / 5, (v * 9.4) / 5]
  }))
  function trackWall(k) {
    k.add(marble, sheet(bend(10), 3, (u, v) => [far, -0.18 + 2.8 * v, pitch * (u - 0.5), u * 4, v]))
    k.box(white, far + 0.02, 2.645, 0, 0.12, 0.05, pitch, { colour: 0x9d9c96, cut: 2 })
    k.add(granite, sheet(bend(8), 2, (u, v) => [far - 0.05, -1.75 + 1.57 * v, pitch * (u - 0.5), u * 3, 0.17 + v / 6]), 0, 0, 0, { colour: 0x807c7a })
    k.add(granite, sheet(bend(6), 1, (u, v) => [far - 0.05 + 0.06 * v, -0.18, pitch * (u - 0.5), 0.1 + u, 0.1 + 0.02 * v]), 0, 0, 0, { colour: 0x8a8684 })
  }
  const platformFloor = (k) => k.add(ground, sheet(bend(6), bend(16), (u, v) => {
    const x = axis - foot - 0.1 + (edge - 1 - axis + foot + 0.1) * u, z = pitch * (0.5 - v)
    return [x, 0, z, x / 2.5, z / 2.5]
  }), 0, 0, 0, { colour: 0xd9d0cb })
  function pylon(k, side) {
    const turn = asin(-middle / hole), N = bend(44), on = (q, r) => [r * cos(q), middle + r * sin(q)], angle = (t) => turn + (PI - 2 * turn) * t
    // The square frame round the hole, in one plane that leans in. Its corners need points
    // of their own.
    const edgeOf = along([[wide, 0], [wide, ledge], [-wide, ledge], [-wide, 0]]), rim = Array.from({ length: N + 1 }, (_, i) => edgeOf(i / N)), cut = 0.03
    for (const c of [[wide, ledge], [-wide, ledge]]) rim[rim.reduce((b, q, i) => (hypot(q[0] - c[0], q[1] - c[1]) < hypot(rim[b][0] - c[0], rim[b][1] - c[1]) ? i : b), 0)] = c
    k.add(granite, sheet(N, 4, (u, v) => {
      const i = round((1 - u) * N), a = on(angle(i / N), hole + cut), z = a[0] + (rim[i][0] - a[0]) * v, y = max(0, a[1] + (rim[i][1] - a[1]) * v)
      return [front(y), y, z, (z + 0.35) / 2.8, (y + 0.05) / 2.8]
    }), 0, 0, 0, { colour: new T.Color(1.36, 1.2, 1.12) })
    // A small sloping edge that catches the light.
    k.add(granite, sheet(N, 1, (u, v) => {
      const [z, y] = on(angle(1 - u), hole + cut * v)
      return [front(max(0, y)) + cut * (1 - v), max(0, y), z, u * 2, 0.1 + 0.01 * v]
    }), 0, 0, 0, { colour: new T.Color(1.7, 1.5, 1.4) })
    // The sides of the frame, between its plane and the bent wall.
    for (const s of [-1, 1]) k.add(granite, sheet(2, bend(8), (u, v) => {
      const y = ledge * v, a = front(y), b = wall(max(seat, y)) + 0.02, t = s > 0 ? u : 1 - u
      return [a + (b - a) * t, y, s * wide, 0.02 + t * 0.21 + (floor(v * 5.999) % 2) * 0.125, y / 2.8]
    }), 0, 0, 0, { colour: new T.Color(1.36, 1.2, 1.12) })
    k.add(granite, sheet(4, 1, (u, v) => [front(ledge) + 0.5 * v, ledge + 0.001, wide * 2 * (u - 0.5), u * 1.5, 0.1 + v * 0.1]))
    // Ring after ring of stone blocks, each a little further in and tipped like a scale.
    const blocks = phone ? 14 : 23, seams = [0, 3.33, 3.68, axis / 2], radii = [hole, hole - 0.05, hole - 0.1], tip = 0.028
    for (let r = 0; r < 3; r++) {
      const at = (j, lift) => on(turn - 0.002 + ((PI - 2 * turn + 0.004) * j) / blocks, radii[r] + lift)
      for (let j = 0; j < blocks; j++) {
        const n = (j * 7 + r * 5 + side * 3) % 24, col = n % 4, row = floor(n / 4), tone = 1.05 + 0.4 * (((j * 31 + r * 17) % 10) / 10)
        k.add(granite, sheet(2, 1, (u, v) => {
          const [z, y0] = at(j + v, tip * (u - 1)), y = max(0, y0), x0 = r ? seams[r] : front(y) + cut
          return [seams[r + 1] + (x0 - seams[r + 1]) * u, y, z, (col + (row % 2) * 0.5 + 0.02 + 0.96 * u) / 4, (row + 0.03 + 0.94 * v) / 6]
        }), 0, 0, 0, { colour: new T.Color(tone * 0.78, tone * 1.3, tone * 1.5) })
      }
    }
    // The narrow faces where one ring stands out before the next.
    for (let r = 0; r < 2; r++) k.add(granite, sheet(blocks, 1, (u, v) => {
      const [z, y] = on(angle(1 - u), radii[r + 1] + (radii[r] - tip - radii[r + 1]) * v)
      return [seams[r + 1], max(0, y), z, u * 5, 0.1 + 0.02 * v]
    }), 0, 0, 0, { colour: new T.Color(1.3, 1.25, 1.22) })
  }

  // An open bay, the half with the bigger x. The other half is the same, turned round.
  const bay = heap({ seed: 11 })
  for (const side of [0, 1]) {
    if (side) mirrored(bay)
    pylon(bay, side)
    for (const s of [-1, 1]) {
      const [z0, z1] = s > 0 ? [wide, pitch / 2] : [-pitch / 2, -wide]
      bay.add(plaster, wallSheet(z0, z1, seat, ledge, 4), 0, 0, 0, { colour: 0xf4f7ff })
      band(bay, z0, z1, 3)
      shelf(bay, z0, z1, 2)
    }
    if (side) bay.out()
    await step(0.18 + side * 0.02)
  }
  for (const s of [-1, 1]) bay.shade(axis / 2, 1.4, (s * (hole + pitch / 2)) / 2, 0.7, 2.8, pitch / 2 - hole - 0.06)
  bay.shade(axis / 2, 2.85, 0, 0.9, 0.08, 2 * hole)
  bay.add(ground, sheet(bend(6), bend(8), (u, v) => {
    const z = (hole - 0.2) * (1 - 2 * v), x = foot - 0.02 + (axis - 2 * foot + 0.04) * u
    return [x, 0, z, x / 2.5, z / 2.5]
  }))
  // The warm lamp in the crown of the passage, behind a slot.
  bay.box(white, axis / 2, middle + hole - 0.1, 0, 0.5, 0.02, 0.14, { colour: 0xffb56a, glow: 1.6, cut: 9 })
  bay.lamp(axis / 2, middle + hole - 0.35, 0, { power: 0.05, colour: 0xff9a4a, reach: 4 })
  sideVault(bay)
  trackWall(bay)
  platformFloor(bay)
  lampsOf(bay)
  bay.add(plaster, sheet(bend(10), bend(14), (u, v) => {
    const a = (PI / 2) * v, z = pitch * (u - 0.5)
    return [2.97 * cos(a), ledge + (crown - ledge) * sin(a), z, z / 5, (3 + v * 4.1) / 5]
  }), 0, 0, 0, { colour: 0xfff4de })
  const light = { ambient: 0x74736f, ground: 0.8 }, both = (list) => list.flatMap((z) => [{ z }, { z, turn: PI }])
  setUp(bay.done(null, light), both(open), below, { seed: 5 })
  await step(0.24)

  // ---------------------------------------------------------------- the part without openings
  const shut = heap({ seed: 12 }), smooth = (y) => (y < middle ? wall(y) : barrel * sqrt(max(0, 1 - ((y - middle) / (crown - middle)) ** 2)))
  // The whole outline of this part, from the left foot over the crown to the right one.
  const barrelCut = (y0) => along(Array.from({ length: 41 }, (_, i) => {
    const s = i < 20 ? -1 : 1, y = y0 + (crown - y0) * sin(((i <= 20 ? i : 40 - i) / 20) * (PI / 2))
    return [i === 20 ? 0 : s * smooth(y), y]
  }))
  shut.add(plaster, sheet(bend(10), bend(22), (u, v) => {
    const y = 0.62 + (crown - 0.62) * sin((PI / 2) * v), z = pitch * (u - 0.5)
    return [v === 1 ? 0 : smooth(y), y, z, z / 5, (v * 6.6) / 5]
  }))
  band(shut, -pitch / 2, pitch / 2, 9, { plinth: true })
  mirrored(shut)
  shut.add(plaster, wallSheet(-pitch / 2, pitch / 2, seat, ledge, 10), 0, 0, 0, { colour: 0xf4f7ff })
  band(shut, -pitch / 2, pitch / 2, 10, { wood: 2.6 })
  shelf(shut, -pitch / 2, pitch / 2, 7)
  shut.out()
  sideVault(shut)
  trackWall(shut)
  platformFloor(shut)
  for (const z of [-10, 0, 10]) ledgeLamps(shut, axis - 2.45, z, 9.6, 0.4)
  for (const z of [-7.5, -2.5, 2.5, 7.5]) shut.lamp(0, crown - 0.3, z, { long: 4.6, ry: PI / 2, power: 0.3, colour: 0xfffaf0, reach: 9 })
  shut.shade(axis / 2, 1.4, 0, 0.7, 2.8, pitch)
  setUp(shut.done(null, light), both(blind), below, { seed: 6 })
  await step(0.3)

  // ---------------------------------------------------------------- the floor of the middle hall
  const lane = heap({ seed: 13 })
  lane.add(ground, sheet(bend(12), bend(20), (u, v) => {
    const x = (foot + 0.45) * (2 * u - 1), z = pitch * (0.5 - v)
    return [x, 0, z, x / 2.5, z / 2.5]
  }))
  lampsOf(lane)
  setUp(lane.done(null, light), [...open, ...blind].map((z) => ({ z })), below, { seed: 8, vary: 0.03 })

  // ---------------------------------------------------------------- what runs the whole length
  const long = heap({ seed: 14 })
  parts.platformEdge(long, { x: edge, side: 1, z0: -half, z1: half, wide: 1, material: grey, stone: 0xb3aca2 })
  parts.track(long, { x: track, z0: -half, z1: half })
  for (let z = -40; z <= 50; z += 10) ledgeLamps(long, axis - 2.45, z, 5.6, 0.42)
  setUp(long.done(null, { ambient: 0x4a4a4a, ground: 0.8 }), [{}, { turn: PI }], below, { vary: 0 })
  await step(0.36)

  // ---------------------------------------------------------------- the ends of the halls
  const ends = heap({ seed: 15 })
  // Where a train goes: the end of a side hall, white, with the round mouth of the tunnel.
  const section = [[far, -1.95], [edge, -1.95], [edge, 0], [axis - foot, 0], [axis - wall(1.5), 1.5], ...Array.from({ length: 17 }, (_, i) => sideCut(1 - i / 16)), [far, -1.95]]
  const eye = [track, 0.53], rayTo = (q) => {
    const dx = cos(q), dy = sin(q)
    let best = 9
    for (let i = 1; i < section.length; i++) {
      const [ax, ay] = section[i - 1], [bx, by] = section[i], ex = bx - ax, ey = by - ay, c = dx * ey - dy * ex
      if (abs(c) < 1e-9) continue
      const t = ((ax - eye[0]) * ey - (ay - eye[1]) * ex) / c, s = ((ax - eye[0]) * dy - (ay - eye[1]) * dx) / c
      if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6 && t < best) best = t
    }
    return best
  }
  for (const turn of [0, PI]) for (const s of [-1, 1]) {
    // The end at +z for the hall at +x, then the three others by turning and mirroring.
    ends.into(0, 0, 0, { ry: turn, s: [1, 1, 1] })
    const N = bend(72)
    ends.add(plaster, sheet(N, 3, (u, v) => {
      const q = -PI * 1.5 + 2 * PI * u, out = rayTo(q), r = Math.min(2.85, out), d = r + (out - r) * v, x = eye[0] + d * cos(q), y = eye[1] + d * sin(q)
      return [x, y, s * half, x / 5, y / 5]
    }), 0, 0, 0, { colour: 0xf2f1ec, s: [1, 1, 1] })
    ends.out()
  }
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const yaw = e > 0 ? 0 : PI
    parts.tunnelMouth(ends, { x: s * track, z: e * (half - 0.02), yaw, wall: null, ring: 0xb9b7ae })
    // A door for the men who work in the tunnel, and a rail before the edge.
    parts.board(ends, { x: s * 6.1, y: 1.05, z: e * (half - 0.03), yaw, w: 0.9, h: 2.1, key: 'service door', draw: (g, W, H) => {
      g.fillStyle = '#8d9296'
      g.fillRect(-9, -9, W + 18, H + 18)
      g.strokeStyle = '#5d6165'
      g.lineWidth = 2.5
      g.strokeRect(3, 3, W - 6, H - 6)
      g.fillStyle = '#34373a'
      g.fillRect(W * 0.8, H * 0.5, 8, 3)
      g.fillStyle = 'rgba(40,36,30,.25)'
      g.fillRect(-9, H * 0.9, W + 18, H)
    } })
    parts.plate(ends, { x: s * 6.1, y: 1.62, z: e * (half - 0.06), yaw, kind: 'noEntry' })
    parts.barrier(ends, { from: [s * 5, e * (half - 0.5)], to: [s * (edge - 0.1), e * (half - 0.5)], y: 0, h: 1.0 })
    plan.wall(s * (axis - 1.6), e * (half - 0.15), 6.6, 0.4)
    if (s === -e) continue
    parts.clock(ends, { x: s * 7.5, y: 3.5, z: e * (half - 0.08), yaw, dir: s, h: 0.15, colour: 0xff5a40 })
  }
  // The name, letter by letter with wide gaps, three times on each wall.
  const names = { 1: 'ԶՈՐԱՎԱՐ ԱՆԴՐԱՆԻԿ', '-1': 'ЗОРАВАР АНДРАНИК' }
  await learn(parts, heap, step, 0.38, [['ԶՈՐԱՎ', 'plain'], ['ԱՆԴԻԿ', 'plain'], ['ЗОРАВНДИК', 'serif']])
  for (const s of [-1, 1]) {
    const yaw = (-s * PI) / 2
    for (const z of [-30, 2, 34]) {
      parts.letters(ends, { text: names[s], x: s * (far - 0.02), y: 1.72, z, yaw, h: 0.27, deep: 0.05, look: s > 0 ? 'plain' : 'serif', colour: 0xa88446, w: 8.4 })
      parts.strip(ends, { x: s * (far - 0.02), y: 1.86, z: z + 8, yaw, w: 4.2, h: 0.3, dir: s })
    }
    await step(0.4)
    let n = s > 0 ? 0 : 3
    for (const z of [-19.8, -18.2, -16.6, -15, -13.4, 13.6, 15.2, 16.8, 18.4, 20]) parts.poster(ends, { x: s * (far - 0.02), y: 1.2, z, yaw, w: 1.15, h: 1.7, kind: n++, frame: 0x1f1e1d })
  }
  for (const z of [-40, 0, 40]) for (const s of [-1, 1]) ledgeLamps(ends, s * (axis - 2.45), z, 34, 0.42)
  await step(0.42)

  // The blind end: dark granite, four steps, a blue door that was never opened.
  const wideDoor = 1.35, tall = 2.75, doorAt = 0.5, deepIn = 1.7, stepUp = 0.6
  ends.into(0, 0, -half, PI)
  // Seen from here the hall lies towards −z, and x runs the other way.
  const hallCut = along([...Array.from({ length: 9 }, (_, i) => [-wall(max(seat, (ledge * i) / 8)) - 0.03, (ledge * i) / 8]), ...Array.from({ length: 17 }, (_, i) => [-2.97 * cos((PI * i) / 16), ledge + (crown - ledge) * sin((PI * i) / 16)]), ...Array.from({ length: 9 }, (_, i) => [wall(max(seat, ledge * (1 - i / 8))) + 0.03, ledge * (1 - i / 8)])])
  const doorCut = along([[doorAt - wideDoor, 0], [doorAt - wideDoor, tall], [doorAt + wideDoor, tall], [doorAt + wideDoor, 0]])
  ends.add(granite, between((t) => doorCut(t), (t) => hallCut(t), 0, bend(48), 4, 2.8), 0, 0, 0, { colour: new T.Color(1.05, 0.98, 0.96) })
  for (const s of [-1, 1]) ends.box(granite, doorAt + s * (wideDoor + 0.1), tall / 2, deepIn / 2, 0.2, tall, deepIn, { size: 2.8, cut: 0.6 })
  ends.box(granite, doorAt, tall + 0.1, deepIn / 2, 2 * wideDoor + 0.4, 0.2, deepIn, { size: 2.8, cut: 0.6 })
  for (let i = 0; i < 4; i++) ends.box(granite, doorAt, (stepUp * (i + 0.5)) / 4, deepIn / 2 + i * 0.16, 2 * wideDoor, stepUp / 4, deepIn - i * 0.32, { size: 2.8, cut: 0.9, colour: new T.Color(1.15, 1.08, 1.05) })
  ends.box(m.gloss, doorAt, stepUp + (tall - stepUp) / 2, deepIn - 0.06, 2 * wideDoor, tall - stepUp, 0.08, { colour: 0x1d4f7e, cut: 0.5 })
  for (const x of [-0.45, 0.45]) ends.box(m.gloss, doorAt + x, stepUp + (tall - stepUp) / 2, deepIn - 0.105, 0.02, tall - stepUp, 0.02, { colour: 0x143a5e, cut: 3 })
  // White panels that somebody put down here and nobody took away.
  for (const [x, w, turn] of [[-1.75, 1.35, 0.09], [-1.45, 1.25, 0.05]]) {
    ends.into(x, 0.02, -0.42 + (x + 1.75) * 0.5, { rx: -0.13, ry: turn })
    ends.box(white, 0, 0.95, 0, w, 1.9, 0.03, { colour: 0xe6e8ec, cut: 0.6 })
    for (const i of [-0.42, 0.42]) ends.box(m.wood, i * w, 0.95, -0.025, 0.05, 1.9, 0.02, { colour: 0x7a4a2c, size: 0.8 })
    ends.out()
  }
  ends.out()
  plan.wall(0, -half - 0.02, 7, 0.3)
  plan.wall(1.55, -half + 0.4, 1.9, 0.9, { h: 1.9 })
  for (const s of [-1, 1]) ledgeLamps(ends, s * 2.45, -45, 5.6, 0.25)

  // Hanging things of the middle hall: boxes with pictures, and which side goes where.
  for (const z of boxes) {
    const n = (round(z / 5) + 20) % 5
    parts.hanging(ends, { x: 0, y: boxHigh, z, yaw: 0, w: 1.45, h: 0.5, deep: 0.14, draw: boxPicture(n), key: 'view' + n, glow: 1.6, hang: 1.6, colour: 0x2b2b2b })
    ends.lamp(0, boxHigh - 0.4, z, { power: 0.04, colour: new T.Color(...tints[n]).getHex(), reach: 5 })
  }
  parts.kit.signs.directions?.(ends, { x: 0, y: 3.25, z: 20.2, yaw: PI, w: 1.9, h: 0.95, hang: 0.9 })
  // A rib where the vault changes.
  const ribIn = hallCut, ribOut = barrelCut(0.02)
  for (const [turn, z] of [[0, 20.02], [PI, 20]]) {
    ends.into(0, 0, z, turn)
    ends.add(plaster, between((t) => { const [x, y] = ribIn(t); return [x * 0.965, y > ledge ? ledge + (y - ledge) * 0.95 : y] }, (t) => { const [x, y] = ribOut(t); return [x * 1.04, y * 1.02] }, turn ? -0.0 : -0.16, bend(48), 1, 5), 0, 0, 0, { colour: 0xe2e1dc })
    ends.out()
  }
  ends.add(plaster, sheet(1, bend(44), (u, v) => { const [x, y] = ribIn(1 - v); return [x * 0.965, y > ledge ? ledge + (y - ledge) * 0.95 : y, 19.86 + 0.16 * u] }), 0, 0, 0, { colour: 0xe2e1dc })
  await step(0.5)
  const endLight = { ambient: 0x74736f, ground: 0.8 }
  ends.done(below, endLight)
  await step(0.56)

  // ---------------------------------------------------------------- the crown lamps of the corridor
  const tubes = heap({ seed: 16 })
  tubes.box(white, 0, crown - 0.045, 0, 0.13, 0.05, pitch, { colour: 0xe4e4e0, glow: 0.55, cut: 3 })
  for (let i = 0; i < 7; i++) {
    const z = -pitch / 2 + (pitch * (i + 0.5)) / 7
    tubes.rod(white, 0, crown - 0.115, z - 0.65, 0, crown - 0.115, z + 0.65, 0.042, { colour: 0xfffdf4, glow: 3.6, sides: 6 })
  }
  setUp(tubes.done(null, light), blind.map((z) => ({ z })), below, { vary: 0 })

  // ---------------------------------------------------------------- the foot of the escalators
  const low = heap({ seed: 17 }), portalWide = 2.5, portalHigh = 2.95, thick = 0.9, pink = 0xe6d9d2
  const doorway = along([[-portalWide, 0], [-portalWide, portalHigh], [portalWide, portalHigh], [portalWide, 0]])
  const barrelCutFoot = barrelCut(0), roomR = 4.0, roomAxis = 0.95, archOf = (r, a) => along(Array.from({ length: 41 }, (_, i) => {
    const q = PI + asin(a / r) - ((PI + 2 * asin(a / r)) * i) / 40
    return [r * cos(q), max(0, a + r * sin(q))]
  }))
  const footCut = archOf(roomR, roomAxis), footWall = archOf(roomR + 0.08, roomAxis), mouthR = 3.22, mouthCut = archOf(mouthR, roomAxis)
  low.add(plaster, between(doorway, (t) => { const [x, y] = barrelCutFoot(t); return [x * 1.02, y * 1.015] }, half - 0.02, bend(48), 4, 5), 0, 0, 0, { colour: pink })
  low.into(0, 0, half + thick, PI)
  low.add(plaster, between(doorway, footWall, 0, bend(48), 4, 5), 0, 0, 0, { colour: pink })
  low.out()
  low.box(plaster, 0, portalHigh + 0.05, half + thick / 2, 2 * portalWide, 0.1, thick, { colour: pink, size: 5, cut: 0.6 })
  for (const s of [-1, 1]) {
    low.box(plaster, s * (portalWide + 0.05), portalHigh / 2, half + thick / 2, 0.1, portalHigh, thick, { colour: pink, size: 5, cut: 0.6 })
    // The iron gates that close at night, folded away.
    for (let i = 0; i < 9; i++) low.box(m.gloss, s * (portalWide - 0.04 - (i % 2) * 0.03), 1.38, half + 0.06 + i * 0.093, 0.045, 2.72, 0.09, { colour: 0x3b332c, cut: 0.9 })
    low.box(granite, s * (portalWide + 0.02), 0.22, half + thick / 2, 0.14, 0.44, thick + 0.06, { size: 2.8, cut: 1 })
    for (const [z, x0, x1] of [[half - 0.02, portalWide, 3.3], [half + thick + 0.02, portalWide, 3.85]]) low.box(granite, (s * (x0 + x1)) / 2, 0.31, z, x1 - x0, 0.62, 0.05, { size: 2.8, cut: 1 })
    plan.wall(s * (portalWide + 0.9), half + thick / 2, 1.8, thick + 0.1)
    plan.wall(s * (roomR - 0.05), (half + footEnd) / 2 + 0.4, 0.4, footEnd - half)
    plan.wall(s * (mouthR + 0.5), footEnd + 0.1, 1.0, 0.4)
    parts.barrier(low, { from: [s * 3.95, footEnd - 0.15], to: [s * 3.2, footEnd - 0.15] })
  }
  low.add(plaster, sheet(bend(40), bend(7), (u, v) => { const [x, y] = footCut(u); return [x, y, half + thick + (footEnd - half - thick) * v, (u * 11) / 5, v * 1.3] }))
  low.into(0, 0, footEnd, 0)
  low.add(plaster, between(mouthCut, footWall, 0, bend(44), 2, 5), 0, 0, 0)
  // A rim that closes the joint between this wall and the tunnel.
  low.add(plaster, between(archOf(mouthR - 0.05, roomAxis), archOf(mouthR + 0.05, roomAxis), -0.015, bend(44), 1, 5), 0, 0, 0, { colour: 0xd9d3c6 })
  low.out()
  for (const s of [-1, 1]) low.box(granite, s * 3.9, 0.31, (half + thick + footEnd) / 2, 0.1, 0.62, footEnd - half - thick, { size: 2.8, cut: 1 })
  low.add(ground, sheet(bend(12), bend(12), (u, v) => {
    const x = 4 * (2 * u - 1), z = footEnd - (footEnd - half) * v
    return [x, 0, z, x / 2.5, z / 2.5]
  }))
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) low.rod(white, s * 2.95, 3.35, half + thick + 0.25 + i * 1.45, s * 2.95, 3.35, half + thick + 1.55 + i * 1.45, 0.032, { colour: 0xfffdf4, glow: 3.6, sides: 6 })
    low.lamp(s * 2.7, 3.2, 54, { long: 5.6, ry: PI / 2, power: 0.34, colour: 0xfffaf0, reach: 9 })
  }
  low.lamp(0, crown - 0.4, 45, { long: 9, ry: PI / 2, power: 0.34, colour: 0xfffaf0, reach: 9 })
  // Two lists over the doorway, for those who come down.
  for (const [x, dir] of [[-1.25, 1], [1.25, -1]]) parts.hanging(low, { x, y: 3.42, z: half + thick + 0.12, yaw: PI, w: 1.7, h: 0.62, deep: 0.08, hang: 0, glow: 0.8, colour: 0x1e1e1e, key: 'list' + dir, lines: dir > 0 ? [['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 0.15, '#222', 700], ['ՍԱՍՈՒՆՑԻ ԴԱՎԻԹ · ԳՈՐԾԱՐԱՆԱՅԻՆ', 0.12, '#222'], ['ՇԵՆԳԱՎԻԹ', 0.12, '#222'], ['ԳԱՐԵԳԻՆ ՆԺԴԵՀԻ ՀՐԱՊԱՐԱԿ', 0.14, '#b3202a', 700]] : [['ԴԵՊԻ ԿԱՅԱՐԱՆՆԵՐ', 0.15, '#222', 700], ['ՀԱՆՐԱՊԵՏՈՒԹՅԱՆ ՀՐԱՊԱՐԱԿ · ԵՐԻՏԱՍԱՐԴԱԿԱՆ', 0.12, '#222'], ['ՄԱՐՇԱԼ ԲԱՂՐԱՄՅԱՆ', 0.12, '#222'], ['ԲԱՐԵԿԱՄՈՒԹՅՈՒՆ', 0.14, '#b3202a', 700]] })
  parts.hanging(low, { x: 0, y: 3.5, z: half - 0.12, yaw: 0, w: 1.7, h: 0.5, deep: 0.08, hang: 0, lines: 'exit', glow: 0.9 })
  const post = parts.booth(low, { x: -3.15, z: 54.4, yaw: -0.5, kind: 'slats' })
  await step(0.6)

  // ---------------------------------------------------------------- the escalators
  const steep = heap({ seed: 18 })
  const moving = parts.escalator(steep, { x: 0, z: footEnd, y: 0, yaw: PI, rise, lanes, wood: true, panel: 0xb5682c, deck: 0xc06a2a, lamps: 'lines', posters: 4.6, flags: { colour: '#b9211f' }, vault: { r: mouthR, axis: roomAxis, material: plaster, size: 5, colour: 0xc9bfab, band: 0x7f1d1c } })
  void moving
  await step(0.66)
  steep.done(way, { ambient: 0x4f4c46, ground: 0.8 })
  low.done(way, { ambient: 0x74736f, ground: 0.8 })
  await step(0.74)

  // ---------------------------------------------------------------- the gate hall
  const top = heap({ seed: 19 }), { z0, z1, y: gy, h: gh, x: gx } = gate, mid = (z0 + z1) / 2
  const stone = polish(paint.lit({ map: travertine() }), { room: starRoom, door: [99, 100], gloss: 0.16, face: 0.03, grain: 0.3, name: 'star' })
  const paved = polish(paint.lit({ map: floorPicture }), { room: starRoom, door: [99, 100], ...slabsOf, gloss: 0.05, face: 0.055, name: 'star' })
  await step(0.78)
  top.add(paved, sheet(bend(26), bend(24), (u, v) => { const x = gx * (2 * u - 1), z = z1 - (z1 - z0) * v; return [x, gy, z, x / 2.5, z / 2.5] }), 0, 0, 0, { colour: new T.Color(0.6, 0.5, 0.45) })
  top.into(0, gy, 0).add(plaster, sheet(bend(22), bend(20), (u, v) => { const x = gx * (2 * u - 1), z = z0 + (z1 - z0) * v; return [x, gh, z, x / 5, z / 5] }), 0, 0, 0, { colour: 0xe8e6e0 }).out()
  // Walls of brown travertine; the way down is cut out of one, the street doors out of another.
  const flat = (w) => along([[-w, 0], [-w, gh], [w, gh], [w, 0]]), doorsWide = 3.7, doorsHigh = 2.75
  top.into(0, gy, z0, PI)
  top.add(stone, between(mouthCut, flat(gx), 0, bend(44), 5, 3.4))
  // The white shell round the mouth of the escalators.
  const shell = (v) => archOf(mouthR + 0.06 + 0.75 * v * v, roomAxis)
  const shells = Array.from({ length: 6 }, (_, i) => shell(i / 5))
  top.add(plaster, sheet(bend(40), 5, (u, v) => { const [x, y] = shells[round(v * 5)](1 - u); return [x, y, -1.35 * v, u * 2, v * 0.3] }), 0, 0, 0, { colour: 0xf1ede2 })
  top.add(plaster, between(shells[5], archOf(mouthR + 0.98, roomAxis), -1.35, bend(40), 1, 5), 0, 0, 0, { colour: 0xe4dfd2 })
  const rim = archOf(mouthR + 0.98, roomAxis)
  top.add(plaster, sheet(bend(40), 2, (u, v) => { const [x, y] = rim(u); return [x, y, -1.35 * v, u * 2, v * 0.3] }), 0, 0, 0, { colour: 0xe9e4d8 })
  top.out()
  top.into(0, gy, z1).add(stone, between(along([[-doorsWide, 0], [-doorsWide, doorsHigh], [doorsWide, doorsHigh], [doorsWide, 0]]), flat(gx), 0, bend(48), 5, 3.4)).out()
  for (const s of [-1, 1]) {
    top.into(s * gx, gy, mid, (s * PI) / 2).add(stone, sheet(bend(20), bend(7), (u, v) => { const x = ((z1 - z0) / 2) * (1 - 2 * u); return [x, gh * v, 0, x / 3.4, (gh * v) / 3.4] })).out()
    plan.wall(s * (gx + 0.15), mid, 0.4, z1 - z0, { y: gy, h: gh })
    plan.wall((s * (gx + mouthR + 0.1)) / 2, z0 + 0.3, gx - mouthR - 0.1, 1.0, { y: gy, h: gh })
    plan.wall(s * (mouthR + 0.6), z0 + 0.75, 0.7, 1.4, { y: gy, h: 2.6 })
    plan.wall((s * (gx + doorsWide)) / 2, z1 + 0.1, gx - doorsWide, 0.4, { y: gy, h: gh })
    top.box(granite, s * (gx - 0.02), gy + 0.07, mid, 0.05, 0.14, z1 - z0, { size: 2.8, cut: 2, colour: 0x6a6462 })
  }
  // The star.
  for (const [ax, az, bx, bz] of star) {
    const len = hypot(bx - ax, bz - az), n = max(1, round(len / 1.25)), at = (t) => [ax + (bx - ax) * t, az + (bz - az) * t]
    for (let i = 0; i < n; i++) {
      const [x, z] = at((i + 0.05) / n), [xx, zz] = at((i + 0.95) / n)
      top.rod(white, x, gy + gh - 0.09, z, xx, gy + gh - 0.09, zz, 0.034, { colour: 0xf6f9ff, glow: 3.6, sides: 6 })
    }
    const [cx, cz] = at(0.5)
    top.box(white, cx, gy + gh - 0.035, cz, len, 0.05, 0.09, { ry: -atan2(bz - az, bx - ax), colour: 0xa9a9a4, cut: 1.5 })
    top.lamp(cx, gy + gh - 0.95, cz, { long: len, ry: -atan2(bz - az, bx - ax), power: len > 2 ? 0.09 : 0.03, colour: 0xf3f7ff, reach: 14 })
  }
  // Gates, booth, rails with red boards.
  const gz = z0 + 6.2
  parts.gates(top, { x: 0.4, z: gz, y: gy, yaw: 0, count: 7, pitch: 0.92, kind: 'tripod' })
  const rowHalf = (7 * 0.92 + 0.26) / 2
  parts.barrier(top, { from: [0.4 + rowHalf + 0.05, gz], to: [gx - 0.1, gz], y: gy, panel: 'red' })
  parts.barrier(top, { from: [-gx + 0.1, gz], to: [0.4 - rowHalf - 1.55, gz], y: gy, panel: 'red' })
  const guard = parts.booth(top, { x: 0.4 - rowHalf - 0.8, z: gz, y: gy, yaw: PI / 2, kind: 'slats' })
  parts.barrier(top, { from: [0.4 - rowHalf - 1.5, gz + 0.8], to: [0.4 - rowHalf - 1.5, gz + 4.2], y: gy, panel: 'red' })
  parts.plate(top, { x: 0.4 - rowHalf - 0.8, y: gy + 2.72, z: gz, yaw: PI, kind: 'exit', both: true })
  parts.vending(top, { x: -gx + 0.5, z: gz + 5.5, y: gy, yaw: PI / 2, kind: 'orange' })
  parts.vending(top, { x: -gx + 0.55, z: gz + 7.2, y: gy, yaw: PI / 2, kind: 'red' })
  // The white glass kiosks where cards are sold.
  for (const [x, z, w, d] of [[gx - 1.35, gz + 4.2, 2.6, 4.4], [gx - 1.35, gz + 9.2, 2.6, 4.2]]) {
    const h = 2.35, frame = { colour: 0xe8e8e4 }
    top.into(x, gy, z)
    for (const y of [0.05, 0.92, h]) for (const s of [-1, 1]) {
      top.box(m.gloss, 0, y, (s * d) / 2, w, 0.07, 0.06, { ...frame, cut: 2 })
      top.box(m.gloss, (s * w) / 2, y, 0, 0.06, 0.07, d, { ...frame, cut: 2 })
    }
    for (const s of [-1, 1]) {
      top.box(m.gloss, 0, 0.48, (s * d) / 2, w, 0.84, 0.03, { colour: 0xd9dbd8, cut: 1.2 })
      for (let i = 0; i <= 3; i++) top.box(m.gloss, -w / 2 + (w * i) / 3, h / 2, (s * d) / 2, 0.05, h, 0.06, { ...frame, cut: 3 })
      top.box(m.glass, 0, (0.92 + h) / 2, (s * d) / 2, w, h - 0.95, 0.01)
    }
    top.box(m.gloss, -w / 2, 0.48, 0, 0.03, 0.84, d, { colour: 0xd9dbd8, cut: 1.2 })
    for (let i = 0; i <= 5; i++) top.box(m.gloss, -w / 2, h / 2, -d / 2 + (d * i) / 5, 0.06, h, 0.05, { ...frame, cut: 3 })
    top.box(m.glass, -w / 2, (0.92 + h) / 2, 0, 0.01, h - 0.95, d)
    top.box(m.gloss, 0, h + 0.05, 0, w + 0.1, 0.05, d + 0.1, { colour: 0xcfd0cc, cut: 1.5 })
    // Shelves, small coloured things, a lamp that is always on.
    const things = [0xc8432f, 0xe2b13c, 0x3f7f4c, 0x2d5b9c, 0xe9e4d8, 0x7a3f8c, 0xd98a3a]
    for (let r = 0; r < 4; r++) {
      top.box(m.wood, w / 2 - 0.25, 0.7 + r * 0.42, 0, 0.36, 0.03, d - 0.2, { colour: 0xcbb393, size: 1, cut: 2 })
      for (let i = 0; i < (phone ? 6 : 15); i++) top.box(m.gloss, w / 2 - 0.28, 0.8 + r * 0.42, -d / 2 + 0.3 + (i / (phone ? 6 : 15)) * (d - 0.5), 0.14, 0.12 + 0.1 * ((i * 3 + r) % 3) / 2, 0.12, { colour: things[(i * 5 + r * 3) % 7], cut: 9 })
    }
    top.rod(white, 0, h - 0.08, -d / 2 + 0.4, 0, h - 0.08, d / 2 - 0.4, 0.025, { colour: 0xffffff, glow: 2.4, sides: 6 })
    top.lamp(0, h - 0.3, 0, { long: d - 0.8, ry: PI / 2, power: 0.2, colour: 0xf4f8ff, reach: 5 })
    top.out()
    plan.wall(x, z, w, d, { y: gy, h, clear: true })
  }
  // A round clock and a digital one over the way in, a long sheet above the escalators.
  const clockAt = [-gx + 0.03, gy + 3.35, mid + 1.2]
  top.into(...clockAt, -PI / 2)
  top.rod(m.gloss, 0, 0, 0, 0, 0, -0.05, 0.24, { colour: 0x2a2a2a, sides: 24 })
  top.rod(m.gloss, 0, 0, -0.05, 0, 0, -0.056, 0.21, { colour: 0xf2f1ea, sides: 24 })
  for (let i = 0; i < 12; i++) top.box(m.gloss, 0.175 * sin((i * PI) / 6), 0.175 * cos((i * PI) / 6), -0.06, 0.012, i % 3 ? 0.028 : 0.05, 0.006, { rz: (i * PI) / 6, colour: 0x1c1c1c, cut: 9 })
  top.out()
  parts.clock(top, { x: 0, y: gy + 3.35, z: z1 - 0.07, yaw: 0, dir: 1, h: 0.17, second: false })
  parts.board(top, { x: 0, y: gy + 3.55, z: z1 - 0.02 - 0.0, yaw: 0, w: 0.01, h: 0.01, key: 'dot', draw: () => {} })
  parts.board(top, { x: -7.4, y: gy + 2.35, z: z0 + 0.02, yaw: PI, w: 4.6, h: 0.72, key: 'welcome', draw: (g, W, H) => {
    g.fillStyle = '#e9ebee'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.fillStyle = '#1f3f96'
    g.fillRect(-9, H * 0.86, W + 18, H)
    write(g, W, H * 0.9, [['ԲԱՐԻ ՃԱՆԱՊԱՐՀ', 0.42, '#20304e', 800], ['Բռնվեք բազրիքից · Please hold the handrail', 0.2, '#39465e']])
  } })
  for (const [i, x] of [-7, -5, 6.2].entries()) parts.poster(top, { x, y: gy + 1.75, z: z1 - 0.03, yaw: 0, w: 1.1, h: 1.65, kind: i + 1 })
  parts.bin(top, { x: -4.4, z: z1 - 0.5, y: gy })
  parts.bin(top, { x: 4.4, z: z1 - 0.5, y: gy })
  parts.camera(top, { x: gx - 0.05, y: gy + 3.7, z: z0 + 2, yaw: -PI / 2 })
  await step(0.84)

  // The street doors, and the light of the day behind them.
  const leaves = 6, each = (2 * doorsWide) / leaves
  top.into(0, gy, z1)
  for (let i = 0; i <= leaves; i++) top.box(m.metal, -doorsWide + i * each, doorsHigh / 2, 0.06, i % 2 ? 0.05 : 0.09, doorsHigh, 0.12, { colour: 0x9b9d9e, cut: 0.7 })
  for (const y of [0.04, 0.95, 2.18, doorsHigh - 0.03]) top.box(m.metal, 0, y, 0.06, 2 * doorsWide, y === 0.95 ? 0.05 : 0.08, 0.08, { colour: 0x9b9d9e, cut: 0.7 })
  for (let i = 0; i < leaves; i++) {
    top.rod(m.metal, -doorsWide + (i + (i % 2 ? 0.12 : 0.88)) * each, 0.8, -0.05, -doorsWide + (i + (i % 2 ? 0.12 : 0.88)) * each, 1.35, -0.05, 0.014, { colour: 0xc9c9c5 })
    top.box(m.glass, -doorsWide + (i + 0.5) * each, 1.1, 0.06, each - 0.08, 2.1, 0.008)
  }
  top.box(m.rough, 0, -0.03, 2.4, 2 * doorsWide + 5, 0.05, 4.8, { colour: 0x9a9388, size: 2, cut: 1.2, glow: 0.55 })
  for (const s of [-1, 1]) top.box(m.rough, s * (doorsWide + 0.35), doorsHigh / 2, 2.4, 0.1, doorsHigh + 0.4, 4.8, { colour: 0xa89d8a, size: 2, cut: 1.2, glow: 0.5 })
  top.box(m.rough, 0, doorsHigh + 0.1, 0.9, 2 * doorsWide + 2, 0.1, 1.9, { colour: 0x6d675e, cut: 2, glow: 0.4 })
  top.out()
  const street = new T.Mesh(new T.PlaneGeometry(2 * doorsWide + 7, 5.4), new T.MeshBasicMaterial({ map: outsidePicture(), color: 0xf2f2f2, fog: false }))
  street.position.set(0, gy + 1.95, z1 + 4.8)
  street.rotation.y = PI
  above.add(street)
  top.lamp(0, gy + 2.1, z1 + 0.9, { long: 6.4, power: 0.5, colour: 0xe9f1ff, reach: 9 })
  top.lamp(0, gy + 1.6, z0 - 1.5, { power: 0.16, colour: 0xfff4e2, reach: 6 })
  top.done(above, { ambient: 0x77716a, ground: 0.85 })
  await step(0.92)

  // ---------------------------------------------------------------- where you can walk
  for (const s of [-1, 1]) plan.floor(s * (edge / 2 + 1), 0, edge - 2, 2 * half)
  plan.floor(0, 0, 4.2, 2 * half)
  plan.floor(0, (half + footEnd) / 2, 8, footEnd - half)
  plan.floor(0, mid, 2 * gx, z1 - z0, gy)
  plan.wall(0, z1 + 0.2, 2 * doorsWide, 0.3, { y: gy, h: gh })
  const openHalf = 1.5
  for (const s of [-1, 1]) {
    for (const z of open) for (const e of [-1, 1]) plan.wall((s * axis) / 2, z + e * (openHalf + (pitch / 2 - openHalf) / 2), axis - 2 * foot, pitch / 2 - openHalf)
    plan.wall((s * axis) / 2, 35, axis - 2 * foot - 0.5, 30)
    // For the camera only, over your head: the leaning frames and the shelf of the lamps.
    for (const z of open) {
      plan.wall((s * axis) / 2, z + pitch / 2, 2.9, pitch - 2 * hole + 0.5, { y: 1.75, h: 1.5 })
      plan.wall((s * axis) / 2, z, 3, 2 * hole, { y: 2.55, h: 1.5 })
    }
  }

  // ---------------------------------------------------------------- people
  const E = PI / 2, sit = (x, z, yaw, more) => crowd.add({ x, z, y: 0, yaw, pose: 'sit', seat, solid: false, ...more })
  crowd.add({ ...guard.seat, style: 1, face: 3, shirt: 0x39506e, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Քարտը այստեղ, խնդրեմ։', 'Good day. Your card goes here, please.'], ['Ներքևում ամենագեղեցիկ կամարներն են։', 'The most beautiful arches are down there.']] })
  sit(3.42, -8.2, -E, { style: 3, face: 6, shirt: 0x7a6a58, lines: [['Կամարները շրջանակի պես են, չէ՞։', 'The arches are like a ring, aren’t they?'], ['Մեր ժամանակ այս կայարանը «Հոկտեմբերյան» էր։', 'In our day this station was called Hoktemberyan.']] })
  crowd.add({ x: 6.6, z: 3.4, y: 0, yaw: E, pose: 'phone', style: 4, face: 9, shirt: 0x2f3a46 })
  crowd.add({ x: -6.9, z: -13, y: 0, yaw: -E, pose: 'stand', style: 5, face: 2, shirt: 0x8d8578 })
  crowd.add({ x: 1.6, z: 40, y: 0, yaw: PI, style: 2, face: 11, shirt: 0x50443c, path: [[1.5, 47], [1.3, 24], [1.2, -34], [1.9, -36], [1.9, 24], [1.6, 47]], speed: 1.25 })
  if (!phone) {
    crowd.add({ x: 6.2, z: -23, y: 0, yaw: 2.2, pose: 'chat', style: 6, face: 5, shirt: 0x6d3b38, lines: [['Հինգ րոպեից գնացքը կգա։', 'The train comes in five minutes.']] })
    crowd.add({ x: 6.95, z: -22.3, y: 0, yaw: -0.9, pose: 'stand', style: 3, face: 13, shirt: 0x33414f })
    sit(-3.42, 11.4, E, { style: 5, face: 8, shirt: 0x44505a })
    sit(-axis + 3.42, 33.4, -E, { style: 2, face: 14, shirt: 0x776f86, seat: seat + 0.06 })
    crowd.add({ x: -1.4, z: -20, y: 0, yaw: 0, style: 9, face: 4, shirt: 0x8c5a4a, path: [[-1.4, 22], [-1.2, 46], [-2, 46], [-2, -30], [-1.4, -30]], speed: 1.1 })
    crowd.add({ x: -6.2, z: gz + 6.6, y: gy, yaw: -E, pose: 'phone', style: 4, face: 1, shirt: 0x9a9184 })
    crowd.add({ x: 7.2, z: gz + 4.4, y: gy, yaw: E, pose: 'stand', style: 6, face: 10, shirt: 0x3f4a3a })
  }
  void [post, stage]
  await step(1)

  return {
    entry: { x: 0, z: z1 - 3.6, y: gy, yaw: 0 }, platform: { x: 0, z: 3, y: 0, yaw: 0 },
    exits: [{ x: 0, z: z1 - 0.5, y: gy, r: 2.4, text: 'Go up to the street' }],
    // For tests: where each lane begins.
    lanes: { down: { x: 1.02 * 2, z: z0 + 1.2, y: gy, yaw: 0 }, up: { x: -1.02 * 2, z: footEnd - 1, y: 0, yaw: PI } },
    lens: (p) => (abs(p.x) > 2.7 && abs(p.x) < 5.3 && p.z < 20 && p.y < 1 ? { back: 1.9, up: 1.62, side: 0.3, fov: 64 } : p.z > footEnd - 1 && p.z < z0 + 1 ? { back: 2.3, up: 1.7, side: 0.2, fov: 62 } : { back: 2.9, up: 1.66, side: 0.5, fov: 62 }),
    where: (p) => [stop.hy, stop.name, p.y > gy - 1 ? 'GATE HALL' : p.z > half ? 'ESCALATORS' : 'YEREVAN METRO'],
    // Up in the gate hall nothing of the line can be seen.
    below: (p) => p.y > 9,
    update(dt, t, you, tables) {
      parts.update(dt, t, you, tables)
      // What cannot be seen from here is not drawn.
      below.visible = you.y < 9
      above.visible = you.z > 47
    },
    dispose() {
      group.traverse((o) => o.isInstancedMesh && o.dispose())
    },
  }
}
