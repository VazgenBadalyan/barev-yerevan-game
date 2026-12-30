import * as T from 'three'
import { mesh, phone, std } from './engine.js'
import { handOver, sentOnce } from './smallNumbers.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'

// What the street entrances of the metro are built of. A Shell collects flat faces of
// stone, concrete and steel and becomes one mesh with one material. The joints of the slabs
// are worked out for every pixel from metres on the wall, so no picture has to be stretched
// or repeated, and only a small one with grain is needed. Every corner also knows how much
// of the sky it sees, how much snow lies there and how much lamp light falls on it.
const { abs, cos, sin, max, min, ceil, hypot, sqrt, round, PI } = Math
export const kinds = { plain: 0, granite: 1, courses: 2, paving: 3, slabs: 4, concrete: 5, ribs: 6, steel: 7, tiles: 8, coffers: 9, grille: 10 }

// Grain that repeats without a seam: fine dots, clouds and long streaks.
let grain
function grainMap() {
  if (grain) return grain
  const n = 256, data = new Uint8Array(n * n * 4)
  let seed = 7
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const field = (cx, cy) => {
    const dots = Float32Array.from({ length: cx * cy }, luck)
    const at = (i, j) => dots[(((j % cy) + cy) % cy) * cx + (((i % cx) + cx) % cx)]
    const soft = (t) => t * t * (3 - 2 * t)
    return (x, y) => {
      const u = (x / n) * cx, v = (y / n) * cy, i = Math.floor(u), j = Math.floor(v), s = soft(u - i), t = soft(v - j)
      return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t
    }
  }
  const clouds = [[5, 0.5], [11, 0.27], [23, 0.15], [51, 0.08]].map(([k, a]) => [field(k, k), a])
  const streaks = [[37, 3, 0.5], [83, 5, 0.3], [128, 9, 0.2]].map(([k, l, a]) => [field(k, l), a])
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = (list) => list.reduce((s, [f, a]) => s + f(x, y) * a, 0)
      const k = (y * n + x) * 4
      data[k] = 255 * (0.5 * luck() + 0.5 * luck())
      data[k + 1] = 255 * min(1, max(0, (at(clouds) - 0.5) * 1.7 + 0.5))
      data[k + 2] = 255 * at(streaks)
      data[k + 3] = 255
    }
  grain = new T.DataTexture(data, n, n)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipmapLinearFilter
  grain.generateMipmaps = true
  grain.anisotropy = phone ? 2 : 8
  grain.needsUpdate = true
  return phone ? sentOnce(grain) : grain
}

