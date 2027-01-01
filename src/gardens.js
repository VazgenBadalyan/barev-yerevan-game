import { freezing } from './frozen.js'
import { winter } from './season.js'
import { venueBeat } from './sound.js'
import { chamber, hallJet, jets as musicJets, chimes } from './isahakyanPlan.js'
import { circularPark } from './circularPark.js'
import * as T from 'three'
import { pond, islands, bridges, deck } from './gardenPlan.js'
import { streets, east, south, distance } from './streets.js'
import { preparePoolReflection } from './poolReflection.js'
import { mirrored } from './finer.js'
import { reflectingSurface } from './squareWater.js'
import { elevation } from './elevation.js'
import { frame } from './sites.js'
import { PI, TAU, box, cyl, solid, orb, mesh, std, cone, scene, renderer, label, decal, beginProp, endThing } from './engine.js'

const dark = 0x3b3a34,
  oak = 0x996037,
  light = 0xbe8b55
function random(i) {
  const n = Math.sin(i * 713.57 + 10) * 9178.886
  return n - Math.floor(n)
}
function bank(x, z, r, low = 0.05) {
  const a = random(x + z)
  orb(
    [0x827a6a, 0x807969, 0x968f80, 0x766d5c][Math.floor(a * 4)],
    x,
    low,
    z,
    r * (1.13 + a),
    r * 0.73,
    r * 1.36,
    undefined,
    a * 0.71,
    z * 2.61,
    x * 0.53,
  )
}
function gardenLamp(x, z, base = 0) {
  beginProp()
  cyl(dark, x, base + 1.52, z, 0.054, 3.08)
  cyl(dark, x, base + 0.2, z, 0.13, 0.4)
  cyl(dark, x, base + 3.04, z, 0.188, 0.13)
  orb(0xfdf3d9, x, base + 3.24, z, 0.345, 0.424, 0.345)
  endThing(x, z, 0.26, 0.26, base, 3.45, 'lamp')
}
function plank(a, b, w, y, color) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    dy = b[1] - a[1]
  box(
    color,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    w,
    y,
    Math.hypot(dx, dy, dz) + 0.01,
    null,
    -Math.atan2(dy, Math.hypot(dx, dz)),
    Math.atan2(dx, dz),
  )
}
function timber(b) {
  const at = (t, d = 0, h = 0) => [
    b.x + t * b.dx * b.len + d * b.dz,
    deck(t) + h,
    b.z + t * b.dz * b.len - d * b.dx,
  ]
  const count = Math.round(b.len / 0.191)
  for (let i = 0; i < count; i++)
    plank(at(i / count, 0, -0.071), at((i + 1) / count, 0, -0.071), 1.887, 0.143, i % 3 === 0 ? light : oak)
  for (const sign of [-1, 1]) {
    const offset = sign * 0.874
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      const [x, y, z] = at(t, offset)
      cyl(0x69412c, x, (y + 0.72) / 2, z, 0.064, y + 1.31)
      cyl(light, x, y + 1.037, z, 0.074, 0.081)
      if (!i) continue
      const p = (i - 1) / 7
      plank(at(p, offset, 0.947), at(t, offset, 0.947), 0.108, 0.116, light)
      plank(at(p, offset, 0.08), at(t, offset, 0.872), 0.067, 0.081, oak)
      plank(at(p, offset, 0.872), at(t, offset, 0.08), 0.067, 0.081, oak)
    }
  }
}
function irisBed(x, z, dir, count = 23) {
  for (let j = 0; j < count; j++) {
    const u = random(x + j) * 3.63 - 1.81,
      v = random(z - j) * 0.99
    const X = x + Math.cos(dir) * u - Math.sin(dir) * v,
      Z = z + Math.sin(dir) * u + Math.cos(dir) * v
    const h = 0.34 + 0.38 * random(j + 100)
    cyl(0x527739, X, h / 2, Z, 0.011, h)
    for (const s of [-1, 1])
      orb(0x53713c, X + 0.073 * s, 0.228, Z, 0.059, 0.538, 0.082, undefined, 0.15 * s, 0, s * 0.36, false)
    orb(
      [0xa698e5, 0x7454a0, 0xdbc5fb, 0xffefd0][j % 4],
      X,
      h,
      Z,
      0.146,
      0.138,
      0.159,
      undefined,
      0,
      0,
      0.45,
      false,
    )
  }
}
function lovers() {
  for (const b of bridges) timber(b)
  for (const [x, z, w, d] of islands) {
    const lawn = mesh(new T.CylinderGeometry(1, 1.03, 0.44, 46), std(0x668044), x, 0.105, z)
    lawn.scale.set(w, 1, d)
    for (let i = 0; i < 54; i++) {
      const a = (TAU * i) / 54
      const u = x + w * Math.sin(a),
        v = z + d * Math.cos(a)
      if (bridges.some((b) => Math.hypot(u - b.x - b.len * b.dx, v - b.z - b.len * b.dz) < 2.35)) continue
      bank(u, v, 0.49 + random(i) * 0.41, 0.157)
    }
  }
  // Pale carved stone figure and plinth on the north island.
  cyl(0xb6ac97, -2.6, 0.53, -6.33, 0.61, 0.43)
  cone(0xd7c9aa, -2.6, 1.56, -6.33, 0.59, 2.27)
  orb(0xc8b697, -2.6, 2.04, -6.33, 0.54, 0.86, 0.42)
  orb(0xddcdb1, -2.6, 2.68, -6.33, 0.368, 0.463, 0.389)
  for (const s of [-1, 1])
    orb(0xcebd9e, -2.6 + s * 0.24, 1.88, -6.22, 0.163, 0.933, 0.223, undefined, 0.28, 0.11, 0.31 * s)
  for (let i = 0; i < streets.lovers.length; i++) {
    const a = streets.lovers[i],
      b = streets.lovers[(i + 1) % streets.lovers.length]
    const n = Math.ceil(distance(a, b) / 0.67)
    for (let j = 0; j < n; j++) {
      const x = a.x - pond.x + ((b.x - a.x) * j) / n,
        z = a.z - pond.z + ((b.z - a.z) * j) / n
      if (bridges.some((q) => Math.abs((x - q.x) * q.dz - (z - q.z) * q.dx) < 1.22)) continue
      bank(x, z, 0.57 + random(x) * 0.49)
    }
  }
  for (const [x, z, a] of [
    [13.53, 1.4, 0.93],
    [15.28, 9.24, 1.82],
    [8.6, 19.67, -0.46],
    [-5.22, 9.65, 1.53],
    [-7.73, -18.2, -0.23],
    [1.71, -20.14, 0],
    [9.32, -16.48, 0.98],
    [5.7, -19.82, 0.18],
  ])
    irisBed(x, z, a)
  // Theatre seating wraps around the south island.
  for (let j = 0; j < 5; j++) {
    const r = 15.3 + 0.91 * j
    for (let k = 0; k < 23; k++) {
      const a = 0.22 + (k - 11) * 0.053 + 0.53
      const x = 3.54 + r * Math.cos(a),
        z = 11.25 + r * Math.sin(a)
      const base = elevation(x + pond.x, z + pond.z) - pond.y
      box(0x9f9783, x, base + 0.11 + j * 0.097, z, 0.86, 0.33 + j * 0.194, r * 0.055, null, 0, -a)
      box(0x90532d, x, base + 0.34 + j * 0.194, z, 0.55, 0.144, r * 0.0535, null, 0, -a)
    }
  }
  for (const [x, z] of [
    [-14, -17],
    [-8, 9],
    [-13, 3],
    [15, -16],
    [17, -9],
    [12, 16],
    [4, -22],
  ]) {
    gardenLamp(x, z)
  }
  for (const [x, z] of [
    [-14, -12],
    [-12, 4],
    [-7, -13],
    [9, -8],
    [-14, 10],
    [-4, 17],
    [7, 13],
    [6, -3],
    [-1, -8],
  ]) {
    for (let i = 0; i < 6; i++) {
      const a = arc(i, 6)
      orb(
        i % 2 ? 0x466527 : 0x577831,
        x + Math.sin(a) * 0.31,
        0.52,
        z + Math.cos(a) * 0.31,
        0.84,
        1 + random(i + x),
        0.81,
      )
    }
  }
}
const arc = (i, n) => (TAU * i) / n
function coffee() {
  const glass = 0x374345
  solid(0, 0, 8.5, 6.45, 0, 3.2)
  box(0x624b36, 0, 1.48, 0, 8.64, 3.34, 6.64)
  for (const side of [-1, 1]) {
    box(glass, 0, 1.63, side * 3.34, 8.52, 2.47, 0.07)
    for (let k = -4; k <= 4; k++) box(dark, k, 1.55, side * 3.43, 0.062, 2.86, 0.079)
    box(glass, side * 4.34, 1.56, 0, 0.11, 2.51, 6.5)
    for (let k = -3; k <= 3; k++) box(oak, side * 4.39, 1.58, k, 0.091, 2.83, 0.087)
    decal(
      label('ԱՉԱՋՈՒՐ    •    ACHAJOUR', '#3c4731', '#fcf3cf', 8),
      0,
      3.26,
      side * 3.66,
      5.13,
      0.57,
      side === 1 ? 0 : PI,
    )
  }
  box(0x484b37, 0, 3.22, 0, 9.47, 0.61, 7.28)
  box(0x705f48, 0, 3.61, 0, 10.04, 0.19, 7.86)
  for (let i = 0; i < 6; i++) {
    const x = ((i % 3) - 1) * 3.38,
      z = 5.65 + Math.floor(i / 3) * 3.43
    cyl(dark, x, 1.39, z, 0.043, 2.89)
    cone(i % 2 ? 0xcca978 : 0xede0bd, x, 2.92, z, 1.66, 0.76)
    cyl(0x925b37, x, 0.84, z, 0.672, 0.099)
    for (const k of [-1, 1]) {
      box(oak, x + k * 0.94, 0.46, z, 0.47, 0.091, 0.49)
      box(oak, x + k * 1.17, 0.71, z, 0.076, 0.57, 0.49)
      for (const d of [-1, 1]) box(iron, x + k * 0.94, 0.21, z + d * 0.2, 0.393, 0.441, 0.056)
    }
    cyl(0xf8f0df, x + 0.34, 0.94, z, 0.076, 0.116)
  }
}
const iron = 0x39332b

