// Shengavit, 1985: the only station of Yerevan under one single vault. Rough grey concrete
// from track to track, eight dark metal pillars with gold corners that do not reach it, a
// row of square lamps on wires, white end wall with drawn petals around the tunnels. The
// gate hall lies like a balcony over the southern end, under the same vault, in warm light.
import * as T from 'three'
import { dice, painted } from './outingKit.js'
import { metroParts, write } from './metroParts.js'
import { posters } from './metroPosters.js'
import { drift, gleam, grain, plate, polished, rows, shaded, shape, sheet, speckle } from './metroWest.js'

// Close enough to zero is zero.
const i0 = (v) => (Math.abs(v) < 1e-6 ? 0 : v)
const { PI, sin, cos, atan2, sqrt, abs, max, min, hypot, SQRT1_2 } = Math

// Metres. −z is the end with the way out.
const W = 4.55, north = 46, foot = -50, south = -84, V = 3, stairTop = -56.4
// The vault: a flat round line from wall to wall.
const R = 11.42, axis = 6.3 - R, spring = [8.55, 2.45]
const vaultAt = (x) => axis + sqrt(R * R - x * x)
// The lower wall, row by row: upright above, then leaning towards the track.
const wall = [[8.52, 2.42], [8.51, 2.22], [8.49, 1.7], [8.47, 1.34], [8.45, 1.07], [8.39, 0.8], [8.3, 0.53], [8.19, 0.26], [8.05, -0.03]]
// The lamps: white panels over the platform, warm bulbs in the gate hall.
const first = -46, pace = 5.3, lampHalf = 0.46, lampY = 4.85, bulbY = V + 2.45
const panels = Array.from({ length: 17 }, (_, i) => first + i * pace), bulbs = [-58.5, -63, -67.5, -72, -76.5, -81].flatMap((z) => [[-2.2, z], [2.2, z + 1.6]])
const pillars = Array.from({ length: 8 }, (_, i) => -45 + 10 * i)
const doors = { 1: [-38, -21, 6, 23], '-1': [-29, -21, 23, 37] }

// ---------------------------------------------------------------- what the floor mirrors
// The vault with the light of the lamps on it, the lamps, the pillars, the white end wall.
const f = (v) => Number(v).toFixed(4)
const vaultSeen = `
vec3 onVault(vec3 p,vec3 r){
  float py=p.y-(${f(axis)}),a=r.x*r.x+r.y*r.y,b=p.x*r.x+py*r.y,c=p.x*p.x+py*py-${f(R * R)};
  return p+r*(-b+sqrt(max(0.,b*b-a*c)))/max(a,1e-5);
}`
const platformSeen = `${vaultSeen}
uniform float posts[8];
float field(float d,float wide,float s){return smoothstep(wide+s,wide-s,abs(d))*wide/(wide+s*.55);}
vec3 seen(vec3 p,vec3 r,float soft){
  r.y=max(r.y,.004);
  vec3 hit=onVault(p,r);
  float k=clamp(floor((hit.z-(${f(first)}))/${f(pace)}+.5),0.,16.),dz=hit.z-(${f(first)}+k*${f(pace)}),d2=hit.x*hit.x+(hit.y-${f(lampY)})*(hit.y-${f(lampY)})+dz*dz;
  vec3 col=vec3(.41,.41,.42)*(.2+1.7/(d2+1.2));
  if(hit.y<2.45)col=vec3(.3,.29,.265);
  float way=1.+soft*1.6*length(hit-p);
  if(r.z>.001){
    // The end wall with its two dark tunnels, soft in the stone.
    vec3 q=p+r*(${f(north)}-p.z)/r.z;
    float hole=smoothstep(2.55+way*.4,2.55-way*.4,length(vec2(abs(q.x)-${f(6)},q.y-.53)));
    col=mix(col,mix(vec3(.4),vec3(.02),hole),smoothstep(-way,way,hit.z-${f(north)}));
  }
  col=mix(col,vec3(.09,.06,.04),smoothstep(way,-way,hit.z-(${f(foot - 2)})));
  // The panels: sharp near your feet, long soft streaks further away.
  float t=(${f(lampY)}-p.y)/r.y,far=length(r.xz)/r.y;
  vec2 at=p.xz+r.xz*t;
  k=floor((at.y-(${f(first)}))/${f(pace)}+.5);
  float s=soft*(${f(lampY)}-p.y)*(1.+far*.5),sz=s*(1.+far*1.6),lamp=0.;
  for(int i=-1;i<=1;i++){float q=k+float(i);if(q>=0.&&q<=16.)lamp+=field(at.y-(${f(first)}+q*${f(pace)}),${f(lampHalf)},sz);}
  col+=vec3(21.,21.8,23.)*field(at.x,${f(lampHalf)},s)*min(1.,lamp);
  float l2=max(1e-4,dot(r.xz,r.xz));
  for(int i=0;i<8;i++){
    vec2 to=vec2(0.,posts[i])-p.xz;float u=dot(to,r.xz)/l2;
    if(u<=0.)continue;
    float d=abs(to.x*r.z-to.y*r.x)/sqrt(l2),y=p.y+r.y*u,e=soft*u*.7+.01,on=smoothstep(.41+e,.41-e,d)*smoothstep(${f(2.85)}+e,${f(2.85)}-e,y);
    vec3 own=mix(vec3(.05,.045,.036),vec3(.85),smoothstep(.02+e,.0,abs(y-2.05)-.18));
    col=mix(col,own,on);
  }
  return col;
}`
const gateSeen = `${vaultSeen}
uniform vec2 bulbs[12];
vec3 seen(vec3 p,vec3 r,float soft){
  r.y=max(r.y,.004);
  vec3 hit=onVault(p,r),col=vec3(.045,.032,.022);
  col=mix(col,vec3(.12,.12,.125),smoothstep(-2.,2.,hit.z-(${f(stairTop + 3)})));
  for(int i=0;i<12;i++){
    vec3 to=vec3(bulbs[i].x,${f(bulbY)},bulbs[i].y),h=hit-to;
    col+=vec3(.42,.29,.18)*.34/(dot(h,h)+.35);
    to-=p;
    float u=max(0.,dot(to,r)),w=.05+soft*u*.5;
    vec3 off=to-r*u;
    off.y*=.36;
    col+=vec3(8.,5.2,2.8)*min(1.,.012/(w*w))*exp(-dot(off,off)/(w*w));
  }
  return col;
}`

