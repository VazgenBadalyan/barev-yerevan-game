import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { nivaAxles, nivaDriver, nivaShade, nivaShape, nivaStep } from './niva.js'
import { clearGlass, finish } from './carFinish.js'

const beacon = { red: [1, 0.04, 0.07], blue: [0.06, 0.42, 1] }
// Reuse normal slots in the central traffic pool. Keep taxi slots available.
// bar: height and place of the light bar on the roof, half of the way between its two
// lamps, and their colours, right and left. Police and ambulance are cars of the fleet, see carBodies.js.
export const services = {
  5: { name: 'police patrol', kind: 'patrol', model: 1, roof: 1.65, mass: 1760, bar: { y: 1.55, z: -0.22, half: 0.36, tones: [beacon.red, beacon.blue] } },
  16: { name: 'ambulance', kind: 'ambulance', model: 4, roof: 2.68, mass: 3140, bar: { y: 2.62, z: 0.02, half: 0.41, tones: [beacon.red, beacon.red] } },
  27: {
    name: 'fire engine',
    kind: 'fire',
    model: 5,
    roof: 2.79,
    mass: 5660,
    lamps: [0.76, 0.66, 2.64, 0.86, 0.67, -2.66],
    plate: [2.695, 0.51, 2.692, 0.49],
  },
}

const ink = 0x20262e,
  red = 0xcb1927,
  white = 0xf4f5f3,
  glass = 0x223543,
  silver = 0xb3b9be
export const niva = {
  name: 'white Niva',
  kind: 'niva',
  model: 4,
  roof: 1.66,
  mass: 1285,
  plate: [1.738, 0.752, 1.81, 0.505],
  lamps: [0.645, 0.79, 1.69, 0.7, 0.8, -1.745],
}
// A single ordinary SUV slot roams as a white Niva. Claiming it takes
// it out of traffic just like any other car, without spawning another.
export const trafficModels = { ...services, 25: niva }

export function serviceAxles(spec) {
  if (spec.kind === 'niva') return nivaAxles()
  const axles = []
  for (const z of [1.57, -1.57])
    for (const x of [-1, 1].map((s) => s * 0.916))
      axles.push({ x, z, front: z, left: x, rest: 0.442 })
  return axles
}