// A spray of individually phased droplets follows ballistic arcs. A full
// fountain occupies a single transparent draw call.
function spray(x, y, z, specs) {
  const positions = [],
    data = [],
    phase = []
  for (const [count, rad, h, throwDistance, size] of specs)
    for (let i = 0; i < count; i++) {
      const a = arc(i, count)
      for (let j = 0; j < 26; j++) {
        const u = Math.cos(a),
          v = Math.sin(a),
          jitter = random(i + j * 61) - 0.5
        positions.push(u * rad, 0, v * rad)
        data.push(
          u * throwDistance + jitter * 0.11,
          h * (1 + jitter * 0.12),
          v * throwDistance + jitter * 0.13,
          size,
        )
        phase.push(j / 26 + random(i))
      }
    }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geom.setAttribute('jet', new T.Float32BufferAttribute(data, 4))
  geom.setAttribute('phase', new T.Float32BufferAttribute(phase, 1))
  const time = { value: 0 }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time },
    vertexShader: `
  attribute vec4 jet;
  attribute float phase;
  uniform float time;
  varying float opacity;
  void main(){
   float t=fract(time*1.04/sqrt(jet.y)+phase);
   vec3 p=position+vec3(jet.x*t,4.0*jet.y*t*(1.0-t),jet.z*t);
   vec4 pos=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*pos;
   gl_PointSize=clamp(jet.w*700./max(1.,-pos.z),1.,26.);
   opacity=.38+.49*t;
  }`,
    fragmentShader: `varying float opacity;
 void main(){
   float d=length(gl_PointCoord-.5);
   if(d>.5)discard;
   gl_FragColor=vec4(.78,.91,.98,opacity*(1.-smoothstep(.18,.5,d)));
 }`,
  })
  const points = new T.Points(geom, mat)
  points.frustumCulled = false
  points.position.set(x, y, z)
  scene.add(points)
  return {
    points,
    tick: (t) => {
      time.value = t
    },
  }
}
function english() {
  cyl(0x837669, 0, 0.23, 0, 8.47, 0.61)
  cyl(freezing(std(0x6e9867)), 0, 0.57, 0, 8.08, 0.067)
  for (let j = 0; j < 114; j++) {
    const a = arc(j, 114)
    box(
      j % 2 ? 0x887767 : 0x736654,
      8.35 * Math.cos(a),
      0.42,
      8.35 * Math.sin(a),
      0.41,
      0.6,
      0.47,
      null,
      0,
      -a,
    )
  }
  cyl(dark, 0, 1.12, 0, 1.21, 1.86)
  for (let i = 0; i < 2; i++) {
    const h = 1.71 + i * 1.45,
      r = 2.46 - i * 1.02
    mesh(new T.CylinderGeometry(r, r * 0.4, 0.81, 48), std(0x5f594d), 0, h, 0)
    cyl(0x9d9076, 0, h + 0.41, 0, r + 0.056, 0.15)
  }
  cyl(0x675848, 0, 2.42, 0, 0.64, 1.62)
  for (let i = 0; i < 12; i++) {
    const a = arc(i, 12)
    gardenLamp(17.44 * Math.cos(a + 0.19), 17.44 * Math.sin(a + 0.19))
  }
  solid(0, 0, 11.61, 11.61, 0, 0.68)
}

