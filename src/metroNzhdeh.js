// Garegin Nzhdeh Square from the inside: a chain of white marble arches on each side that
// hangs down to sharp points on dark granite pylons, like a curtain of stone. Over every
// point a lamp of three bronze flutes, along the upper edge a line of white tubes that
// lights the wide vault. The last stop of the deep line.
//
// The line runs north-east here, so −z leads to the escalators and the street, and +z to
// the end without a way out, with its round disc of brown marble.
import * as T from 'three'
import { escalatorSize, metroParts, write } from './metroParts.js'
import { dice, painted } from './outingKit.js'
import { along, bend, between, dull, grains, learn, pictures, polish, setUp, sheet, slabs, stains, veins } from './metroGranite.js'

const { PI, sin, cos, sqrt, asin, acos, abs, max, min, floor, hypot, round } = Math
// Nine arches. What is left of the hundred metres has plain walls: three pieces before the
// escalators, four at the other end, there only beside the tracks.
const half = 50, pitch = 7.2, count = 9, piece = (2 * half - pitch * count) / 7, first = -half + 3 * piece, last = first + pitch * count
const arches = Array.from({ length: count }, (_, i) => first + pitch * (i + 0.5)), tips = Array.from({ length: count - 1 }, (_, i) => first + pitch * (i + 1))
const plainWay = [0, 1, 2].map((i) => -half + piece * (i + 0.5)), plainSide = [...plainWay, ...[0, 1, 2, 3].map((i) => last + piece * (i + 0.5))]
// The upright cut: pylons from pier to back, the marble leans in over them.
const pier = 4.05, back = 6.35, top = 3.15, tip = 0.52, apex = 2.45, lean = 0.2, open = 1.75, far = 12.4, axis = (back + far) / 2, edge = 9
const skin = (y) => pier - 0.03 - lean * (y - tip)
// The lower edge of the marble. u: 0 in the middle of an arch, 1 at a point.
const curve = (u) => tip + (apex - tip) * (1 - (1 - sqrt(1 - (0.97 * min(u, 0.985)) ** 2)) / 0.757)
// Both vaults are pieces of a circle. [half of the width, foot, crown] → radius, height of the middle
const round3 = (w, y0, y1) => { const r = (w * w + (y1 - y0) ** 2) / (2 * (y1 - y0)); return { r, y: y1 - r, w, y0, a: acos(w / r) * (y0 >= y1 - r ? 1 : -1) } }
const mid = round3(3.62, 3.1, 5.6), side = round3((far - back - 0.43) / 2, 3.1, 5.25), sideAt = far - side.w
const onVault = (q, t) => { const a = q.a + (PI - 2 * q.a) * t; return [q.r * cos(a), q.y + q.r * sin(a)] }
// The way up.
const thick = 2.4, footEnd = half + thick + 5.6, rise = 16, lanes = ['down', 'still', 'up'], run = escalatorSize({ rise, lanes }).run
const gate = { z0: -(footEnd + run), z1: -(footEnd + run) - 18, x0: -11.5, x1: 6.5, y: rise, h: 3.9 }

const f = (v) => `(${v.toFixed(4)})`
const room = `
float arch(float u){return ${f(tip)}+${f(apex - tip)}*(1.-(1.-sqrt(max(0.,1.-.9409*u*u)))/.757);}
vec3 room(vec3 p,vec3 r,float zone,float soft){
  p.x-=zone*${f(axis)};
  float s=r.x<0.?-1.:1.,w=mix(${f(pier - 0.03)},${f(axis - back - 0.03)},zone),q=r.x+s*${f(lean)}*r.y;
  float t=(s*(w-${f(lean)}*(p.y-${f(tip)}))-p.x)/(abs(q)<.002?s*.002:q);
  vec3 h=p+r*t;float b=.025+soft*min(abs(t),14.)*1.1;
  vec2 c=mix(vec2(${f(mid.r)},${f(mid.y)}),vec2(${f(side.r)},${f(side.y)}),zone),m=p.xy-vec2(0.,c.y);
  float a=dot(r.xy,r.xy)+1e-5,e=dot(m,r.xy),d=e*e-a*(dot(m,m)-c.x*c.x),high=p.y+r.y*(sqrt(max(d,0.))-e)/a;
  vec3 up=mix(vec3(.78,.78,.76),vec3(.42,.42,.4),smoothstep(3.,5.2,high));
  vec3 marble=mix(vec3(.24,.24,.23),vec3(.5,.5,.48),smoothstep(.5,3.,h.y)),stone=vec3(.05,.025,.02)+.05*smoothstep(.8,3.,h.y),low;
  float reach=0.;
  if(zone>.5&&s>0.)low=mix(vec3(.02),mix(vec3(.36,.25,.15),vec3(.36,.35,.32),smoothstep(.4,2.4,h.y)),smoothstep(-.15-b,-.15+b,h.y));
  else{
    float k=abs(mod(h.z-${f(first)},${f(pitch)})-${f(pitch / 2)}),has=smoothstep(${f(first - 0.1)},${f(first + 0.1)},h.z)*(1.-smoothstep(${f(last - 0.1)},${f(last + 0.1)},h.z));
    low=mix(vec3(.018,.014,.012),stone,smoothstep(${f(open)}-b,${f(open)}+b,k));
    float cut=arch(min(k/${f(pitch / 2)},1.));
    low=mix(low,marble,smoothstep(cut-b,cut+b,h.y));
    low=mix(stone,low,has);
    // The bronze lamps over the points.
    reach=(1.-zone)*has*(1.-smoothstep(.32-b,.32+b,${f(pitch / 2)}-k))*(1.-smoothstep(.5-b,.5+b,abs(h.y-2.95)));
  }
  float y=t>0.?h.y:high;
  vec3 all=mix(low,up,smoothstep(${f(top)}-b,${f(top)}+b,y));
  all=mix(all,vec3(2.1,.95,.2)*min(1.,.3/b),t>0.?reach:0.);
  if(t<=0.)all=vec3(.03,.022,.018);
  return mix(vec3(.05,.03,.025),all,smoothstep(-b-.02,b,y));
}`
const every = { gap: 0.52, every: pitch, at: first }
const lamps = [
  { x: skin(top) - 0.03, y: top + 0.05, ...every, from: -half, to: last }, { x: 0.03 - skin(top), y: top + 0.05, ...every, from: -half, to: last }, { x: 0, y: -99 },
  // The row beside the track, counted from the middle of the side hall.
  { x: pier + back - skin(top) + 0.03 - axis, y: top + 0.05, from: -half, to: half }, { x: 0, y: -99 }, { x: 0, y: -99 },
]