let stuff
export function shellMaterial() {
  if (stuff) return stuff
  stuff = std(0xffffff, { roughness: 0.9, side: T.FrontSide })
  stuff.customProgramCacheKey = () => 'metro-gate-shell'
  stuff.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.uniforms.evening = evening
    s.uniforms.gateGrain = { value: grainMap() }
    s.vertexShader = `attribute vec4 tone; attribute vec4 look; attribute vec2 metres;
varying vec4 gTone; varying vec4 gLook; varying vec2 gAt; varying float gUp;
` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 gTone=vec4(tone.rgb*tone.rgb,tone.a); gLook=look; gAt=metres; gUp=normal.y;`)
    s.fragmentShader = `varying vec4 gTone; varying vec4 gLook; varying vec2 gAt; varying float gUp;
uniform sampler2D gateGrain; uniform float winter; uniform float evening;
float gHash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// Slabs of w by h metres in rows, every row moved along. x: distance to the next joint, y: chance of the slab.
vec2 gSlab(vec2 p, float w, float h, float move){
 float row=floor(p.y/h); float x=p.x/w+row*move+gHash(vec2(row,3.))*.13; float col=floor(x);
 vec2 f=vec2(fract(x),fract(p.y/h)); vec2 e=min(f,1.-f)*vec2(w,h);
 return vec2(min(e.x,e.y),gHash(vec2(col,row)));
}
float gShine;
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 int gKind=int(gLook.x*255.+.5); float gOn=0.; if(gKind>=128){ gKind-=128; gOn=1.; }
 vec4 gFine=texture2D(gateGrain,gAt*1.9), gWide=texture2D(gateGrain,gAt*.17+.37), gVast=texture2D(gateGrain,gAt*.043);
 float gPx=max(length(dFdx(gAt)),length(dFdy(gAt)));
 vec3 gBase=gTone.rgb; float gJoint=0.; gShine=gLook.z;
 {
  float n=gFine.r-.5, c=gWide.g-.5, v=gVast.g-.5;
  if(gKind==1||gKind==2){
   vec2 b=gKind==1?gSlab(gAt.yx,.62,.31,.37):gSlab(gAt,.66,.36,.45);
   gJoint=(1.-smoothstep(.002,.006+gPx,b.x))*min(1.,.011/(gPx+.004));
   gBase*=.80+.42*b.y+.30*n+.34*c+.25*v;
   // Lime runs out of the joints and down the stone.
   float run=smoothstep(.56,.80,gWide.b+.35*c)*smoothstep(.45,.75,gVast.g+.1);
   gBase=mix(gBase,vec3(.30,.31,.32),.30*run);
   gBase=mix(gBase,mix(gBase*.55,vec3(.24,.245,.25),smoothstep(.5,.7,gWide.g)),gJoint*.75);
   gShine*=.75+.5*b.y;
  } else if(gKind==3||gKind==4){
   vec2 b=gKind==3?gSlab(gAt,.62,.41,.5):gSlab(gAt,1.22,.61,.33);
   gJoint=(1.-smoothstep(.003,.008+gPx,b.x))*min(1.,.012/(gPx+.004));
   gBase*=.86+.26*b.y+.22*n+.30*c+.16*v;
   gBase=mix(gBase,gBase*.45,gJoint*.8);
  } else if(gKind==5){
   float drip=smoothstep(.50,.86,gWide.b*.7+gVast.g*.45)*step(-.5,gUp);
   gBase*=.93+.12*n+.16*c+.1*v;
   gBase=mix(gBase,gBase*vec3(.56,.55,.50),drip*.45);
   gBase*=1.-.22*smoothstep(.58,.92,gWide.g);
  } else if(gKind==6){
   float e=abs(fract(gAt.x/.095)-.5)*.095;
   gJoint=(smoothstep(.0385-gPx*.5,.0425+gPx*.5,e))*min(1.,.02/(gPx+.001));
   gBase*=.9+.2*c+.1*n; gBase*=1.-.72*gJoint;
  } else if(gKind==7){
   gBase*=.94+.10*n+.26*c+.14*v;
   gBase=mix(gBase,gBase*1.7+.004,.35*smoothstep(.55,.85,gWide.b));
  } else if(gKind==8){
   vec2 b=gSlab(gAt,.6,.6,0.);
   gJoint=(1.-smoothstep(.002,.005+gPx,b.x))*min(1.,.01/(gPx+.004));
   gBase*=.93+.12*b.y+.10*n+.10*c; gBase*=1.-.4*gJoint;
  } else if(gKind==9){
   vec2 f=abs(fract(gAt/.6)-.5)*.6; float e=.3-max(f.x,f.y);
   gBase*=mix(.35,1.,smoothstep(.02,.02+.02+gPx,e))*(.9+.2*c);
  } else if(gKind==10){
   float e=abs(fract(gAt.x/.11)-.5);
   gBase*=mix(1.15,.16,smoothstep(.16-gPx*4.,.20+gPx*4.,e)*min(1.,.08/(gPx+.001)));
  } else gBase*=.94+.12*n+.08*c;
 }
 float gLies=0., gWet=0.;
 if(winter>.01&&gUp>.35){
  float torn=(gWide.g-.5)*1.1+(gFine.g-.5)*.35;
  gLies=winter*smoothstep(.42,.56,gLook.y+torn*(1.-abs(gLook.y*2.-1.)*.75))*smoothstep(.35,.7,gUp)*step(.02,gLook.y);
  gWet=winter*(1.-gLies)*smoothstep(.0,.3,gLook.y);
  gBase*=1.-.38*gWet; gShine=mix(gShine,max(gShine,.62),gWet);
  gBase=mix(gBase,vec3(.69,.765,.865)*(.94+.06*gFine.r+.10*gVast.g),gLies); gShine*=1.-gLies;
 }
 diffuseColor.rgb=gBase;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.95,.16,clamp(gShine*(1.-gJoint)*(.86+.28*gWide.g),0.,1.));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 totalEmissiveRadiance+=gBase*mix(vec3(1.,.86,.66),vec3(.96,.97,.95),gOn)*(gTone.a*3.*max(gOn*(1.-.3*evening),.12+.88*evening));`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=gLook.w; reflectedLight.indirectSpecular*=.12+.88*gLook.w;
 float gSun=smoothstep(.2,.42,gLook.w); // no sun shines through the ground
 reflectedLight.directDiffuse*=gSun; reflectedLight.directSpecular*=gSun;`)
  }
  return stuff
}