// Two soft pulses in a single draw while the vehicle is responding.
// The lenses stay attached to the roof on grades and under braking.
export function beaconGlow({ bar }) {
  const root = new T.Group()
  lightBarGlow(root, bar)
  return root
}
function lightBarGlow(root, { y, z, half, tones }) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute([-half, y, z, half, y, z], 3),
  )
  const phase = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { phase, tones: { value: tones.map((c) => new T.Vector3(...c)) } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float phase; uniform vec3 tones[2];
      varying vec3 hue;
      varying float pulse;
      void main() {
        float side=sign(position.x);
        hue=side<0.?tones[0]:tones[1];
        pulse=pow(.5+.5*side*sin(phase),2.);
        vec4 at=modelViewMatrix*vec4(position,1.);
        at.z+=.145;
        gl_Position=projectionMatrix*at;
        gl_PointSize=clamp(1120./max(.1,-at.z),6.,172.);
      }`,
    fragmentShader: `
      varying vec3 hue;
      varying float pulse;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float r=dot(uv,uv);
        vec2 d=uv*vec2(1.,3.8);
        float lens=1.-smoothstep(.009,.029,dot(d,d));
        vec3 light=hue*(.50*exp(-r*17.)+.62*exp(-r*90.)+lens)+.6*lens;
        gl_FragColor=vec4(light,pulse*(1.-smoothstep(.18,.25,r)));
      }`,
  })
  const glow = new T.Points(geometry, material)
  glow.visible = false
  glow.name = 'Roof beacons'
  root.add(glow)
  root.userData.beacon = (active, time) => {
    glow.visible = active
    if (active) phase.value = time * 2 * Math.PI
  }
}

function tyre(r) {
  const parts = []
  function ring(rad, w, x, color) {
    const geo = new T.CylinderGeometry(rad, rad, w, 24)
      .rotateZ(Math.PI / 2)
      .translate(x, 0, 0)
      .toNonIndexed()
    tint(geo, color)
    parts.push(geo)
  }
  ring(r, 0.234, 0, 0x1b1e22)
  ring(r * 0.923, 0.256, 0, 0x26282a)
  ring(r * 0.579, 0.266, 0, silver)
  ring(r * 0.452, 0.27, 0, 0x51565c)
  ring(r * 0.258, 0.288, 0, silver)
  for (let i = 0; i < 7; i++) {
    const t = (i * 2 * Math.PI) / 7
    const g = new T.CylinderGeometry(0.02, 0.02, 0.274, 7)
      .rotateZ(Math.PI / 2)
      .translate(0, r * 0.357 * Math.sin(t), r * 0.357 * Math.cos(t))
      .toNonIndexed()
    tint(g, ink)
    parts.push(g)
  }
  return mergeGeometries(parts)
}
function tint(g, c) {
  const rgb = new Float32Array(g.attributes.position.count * 3),
    v = new T.Color(c)
  for (let i = 0; i < rgb.length; i += 3) v.toArray(rgb, i)
  g.setAttribute('color', new T.BufferAttribute(rgb, 3))
}
function decal(paint, label, bg, fg) {
  const tex = paint(512, 128, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = /[Ա-Ֆ]/.test(label)
      ? '700 68px "Noto Sans Armenian Variable", Arial, sans-serif'
      : 'bold 97px Arial, sans-serif'
    c.fillText(label, 256, 68, 494)
  })
  return new T.MeshStandardMaterial({ map: tex, roughness: 0.52 })
}

// The Niva is shaped panel by panel in niva.js: a careful one beside you and a
// simple one further off. Both use the same parts here, only the shapes change.
let cabin, under
function nivaBody(axles, wheels, brakes, lights) {
  const root = new T.Group()
  let shown = nivaShape('far')
  const part = (name, geometry, material, shadow = false) => {
    const o = new T.Mesh(geometry, material)
    o.name = name
    o.castShadow = shadow
    o.receiveShadow = true
    root.add(o)
    return o
  }
  cabin ??= finish()
  const lamps = [finish(), finish()]
  lights.push(lamps[0])
  brakes.push(lamps[1])
  lamps[1].userData.lens = true
  const body = {
    paint: part('Niva body', shown.paint, finish({ color: 0xd8d6cf }), true),
    fittings: part('Niva fittings', shown.fittings, cabin),
    head: part('Niva headlamps', shown.head, lamps[0]),
    brake: part('Niva tail lamps', shown.brake, lamps[1]),
    glass: part('Niva windows', shown.glass, clearGlass()),
  }
  body.glass.renderOrder = 1
  const turning = axles.map((a) => {
    const o = part('Niva wheel', shown.wheels[a.x > 0 ? 1 : 0], cabin, true)
    o.position.set(a.x, a.rest, a.z)
    a.mount = o
    wheels.push(o)
    return o
  })
  // near: whether you can see the details. The careful shape is made a step at
  // a time, so nothing stops while it is not there yet.
  root.userData.near = (near) => {
    if (near && nivaStep('near')) return
    const next = nivaShape(near ? 'near' : 'far')
    if (next === shown) return
    shown = next
    for (const [name, o] of Object.entries(body)) o.geometry = next[name]
    turning.forEach((o, i) => (o.geometry = next.wheels[axles[i].x > 0 ? 1 : 0]))
  }
  under ??= new T.Mesh(
    nivaShade(),
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  )
  root.userData.shade = under.clone()
  let local, driver
  root.userData.drive = (who) => {
    if (who === 'local' && !local) local = part('Niva driver', localDriver ??= nivaDriver(), cabin)
    if (local) local.visible = who === 'local'
    // The same player may already be sitting in a different Niva.
    const next = who?.isObject3D ? who : null
    if (driver !== next && driver?.parent === root) root.remove(driver)
    if (next && next.parent !== root) root.add(next)
    driver = next
  }
  return root
}
let localDriver

// Local +Z is the bonnet. One static body batch, with separate wheels,
// brake lights, headlamps and lettering. No per-frame texture work.
export function serviceBody(spec, paint, axles, wheels, brakes, lights) {
  if (spec.kind === 'niva') return nivaBody(axles, wheels, brakes, lights)
  const root = new T.Group(),
    parts = []
  const bodyMat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.18, roughness: 0.43 })
  // Broad sky reflection on glazing, without an environment capture.
  bodyMat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      if (distance(vColor.rgb,vec3(.016,.0356,.0561))<.004) {
        vec3 r=reflect(-normalize(vViewPosition),normalize(vNormal));
        float sky=smoothstep(-.26,.48,r.y);
        diffuseColor.rgb+=mix(vec3(.009,.008,.012),vec3(.06,.081,.105),sky)*(.62+.38*smoothstep(-.05,.11,r.x));
      }`,
    )
  }
  const panels = new Map()
  function box(x, y, z, w, h, d, col, r = 0, rx = 0, rz = 0) {
    let g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d).toNonIndexed()
    if (g.index) g = g.toNonIndexed()
    g.rotateX(rx).rotateZ(rz).translate(x, y, z)
    tint(g, col)
    parts.push(g)
  }
  function sign(x, y, z, w, h, yaw, label, bg, fg) {
    if (!panels.has(label)) panels.set(label, decal(paint, label, bg, fg))
    const s = new T.Mesh(new T.PlaneGeometry(w, h), panels.get(label))
    s.rotation.y = yaw
    s.position.set(x, y, z)
    root.add(s)
  }
  function lightbar(y, z) {
    lightBarGlow(root, { y: y + 0.113, z, half: 0.414, tones: [beacon.blue, beacon.blue] })
    box(0, y, z, 1.21, 0.048, 0.224, ink, 0.02)
    box(0, y + 0.048, z, 1.22, 0.065, 0.223, silver, 0.025)
    for (const s of [-1, 1]) {
      box(s * 0.414, y + 0.059, z, 0.426, 0.085, 0.239, 0x0764df, 0.034)
      for (let i = 0; i < 4; i++)
        box(s * (0.263 + i * 0.088), y + 0.072, z, 0.022, 0.035, 0.241, 0x77c5ff)
      box(s * 0.35, y - 0.057, z, 0.118, 0.085, 0.116, ink)
    }
  }
  const pi = Math.PI
  const w = 2.05,
    side = w / 2,
    c = red,
    top = 2.545
  const tail = -2.636,
    wind = 2.454
  const cabY = 2.35
  const wheel = tyre(axles[0].rest)
  for (const a of axles) {
    const o = new T.Mesh(wheel, bodyMat)
    o.position.set(a.x, a.rest, a.z)
    a.mount = o
    o.castShadow = true
    wheels.push(o)
    root.add(o)
  }
  box(0, 0.545, 0, 1.57, 0.448, 4.91, ink, 0.08)
  // Lower skirts end on either side of each tyre.
  box(0, 0.682, -0.02, w - 0.11, 0.393, 1.976, c, 0.045)
  box(0, 0.667, -2.356, w - 0.07, 0.499, 0.382, c, 0.057)
  box(0, 0.654, 2.322, w - 0.09, 0.488, 0.428, c, 0.04)
  const cabBack = 0.487
  const length = cabBack - tail,
    mid = (tail + cabBack) / 2
  box(0, (top + 0.851) / 2, mid, w, top - 0.851, length, c, 0.09)
  box(0, (cabY + 0.89) / 2, 1.41, w - 0.03, cabY - 0.86, 1.79, c, 0.086)
  box(0, 1.121, 1.58, w, 0.539, 2.064, c, 0.085)
  const slope = -0.107
  const centreY = 1.748
  box(0, centreY, wind, w - 0.079, 0.93, 0.297, c, 0.073, slope)
  box(0, centreY, wind + 0.109, w - 0.187, 0.83, 0.138, ink, 0.054, slope)
  box(0, centreY + 0.01, wind + 0.135, w - 0.227, 0.774, 0.12, glass, 0.052, slope)
  box(0, centreY + 0.016, wind + 0.207, 0.037, 0.79, 0.024, ink, 0, slope)
  const front = 2.623
  box(0, 0.496, front - 0.034, w, 0.273, 0.185, white, 0.052)
  box(0, 0.996, front - 0.008, 1.194, 0.543, 0.085, ink, 0.038)
  for (let i = 0; i < 5; i++) box(0, 0.821 + 0.076 * i, front + 0.041, 1.055, 0.019, 0.019, silver)
  box(0, 0.982, front + 0.06, 0.175, 0.171, 0.028, silver, 0.01)
  box(0, 0.509, tail + 0.007, w, 0.205, 0.1, ink, 0.018)
  const backZ = tail - 0.018
  for (const s of [-1, 1]) {
    const a = (s * pi) / 2
    // Door seam, recessed window, sill and mirror stalk.
    box(s * (side - 0.001), 1.723, 1.584, 0.038, 0.831, 1.361, ink, 0.018)
    box(s * (side + 0.017), 1.74, 1.584, 0.026, 0.742, 1.282, glass, 0.012)
    box(s * (side + 0.032), 1.73, 1.989, 0.013, 0.744, 0.044, ink)
    box(s * (side + 0.081), 1.494, 2.197, 0.259, 0.046, 0.065, ink)
    box(s * (side + 0.202), 1.645, 2.197, 0.133, 0.378, 0.203, ink, 0.054)
    box(s * (side + 0.202), 1.645, 2.095, 0.109, 0.338, 0.017, silver)
    box(s * (side + 0.009), 1.207, 0.734, 0.022, 0.046, 0.22, ink)
    box(s * (side + 0.012), 1.317, 0.492, 0.018, 1.629, 0.021, ink)
    box(s * (side - 0.008), 0.874, -0.065, 0.044, 0.11, 4.95, ink, 0.015)
    for (const axle of axles.filter((ax) => ax.x > 0)) {
      const r = axle.rest + 0.095
      for (let j = -4; j <= 4; j++) {
        const angle = j * 0.333
        box(
          s * (side + 0.004),
          axle.rest + r * Math.cos(angle),
          axle.z + r * Math.sin(angle),
          0.086,
          0.11,
          r * 0.36,
          ink,
          0.014,
          angle,
        )
      }
    }
    box(s * (side + 0.04), 1.532, 1.586, 0.024, 0.024, 1.28, 0x435368)
    box(s * (side + 0.003), 1.691, mid, 0.021, 1.394, length - 0.23, ink)
    for (let k = -1; k <= 1; k++) {
      const q = mid + k * 0.942
      box(s * (side + 0.021), 1.718, q, 0.025, 1.257, 0.877, silver)
      for (let j = 0; j < 14; j++)
        box(s * (side + 0.04), 1.163 + 0.083 * j, q, 0.013, 0.015, 0.876, 0x777f89)
      box(s * (side + 0.05), 1.209, q, 0.024, 0.046, 0.274, ink)
    }
    box(s * (side + 0.014), 0.987, mid, 0.038, 0.083, length - 0.23, 0xf0ca36)
    box(s * (side + 0.011), 1.053, 1.55, 0.05, 0.262, 1.925, white)
    sign(s * (side + 0.04), 1.066, 1.54, 0.82, 0.202, a, '911', '#fff', '#b11b22')
    box(s * 0.806, 2.586, mid, 0.048, 0.093, 3.183, silver)
    box(s * 0.831, 1.57, backZ, 0.063, 1.907, 0.072, silver)
    box(s * 0.825, 0.844, backZ, 0.134, 0.548, 0.087, 0x811226, 0.018)
    box(s * 0.825, 0.982, backZ - 0.044, 0.125, 0.08, 0.012, 0xff9d1f)
    box(s * 0.768, 0.697, front, 0.362, 0.211, 0.102, ink, 0.036)
    box(s * 0.782, 0.762, front + 0.053, 0.292, 0.15, 0.046, 0xd9e8f8, 0.021)
  }
  for (const z of [-2.18, -0.27, 0.322]) box(0, 2.587, z, 1.467, 0.108, 0.098, ink, 0.01)
  for (const x of [-0.584, -0.114, 0.114, 0.584]) box(x, 2.691, -0.512, 0.05, 0.122, 4.126, silver)
  for (const x of [-0.35, 0.35])
    for (let j = 0; j < 17; j++) box(x, 2.691, -2.49 + 0.239 * j, 0.438, 0.047, 0.044, silver)
  box(0, 1.516, backZ, 1.483, 1.448, 0.042, silver)
  for (let j = 0; j < 20; j++) box(0, 0.912 + 0.062 * j, backZ - 0.027, 1.467, 0.016, 0.025, 0x686d75)
  sign(0, 1.644, tail - 0.074, 1.215, 0.413, pi, '911', '#c41628', '#ffffff')
  sign(0, 1.286, 2.654, 1.064, 0.111, 0, 'ՓՐԿԱՐԱՐ', '#c41628', '#ffffff')
  lightbar(2.416, 1.911)
  for (const [index, list, color] of [
    [0, lights, 0xebf6fa],
    [3, brakes, 0xc70e16],
  ]) {
    const mat = new T.MeshStandardMaterial({ color })
    list.push(mat)
    for (const s of [-1, 1]) {
      const o = new T.Mesh(new T.BoxGeometry(index ? 0.125 : 0.263, index ? 0.176 : 0.116, 0.056), mat)
      o.position.set(s * spec.lamps[index], spec.lamps[index + 1], index ? tail - 0.087 : front + 0.095)
      root.add(o)
    }
  }
  const main = new T.Mesh(mergeGeometries(parts), bodyMat)
  main.castShadow = main.receiveShadow = true
  root.add(main)
  root.name = spec.name
  return root
}
