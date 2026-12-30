// The piece on the wheel and what becomes of it: one turned shape whose wall can change
// while it is looked at, and one material that goes with it from grey wet clay over the
// white of the first firing to ivory glaze with cobalt letters. All numbers in metres.
import * as T from 'three'
import { whichDevice } from './phoneGraphics.js'
import { brushOn, krunkOutline, wall, written } from './vaseLetters.js'
import { pencil } from './vaseCraft.js'

const { PI, sin, cos, max, min, abs, sqrt, floor, ceil, round } = Math
// Asked here and not in engine.js, so that a page with nothing but a vase can use this too.
const { phone: onPhone } = whichDevice(screen, matchMedia('(pointer: coarse)').matches, navigator)
const TAU = PI * 2
const clamp = T.MathUtils.clamp, ease = T.MathUtils.smoothstep

// ---- The shape ----
// The way round one half of the cut: inside from the bottom up, over the lip, outside down
// to the foot. Each: [r, y, share of the outer wall for the letters; −1 is inside].
function halfCut(outline, { thick = 0.0042, hole = 1, floor: base = 0.007 } = {}) {
  const side = wall(outline), high = outline.at(-1)[1], lip = outline.at(-1)[0], cut = [], { pts } = side
  // pts runs from the mouth down.
  const outer = (y) => {
    for (let i = 1; i < pts.length; i++) if (y >= pts[i][1]) {
      const [r1, y1] = pts[i - 1], [r0, y0] = pts[i]
      return y1 - y0 < 1e-7 ? min(r0, r1) : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
    }
    return outline[0][0]
  }
  // Inside. hole 0: still a full lump with a small dent on top.
  const deep = max(0.0015, (high - base) * hole), wide = 0.013 + 0.09 * hole, inner = max(0.002, lip - thick)
  const steps = 16
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, q = 1 - (1 - t) ** 2.2, y = high - deep + deep * q
    const bowl = sqrt(max(0, 1 - (1 - q) ** 5)), r = min(outer(y) - thick, wide) * bowl
    cut.push([i ? max(0, i === steps ? inner : r) : 0, i === steps ? high - thick * 0.35 : y, -1])
  }
  // The lip is round.
  for (const a of [0.16, 0.4, 0.68]) cut.push([inner + (lip - inner) * (0.5 - 0.5 * cos(a * PI)), high + thick * 0.16 * sin(a * PI), -0.2])
  // Outside, close together where the wall turns.
  const count = 58
  for (let i = 0; i <= count; i++) {
    const s = (i / count) * side.long, { r, y } = side.at(s)
    cut.push([r, y, i / count])
  }
  cut.push([outline[0][0] * 0.82, 0.0006, 2], [0, 0.001, 2])
  return { cut, side, high }
}
export function turned({ round: segments = onPhone ? 56 : 104, dynamic = false } = {}) {
  const { cut } = halfCut(krunkOutline), rows = cut.length, count = rows * (segments + 1)
  const g = new T.BufferGeometry(), usage = dynamic ? T.DynamicDrawUsage : T.StaticDrawUsage
  const make = (name, n) => g.setAttribute(name, new T.BufferAttribute(new Float32Array(count * n), n).setUsage(usage)).getAttribute(name)
  const position = make('position', 3), normal = make('normal', 3), uv = make('uv', 2), along = make('along', 4), index = []
  const S = Array.from({ length: segments + 1 }, (_, j) => sin((j / segments) * TAU)), C = Array.from({ length: segments + 1 }, (_, j) => cos((j / segments) * TAU))
  for (let i = 0; i + 1 < rows; i++) for (let j = 0; j < segments; j++) {
    const a = i * (segments + 1) + j, b = a + segments + 1
    index.push(a, b, a + 1, a + 1, b, b + 1)
  }
  g.setIndex(index)
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.08, 0), 0.24)
  // outline: [[r, y]…] from the foot to the mouth. sway: metres the top is out of true.
  g.shape = (outline, { sway = 0, lean = 0, ...more } = {}) => {
    const { cut, side, high } = halfCut(outline, more), p = position.array, n = normal.array, t = uv.array, k = along.array
    for (let i = 0; i < rows; i++) {
      const [r, y, v] = cut[i], a = cut[max(0, i - 1)], b = cut[min(rows - 1, i + 1)]
      let dr = b[0] - a[0], dy = b[1] - a[1]
      const l = Math.hypot(dr, dy) || 1
      dr /= l
      dy /= l
      // Along the cut the outside is on the right hand.
      const nr = -dy, ny = dr, share = clamp(y / high, 0, 1), off = (sway * share ** 1.4 + lean), oval = 1 + (sway / 0.09) * 0.22 * share
      for (let j = 0; j <= segments; j++) {
        const q = i * (segments + 1) + j, s = S[j], c = C[j], f = oval + (2 - 2 * oval) * s * s
        p[q * 3] = r * s * f + off
        p[q * 3 + 1] = y
        p[q * 3 + 2] = r * c * f
        n[q * 3] = nr * s
        n[q * 3 + 1] = ny
        n[q * 3 + 2] = nr * c
        t[q * 2] = j / segments
        t[q * 2 + 1] = v
        // The way up the wall in the picture, and how high this is.
        k[q * 4] = -dr * s
        k[q * 4 + 1] = -dy
        k[q * 4 + 2] = -dr * c
        k[q * 4 + 3] = share
      }
    }
    for (const a of [position, normal, uv, along]) a.needsUpdate = true
    g.side = side
    g.high = high
    return g
  }
  return g.shape(krunkOutline)
}
// Her own vase, for shelves and shops. uv.y is 0 at the mouth (texture.flipY = false).
export const krunkGeometry = (segments = 40) => turned({ round: segments })