function anniversary() {
  // Interlocked stone fountains and a rectangular carpet border.
  const still = freezing(std(0x497e85))
  for (const u of [-64, -48, -40, -32, -24, -16, 0, 16, 24, 32, 40, 48]) {
    const r = u === -64 ? 5.14 : 3.85
    box(0xe4d6c4, u, 0.137, 0, r * 1.48, 0.29, r * 1.48, null, 0, PI / 4)
    box(still, u, 0.312, 0, r * 1.36, 0.087, r * 1.36, null, 0, PI / 4)
    for (let j = 0; j < 8; j++) {
      const a = arc(j, 8)
      box(
        j % 2 ? 0xdac4a5 : 0xada392,
        u + r * 0.52 * Math.cos(a),
        0.423,
        r * 0.52 * Math.sin(a),
        1.19,
        0.21,
        1.19,
        null,
        0,
        a + PI / 4,
      )
    }
    cyl(0xcabfae, u, 0.54, 0, 0.81, 0.42)
  }
  cyl(0xd6c9be, -102.5, 0.19, 0, 11.1, 0.44)
  cyl(freezing(std(0x467d89)), -102.5, 0.438, 0, 10.79, 0.065)
  for (let i = 0; i < 13; i++)
    for (const k of [-1, 1]) {
      const u = -102 + i * 16.31
      gardenLamp(u, 12.46 * k)
      box(0x403d37, u + 3, 0.225, k * 12.17, 2.22, 0.45, 0.5)
      for (let j = 0; j < 4; j++) box(oak, u + 3, 0.49, k * 12.17 + (j - 1.5) * 0.133, 2.31, 0.11, 0.116)
    }
}
export function gardenPaving(c, x, z) {
  if (Math.abs(x - east + 645) > 258 || Math.abs(z - south - 1075) > 168) return
  c.save()
  c.translate(east - 645, south + 1075)
  c.rotate(-0.495)
  c.fillStyle = '#d5c7ad'
  c.fillRect(-78, -10, 155, 20)
  for (const k of [-1, 1]) {
    c.fillStyle = '#813f35'
    c.fillRect(-78, k * 9.6 - 0.22, 155, 0.44)
    c.fillStyle = '#67564e'
    c.fillRect(-78, k * 5.64 - 0.14, 155, 0.28)
    for (let j = -19; j < 20; j++) {
      c.save()
      c.translate(j * 4, k * 7.64)
      c.rotate(PI / 4)
      for (const [r, color] of [
        [1.89, '#774134'],
        [1.43, '#f4e0b6'],
        [0.97, '#61483e'],
        [0.47, '#cc9063'],
      ]) {
        c.fillStyle = color
        c.fillRect(-r / 2, -r / 2, r, r)
      }
      c.restore()
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          c.fillStyle = i % 2 ? '#e6d9c1' : '#914f42'
          c.fillRect(j * 4 + s * (0.7 + i * 0.27), k * (6.26 + 0.25 * i), 0.41, 0.43)
        }
    }
  }
  c.restore()
}
export function gardens(build) {
  const center = frame(east - 645, south + 1075, -0.495)
  const items = [
    build(frame(pond.x, pond.z, 0), 'Սիրահարների այգի', lovers),
    build(frame(east - 719, south - 658, -2.995), 'Աչաջուր', coffee),
    build(frame(east - 586, south + 1197, 0), 'Անգլիական այգի', english),
    build(center, 'Երևանի 2800-ամյակի այգի', anniversary),
  ]
  const time = { value: 0 }
  const water = reflectingSurface(time, pond, streets.lovers, true)
  water.position.y = pond.y + 0.092
  water.name = 'Lovers’ Park · reflecting pond'
  // The first glimpse from Baghramyan also reflects the parliament.
  // Start 60 m before the visible pond, clear of the western junction.
  const preparePond = preparePoolReflection(renderer, scene, water, mirrored, 180)
  const jets = []
  function stream(p, y, config) {
    jets.push(spray(p.x, y, p.z, config))
  }
  stream({ x: east - 586, z: south + 1197 }, 0.54, [
    [42, 0.16, 8.9, 1.13, 0.124],
    [34, 1.03, 3.32, 2.96, 0.116],
    [58, 2.4, 1.72, 1.3, 0.088],
  ])
  stream(center.world(-102.5, 0), 0.42, [
    [24, 0.1, 5.6, 0.94, 0.126],
    [36, 4.23, 3, 2.34, 0.107],
    [60, 8.65, 1.77, -2.61, 0.102],
  ])
  for (const u of [-64, -48, -40, -32, -24, -16, 0, 16, 24, 32, 40, 48])
    stream(center.world(u, 0), 0.36, [[10, 0.41, 1.16 + random(u) * 1.32, 1.29, 0.106]])
  const hallWater = reflectingSurface(
    time,
    chamber.origin,
    streets.hallPools[0],
    true,
    streets.hallPools.slice(1),
  )
  hallWater.name = 'Komitas Chamber Music House · forecourt'
  hallWater.position.y = 0.34
  stream(hallJet, 0.73, [
    [24, 0.112, 4.29, 0.436, 0.146],
    [30, 0.648, 2.93, 0.895, 0.113],
    [28, 0.762, 1.71, 1.054, 0.086],
  ])
  const notes = musicJets.map(({ pos }) =>
    spray(pos.x, 0.57, pos.z, [
      [15, 0.084, 1.46, 0.192, 0.106],
      [20, 0.113, 1.05, 0.581, 0.087],
    ]),
  )
  const circular = circularPark(build, stream, time)
  return (p, t) => {
    circular(p, t)
    hallWater.visible = distance(p, hallJet) < 91
    const pulse = hallWater.visible ? venueBeat() : 0
    for (const [i, note] of notes.entries()) {
      note.points.visible = hallWater.visible
      if (note.points.visible) {
        note.tick(t)
        note.points.scale.y = chimes.scale(i, t, pulse)
      }
    }
    time.value = t
    const toPond = distance(p, pond)
    preparePond(toPond, t)
    water.visible = toPond < 120
    for (const item of items) item.visible = distance(p, item.position) < 345
    for (const { tick, points } of jets) {
      points.visible = !winter.value && distance(p, points.position) < 162
      if (points.visible) tick(t)
    }
  }
}