const colours = new Map()
const linear = (hex) => {
  if (!colours.has(hex)) colours.set(hex, new T.Color(hex))
  return colours.get(hex)
}
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const blend = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t)

// light(p, n) => [sky, lamp]: how much of the sky a place sees, and the lamps there at night.
// snow(p) => 0..1 for faces that look up. always: lamps that burn by day too, below the ground.
export class Shell {
  pos = []
  nor = []
  at = []
  tone = []
  look = []
  idx = []
  constructor({ light = () => [1, 0], snow = () => 1 } = {}) {
    this.light = light
    this.snow = snow
  }
  // Four corners, against the clock when seen from outside. cut: longest piece, so that light
  // and shade can change along a wall. run: turns the metres (ribs along the other way).
  quad(a, b, c, d, { kind = 'plain', colour = 0xffffff, gloss = 0, snow, cut = 2.2, run = false, from = [0, 0], lamp, sky, always = false, double = false, n: given } = {}) {
    let n = given
    if (!n) {
      n = cross(minus(c, a), minus(d, b))
      const l = hypot(...n) || 1
      n = n.map((q) => q / l)
    }
    const long = (p, q) => hypot(...minus(p, q))
    const nu = max(1, ceil(max(long(a, b), long(d, c)) / cut)), nv = max(1, ceil(max(long(a, d), long(b, c)) / cut))
    const start = this.pos.length / 3, tint = linear(colour), k = kinds[kind] + (always ? 128 : 0)
    // Metres on the face: along a wall and up, or over a floor.
    const flat = abs(n[1]) > 0.6, side = hypot(n[0], n[2]) || 1
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const p = blend(blend(a, b, i / nu), blend(d, c, i / nu), j / nv)
        const u = flat ? p[0] - from[0] : (p[0] * n[2] - p[2] * n[0]) / side - from[0],
          v = flat ? p[2] - from[1] : p[1] - from[1]
        const [see, glow] = this.light(p, n)
        this.pos.push(...p)
        this.nor.push(...n.map((q) => round(q * 127)), 0)
        this.at.push(run ? v : u, run ? u : v)
        this.tone.push(...[tint.r, tint.g, tint.b].map((q) => round(255 * sqrt(min(1, q)))), round(255 * min(1, (lamp ?? glow) / 3)))
        this.look.push(k, n[1] > 0.3 ? round(255 * (snow ?? this.snow(p))) : 0, round(255 * gloss), round(255 * min(1, max(0, sky ?? see))))
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const q = start + j * (nu + 1) + i
        this.idx.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1)
      }
    if (double) this.quad(b, a, d, c, { kind, colour, gloss, snow, cut, run, from, lamp, sky, always })
  }
  // A box between two corners. y0 and y1 may be a function of (x, z). but: sides to leave out,
  // of 'x-', 'x+', 'y-', 'y+', 'z-', 'z+'. on: other words for single sides.
  block([x0, y0, z0], [x1, y1, z1], { but = '', on = {}, ...rest } = {}) {
    const f = (q) => (typeof q === 'function' ? q : () => q),
      lo = f(y0), hi = f(y1)
    const p = (x, z, top) => [x, (top ? hi : lo)(x, z), z]
    const sides = {
      'z+': [p(x0, z1), p(x1, z1), p(x1, z1, 1), p(x0, z1, 1)],
      'z-': [p(x1, z0), p(x0, z0), p(x0, z0, 1), p(x1, z0, 1)],
      'x+': [p(x1, z1), p(x1, z0), p(x1, z0, 1), p(x1, z1, 1)],
      'x-': [p(x0, z0), p(x0, z1), p(x0, z1, 1), p(x0, z0, 1)],
      'y+': [p(x0, z1, 1), p(x1, z1, 1), p(x1, z0, 1), p(x0, z0, 1)],
      'y-': [p(x0, z0), p(x1, z0), p(x1, z1), p(x0, z1)],
    }
    for (const [name, corners] of Object.entries(sides)) if (!but.includes(name)) this.quad(...corners, { ...rest, ...on[name] })
  }
  // A bar from one place to another, wide and high as given, standing upright.
  bar(a, b, wide, high, options = {}) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = hypot(dx, dz) || 1,
      ux = (-dz / l) * (wide / 2), uz = (dx / l) * (wide / 2)
    const p = (q, s, y) => [q[0] + s * ux, q[1] + y, q[2] + s * uz]
    const cut = { cut: 3, ...options }
    this.quad(p(a, 1, 0), p(b, 1, 0), p(b, 1, high), p(a, 1, high), cut)
    this.quad(p(b, -1, 0), p(a, -1, 0), p(a, -1, high), p(b, -1, high), cut)
    this.quad(p(a, 1, high), p(b, 1, high), p(b, -1, high), p(a, -1, high), cut)
    if (!options.closed) this.quad(p(a, -1, 0), p(b, -1, 0), p(b, 1, 0), p(a, 1, 0), cut)
    this.quad(p(a, -1, 0), p(a, 1, 0), p(a, 1, high), p(a, -1, high), cut)
    this.quad(p(b, 1, 0), p(b, -1, 0), p(b, -1, high), p(b, 1, high), cut)
  }
  // An upright post with n sides.
  post(x, z, y0, y1, r, { n = 8, cap = true, ...rest } = {}) {
    const p = (i, y) => [x + r * cos((i / n) * 2 * PI), y, z + r * sin((i / n) * 2 * PI)]
    for (let i = 0; i < n; i++) this.quad(p(i + 1, y0), p(i, y0), p(i, y1), p(i + 1, y1), { cut: 9, ...rest })
    if (cap) for (let i = 0; i < n; i += 2) this.quad([x, y1, z], p(i + 2, y1), p(i + 1, y1), p(i, y1), { cut: 9, ...rest })
  }
  // The steps of a stair of metroTrench.js. The treads lie a little over the risers.
  stair(q, { tread = {}, riser = {}, nose = 0.02 } = {}) {
    const deep = (q.down[0] === 'x' ? q.w : q.d) / q.count, rise = (q.y0 - q.y1) / q.count, way = q.down[1] === '+' ? 1 : -1
    const half = (q.down[0] === 'x' ? q.d : q.w) / 2, long = (deep * q.count) / 2
    // u: down the stair from its upper edge, s: across
    const p = (u, s, y) => (q.down[0] === 'x' ? [q.x + way * (u - long), y, q.z + s * way * half] : [q.x - s * way * half, y, q.z + way * (u - long)])
    for (let i = 0; i < q.count; i++) {
      const u = i * deep, y = q.y0 - (i + 1) * rise
      this.quad(p(u, 1, y), p(u, -1, y), p(u, -1, y + rise), p(u, 1, y + rise), riser)
      if (i < q.count - 1) this.quad(p(u, 1, y), p(u + deep + nose, 1, y), p(u + deep + nose, -1, y), p(u, -1, y), tread)
    }
  }
  build(name, parent, { shadow = true } = {}) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(this.nor), 4, true))
    g.setAttribute('metres', new T.Float32BufferAttribute(this.at, 2))
    g.setAttribute('tone', new T.BufferAttribute(new Uint8Array(this.tone), 4, true))
    g.setAttribute('look', new T.BufferAttribute(new Uint8Array(this.look), 4, true))
    g.setIndex(this.idx)
    this.pos = this.nor = this.at = this.tone = this.look = this.idx = null
    g.computeBoundingSphere()
    if (phone) handOver(g)
    const m = mesh(g, shellMaterial(), 0, 0, 0, shadow, parent)
    m.name = name
    return m
  }
}

// Flat pictures and panes of glass: corners against the clock, [x, y, w, h] in the painted sheet.
export class Leaves {
  pos = []
  nor = []
  uv = []
  idx = []
  quad(a, b, c, d, [x, y, w, h] = [0, 0, 1, 1]) {
    const n = this.pos.length / 3, q = cross(minus(b, a), minus(d, a)), l = hypot(...q) || 1
    for (const p of [a, b, c, d]) this.pos.push(...p), this.nor.push(...q.map((k) => k / l))
    this.uv.push(x, 1 - y - h, x + w, 1 - y - h, x + w, 1 - y, x, 1 - y)
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  build(name, material, parent) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.idx)
    const m = mesh(g, material, 0, 0, 0, false, parent)
    m.name = name
    return m
  }
}
let glass
export const gateGlass = () => (glass ??= std(0x222b2a, { transparent: true, opacity: 0.34, roughness: 0.06, envMapIntensity: 1.25, side: T.DoubleSide, depthWrite: false }))