// ---- The surface ----
const lin = (hex) => {
  const c = new T.Color(hex)
  return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`
}
// What each step looks like. The numbers go softly from one to the next.
export const looks = {
  // Wet porcelain clay, a cool middle grey, shining with slip.
  wet: { body: 0x77736e, rough: 0.34, wet: 1, ring: 1, shine: 0.9, ink: 0, fire: 0, veil: 0, blush: 0, grain: 0.5 },
  leather: { body: 0x7f7c77, rough: 0.72, wet: 0.12, ring: 0.62, shine: 0.45, ink: 0, fire: 0, veil: 0, blush: 0, grain: 0.7 },
  dry: { body: 0xc6c0b5, rough: 0.96, wet: 0, ring: 0.34, shine: 0.25, ink: 0, fire: 0, veil: 0, blush: 0, grain: 1 },
  bisque: { body: 0xe9e1d9, rough: 0.94, wet: 0, ring: 0.22, shine: 0.25, ink: 1, fire: 0, veil: 0, blush: 1, grain: 0.7 },
  dipped: { body: 0xe9e1d9, rough: 0.5, wet: 0.35, ring: 0.2, shine: 0.6, ink: 1, fire: 0, veil: 1, blush: 0.6, grain: 0.3 },
  finished: { body: 0xd3cfc6, rough: 0.085, wet: 0, ring: 0.14, shine: 1, ink: 1, fire: 1, veil: 0, blush: 0, grain: 0.12 },
}
// The wall of windows that shines back from wet clay and from glaze. Every piece in the room
// shares it: where the glass is, and how bright the sky is behind it (0 at night).
export const glass = { at: { value: new T.Vector4(0, 1, 0, 1) }, z: { value: -1000 }, sky: { value: 0 } }
export function seeGlass({ x0, x1, y0, y1, z } = {}) {
  glass.sky.value = z === undefined ? 0 : 1
  if (z === undefined) return
  glass.at.value.set(x0, x1, y0, y1)
  glass.z.value = z
}
const empty = () => {
  const map = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
  map.needsUpdate = true
  return map
}
export function clayMaterial({ env = null, letters = null, look = 'wet' } = {}) {
  const bump = new T.DataTexture(new Uint8Array(64 * 4).fill(120), 64, 1)
  bump.magFilter = bump.minFilter = T.LinearFilter
  bump.needsUpdate = true
  const u = {
    letters: { value: letters ?? empty() }, bump: { value: bump }, wet: { value: 0 }, ring: { value: 0 }, ink: { value: 0 }, fire: { value: 0 }, veil: { value: 0 },
    blush: { value: 0 }, grain: { value: 0 }, coat: { value: 0 }, runs: { value: 0 }, line: { value: 0 }, bare: { value: 1 }, seed: { value: 1 },
  }
  const m = new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0, envMap: env })
  m.onBeforeCompile = (s) => {
    for (const k in u) s.uniforms['u_' + k] = u[k]
    Object.assign(s.uniforms, { u_glass: glass.at, u_glassZ: glass.z, u_sky: glass.sky })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 along;varying vec4 vAlong;varying vec2 vRound;varying vec3 vSpot;varying float vUp;varying vec3 vPlace;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvAlong=vec4(normalMatrix*along.xyz,along.w);vRound=uv;vSpot=position;vUp=normal.y;vPlace=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec4 vAlong;varying vec2 vRound;varying vec3 vSpot;varying float vUp;varying vec3 vPlace;
uniform vec4 u_glass;uniform float u_glassZ,u_sky;
uniform sampler2D u_letters,u_bump;
uniform float u_wet,u_ring,u_ink,u_fire,u_veil,u_blush,u_grain,u_coat,u_runs,u_line,u_bare,u_seed;
float hash2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float soft2(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 a=vec2(mod(i.x,w),i.y),b=vec2(mod(i.x+1.,w),i.y);
  return mix(mix(hash2(a),hash2(b),f.x),mix(hash2(a+vec2(0,1)),hash2(b+vec2(0,1)),f.x),f.y);}
vec3 cobalt(float d){
  vec3 c=mix(${lin(0x4c8abf)},${lin(0x1b549b)},smoothstep(.08,.3,d));
  c=mix(c,${lin(0x0b3274)},smoothstep(.26,.46,d));
  c=mix(c,${lin(0x071a48)},smoothstep(.44,.72,d));
  return mix(c,${lin(0x0b0a1c)},smoothstep(.78,1.,d));}
vec3 violet(float d){return mix(${lin(0xb09fbd)},${lin(0x5d4376)},smoothstep(.12,.85,d));}
float clayRings,clayShine,claySlip;
// 1 between a and b, soft at both ends.
float pane(float v,float a,float b,float e){return smoothstep(a-e,a+e,v)*(1.-smoothstep(b-e,b+e,v));}
// What of the windows a ray meets: three bays of two by three panes in dark frames.
float windows(vec3 from,vec3 to,float e){
  if(to.z>-.02||from.z<u_glassZ)return 0.;
  vec2 q=from.xy+to.xy*(u_glassZ-from.z)/to.z;
  float bay=(u_glass.y-u_glass.x)/3.,x=(q.x-u_glass.x)/bay,y=(q.y-u_glass.z)/(u_glass.w-u_glass.z);
  float in_=pane(q.x,u_glass.x,u_glass.y,e)*pane(q.y,u_glass.z,u_glass.w,e);
  float c=fract(x)*bay,r=fract(y*3.)*(u_glass.w-u_glass.z)/3.;
  // The frames; far away or in soft slip they melt together.
  float bars=max(1.-smoothstep(.07,.07+e*1.4,min(c,bay-c)),max(1.-smoothstep(.03,.03+e*1.4,abs(c-bay*.5)),1.-smoothstep(.03,.03+e*1.4,min(r,(u_glass.w-u_glass.z)/3.-r))));
  // Linen hangs before a part of them, and low roofs stand before the sky.
  float linen=.45+.55*smoothstep(.1,.35,abs(fract(x*1.02+.18)-.5));
  return in_*(1.-bars*.85/(1.+e*3.))*linen*mix(.55,1.,smoothstep(.0,.3,y));
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float outside=step(-.6,vRound.y),h=vAlong.w,y=vSpot.y*100.,turn=vRound.x;
  float amount=texture2D(u_bump,vec2(h,.5)).r;
  // Rings of the fingers, wound like a thread, no two quite alike.
  float k=y/.46+turn,wander=soft2(vec2(turn*7.,y*1.3),7.);
  clayRings=u_ring*amount*(.17*cos(6.28318*k+wander*1.4)+.10*cos(6.28318*(y/.155+turn*2.)+wander*5.));
  float hollow=.5+.5*sin(6.28318*k+wander*1.4);
  // Slip that is dragged round by the wheel.
  float streak=soft2(vec2(turn*9.,y*9.),9.)*.6+soft2(vec2(turn*23.,y*26.),23.)*.4;
  float grain=soft2(vec2(turn*180.,y*11.),180.);
  diffuseColor.rgb*=1.-u_ring*amount*.16*(1.-hollow)*(.4+.6*u_wet);
  diffuseColor.rgb*=mix(1.,.80+.36*streak,u_wet*.75);
  diffuseColor.rgb*=1.+(grain-.5)*.07*u_grain+(soft2(vec2(turn*6.,y*.7),6.)-.5)*.045;
  claySlip=streak;
  // The first firing leaves a breath of pink where the piece stood close to the others.
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03,.95,.90),u_blush*smoothstep(.35,.9,soft2(vec2(turn*3.+u_seed,y*.22),3.)));
  // A few dark grains of iron, as in every honest clay.
  vec2 cell=vec2(turn*120.,y*2.4);float fleck=hash2(vec2(mod(floor(cell.x),120.),floor(cell.y))+u_seed);
  float spot=1.-smoothstep(.04,.13,length(fract(cell)-.5+.3*vec2(fleck*37.-floor(fleck*37.)-.5,fleck*91.-floor(fleck*91.)-.5)));
  diffuseColor.rgb*=1.-.42*spot*step(.988,fleck)*smoothstep(.1,.6,u_fire+u_blush);
  // Inside it is darker, the deeper the darker.
  if(outside<.5)diffuseColor.rgb*=.07+.13*smoothstep(.5,.96,h)+.6*smoothstep(.982,1.,h);
  // Less light from the room comes to the lower half, whatever it stands on.
  else diffuseColor.rgb*=mix(1.,.70+.30*smoothstep(-.95,.45,vUp),max(u_fire,u_blush));
  // Letters.
  vec3 map=vRound.y<0.||vRound.y>1.?vec3(0.):texture2D(u_letters,vRound).rgb;
  float there=clamp(map.g,0.,1.),dark=there>.004?clamp(map.r/there,0.,1.):0.;
  diffuseColor.rgb*=1.-.34*map.b*u_line;
  // Cobalt always bleeds a little into the glaze round it.
  float halo=vRound.y<0.||vRound.y>1.?0.:texture2D(u_letters,vRound,2.6).g;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.94,1.),halo*.55*u_fire*u_ink);
  float glazed=1.;
  if(u_coat<1.)glazed=1.-smoothstep(u_coat-.012,u_coat+.012,h+.02*sin(turn*31.)+.012*sin(turn*73.));
  
  vec3 inked=mix(violet(dark),cobalt(min(1.,dark*1.1+.08)*mix(.8,1.,glazed)),u_fire);
  float hold=min(1.,there*(1.+.18*u_fire))*u_ink;
  // A brush of hairs leaves fine light lines in a dry stroke.
  hold*=1.-.24*(1.-smoothstep(.2,.5,dark))*smoothstep(.45,.75,soft2(vec2(turn*2200.,y*1.5),2200.));
  diffuseColor.rgb=mix(diffuseColor.rgb,inked,hold);
  // The raw glaze lies over everything like milk.
  float drip=u_runs*smoothstep(.62-.4*soft2(vec2(turn*13.,2.+u_seed),13.),0.,h)*smoothstep(.35,.7,soft2(vec2(turn*26.,5.),26.));
  float milk=u_veil*glazed;
  diffuseColor.rgb=mix(diffuseColor.rgb,${lin(0xe8e6e1)}*(.97+.05*streak),milk*(.80+.12*drip));
  diffuseColor.rgb=mix(diffuseColor.rgb,${lin(0xdfe6ec)},drip*.45*u_fire);
  // The ring it stands on stays without glaze.
  float foot=step(vSpot.y,.0036)*u_fire;
  diffuseColor.rgb=mix(diffuseColor.rgb,${lin(0xd9cfc0)},foot*.8);
  clayShine=mix(1.,0.,max(foot,(1.-glazed)*step(.02,u_coat)));
  if(outside<.5)clayShine=0.;
}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.16+.5*claySlip*claySlip,u_wet*.85);
roughnessFactor=mix(.9,roughnessFactor,max(clayShine,1.-u_fire));`)
      // The windows are far brighter than a picture can show; in the glaze one sees that.
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,vec3(dot(reflectedLight.indirectSpecular,vec3(.3,.6,.1)))*vec3(.97,1.,1.04)*2.2,u_fire*clayShine);
{
  float shine=max(u_fire*clayShine,.5*u_wet*(1.-u_fire));
  if(shine*u_sky>.01){
    vec3 look=normalize(vPlace-cameraPosition),face=inverseTransformDirection(normal,viewMatrix),back=reflect(look,face);
    float e=mix(.55,.10,u_fire)+length(fwidth(back))*3.,edge=pow(1.-clamp(dot(-look,face),0.,1.),5.);
    reflectedLight.indirectSpecular+=vec3(.94,.98,1.06)*windows(vPlace,back,e)*(.045+.95*edge)*shine*u_sky*13.;
  }
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  float turn=vRound.x,y=vSpot.y*100.;
  // Glaze is never a mirror: it lies in slow, soft waves.
  float a=soft2(vec2(turn*26.,y*.9),26.)-.5,b=soft2(vec2(turn*26.+9.,y*.9+4.),26.)-.5;
  vec3 up=normalize(vAlong.xyz),side=normalize(cross(up,normal));
  normal=normalize(normal-up*(clayRings+u_fire*.035*a)+side*u_fire*.03*b);
}`)
  }
  m.customProgramCacheKey = () => 'brutents-clay-5'
  const now = {}, colour = new T.Color(), body = new T.Color()
  Object.assign(m, {
    u,
    // share 1: this look; less: on the way there from what it is now.
    look(name, share = 1, from = null) {
      const to = looks[name], a = from ? looks[from] : null
      for (const key of ['wet', 'ring', 'ink', 'fire', 'veil', 'blush', 'grain']) u[key].value = a ? a[key] + (to[key] - a[key]) * share : to[key]
      colour.set(to.body)
      if (a) colour.lerpColors(body.set(a.body), colour.clone(), share)
      m.color.copy(colour)
      m.roughness = a ? a.rough + (to.rough - a.rough) * share : to.rough
      m.envMapIntensity = a ? a.shine + (to.shine - a.shine) * share : to.shine
      now.name = name
      return m
    },
    // How deep the rings are, from the foot (0) to the mouth.
    rings(list, k = 1) {
      const data = bump.image.data
      for (let i = 0; i < 64; i++) data[i * 4] = clamp(round(list[floor((i / 64) * list.length)] * 255 * k), 0, 255)
      bump.needsUpdate = true
    },
    free() {
      bump.dispose()
      u.letters.value?.dispose()
      m.dispose()
    },
  })
  return m.look(look)
}

// ---- Letters that appear while somebody writes ----
// A canvas round the vase and its picture on the card, renewed only where the brush is.
export function letterSheet(outline, { width = onPhone ? 2048 : 4096 } = {}) {
  const side = wall(outline), widest = max(...outline.map(([r]) => r))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = round((width * side.long) / (TAU * widest) / 8) * 8
  const brush = brushOn(canvas, side, 'mask'), map = new T.CanvasTexture(canvas)
  Object.assign(map, { flipY: false, wrapS: T.RepeatWrapping, wrapT: T.ClampToEdgeWrapping, anisotropy: onPhone ? 4 : 8, colorSpace: T.NoColorSpace })
  brush.clear()
  const w = onPhone ? 160 : 320, h = onPhone ? 192 : 384, patch = document.createElement('canvas')
  patch.width = w
  patch.height = h
  const pen = patch.getContext('2d'), piece = new T.CanvasTexture(patch), at = new T.Vector2()
  Object.assign(piece, { flipY: false, generateMipmaps: false, minFilter: T.LinearFilter, colorSpace: T.NoColorSpace })
  return {
    canvas, map, brush, side,
    // Faint pencil rings, one for each row, a little uneven like every line by hand.
    pencil(lines) {
      const g = brush.g, H = canvas.height, W = canvas.width
      g.save()
      g.globalCompositeOperation = 'lighten'
      for (const { s, row } of lines) {
        g.lineWidth = max(1.2, W / 2700)
        for (const [shift, tone] of [[0, 150], [0.35, 70]]) {
          g.strokeStyle = `rgb(0,0,${tone})`
          g.beginPath()
          for (let i = 0; i <= 160; i++) {
            const a = (i / 160) * TAU, y = ((s - pencil(row, a) / 100) / side.long) * H + shift * sin(a * 9 + row) * 2
            i ? g.lineTo((i / 160) * W, y) : g.moveTo(0, y)
          }
          g.stroke()
        }
      }
      g.restore()
    },
    whole: () => (map.needsUpdate = true),
    // boxes: what stroke() gave. Only these places go to the graphics card.
    renew(renderer, boxes) {
      const W = canvas.width, H = canvas.height
      for (const [x0, y0, x1, y1] of boxes) {
        if (!(x1 >= 0 && x0 <= W && y1 >= y0)) continue
        for (let x = clamp(floor(x0), 0, W - w); ; x += w) {
          for (let y = clamp(floor(y0), 0, H - h); ; y += h) {
            const px = min(x, W - w), py = min(y, H - h)
            pen.drawImage(canvas, px, py, w, h, 0, 0, w, h)
            renderer.copyTextureToTexture(piece, map, null, at.set(px, py))
            if (y + h >= min(y1, H)) break
          }
          if (x + w >= min(x1, W)) break
        }
      }
    },
    free() {
      map.dispose()
      piece.dispose()
      canvas.width = patch.width = 1
    },
  }
}

// How the player's own rows lie: drift is what brushing() kept, in millimetres.
export const driftOf = (drift) => (row, share) => {
  const list = drift?.[row]
  if (!list?.length) return 0
  const v = list[clamp(round(share * 23), 0, list.length - 1)]
  return clamp(+v || 0, -9, 9) / 1000
}
// Writes a whole vase at once. The first rows as the player wrote them, the others along
// their pencil line.
export function writeAll(brush, page, drift = null) {
  const off = driftOf(drift)
  for (const q of page.strokes) {
    const line = page.lines[q.row], share = (q.from - line.from) / (line.to - line.from)
    brush.stroke(q, 1, q.ink, pencil(q.row, q.turn) / 100 + off(q.row, share))
  }
}

// A vase that is ready, standing on its foot. data as it is kept in the browser:
// { outline, text, seed, stars, drift, coat, runs }. Without data it is her own Krunk.
export function finishedVase(data = {}, { env = null, size = 1, width, round: segments } = {}) {
  const outline = data.outline ?? krunkOutline, seed = data.seed ?? 1
  const page = written(data.text ?? 'krunk', seed, outline), sheet = letterSheet(outline, { width: width ?? (onPhone ? 512 : 1024) })
  writeAll(sheet.brush, page, data.drift)
  const material = clayMaterial({ env, letters: sheet.map, look: 'finished' }), mesh = new T.Mesh(turned({ round: segments ?? (onPhone ? 36 : 64) }).shape(outline), material)
  material.u.seed.value = seed % 17
  material.u.coat.value = data.coat ?? 1
  material.u.runs.value = data.runs ?? 0
  mesh.castShadow = mesh.receiveShadow = true
  mesh.scale.setScalar(size)
  const group = new T.Group()
  group.add(mesh)
  group.high = outline.at(-1)[1] * size
  return group
}

// ---- The lump on the table ----
// A soft ball that keeps the marks of hands: push(x, z) presses it from above and a little
// forward; it gives way at once and stays so.
export function clayLump(material) {
  const g = new T.SphereGeometry(1, onPhone ? 34 : 56, onPhone ? 22 : 36), { position, normal } = g.attributes, count = position.count
  const base = Float32Array.from(position.array), marks = [], v = new T.Vector3()
  g.setAttribute('along', new T.BufferAttribute(new Float32Array(count * 4).fill(0.5), 4))
  for (let i = 0; i < count; i++) g.attributes.along.setXYZW(i, 0, 1, 0, 0.5)
  const mesh = new T.Mesh(g, material)
  mesh.castShadow = mesh.receiveShadow = true
  // Old knuckle marks: it has just been cut off the big block.
  const old = Array.from({ length: 15 }, (_, i) => ({ x: sin(i * 2.4) * sqrt(1 - ((i / 7.5 - 1) * 0.94) ** 2), y: (i / 7.5 - 1) * 0.94, z: cos(i * 2.4) * sqrt(1 - ((i / 7.5 - 1) * 0.94) ** 2), deep: 0.05 + 0.035 * sin(i * 5), wide: 0.34 + 0.12 * sin(i * 3) }))
  const state = { flat: 0, long: 0, round: 0 }
  const self = {
    mesh, state,
    // where: a direction in the lump's own frame, deep and wide in its radii.
    push(where, deep = 0.24, wide = 0.5) {
      for (const m of marks) m.fade = 0.55
      marks.push({ ...where, deep, wide, grow: 0, fade: 1 })
      state.flat = 1
    },
    update(dt) {
      state.flat += (0.55 - state.flat) * (1 - Math.exp(-dt * 1.6))
      for (const m of marks) {
        m.grow += (1 - m.grow) * (1 - Math.exp(-dt * 13))
        m.fade += ((m === marks.at(-1) ? 1 : 0.3) - m.fade) * (1 - Math.exp(-dt * 1.4))
      }
      const { flat, round: ball } = state, p = position.array, wideness = 1 + 0.12 * flat * (1 - ball)
      for (let i = 0; i < count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2]
        let r = 1 + 0.03 * sin(x * 3 + z * 2) * (1 - ball)
        for (const m of old) {
          const d = (1 - (x * m.x + y * m.y + z * m.z)) / (m.wide * m.wide)
          if (d < 4) r -= m.deep * Math.exp(-d * 2.2) * (1 - ball) * (marks.length ? max(0.25, 1 - marks.length * 0.18) : 1)
        }
        for (const m of marks) {
          const d = (1 - (x * m.x + y * m.y + z * m.z)) / (m.wide * m.wide)
          if (d < 6) r += (-m.deep * Math.exp(-d * 2.6) + m.deep * 0.34 * Math.exp(-((d - 0.95) ** 2) * 5)) * m.grow * m.fade * (1 - ball)
        }
        p[i * 3] = x * r * wideness
        p[i * 3 + 1] = max(-0.72, y * r * (0.92 - 0.16 * flat * (1 - ball)))
        p[i * 3 + 2] = z * r * wideness
      }
      position.needsUpdate = true
      g.computeVertexNormals()
      // The seam at the back.
      const n = normal.array, w = (g.parameters.widthSegments + 1) * 3
      for (let i = 0; i <= g.parameters.heightSegments; i++) {
        const a = i * w, b = a + w - 3
        v.set(n[a] + n[b], n[a + 1] + n[b + 1], n[a + 2] + n[b + 2]).normalize()
        n[a] = n[b] = v.x
        n[a + 1] = n[b + 1] = v.y
        n[a + 2] = n[b + 2] = v.z
      }
    },
  }
  return self
}
