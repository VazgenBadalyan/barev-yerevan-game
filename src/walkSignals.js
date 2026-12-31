import * as T from 'three'
import { elevation } from './elevation.js'
import { paint } from './engine.js'
import { crossingsOf, faceValues } from './walkPlan.js'
import { streets } from './streets.js'
import { drawn } from './breaking.js'

// A light on each side of the crossing, on the far pavement, facing the people
// who are about to walk. Seconds on top, the red figure, the green figure.
const side = 0.29, reach = 72, most = 64
const dark = 0x15181a

function post(c, k) {
  const { x, z } = c.posts[k]
  // It looks across the road.
  return { x, z, fx: -c.ax * (k ? 1 : -1), fz: -c.az * (k ? 1 : -1) }
}

export const walkPosts = (owns) => crossingsOf(streets).flatMap((c) => c.posts.filter((q) => q && owns(q.x, q.z)))

// Poles and housings join the street furniture of their tile. Each pole is one thing that a
// car can knock over (breaking.js).
export function signalPosts(lamps, owns) {
  for (const c of crossingsOf(streets)) for (let k = 0; k < 2; k++) {
    if (!c.posts[k]) continue
    const { x, z, fx, fz } = post(c, k), yaw = Math.atan2(fx, fz)
    if (!owns(x, z)) continue
    const level = elevation(x, z), pole = Object.assign(c.posts[k], { kind: 'walkPost', y: level, parts: [] })
    lamps.push([x, 1.62, z, 0.09, 3.24, 0.09, yaw, 0x3a3f40, 0, pole], [x, 0.16, z, 0.19, 0.32, 0.19, yaw, 0x34393a, 0, pole])
    function box(out, y, w, h, d) {
      const px = x + fx * out, pz = z + fz * out
      lamps.push([px, level + y - elevation(px, pz), pz, w, h, d, yaw, dark, 0, pole])
    }
    box(0.13, 2.72, side + 0.05, side * 3 + 0.06, 0.15)
    // Small hoods over the lenses.
    for (let j = 0; j < 3; j++) box(0.245, 2.72 + side * (1.5 - j) - 0.012, side + 0.02, 0.018, 0.09)
    // The push button.
    box(0.075, 1.08, 0.09, 0.15, 0.06)
  }
}

// Figures and digits as light-emitting dots. Eight cells in a row, two rows.
function atlas() {
  const cell = 128
  return paint(cell * 8, cell * 2, (c, w, h) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = c.fillStyle = '#fff'
    c.lineCap = c.lineJoin = 'round'
    const limb = (width, ...p) => {
      c.lineWidth = width
      c.beginPath()
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
      c.stroke()
    }
    const man = (n, draw) => {
      c.save()
      c.translate(n * cell, 0)
      draw()
      c.restore()
    }
    const head = (x) => {
      c.beginPath()
      c.arc(x, 22, 11, 0, 7)
      c.fill()
    }
    man(0, () => {
      head(64)
      limb(22, 64, 48, 64, 70)
      limb(9, 48, 44, 45, 74)
      limb(9, 80, 44, 83, 74)
      limb(11, 58, 72, 58, 113)
      limb(11, 70, 72, 70, 113)
    })
    // Three moments of one step. The last repeats with the legs swapped.
    for (const [i, [front, back, knee, arm]] of [[91, 37, 82, 24], [80, 46, 80, 15], [68, 58, 76, 5]].entries())
      man(i + 1, () => {
        head(68)
        limb(20, 66, 46, 63, 70)
        limb(9, 66, 44, 66 + arm, 56, 72 + arm * 1.1, 68)
        limb(9, 64, 44, 60 - arm, 58, 52 - arm, 70)
        limb(11, 63, 72, knee, 90, front, 113)
        limb(11, 61, 72, 58, 92, back, 111)
      })
    c.font = '700 116px "Barlow Condensed", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let n = 0; n < 10; n++) c.fillText(n, ((n + 4) % 8 + 0.5) * cell, (Math.floor((n + 4) / 8) + 0.55) * cell)
  })
}

