// The memorial for Gerda: her bronze on a low stone of basalt (public/models/gerda.glb and,
// for near by, gerda-near.glb, made by tools/animals/gerda.mjs), a plaque, a bowl of running water for dogs, a bench, flowers.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { mesh, paint, phone, scene, std, warmUp } from './engine.js'
import { elevation } from './elevation.js'
import { winter } from './season.js'
import { evening } from './squareShow.js'
import { beds, gerdaSite, lamps, plaque, seat, slab, trough } from './gerdaMemorialPlan.js'

const { sin, cos, PI, hypot, max, min, atan2, floor } = Math
const model = 'models/gerda.glb', close = 'models/gerda-near.glb'
const luck = (n, k = 0) => { const v = sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v) }

// Snow lies on whatever looks up. The alpha of a colour says how often hands wipe it off.
// At night the two lamps in the slabs shine on it. They are counted here and are no lamps
// of the scene, which would cost every other surface of the city something. most: snow,
// flat: how level a face must be to carry it, and how torn its edge is,
// lit: strength of the lamps, from: where the mesh stands in the memorial.
const glow = lamps.map(([u, v]) => new T.Vector3(u, 0.02, v))
const snowy = (material, name, { most = 1, flat = [0.58, 0.86, 1], lit = 0.7, from = [0, 0, 0], lies = '', more = (s) => s } = {}) => {
  material.customProgramCacheKey = () => name
  material.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.uniforms.evening = evening
    s.uniforms.gLamps = { value: glow.map((p) => p.clone().sub(new T.Vector3(...from))) }
    s.vertexShader = 'varying vec3 gAt; varying vec3 gOut; varying float gWiped;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n gAt=position;\n gOut=normal;\n gWiped=0.;\n#ifdef USE_COLOR_ALPHA\n gWiped=1.-color.a;\n#endif')
    s.fragmentShader = `varying vec3 gAt; varying vec3 gOut; varying float gWiped; uniform float winter; uniform float evening; uniform vec3 gLamps[2];
float gHash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float gNoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(gHash(i),gHash(i+vec3(1,0,0)),f.x),mix(gHash(i+vec3(0,1,0)),gHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(gHash(i+vec3(0,0,1)),gHash(i+vec3(1,0,1)),f.x),mix(gHash(i+vec3(0,1,1)),gHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {
  ${lies || `float up=inverseTransformDirection(normal,viewMatrix).y;
  float lies=winter*${most.toFixed(2)}*smoothstep(${flat[0].toFixed(2)},${flat[1].toFixed(2)},up+((gNoise(gAt*9.)-.5)*.3+(gNoise(gAt*41.)-.5)*.14)*${flat[2].toFixed(2)}-gWiped*1.2);`}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.81,.90),lies);
  roughnessFactor=mix(roughnessFactor,.92,lies);
  metalnessFactor*=1.-lies;
 }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 if(evening>.02) for(int i=0;i<2;i++){
  vec3 way=gLamps[i]-gAt; float far=length(way);
  // A lamp in the ground throws its light at the stone and up, not to the side of the path.
  float beam=smoothstep(.05,.55,dot(-way/far,normalize(vec3(i==0?.35:-.4,.42,-1.))));
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.44)*(${lit.toFixed(2)}*evening*beam*(.12+max(0.,dot(normalize(gOut),way/far)))/(.35+far*far));
 }`)
    more(s)
  }
  return material
}

