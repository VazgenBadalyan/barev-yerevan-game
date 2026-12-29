import { prepareReflection } from './reflectionPrep.js'
import * as T from 'three'
import {
  box,
  orb,
  cyl,
  mesh,
  mat,
  std,
  flat,
  scene,
  tree,
  vegetation,
  PI,
  TAU,
  shade,
  label,
  beginProp,
  endThing,
} from './engine.js'
import { Stone, masonry } from './stonework.js'
import { sculptor } from './mashtotsMonument.js'
import { keys } from './groundCover.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { frame } from './sites.js'
import { garden, pools, treesAlong, flame } from './shahumyanPlan.js'
const basalt = 0x645858,
  cap = 0xd7c1a9,
  iron = 0x2b3330,
  sides = [-1, 1]
// Grey basalt slabs with bands of darker stone and thin lines of pink tuff. The joints come from the picture
// of the paving, only the bands are painted here.
export function gardenStone(c) {
  c.save()
  c.translate(garden.origin.x, garden.origin.z)
  c.rotate(garden.angle)
  c.fillStyle = keys.basalt
  c.fillRect(-23, -23.5, 245, 47)
  // The place before the statue, and the walks that cross between the basins.
  for (let u = -21; u < -5; u += 5.4) {
    c.fillStyle = '#8b8781'
    c.fillRect(u, -7, 0.6, 14)
  }
  c.fillStyle = keys.tuff
  for (const x of [28.6, 61.6, 101.4, 136.2, 172.8, 206]) for (const s of sides) c.fillRect(x + s * 1.7 - 0.15, -23.5, 0.3, 47)
  for (const side of sides) {
    c.fillStyle = keys.tuff
    c.fillRect(26, side * 5.6 - 0.3, 187, 0.6)
    c.fillStyle = '#8b8781'
    c.fillRect(26, side * 11.6 - 0.2, 187, 0.4)
    c.fillStyle = keys.lawn
    for (const p of pools.filter((q) => q.rows)) c.fillRect(p.x - p.w / 2, side * 16.17 - 4.18, p.w, 8.36)
    c.fillRect(-19, side * 13.68 - 6.148, 12, 12.295)
  }
  c.restore()
}
function monument() {
  // Red granite, darker than tuff.
  const red = 0x8f665d,
    light = 0xa77f74,
    shadow = 0x6c4a43
  const { loft, limb, face, finish } = sculptor(red, shadow, light)
  const b = new Stone(masonry(), false, 0, (x, z) => ({ x, z })),
    f = b.frame(0, 0)
  const grey = 0x8f8a86
  for (let i = 0; i < 5; i++)
    box(i % 2 ? grey : 0x9a9591, 0, 0.127 + i * 0.155, -1.64, 31 - i * 0.68, 0.263, 11.6 - i * 1.019)
  for (let j = -3; j <= 3; j++) {
    const x = j * 3.76
    box(basalt, x, 4.787, -3.54, 1.72, 8.178, 1.622)
    f.panel(x, 0.59, 8.827, -2.69, 1.751, 0x8b93a3)
    for (let i = 1; i < 13; i++) f.box(0x605b54, x, 0.722 + i * 0.665, -2.679, 1.741, 0.016, 0.047)
  }
  f.box(grey, 0, 9.086, -3.54, 24.76, 0.962, 1.997)
  f.box(0x6c6866, 0, 9.713, -3.54, 25.41, 0.29, 2.127)
  f.box(0x7b7673, 0, 1.32, 0.021, 6, 0.995, 3.21)
  f.box(grey, 0, 2.55, 0.021, 2.951, 1.788, 2.487)
  f.sign(label('ՍՏԵՓԱՆ ՇԱՀՈՒՄՅԱՆ', '#8a796a', '#392b22', 7), 0, 2.717, 1.27, 2.662, 0.456)
  for (const d of sides) {
    const x = d * 0.34,
      z = d > 0 ? 0.222 : -0.18
    limb(red, [x, 3.548, z], [x, 5.23, 0.017], 0.354, 0.376)
    orb(shadow, x, 3.643, z + 0.13, 0.323, 0.231, 0.489)
  }
  loft(
    [
      [0, 4.435, 0, 0.814, 0.531],
      [0, 5.43, 0, 0.732, 0.48],
      [0, 6.386, 0, 0.68, 0.431],
      [0.02, 7.233, 0, 0.86, 0.431],
      [0.02, 7.424, 0.074, 0.703, 0.391],
      [0, 7.57, 0.072, 0.33, 0.29],
      [0, 7.78, 0.084, 0.224],
    ],
    0.087,
  )
  face(0, 7.991, 0.101, 0.458, -0.106, true, -0.065)
  limb(shadow, [-0.354, 7.391, 0.392], [0.126, 6.083, 0.436], 0.096)
  limb(light, [0.395, 7.392, 0.391], [0.126, 6.083, 0.431], 0.084)
  limb(red, [-0.626, 7.18, 0.025], [-0.958, 6.223, 0.212], 0.242)
  limb(light, [-0.932, 6.14, 0.179], [-0.892, 5.288, 0.358], 0.217)
  orb(red, -0.84, 5.226, 0.359, 0.181, 0.295, 0.177)
  limb(red, [0.739, 7.156, 0.036], [0.999, 6.287, 0.281], 0.257)
  limb(light, [0.99, 6.293, 0.288], [0.117, 6.795, 0.547], 0.199)
  orb(red, 0.044, 6.853, 0.566, 0.226, 0.192, 0.159)
  finish('Շահումյան')
  b.finish('Seven stone piers')
}
function gardenSeats() {
  for (const s of sides)
    for (let i = 0; i < 12; i++) {
      const x = 32 + i * 15.26,
        z = s * 8.994
      if ((x > 119 && x < 135) || (x > 53 && x < 74) || (x > 96 && x < 108)) continue
      beginProp()
      for (let j = 0; j < 5; j++) box(0x854734, x, 0.483, z + (j - 2) * 0.133, 2.188, 0.106, 0.122)
      for (let j = 0; j < 3; j++)
        box(0x9f552c, x, 0.674 + j * 0.144, z + s * (0.307 + j * 0.024), 2.188, 0.117, 0.092)
      for (const d of sides) {
        box(iron, x + d * 0.835, 0.262, z, 0.109, 0.523, 0.62)
        box(iron, x + d * 0.835, 0.688, z + s * 0.406, 0.095, 0.844, 0.107)
      }
      shade(x, 0.012, z, 2.55, 1.09)
      endThing(x, z, 2.19, 0.74, 0, 1.1, 'bench')
      const u = x + 2.237
      beginProp()
      cyl(iron, u, 1.86, z, 0.066, 3.745)
      cyl(iron, u, 0.276, z, 0.183, 0.562)
      cyl(iron, u, 3.621, z, 0.247, 0.196)
      orb(mat.bulb, u, 3.966, z, 0.336, 0.371, 0.336)
      endThing(u, z, 0.3, 0.3, 0, 4.15, 'lamp')
    }
  for (const { x, z, h, kind } of treesAlong) {
    tree(x, 0, z, h, kind, 7.6 * x)
    vegetation.at(-1).userData.site = garden.world(x, z)
  }
  for (const s of sides) {
    for (const x of [-20.01, -7.84])
      // Clipped box, in short pieces so that its top is not a ruler line.
      for (let j = 0; j < 7; j++) {
        const h = 0.62 + 0.05 * Math.sin(j * 2.6 + x)
        box(j % 2 ? 0x37491f : 0x32431c, x, h / 2, s * (8.9 + j * 1.42), 0.72, h, 1.44)
        box(j % 2 ? 0x455a29 : 0x405425, x, h + 0.02, s * (8.9 + j * 1.42), 0.6, 0.06, 1.36)
      }
    for (const x of [37, 41, 45, 77, 81, 85, 150, 154, 158]) {
      if ((x < 72 && s === 1) || (x > 110 && s === -1)) continue
      const z = s * 10.211
      cyl(0x473324, x, 0.437, z, 0.071, 0.874)
      cyl(0xb38a65, x, 0.811, z, 0.644, 0.085)
      for (const d of sides) {
        box(0x695342, x + d * 0.808, 0.471, z, 0.456, 0.088, 0.533)
        box(0x634830, x + d * 1.031, 0.618, z, 0.067, 0.91, 0.533)
        for (const k of sides) cyl(iron, x + d * 0.81, 0.215, z + k * 0.19, 0.034, 0.461)
      }
      cyl(iron, x, 1.383, z, 0.044, 2.797)
      const m = new T.ConeGeometry(1.8, 0.553, 10)
      mesh(m, std(x < 74 ? 0xa02c27 : x < 110 ? 0x294e42 : 0x952f26, { side: T.DoubleSide }), x, 2.714, z)
      cyl(x < 74 ? 0x831915 : x < 110 ? 0x28463b : 0x812825, x, 2.404, z, 1.714, 0.154)
    }
  }
}
// Draw the 250 rows of eleven nozzles in two batches. Every stream
// has a continuous core and a spray that falls under gravity.
function sprays(clock) {
  const seeds = [],
    drops = [],
    verts = [],
    stems = [],
    phases = [],
    // Everything that is water. In winter the pools are dry.
    wet = new T.Group()
  scene.add(wet)
  for (const { x, z, w, d, rows } of pools) {
    box(basalt, x, 0.107, z, w, 0.277, d)
    box(0x397478, x, 0.263, z, w - 0.309, 0.062, d - 0.312)
    for (const k of sides) {
      box(cap, x, 0.274, z + k * (d / 2 - 0.1), w, 0.219, 0.24)
      box(cap, x + k * (w / 2 - 0.112), 0.274, z, 0.235, 0.219, d)
    }
    const m = new T.ShaderMaterial({
      uniforms: { clock, dusk: evening },
      side: T.DoubleSide,
      vertexShader: `varying vec2 v;
 void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float clock,dusk;varying vec2 v;
 void main(){
 float l=.5+.18*sin(v.x*11.+sin(v.y*28.-clock*3.))+.16*cos(v.y*37.+v.x*6.+clock*3.7);
 vec3 c=vec3(.066,.245,.282)*l+vec3(.072,.175,.142);
 c+=.26*pow(l,8.);
 c=mix(c,.07+.27*l*(1.+sin(v.x*.31+clock+vec3(3.4,1.1,.3))),dusk);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    })
    mesh(new T.PlaneGeometry(w - 0.385, d - 0.386), m, x, 0.302, z, false, wet).rotation.x = -PI / 2
    if (!rows) continue
    for (let i = 0; i < rows; i++)
      for (let j = -5; j <= 5; j++) {
        const u = x + ((i - (rows - 1) / 2) * (w - 1.13)) / (rows - 1),
          v = z + (j * (d - 0.981)) / 10
        const phase = (Math.sin(i * 5.1 + j * 137.2) + 1) * 0.32
        stems.push(u, 0, v, u, 1, v)
        phases.push(phase, j, phase, j)
        for (let k = 0; k < 7; k++) {
          verts.push(u, 0.314, v)
          seeds.push(phase, j, u)
          drops.push((k + 0.12 * Math.cos(i + j * 4)) / 7, k === 0 ? 0 : 1)
        }
      }
  }
  const g = new T.BufferGeometry()
  for (const [name, b, n] of [
    ['position', verts, 3],
    ['seed', seeds, 3],
    ['mist', drops, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(b, n))
  g.computeBoundingSphere()
  const m = new T.ShaderMaterial({
    uniforms: { clock, dusk: evening, res: { value: 720 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 seed;attribute vec2 mist;uniform float clock,dusk,res;varying vec4 colour;
 void main(){
 float beat=.51+.49*sin(clock*2.38-seed.z*.262+seed.x);
 float speed=2.67+beat*(3.21-.391*abs(seed.y));
 float t=fract(mist.x+clock*4.905/speed+seed.x)*speed/4.905;
 float h=(speed-4.905*t)*t;
 float r=.052+t*t*(.14+seed.x*.255);
 vec3 p=position+vec3(sin(seed.y*2.+mist.x*5.1)*r*t,h,cos(seed.z*18.+mist.x*3.)*r*t);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(res*(.032+.084*t)/-mv.z,1.1,19.);
 colour=vec4(mix(vec3(.79,.96,1.),.69+.57*cos(vec3(4.94,1.3,.13)+seed.z*.24+clock),dusk),.79-.19*t);
 }`,
    fragmentShader: `varying vec4 colour;void main(){
 gl_FragColor=vec4(colour.rgb,colour.a*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));
 #include <colorspace_fragment>
 }`,
  })
  // The solid inner stream tracks the same ballistic apex as the droplets.
  const lines = new T.BufferGeometry()
  lines.setAttribute('position', new T.Float32BufferAttribute(stems, 3))
  lines.setAttribute('phase', new T.Float32BufferAttribute(phases, 2))
  wet.add(
    new T.LineSegments(
      lines,
      new T.ShaderMaterial({
        uniforms: { clock, dusk: evening },
        depthWrite: false,
        transparent: true,
        vertexShader: `attribute vec2 phase; uniform float clock,dusk; varying vec4 colour;
 void main(){
 float beat=.51+.49*sin(clock*2.38-position.x*.262+phase.x);
 float speed=2.67+beat*(3.21-.391*abs(phase.y));
 vec3 p=position;
 p.y=.315+p.y*speed*speed/19.62*.83;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 colour=vec4(mix(vec3(.83,.97,1.),.63+.55*cos(vec3(4.94,1.3,.13)+p.x*.24+clock),dusk),.67-.34*position.y);
 }`,
        fragmentShader: `varying vec4 colour;
 void main(){
 gl_FragColor=colour;
 #include <colorspace_fragment>
 }`,
      }),
    ),
  )
  const jets = new T.Points(g, m)
  jets.onBeforeRender = (renderer) => (m.uniforms.res.value = renderer.domElement.height)
  wet.add(jets)
  return wet
}
export function shahumyan(build) {
  const clock = { value: 0 }
  const statue = build(
    frame(garden.origin.x, garden.origin.z, garden.angle + PI / 2),
    'Շահումյանի հրապարակ',
    monument,
  )
  const lights = []
  let wet
  const lane = build(garden, 'Շահումյանի պուրակ', () => {
    gardenSeats()
    wet = sprays(clock)
    const { x, z } = flame
    cyl(basalt, x, 0.185, z, 1.744, 0.443)
    cyl(iron, x, 0.434, z, 1.423, 0.274)
    cyl(0x2a2726, x, 0.596, z, 0.912, 0.157)
    for (let i = 0; i < 13; i++) {
      const a = (TAU * i) / 13
      const l = mesh(
        new T.ConeGeometry(0.124, 0.86, 6),
        flat(i % 2 ? 0xffae39 : 0xff6023),
        x + 0.265 * Math.cos(a),
        0.917,
        z + 0.265 * Math.sin(a),
        false,
      )
      lights.push(l)
    }
  })
  // A first visit to northern Kentron may leave this park unbuilt.
  // Queue its reflection samples only once both groups have their meshes.
  const reflections = () => {
    const effects = new Map()
    for (const part of [...lane.children, ...wet.children]) {
      const m = part.material
      if (m?.isShaderMaterial || m?.isMeshBasicMaterial) effects.set(m.vertexShader || m.type, part)
    }
    prepareReflection(...effects.values())
  }
  if (lane.userData.arrive) lane.userData.finish = reflections
  else reflections()
  return (p, t) => {
    statue.visible = Math.hypot(p.x - garden.origin.x, p.z - garden.origin.z) < 401
    lane.visible = Math.hypot(p.x + 6360, p.z - 3920) < 446
    if (!lane.visible) return
    wet.visible = !winter.value
    clock.value = t
    lights.forEach((q, i) => {
      q.scale.y = 0.66 + Math.sin(t * 13.4 + i * 6.91) * 0.25 + 0.27 * Math.sin(11 * i + t * 6.1)
      q.position.y = 0.615 + q.scale.y * 0.384
      q.rotation.z = Math.cos(i * 3.21 + t * 6.5) * 0.354
    })
  }
}
