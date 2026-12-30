// What the open metro line in the city is made of: a heap for shapes and one material for
// everything on it, so that a whole stretch of the line is a single draw call. Every corner
// carries its colour, what it is made of, how much snow stays on it and how much lamp light
// falls on it at night. The patterns (stains, stones, slabs, ribs) are worked out per pixel.
import * as T from 'three'
import { std } from './engine.js'
import { groundNoise } from './groundNoise.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'

const { hypot, cos, sin, max, min, round } = Math

// k: what a face is made of. The numbers are read by the shader below.
export const made = { plain: 0, concrete: 1, stones: 2, track: 3, tuff: 4, tin: 5, slab: 6, steel: 7, glass: 8, dark: 9, lit: 10, lamp: 11, granite: 12, ribbed: 13, earth: 14, marble: 15, lattice: 16 }

const shades = new Map()
const rgb = (hex) => {
  let q = shades.get(hex)
  if (!q) shades.set(hex, (q = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]))
  return q
}
// A look is { c: colour, k: made of, s: snow 0..1, g: lamp light at night 0..1, e: extra }.
// e: metres from the middle of a track for "track", height of the foot less 2 m for "slab".
export class Pile {
  constructor(x = 0, z = 0) {
    this.x = x
    this.z = z
    this.at = []
    this.out = []
    this.tint = []
    this.mark = []
    this.index = []
    this.frame = null
  }
  // Everything until free() stands in a frame of its own: turned by yaw round (x, y, z).
  into(x, y, z, yaw = 0) {
    this.frame = { x, y, z, c: cos(yaw), s: sin(yaw) }
    return this
  }
  free() {
    this.frame = null
    return this
  }
  corner(p, n, look, extra) {
    const f = this.frame, [r, g, b] = rgb(look.c)
    let [x, y, z] = p, [a, m, d] = n
    if (f) {
      ;[x, y, z] = [f.x + x * f.c - z * f.s, f.y + y, f.z + x * f.s + z * f.c]
      ;[a, d] = [a * f.c - d * f.s, a * f.s + d * f.c]
    }
    this.at.push(x - this.x, y, z - this.z)
    this.out.push(round(a * 127), round(m * 127), round(d * 127), 0)
    this.tint.push(r, g, b, round(255 * max(0, min(1, (extra ?? look.e ?? 0) / 8 + 0.5))))
    this.mark.push(look.k ?? 0, round(255 * (look.s ?? 0)), round(255 * min(1, look.g ?? 0)), look.o ?? 0)
    return this.at.length / 3 - 1
  }
  // Four corners, seen from outside against the clock. es: the extra value of each corner.
  quad(a, b, c, d, look, es, normals) {
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = hypot(...n) || 1
    n = n.map((q) => q / l)
    const i = [a, b, c, d].map((p, k) => this.corner(p, normals?.[k] ?? n, look, es?.[k]))
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3])
  }
  tri(a, b, c, look) {
    this.quad(a, b, c, c, look)
    this.index.length -= 3
  }
  // Middle and whole sides. skip: letters of faces nobody sees (b bottom, t top, l −x, r +x, n −z, f +z).
  box(x, y, z, w, h, d, look, { yaw = 0, skip = 'b', top } = {}) {
    const c = cos(yaw), s = sin(yaw), W = w / 2, H = h / 2, D = d / 2
    const at = (a, b, e) => [x + a * W * c - e * D * s, y + b * H, z + a * W * s + e * D * c]
    const p = [at(-1, -1, -1), at(1, -1, -1), at(1, -1, 1), at(-1, -1, 1), at(-1, 1, -1), at(1, 1, -1), at(1, 1, 1), at(-1, 1, 1)]
    const face = (key, i, j, k, l, q = look) => !skip.includes(key) && this.quad(p[i], p[j], p[k], p[l], q)
    face('t', 7, 6, 5, 4, top ?? look)
    face('b', 0, 1, 2, 3)
    face('n', 1, 0, 4, 5)
    face('f', 3, 2, 6, 7)
    face('l', 0, 3, 7, 4)
    face('r', 2, 1, 5, 6)
  }
  // A profile that follows the line: for each z a list of [x, y] from one side to the other.
  // looks: one for each piece between two points, null leaves it out. es: extra per point.
  // Going from west to east the pieces look up, "turn" makes them look down.
  sweep(zs, profile, looks, { turn = false, es } = {}) {
    let last = null
    for (const z of zs) {
      const now = profile(z)
      if (last)
        for (let i = 0; i < looks.length; i++) {
          if (!looks[i]) continue
          const a = [last.p[i][0], last.p[i][1], last.z], b = [last.p[i + 1][0], last.p[i + 1][1], last.z], c = [now[i + 1][0], now[i + 1][1], z], d = [now[i][0], now[i][1], z]
          const e = es && [es[i], es[i + 1], es[i + 1], es[i]]
          if (turn) this.quad(a, b, c, d, looks[i], e)
          else this.quad(d, c, b, a, looks[i], e && [e[3], e[2], e[1], e[0]])
        }
      last = { z, p: now }
    }
  }
  // A round bar between two points, with n sides.
  rod(a, b, r, look, n = 5) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1, t = d.map((q) => q / l)
    const u = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [t[2], 0, -t[0]], k = hypot(...u), p = u.map((q) => q / k)
    const v = [t[1] * p[2] - t[2] * p[1], t[2] * p[0] - t[0] * p[2], t[0] * p[1] - t[1] * p[0]]
    const ring = Array.from({ length: n }, (_, i) => { const w = (i / n) * 2 * Math.PI; return [0, 1, 2].map((j) => (p[j] * cos(w) + v[j] * sin(w))) })
    for (let i = 0; i < n; i++) {
      const m = ring[i], o = ring[(i + 1) % n], q = (e, w) => [e[0] + w[0] * r, e[1] + w[1] * r, e[2] + w[2] * r]
      this.quad(q(a, m), q(a, o), q(b, o), q(b, m), look, null, [m, o, o, m])
    }
  }
  // A flat disc or ring, facing along the z or the x axis (way 1 or −1).
  disc(x, y, z, r, look, { axis = 'z', way = 1, n = 12, inner = 0 } = {}) {
    const at = (a, q) => (axis === 'z' ? [x + q * cos(a), y + q * sin(a), z] : [x, y + q * sin(a), z - q * cos(a)])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI, p = [at(a, inner), at(a, r), at(b, r), at(b, inner)]
      this.quad(...(way > 0 ? p : p.reverse()), look)
    }
  }
  // Any shape of the library, in the frame that is open. moved: where its corners go.
  add(g, look, moved = (x, y, z) => [x, y, z], turned = (x, y, z) => [x, y, z]) {
    const { position: p, normal: n } = g.attributes, first = this.at.length / 3
    for (let i = 0; i < p.count; i++) this.corner(moved(p.getX(i), p.getY(i), p.getZ(i)), turned(n.getX(i), n.getY(i), n.getZ(i)), look)
    const count = g.index?.count ?? p.count
    for (let i = 0; i < count; i++) this.index.push(first + (g.index ? g.index.getX(i) : i))
    g.dispose()
  }
  get triangles() {
    return this.index.length / 3
  }
  // The finished shape. Its middle stays where the heap was opened.
  done() {
    const g = new T.BufferGeometry(), n = this.at.length / 3
    g.setAttribute('position', new T.Float32BufferAttribute(this.at, 3))
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(this.out), 4, true))
    g.setAttribute('tint', new T.BufferAttribute(new Uint8Array(this.tint), 4, true))
    g.setAttribute('mark', new T.BufferAttribute(new Uint8Array(this.mark), 4, false))
    g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(this.index, 1) : new T.Uint16BufferAttribute(this.index, 1))
    g.computeBoundingSphere()
    return g
  }
}