// ---------------------------------------------------------------- the letters
// Thin lines and full circles, as they stand on the wall. y goes up, 1 is the height.
const arcs = (g, s, x, y, r, a, b) => g.arc(x * s, -y * s, r * s, -a, -b, b > a)
const glyphs = {
  Շ: [0.98, (g, s, l) => (l([0, 1], [0.42, 1], [0.92, 0.56]), l(() => arcs(g, s, 0.45, 0.43, 0.41, 1.75, 2 * PI + 0.05)))],
  Ե: [0.95, (g, s, l) => l((to) => (to(0, 1), arcs(g, s, 0.43, 0.43, 0.43, PI, 2 * PI), to(0.86, 0.56), to(0, 0.56)))],
  Ն: [1.18, (g, s, l) => l((to) => (to(0, 1), to(0.34, 1), arcs(g, s, 0.75, 0.42, 0.41, PI, 2 * PI), to(1.16, 0.52)))],
  Գ: [0.98, (g, s, l) => (l(() => arcs(g, s, 0.39, 0.6, 0.39, 0, 2 * PI)), l([0.8, 0.96], [0.8, 0]), l([0.32, 0.24], [0.96, 0.4]))],
  Ա: [1.06, (g, s, l) => (l((to) => (to(0, 1), arcs(g, s, 0.4, 0.42, 0.4, PI, 2 * PI), to(0.8, 1))), l([0.8, 0.42], [0.8, 0], [1.04, 0]))],
  Վ: [1.02, (g, s, l) => (l((to) => (to(0, 0.72), arcs(g, s, 0.38, 0.42, 0.38, PI, 2 * PI), to(0.76, 1))), l([0.76, 0.42], [0.76, 0], [1, 0]))],
  Ի: [0.8, (g, s, l) => (l([0, 1], [0, 0]), l((to) => (arcs(g, s, 0.37, 0.45, 0.37, PI, 0), to(0.74, 0.24))))],
  Թ: [1.36, (g, s, l) => (l((to) => (to(0, 0), arcs(g, s, 0.49, 0.5, 0.49, PI, 0), arcs(g, s, 0.74, 0.32, 0.25, 0.7, -PI - 1.1))), l([0.62, 0.52], [1.34, 0.52]))],
  Ш: [1.4, (g, s, l) => (l([0, 1], [0, 0], [1.36, 0], [1.36, 1]), l([0.68, 0], [0.68, 1]))],
  Е: [0.78, (g, s, l) => (l([0.74, 1], [0, 1], [0, 0], [0.74, 0]), l([0, 0.52], [0.74, 0.52]))],
  Н: [1, (g, s, l) => (l([0, 1], [0, 0]), l([0.96, 1], [0.96, 0]), l([0, 0.5], [0.96, 0.5]))],
  Г: [0.42, (g, s, l) => l([0, 0], [0, 1], [0.56, 1])],
  А: [1.36, (g, s, l) => (l([0, 0], [0.7, 1], [1.32, 0]), l([0.38, 0.5], [1, 0.5]))],
  В: [0.88, (g, s, l) => l((to) => (to(0, 0), to(0, 1), to(0.5, 1), arcs(g, s, 0.55, 0.76, 0.24, PI / 2, -PI / 2), to(0, 0.52), to(0.5, 0.52), arcs(g, s, 0.55, 0.26, 0.26, PI / 2, -PI / 2), to(0, 0)))],
  И: [1.08, (g, s, l) => l([0, 1], [0, 0], [1.04, 1], [1.04, 0])],
  Т: [0.96, (g, s, l) => (l([0, 1], [0.94, 1]), l([0.5, 1], [0.5, 0]))],
}
// The same letter as a flat bar of metal, bent along the lines: wide and deep in shares of
// its height. Looks to +z, stands on y 0.
function bar(char, thick, deep) {
  const p = [], n = [], uv = [], idx = [], lines = []
  let now
  const pen = { arc(x, y, r, a, b, back) {
    let turn = b - a
    while (back && turn > 0) turn -= 2 * PI
    while (!back && turn < 0) turn += 2 * PI
    const k = max(3, Math.round(abs(turn) / 0.26))
    for (let i = 0; i <= k; i++) now.push([x + r * cos(a + (turn * i) / k), -(y + r * sin(a + (turn * i) / k))])
  } }
  glyphs[char][1](pen, 1, (...pts) => {
    now = []
    if (typeof pts[0] === 'function') pts[0]((x, y) => now.push([x, y]))
    else now.push(...pts)
    lines.push(now.filter((q, i) => !i || hypot(q[0] - now[i - 1][0], q[1] - now[i - 1][1]) > 0.01))
  })
  const quad = (a, b, c, d, nx, ny, nz) => {
    const i = p.length / 3
    for (const q of [a, b, c, d]) {
      p.push(...q)
      n.push(nx, ny, nz)
      uv.push(q[0], q[1])
    }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  for (const line of lines) {
    const ends = line.length - 1, round = hypot(line[0][0] - line[ends][0], line[0][1] - line[ends][1]) < 0.02
    const way = (i) => {
      const [a, b] = [line[i], line[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1])
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    }
    // Both edges of the bar at every point, corners cut to a point.
    const edges = line.map(([x, y], i) => {
      const a = way(i ? i - 1 : round ? ends - 1 : 0), b = way(i < ends ? i : round ? 0 : ends - 1), l = hypot(a[0] + b[0], a[1] + b[1]) || 1, t = [(a[0] + b[0]) / l, (a[1] + b[1]) / l], k = (thick / 2) * min(2.6, 1 / max(0.2, t[0] * a[0] + t[1] * a[1]))
      return [[x - t[1] * k, y + t[0] * k], [x + t[1] * k, y - t[0] * k]]
    })
    for (let i = 0; i < ends; i++) {
      const [[a, b], [c, d]] = [edges[i], edges[i + 1]], [tx, ty] = way(i)
      quad([...b, deep], [...d, deep], [...c, deep], [...a, deep], 0, 0, 1)
      quad([...c, 0], [...a, 0], [...a, deep], [...c, deep], -ty, tx, 0)
      quad([...b, 0], [...d, 0], [...d, deep], [...b, deep], ty, -tx, 0)
    }
    if (!round) for (const [i, s] of [[0, -1], [ends, 1]]) {
      const [a, b] = edges[i], [tx, ty] = way(i ? ends - 1 : 0), [c, d] = s > 0 ? [a, b] : [b, a]
      quad([...d, 0], [...c, 0], [...c, deep], [...d, deep], tx * s, ty * s, 0)
    }
  }
  return shape(p, n, uv, idx)
}
function strokes(g, char, s, thick) {
  g.lineWidth = thick * s
  g.lineCap = 'butt'
  g.lineJoin = 'miter'
  glyphs[char][1](g, s, (...pts) => {
    g.beginPath()
    const to = (x, y) => g.lineTo(x * s, -y * s)
    if (typeof pts[0] === 'function') pts[0](to)
    else pts.forEach((q) => to(...q))
    g.stroke()
  })
  return glyphs[char][0] * s
}
const wide = (word, gap = 0.05) => [...word].reduce((n, c) => n + glyphs[c][0] + gap, -gap)
// The hollows between the lines: beaten brass, dark at one side, bright at the other.
function brass(g, W, H, word = '') {
  const roll = dice(word.length + 3)
  g.fillStyle = '#d6bd82'
  g.fillRect(-9, -9, W + 18, H + 18)
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ['rgba(226,190,112,.17)', 'rgba(120,92,40,.13)', 'rgba(246,222,150,.14)'][i % 3]
    g.beginPath()
    g.ellipse(roll() * W, roll() * H, 0.6 + roll() * 3.4, 0.5 + roll() * 1.6, roll() * 0.6, 0, 7)
    g.fill()
  }
  if (!word) return
  const s = H * 0.94, scale = W / (wide(word) * s + H * 0.12)
  let x = H * 0.06
  for (const c of word) {
    const w = glyphs[c][0] * s
    // Slanting faces that meet in the middle of a letter.
    for (const [a, b, d, tone] of [[[0, 0], [w, 0], [w / 2, H * 0.42], 'rgba(58,38,10,.5)'], [[0, 0], [0, H], [w * 0.45, H / 2], 'rgba(120,84,26,.45)'], [[w, 0], [w, H], [w * 0.55, H / 2], 'rgba(240,206,120,.34)'], [[0, H], [w, H], [w / 2, H * 0.6], 'rgba(255,226,150,.38)']]) {
      g.fillStyle = tone
      g.beginPath()
      for (const [i, j] of [a, b, d]) g.lineTo((x + i) * scale, j)
      g.fill()
    }
    g.save()
    g.scale(scale, 1)
    g.translate(x, H * 0.97)
    g.strokeStyle = 'rgba(40,24,4,.5)'
    strokes(g, c, s, 0.2)
    g.restore()
    x += w + 0.05 * s
  }
}