// The lens knows its place in the cycle and works out the rest from the clock.
const vertexShader = `
  attribute vec2 phase;
  varying vec2 lens;
  varying vec2 cycle;
  #include <common>
  #include <fog_pars_vertex>
  void main(){
    lens=uv;
    cycle=phase;
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`
const fragmentShader = `
  uniform sampler2D signs;
  uniform float clock;
  varying vec2 lens;
  varying vec2 cycle;
  #include <common>
  #include <fog_pars_fragment>
  ${faceValues.glsl}
  float glyph(float n,vec2 p,vec2 dx,vec2 dy){
    if(p.x<.02||p.x>.98||p.y<.02||p.y>.98)return 0.;
    float row=floor(n/8.);
    vec2 at=vec2((n-row*8.+p.x)/8.,1.-(row+1.-p.y)*.5);
    return textureGrad(signs,at,dx*vec2(.125,.5),dy*vec2(.125,.5)).r;
  }
  void main(){
    vec2 q=vec2(lens.x,lens.y*3.);
    vec2 dx=dFdx(q),dy=dFdy(q);
    float row=floor(q.y);
    vec2 p=vec2(q.x,q.y-row);
    vec3 face=walkFace(clock,cycle);
    float on=0.;
    vec3 tint=vec3(1.,.09,.05);
    bool go=face.x>.5;
    // Only the last seconds blink.
    float blink=face.x>1.5?step(.38,fract(clock*2.)):1.;
    if(go)tint=vec3(.06,1.,.42);
    if(row<.5&&go){
      float step_=mod(floor(clock*6.),4.);
      bool turned=step_>2.5;
      on=blink*glyph(1.+(turned?1.:step_),turned?vec2(p.x,p.y):p,dx,dy);
    }
    else if(row>.5&&row<1.5&&!go)on=glyph(0.,p,dx,dy);
    else if(row>1.5){
      float n=min(99.,ceil(face.y));
      float tens=floor(n/10.);
      if(tens>.5)on=max(glyph(4.+tens,vec2((p.x-.04)/.62,p.y),dx,dy),glyph(4.+n-tens*10.,vec2((p.x-.36)/.62,p.y),dx,dy));
      else on=glyph(4.+n,p,dx,dy);
    }
    // Separate dots up close, one shape from across the road.
    vec2 grid=fract(q*26.)-.5;
    float fine=1.-smoothstep(.12,.42,26.*max(length(dx),length(dy)));
    on*=mix(.82,1.25*(1.-smoothstep(.28,.5,length(grid))),fine);
    gl_FragColor=vec4(vec3(.012,.014,.016)+tint*on*1.35,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`

export function walkSignals(scene) {
  let mesh, all, plan, lastX = Infinity, lastZ = Infinity, fallen = 0
  const clock = { value: 0 }
  function build() {
    const geometry = new T.PlaneGeometry(side, side * 3)
    geometry.setAttribute('phase', new T.InstancedBufferAttribute(new Float32Array(most * 2), 2).setUsage(T.DynamicDrawUsage))
    const uniforms = T.UniformsUtils.clone(T.UniformsLib.fog)
    Object.assign(uniforms, { signs: { value: atlas() }, clock })
    mesh = new T.InstancedMesh(geometry, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, fog: true }), most)
    mesh.name = 'walk signals'
    mesh.frustumCulled = false
    mesh.count = 0
    scene.add(mesh)
  }
  const t = new T.Object3D()
  return (p) => {
    if (!p) {
      if (mesh) mesh.visible = false
      lastX = Infinity
      return
    }
    if (!mesh) build()
    if (plan !== crossingsOf(streets)) {
      plan = crossingsOf(streets)
      all = plan.flatMap((c) => [0, 1].filter((k) => c.posts[k]).map((k) => [c, post(c, k), c.posts[k]]))
      lastX = Infinity
    }
    clock.value = streets.signals.time % 240
    if (Math.hypot(p.x - lastX, p.z - lastZ) < 8 && fallen === drawn.signals) return
    fallen = drawn.signals
    lastX = p.x
    lastZ = p.z
    let n = 0
    const near = all.filter(([, q, pole]) => !pole.down && Math.abs(q.x - p.x) < reach && Math.abs(q.z - p.z) < reach)
      .sort(([, a], [, b]) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))
    for (const [c, { x, z, fx, fz }] of near.slice(0, most)) {
      t.position.set(x + fx * 0.207, elevation(x, z) + 2.72, z + fz * 0.207)
      t.rotation.y = Math.atan2(fx, fz)
      t.updateMatrix()
      mesh.setMatrixAt(n, t.matrix)
      mesh.geometry.attributes.phase.setXY(n++, c.arm.offset, c.clear)
    }
    mesh.count = n
    mesh.visible = n > 0
    mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.phase.needsUpdate = true
  }
}