// ------------------------------------------------------------------ stone
// Basalt of Armenia: grey, a little blue, full of small holes. The faces are split, the top
// is dressed. Everything of stone is one mesh.
const basalt = () =>
  snowy(std(0xffffff, { vertexColors: true, roughness: 0.93 }), 'gerda-stone', {
    // On the slab the snow ends in a soft line below the edge, whatever way the split faces look.
    lies: `float up=inverseTransformDirection(normal,viewMatrix).y;
  float edge=smoothstep(${(slab.high - 0.026).toFixed(3)},${(slab.high - 0.016).toFixed(3)},gAt.y+(gNoise(gAt*vec3(9.,3.,9.))-.5)*.016)*step(.16,abs(gAt.x-(${trough.u.toFixed(3)})));
  float lies=winter*(1.-gWiped)*max(edge,smoothstep(.72,.86,up+(gNoise(gAt*12.)-.5)*.1));`, more: (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {
  float px=length(fwidth(gAt)), close=1.-smoothstep(.002,.012,px);
  float broad=gNoise(gAt*5.)*.6+gNoise(gAt*13.)*.4, grain=gNoise(gAt*210.);
  float hole=smoothstep(.70,.86,gNoise(gAt*vec3(170.,150.,170.)))*smoothstep(.38,.66,gNoise(gAt*12.+7.));
  diffuseColor.rgb*=(.80+.40*broad)*(1.+(grain-.5)*.35*close)*(1.-.5*hole*close);
 }`)
  } })
const tinted = (g, hex, wiped = 0) => {
  const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b, 1 - wiped], i * 4)
  g.setAttribute('color', new T.BufferAttribute(a, 4))
  g.deleteAttribute('uv')
  return g.index ? g.toNonIndexed() : g
}
// A block with an outline: steps of [height, how far out from the outline], split by hand.
function hewn(ring, steps, rough, fine = 9) {
  const line = []
  ring.forEach(([u, v], i) => { const [a, b] = ring[(i + 1) % ring.length]; for (let k = 0; k < fine; k++) line.push([u + ((a - u) * k) / fine, v + ((b - v) * k) / fine]) })
  const n = line.length, middle = [0, 1].map((k) => line.reduce((s, p) => s + p[k], 0) / n), pos = [], index = []
  steps.forEach(([y, out, wild], r) => line.forEach(([u, v], i) => {
    const l = hypot(u - middle[0], v - middle[1]), a = (i / n) * 40, bump = wild * rough * ((luck(floor(a), r) - 0.5) * 1.4 + (luck(i, r * 7) - 0.5) * 0.7), k = 1 + (out + bump) / l
    pos.push(middle[0] + (u - middle[0]) * k, y + (r && r < steps.length - 1 ? (luck(i, r * 3 + 1) - 0.5) * wild * rough : 0), middle[1] + (v - middle[1]) * k)
  }))
  for (let r = 0; r < steps.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); index.push(a, b, a + n, b, b + n, a + n) }
  const top = pos.length / 3, y = steps.at(-1)[0]
  pos.push(middle[0], y, middle[1])
  for (let i = 0; i < n; i++) index.push((steps.length - 1) * n + i, (steps.length - 1) * n + ((i + 1) % n), top)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}
function stones() {
  const parts = [], H = slab.high
  const colored = (g, hex) => { g.deleteAttribute('uv'); return tinted(g, hex) }
  // The slab: split sides, a chamfer, and the top smooth where she lies.
  parts.push(colored(hewn(slab.ring, [[-0.28, 0.035, 0.4], [0.03, 0.03, 1], [0.11, 0.022, 1], [0.20, 0.014, 1], [0.29, 0.008, 1], [H - 0.028, 0.002, 0.6], [H - 0.006, -0.012, 0.25], [H, -0.030, 0.1]], 0.030), 0x54575b))
  // The post of the fountain, a plain block with a rounded head, and its bowl on the ground.
  const { u, v, r, high } = trough
  const post = new T.ExtrudeGeometry(new T.Shape([[-0.1, -0.25], [0.1, -0.25], [0.1, 0.42], [0.075, 0.49], [0.03, 0.52], [-0.03, 0.52], [-0.075, 0.49], [-0.1, 0.42]].map(([x, y]) => new T.Vector2(x, y))), { depth: 0.15, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }).translate(u, 0, v - r - 0.17)
  parts.push(tinted(post, 0x595b5e))
  const bowl = new T.LatheGeometry([[r - 0.03, -0.2], [r + 0.004, 0], [r + 0.012, 0.05], [r + 0.012, high - 0.02], [r, high - 0.004], [r - 0.02, high], [r - 0.052, high - 0.006], [r - 0.075, high - 0.035], [r - 0.11, high - 0.085], [0.001, high - 0.1]].map(([x, y]) => new T.Vector2(x, y)), phone ? 24 : 40).translate(u, 0, v)
  parts.push(tinted(bowl, 0x5d5f62))
  return mergeGeometries(parts)
}

// ------------------------------------------------------------------ metal and wood
// The bench of the parks here: black iron, planks of warm brown.
function bench() {
  const parts = [], { w } = seat
  const box = (x, y, z, a, b, c, hex, rx = 0) => parts.push(tinted(new T.BoxGeometry(a, b, c).rotateX(rx).translate(x, y, z), hex))
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.16)
    box(x, 0.2, 0.17, 0.045, 0.44, 0.045, 0x1d1f21, -0.08); box(x, 0.2, -0.18, 0.045, 0.44, 0.045, 0x1d1f21, 0.12)
    box(x, 0.415, 0, 0.045, 0.035, 0.44, 0x1d1f21); box(x, 0.63, -0.235, 0.045, 0.46, 0.035, 0x1d1f21, -0.2)
    box(x, 0.63, 0.02, 0.045, 0.028, 0.42, 0x1d1f21); box(x, 0.53, 0.205, 0.04, 0.22, 0.028, 0x1d1f21)
  }
  for (let i = 0; i < 4; i++) box(0, 0.447, 0.165 - i * 0.11, w, 0.03, 0.092, [0x85492a, 0x7d4326, 0x8a4e2d, 0x804627][i])
  for (let i = 0; i < 3; i++) box(0, 0.575 + i * 0.12, -0.212 - i * 0.026, w, 0.092, 0.026, [0x824828, 0x8a4d2c, 0x7c4225][i], -0.2)
  const g = mergeGeometries(parts)
  g.rotateY(seat.angle).translate(seat.u, 0, seat.v)
  return g
}
const letters = () => {
  const draw = (relief) => (c, w, h) => {
    c.fillStyle = relief ? '#404040' : '#3c2a1c'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) { c.fillStyle = relief ? `rgba(${i % 2 ? 0 : 255},${i % 2 ? 0 : 255},${i % 2 ? 0 : 255},.05)` : `rgba(${i % 3 ? '24,18,12' : '120,150,120'},.07)`; c.fillRect(luck(i, 1) * w, luck(i, 2) * h, 2 + luck(i, 3) * 26, 2 + luck(i, 4) * 9) }
    const ink = relief ? '#f0f0f0' : '#d2a45c'
    c.strokeStyle = c.fillStyle = ink
    c.lineWidth = w * 0.007
    c.strokeRect(w * 0.018, w * 0.018, w * 0.964, h - w * 0.036)
    for (const x of [0.045, 0.955]) for (const y of [0.14, 0.86]) { c.beginPath(); c.arc(w * x, h * y, w * 0.0085, 0, 7); c.fill() }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const text = (s, x, y, size, space) => { c.font = `600 ${size * h}px "Noto Serif Armenian", "Noto Sans Armenian", Mshtakan, Georgia, serif`; c.letterSpacing = space * h + 'px'; c.fillText(s, x * w + (space * h) / 2, y * h) }
    text('ԳԵՐԴԱ', 0.5, 0.36, 0.40, 0.055)
    text('GERDA  ·  2026', 0.5, 0.75, 0.19, 0.03)
  }
  return [paint(768, 248, draw(false)), paint(768, 248, draw(true))]
}
function plate() {
  const [map, relief] = letters()
  relief.colorSpace = T.NoColorSpace
  return snowy(std(0xffffff, { map, bumpMap: relief, bumpScale: 2.2, metalnessMap: relief, metalness: 0.75, roughness: 0.42 }), 'gerda-plate', { most: 0.5, lit: 1.2, from: [plaque.u, plaque.y, plaque.v + 0.034] })
}

// ------------------------------------------------------------------ flowers
// White ones and ginger ones, the colours of her coat. In winter they are gone.
function flowers() {
  const pos = [], nor = [], col = [], c = new T.Color()
  const tri = (a, b, d, n, hex) => { c.set(hex); for (const p of [a, b, d]) pos.push(...p), nor.push(...n), col.push(c.r, c.g, c.b) }
  const inside = (ring, u, v) => { let yes = false; ring.forEach(([a, b], i) => { const [e, f] = ring[(i + ring.length - 1) % ring.length]; if (b > v !== f > v && u < ((e - a) * (v - b)) / (f - b) + a) yes = !yes }); return yes }
  let k = 0
  for (const ring of beds) {
    const us = ring.map((p) => p[0]), vs = ring.map((p) => p[1]), gap = phone ? 0.135 : 0.105
    for (let u = min(...us); u < max(...us); u += gap) for (let v = min(...vs); v < max(...vs); v += gap) {
      k++
      const x = u + (luck(k, 1) - 0.5) * gap * 0.9, z = v + (luck(k, 2) - 0.5) * gap * 0.9
      if (!inside(ring, x, z)) continue
      const h = 0.11 + 0.09 * luck(k, 3), leaf = [0x3f6a2c, 0x4a7a33, 0x35592a][k % 3]
      // Leaves around the foot.
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + k, s = sin(a), e = cos(a), l = 0.055 + 0.035 * luck(k, i + 9), w = 0.016
        tri([x + e * w, 0.01, z - s * w], [x - e * w, 0.01, z + s * w], [x + s * l, h * (0.35 + 0.4 * luck(k, i)), z + e * l], [s * 0.3, 0.92, e * 0.3], leaf)
      }
      if (luck(k, 5) < 0.2) continue
      const ginger = luck(floor(u * 1.7) + floor(v * 3) * 9, 4) < 0.5, petal = ginger ? [0xd9731f, 0xc95f17, 0xe08a34][k % 3] : [0xf1ede2, 0xe9e6dc, 0xf6f3ea][k % 3], r = ginger ? 0.026 : 0.021, lean = [(luck(k, 6) - 0.5) * 0.6, (luck(k, 7) - 0.3) * 0.7]
      const n = 7, top = [x, h + (ginger ? 0.008 : -0.003), z], up = [lean[0], 1, lean[1]]
      for (let i = 0; i < n; i++) {
        const p = (j) => { const a = (j / n) * 2 * PI; return [x + sin(a) * r, h - (sin(a) * lean[0] + cos(a) * lean[1]) * r, z + cos(a) * r] }
        tri(top, p(i + 0.02), p(i + 0.98), up, i % 2 ? petal : ginger ? 0xb8540f : 0xdcd9cd)
      }
      if (!ginger) for (let i = 0; i < 4; i++) { const p = (j) => { const a = (j / 4) * 2 * PI; return [x + sin(a) * 0.007, h + 0.003, z + cos(a) * 0.007] }; tri([x, h + 0.006, z], p(i), p(i + 1), up, 0xd8a21e) }
    }
  }
  const g = new T.BufferGeometry()
  for (const [key, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(key, new T.Float32BufferAttribute(list, 3))
  return g
}
// Three white carnations that somebody has laid down beside her.
function laid() {
  const parts = []
  for (const [i, [u, v, a]] of [[0.36, 0.27, 1.25], [0.40, 0.315, 1.42], [0.34, 0.335, 1.1]].entries()) {
    const y = slab.high + 0.008 + i * 0.004, turn = (g) => g.rotateY(a).translate(u, y, v)
    parts.push(tinted(turn(new T.CylinderGeometry(0.0028, 0.0028, 0.27, 5).rotateX(PI / 2)), 0x5b7f45, 0.6))
    parts.push(tinted(turn(new T.ConeGeometry(0.009, 0.028, 7).rotateX(-PI / 2).translate(0, 0.002, 0.142)), 0x64894b, 0.6))
    for (let k = 0; k < 5; k++) { const r = 0.026 - k * 0.004; parts.push(tinted(turn(new T.ConeGeometry(r, 0.02, 9, 1, true).rotateX(-PI / 2).rotateZ(k).translate((luck(i, k) - 0.5) * 0.005, 0.010, 0.156 + k * 0.0045)), [0xefeae0, 0xe4dfd4, 0xf5f1e8][k % 3], 0.6)) }
  }
  return mergeGeometries(parts)
}

// ------------------------------------------------------------------ Gerda
// What the four numbers in the colour of a corner say is written in tools/animals/gerda.mjs:
// open or hollow, white or ginger coat, looks up, touched by hands. flow: the way her hair lies,
// as long as the hair is.
function shape(node) {
  const from = node.geometry, n = from.attributes.position.count, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), way = new Int8Array(n * 4), { position: p, normal: m, color: c, _flow: f } = from.attributes
  for (let i = 0; i < n; i++) {
    pos.set([p.getX(i) / 8192, p.getY(i) / 8192, p.getZ(i) / 8192], i * 3)
    nor.set([m.getX(i) * 127, m.getY(i) * 127, m.getZ(i) * 127], i * 4)
    col.set([c.getX(i) * 255, c.getY(i) * 255, c.getZ(i) * 255, 255 - c.getW(i) * 255].map(Math.round), i * 4)
    way.set([f.getX(i) * 127, f.getY(i) * 127, f.getZ(i) * 127], i * 4)
  }
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.BufferAttribute(nor, 4, true))
  g.setAttribute('color', new T.BufferAttribute(col, 4, true))
  g.setAttribute('flow', new T.BufferAttribute(way, 4, true))
  g.setIndex(from.index)
  g.computeBoundingSphere()
  return g
}
// The strands of her coat, cut with a fine chisel: a grain drawn out along the hair, laid in
// tufts of three centimetres that overlap, each in its own direction. gives the slope and the height.
const strands = `varying vec3 gFlow; uniform mat3 gTurn; uniform float gFine;
vec3 gBend; float gHigh, gFar, gSnow;
vec3 gGrain(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f), d=6.*f*(1.-f);
 float a=gHash(vec3(i,3.)), b=gHash(vec3(i+vec2(1,0),3.)), c=gHash(vec3(i+vec2(0,1),3.)), e=gHash(vec3(i+vec2(1,1),3.));
 return vec3(d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx), a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y); }
void gStrands(vec3 at, vec3 n, vec3 way, float wide, float tall, float cell, inout vec3 bend, inout float high){
 vec3 along=normalize(way-n*dot(way,n)+1e-5), side=cross(n,along), g=at/cell-.5, i=floor(g), f=g-i, sum=vec3(0.); float all=0.;
 for(int k=0;k<8;k++){ vec3 o=vec3(k&1,(k>>1)&1,k>>2), w3=mix(1.-f,f,o); float w=w3.x*w3.y*w3.z; if(w<.03) continue; w=w*w*w;
  vec3 c=i+o, d=at-(c+.5)*cell; float h=gHash(c+wide*977.);
  vec3 q=gGrain(vec2(dot(d,side)/wide,dot(d,along)/tall)+vec2(h*61.,fract(h*17.)*47.));
  float t=q.z*2.-1., r=sqrt(t*t+.03); sum+=w*vec3(q.xy*2.*t/r,r); all+=w; }
 sum/=all; bend+=side*sum.x+along*sum.y*wide/tall; high+=sum.z; }
`
function gerda() {
  // One metal with one warm brown patina. Low light finds no orange in it: it is more brown skin
  // than bare metal, and only where hands have been it shines a little.
  const lod = new T.LOD(), turn = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-gerdaSite.angle))
  const bronze = snowy(std(0xffffff, { vertexColors: true, metalness: 0.5, roughness: 0.5 }), 'gerda-bronze', { lit: 1.2, from: [0, slab.high, 0],
    // Snow lies in soft caps on the back and the paws, thin at the edge. It never covers her face,
    // nor the paw under it.
    lies: `float up=vColor.b*2.-1.+(gNoise(gAt*6.)-.5)*.26+(gNoise(gAt*17.)-.5)*.13+(gNoise(gAt*50.)-.5)*.04;
  float face=smoothstep(.125,.165,length(gAt-vec3(-.305,.112,.335)))*smoothstep(.075,.105,length(gAt-vec3(-.336,.03,.368)));
  float lies=winter*face*smoothstep(.58,.72,up-gWiped*.2);
  normal=normalize(normal-mat3(viewMatrix)*(gTurn*gBend)*(1.-.92*smoothstep(.1,.7,lies)));
  // The cap is a finger thick: its edge is round and catches the light.
  vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1);
  if(lies>.001) normal=normalize(abs(det)*normal-sign(det)*(dFdx(lies)*r1+dFdy(lies)*r2)*.009);
  diffuseColor.rgb*=1.-.4*smoothstep(0.,.25,lies);`,
    more: (s) => {
      s.uniforms.gTurn = { value: turn }
      s.uniforms.gFine = { value: phone ? 0 : 1 }
      s.vertexShader = 'attribute vec3 flow; varying vec3 gFlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n gFlow=flow;')
      s.fragmentShader = s.fragmentShader.replace('void main() {', strands + 'void main() {').replace('#include <color_fragment>', `
 float gLong=length(gFlow), gPx=length(fwidth(gAt)), gCoat=vColor.g;
 gBend=vec3(0.); gHigh=.5;
 {
  vec3 n=normalize(gOut), b=vec3(0.); float h=0., near=1.-smoothstep(.0012,.0034,gPx), mid=1.-smoothstep(.003,.0085,gPx);
  // Ginger hair is cut rougher, white hair finer.
  float deep=smoothstep(.0,.55,gLong)*mix(.8,1.15,gCoat);
  if(gLong>.02&&mid>.01){
   float two=0.; gStrands(gAt,n,gFlow,.0068,.060,.034,b,h); b*=.34*mid; two=mix(.5,h,mid);
   if(gFine>.5&&near>.01){ vec3 b2=vec3(0.); float h2=0.; gStrands(gAt+.37,n,gFlow,.0030,.030,.021,b2,h2); b+=b2*.24*near; two=mix(two,two*.6+h2*.4,near); }
   gBend=b*deep; gHigh=mix(.5,two,deep);
  }
 }
 // Dark in the hollows, brown, and lighter on the ridges and where people stroke her.
 float gOpen=vColor.r*1.1, gGloss=1.-smoothstep(.02,.06,vColor.b);
 vec3 gBrown=mix(vec3(.029,.022,.0175),vec3(.150,.113,.086),smoothstep(.12,.92,gOpen));
 gBrown*=mix(vec3(1.09,1.09,1.10),vec3(.92,.89,.86),gCoat)*(.86+.18*gNoise(gAt*14.)+.10*gNoise(gAt*46.));
 gBrown*=mix(1.,smoothstep(.02,.62,gHigh)*.62+.52,.85);
 gBrown=mix(gBrown,vec3(.30,.230,.162),.32*smoothstep(.93,1.06,gOpen)*smoothstep(.45,.9,gHigh+.25));
 gBrown=mix(gBrown,vec3(.40,.303,.212),gWiped*mix(.75,1.,smoothstep(.3,.7,gHigh)));
 diffuseColor.rgb=gBrown*(1.+.55*winter);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(clamp(.70-.18*smoothstep(.3,1.,gOpen)-.16*gWiped,.3,1.),.2,gGloss);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,.62,gWiped)*(1.-gGloss)*(1.-.5*winter);').replace('#include <opaque_fragment>', ` // The orange of a low sun on brown metal stays a brown.
 float gWarm=smoothstep(2.2,4.6,outgoingLight.r/(outgoingLight.b+.002));
 outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.3,.6,.1))*vec3(1.36,.93,.60),.62*gWarm);