// ---------------------------------------------------------------- the pictures
const concrete = () => painted(1024, 1024, (g, W, H) => {
  const roll = dice(11)
  g.fillStyle = '#b4b3b1'
  g.fillRect(0, 0, W, H)
  // Thrown on in passes that run round the vault, each a little lighter or darker.
  for (let i = 0; i < 700; i++) {
    const x = roll() * W, y = roll() * H, w = 14 + roll() * 50, h = 10 + roll() * 34
    g.fillStyle = roll() < 0.5 ? 'rgba(212,211,208,.05)' : 'rgba(112,110,108,.045)'
    for (const [i, j] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      g.beginPath()
      g.ellipse(x + i, y + j, w, h, (roll() - 0.5) * 0.3, 0, 7)
      g.fill()
    }
  }
  // Small lumps with a lit and a dark side.
  for (let i = 0; i < 16000; i++) {
    const x = roll() * W, y = roll() * H, r = 0.8 + roll() * 2.2
    g.fillStyle = 'rgba(84,82,80,.16)'
    g.fillRect(x, y + r * 0.7, r * 1.7, r * 0.8)
    g.fillStyle = 'rgba(236,235,232,.17)'
    g.fillRect(x, y, r * 1.6, r * 0.7)
  }
  grain(g, 7, roll)
})
const marble = () => painted(1024, 512, (g, W, H) => {
  const roll = dice(5), row = H / 8
  const tones = ['#d3d5d4', '#d0d3d3', '#cfd1d1', '#d6d4cd', '#d5cdba', '#d3c8b0', '#dad4c5', '#d2c7b0']
  g.fillStyle = '#bbb'
  g.fillRect(0, 0, W, H)
  const tint = new T.Color()
  for (let r = 0; r < 8; r++) {
    let x = -roll() * 100
    while (x < W) {
      const w = r < 3 ? 84 + roll() * 50 : 58 + roll() * 22, k = 0.94 + roll() * 0.1
      tint.set(roll() < 0.92 ? tones[r] : tones[(r + 1 + ((roll() * 2) | 0)) % 8])
      g.fillStyle = `rgb(${tint.clone().convertLinearToSRGB().toArray().map((v) => min(255, v * 255 * k) | 0)})`
      g.fillRect(x, r * row, w, row)
      g.save()
      g.beginPath()
      g.rect(x, r * row, w, row)
      g.clip()
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = `rgba(128,132,138,${0.02 + roll() * 0.05})`
        g.lineWidth = 1 + roll() * 9
        g.beginPath()
        let a = x + roll() * w, b = r * row
        g.moveTo(a, b)
        while (b < (r + 1) * row) g.lineTo((a += (roll() - 0.3) * 26), (b += 6 + roll() * 12))
        g.stroke()
      }
      g.restore()
      g.fillStyle = 'rgba(96,90,80,.4)'
      g.fillRect(x - 0.8, r * row, 1.6, row)
      x += w
    }
    g.fillStyle = 'rgba(80,74,64,.45)'
    g.fillRect(0, (r + 1) * row - 2, W, 2)
    g.fillStyle = 'rgba(255,255,255,.18)'
    g.fillRect(0, r * row, W, 1.4)
  }
  grain(g, 4, roll)
})
// Slabs of dark granite, half as wide as long, every one from another block.
const granite = () => painted(1024, 1024, (g, W, H) => {
  const roll = dice(23), n = 16, m = 8, w = W / n, h = H / m
  for (let i = 0; i < n; i++) for (let j = -1; j < m; j++) {
    const y = (j + (i % 2) / 2) * h, k = roll(), v = k < 0.12 ? 60 + roll() * 5 : k > 0.95 ? 77 + roll() * 4 : 66 + roll() * 7, [a, b] = [roll() * 4, roll() * 4]
    const tone = `rgb(${v + a - 1 | 0},${v + 3 | 0},${v + b - 3 | 0})`
    for (const o of [0, H]) {
      g.fillStyle = tone
      g.fillRect(i * w, y + o, w, h)
      if (y + h <= H && y >= 0) break
    }
  }
  speckle(g, W, H, 26000, ['rgba(20,22,24,.3)', 'rgba(190,192,190,.16)', 'rgba(120,118,112,.2)', 'rgba(10,10,12,.28)'], roll, 2)
  g.fillStyle = 'rgba(28,28,28,.45)'
  for (let i = 0; i < n; i++) {
    g.fillRect(i * w - 0.9, 0, 1.8, H)
    for (let j = 0; j <= m; j++) g.fillRect(i * w, ((j + (i % 2) / 2) % m) * h - 0.9, w, 1.8)
  }
  // Scratches of forty years.
  g.lineWidth = 0.7
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(210,212,210,${0.05 + roll() * 0.12})`
    const x = roll() * W, y = roll() * H
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (roll() - 0.5) * 70, y + (roll() - 0.5) * 90)
    g.stroke()
  }
})
const redStone = () => painted(512, 512, (g, W, H) => {
  const roll = dice(7)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 0.9 + roll() * 0.22
    g.fillStyle = `rgb(${(92 * v) | 0},${(63 * v) | 0},${(54 * v) | 0})`
    g.fillRect(i * 128, j * 128, 128, 128)
  }
  speckle(g, W, H, 15000, ['rgba(40,22,20,.4)', 'rgba(186,146,130,.26)', 'rgba(140,80,64,.35)', 'rgba(66,38,32,.35)'], roll, 3)
})
const travertine = () => painted(512, 512, (g, W, H) => {
  const roll = dice(31)
  for (let i = 0; i < 8; i++) {
    let y = -roll() * 200
    while (y < H) {
      const h = 150 + roll() * 160, v = 0.84 + roll() * 0.3
      g.fillStyle = `rgb(${(176 * v) | 0},${(157 * v) | 0},${(130 * v) | 0})`
      g.fillRect(i * 64, y, 63, h - 2)
      y += h
    }
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = roll() < 0.6 ? 'rgba(84,66,46,.3)' : 'rgba(226,212,186,.3)'
    g.fillRect(roll() * W, roll() * H, 1 + roll() * 3, 4 + roll() * 26)
  }
  g.fillStyle = 'rgba(40,30,22,.8)'
  for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 62, 0, 2, H)
})
const blinds = () => painted(256, 256, (g, W, H) => {
  const roll = dice(3)
  for (let i = 0; i < 16; i++) {
    const v = 172 + roll() * 50, c = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0)
    c.addColorStop(0, `rgb(${v * 0.62},${v * 0.7},${v * 0.66})`)
    c.addColorStop(0.45, `rgb(${v},${v * 1.04},${v * 0.97})`)
    c.addColorStop(1, `rgb(${v * 0.74},${v * 0.82},${v * 0.78})`)
    g.fillStyle = c
    g.fillRect(i * 16, 0, 16, H)
  }
  const down = g.createLinearGradient(0, 0, 0, H)
  down.addColorStop(0, 'rgba(255,255,255,.2)')
  down.addColorStop(1, 'rgba(20,20,20,.35)')
  g.fillStyle = down
  g.fillRect(0, 0, W, H)
})

export default async function shengavit({ heap, paint, plan, group, crowd, stage, phone, stop, track, light = {}, step }) {
  const before = new Set(paint.all), day = 1 - (light.evening ?? 0) * 0.94
  // The train may be running while we build: the page draws a picture between two pieces.
  const rest = async (share) => {
    await step(share)
    await new Promise((ok) => setTimeout(ok))
  }
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const slabs = granite()
  const stuff = {
    vault: paint.lit({ map: concrete(), roughness: 0.96 }),
    marble: paint.lit({ map: marble(), roughness: 0.42 }),
    floor: polished(paint.lit({ map: slabs, roughness: 0.3 }), { see: platformSeen, uniforms: { posts: pillars }, name: 'platform' }),
    gate: polished(paint.lit({ map: slabs, roughness: 0.3 }), { see: gateSeen, uniforms: { bulbs: bulbs.map((q) => new T.Vector2(...q)) }, soft: 0.1, face: 0.05, most: 0.85, name: 'gate' }),
    red: polished(paint.lit({ map: redStone(), roughness: 0.34, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { see: platformSeen, uniforms: { posts: pillars }, soft: 0.09, most: 0.5, name: 'platform red' }),
    travertine: paint.lit({ map: travertine(), roughness: 0.9 }),
    bronze: paint.lit({ roughness: 0.3, metalness: 0.75, mirror: 2.4 }),
    blinds: paint.lit({ map: blinds(), roughness: 0.9 }),
  }
  await rest(0.12)

  // ---------------------------------------------------------------- the light
  function lit(k) {
    for (const z of panels) {
      // Down onto the floor, and a little up to the vault, where the wires hang.
      k.lamp(0, lampY - 0.05, z, { power: 1.7, down: true, colour: 0xf3f5ff, reach: 15 })
      k.lamp(0, lampY - 0.12, z, { power: 1, colour: 0xf4f4fa, reach: 11.5 })
    }
    for (const [x, z] of bulbs) k.lamp(x, bulbY, z, { power: 0.31, colour: 0xffc587, reach: 9.5 })
    // The two tracks under the balcony get what falls over the parapet.
    return k
  }
  const seed = { seed: 85 }

  // ---------------------------------------------------------------- vault and walls
  const shell = lit(heap(seed)), long = north - south, nz = rows(long, phone ? 2.4 : 1.25)
  const a0 = atan2(spring[1] - axis, spring[0])
  shell.add(stuff.vault, sheet(phone ? 14 : 26, nz, (u, v) => {
    const a = a0 + (PI - 2 * a0) * u, z = south + long * v
    return [R * cos(a), axis + R * sin(a), z, -cos(a), -sin(a), 0, (a * R) / 7, z / 7]
  }))
  const strips = (z0, z1, holes) => {
    const out = []
    let from = z0
    for (const z of holes.filter((q) => q > z0 && q < z1)) {
      out.push([from, z - 0.42])
      from = z + 0.42
    }
    return [...out, [from, z1]]
  }
  const low = lit(heap(seed))
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < wall.length; i++) {
      const [x0, y0] = wall[i], [x1, y1] = wall[i + 1], l = hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l, ny = (x0 - x1) / l
      // Each row stands out a finger over the next one.
      const out = i < 4 ? 0 : 0.022, row = (k, z0, z1) => k.add(stuff.marble, sheet(1, rows(z1 - z0, phone ? 3 : 1.6), (u, v) => {
        const z = z0 + (z1 - z0) * v, x = x0 + (x1 - x0) * u + nx * out * u, y = y0 + (y1 - y0) * u + ny * out * u
        return [s * x, y, z, s * nx, ny, 0, (z * s) / 8, 1 - (i + u * 0.985 + 0.004) / 8]
      }))
      for (const [z0, z1] of i < 4 ? [[south, north]] : strips(south, north, doors[s])) row(i < 7 ? shell : low, z0, z1)
      if (out) for (const [z0, z1] of strips(south, north, doors[s])) shell.box(m.rough, s * (x1 + nx * out * 0.5), y1 + ny * out * 0.5, (z0 + z1) / 2, 0.024, 0.008, z1 - z0, { colour: 0x8d8678, cut: 6 })
    }
    // The moulding where the vault begins, and a cable that somebody led along it.
    shell.box(m.stone, s * 8.47, 2.44, (north + south) / 2, 0.12, 0.07, long, { colour: 0x9a9184, cut: phone ? 4 : 2, size: 1.4 })
    if (!phone) shell.rod(m.gloss, s * 8.44, 2.6, south, s * 8.44, 2.6, north, 0.012, { colour: 0x3a3836, sides: 4, caps: false })
    // The black band at the foot, and the ground beside the track.
    low.box(m.stone, s * 8.12, -0.66, (north + south) / 2, 0.1, 1.08, long, { colour: 0x47474b, cut: phone ? 4 : 2, size: 1.2 })
    low.box(m.rough, s * 7.9, -1.34, (north + south) / 2, 0.6, 0.06, long, { colour: 0x6a645b, cut: 4 })
    // White service doors, set back into the leaning rows.
    for (const z of doors[s]) {
      low.box(m.gloss, s * 8.45, 0.52, z, 0.04, 1.1, 0.84, { colour: 0xe3e3e0, cut: 2 })
      low.box(m.gloss, s * 8.425, 0.53, z, 0.02, 0.96, 0.68, { colour: 0xd6d7d5, cut: 2 })
      low.rod(m.metal, s * 8.4, 0.48, z + 0.27, s * 8.4, 0.6, z + 0.27, 0.012, { colour: 0x55534f })
      const cheek = [...wall.slice(4), [8.45, -0.03]].map(([x, y]) => [x, y])
      for (const e of [-1, 1]) {
        const g = plate(cheek, [], 9)
        low.into(0, 0, z + e * 0.42, 0)
        // Its front looks into the recess.
        const { position, normal } = g.attributes, i = g.index.array
        for (let q = 0; q < position.count; q++) {
          position.setX(q, s * position.getX(q))
          normal.setXYZ(q, 0, 0, -e)
        }
        if (s < 0 !== e > 0) for (let q = 0; q < i.length; q += 3) [i[q], i[q + 1]] = [i[q + 1], i[q]]
        low.add(m.stone, g, 0, 0, 0, { colour: 0xb8b0a0 }).out()
      }
      low.box(m.rough, s * 8.25, -0.055, z, 0.42, 0.05, 0.84, { colour: 0x55504a })
    }
  }
  await rest(0.2)

  // ---------------------------------------------------------------- the two end walls
  // What is below the platform must not be mirrored in it, so each wall has two halves.
  const bend = phone ? 14 : 26, cut0 = Math.asin(0.53 / 2.55)
  const over = (x) => Array.from({ length: bend + 1 }, (_, i) => PI + cut0 - ((PI + 2 * cut0) * i) / bend).map((a) => [x + 2.55 * cos(a), i0(0.53 + 2.55 * sin(a))])
  const under = (x) => Array.from({ length: bend + 1 }, (_, i) => PI + cut0 + ((PI - 2 * cut0) * i) / bend).map((a) => [x + 2.55 * cos(a), i0(0.53 + 2.55 * sin(a))])
  const crown = [[8.9, 2.6], ...Array.from({ length: 15 }, (_, i) => 8.7 - i * 1.243).map((x) => [x, vaultAt(x) + 0.1]), [-8.9, 2.6]]
  const upperHalf = [[-8.9, 0], ...over(-track), ...over(track), [8.9, 0], ...crown], lowerHalf = [[-8.9, 0], ...under(-track), ...under(track), [8.9, 0], [8.9, -2.3], [-8.9, -2.3]]
  const door = [[-2.9, V], [2.9, V], [2.9, V + 2.3], [-2.9, V + 2.3]]
  for (const [z, turn, colour, holes] of [[north - 0.12, PI, 0xe9e9e6, []], [south + 0.12, 0, 0xcfccc4, [door]]]) {
    shell.into(0, 0, z, turn).add(m.matt, plate(upperHalf, holes, phone ? 2 : 1), 0, 0, 0, { colour }).out()
    low.into(0, 0, z, turn).add(m.matt, plate(lowerHalf, [], 2), 0, 0, 0, { colour }).out()
  }
  for (const s of [-1, 1]) for (const [z0, z1] of [[north - 0.12, north], [south, south + 0.12]]) low.add(m.matt, sheet(phone ? 24 : 40, 1, (u, v) => {
    const a = u * 2 * PI
    return [s * track + 2.55 * cos(a), 0.53 + 2.55 * sin(a), z0 + (z1 - z0) * v, -cos(a), -sin(a), 0, u, v]
  }), 0, 0, 0, { colour: 0xbdbcb8 })
  // The petals: three thin lines round each tunnel, and between them the open book.
  const petals = [
    [[0, 2.82], [0.55, 3.4], [1.35, 4.02], [2.1, 4.36], [2.9, 4.5], [3.9, 4.47], [5, 4.22], [6.1, 3.82], [7.1, 3.25], [7.85, 2.55]],
    [[1.5, 0], [1.56, 1], [1.78, 1.85], [2.2, 2.62], [2.85, 3.28], [3.7, 3.76], [4.7, 3.98], [5.7, 3.9], [6.7, 3.5], [7.5, 2.86], [8, 2.2]],
    [[2.55, 0], [2.62, 0.95], [2.85, 1.8], [3.3, 2.55], [3.95, 3.12], [4.8, 3.48], [5.75, 3.52], [6.7, 3.22], [7.45, 2.7], [7.95, 2.05]],
  ]
  const lines = lit(heap(seed))
  for (const s of [-1, 1]) for (const p of petals) {
    const curve = new T.CatmullRomCurve3(p.map(([x, y]) => new T.Vector3(s * x, y, north - 0.135)))
    lines.add(m.gloss, new T.TubeGeometry(curve, phone ? 24 : 48, 0.021, 4), 0, 0, 0, { colour: 0x6a6b6c })
  }
  // The ladder that always stands there, cabinets at the ends of the platform, small boxes.
  const iron = { colour: 0x9c958a, sides: 6 }, lx = 2.15, lz = north - 1.05
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lines.rod(m.gloss, lx + x * 0.5, 0.06, lz + z * 0.5, lx + x * 0.26, 4.1, lz + z * 0.24, 0.022, iron)
  for (let i = 0; i < 13; i++) {
    const y = 0.3 + i * 0.29, q = 1 - y / 4.1, w = 0.26 + 0.24 * q, d = 0.24 + 0.26 * q
    lines.rod(m.gloss, lx - w, y, lz - d, lx + w, y, lz - d, 0.014, iron)
    if (i % 3 === 0) for (const e of [-1, 1]) lines.rod(m.gloss, lx + e * w, y, lz - d, lx + e * w, y, lz + d, 0.012, iron)
  }
  for (const [x0, z0, x1, z1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) for (const y of [4.4, 4.75]) lines.rod(m.gloss, lx + x0 * 0.3, y, lz + z0 * 0.28, lx + x1 * 0.3, y, lz + z1 * 0.28, 0.016, { ...iron, colour: 0x8a4a40 })
  lines.box(m.wood, lx, 4.1, lz, 0.6, 0.04, 0.56, { colour: 0x8a7358 })
  for (const x of [-1, 1]) for (const z of [-1, 1]) lines.rod(m.gloss, lx + x * 0.3, 4.1, lz + z * 0.28, lx + x * 0.3, 4.75, lz + z * 0.28, 0.016, { ...iron, colour: 0x8a4a40 })
  lines.rod(m.gloss, lx - 0.62, 0.05, lz - 0.6, lx + 0.62, 0.05, lz - 0.6, 0.03, iron).rod(m.gloss, lx - 0.62, 0.05, lz + 0.6, lx + 0.62, 0.05, lz + 0.6, 0.03, iron)
  plan.wall(lx, lz, 1.1, 1.1, { h: 4, clear: true })
  for (const s of [-1, 1]) {
    lines.box(m.gloss, s * 4.1, 0.55, north - 0.28, 0.5, 1.1, 0.3, { colour: 0x2f3231, cut: 2 })
    parts.board(lines, { x: s * 4.1, y: 0.88, z: north - 0.43, yaw: 0, w: 0.44, h: 0.26, key: 'stopHere', draw: (g, W, H) => {
      g.fillStyle = '#e8c21a'
      g.fillRect(-9, -9, W + 18, H + 18)
      write(g, W, H, [['ՄՈՒՏՔՆ ԱՐԳԵԼՎԱԾ Է', 0.2, '#1c1a12', 800], ['NO ENTRY', 0.2, '#1c1a12', 700]])
    } })
    plan.wall(s * 4.1, north - 0.28, 0.5, 0.3, { h: 1.1, clear: true })
    parts.camera(lines, { x: s * 3.2, y: 2.9, z: north - 0.14, yaw: 0 })
  }
  lines.box(m.gloss, -3.1, 1.5, north - 0.17, 0.2, 0.26, 0.09, { colour: 0x3b3d3d }).box(m.gloss, -3.42, 1.5, north - 0.17, 0.18, 0.24, 0.09, { colour: 0x4c4e4e }).box(m.gloss, -2.3, 1.42, north - 0.17, 0.12, 0.3, 0.08, { colour: 0x2f3030 })
  parts.clock(lines, { x: -3.75, y: 3.1, z: north - 0.2, yaw: 0, dir: -1, h: 0.2, colour: 0xa9dcff })
  await rest(0.3)

  // ---------------------------------------------------------------- platform and tracks
  const edge = 1.1, inner = W - edge, mid = (north + foot) / 2, deep = north - foot
  low.box(stuff.floor, 0, -0.05, mid, inner * 2, 0.1, deep, { size: 4.8, cut: phone ? 2 : 1.1 })
  for (const s of [-1, 1]) {
    parts.platformEdge(low, { x: s * W, side: s, z0: foot, z1: north, wide: edge, line: 'yellow', lineAt: 0.62, lineWide: 0.12, material: stuff.floor, stone: 0xffffff, size: 4.8, below: 0x3a3733 })
    parts.track(low, { x: s * track, z0: south, z1: north, third: s, colour: 0x7a7369 })
  }
  // Red granite: two pairs of lines cross round every pillar and run on to the edges.
  const reach = W - 0.86, ringHalf = 1.75, bandHalf = 0.28
  for (const z of [...pillars, 35.4]) for (const s of [-1, 1]) for (const d of [-ringHalf, ringHalf]) {
    const n = phone ? 3 : 8
    low.add(stuff.red, sheet(1, n, (u, v) => {
      const x = reach * (2 * v - 1), at = z + d + s * x + (2 * u - 1) * bandHalf
      return [x, 0, at, 0, 1, 0, x / 2.2, at / 2.2]
    }))
  }
  plan.floor(0, mid, W * 2, deep)
  plan.wall(0, north, W * 2 + 1, 0.3, { h: 6 })
  await rest(0.42)

  // ---------------------------------------------------------------- pillars, lamps, benches
  const things = lit(heap(seed)), gold = 0xb9934c, dark = 0x554d42, h = 0.62 * SQRT1_2, c = 0.05, tall = 2.85
  // The plan of a pillar: a square on its corner, cut off to the front and the back.
  const plot = (r) => [[h * r, 0], [c, (h - c) * r], [-c, (h - c) * r], [-h * r, 0], [-c, -(h - c) * r], [c, -(h - c) * r]]
  const prism = (r, y0, y1, faces, colour, more = {}, stone = m.metal) => {
    const p = plot(r)
    for (const i of faces) {
      const [ax, az] = p[i], [bx, bz] = p[(i + 1) % 6], l = hypot(bx - ax, bz - az), nx = (bz - az) / l, nz1 = -(bx - ax) / l
      things.add(stone, sheet(1, rows(y1 - y0, 0.6), (u, v) => [ax + (bx - ax) * u, y0 + (y1 - y0) * v, az + (bz - az) * u, nx, 0, nz1, u * l, y0 + (y1 - y0) * v]), 0, 0, 0, { colour, ...more })
    }
  }
  const lists = {
    south: [['Գարեգին Նժդեհի Հրապարակ', 'GAREGIN NZHDEH SQUARE'], ['Չարբախ', 'CHARBAKH']],
    north: [['Գործարանային', 'GORTSARANAIN'], ['Սասունցի Դավիթ', 'SASUNTSI DAVID'], ['Զորավար Անդրանիկ', 'ZORAVAR ANDRANIK'], ['Հանրապետության Հրապարակ', 'REPUBLIC SQUARE'], ['Երիտասարդական', 'YERITASARDAKAN'], ['Մարշալ Բաղրամյան', 'MARSHAL BAGHRAMYAN'], ['Բարեկամություն', 'BAREKAMUTYUN']],
  }
  const white = (g, W, H) => {
    g.fillStyle = '#f3f3ee'
    g.fillRect(-9, -9, W + 18, H + 18)
  }
  // An arrow at the side of a plate: half a diamond, as on the old signs.
  const wedge = (g, W, H, side, colours) => colours.forEach((q, i) => {
    g.fillStyle = q
    g.beginPath()
    const x = side > 0 ? W : 0, y0 = H * 0.3, y1 = H * 0.8, ym = (y0 + y1) / 2
    if (colours.length > 1) for (const [a, b] of i ? [[0, ym], [0, y1], [W * 0.07, ym]] : [[0, y0], [0, ym], [W * 0.07, ym]]) g.lineTo(x - side * a, b)
    else for (const [a, b] of [[W * 0.07, y0], [0, ym], [W * 0.07, y1]]) g.lineTo(x - side * a, b)
    g.fill()
  })
  const plates = {
    north: (g, W, H) => {
      white(g, W, H)
      wedge(g, W, H, 1, ['#c9282d'])
      write(g, W, H, [['TO STATIONS', 0.115, '#c9282d', 700], ...lists.north.map(([, en]) => [en, 0.078, '#26241f', 600])], { pad: 0.1 })
    },
    south: (g, W, H) => {
      white(g, W, H)
      wedge(g, W, H, -1, ['#c9282d', '#2b4ea0'])
      write(g, W, H, [['TO STATIONS', 0.115, '#c9282d', 700], ['', 0.05], ['GAREGIN NZHDEH SQUARE', 0.09, '#26241f', 600], ['', 0.09], ['CHARBAKH', 0.09, '#26241f', 600]], { pad: 0.1 })
    },
    outRu: (g, W, H) => {
      white(g, W, H)
      wedge(g, W, H, -1, ['#c9282d'])
      write(g, W, H, [['ВЫХОД', 0.27, '#1d1b18', 700], ['В ГОРОД', 0.27, '#1d1b18', 700]], { pad: 0.13 })
    },
    outHy: (g, W, H) => {
      white(g, W, H)
      wedge(g, W, H, 1, ['#c9282d'])
      write(g, W, H, [['ԵԼՔ ԴԵՊԻ', 0.22, '#1d1b18', 700], ['ՔԱՂԱՔ', 0.22, '#1d1b18', 700]], { pad: 0.13 })
    },
  }
  const board = (list, lang) => (g, W, H) => {
    white(g, W, H)
    write(g, W, H, [[lang ? 'Դեպի կայարաններ' : 'To the stations', 0.13, '#c03a3e', 700], ...list.map((q) => [q[lang ? 0 : 1], list.length > 4 ? 0.072 : 0.15, list.length > 4 ? '#7a3a3c' : '#2b4ea0', 600])])
  }
  const quiet = ['opera', 'market', 'museum']
  for (const [n, z] of pillars.entries()) {
    things.into(0, 0, z)
    prism(1, 0, tall, [0, 2, 3, 5], dark, {}, stuff.bronze)
    prism(1.012, 0, tall, [1, 4], gold)
    prism(1.03, 0, 0.055, [0, 1, 2, 3, 4, 5], gold)
    prism(1.03, tall - 0.06, tall, [0, 1, 2, 3, 4, 5], gold)
    prism(1.022, 1.86, 2.24, [0, 2, 3, 5], 0xf4f6ff, { glow: 1.25 }, m.gloss)
    // Seams of the metal sheets, and thin gold where two of them meet.
    for (const y of [0.95, 1.845, 2.255]) prism(1.008, y - 0.006, y + 0.006, [0, 2, 3, 5], 0x2a2824)
    for (const s of [-1, 1]) things.box(m.metal, s * h, tall / 2, 0, 0.026, tall, 0.026, { colour: gold, ry: PI / 4, cut: 0.7 })
    things.box(m.gloss, 0, tall - 0.14, 0, 0.5, 0.02, 0.5, { colour: 0x24221f, ry: PI / 4 })
    // The arms with their hanging boxes, across the platform.
    const ay = tall + 0.09
    things.rod(m.gloss, -2.05, ay, 0, 2.05, ay, 0, 0.022, { colour: 0xc9c9c6, sides: 6 })
    things.rod(m.gloss, 0, tall - 0.1, 0, 0, ay, 0, 0.03, { colour: 0xc9c9c6, sides: 6 })
    things.out()
    things.shade(0, tall / 2, z, 0.62, tall, 0.62, PI / 4)
    plan.wall(0, z, 0.62, 0.62, { turn: PI / 4, h: tall })
    for (const s of [-1, 1]) {
      const lead = n === 0 || n === 4, draw = lead ? board(s > 0 ? lists.south : lists.north, 1) : null, back = lead ? board(s > 0 ? lists.south : lists.north, 0) : null
      if (lead) parts.hanging(things, { x: s * 1.3, y: 2.56, z, yaw: 0, w: 1.35, h: 0.52, draw, back, hang: 0.12, glow: 1, key: 'to' + s, colour: 0xb9bab8 })
      else if (!phone || n % 2) {
        const kind = Object.keys(posters)[(n * 2 + (s > 0)) % Object.keys(posters).length]
        parts.hanging(things, { x: s * 1.3, y: 2.58, z, yaw: 0, w: 1.35, h: 0.46, draw: (g, W, H) => posters[kind](g, W, H), hang: 0.13, glow: 1, key: 'advert' + kind, colour: 0xb9bab8 })
      }
    }
    // What the lit band says: trains to those who come in, the way out to those who arrive.
    for (const [sx, sz, key] of [[1, -1, 'south'], [-1, -1, 'north'], [1, 1, 'outRu'], [-1, 1, 'outHy']]) {
      const q = (h - 0.0) / 2 + 0.012
      if (n % 2 === 0 || !phone) parts.board(things, { x: sx * (q + 0.012), y: 2.05, z: z + sz * (q - 0.006), yaw: atan2(sx, -sz), w: 0.47, h: 0.335, key: 'band' + key, glow: 1.2, off: 0.006, dots: 520, draw: plates[key] })
    }
    if (n % 3 === 1) parts.plate(things, { x: 0.245, y: 1.62, z: z - 0.235, yaw: PI / 4, kind: 'noSmoking', w: 0.2, h: 0.2 })
  }
  // The lamps on their wires, and the cable from one to the next.
  for (const z of panels) {
    things.box(m.gloss, 0, lampY, z, lampHalf * 2, 0.03, lampHalf * 2, { colour: 0xffffff, glow: 3.6, cut: 1 })
    things.box(m.gloss, 0, lampY + 0.03, z, lampHalf * 2 + 0.05, 0.05, lampHalf * 2 + 0.05, { colour: 0xb9babc })
    for (const s of [-1, 1]) things.rod(m.gloss, s * 0.3, lampY + 0.05, z, 0, vaultAt(0) - 0.35, z, 0.006, { colour: 0x55565a, sides: 4, caps: false })
    things.rod(m.gloss, 0, vaultAt(0) - 0.35, z, 0, vaultAt(0) - 0.02, z, 0.007, { colour: 0x55565a, sides: 4, caps: false })
  }
  things.rod(m.gloss, 0.03, vaultAt(0) - 0.05, panels[0], 0.03, vaultAt(0) - 0.05, panels.at(-1), 0.012, { colour: 0x4a4a4c, sides: 4, caps: false })
  const seats = []
  for (const z of phone ? [-32.4, -2.4, 17.6] : [-32.4, -22.4, -2.4, 7.6, 17.6, 27.6]) seats.push(...parts.bench(things, { x: 0, z, yaw: PI / 2, kind: 'wood', w: 2 }).seats, ...[])
  for (const z of [-41.6, 12, 38]) parts.bin(things, { x: 0, z })
  await rest(0.55)

  // The name of the station, twice on each side.
  const span = 6.2, high = 0.39, third = 2.13
  const bars = Object.fromEntries([...new Set('ՇԵՆԳԱՎԻԹШЕНГАВИТ')].map((c) => [c, bar(c, 0.062, 0.13)]))
  for (const s of [-1, 1]) for (const z of [-21, 23]) {
    const yaw = s > 0 ? -PI / 2 : PI / 2, right = -s // from here to the end of the word
    things.box(m.metal, s * 8.45, 1.95, z, 0.12, high, span, { colour: 0x8f6d24, cut: 1 })
    for (const [word, o] of [['ՇԵՆԳԱՎԻԹ', -1], ['', 0], ['ШЕНГАВИТ', 1]]) {
      const w = word ? third : span - 2 * third, at = z - right * o * (span - third) / 2
      parts.board(things, { x: s * 8.388, y: 1.95, z: at, yaw, w, h: high, off: 0.004, dots: word ? 460 : 240, glow: 0.3, key: 'name' + word, draw: (g, W, H) => brass(g, W, H, word) })
      if (!word) continue
      const size = min(high * 0.9, (w - 0.08) / wide(word))
      things.into(s * 8.384, 1.95 - high * 0.44, at, PI - yaw)
      let x = (-wide(word) / 2) * size
      for (const c of word) {
        things.add(m.gloss, bars[c].clone(), x, 0, 0.012, { s: size, colour: 0xeeece6 })
        x += (glyphs[c][0] + 0.05) * size
      }
      things.out()
    }
  }
  for (const g of Object.values(bars)) g.dispose()
  await rest(0.68)

  // ---------------------------------------------------------------- stairs and gate hall
  const up = lit(heap(seed))
  parts.stairs(up, { x: 0, z: foot, y: 0, yaw: 0, w: 7, rise: V, step: 0.15, deep: 0.32, material: stuff.gate, colour: 0xffffff, nose: 0xb59a4a, size: 4.8, rails: 'middle' })
  const hallMid = (stairTop + south) / 2, hallDeep = stairTop - south
  up.box(stuff.gate, 0, V - 0.06, hallMid, 9.1, 0.12, hallDeep, { size: 4.8, cut: phone ? 2 : 1 })
  plan.floor(0, hallMid, 9.1, hallDeep, V)
  for (const s of [-1, 1]) {
    // The block beside the stairs, its top follows them.
    const side = plate([[0, -1.3], [0, 0.95], [0.35, 0.95], [6.4, V + 0.95], [6.4, -1.3]], [], 1.3)
    for (const [x, face] of [[3.5, -1], [4.55, 1]]) {
      const g = side.clone(), { position, normal } = g.attributes, i = g.index.array
      for (let q = 0; q < position.count; q++) {
        position.setXYZ(q, s * x, position.getY(q), foot - position.getX(q))
        normal.setXYZ(q, s * face, 0, 0)
      }
      if (s * face > 0) for (let q = 0; q < i.length; q += 3) [i[q], i[q + 1]] = [i[q + 1], i[q]]
      up.add(m.stone, g, 0, 0, 0, { colour: 0x7e7870, size: 1.4 })
    }
    side.dispose()
    const run = hypot(6.05, V)
    up.box(m.stone, s * 4.025, 0.95 - 0.03 + V / 2, foot - 0.35 - 6.05 / 2, 1.1, 0.06, run, { rx: atan2(V, 6.05), colour: 0x5b5751, size: 1.4 })
    up.box(m.stone, s * 4.025, 0.92, foot - 0.16, 1.1, 0.06, 0.38, { colour: 0x5b5751, size: 1.4 }).box(m.stone, s * 4.025, -0.18, foot - 0.0, 1.05, 2.26, 0.02, { colour: 0x7e7870, size: 1.4 })
    up.rod(m.metal, s * 3.72, 1.12, foot - 0.2, s * 3.72, V + 1.12, stairTop, 0.026, { colour: 0x9b8a66 })
    for (let i = 0; i < 5; i++) up.rod(m.metal, s * 3.72, 0.95 + (V * (i + 0.2)) / 5, foot - 0.4 - i * 1.4, s * 3.72, 1.12 + (V * (i + 0.2)) / 5, foot - 0.4 - i * 1.4, 0.014, { colour: 0x9b8a66, sides: 6 })
    plan.wall(s * 4.05, (foot + stairTop) / 2, 1.1, 6.4, { y: -1, h: 5, clear: true })
    // Concrete under the balcony, the tracks run on beside it.
    up.box(m.rough, s * 4.6, 0.85, (foot + south) / 2 - 3.2, 0.1, 4.3, hallDeep, { colour: 0x8d8981, size: 2.2, cut: phone ? 4 : 2 })
    // The parapet: metal sheets that lean outwards, a dark rail on short posts.
    const z0 = south, z1 = stairTop
    up.add(m.metal, sheet(2, rows(z1 - z0, 1.2), (u, v) => [s * (4.22 + 0.24 * u), V + 0.8 * u, z0 + (z1 - z0) * v, -s * 0.957, 0.29, 0, u, v]), 0, 0, 0, { colour: 0x96928b })
    up.box(m.stone, s * 4.52, V + 0.82, hallMid, 0.2, 0.05, hallDeep, { colour: 0x3c3732, cut: 2 })
    up.box(m.wood, s * 4.5, V + 1.0, hallMid, 0.12, 0.05, hallDeep, { colour: 0x4a3526, cut: 2, size: 0.8 })
    up.box(m.rough, s * 4.6, V + 0.4, hallMid, 0.06, 0.84, hallDeep, { colour: 0x77736b, cut: 2, size: 2 })
    for (let z = z0 + 0.6; z < z1; z += 1.38) up.rod(m.gloss, s * 4.5, V + 0.82, z, s * 4.5, V + 1, z, 0.014, { colour: 0x2f2a25, sides: 5 })
    for (let z = z0 + 0.7; z < z1; z += 0.69) up.box(m.gloss, s * 4.338, V + 0.402, z, 0.01, 0.82, 0.01, { colour: 0x2e261c, rz: -s * 0.292, cut: 3 })
    plan.wall(s * 4.42, hallMid, 0.42, hallDeep, { y: V, h: 1.05, clear: true })
    // For the camera: the vault comes down on both sides.
    for (const [x, y] of [[6.4, 4.2], [7.4, 3.4]]) plan.wall(s * (x + 1.2), (north + south) / 2, 2.4, long, { y, h: 4 })
  }
  await rest(0.78)

  const gateZ = -61
  parts.gates(up, { x: -1.78, z: gateZ, y: V, yaw: PI, count: 5, kind: 'tripod' })
  parts.gates(up, { x: 3.13, z: gateZ, y: V, yaw: 0, count: 2, kind: 'white' })
  parts.barrier(up, { from: [0.7, gateZ], to: [2.05, gateZ], y: V, colour: 0x8c8a85 })
  // The cabin of the station: dark metal and glass, a point at both ends.
  const bronze = 0x5d5248, half = 1.4, body = [[half, -73], [0, -74.7], [-half, -73], [-half, -65.4], [0, -63.7], [half, -65.4]]
  body.forEach(([ax, az], i) => {
    const [bx, bz] = body[(i + 1) % 6], l = hypot(bx - ax, bz - az), n = max(1, Math.round(l / 1.27))
    up.into((ax + bx) / 2, V, (az + bz) / 2, atan2(-(bz - az), bx - ax))
    // From here +z looks out of the cabin.
    up.box(m.metal, 0, 0.07, 0, l, 0.14, 0.1, { colour: 0x2c2620 })
    up.box(stuff.blinds, 0, 1.2, -0.09, l - 0.04, 2.1, 0.01, { size: 1.28, glow: i % 3 === 1 ? 0.7 : 0.85, colour: 0xcfd8d0 })
    up.box(m.glass, 0, 1.2, 0.02, l - 0.04, 2.12, 0.012, { cut: 3 })
    up.box(m.wood, 0, 0.98, 0.07, l + 0.05, 0.12, 0.07, { colour: 0x4b3322, size: 0.8 })
    up.box(m.metal, 0, 2.37, 0.05, l + 0.12, 0.2, 0.16, { colour: bronze })
    for (let q = 0; q <= n; q++) up.box(m.metal, -l / 2 + (l * q) / n, 1.2, 0.01, 0.06, 2.24, 0.1, { colour: bronze, cut: 1 })
    up.out()
    plan.fence(ax, az, bx, bz, { thick: 0.2, y: V, h: 2.45 })
  })
  up.add(m.gloss, new T.ExtrudeGeometry(new T.Shape(body.map(([x, z]) => new T.Vector2(x * 1.09, -(z + 69.2) * 1.02))), { depth: 0.05, bevelEnabled: false }).rotateX(-PI / 2), 0, V + 2.47, -69.2, { colour: 0x35302a })
  up.shade(0, V + 1.2, -69.2, 2.6, 2.4, 9)
  // The ticket window. Since January 2026 nobody sells tickets there.
  up.box(m.metal, -half - 0.1, V + 1.42, -71.7, 0.2, 0.84, 1.1, { colour: bronze }).box(m.gloss, -half - 0.205, V + 1.42, -71.7, 0.012, 0.68, 0.94, { colour: 0x20211f }).box(m.metal, -half - 0.22, V + 1.04, -71.7, 0.26, 0.04, 1.1, { colour: 0x6b5d49 })
  parts.board(up, { x: -half - 0.212, y: V + 1.46, z: -71.7, yaw: -PI / 2, w: 0.42, h: 0.3, off: 0.012, key: 'closed', dots: 300, draw: (g, W, H) => (white(g, W, H), write(g, W, H, [['Տոմսարկղը փակ է', 0.2, '#26241f', 700], ['Ticket office closed', 0.14, '#26241f']])) })
  for (const z of [-76.6, -77.5]) parts.vending(up, { x: 3.78, z, y: V, yaw: -PI / 2, kind: 'orange' })
  parts.bin(up, { x: -3.8, z: -78.2, y: V, kind: 'steel' })
  parts.poster(up, { x: 1.5, y: V + 1.6, z: -70.4, yaw: PI / 2, w: 0.9, h: 1.3, kind: 3 })
  // Bulbs on cables, as if hung up for one evening and left for thirty years.
  for (const s of [-1, 1]) {
    const row = bulbs.filter(([x]) => x * s > 0)
    row.forEach(([x, z], i) => {
      const y = vaultAt(x) - 0.03
      up.rod(m.gloss, x, y, z, x, bulbY + 0.12, z, 0.007, { colour: 0x1d1a17, sides: 4, caps: false })
      up.rod(m.gloss, x, bulbY + 0.13, z, x, bulbY + 0.05, z, 0.022, { colour: 0x1d1a17, sides: 8 })
      up.add(m.gloss, new T.SphereGeometry(0.042, 10, 8), x, bulbY + 0.01, z, { colour: 0xffd9a0, glow: 3.2 })
      if (i) up.rod(m.gloss, ...[row[i - 1][0], y, row[i - 1][1]], x, y, z, 0.009, { colour: 0x1d1a17, sides: 4, caps: false })
    })
  }
  parts.hanging(up, { x: 0, y: V + 2.62, z: gateZ + 1.4, yaw: PI, w: 1.5, h: 0.4, lines: 'exit', hang: 0.24, glow: 0.95 })
  await rest(0.88)

  // ---------------------------------------------------------------- the way up to the street
  // Behind the glass: steps in the open, walls of rough travertine, daylight from above.
  const out = heap(seed), sun = new T.Color(0xdfe8f2).multiplyScalar(day), open = 0x2a2c30
  out.lamp(0, 9.5, -92, { power: 9 * max(0.05, day), colour: 0xeaf1fa, reach: 22 })
  out.lamp(0, V + 2.2, -85, { power: 0.3, colour: 0xffa85a, reach: 5 })
  out.box(stuff.travertine, 0, V - 0.05, (south - 88.1) / 2, 6, 0.1, south + 88.1, { colour: 0x5e5b57, size: 1.6 })
  for (let i = 0; i < 26; i++) out.box(m.stone, 0, V + 0.08 + i * 0.16, -88.2 - i * 0.31, 6, 0.16, 0.6, { colour: 0x8c8a85, size: 1.4 })
  for (const s of [-1, 1]) out.box(stuff.travertine, s * 3.05, V + 2.4, -91, 0.1, 5, 14, { size: 2.2 })
  out.box(stuff.travertine, 0, V + 2.75, -87.9, 6, 0.6, 0.2, { size: 2.2 }).box(m.matt, 0, V + 2.45, -85.9, 6, 0.06, 4, { colour: 0x8a857c })
  out.box(m.gloss, 0, 12.5, -101, 30, 12, 0.1, { colour: sun, glow: 1 })
  out.rod(m.metal, 2.8, V + 0.9, -88, 2.8, V + 4.9, -96, 0.03, { colour: 0x8b8a86 })
  // Four leaves of glass in dark frames.
  const leaf = 1.42
  for (let i = 0; i <= 4; i++) up.box(m.metal, (i - 2) * leaf, V + 1.13, south + 0.12, 0.07, 2.26, 0.1, { colour: bronze, cut: 1.2 })
  for (const y of [0.06, 1.98, 2.27]) up.box(m.metal, 0, V + y, south + 0.12, leaf * 4, y < 1 ? 0.12 : 0.07, 0.08, { colour: bronze, cut: 1.4 })
  up.box(m.glass, 0, V + 1.13, south + 0.12, leaf * 4, 2.2, 0.012, { cut: 3 })
  for (let i = 0; i < 4; i++) up.rod(m.metal, (i - 1.5) * leaf + (i % 2 ? -0.52 : 0.52), V + 0.85, south + 0.21, (i - 1.5) * leaf + (i % 2 ? -0.52 : 0.52), V + 1.35, south + 0.21, 0.016, { colour: 0xb8a06a })
  plan.wall(0, south, 9.4, 0.36, { y: V, h: 3 })
  await rest(0.93)

  // ---------------------------------------------------------------- light into everything
  const cool = 0x92918e, ground = 0.7
  const hall = shell.done(group, { ambient: cool, ground })
  const worn = drift(4), fine = drift(9)
  // The vault is not even: every pass of concrete holds the light in another way, and it
  // is darker where nobody has washed it.
  shaded(hall, stuff.marble, () => 1.35)
  shaded(hall, stuff.vault, (x, y, z) => 0.52 + 0.4 * worn(z * 0.55, x * 0.16) + 0.2 * fine(z * 1.4 + 7, x * 0.3) - 0.45 * max(0, worn(z * 0.8 + x * 0.7 + 31, y * 0.6) - 0.66) - 0.3 * min(1, max(0, (stairTop + 2 - z) / 5)))
  await rest(0.95)
  low.done(group, { ambient: cool, ground })
  await rest(0.97)
  things.done(group, { ambient: cool, ground })
  lines.done(group, { ambient: cool, ground })
  await rest(0.98)
  up.done(group, { ambient: 0x6c6965, ground })
  out.done(group, { ambient: open, ground: 0.4 })
  await rest(1)
  const free = gleam({ stage, paint, group, before, at: [1.2, 1.7, -8], size: phone ? 64 : 128 })

  // ---------------------------------------------------------------- people
  const sit = (i, more) => seats[i] && crowd.add({ ...seats[i], ...more })
  sit(1, { style: 3, face: 4, shirt: 0x2f3947, serial: 4 })
  sit(5, { style: 1, face: 2, shirt: 0x6a5648, serial: 2, name: 'the lady on the bench', lines: [['Չարբախի գնացքը նույն կողմից է գնում, աջից։', 'The train to Charbakh leaves from the same side as the one to Nzhdeh Square.'], ['Նայի՛ր՝ վերևում ոչ մի սյուն չկա։', 'Look up: not one column holds this vault.']] })
  crowd.add({ x: 2.6, z: -31, yaw: PI / 2, pose: 'phone', style: 5, face: 7, shirt: 0x394a41, serial: 1 })
  crowd.add({ x: -2.7, z: -19.5, yaw: -PI / 2, pose: 'stand', style: 2, face: 9, shirt: 0x7b7468, serial: 3 })
  crowd.add({ x: 2.4, z: 3.2, yaw: 2.2, pose: 'chat', style: 4, face: 1, shirt: 0x5a3b3a, serial: 5 })
  if (!phone) {
    crowd.add({ x: 3.05, z: 3.9, yaw: -0.9, pose: 'chat', style: 6, face: 12, shirt: 0x31415c, serial: 6 })
    crowd.add({ x: -2.5, z: 15, yaw: -PI / 2, pose: 'phone', style: 3, face: 13, shirt: 0x8c8f94, serial: 8 })
    sit(12, { style: 5, face: 10, shirt: 0x4b4238, serial: 9 })
    crowd.add({ x: 1.9, z: 27, yaw: 0, style: 2, face: 14, shirt: 0x24303c, serial: 10, path: [[1.9, 38], [1.9, -42]], speed: 1.1 })
  }
  crowd.add({ x: 1.42, z: gateZ - 1.1, y: V, yaw: PI, pose: 'stand', style: 3, face: 5, shirt: 0x2d3f66, serial: 11, name: 'the attendant', lines: [['Բարի գալո՛ւստ Շենգավիթ։', 'Welcome to Shengavit.'], ['Զգույշ, աստիճաններ կան։', 'Mind the stairs.']] })


  return {
    entry: { x: -2.2, z: -80.6, y: V, yaw: PI }, platform: { x: 1.6, z: -45, yaw: PI },
    exits: [{ x: 0, z: south + 0.9, y: V, r: 2.6, text: 'Go up to the street' }],
    lens: (p) => (p.y > 1.4 ? { back: 2.3, up: 1.62, side: 0.42, fov: 62 } : { back: 3.1, up: 1.7, side: 0.5, fov: 60 }),
    where: (p) => [stop.hy, stop.name, p.y > 1.4 ? 'GATE HALL' : 'YEREVAN METRO'],
    update(dt, t, you, tables) {
      parts.update(dt, t, you, tables)
    },
    dispose: free,
  }
}
void abs
void sin
