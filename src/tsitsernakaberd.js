import * as T from 'three'
import { memory, spire } from './westHill.js'
import { box, mesh, orb, PI, TAU, scene, flat, std } from './engine.js'

const side = [-1, 1]
const base = -1.503
const flower = new T.Group()
let placed = false
export const canLay = (p) => !placed && Math.hypot(p.x - memory.origin.x, p.z - memory.origin.z) < 4.15
export function layFlower(p) {
  if (!canLay(p)) return
  const a = Math.atan2(p.z - memory.origin.z, p.x - memory.origin.x)
  flower.visible = true
  placed = true
  flower.rotation.y = -a
}
const time = { value: 0 }
export function memorialTime(t) {
  time.value = t
}
function fire() {
  const geo = new T.CylinderGeometry(0.02, 0.266, 1.027, 36, 26, 1)
  geo.translate(0, 0.5135, 0)
  // Several independently twisting tongues, rooted inside the bronze cup.
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 7
    const m = new T.ShaderMaterial({
      uniforms: {
        time,
        seed: { value: a },
        height: { value: i === 7 ? 1.27 : 0.65 + 0.38 * Math.sin(3.7 * i) },
        width: { value: i === 7 ? 1 : 0.62 },
      },
      vertexShader: `varying float h; uniform float time,seed,height,width;
    void main(){
      vec3 p=position;h=p.y;
      float a=time*7.+seed*3.618-6.*h;
      p.xz*=width*(.88+.16*sin(a*2.5));
      p.x+=.178*h*sin(a)+h*h*.12*sin(3.*time);
      p.z+=.135*h*cos(a*.83);
      p.y*=height*(.87+.13*sin(time*9.+seed*8.)+.11*cos(a));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `varying float h;
     void main(){gl_FragColor=vec4(1.,.21+.734*pow(1.-h,2.),.049+.36*pow(1.-h,6.),.96-.68*h);}`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    })
    mesh(geo, m, i === 7 ? 0 : 0.2 * Math.cos(a), base + 0.455, i === 7 ? 0 : 0.2 * Math.sin(a), false)
  }
}

// A scene light here changed the entire city's shaders whenever the
// memorial tile entered view, even from the far bank. Apply the flame
// to the receiving surfaces in its 4 m radius using the same attenuation.
function firelit(color) {
  const material = std(color)
  material.onBeforeCompile = (shader) => {
    shader.uniforms.flamePosition = {
      value: new T.Vector3(memory.origin.x, base + 1, memory.origin.z),
    }
    shader.uniforms.flameRadiance = { value: new T.Color(0xff8335).multiplyScalar(5) }
    const marker = '#include <lights_fragment_begin>'
    shader.fragmentShader =
      'uniform vec3 flamePosition, flameRadiance;\n' +
      shader.fragmentShader.replace(
        marker,
        marker +
          `
      {
        vec3 flameDelta = (viewMatrix * vec4(flamePosition, 1.)).xyz - geometryPosition;
        directLight.direction = normalize(flameDelta);
        directLight.color = flameRadiance * getDistanceAttenuation(length(flameDelta), 4., 2.);
        directLight.visible = true;
        RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir,
                  geometryClearcoatNormal, material, reflectedLight);
      }`,
      )
  }
  return material
}
function ring(y, r, h, c, rt = r) {
  mesh(new T.CylinderGeometry(rt, r, h, 108), firelit(c), 0, base + y + h * 0.5, 0)
}
function petals() {
  const blossoms = firelit(0xffffff)
  let seed = 207
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let j = 0; j < 362; j++) {
    const a = j * 2.39996,
      cs = Math.cos(a),
      sn = Math.sin(a)
    const r = 1.29 + rand() * 0.72,
      y = base + 0.415 + rand() * 0.052
    const c = [0xb82c31, 0xffeeda, 0xfdf5dc, 0x990f21, 0xdc4b41][j % 5]
    box(blossoms, (r + 0.293) * cs, y, (r + 0.293) * sn, 0.72, 0.012, 0.012, 0x404d26, 0, -a)
    orb(blossoms, (r + 0.167) * cs, y + 0.013, (r + 0.167) * sn, 0.242, 0.049, 0.082, 0x485427, 0.22, -a)
    for (let k = 0; k < 4; k++)
      orb(
        blossoms,
        r * cs + 0.049 * Math.cos(k * 1.57),
        y + 0.05,
        r * sn + 0.049 * Math.sin(k * 1.57),
        0.086,
        0.087,
        0.088,
        c,
      )
  }
  flower.visible = false
  const stem = new T.BoxGeometry(0.795, 0.017, 0.016),
    g = new T.SphereGeometry(1, 8, 6)
  mesh(stem, firelit(0x345029), 1.85, base + 0.552, 0, true, flower)
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 0.03 + i * 0.007
    mesh(
      g,
      firelit(i % 2 ? 0xfaf5e6 : 0xfffdf5),
      1.439 + Math.sin(a) * r,
      base + 0.642 - i * 0.005,
      Math.cos(a) * r,
      true,
      flower,
    ).scale.set(0.069, 0.065, 0.058)
  }
  scene.add(flower)
}
// Each battered face is clad in slightly different lengths of grey basalt.
// Interpolate across the taper so the joints follow the lean of the slab.
function face(f, vertices, inside, seed) {
  const [a, b, c, d] = vertices
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const point = (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v)
  f.quad(
    vertices.map(([x, y, z]) => [x, y - 0.011, z + (inside ? 0.015 : -0.015)]),
    21,
    0x6b625f,
  )
  const shades = [0x9f9c98, 0xa6a39f, 0xa3a09c, 0x999794, 0x9a9895, 0xa8a6a3, 0xa09f9f]
  const cols = inside ? 5 : 7
  for (let j = 0; j < 8; j++) {
    const v = j / 8,
      w = (j + 1) / 8 - 0.0014
    for (let k = 0; k < cols; k++) {
      const u = k / cols,
        t = (k + 1) / cols - 0.0014
      const variation = (seed + j * 31 + k * 17 + ((j * k) % 3)) % shades.length
      f.quad([point(u, v), point(t, v), point(t, w), point(u, w)], 21, shades[variation], null, 0.98)
    }
  }
}
export function remembrance(f) {
  // Granite treads follow the same radial breaks as the walking surface.
  for (let i = 0; i < 9; i++) {
    const radius = 14.727 - 0.457 * i,
      y = -(i + 1) * 0.167
    const end = i === 8 ? 0 : radius - 0.459
    mesh(
      new T.RingGeometry(end, radius, 144),
      i === 8 ? firelit(0x88827e) : std(0x9a938b),
      0,
      y,
      0,
    ).rotation.x = -PI / 2
    mesh(
      new T.CylinderGeometry(radius, radius, 0.17, 144, 1, true),
      std(0x675e58, { side: T.DoubleSide }),
      0,
      y + 0.0835,
      0,
    )
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * PI) / 6
    const element = f.shift(0, 0, a - PI / 2)
    const p = (r, y, w) => [
      [-w, y, r],
      [w, y, r],
    ]
    const [a0, a1] = p(15.99, 0.025, 2.84),
      [b0, b1] = p(11.21, 7.37, 2.32),
      [c0, c1] = p(8.06, 7.018, 1.496),
      [d0, d1] = p(9.45, base, 1.94)
    for (let [k, q] of [
      [0, [a0, a1, b1, b0]],
      [1, [d1, d0, c0, c1]],
      [2, [b0, b1, c1, c0]],
      [3, [d1, c1, b1, a1]],
      [4, [a0, b0, c0, d0]],
    ]) {
      if (k < 2) face(element, q, k === 1, i)
      else element.quad(q, 21, k === 2 ? 0xb3aca0 : 0x716e6a, null, 0.93)
    }
    // Narrow facing stones on the two edges catch the light.
    for (const s of side) {
      const u = 2.843 * s,
        v = 2.325 * s
      element.quad(
        [
          [u, 0.039, 16.012],
          [u - s * 0.113, 0.039, 16.012],
          [v - s * 0.113, 7.379, 11.232],
          [v, 7.379, 11.232],
        ],
        21,
        0xb7b0a5,
      )
    }
  }
  ring(0.012, 2.105, 0.295, 0x6a635b, 1.926)
  ring(0.307, 2.18, 0.083, 0xaaa39a)
  ring(0.39, 1.166, 0.122, 0x53463c, 0.928)
  ring(0.512, 0.862, 0.047, 0x34281d)
  fire()
  petals()
  const pole = memory.local(spire.x, spire.z)
  for (const s of side) {
    const p = f.shift(pole.x, pole.z, -0.39)
    const h = s === 1 ? 44 : 35.67
    const cross = [
      [s * 0.084, -1.571],
      [s * 2.512, 0.041],
      [s * 0.084, 1.571],
    ]
    for (let i = 0; i < 3; i++) {
      const [x, z] = cross[i],
        [u, v] = cross[(i + 1) % 3]
      p.quad(
        [
          [x, 0, z],
          [u, 0, v],
          [u * 0.07, h, v * 0.048],
          [x * 0.07, h, z * 0.048],
        ],
        21,
        [0xaba8a4, 0xc0bcb7, 0x74716e][i],
      )
    }
  }
  const wall = f.shift(-81.71, -17.83, 0.051)
  for (let i = 0; i < 50; i++) {
    const x = -49 + i * 2
    for (let j = 0; j < 4; j++) {
      const tint = [0xa39c94, 0xaba59a, 0xa59d91, 0xa99f97, 0x99948d][(i * 2 + j * j + 3 * j) % 5]
      wall.box(tint, x, 0.394 + j * 0.804, 0, 1.982, 0.795, 1.809 + 0.008 * ((i * j) % 3))
    }
    wall.box(0x78716a, x, 0.076, 0.907, 1.99, 0.15, 0.312)
  }
}
// The institute is set into the slope with a circular open-air court.
export function institute(f, outline) {
  outline(2.62, 0x928d83, (e, w) => {
    e.panel(0, 2.247, 2.616, 0.047, w, 0xaaa198, 22)
    for (let j = 0; j < Math.floor(w / 2.37); j++)
      e.box(0x726961, 2.37 * j - w / 2 + 0.17, 1.12, 0.068, 0.031, 2.25, 0.092)
  })
  f.box(0x70735a, -1, 2.862, -6.3, 85, 0.27, 9.76)
  f.box(0x73685c, 0, 1.03, 21.816, 11, 2.19, 1.47)
  for (let j = -3; j <= 3; j++) {
    f.panel(j * 1.437, 0, 2.142, 22.581, 1.366, 0x57615f, 9)
    f.box(0x342d28, j * 1.437 + 0.698, 1.172, 22.63, 0.07, 2.355, 0.107)
  }
  f.box(0xb6aca1, 0, 2.497, 21.239, 13.63, 0.375, 4.3)
  f.box(0xb1aba4, -1.45, 5.56, -8, 1.15, 9.235, 0.852)
  f.box(0xb1aba4, -1.45, 7.156, -8, 5.65, 0.957, 0.852)
  for (let k = 0; k < 32; k++) {
    const a = ((k + 0.5) * PI) / 32,
      r = 19.9
    const e = f.shift(-1.75 + r * Math.cos(a), 1.89 + r * Math.sin(a), a - PI / 2)
    e.box(0xc1b6a8, 0, 3.02, -0.378, 1.984, 0.69, 1.382)
  }
}