// ---------------------------------------------------------------- pictures
// White-grey marble, laid as a patchwork of slabs that lie aslant. The pattern is turned by
// an angle that lets it repeat after 3.6 m without a seam.
const marblePatch = (seed = 5) => painted(1024, 1024, (g, W, H) => {
  const e = W / sqrt(10), turn = Math.atan(1 / 3)
  g.save()
  g.rotate(turn)
  for (let j = -2; j < 5; j++) for (let i = -2; i < 6; i++) {
    const x0 = i * e, y0 = j * e
    // Cells that come again in the next picture have the same number.
    const roll = dice(seed + 13 * ((((i + 3 * j) % 10) + 10) % 10))
    for (let k = 0; k < 3; k++) {
      const n = 2 + floor(roll() * 2.4), cuts = [0, ...Array.from({ length: n - 1 }, (_, q) => (q + 1 + (roll() - 0.5) * 0.5) / n), 1], y = y0 + (k * e) / 3, h = e / 3, off = [0.1, 0.43, 0.76][k] * e
      for (let q = 0; q < n; q++) {
        const x = x0 + off + cuts[q] * e, w = (cuts[q + 1] - cuts[q]) * e, l = 180 + roll() ** 0.8 * 54, warm = roll() * 13 - 3
        // Laid by hand: hardly one lies straight. The next one covers the corner of the last.
        g.save()
        g.translate(x + w / 2, y + h / 2)
        g.rotate((roll() - 0.5) * 0.3)
        g.scale(1.1, 1.14)
        g.translate(-x - w / 2, -y - h / 2)
        g.save()
        g.beginPath()
        g.rect(x, y, w, h)
        g.clip()
        g.fillStyle = `rgb(${l + warm * 0.4},${l},${l - warm})`
        g.fillRect(x, y, w, h)
        const s = g.createLinearGradient(x, y, x + w, y + h)
        s.addColorStop(0, `rgba(120,122,118,${roll() * 0.22})`)
        s.addColorStop(1, `rgba(250,250,246,${roll() * 0.22})`)
        g.fillStyle = s
        g.fillRect(x, y, w, h)
        veins(g, x, y, w, h, roll, { count: 3 + floor(roll() * 4), strong: 0.32, colour: roll() > 0.7 ? '132,120,98' : '112,116,116' })
        g.restore()
        g.strokeStyle = 'rgba(84,82,76,.42)'
        g.lineWidth = 1.3
        g.strokeRect(x, y, w, h)
        g.restore()
      }
    }
  }
  g.restore()
  stains(g, W, H, { count: 26, seed: 8, colour: '92,86,70', strong: 0.08, tall: 1.5, big: 0.09 })
})
// Sayan marble on the track walls: small tiles, honey and rust below, paler above. 4.8 × 3.3 m.
const sayan = () => painted(1024, 704, (g, W, H) => {
  const rows = 11, h = H / rows, roll = dice(77)
  for (let r = 0; r < rows; r++) {
    // r counts from the top.
    const low = r / (rows - 1), n = 9 + floor(roll() * 4), cuts = Array.from({ length: n }, (_, i) => (i + (roll() - 0.5) * 0.55) / n), off = roll() * 0.08
    for (let i = 0; i < n; i++) {
      const a = cuts[i] + off, b = (i + 1 < n ? cuts[i + 1] : 1 + cuts[0]) + off, rust = max(0, min(1, (low - 0.2) * 1.1 + (roll() - 0.5) * 0.5)), l = 0.92 + roll() * 0.12
      const c = [[190, 184, 165], [204, 183, 142], [205, 150, 90]], t = min(1.99, rust * 2), colour = c[0].map((_, k) => round(l * (c[floor(t)][k] + (c[floor(t) + 1][k] - c[floor(t)][k]) * (t % 1))))
      const own = floor(roll() * 9999)
      // What leaves the picture on one side comes in again on the other.
      for (const x of [a - 1, a, a + 1]) {
        if (x > 1 || x + b - a < 0) continue
        const X = x * W, w = (b - a) * W, y = r * h, pick = dice(own)
        g.save()
        g.beginPath()
        g.rect(X, y, w, h)
        g.clip()
        g.fillStyle = `rgb(${colour})`
        g.fillRect(X, y, w, h)
        const s = g.createLinearGradient(X, y, X + w, y + h * (pick() - 0.2) * 2)
        s.addColorStop(0, `rgba(255,240,206,${pick() * 0.24})`)
        s.addColorStop(1, `rgba(${rust > 0.45 ? '178,92,34' : '150,134,104'},${0.08 + pick() * 0.3 * (0.4 + rust)})`)
        g.fillStyle = s
        g.fillRect(X, y, w, h)
        veins(g, X, y, w, h, pick, { count: 3, strong: 0.2 + rust * 0.3, colour: rust > 0.3 ? '164,82,30' : '134,120,92' })
        g.restore()
        g.strokeStyle = 'rgba(88,72,48,.34)'
        g.lineWidth = 1.2
        g.strokeRect(X, y, w, h)
      }
    }
  }
})
// Granite of the floor in three colours, for everything that is drawn below.
const kinds = () => ({
  red: grains(256, ['#70503f', '#634639', '#7f5d4b', '#4e372d', '#8f705f', '#392720'], 41, { size: 2 }),
  grey: grains(256, ['#6c6b65', '#605f5a', '#7a7871', '#4f4e4a', '#8b8981'], 42, { size: 2 }),
  dark: grains(256, ['#40403c', '#363632', '#4b4b46', '#2a2a27', '#5a5a54'], 43, { size: 2 }),
})
// Bars of stone, cut into slabs, along a line with corners. In metres.
function bars(g, stone, points, w, seed, long = 0.62) {
  const roll = dice(seed), line = () => { g.beginPath(); points.forEach((q) => g.lineTo(...q)) }
  g.lineJoin = 'miter'
  g.miterLimit = 6
  g.strokeStyle = 'rgba(24,16,13,.8)'
  g.lineWidth = w + 0.016
  line()
  g.stroke()
  g.save()
  g.strokeStyle = stone
  g.lineWidth = w
  line()
  g.stroke()
  g.restore()
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], len = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(len / long)), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
    for (let k = 0; k < n; k++) {
      g.save()
      g.transform(d[0], d[1], -d[1], d[0], a[0] + (d[0] * len * k) / n, a[1] + (d[1] * len * k) / n)
      const t = roll()
      g.fillStyle = t > 0.5 ? `rgba(255,248,236,${(t - 0.5) * 0.16})` : `rgba(0,0,0,${(0.5 - t) * 0.34})`
      g.fillRect(0, -w / 2, len / n, w)
      g.fillStyle = 'rgba(24,16,13,.7)'
      g.fillRect(-0.004, -w / 2, 0.008, w)
      g.restore()
    }
  }
}
// The floor of the middle hall: long six-sided figures of nested bands, a zigzag beside them
// and slanting bars that lead out to the trains. One quarter of it, 4.1 m each way: x from
// the middle of the hall, z from the middle of an arch.
const tile = 4.1
const carpet = (stones) => painted(1024, 1024, (g, W, H) => {
  const k = W / tile, stone = {}
  slabs(g, W, H, stones.red, { cols: 5, rows: 10, seed: 6, tone: 0.1, joint: 'rgba(34,20,16,.55)', wide: 1.6 })
  for (const n of Object.keys(stones)) {
    stone[n] = g.createPattern(stones[n], 'repeat')
    stone[n].setTransform(new DOMMatrix().scale(1 / k))
  }
  g.save()
  g.translate(0, H)
  g.scale(k, -k)
  const flip = ([x, z]) => [-x, z], own = pitch / 2
  // Out to the trains: across, through the passage.
  bars(g, stone.grey, [[2.7, 0], [4.4, 0]], 0.5, 1)
  bars(g, stone.dark, [[3.0, 0.62], [4.4, 0.62]], 0.22, 2)
  bars(g, stone.grey, [[2.9, 1.16], [4.4, 1.16]], 0.34, 3)
  // Slanting, in the corner before the pylon.
  bars(g, stone.dark, [[2.35, own - 0.05], [3.85, 1.62]], 0.24, 4)
  bars(g, stone.grey, [[2.95, own + 0.05], [4.0, 2.22]], 0.36, 5)
  // The zigzag.
  bars(g, stone.dark, [[2.3, -0.5], [2.3, 0.9], [1.55, 2.25], [2.05, 3.2], [2.05, 4.2]], 0.2, 6)
  bars(g, stone.grey, [[1.82, -0.5], [1.82, 0.85], [1.06, 2.2], [1.6, 3.25], [1.6, 4.2]], 0.36, 7)
  // The long figure in the middle.
  const six = (x, z, more) => { const q = [[x, -0.5], [x, z - x * 1.05], [0, z]]; return [...q, ...q.slice(0, 2).reverse().map(flip)] }
  bars(g, stone.dark, six(1.28, 2.75), 0.24, 8)
  bars(g, stone.grey, six(0.86, 2.18), 0.3, 9)
  g.fillStyle = 'rgba(24,16,13,.8)'
  bars(g, stone.grey, [[0.26, -0.5], [0.26, 1.42]], 0.4, 10)
  // The figure between two of them.
  bars(g, stone.dark, [[0, 3.2], [0.62, 3.2], [0.95, 3.9]], 0.2, 11)
  bars(g, stone.grey, [[-0.2, own], [0.6, own]], 0.34, 12)
  g.restore()
  stains(g, W, H, { count: 30, seed: 12, colour: '20,14,10', strong: 0.12 })
}, { repeat: false })
// Before the escalators the bars run along the hall. The same picture lies in the passages.
const runner = (stones) => painted(1024, 1024, (g, W, H) => {
  const k = W / tile, roll = dice(14), strips = [[0, 0.36, 'grey'], [0.36, 0.5, 'red'], [0.5, 0.98, 'grey'], [0.98, 1.12, 'red'], [1.12, 1.68, 'grey'], [1.68, 2.2, 'red'], [2.2, 2.46, 'grey'], [2.46, 2.95, 'red'], [2.95, 3.2, 'dark'], [3.2, 3.62, 'red'], [3.62, 4.1, 'red']]
  for (const [a, b, name] of strips) {
    const rows = name === 'red' ? 8 : 7, h = H / rows, off = roll() * h
    for (let i = -1; i < rows; i++) {
      const dark = name === 'grey' && (i + rows) % rows === floor(((a * 37) % 1) * rows), same = dice(floor(a * 100) * 7 + ((i + rows) % rows))
      g.save()
      g.beginPath()
      g.rect(a * k, i * h + off, (b - a) * k, h)
      g.clip()
      g.fillStyle = g.createPattern(dark ? stones.dark : stones[name], 'repeat')
      g.fillRect(a * k, i * h + off, (b - a) * k, h)
      const t = same()
      g.fillStyle = t > 0.5 ? `rgba(255,246,232,${(t - 0.5) * 0.16})` : `rgba(0,0,0,${(0.5 - t) * 0.36})`
      g.fillRect(a * k, i * h + off, (b - a) * k, h)
      g.fillStyle = 'rgba(24,16,13,.65)'
      g.fillRect(a * k, i * h + off, (b - a) * k, 1.7)
      g.fillRect(a * k - 1, i * h + off, 2, h)
      g.restore()
    }
  }
})
// The vault: rings of concrete that were painted white, a joint every ninety centimetres and
// the marks of water. u along the hall (3.6 m), v from the foot over the crown (5 m).
const ringed = () => painted(512, 512, (g, W, H) => {
  g.fillStyle = '#e2e0d8'
  g.fillRect(0, 0, W, H)
  const roll = dice(33)
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = roll() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(96,92,84,.05)'
    g.fillRect(roll() * W, roll() * H, 1 + roll() * 2, 1 + roll() * 5)
  }
  stains(g, W, H, { count: 26, seed: 9, colour: '112,98,70', strong: 0.17, tall: 2.6, big: 0.05 })
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * (W / 4)
    g.fillStyle = 'rgba(92,86,74,.42)'
    g.fillRect(x - 0.8, 0, 1.6, H)
    g.fillStyle = 'rgba(255,255,255,.4)'
    g.fillRect(x + 1, 0, 1, H)
    // Water comes through the joints first.
    for (let n = 0; n < 5; n++) {
      const y = roll() * H, l = 26 + roll() * 60, strong = 0.05 + roll() * 0.13
      for (const dy of [-H, 0, H]) {
        g.save()
        g.translate(x, y + dy)
        g.scale(0.22, 1)
        const s = g.createRadialGradient(0, 0, 0, 0, 0, l)
        s.addColorStop(0, `rgba(104,88,56,${strong})`)
        s.addColorStop(1, 'rgba(104,88,56,0)')
        g.fillStyle = s
        g.fillRect(-l, -l, 2 * l, 2 * l)
        g.restore()
      }
    }
  }
})
// Inside of a bronze flute: hammered, bright beside the bulb.
const hammered = () => painted(64, 256, (g, W, H) => {
  const s = g.createLinearGradient(0, 0, 0, H)
  for (const [t, c] of [[0, '#6b3a10'], [0.25, '#b3691d'], [0.42, '#ffc05c'], [0.5, '#ffe2a0'], [0.58, '#ffc05c'], [0.78, '#a85f1a'], [1, '#5c300c']]) s.addColorStop(t, c)
  g.fillStyle = s
  g.fillRect(0, 0, W, H)
  const roll = dice(3)
  for (let i = 0; i < 420; i++) {
    g.fillStyle = roll() > 0.5 ? 'rgba(255,220,150,.16)' : 'rgba(60,26,4,.2)'
    g.beginPath()
    g.arc(roll() * W, roll() * H, 1.5 + roll() * 2.5, 0, 7)
    g.fill()
  }
  const dim = g.createLinearGradient(0, 0, W, 0)
  dim.addColorStop(0, 'rgba(30,12,2,.6)')
  dim.addColorStop(0.35, 'rgba(30,12,2,0)')
  dim.addColorStop(0.65, 'rgba(30,12,2,0)')
  dim.addColorStop(1, 'rgba(30,12,2,.6)')
  g.fillStyle = dim
  g.fillRect(0, 0, W, H)
}, { repeat: false })
// A streak of warm light: strong at its foot, fading upwards and to both sides.
const streakPicture = () => painted(64, 128, (g, W, H) => {
  g.clearRect(0, 0, W, H)
  for (let y = 0; y < H; y++) {
    const up = 1 - y / H, s = g.createLinearGradient(0, 0, W, 0), a = 0.8 * (1 - up) ** 1.5
    for (let i = 0; i <= 8; i++) s.addColorStop(i / 8, `rgba(255,158,62,${a * Math.exp(-(((i / 8 - 0.5) * 5) ** 2))})`)
    g.fillStyle = s
    g.fillRect(0, y, W, 1)
  }
}, { repeat: false })
// Narrow pale slats of metal along the escalator tunnel, with dark joints. 1.5 m.
const slats = () => painted(256, 256, (g, W, H) => {
  const n = 8, h = H / n
  for (let i = 0; i < n; i++) {
    const l = 0.9 + 0.1 * (((i * 5) % 8) / 8), s = g.createLinearGradient(0, i * h, 0, (i + 1) * h)
    s.addColorStop(0, `rgb(${206 * l},${208 * l},${190 * l})`)
    s.addColorStop(1, `rgb(${176 * l},${180 * l},${160 * l})`)
    g.fillStyle = s
    g.fillRect(0, i * h, W, h)
    g.fillStyle = 'rgba(38,42,30,.85)'
    g.fillRect(0, i * h, W, 2.2)
    g.fillStyle = 'rgba(255,255,240,.35)'
    g.fillRect(0, i * h + 2.2, W, 1.4)
  }
})
// Draws a picture of 1024 at half the size: enough for quiet stone in the side rooms, and a
// quarter of the memory. The phone halves every picture already, there it stays as it is.
const smaller = (phone, draw) => {
  const part = phone ? 1 : 0.5
  return painted(1024 * part, 1024 * part, (g) => {
    g.save()
    g.scale(part, part)
    draw(g, 1024, 1024)
    g.restore()
  })
}
// The pale brown stone of the gate hall in tall slabs. 4.8 m.
const wallStone = (phone) => smaller(phone, (g, W, H) => {
  const cols = 8, cuts = [0, 0.19, 0.42, 0.61, 0.82, 1], roll = dice(19)
  for (let r = 0; r + 1 < cuts.length; r++) for (let i = 0; i < cols; i++) {
    const x = (i * W) / cols, y = cuts[r] * H, w = W / cols, h = (cuts[r + 1] - cuts[r]) * H, t = roll()
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.fillStyle = `rgb(${132 + t * 26},${119 + t * 25},${98 + t * 24})`
    g.fillRect(x, y, w, h)
    for (let n = 0; n < 60; n++) {
      const l = roll(), a = x + roll() * w, b = y + roll() * h, big = 4 + roll() * 26
      g.fillStyle = l > 0.5 ? `rgba(196,184,158,${0.13 * l})` : `rgba(74,62,46,${0.16 * (1 - l)})`
      g.beginPath()
      g.ellipse(a, b, big, big * (0.3 + roll() * 0.5), roll() * 3, 0, 7)
      g.fill()
    }
    veins(g, x, y, w, h, roll, { count: 4, strong: 0.22, colour: '92,74,52' })
    g.restore()
    g.fillStyle = 'rgba(52,44,34,.6)'
    g.fillRect(x - 1, y, 2, h)
    g.fillRect(x, y - 1, w, 2)
  }
  stains(g, W, H, { count: 24, seed: 4, colour: '60,48,34', strong: 0.12, tall: 2 })
})
// Behind the street doors: the sunken oval court under the ring road. A wide rim of pale
// stone, small shops in its shade, wet paving, dark houses and the sky. Soft, as through
// old glass.
const outsidePicture = () => painted(1024, 384, (g, W, H) => {
  const roll = dice(8)
  g.filter = 'blur(3.5px)'
  const sky = g.createLinearGradient(0, 0, 0, H * 0.2)
  sky.addColorStop(0, '#dbe8f1')
  sky.addColorStop(1, '#eef2f2')
  g.fillStyle = sky
  g.fillRect(-20, -20, W + 40, H + 40)
  // Houses of dark tuff around the square.
  for (let i = 0; i < 6; i++) {
    const x = i * W * 0.18 - 30, w = W * 0.165, y = H * (0.03 + 0.05 * roll())
    g.fillStyle = i % 2 ? '#75594e' : '#836459'
    g.fillRect(x, y, w, H * 0.24)
    g.fillStyle = '#4d4038'
    for (let k = 0; k < 7; k++) for (let n = 0; n < 2; n++) g.fillRect(x + 12 + k * w * 0.135, y + 14 + n * 32, w * 0.06, 17)
  }
  g.fillStyle = '#55663f'
  for (let i = 0; i < 9; i++) {
    g.beginPath()
    g.ellipse(roll() * W, H * 0.21, 34 + roll() * 40, 16 + roll() * 14, 0, 0, 7)
    g.fill()
  }
  // The rim, bent like the far side of an oval.
  const bow = (x, y, d) => y + d * ((x / W - 0.5) * 2) ** 2, band = (y0, y1, d0, d1, c) => {
    g.fillStyle = c
    g.beginPath()
    for (let i = 0; i <= 24; i++) g.lineTo((W * i) / 24, H * bow((W * i) / 24, y0, d0))
    for (let i = 24; i >= 0; i--) g.lineTo((W * i) / 24, H * bow((W * i) / 24, y1, d1))
    g.fill()
  }
  band(0.23, 0.33, -0.04, -0.04, '#d6c7b2')
  band(0.33, 0.44, -0.04, -0.03, '#b9a78f')
  g.strokeStyle = 'rgba(90,74,56,.35)'
  for (let i = 0; i < 46; i++) {
    g.beginPath()
    g.moveTo((i * W) / 46, H * bow((i * W) / 46, 0.23, -0.04))
    g.lineTo((i * W) / 46, H * bow((i * W) / 46, 0.44, -0.03))
    g.stroke()
  }
  band(0.44, 0.74, -0.03, 0.05, '#2c2a28')
  // Shops with small lamps, no names.
  const tints = ['#d9b04a', '#c4493a', '#4f7fb0', '#e6e2d6', '#5f8f63', '#b9683c']
  for (let i = 0; i < 17; i++) {
    const x = (i * W) / 17 + 5, w = W / 17 - 10, y = H * bow(x, 0.5, 0), h = H * (0.2 + 0.04 * ((x / W - 0.5) * 2) ** 2)
    g.fillStyle = i % 5 === 2 ? '#4a4643' : '#c9c4b4'
    g.fillRect(x, y, w, h)
    g.fillStyle = tints[floor(roll() * 6)]
    g.fillRect(x, y, w, h * 0.22)
    g.fillStyle = 'rgba(255,246,214,.9)'
    g.fillRect(x + 4, y + h * 0.28, w - 8, h * 0.34)
    g.fillStyle = 'rgba(60,56,50,.8)'
    for (let n = 0; n < 5; n++) g.fillRect(x + 6 + (n * (w - 12)) / 5, y + h * (0.32 + 0.2 * roll()), 5, h * 0.12)
  }
  // The floor of the court, with the light of the sky on it.
  const ground = g.createLinearGradient(0, H * 0.72, 0, H)
  ground.addColorStop(0, '#8d8a84')
  ground.addColorStop(1, '#a9a69f')
  band(0.73, 1.1, 0.05, 0.05, ground)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 ? 'rgba(236,240,240,.22)' : 'rgba(70,66,60,.16)'
    g.fillRect(roll() * W, H * (0.78 + 0.2 * roll()), 40 + roll() * 120, 3 + roll() * 6)
  }
  // One of the pillars that carry the rim, and people far away.
  g.fillStyle = '#b4ab9c'
  g.beginPath()
  for (const [x, y] of [[0.655, 0.43], [0.69, 0.43], [0.682, 0.86], [0.663, 0.86]]) g.lineTo(W * x, H * y)
  g.fill()
  for (let i = 0; i < 7; i++) {
    const x = W * (0.08 + 0.13 * i + 0.05 * roll()), y = H * (0.68 + 0.07 * roll())
    g.fillStyle = ['#2f3340', '#59483c', '#394a3a', '#6b3c38'][i % 4]
    g.beginPath()
    g.ellipse(x, y, 6, 24, 0, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(x, y - 30, 6, 0, 7)
    g.fill()
  }
}, { repeat: false })
// Ornament sheets on the points. In the station faces of famous people hang here; ours show
// signs of the country: the eternity sign, a pomegranate, grapes, an apricot branch.
const sheets = [
  ['#7a2348', (g, x, y, r) => {
    for (let i = 0; i < 8; i++) {
      // One curved ray: out along a half circle, along the rim, back along the next one.
      const a = (i * PI) / 4, b = a + 0.46
      g.beginPath()
      g.arc(x + r * 0.5 * cos(a), y + r * 0.5 * sin(a), r * 0.5, a + PI, a + 2 * PI)
      g.arc(x, y, r, a, b)
      g.arc(x + r * 0.5 * cos(b), y + r * 0.5 * sin(b), r * 0.5, b + 2 * PI, b + PI, true)
      g.fill()
    }
  }],
  ['#8c1f2c', (g, x, y, r) => {
    g.beginPath()
    g.arc(x, y + r * 0.1, r * 0.8, 0, 7)
    g.fill()
    g.beginPath()
    for (const [i, j] of [[-0.3, -0.62], [-0.36, -1.1], [-0.13, -0.86], [0, -1.16], [0.13, -0.86], [0.36, -1.1], [0.3, -0.62]]) g.lineTo(x + i * r, y + j * r)
    g.fill()
    g.fillStyle = '#f4ece4'
    g.beginPath()
    g.ellipse(x + r * 0.08, y + r * 0.16, r * 0.36, r * 0.52, 0.3, 0, 7)
    g.fill()
    g.fillStyle = '#8c1f2c'
    for (let i = 0; i < 14; i++) {
      g.beginPath()
      g.arc(x + r * (0.08 + 0.23 * cos(i * 2.4) * sqrt(i / 14)), y + r * (0.16 + 0.38 * sin(i * 2.4) * sqrt(i / 14)), r * 0.07, 0, 7)
      g.fill()
    }
  }],
  ['#54305f', (g, x, y, r) => {
    for (let j = 0; j < 6; j++) for (let i = 0; i <= 5 - j; i++) {
      g.beginPath()
      g.arc(x + (i - (5 - j) / 2) * r * 0.32, y - r * 0.4 + j * r * 0.27, r * 0.165, 0, 7)
      g.fill()
    }
    g.beginPath()
    g.ellipse(x + r * 0.42, y - r * 0.82, r * 0.5, r * 0.26, -0.4, 0, 7)
    g.fill()
    g.fillRect(x - r * 0.03, y - r * 1.1, r * 0.07, r * 0.6)
  }],
  // (No star and no blue here: from afar that reads as a flag.)
  ['#a4551b', (g, x, y, r) => {
    g.lineWidth = r * 0.07
    g.beginPath()
    g.moveTo(x - r * 0.75, y - r * 1.05)
    g.quadraticCurveTo(x + r * 0.1, y - r * 0.95, x + r * 0.55, y - r * 0.35)
    g.stroke()
    for (const [i, j, q] of [[-0.42, 0.05, 0.42], [0.42, 0.18, 0.46], [-0.08, 0.72, 0.4]]) {
      g.beginPath()
      g.arc(x + i * r, y + j * r, q * r, 0, 7)
      g.fill()
    }
    for (const [i, j, turn] of [[0.52, -0.82, -0.5], [-0.62, -0.68, 0.7], [0.02, -0.52, 1.3]]) {
      g.beginPath()
      g.ellipse(x + i * r, y + j * r, r * 0.34, r * 0.15, turn, 0, 7)
      g.fill()
    }
    // The pale seam of each fruit.
    g.strokeStyle = '#efebe4'
    g.lineWidth = r * 0.045
    for (const [i, j, q] of [[-0.42, 0.05, 0.42], [0.42, 0.18, 0.46], [-0.08, 0.72, 0.4]]) {
      g.beginPath()
      g.arc(x + (i - q * 0.75) * r, y + j * r, q * r, -0.95, 0.95)
      g.stroke()
    }
  }],
]
const sheetPicture = (n) => (g, W, H) => {
  const [c, draw] = sheets[n]
  g.fillStyle = '#efebe4'
  g.fillRect(-9, -9, W + 18, H + 18)
  g.fillStyle = c
  g.fillRect(-9, H * 0.86, W + 18, H)
  g.globalAlpha = 0.16
  for (let i = 0; i < 9; i++) {
    g.beginPath()
    g.arc(W * ((i * 0.37) % 1), H * (0.12 + ((i * 0.23) % 0.62)), W * (0.06 + ((i * 0.31) % 0.14)), 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
  g.strokeStyle = c
  draw(g, W / 2, H * 0.42, W * 0.36)
  g.fillStyle = '#efebe4'
  for (let i = 0; i < 7; i++) {
    g.beginPath()
    for (const [a, b] of [[0, 0.9], [0.055, 0.93], [0, 0.96], [-0.055, 0.93]]) g.lineTo(W * ((i + 0.5) / 7 + a), H * b)
    g.fill()
  }
}

export default async function nzhdeh({ heap, paint, plan, group, crowd, stage, phone, stop, track, step }) {
  const parts = metroParts({ paint, plan, group, stop }), m = parts.materials
  const below = new T.Group(), way = new T.Group(), above = new T.Group()
  group.add(below, way, above)

  // ---------------------------------------------------------------- the stone
  const inHall = { lamps, room, door: [pier, back], lintel: 2.25, name: 'nzhdeh' }
  const granite = polish(paint.lit({ map: pictures.granite({ colours: ['#4a3026', '#3b241d', '#5c3f31', '#28180f', '#6e4a38', '#1a100b', '#866550'], cols: 2, rows: 4, seed: 17, tone: 0.1, joint: 'rgba(12,6,5,.85)', light: 'rgba(196,140,120,.2)' }) }), { ...inHall, gloss: 0.045, face: 0.055, tubes: 9 })
  await step(0.05)
  const marble = polish(paint.lit({ map: marblePatch() }), { ...inHall, gloss: 0.09, face: 0.03, mirror: 0.6, tubes: 5 })
  await step(0.08)
  const honey = polish(paint.lit({ map: sayan() }), { ...inHall, gloss: 0.09, face: 0.03, mirror: 0.6, tubes: 5 })
  await step(0.11)
  const stones = kinds(), slabsOf = { tilt: 0.02, size: [0.6, 0.6, 0.5], grain: 0.3 }, wet = { ...inHall, ...slabsOf, gloss: 0.055, face: 0.075, tubes: 9 }
  const ground = polish(paint.lit({ map: carpet(stones) }), wet), striped = polish(paint.lit({ map: runner(stones) }), wet)
  await step(0.14)
  const greySlabs = smaller(phone, (g, W, H) => { slabs(g, W, H, stones.grey, { cols: 5, rows: 10, seed: 9, tone: 0.16, joint: 'rgba(20,20,19,.7)', picks: [...Array(13).fill(stones.grey), stones.dark] }) })
  const paved = polish(paint.lit({ map: greySlabs }), { ...wet, size: [0.3, 0.6, 0.5], gloss: 0.07, face: 0.05, mirror: 0.62 })
  const vault = dull(paint.lit({ map: ringed() })), plaster = dull(paint.lit({ map: pictures.plaster({ colour: '#e9e6dc', seed: 27 }) })), white = dull(paint.lit({})), bronze = dull(paint.lit({ map: hammered() })), streak = dull(paint.lit({ map: streakPicture(), transparent: true, depthWrite: false }))
  const slab = polish(paint.lit({ map: m.stone.map }), { ...inHall, gloss: 0.12, face: 0.035, mirror: 0.6 })
  await step(0.17)

  // ---------------------------------------------------------------- one arch
  const cold = 0xf8f8f3, amber = 0xff9c3e, light = { ambient: 0x6f6e6a, ground: 0.8 }, both = (list) => list.flatMap((z) => [{ z }, { z, turn: PI }])
  const rowLamps = (k, x, z, long, power) => k.lamp(x, top + 0.16, z, { long, ry: PI / 2, power, colour: cold, reach: 10 })
  const besideTrack = pier + back - skin(top) + 0.12
  const lampsOf = (k) => {
    for (const z of [-pitch, 0, pitch]) {
      for (const s of [-1, 1]) rowLamps(k, s * (skin(top) - 0.12), z, 6, 0.23)
      rowLamps(k, besideTrack, z, 6.6, 0.28)
    }
    for (const z of [-pitch / 2, pitch / 2]) for (const s of [-1, 1]) {
      k.lamp(s * (skin(top) - 0.3), 3.75, z, { power: 0.09, colour: 0xff9430, reach: 3 })
      k.lamp(s * (skin(top) - 0.42), 2.6, z, { power: 0.05, colour: amber, reach: 4 })
    }
  }
  // The side towards the trains is the same as the one towards the middle.
  const mirrored = (k) => k.into(pier + back, 0, 0, { s: [-1, 1, 1] })
  const midVault = (k, long, n) => k.add(vault, sheet(bend(n), bend(15), (u, v) => {
    const [x, y] = onVault(mid, v / 2), z = long * (u - 0.5)
    return [v === 1 ? 0 : x, y, z, z / 3.6, (v * 4.6) / 5]
  }))
  const sideVault = (k, long, n) => k.add(vault, sheet(bend(n), bend(20), (u, v) => {
    const [x, y] = onVault(side, v), z = long * (u - 0.5)
    return [sideAt + x, y, z, z / 3.6, (v * 7.2) / 5]
  }))
  // White tubes on the upper edge of the stone, end to end.
  function tubes(k, z0, z1, n) {
    const x = skin(top), z = (z0 + z1) / 2, long = z1 - z0
    k.add(marble, sheet(bend(4), 1, (u, v) => [x + 0.32 * v, top, z0 + long * u, u, v * 0.1]), 0, 0, 0, { colour: 0xd6d6d2 })
    k.box(white, x + 0.015, top + 0.02, z, 0.06, 0.04, long, { colour: 0xa9a9a4, cut: 2 })
    for (let i = 0; i < n; i++) {
      const a = z0 + (long * i) / n + 0.03, b = z0 + (long * (i + 1)) / n - 0.03
      k.rod(white, x - 0.02, top + 0.07, a, x - 0.02, top + 0.07, b, 0.034, { colour: 0xf4f8ff, glow: 3.6, sides: 6 })
      for (const e of [a - 0.012, b + 0.012]) k.box(white, x - 0.015, top + 0.06, e, 0.085, 0.07, 0.03, { colour: 0x8f8f8b, cut: 9 })
    }
  }
  const bay = heap({ seed: 31 }), P = pitch / 2, N = bend(38), N2 = N + (N % 2)
  for (const s of [0, 1]) {
    if (s) mirrored(bay)
    // The curtain, and its underside back to the granite.
    bay.add(marble, sheet(N2, bend(7), (u, v) => {
      const z = pitch * (u - 0.5), lo = curve(abs(z) / P), y = lo + (top - lo) * v
      return [skin(y), y, z, z / 3.6, (y * 1.02) / 3.6]
    }))
    bay.add(marble, sheet(3, N2, (u, v) => {
      const z = pitch * (v - 0.5), y = curve(abs(z) / P), x = skin(y)
      return [x + (pier - x) * u, y, z, v * 2, 0.3 + u * 0.12]
    }), 0, 0, 0, { colour: 0x9a9a96 })
    // Granite: the face of the pylon under the curtain. Its corner is worn and pale.
    for (const e of [-1, 1]) {
      bay.add(granite, sheet(bend(8), bend(6), (u, v) => {
        const z = e > 0 ? open + (P - open) * u : -P + (P - open) * u, y = (curve(abs(z) / P) + 0.01) * v
        return [pier, y, z, (z + 0.2) / 3.6, (y + 0.06) / 3.6]
      }), 0, 0, 0, { colour: new T.Color(1.3, 1.24, 1.18) })
      bay.box(white, pier - 0.004, curve(open / P) / 2, e * (open + 0.006), 0.016, curve(open / P), 0.016, { colour: 0x7f6f62, cut: 0.7 })
    }
    tubes(bay, -P + 0.46, P - 0.46, 5)
    if (s) bay.out()
  }
  const deep = back - pier
  for (const e of [-1, 1]) bay.add(granite, sheet(bend(6), bend(5), (u, v) => {
    const x = pier + deep * (e > 0 ? 1 - u : u), y = curve(open / P) * v
    return [x, y, e * open, (x - pier + 0.1) / 3.6, (y + 0.06) / 3.6]
  }), 0, 0, 0, { colour: new T.Color(1.9, 1.8, 1.66) })
  bay.add(vault, sheet(bend(6), bend(12), (u, v) => {
    const z = open * (2 * v - 1)
    return [pier + deep * u, curve(abs(z) / P), z, 0.2 + u * 0.1, v * 0.7]
  }), 0, 0, 0, { colour: 0xd9c9a4 })
  bay.add(striped, sheet(bend(6), bend(8), (u, v) => {
    const x = pier + deep * u, z = open * (1 - 2 * v)
    return [x, 0, z, (z + 2.05) / tile, x / tile]
  }), 0, 0, 0, { colour: 0xb5aca2 })
  for (const e of [-1, 1]) bay.shade((pier + back) / 2, 1.1, (e * (open + P)) / 2, 0.7, 2.2, P - open - 0.06)
  bay.shade((pier + back) / 2, 2.8, 0, 1.4, 0.3, pitch)
  for (const x of [3.86, pier + back - 3.86]) bay.shade(x, 2.82, 0, 0.28, 0.5, pitch)
  bay.lamp((pier + back) / 2, 1.9, 0, { power: 0.012, colour: 0xffc27a, reach: 4 })
  midVault(bay, pitch, 9)
  lampsOf(bay)
  setUp(bay.done(null, light), both(arches), below, { seed: 5, vary: 0.04 })
  await step(0.24)

  // ---------------------------------------------------------------- the bronze lamps over the points
  const flute = heap({ seed: 32 }), brown = 0x2e211a, lampX = skin(2.9) - 0.03, bulbs = [0.12, 0.02, -0.06]
  flute.box(m.gloss, lampX + 0.02, 2.93, 0, 0.12, 1.14, 0.8, { colour: 0x1d1511, cut: 0.6 })
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.245, dy = -0.045 * (i - 1), r = 0.122, x = lampX - 0.15 - 0.02 * i
    flute.add(bronze, sheet(8, 3, (u, v) => { const a = (u - 0.5) * PI * 0.94; return [x + r * cos(a) - 0.03, 2.95 + dy + 1.06 * (v - 0.5), z + r * sin(a), u, v] }), 0, 0, 0, { glow: 1.5 })
    // Outside of the flute and the sharp edges between two of them.
    flute.add(m.gloss, sheet(6, 1, (u, v) => { const a = (0.5 - u) * PI * 0.94; return [x + (r + 0.006) * cos(a) - 0.03, 2.95 + dy + 1.07 * (v - 0.5), z + (r + 0.006) * sin(a)] }), 0, 0, 0, { colour: brown })
    for (const e of [-1, 1]) flute.box(m.gloss, x - 0.028, 2.95 + dy, z + e * 0.1225, 0.022, 1.08, 0.012, { colour: 0x4a3423, cut: 0.6 })
    flute.add(white, new T.SphereGeometry(0.055, 10, 8), x, 2.95 + bulbs[i], z, { colour: 0xffe9c0, glow: 4 })
  }
  // On the other side, over the platform: a small white box of light, tipped down.
  flute.into(pier + back - skin(2.95) + 0.09, 2.92, 0, { rz: 0.24 })
  flute.box(white, 0, 0, 0, 0.13, 0.44, 0.46, { colour: 0xe2ecea, glow: 0.95 })
  flute.box(white, -0.07, 0, 0, 0.03, 0.48, 0.5, { colour: 0x8c908e, glow: 0.35 })
  flute.out()
  // The warm light that they throw up the vault, a soft streak a little in front of it.
  flute.add(streak, sheet(4, 10, (u, v) => {
    const a = mid.a + 0.02 + (0.62 - mid.a) * v, w = 0.55 + 0.75 * v
    return [(mid.r - 0.03) * cos(a), mid.y + (mid.r - 0.03) * sin(a), w * (u - 0.5), u, v]
  }), 0, 0, 0, { glow: 1.7 })
  flute.lamp(lampX - 0.5, 3.0, 0, { power: 0.12, colour: amber, reach: 3 })
  rowLamps(flute, 0, 0, 6, 0.1)
  setUp(flute.done(null, light), tips.flatMap((z) => [{ z }, { z, turn: PI }]), below, { vary: 0.08, seed: 3 })
  await step(0.28)

  // ---------------------------------------------------------------- the plain walls
  // Granite, a pale ledge, a frieze of the same stone, the tubes on top.
  function plainWall(k) {
    const L = piece / 2
    k.add(granite, sheet(bend(7), bend(6), (u, v) => { const z = piece * (u - 0.5), y = 2.42 * v; return [pier, y, z, (z + 0.4) / 3.6, (y + 0.06) / 3.6] }), 0, 0, 0, { colour: new T.Color(1.6, 1.56, 1.44) })
    k.box(slab, pier - 0.07, 2.45, 0, 0.16, 0.06, piece, { colour: 0xcfcac0, cut: 1, size: 2 })
    k.add(granite, sheet(bend(7), 2, (u, v) => { const z = piece * (u - 0.5), y = 2.48 + (top - 2.48) * v; return [pier - 0.12 + (skin(top) - pier + 0.12) * v, y, z, (z + 0.4) / 3.6, 0.03 + v * 0.18] }), 0, 0, 0, { colour: new T.Color(1.65, 1.6, 1.48) })
    tubes(k, -L, L, 4)
  }
  const plainLamps = (k) => {
    for (const z of [-piece, 0, piece]) {
      for (const s of [-1, 1]) rowLamps(k, s * (skin(top) - 0.12), z, piece - 0.1, 0.22)
      rowLamps(k, besideTrack, z, piece - 0.1, 0.28)
    }
  }
  const shut = heap({ seed: 33 })
  plainWall(shut)
  midVault(shut, piece, 7)
  plainLamps(shut)
  setUp(shut.done(null, light), both(plainWay), below, { seed: 6 })
  const shutSide = heap({ seed: 34 })
  mirrored(shutSide)
  plainWall(shutSide)
  shutSide.out()
  plainLamps(shutSide)
  setUp(shutSide.done(null, light), both(plainSide), below, { seed: 7 })
  await step(0.32)

  // ---------------------------------------------------------------- the side halls: ten metres, ten times on each side
  const long = 10, beside = heap({ seed: 35 })
  sideVault(beside, long, 11)
  beside.add(honey, sheet(bend(12), bend(5), (u, v) => { const z = long * (u - 0.5); return [far, -0.2 + 3.3 * v, z, (z / long) * 2, v] }), 0, 0, 0, { colour: new T.Color(1.35, 1.32, 1.28) })
  beside.add(granite, sheet(bend(8), 2, (u, v) => [far - 0.04, -1.75 + 1.55 * v, long * (u - 0.5), u * 3, 0.17 + v / 6]), 0, 0, 0, { colour: 0x6b6a6c })
  beside.add(granite, sheet(bend(8), 1, (u, v) => [far - 0.04 + 0.05 * v, -0.2, long * (u - 0.5), 0.1 + u, 0.1 + 0.02 * v]), 0, 0, 0, { colour: 0x8a8684 })
  beside.box(white, far + 0.01, 3.1, 0, 0.1, 0.05, long, { colour: 0xb7b5ac, cut: 1.5 })
  // A narrow red-brown strip along the pylons, then grey slabs up to the edge.
  beside.add(granite, sheet(1, bend(12), (u, v) => { const x = back + 0.3 * u, z = long * (0.5 - v); return [x, 0, z, x / 3.6, z / 3.6] }), 0, 0, 0, { colour: new T.Color(1.7, 1.5, 1.4) })
  beside.add(paved, sheet(bend(6), bend(14), (u, v) => { const x = back + 0.3 + (edge - 1 - back - 0.3) * u, z = long * (0.5 - v); return [x, 0, z, z / 3, x / 3] }), 0, 0, 0, { colour: 0xcfcbc4 })
  for (const z of [-long, 0, long]) beside.lamp(besideTrack, top + 0.16, z, { long: 9.4, ry: PI / 2, power: 0.36, colour: cold, reach: 17 })
  setUp(beside.done(null, light), both(Array.from({ length: 10 }, (_, i) => -45 + i * 10)), below, { seed: 8, vary: 0.03 })
  await step(0.36)

  // ---------------------------------------------------------------- the floor of the middle hall
  const lane = heap({ seed: 36 }), runs = heap({ seed: 37 }), warm = new T.Color(1.22, 1.17, 1.08)
  lane.add(ground, sheet(16, 16, (u, v) => { const x = pier * (2 * u - 1), z = pitch * (0.5 - v); return [x, 0, z, abs(x) / tile, abs(z) / tile] }), 0, 0, 0, { colour: warm })
  lampsOf(lane)
  setUp(lane.done(null, light), arches.map((z) => ({ z })), below, { seed: 9, vary: 0.02 })
  runs.add(striped, sheet(16, 8, (u, v) => { const x = pier * (2 * u - 1), z = piece * (0.5 - v); return [x, 0, z, abs(x) / tile, z / piece] }), 0, 0, 0, { colour: warm })
  plainLamps(runs)
  setUp(runs.done(null, light), plainWay.map((z) => ({ z })), below, { seed: 10, vary: 0.02 })

  // ---------------------------------------------------------------- what runs the whole length
  const whole = heap({ seed: 38 })
  parts.platformEdge(whole, { x: edge, side: 1, z0: -half, z1: half, wide: 1, material: slab, stone: 0x6b655f })
  parts.track(whole, { x: track, z0: -half, z1: half })
  for (let z = -45; z <= 45; z += 10) rowLamps(whole, besideTrack, z, 9.4, 0.36)
  setUp(whole.done(null, { ambient: 0x4a4a4a, ground: 0.8 }), [{}, { turn: PI }], below, { vary: 0 })
  await step(0.42)

  // ---------------------------------------------------------------- the ends of the halls
  const ends = heap({ seed: 39 })
  // Where a train goes: the end of a side hall, white, with the round mouth of the tunnel.
  const section = [[far, -1.95], [edge, -1.95], [edge, 0], [back - 0.05, 0], [back - 0.05, 2.4], [back + 0.5, 3.1], ...Array.from({ length: 17 }, (_, i) => { const [x, y] = onVault(side, 1 - i / 16); return [sideAt + x * 1.005, y + 0.01] }), [far + 0.02, 3.1], [far + 0.02, -1.95]]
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
    ends.into(0, 0, 0, { ry: turn })
    ends.add(plaster, sheet(bend(72), 3, (u, v) => {
      const q = -PI * 1.5 + 2 * PI * u, out = rayTo(q), r = min(2.75, out), d = r + (out - r) * v, x = eye[0] + d * cos(q), y = eye[1] + d * sin(q)
      return [x, y, s * half, x / 5, y / 5]
    }), 0, 0, 0, { colour: 0xe9e8e2 })
    ends.out()
  }
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const yaw = e > 0 ? 0 : PI
    parts.tunnelMouth(ends, { x: s * track, z: e * (half - 0.02), yaw, wall: null, ring: 0xaaa9a2 })
    parts.barrier(ends, { from: [s * (back + 0.1), e * (half - 0.5)], to: [s * (edge - 0.1), e * (half - 0.5)], y: 0, h: 1.0 })
    plan.wall(s * 7.7, e * (half - 0.15), 3.4, 0.5)
    parts.plate(ends, { x: s * 7.25, y: 1.7, z: e * (half - 0.04), yaw, kind: 'noEntry' })
    if (s === e) parts.clock(ends, { x: s * 8.1, y: 2.9, z: e * (half - 0.08), yaw, dir: s, h: 0.15, colour: 0xff5a40 })
  }
  for (const z of [-40, 0, 40]) for (const s of [-1, 1]) rowLamps(ends, s * besideTrack, z, 34, 0.46)
  await step(0.44)

  // The name in bronze, on the other side in Russian. White doors of small cupboards.
  const names = { 1: 'ԳԱՐԵԳԻՆ ՆԺԴԵՀԻ ՀՐԱՊԱՐԱԿ', '-1': 'ПЛОЩАДЬ ГАРЕГИНА НЖДЕ' }
  await learn(parts, heap, step, 0.46, [['ԳԱՐԵԻ', 'nzhdeh'], ['ՆԺԴՀՊԿ', 'nzhdeh'], ['ПЛОЩАДЬ', 'nzhdeh'], ['ГРЕИНЖ', 'nzhdeh']])
  for (const s of [-1, 1]) {
    const yaw = (-s * PI) / 2, x = s * (far - 0.01)
    for (const z of phone ? [-22, 28] : [-28, 6, 37]) {
      parts.letters(ends, { text: names[s], x, y: 2.05, z, yaw, h: 0.33, deep: 0.05, look: 'nzhdeh', colour: 0x9a7038, w: 6.2 })
      parts.strip(ends, { x, y: 1.75, z: z + 9.5, yaw, w: 4.2, h: 0.3, dir: s })
    }
    for (const z of [-15.5, -1.2, 16.4]) parts.cabinet(ends, { x, y: 1.3, z: z + s, yaw, w: 1.05, h: 1.35, kind: 'white' })
    let n = s > 0 ? 1 : 4
    for (const z of [-36.5, -35, -8.6, -7.1, 25.4, 26.9]) parts.poster(ends, { x, y: 1.3, z, yaw, w: 1.15, h: 1.7, kind: n++, frame: 0x24211f })
    await step(0.5)
  }

  // The blind end: white marble, and high up the round disc of brown marble with its lamp.
  const vaultLine = (r) => along([[-pier, 0], [-pier, 2.4], [-skin(top) - 0.3, top], ...Array.from({ length: 21 }, (_, i) => { const [x, y] = onVault(mid, 1 - i / 20); return [x * r, mid.y + (y - mid.y) * r] }), [skin(top) + 0.3, top], [pier, 2.4], [pier, 0]])
  const discY = 3.75, discR = 0.85, circle = (t) => { const a = PI * 1.5 - 2 * PI * t; return [discR * cos(a), discY + discR * sin(a)] }
  ends.into(0, 0, last)
  const over = (x) => (abs(x) < mid.w ? mid.y + sqrt(mid.r * mid.r - x * x) + 0.02 : top)
  ends.add(marble, sheet(bend(30), bend(9), (u, v) => { const x = (pier + 0.05) * (1 - 2 * u), y = over(x) * v; return [x, y, 0, x / 3.6, y / 3.6] }), 0, 0, 0, { colour: 0xf2f1ea })
  ends.add(slab, sheet(bend(36), 3, (u, v) => { const [x, y] = circle(1 - u); return [x * v, discY + (y - discY) * v, -0.05, x * v, y * v] }), 0, 0, 0, { colour: 0x6a4a3c })
  ends.add(slab, sheet(bend(36), 1, (u, v) => { const [x, y] = circle(1 - u); return [x, y, -0.05 * (1 - v), u * 3, v * 0.1] }).scale(1, 1, 1), 0, 0, 0, { colour: 0x4b3329 })
  ends.rod(m.gloss, 0, discY, -0.05, 0, discY, -0.16, 0.07, { colour: 0x2e211a })
  ends.add(white, new T.SphereGeometry(0.05, 10, 8), 0, discY, -0.18, { colour: 0xffe3b0, glow: 3 })
  ends.box(granite, 0, 0.1, -0.02, 2 * pier, 0.2, 0.05, { size: 3.6, cut: 1 })
  ends.out()
  ends.lamp(0, discY, last - 0.6, { power: 0.06, colour: amber, reach: 4 })
  for (const s of [-1, 1]) rowLamps(ends, s * (skin(top) - 0.12), last - pitch / 2, 6, 0.3)
  plan.wall(0, last + 0.15, 2 * pier + 1, 0.4)
  parts.board(ends, { x: 2.5, y: 1.05, z: last - 0.01, yaw: 0, w: 0.9, h: 2.1, key: 'service door', draw: (g, W, H) => {
    g.fillStyle = '#d3d2ca'
    g.fillRect(-9, -9, W + 18, H + 18)
    g.strokeStyle = '#8d8b83'
    g.lineWidth = 2.5
    g.strokeRect(3, 3, W - 6, H - 6)
    g.fillStyle = '#34373a'
    g.fillRect(W * 0.8, H * 0.5, 8, 3)
    g.fillStyle = 'rgba(40,36,30,.2)'
    g.fillRect(-9, H * 0.92, W + 18, H)
  } })
  // Printed sheets on the points of the marble, tipped with it.
  for (const [i, z] of tips.entries()) for (const s of [-1, 1]) {
    const cell = parts.kit.signs.cellOf('ornament' + ((i + (s > 0 ? 0 : 2)) % 4), 0.54, 1.28, phone ? 150 : 210, sheetPicture((i + (s > 0 ? 0 : 2)) % 4)), y = 1.7
    ends.into(s * (skin(y) - 0.014), y, z, { ry: (s * PI) / 2 }).into(0, 0, 0, { rx: -Math.atan(lean) })
    ends.add(cell.m, parts.kit.signs.leaf(cell), 0, 0, 0, { glow: 0.62 })
    ends.out().out()
  }
  await step(0.52)

  // Benches: slats of yellow wood on two curled feet of cast stone.
  const curl = new T.Shape()
  curl.moveTo(-0.24, 0)
  curl.lineTo(0.24, 0)
  curl.quadraticCurveTo(0.27, 0.06, 0.2, 0.09)
  curl.quadraticCurveTo(0.08, 0.17, 0.17, 0.25)
  curl.quadraticCurveTo(0.27, 0.29, 0.24, 0.37)
  curl.lineTo(-0.24, 0.37)
  curl.quadraticCurveTo(-0.27, 0.29, -0.17, 0.25)
  curl.quadraticCurveTo(-0.08, 0.17, -0.2, 0.09)
  curl.quadraticCurveTo(-0.27, 0.06, -0.24, 0)
  const curled = new T.ExtrudeGeometry(curl, { depth: 0.2, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: phone ? 3 : 6 }), seats = []
  for (const [x, z] of [[-0.55, -28.6], [-0.55, -23.4], [-0.55, -18.2], [0.55, 4.2], [0.55, 14.4]]) {
    for (const e of [-1, 1]) ends.add(m.rough, curled, x, 0, z + e * 0.55 - 0.1, { colour: 0xcdbd96 })
    for (let i = 0; i < 5; i++) ends.box(m.wood, x - 0.212 + i * 0.106, 0.405, z, 0.092, 0.05, 1.8, { colour: 0xc58d48, soft: 0.01, size: 0.8 })
    plan.wall(x, z, 0.56, 1.8, { h: 0.45, clear: true })
    seats.push([x, z])
  }
  // A lit stand with two quiet pictures in the middle of the hall.
  ends.box(m.gloss, 0.5, 1.12, 8.8, 1.24, 2.16, 0.2, { colour: 0x1c1c1d, soft: 0.02, cut: 0.8 })
  ends.box(m.gloss, 0.5, 0.05, 8.8, 1.32, 0.1, 0.34, { colour: 0x111112 })
  for (const [z, yaw, kind] of [[8.695, 0, 2], [8.905, PI, 5]]) parts.poster(ends, { x: 0.5, y: 1.18, z, yaw, w: 1.12, h: 1.9, kind, frame: null, glow: 0.9 })
  plan.wall(0.5, 8.8, 1.3, 0.34, { h: 2.2 })
  // Signs over the passages: last station, and the way to the city.
  for (const [i, s] of [[1, 1], [5, 1], [3, -1], [7, -1]]) parts.hanging(ends, { x: s * (pier - 0.05), y: 2.13, z: arches[i], yaw: (-s * PI) / 2, w: 1.25, h: 0.42, deep: 0.1, hang: 0.12, lines: 'last', glow: 1.0 })
  for (const [i, s] of [[2, 1], [6, 1], [2, -1], [6, -1]]) parts.hanging(ends, { x: s * (back + 0.02), y: 2.13, z: arches[i], yaw: (s * PI) / 2, w: 1.25, h: 0.42, deep: 0.1, hang: 0.12, lines: 'exit', glow: 0.8 })
  parts.vending(ends, { x: -pier + 0.45, z: -41.4, yaw: PI / 2, kind: 'dark', w: 1.1 })
  parts.vending(ends, { x: -pier + 0.45, z: -42.6, yaw: PI / 2, kind: 'dark', w: 1.1 })
  parts.bin(ends, { x: pier - 0.4, z: -40.2, kind: 'dark' })
  for (const [x, z, yaw] of [[pier, -38.6, -PI / 2], [pier, -45.6, -PI / 2], [-pier, -37.6, PI / 2]]) parts.poster(ends, { x: x - Math.sign(x) * 0.01, y: 1.35, z, yaw, w: 0.95, h: 1.4, kind: round(abs(z)) % 6, frame: 0x8f8c84 })
  parts.kit.signs.directions?.(ends, { x: 0, y: 3.3, z: -36.6, yaw: PI, w: 1.9, h: 0.95, hang: 1.1 })
  await step(0.56)
  ends.done(below, light)
  await step(0.6)

  // ---------------------------------------------------------------- the foot of the escalators
  // Built as if the way up went to +z, then turned round.
  const low = heap({ seed: 40 }), portalWide = 2.75, portalHigh = 2.8, pale = 0xc9bfac, roomR = 4.0, roomAxis = 0.95, mouthR = 3.22
  const doorway = along([[-portalWide, 0], [-portalWide, portalHigh], [portalWide, portalHigh], [portalWide, 0]])
  const archOf = (r, a) => along(Array.from({ length: 41 }, (_, i) => {
    const q = PI + asin(a / r) - ((PI + 2 * asin(a / r)) * i) / 40
    return [r * cos(q), max(0, a + r * sin(q))]
  }))
  const footCut = archOf(roomR, roomAxis), footWall = archOf(roomR + 0.08, roomAxis), mouthCut = archOf(mouthR, roomAxis)
  const inside = half + thick
  low.into(0, 0, 0, PI)
  low.add(plaster, between(doorway, vaultLine(1.01), half - 0.01, bend(52), 4, 5), 0, 0, 0, { colour: 0xf4f1e8 })
  low.into(0, 0, inside, PI).add(plaster, between(doorway, footWall, 0, bend(48), 4, 5), 0, 0, 0, { colour: 0xe6e3d9 }).out()
  low.box(plaster, 0, portalHigh + 0.05, half + thick / 2, 2 * portalWide, 0.1, thick, { colour: 0xb9b6ac, size: 5, cut: 0.6 })
  low.box(m.gloss, 0, portalHigh + 0.02, half - 0.03, 2 * portalWide + 1.9, 0.16, 0.08, { colour: 0x4a3a30, cut: 0.8 })
  // Pilasters of pale stone on a foot of granite, shutters behind them.
  for (const s of [-1, 1]) {
    low.box(slab, s * (portalWide + 0.46), portalHigh / 2, half - 0.04, 0.92, portalHigh, 0.1, { colour: pale, size: 1.4, cut: 0.6 })
    for (let i = 1; i < 6; i++) low.box(m.rough, s * (portalWide + 0.46), (portalHigh * i) / 6 + 0.1, half - 0.091, 0.92, 0.012, 0.004, { colour: 0x6f675a })
    low.box(slab, s * (portalWide + 0.03), portalHigh / 2, half + 0.33, 0.1, portalHigh, 0.7, { colour: pale, size: 1.4, cut: 0.6 })
    for (let i = 0; i < 17; i++) low.box(m.metal, s * (portalWide + 0.02 + (i % 2) * 0.02), portalHigh / 2, half + 0.73 + i * 0.1, 0.05, portalHigh, 0.092, { colour: 0x9fa19e, cut: 0.9 })
    low.box(granite, s * (portalWide + 0.44), 0.21, half - 0.05, 1.0, 0.42, 0.14, { size: 3.6, cut: 1 })
    low.box(granite, s * (portalWide + 0.01), 0.21, half + 0.33, 0.14, 0.42, 0.74, { size: 3.6, cut: 1 })
    low.box(granite, (s * (portalWide + 3.85)) / 2, 0.31, inside + 0.02, 3.85 - portalWide, 0.62, 0.05, { size: 3.6, cut: 1 })
    low.box(granite, s * 3.9, 0.31, (inside + footEnd) / 2, 0.1, 0.62, footEnd - inside, { size: 3.6, cut: 1 })
  }
  low.add(plaster, sheet(bend(40), bend(7), (u, v) => { const [x, y] = footCut(u); return [x, y, inside + (footEnd - inside) * v, (u * 11) / 5, v * 1.1] }), 0, 0, 0, { colour: 0xe8e4d8 })
  low.into(0, 0, footEnd, 0).add(plaster, between(mouthCut, footWall, 0, bend(44), 2, 5), 0, 0, 0, { colour: 0xe8e4d8 }).add(plaster, between(archOf(mouthR - 0.05, roomAxis), archOf(mouthR + 0.05, roomAxis), -0.015, bend(44), 1, 5), 0, 0, 0, { colour: 0xd9d3c6 }).out()
  low.add(paved, sheet(bend(12), bend(12), (u, v) => { const x = 4 * (2 * u - 1), z = footEnd - (footEnd - half) * v; return [x, 0, z, x / 3, z / 3] }))
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) low.rod(white, s * 3.05, 3.2, inside + 0.2 + i * 1.32, s * 3.05, 3.2, inside + 1.4 + i * 1.32, 0.032, { colour: 0xfffaf0, glow: 3.4, sides: 6 })
    low.lamp(s * 2.8, 3.05, inside + 2.7, { long: 5.2, ry: PI / 2, power: 0.32, colour: 0xfff6e6, reach: 9 })
    rowLamps(low, s * (skin(top) - 0.12), half - 4, 8, 0.3)
  }
  low.lamp(0, 2.6, half + 1.2, { power: 0.1, colour: 0xffe9c4, reach: 5 })
  low.out()
  for (const s of [-1, 1]) {
    plan.wall(s * (portalWide + 0.9), -(half + thick / 2), 1.8, thick + 0.1)
    plan.wall(s * (roomR - 0.05), -((inside + footEnd) / 2 + 0.3), 0.4, footEnd - half)
    plan.wall(s * (mouthR + 0.5), -(footEnd + 0.1), 1.0, 0.4)
    parts.barrier(low, { from: [s * 3.95, -(footEnd - 0.15)], to: [s * 3.2, -(footEnd - 0.15)] })
  }
  parts.booth(low, { x: 3.05, z: -(footEnd - 1.7), yaw: PI + 0.35, kind: 'red' })
  parts.hanging(low, { x: 0, y: 2.62, z: -(half - 0.14), yaw: PI, w: 1.7, h: 0.42, deep: 0.08, hang: 0, lines: 'exit', glow: 0.9 })
  await step(0.64)

  // ---------------------------------------------------------------- the escalators
  const steep = heap({ seed: 41 }), pipe = dull(paint.lit({ map: slats() }))
  parts.escalator(steep, { x: 0, z: -footEnd, y: 0, yaw: 0, rise, lanes, panel: 0x7f1614, deck: 0x7d807e, lamps: 'tubes', lampEvery: 5.2, lampPower: 0.3, posters: 4.6, flags: { colour: '#25527f' }, vault: { r: mouthR, axis: roomAxis, material: pipe, size: 1.5, colour: 0xaeb09c, band: null, ribs: 2.6, ribColour: 0xe4e8de } })
  await step(0.68)
  steep.done(way, { ambient: 0x6f726a, ground: 0.8 })
  low.done(way, light)
  await step(0.74)

  // ---------------------------------------------------------------- the gate hall under the square
  const up = heap({ seed: 42 }), { z0, z1, x0, x1, y: gy, h: gh } = gate, gx = (x0 + x1) / 2, gz = (z0 + z1) / 2, W = x1 - x0, D = z0 - z1, rowsAt = [gx - 5.4, gx, gx + 5.4], tubesAt = gh - 0.49
  const gateRoom = `
vec3 room(vec3 p,vec3 r,float zone,float soft){
  vec3 lo=vec3(${f(x0)},${f(gy)},${f(z1)}),hi=vec3(${f(x1)},${f(gy + gh - 0.3)},${f(z0)});
  float tx=((r.x>0.?hi.x:lo.x)-p.x)/(abs(r.x)<1e-4?1e-4:r.x),tz=((r.z>0.?hi.z:lo.z)-p.z)/(abs(r.z)<1e-4?1e-4:r.z),ty=r.y>1e-3?(hi.y-p.y)/r.y:1e3,u=min(tx,tz);
  vec3 h=p+r*min(u,ty);float b=.04+soft*min(u,ty);
  vec3 side=mix(vec3(.06,.05,.04),vec3(.2,.17,.125),smoothstep(0.,3.,h.y-lo.y));
  // Daylight stands in the street doors.
  side=mix(side,vec3(1.1,1.2,1.3),step(tz,tx)*step(r.z,0.)*(1.-smoothstep(3.6-b,3.6+b,abs(h.x-${f(gx)})))*(1.-smoothstep(2.6-b,2.6+b,h.y-lo.y)));
  vec2 g=abs(fract((h.xz-vec2(${f(x0)},${f(z1)}))/1.5)-.5);
  vec3 above=mix(vec3(.16,.16,.15),vec3(.34,.34,.32),smoothstep(-b,b,.42-max(g.x,g.y)));
  return mix(side,above,smoothstep(-.3,.3,u-ty));
}`
  const gateLamps = { lamps: [...rowsAt.map((x) => ({ x, y: gy + tubesAt, gap: 0.3, every: 3.6, at: z1, from: z1, to: z0 })), { x: 0, y: -99 }, { x: 0, y: -99 }, { x: 0, y: -99 }], room: gateRoom, door: [98, 99], name: 'gate' }
  const stone = polish(paint.lit({ map: wallStone(phone) }), { ...gateLamps, gloss: 0.14, face: 0.03, tubes: 5 })
  await step(0.78)
  const terrazzo = polish(paint.lit({ map: painted(512, 512, (g, w, h) => { slabs(g, w, h, stones.grey, { cols: 4, rows: 4, shift: 0, seed: 5, tone: 0.12, joint: 'rgba(24,22,20,.6)', wide: 1.1 }) }) }), { ...gateLamps, tilt: 0.014, size: [0.6, 0.6, 0], grain: 0.3, gloss: 0.06, face: 0.055, tubes: 8 })
  up.add(terrazzo, sheet(bend(22), bend(22), (u, v) => { const x = x0 + W * u, z = z0 - D * v; return [x, gy, z, x / 2.4, z / 2.4] }), 0, 0, 0, { colour: new T.Color(1.25, 1.18, 1.08) })
  // Walls. The mouth of the escalators in one, the street doors in the other.
  const box = (a, b) => along([[a, 0], [a, gh], [b, gh], [b, 0]]), doorsWide = 3.6, doorsHigh = 2.6
  up.into(0, gy, z0, 0).add(stone, between(mouthCut, box(x0, x1), 0, bend(48), 5, 4.8)).add(plaster, between(archOf(mouthR - 0.05, roomAxis), archOf(mouthR + 0.05, roomAxis), -0.015, bend(44), 1, 5), 0, 0, 0, { colour: 0x9a978c }).out()
  up.into(gx, gy, z1, PI).add(stone, between(along([[-doorsWide, 0], [-doorsWide, doorsHigh], [doorsWide, doorsHigh], [doorsWide, 0]]), box(-W / 2, W / 2), 0, bend(48), 5, 4.8)).out()
  for (const [s, x] of [[-1, x0], [1, x1]]) {
    up.into(x, gy, gz, (s * PI) / 2).add(stone, sheet(bend(20), bend(6), (u, v) => { const q = (D / 2) * (1 - 2 * u); return [q, gh * v, 0, q / 4.8, (gh * v) / 4.8] })).out()
    up.box(granite, x - s * 0.02, gy + 0.08, gz, 0.05, 0.16, D, { size: 3.6, cut: 2, colour: 0x8a7a74 })
    plan.wall(x + s * 0.15, gz, 0.4, D, { y: gy, h: gh })
  }
  // A ceiling of square hollows between white concrete beams, three rows of tubes under it.
  const cell = W / 12, beam = { colour: 0x9b9994, size: 3.6, cut: 0.9 }
  up.add(plaster, sheet(20, 20, (u, v) => [x0 + W * u, gy + gh, z1 + D * v, u * 3.6, v * 3.6]), 0, 0, 0, { colour: 0x92908a })
  for (let i = 0; i <= 12; i++) {
    up.box(white, x0 + cell * i, gy + gh - 0.22, gz, 0.17, 0.44, D, beam)
    up.box(white, gx, gy + gh - 0.21, z1 + cell * i, W, 0.42, 0.17, beam)
  }
  for (const x of rowsAt) for (let i = 0; i < 5; i++) {
    const z = z1 + 3.6 * (i + 0.5)
    up.box(white, x, gy + tubesAt + 0.05, z, 0.13, 0.05, 2.9, { colour: 0xb5b5b0, cut: 2 })
    for (const e of [-0.72, 0.72]) up.rod(white, x, gy + tubesAt, z + e - 0.66, x, gy + tubesAt, z + e + 0.66, 0.034, { colour: 0xf4f8ff, glow: 3.6, sides: 6 })
    up.lamp(x, gy + tubesAt - 0.25, z, { long: 2.9, ry: PI / 2, power: 0.22, colour: 0xf1f6ff, reach: 11 })
  }
  await step(0.8)

  // Six steel gates, the red booth on the left of those who come in, rails.
  const line = z0 - 6.2, gatesAt = -1.3, rowHalf = (6 * 0.92 + 0.26) / 2, boothAt = gatesAt + rowHalf + 0.85
  parts.gates(up, { x: gatesAt, z: line, y: gy, yaw: PI, count: 6, pitch: 0.92, kind: 'tripod' })
  parts.barrier(up, { from: [x0 + 0.1, line], to: [gatesAt - rowHalf - 0.05, line], y: gy })
  parts.barrier(up, { from: [boothAt + 0.75, line], to: [x1 - 0.1, line], y: gy })
  const guard = parts.booth(up, { x: boothAt, z: line, y: gy, yaw: -PI / 2, kind: 'red' })
  parts.plate(up, { x: boothAt - 0.1, y: gy + 2.72, z: line - 0.4, yaw: 0, kind: 'exit', both: true })
  parts.barrier(up, { from: [mouthR + 0.15, z0 - 0.4], to: [mouthR + 0.15, z0 - 3.4], y: gy })
  parts.barrier(up, { from: [-mouthR - 0.15, z0 - 0.4], to: [-mouthR - 0.15, z0 - 3.4], y: gy })
  parts.vending(up, { x: x0 + 0.5, z: line + 1.5, y: gy, yaw: PI / 2, kind: 'red' })
  parts.vending(up, { x: x0 + 0.5, z: line + 2.5, y: gy, yaw: PI / 2, kind: 'red' })
  parts.vending(up, { x: x1 - 0.4, z: line - 4.6, y: gy, yaw: -PI / 2, kind: 'orange' })
  parts.vending(up, { x: x1 - 0.4, z: line - 5.3, y: gy, yaw: -PI / 2, kind: 'orange' })
  parts.ticketWindow(up, { x: x1 - 0.02, z: line - 2.4, y: gy, yaw: -PI / 2, w: 1.7 })
  parts.board(up, { x: -5.9, y: gy + 2.75, z: z0 - 0.02, yaw: 0, w: 4.6, h: 0.75, key: 'name of the hall', draw: (g, w, h) => {
    g.fillStyle = '#d9dcdf'
    g.fillRect(-9, -9, w + 18, h + 18)
    g.fillStyle = '#8c1f2c'
    g.fillRect(-9, h * 0.88, w + 18, h)
    write(g, w, h * 0.9, [['ԳԱՐԵԳԻՆ ՆԺԴԵՀԻ ՀՐԱՊԱՐԱԿ', 0.34, '#2a2f3a', 800], ['Площадь Гарегина Нжде · Garegin Nzhdeh Square', 0.19, '#454b57']])
  } })
  parts.kit.signs.strip(up, { x: 5.0, y: gy + 2.75, z: z0 - 0.02, yaw: 0, w: 2.6, h: 0.3, dir: -1 })
  for (const [i, x] of [-10.2, -8.6, 3.2, 4.8].entries()) parts.poster(up, { x: x, y: gy + 1.75, z: z1 + 0.02, yaw: PI, w: 1.1, h: 1.65, kind: i + 2 })
  for (const [i, z] of [line - 2, line - 4.2, line - 6.4, line - 8.6].entries()) parts.poster(up, { x: x0 + 0.02, y: gy + 1.75, z, yaw: PI / 2, w: 1.1, h: 1.65, kind: i })
  parts.clock(up, { x: gx, y: gy + 3.05, z: z1 + 0.06, yaw: PI, dir: -1, h: 0.17, second: false })
  parts.bin(up, { x: gx - 4.4, z: z1 + 0.5, y: gy })
  parts.bin(up, { x: gx + 4.4, z: z1 + 0.5, y: gy })
  parts.camera(up, { x: x0 + 0.05, y: gy + 3.1, z: z0 - 2, yaw: PI / 2 })
  // Two pillars of concrete.
  for (const x of [gx - 5.4, gx + 5.4]) {
    up.box(stone, x, gy + (gh - 0.4) / 2, line - 5.4, 0.62, gh - 0.4, 0.62, { size: 4.8, cut: 0.7 })
    plan.wall(x, line - 5.4, 0.62, 0.62, { y: gy, h: gh })
  }
  await step(0.86)

  // The street doors, and the light of the day behind them.
  const leaves = 6, each = (2 * doorsWide) / leaves
  up.into(gx, gy, z1, PI)
  for (let i = 0; i <= leaves; i++) up.box(m.metal, -doorsWide + i * each, doorsHigh / 2, 0.06, i % 2 ? 0.05 : 0.09, doorsHigh, 0.12, { colour: 0xc9ccca, cut: 0.7 })
  for (const y of [0.04, 0.95, 2.12, doorsHigh - 0.03]) up.box(m.metal, 0, y, 0.06, 2 * doorsWide, y === 0.95 ? 0.05 : 0.08, 0.08, { colour: 0xc9ccca, cut: 0.7 })
  for (let i = 0; i < leaves; i++) {
    const x = -doorsWide + (i + (i % 2 ? 0.12 : 0.88)) * each
    up.rod(m.metal, x, 0.8, -0.05, x, 1.35, -0.05, 0.014, { colour: 0xe0e0dc })
    up.box(m.glass, -doorsWide + (i + 0.5) * each, 1.08, 0.06, each - 0.08, 2.05, 0.008)
  }
  up.box(m.rough, 0, -0.03, 2.4, 2 * doorsWide + 5, 0.05, 4.8, { colour: 0x8f8c86, size: 2, cut: 1.2, glow: 0.6 })
  for (const s of [-1, 1]) up.box(m.rough, s * (doorsWide + 0.35), doorsHigh / 2, 0.9, 0.1, doorsHigh + 0.4, 1.8, { colour: 0xb9ab97, size: 2, cut: 1.2, glow: 0.42 })
  up.box(m.rough, 0, doorsHigh + 0.1, 0.9, 2 * doorsWide + 2, 0.1, 1.9, { colour: 0x6d675e, cut: 2, glow: 0.35 })
  up.out()
  const street = new T.Mesh(new T.PlaneGeometry(2 * doorsWide + 7.2, 5.4), new T.MeshBasicMaterial({ map: outsidePicture(), color: new T.Color(1.35, 1.36, 1.38), fog: false }))
  street.position.set(gx, gy + 1.75, z1 - 4.8)
  above.add(street)
  up.lamp(gx, gy + 2, z1 - 0.9, { long: 6.4, power: 0.5, colour: 0xe9f1ff, reach: 9 })
  up.lamp(0, gy + 1.6, z0 + 1.5, { power: 0.16, colour: 0xf4fae8, reach: 6 })
  await step(0.9)
  up.done(above, { ambient: 0x6f6d68, ground: 0.85 })
  await step(0.95)

  // ---------------------------------------------------------------- where you can walk
  const reachOf = last + half
  plan.floor(0, (last - half) / 2, 2 * pier, reachOf)
  for (const s of [-1, 1]) {
    plan.floor((s * (back + edge)) / 2, 0, edge - back, 2 * half)
    for (const z of arches) plan.floor((s * (pier + back)) / 2, z, deep + 0.2, 2 * open)
    // Pylons between two passages, and the plain walls at both ends.
    for (const z of tips) plan.wall((s * (pier + back)) / 2, z, deep, pitch - 2 * open)
    const a = first + P - open, b = last - P + open
    plan.wall((s * (pier + back)) / 2, (a - half) / 2, deep, a + half)
    plan.wall((s * (pier + back)) / 2, (b + half) / 2, deep, half - b)
    // For the camera only, over your head: the marble that leans in.
    plan.wall((s * (pier + back)) / 2, (last - half) / 2, deep + 1.1, reachOf, { y: 2.2, h: 1.6 })
  }
  plan.floor(0, -(half + footEnd) / 2, 8, footEnd - half)
  plan.floor(gx, gz, W, D, gy)
  for (const [a, b] of [[x0, -mouthR - 0.1], [mouthR + 0.1, x1]]) plan.wall((a + b) / 2, z0 + 0.15, b - a, 0.4, { y: gy, h: gh })
  plan.wall(gx, z1 - 0.2, W, 0.4, { y: gy, h: gh })

  // ---------------------------------------------------------------- people
  const E = PI / 2, sit = (i, across, yaw, more) => crowd.add({ x: seats[i][0] + (yaw > 0 ? 0.04 : -0.04), z: seats[i][1] + across, y: 0, yaw, pose: 'sit', seat: 0.43, solid: false, ...more })
  crowd.add({ ...guard.seat, style: 3, face: 7, shirt: 0x39506e, name: 'the attendant', keeps: true, lines: [['Բարև ձեզ։ Շարժասանդուղքը դարպասների հետևում է։', 'Good day. The escalators are behind the gates.'], ['Ներքևում վերջին կայարանն է։ Բոլորը իջնում են։', 'It is the last station down there. Everybody gets off.']] })
  sit(0, 0.4, -E, { style: 5, face: 3, shirt: 0x3a4658, lines: [['Տեսա՞ք մարմարը։ Կախված է, ասես վարագույր։', 'Do you see the marble? It hangs like a curtain.'], ['Մեր ժամանակ այս կայարանը «Սպանդարյանի հրապարակ» էր։', 'In our day this station was called Spandaryan Square.']] })
  crowd.add({ x: 7.6, z: -12.4, y: 0, yaw: E, pose: 'phone', style: 4, face: 9, shirt: 0x4b3f52 })
  crowd.add({ x: -7.5, z: 5.2, y: 0, yaw: -E, pose: 'stand', style: 6, face: 2, shirt: 0x7d756a })
  crowd.add({ x: 2.2, z: -40, y: 0, yaw: PI, style: 2, face: 12, shirt: 0x50443c, path: [[2.2, -44], [1.9, -10], [2.3, 24], [3.0, 26], [3.0, -8], [2.8, -44]], speed: 1.25 })
  if (!phone) {
    sit(3, -0.35, E, { style: 2, face: 13, shirt: 0x6e5a72 })
    sit(3, 0.4, E, { style: 5, face: 10, shirt: 0x445a50, lines: [['Գնացքը այստեղ մի քիչ սպասում է։', 'The train waits here for a while.']] })
    crowd.add({ x: 7.3, z: 9.5, y: 0, yaw: 2.4, pose: 'chat', style: 3, face: 5, shirt: 0x6d3b38 })
    crowd.add({ x: 7.95, z: 10.2, y: 0, yaw: -0.75, pose: 'stand', style: 6, face: 14, shirt: 0x33414f })
    crowd.add({ x: -2.4, z: 10, y: 0, yaw: 0, style: 9, face: 4, shirt: 0x8c5a4a, path: [[-2.4, 24], [-2.2, -30], [-2.6, -44], [-3.1, -30], [-3.0, 24]], speed: 1.1 })
    crowd.add({ x: x1 - 1.5, z: line - 4.9, y: gy, yaw: E, pose: 'phone', style: 4, face: 1, shirt: 0x9a9184 })
    crowd.add({ x: gx - 5.6, z: line - 7.6, y: gy, yaw: -E, pose: 'stand', style: 5, face: 8, shirt: 0x3f4a3a })
  }
  void stage
  await step(1)

  return {
    entry: { x: gx, z: z1 + 3.6, y: gy, yaw: PI }, platform: { x: 1.2, z: -4, y: 0, yaw: 0 },
    exits: [{ x: gx, z: z1 + 0.5, y: gy, r: 2.4, text: 'Go up to the street' }],
    // For tests: where each lane begins.
    lanes: { down: { x: -1.02 * 2, z: z0 - 1.2, y: gy, yaw: PI }, up: { x: 1.02 * 2, z: -(footEnd - 1), y: 0, yaw: 0 } },
    lens: (p) => (abs(p.x) > 3.7 && abs(p.x) < 6.7 && p.z > -half && p.y < 1 ? { back: 2.0, up: 1.6, side: 0.3, fov: 64 } : abs(p.x) > back && p.y < 1 ? { back: 2.3, up: 1.64, side: 0.4, fov: 64 } : p.z < -(footEnd - 1) && p.z > z0 - 1 ? { back: 2.3, up: 1.7, side: 0.2, fov: 62 } : { back: 2.9, up: 1.64, side: 0.5, fov: 62 }),
    where: (p) => [stop.hy, stop.name, p.y > gy - 1 ? 'GATE HALL' : p.z < -half ? 'ESCALATORS' : 'YEREVAN METRO'],
    // Up in the gate hall nothing of the line can be seen.
    below: (p) => p.y > 9,
    update(dt, t, you, tables) {
      parts.update(dt, t, you, tables)
      // What cannot be seen from here is not drawn.
      below.visible = you.y < 9
      above.visible = you.z < -47
    },
    dispose() {
      group.traverse((o) => o.isInstancedMesh && o.dispose())
    },
  }
}