// Paints of the trains. mark.w of a corner says which of them it takes: 1 body, 2 doors,
// 3 belt, 4 second belt, 5 edge under the roof, 6 roof, 7 frame of the face.
const paints = {
  orange: [0x5e605b, 0xe6771f, 0xe9e6d8, 0xe6771f, 0xe6771f, 0x6f5d52, 0xe6771f],
  sky: [0x2286c4, 0x1f7dbb, 0xe7dfbd, 0x2286c4, 0x2286c4, 0x8a8988, 0x1d74ad],
  lime: [0x34362f, 0x93c84a, 0xefede2, 0x93c84a, 0x93c84a, 0x6b5648, 0x93c84a],
  royal: [0x0e4c9b, 0x0c4590, 0x0e4c9b, 0xe9ebee, 0x0e4c9b, 0x7c7c7a, 0xe9ebee],
}
export const liveries = Object.keys(paints)
const table = Object.values(paints).flatMap((q) => q.map((hex) => new T.Vector3(...rgb(hex)).multiplyScalar(1 / 255)))

const head = `
varying vec3 railAt; varying vec3 railOut; varying vec4 railTint; flat varying vec4 railMark;
`
// train: one shape for many cars, each with its own paint and lights.
export function lineMaterial(train = false) {
  const m = std(0xffffff, { roughness: 0.9, metalness: 0 })
  m.customProgramCacheKey = () => 'metro line' + (train ? ' train' : '')
  m.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.uniforms.evening = evening
    s.uniforms.groundNoise = { value: groundNoise() }
    if (train) s.uniforms.paints = { value: table }
    s.vertexShader = 'attribute vec4 tint; attribute vec4 mark;' + (train ? 'attribute vec4 car; flat varying vec4 railCar;' : '') + head +
      s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 railTint=tint; railMark=mark; railOut=normal; railAt=${train ? 'position' : '(modelMatrix*vec4(position,1.)).xyz'};
 ${train ? 'railCar=car;' : ''}`)
    s.fragmentShader = head + (train ? `flat varying vec4 railCar; uniform vec3 paints[${table.length}];` : '') + `
uniform sampler2D groundNoise; uniform float winter, evening;
` + s.fragmentShader.replace('#include <color_fragment>', `
 vec3 rP=railAt, rN=normalize(railOut), rA=abs(rN);
 float kind=floor(railMark.x+.5), rSnow=railMark.y/255., rGlow=railMark.z/255., rE=(railTint.a-.5)*8.;
 vec3 base=pow(railTint.rgb,vec3(2.2)), rLight=vec3(0.);
 ${train ? `{ int slot=int(railMark.w+.5); if(slot>0&&slot<8) base=pow(paints[int(railCar.x+.5)*7+slot-1],vec3(2.2)); }` : ''}
 vec2 rQ=rA.y>.6?rP.xz:rA.x>rA.z?rP.zy:rP.xy;
 float rPx=max(length(dFdx(rQ)),length(dFdy(rQ)))+1e-4;
 vec4 wide=texture2D(groundNoise,rQ*.043), fine=texture2D(groundNoise,rQ*.31), sand=texture2D(groundNoise,rQ*1.9);
 vec3 rLean=vec3(0.); float rGloss=.9;
 float side=1.-smoothstep(.5,.7,rA.y);
 if(kind<.5){ base*=.93+.12*fine.g; rGloss=.62; }
 else if(kind<1.5||abs(kind-6.)<.5){
  // Cast concrete: cloudy, with dark streaks where water runs down and moss at the foot.
  float streak=texture2D(groundNoise,vec2(rQ.x*.37,rQ.y*.018)).g;
  base*=.80+.30*wide.g+.10*fine.r+.08*(sand.r-.5);
  base*=1.-side*.38*smoothstep(.56,.86,streak)*(.5+.5*wide.a);
  base=mix(base,base*vec3(.80,.88,.66),side*.55*smoothstep(.55,.85,wide.a*.6+fine.g*.4));
  if(kind>5.5){
   // Upright ribs on the slabs of the fence.
   float r=rQ.x/.31, c=cos(6.2832*r), far=smoothstep(.03,.12,rPx);
   float rib=smoothstep(-.35,.55,c)*side;
   base*=mix(1.,.90+.13*rib,1.-far*.8);
   // Rain and exhaust: dark from the foot upwards, in tongues of their own height.
   base*=1.-.34*side*smoothstep(.75,.0,(rP.y-2.-(railTint.a-.5)*8.)-.55*fine.b)*step(.004,abs(railTint.a-.502));
   if(side>.5) rLean=(rA.x>rA.z?vec3(0.,0.,1.):vec3(1.,0.,0.))*sin(6.2832*r)*.42*(1.-far)*step(-.6,c)*step(c,.8);
  }else if(side>.5){
   float seam=abs(fract(rQ.x/3.)-.5)*3.; base*=1.-.35*smoothstep(1.482,1.492,seam)*(1.-smoothstep(.02,.1,rPx));
  }
 }
 else if(kind<3.5){
  // Broken stone. From far the sleepers and the rails are painted into it.
  float stones=texture2D(groundNoise,rP.xz*.93).b*.6+sand.b*.4;
  float near=1.-smoothstep(.02,.16,rPx);
  base*=mix(1.,.52+.95*stones,near)*(.84+.3*wide.g);
  if(kind>2.5) base*=1.-.34*exp(-rE*rE*1.6);
  // Near by they are shapes of their own (mark.w is 1 there).
  if(kind>2.5&&railMark.w<.5){
   float a=abs(rE), wood=(1.-smoothstep(.12,.14+rPx,abs(fract(rP.z/.55)-.5)*.55))*(1.-smoothstep(1.3,1.34+rPx,a));
   wood=mix(wood,.47*(1.-smoothstep(1.3,1.4,a)),smoothstep(.1,.35,rPx));
   base=mix(base,vec3(.075,.056,.042)*(.8+.5*fine.g),wood);
   float iron=1.-smoothstep(.035,.045+rPx*.7,abs(a-.76)); iron*=min(1.,.08/max(rPx,.04));
   base=mix(base,vec3(.30,.27,.25),iron); rSnow*=1.-iron;
  }
 }
 else if(kind<4.5){
  // Slabs of red tuff, each with its own shade, a thin dark joint between them.
  vec2 cell=vec2(rQ.x/.62,rQ.y/1.05); cell.x+=.5*mod(floor(cell.y),2.);
  vec2 id=floor(cell), f=abs(fract(cell)-.5)*vec2(.62,1.05);
  vec4 luck=textureLod(groundNoise,(id+.5)/256.*7.13,0.);
  float seam=max(smoothstep(.302-rPx,.306,f.x),smoothstep(.517-rPx,.521,f.y))*(1.-smoothstep(.015,.08,rPx));
  base*=(.70+.56*luck.r)*(.84+.30*fine.g)*(.93+.14*sand.r)*(1.-.5*seam);
  // Lime and dust in pale curtains, as on every tuff wall that rain runs down.
  base=mix(base,vec3(dot(base,vec3(.4,.4,.2)))*vec3(1.55,1.42,1.32),side*(.18+.55*smoothstep(.45,.8,texture2D(groundNoise,vec2(rQ.x*.13+.4,rQ.y*.05)).a*.6+fine.r*.4)));
  base=mix(base,base*vec3(.62,.60,.62),.5*smoothstep(.5,.85,texture2D(groundNoise,vec2(rQ.x*.3,rQ.y*.02)).g)*side);
 }
 else if(kind<5.5){
  float r=6.2832*rQ.x/.16, far=smoothstep(.02,.07,rPx);
  base*=mix(.82+.2*cos(r),.9,far)*(.85+.25*wide.g);
  rLean=(rA.x>rA.z?vec3(0.,0.,1.):vec3(1.,0.,0.))*sin(r)*.8*(1.-far)*side; rGloss=.6;
 }
 else if(kind<7.5){ base=mix(base*(.8+.4*fine.g),vec3(.50,.51,.53),smoothstep(.8,.95,rN.y)); rGloss=mix(.75,.32,smoothstep(.8,.95,rN.y)); }
 else if(kind<8.5){ rGloss=.12; }
 else if(kind<9.5){ base=vec3(.0015); rGloss=1.; }
 else if(kind<10.5){
  // Windows with somebody's evening behind them: the light is always on in a train.
  rGloss=.14; base*=.4;
  float lamp=${train ? 'railCar.y' : '1.'};
  vec3 room=mix(vec3(.95,.90,.78),vec3(.55,.50,.40),smoothstep(1.55,1.05,rP.y));
  // Heads of people who sit with their backs to the window, here and there.
  vec2 seat=vec2(rP.z/.52,rP.y); float who=texture2D(groundNoise,vec2(floor(seat.x)*.137,.3+railMark.w)).r;
  float head=length(vec2((fract(seat.x)-.5)*.52,(seat.y-1.63)*.8)), back=max(abs(fract(seat.x)-.5)*.52-.16,seat.y-1.5);
  room*=1.-.8*step(.46,who)*(1.-smoothstep(-.015,.015,min(head-.095,back)));
  rLight=room*lamp*(.05+.80*evening)*(.75+.4*texture2D(groundNoise,vec2(rP.z*.21,rP.y*.4)).g);
 }
 else if(kind<11.5){ rLight=base*(.06+2.6*evening);${train ? ' if(railMark.w>7.5) rLight=base*(1.3+1.8*evening)*(railMark.w>8.5?railCar.z:railCar.w);' : ''} }
 else if(kind<12.5){
  vec2 cell=vec2(rQ.x/.6,rQ.y/.3); cell.x+=.5*mod(floor(cell.y),2.);
  vec4 luck=textureLod(groundNoise,(floor(cell)+.5)/256.*5.7,0.);
  base*=(.86+.26*luck.g)*(.9+.2*sand.r); rGloss=.24;
 }
 else if(kind<13.5){
  // Steel sheet of the cars with thin round ribs along the side, and the dirt of the line.
  float r=6.2832*rP.y/.17, far=smoothstep(.012,.05,rPx);
  float ribs=side*(rP.y>.99?smoothstep(.55,1.,cos(r)):smoothstep(.75,1.,cos(r*.8)));
  base*=mix(1.+.22*ribs,1.03,far); rLean=vec3(0.,1.,0.)*side*sin(r)*.35*smoothstep(.3,.9,cos(r)*.5+.5)*(1.-far);
  base=mix(base,vec3(.10,.085,.07),(.12+.5*smoothstep(.5,-.25,rP.y)+.22*smoothstep(2.05,2.45,rP.y))*(.4+.9*wide.g)); rGloss=.42;
 }
 else if(kind<14.5){
  base*=(.6+.45*wide.g+.35*sand.b);
  // Grass comes up between the tracks as soon as it is warm.
  base=mix(base,vec3(.085,.115,.035)*(.5+1.*sand.r),(1.-winter)*.85*smoothstep(.40,.62,wide.b*.55+fine.g*.45));
 }
 else if(kind<15.5){ base*=.80+.34*smoothstep(.3,.8,texture2D(groundNoise,rQ*vec2(.9,.12)).g); base*=1.-.4*smoothstep(.21,.225,abs(fract(rQ.x/.45)-.5)*.45)*(1.-smoothstep(.01,.06,rPx)); rGloss=.4; }
 else{
  // The raw lattice under the canopy: deep hollows between ribs that cross in three ways.
  vec2 h=rP.xz/1.25; vec3 w=vec3(h.x,dot(h,vec2(-.5,.866)),dot(h,vec2(-.5,-.866)));
  vec3 e=abs(fract(w)-.5); float ribs=1.-smoothstep(.36,.42,min(max(e.x,e.y),min(max(e.y,e.z),max(e.x,e.z))));
  base*=mix(1.05,.33,ribs)*(.8+.4*wide.g);
 }
 rLight+=base*rGlow*evening*vec3(1.1,1.16,1.2);
 diffuseColor.rgb=base;
 `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rGloss;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 if(dot(rLean,rLean)>0.) normal=normalize(normal+(viewMatrix*vec4(rLean,0.)).xyz);
 if(winter>0.&&rSnow>0.){
  float up=rN.y, lies=winter*smoothstep(.55,.85,up+(fine.g-.5)*.25)*smoothstep(1.-rSnow-.12,1.-rSnow+.16,wide.g*.45+fine.g*.40+sand.r*.15+.12*rSnow);
  // Wind blows a little of it against the upright sides.
  lies=max(lies,winter*rSnow*side*.55*smoothstep(.70,.86,fine.g*.6+sand.r*.4)*step(.5,rSnow));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.78,.88)*(.86+.18*sand.g),lies);
  roughnessFactor=mix(roughnessFactor,.93,lies); rLight*=1.-.7*lies;
 }
 `).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=rLight;')
  }
  return m
}