#include <opaque_fragment>`)
    },
  })
  let next = 0
  const bring = () => {
    if (performance.now() < next) return
    next = Infinity
    const load = (path) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(globalThis.window?.bundleFiles?.[path] || './' + path)
    Promise.all([load(model), phone ? null : load(close)])
      .then(async (files) => {
        const node = (k) => files[k ? 0 : 1].scene.getObjectByName('gerda-' + k)
        const levels = (phone ? [1, 2] : [0, 1, 2]).map((k) => { const m = new T.Mesh(shape(node(k)), bronze); m.castShadow = m.receiveShadow = true; m.name = 'gerda ' + k; return m })
        await warmUp(levels[0]).catch(() => {})
        const far = phone ? [0, 16] : [0, 9, 26]
        levels.forEach((m, i) => lod.addLevel(m, far[i], 0.06))
      })
      .catch((e) => { console.warn('Gerda', e); next = performance.now() + 20000 })
  }
  const update = lod.update
  lod.update = (camera) => { if (next < Infinity) bring(); update.call(lod, camera) }
  lod.name = 'gerda'
  return lod
}

export function gerdaMemorial() {
  const { x, z } = gerdaSite.origin, y = elevation(x, z), o = new T.Group()
  o.name = 'Gerda memorial'
  o.position.set(x, y, z)
  o.rotation.y = -gerdaSite.angle
  // Everything is made when somebody first comes near.
  const lod = new T.LOD()
  let made = false
  const make = () => {
    made = true
    // The small things can only be seen from near by.
    const near = new T.Group(), small = new T.Group(), stone = basalt()
    near.add(small)
    mesh(mergeGeometries([stones(), laid()]), stone, 0, 0, 0, true, near).name = 'stone'
    mesh(bench(), snowy(std(0xffffff, { vertexColors: true, roughness: 0.62 }), 'gerda-bench'), 0, 0, 0, true, near).name = 'bench'
    const sign = mesh(new T.BoxGeometry(plaque.w, plaque.h, 0.016), plate(), plaque.u, plaque.y, plaque.v + 0.034, false, small)
    sign.rotation.x = -0.05
    sign.name = 'plaque'
    const bloom = mesh(flowers(), std(0xffffff, { vertexColors: true, roughness: 0.8, side: T.DoubleSide }), 0, 0, 0, false, small)
    bloom.name = 'flowers'
    const { u, v, r, high } = trough
    const wet = std(0x4c6a70, { roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.78 })
    const level = new T.CircleGeometry(r - 0.062, 28).rotateX(-PI / 2).translate(0, high - 0.028, 0)
    // The water falls from a short pipe into the bowl.
    const fall = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 0.375, -r + 0.055), new T.Vector3(0, 0.375, -r + 0.16), new T.Vector3(0, high - 0.03, -r + 0.175)), 10, 0.0055, 6)
    mesh(mergeGeometries([level, fall].map((g) => (g.deleteAttribute('uv'), g))), wet, u, 0, v, false, small).name = 'water'
    mesh(new T.CylinderGeometry(0.011, 0.011, 0.075, 10).rotateX(PI / 2), std(0x9a7a44, { roughness: 0.35, metalness: 0.8 }), u, 0.375, v - r + 0.02, false, small).name = 'pipe'
    const bulb = new T.MeshStandardMaterial({ color: 0x8d8b84, roughness: 0.3, metalness: 0.4, emissive: 0xffb566, emissiveIntensity: 0 })
    const lights = mesh(mergeGeometries(lamps.map(([a, b]) => new T.CylinderGeometry(0.038, 0.045, 0.03, 18).translate(a, 0.005, b))), bulb, 0, 0, 0, false, small)
    lights.name = 'lamps'
    lights.onBeforeRender = () => { bulb.emissiveIntensity = 0.9 * evening.value }
    const dog = gerda()
    dog.position.y = slab.high
    near.add(dog)
    lod.addLevel(near, 0)
    lod.addLevel(new T.Object3D(), 150)
    const step = lod.update
    lod.update = (camera) => { step.call(lod, camera); bloom.visible = winter.value < 0.5; small.visible = p.setFromMatrixPosition(camera.matrixWorld).distanceTo(o.position) < 48 }
  }
  const p = new T.Vector3()
  const first = lod.update
  lod.update = (camera) => { if (!made && p.setFromMatrixPosition(camera.matrixWorld).distanceTo(o.position) < 170) { lod.update = first; make() } }
  o.add(lod)
  scene.add(o)
  return o
}
