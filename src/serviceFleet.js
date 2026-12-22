import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Reuse normal slots in the central traffic pool. Keep taxi slots available.
export const services = {
  5: { name: 'police patrol', kind: 'patrol', model: 1, roof: 1.65, mass: 1760 },
  16: {
    name: 'ambulance',
    kind: 'ambulance',
    model: 4,
    roof: 2.43,
    mass: 3140,
    lamps: [0.72, 0.755, 2.54, 0.888, 1.03, -2.55],
    plate: [2.572, 0.51, 2.602, 0.526],
  },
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
  silver = 0xb3b9be,
  blue = 0x1646ae
export const niva = {
  name: 'white Niva',
  kind: 'niva',
  model: 4,
  roof: 1.66,
  mass: 1285,
  plate: [1.83, 0.65, 1.906, 0.46],
  lamps: [0.56, 0.834, 1.876, 0.682, 0.83, -1.848],
}
// A single ordinary SUV slot roams as a white Niva. Claiming it takes
// it out of traffic just like any other car, without spawning another.
export const trafficModels = { ...services, 25: niva }

export function serviceAxles(spec) {
  if (spec.kind === 'niva')
    return [1.115, -1.085].flatMap((z) =>
      [-0.707, 0.707].map((x) => ({ x, z, left: x, front: z, rest: 0.354 })),
    )
  const fire = spec.kind === 'fire'
  const axles = []
  for (const z of fire ? [1.57, -1.57] : [1.62, -1.47])
    for (const x of [-1, 1].map((s) => s * (fire ? 0.916 : 0.836)))
      axles.push({ x, z, front: z, left: x, rest: fire ? 0.442 : 0.371 })
  return axles
}

// Two soft pulses in a single draw while the vehicle is responding.
// The lenses stay attached to the roof on grades and under braking.
function lightBarGlow(root, y, z, police) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.414, y + 0.113, z, 0.414, y + 0.113, z], 3),
  )
  const phase = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { phase, police: { value: Number(police) } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float phase, police;
      varying vec3 hue;
      varying float pulse;
      void main() {
        float side=sign(position.x);
        hue=side<0. && police>.5?vec3(1.,.04,.07):vec3(.06,.42,1.);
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
function decal(paint, label, bg, fg, mark) {
  const tex = paint(512, 128, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = /[Ա-Ֆ]/.test(label)
      ? '700 68px "Noto Sans Armenian Variable", Arial, sans-serif'
      : 'bold 97px Arial, sans-serif'
    if (mark === 'medical') {
      c.fillStyle = '#17498f'
      c.save()
      c.translate(65, 64)
      for (let i = 0; i < 3; i++) {
        c.fillRect(-16, -56, 32, 112)
        c.rotate(Math.PI / 3)
      }
      c.restore()
      c.fillStyle = '#fff'
      c.fillRect(62, 18, 6, 92)
      c.fillStyle = fg
    }
    if (mark === 'patrol') {
      c.fillStyle = '#d12625'
      c.fillRect(0, 4, 512, 9)
      c.fillStyle = fg
      c.fillRect(0, 116, 512, 10)
    }
    c.fillText(label, mark === 'medical' ? 321 : 256, 68, mark === 'medical' ? 356 : 494)
  })
  return new T.MeshStandardMaterial({ map: tex, roughness: 0.52 })
}

// Local +Z is the bonnet. One static body batch, with separate wheels,
// brake lights, headlamps and lettering. No per-frame texture work.
export function serviceBody(spec, paint, axles, wheels, brakes, lights) {
  const root = new T.Group(),
    parts = [],
    fire = spec.kind === 'fire',
    police = spec.kind === 'patrol'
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
  function sign(x, y, z, w, h, yaw, label, bg, fg, mark, tilt = 0) {
    if (!panels.has(label)) panels.set(label, decal(paint, label, bg, fg, mark))
    const s = new T.Mesh(new T.PlaneGeometry(w, h), panels.get(label))
    s.rotation.set(tilt, yaw, 0, 'YXZ')
    s.position.set(x, y, z)
    root.add(s)
  }
  function lightbar(y, z) {
    lightBarGlow(root, y, z, police)
    box(0, y, z, 1.21, 0.048, 0.224, ink, 0.02)
    box(0, y + 0.048, z, 1.22, 0.065, 0.223, silver, 0.025)
    for (const s of [-1, 1]) {
      box(s * 0.414, y + 0.059, z, 0.426, 0.085, 0.239, s < 0 && police ? 0xcb1537 : 0x0764df, 0.034)
      for (let i = 0; i < 4; i++)
        box(s * (0.263 + i * 0.088), y + 0.072, z, 0.022, 0.035, 0.241, s < 0 && police ? 0xfa6773 : 0x77c5ff)
      box(s * 0.35, y - 0.057, z, 0.118, 0.085, 0.116, ink)
    }
  }
  const pi = Math.PI
  if (spec.kind === 'niva') {
    const wheel = tyre(0.354)
    for (const a of axles) {
      const o = new T.Mesh(wheel, bodyMat)
      o.position.set(a.x, a.rest, a.z)
      a.mount = o
      o.castShadow = true
      root.add(o)
      wheels.push(o)
    }
    box(0, 0.49, 0, 1.32, 0.49, 3.46, ink, 0.04)
    box(0, 0.88, 0, 1.655, 0.315, 3.62, white, 0.064)
    box(0, 0.58, 0, 1.63, 0.38, 1.44, white, 0.05)
    box(0, 1.285, -0.524, 1.526, 0.63, 2.245, white, 0.066)
    box(0, 1.298, 0.569, 1.494, 0.684, 0.125, ink, 0.05, -0.517)
    box(0, 1.308, 0.594, 1.413, 0.61, 0.119, glass, 0.047, -0.517)
    box(0, 1.295, -1.642, 1.53, 0.697, 0.137, white, 0.04, 0.36)
    box(0, 1.295, -1.692, 1.415, 0.553, 0.111, ink, 0.042, 0.36)
    box(0, 1.295, -1.708, 1.352, 0.506, 0.096, glass, 0.036, 0.36)
    box(0, 1.614, -0.596, 1.566, 0.091, 2.109, white, 0.044)
    box(0, 0.827, 1.816, 1.584, 0.257, 0.04, ink, 0.02)
    for (let i = 0; i < 6; i++) box(0, 0.735 + i * 0.033, 1.846, 0.872, 0.009, 0.01, 0x6d7374)
    for (const s of [-1, 1]) {
      box(0, 0.579, s * 1.655, 1.63, 0.395, 0.322, white, 0.036)
      box(0, 0.461, s * 1.824, 1.722, 0.119, 0.144, ink, 0.03)
      box(0, 0.48, s * 1.852, 1.638, 0.063, 0.093, silver, 0.015)
      for (const [z, w] of [
        [0.001, 1.178],
        [-1.074, 0.883],
      ]) {
        box(0.767 * s, 1.308, z, 0.023, 0.5, w, ink, 0.011)
        box(0.779 * s, 1.31, z, 0.014, 0.445, w - 0.054, glass)
      }
      box(0.79 * s, 1.332, 0.367, 0.013, 0.412, 0.028, ink)
      box(0.839 * s, 0.677, 0, 0.024, 0.079, 3.48, ink)
      box(0.829 * s, 0.899, -0.492, 0.031, 0.046, 0.161, ink, 0.014)
      box(0.829 * s, 0.887, -0.609, 0.009, 0.32, 0.01, 0x747574)
      box(0.87 * s, 1.117, 0.479, 0.185, 0.042, 0.05, ink)
      box(0.948 * s, 1.174, 0.479, 0.156, 0.115, 0.09, ink, 0.027)
      for (const z of [1.115, -1.085])
        for (let j = -5; j <= 5; j++) {
          const a = (j * pi) / 12
          box(
            0.812 * s,
            0.346 + 0.407 * Math.cos(a),
            z + 0.407 * Math.sin(a),
            0.09,
            0.061,
            0.113,
            ink,
            0.012,
            a,
          )
        }
      box(0.56 * s, 0.995, 1.799, 0.206, 0.057, 0.042, 0xf59526, 0.01)
      box(0.68 * s, 0.806, -1.816, 0.169, 0.339, 0.05, ink, 0.012)
      box(0.68 * s, 0.919, -1.847, 0.133, 0.069, 0.036, 0xe17925)
      box(0.68 * s, 0.714, -1.847, 0.133, 0.047, 0.036, 0xefebe4)
      for (const rear of [true, false]) {
        const mat = new T.MeshStandardMaterial({ color: rear ? red : 0xe0e5de })
        const lamp = new T.Mesh(
          rear
            ? new T.BoxGeometry(0.137, 0.127, 0.047)
            : new T.CylinderGeometry(0.102, 0.102, 0.067, 24).rotateX(pi / 2),
          mat,
        )
        lamp.position.set(s * (rear ? 0.68 : 0.56), 0.824, rear ? -1.844 : 1.849)
        ;(rear ? brakes : lights).push(mat)
        root.add(lamp)
      }
    }
    box(0, 0.926, -1.817, 1.15, 0.049, 0.026, ink)
    sign(-0.382, 0.831, -1.824, 0.246, 0.062, pi, 'NIVA', '#262729', '#faf9f2')
  } else if (police) {
    lightbar(1.541, -0.238)
    for (const s of [-1, 1]) {
      sign(s * 0.945, 0.747, -0.05, 2.05, 0.347, (s * pi) / 2, 'POLICE', '#f7f7f3', '#1344a0', 'patrol')
      for (const end of [-1, 1]) box(s * 0.917, 0.836, end * 1.445, 0.018, 0.102, 0.793, blue)
    }
    sign(0, 0.996, 1.647, 1.08, 0.25, 0, 'PATROL', '#f8f8f6', '#113b97', null, -1.45)
    sign(0, 0.853, -2.423, 0.725, 0.158, pi, 'ՊԱՐԵԿ', '#143d96', '#fff')
  } else {
    const w = fire ? 2.05 : 1.92,
      side = w / 2,
      c = fire ? red : white,
      top = fire ? 2.545 : 2.336
    const tail = fire ? -2.636 : -2.513,
      wind = fire ? 2.454 : 1.913
    const cabY = fire ? 2.35 : 2.25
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
    const cabBack = fire ? 0.487 : 0.427
    const length = cabBack - tail,
      mid = (tail + cabBack) / 2
    box(0, (top + 0.851) / 2, mid, w, top - 0.851, length, c, 0.09)
    box(0, (cabY + 0.89) / 2, fire ? 1.41 : 1.026, w - 0.03, cabY - 0.86, fire ? 1.79 : 1.28, c, 0.086)
    box(0, fire ? 1.121 : 0.981, fire ? 1.58 : 1.49, w, 0.539, fire ? 2.064 : 2.098, c, 0.085)
    const slope = fire ? -0.107 : -0.609
    const centreY = fire ? 1.748 : 1.652
    box(0, centreY, wind, w - 0.079, fire ? 0.93 : 1.137, 0.297, c, 0.073, slope)
    box(0, centreY, wind + 0.109, w - 0.187, fire ? 0.83 : 1.02, 0.138, ink, 0.054, slope)
    box(0, centreY + 0.01, wind + 0.135, w - 0.227, fire ? 0.774 : 0.945, 0.12, glass, 0.052, slope)
    box(0, centreY + 0.016, wind + 0.207, 0.037, fire ? 0.79 : 0.948, 0.024, ink, 0, slope)
    if (!fire) box(0, 2.223, -0.526, 1.909, 0.235, 4.035, white, 0.11)
    const front = fire ? 2.623 : 2.538
    box(0, 0.496, front - 0.034, w, 0.273, 0.185, fire ? white : ink, 0.052)
    box(0, 0.996, front - 0.008, 1.194, fire ? 0.543 : 0.411, 0.085, ink, 0.038)
    for (let i = 0; i < 5; i++) box(0, 0.821 + 0.076 * i, front + 0.041, 1.055, 0.019, 0.019, silver)
    box(0, 0.982, front + 0.06, 0.175, 0.171, 0.028, silver, 0.01)
    box(0, 0.509, tail + 0.007, w, 0.205, 0.1, ink, 0.018)
    const backZ = tail - 0.018
    for (const s of [-1, 1]) {
      const a = (s * pi) / 2
      // Door seam, recessed window, sill and mirror stalk.
      box(s * (side - 0.001), 1.723, fire ? 1.584 : 1.117, 0.038, 0.831, fire ? 1.361 : 1.114, ink, 0.018)
      box(s * (side + 0.017), 1.74, fire ? 1.584 : 1.117, 0.026, 0.742, fire ? 1.282 : 1.046, glass, 0.012)
      box(s * (side + 0.032), 1.73, fire ? 1.989 : 1.449, 0.013, 0.744, 0.044, ink)
      box(s * (side + 0.081), 1.494, fire ? 2.197 : 1.789, 0.259, 0.046, 0.065, ink)
      box(s * (side + 0.202), 1.645, fire ? 2.197 : 1.789, 0.133, 0.378, 0.203, ink, 0.054)
      box(s * (side + 0.202), 1.645, fire ? 2.095 : 1.686, 0.109, 0.338, 0.017, silver)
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
      box(s * (side + 0.04), 1.532, fire ? 1.586 : 1.102, 0.024, 0.024, fire ? 1.28 : 1.048, 0x435368)
      if (fire) {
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
      } else {
        box(s * (side + 0.004), 1.083, -0.039, 0.031, 0.214, 4.801, red)
        box(s * (side + 0.003), 1.303, mid, 0.026, 0.028, length - 0.066, red)
        box(s * (side + 0.003), 1.876, -1.868, 0.025, 0.659, 1.007, glass, 0.012)
        sign(s * (side + 0.021), 1.804, -0.337, 1.591, 0.532, a, '1-03', '#fafaf7', '#ce1426', 'medical')
        sign(s * (side + 0.023), 1.084, -0.984, 2.35, 0.206, a, 'ՇՏԱՊ ՕԳՆՈՒԹՅՈՒՆ', '#c41922', '#fff')
        box(s * 0.405, 1.71, backZ, 0.691, 0.684, 0.055, glass, 0.026)
        box(s * 0.394, 2.181, backZ, 0.675, 0.068, 0.068, blue)
        box(s * 0.491, 1.089, backZ, 0.928, 0.207, 0.052, red)
      }
      box(s * 0.825, 0.844, backZ, 0.134, 0.548, 0.087, 0x811226, 0.018)
      box(s * 0.825, 0.982, backZ - 0.044, 0.125, 0.08, 0.012, 0xff9d1f)
      box(s * 0.768, 0.697, front, 0.362, 0.211, 0.102, ink, 0.036)
      box(s * 0.782, 0.762, front + 0.053, 0.292, 0.15, 0.046, 0xd9e8f8, 0.021)
    }
    if (fire) {
      for (const z of [-2.18, -0.27, 0.322]) box(0, 2.587, z, 1.467, 0.108, 0.098, ink, 0.01)
      for (const x of [-0.584, -0.114, 0.114, 0.584]) box(x, 2.691, -0.512, 0.05, 0.122, 4.126, silver)
      for (const x of [-0.35, 0.35])
        for (let j = 0; j < 17; j++) box(x, 2.691, -2.49 + 0.239 * j, 0.438, 0.047, 0.044, silver)
      box(0, 1.516, backZ, 1.483, 1.448, 0.042, silver)
      for (let j = 0; j < 20; j++) box(0, 0.912 + 0.062 * j, backZ - 0.027, 1.467, 0.016, 0.025, 0x686d75)
      sign(0, 1.644, tail - 0.074, 1.215, 0.413, pi, '911', '#c41628', '#ffffff')
      sign(0, 1.286, 2.654, 1.064, 0.111, 0, 'ՓՐԿԱՐԱՐ', '#c41628', '#ffffff')
    } else {
      box(0, 1.353, tail - 0.057, 0.022, 1.656, 0.019, ink)
      box(0.114, 0.898, tail - 0.066, 0.156, 0.051, 0.02, ink)
      sign(0, 1.089, tail - 0.067, 1.4, 0.209, pi, 'ՇՏԱՊ ՕԳՆՈՒԹՅՈՒՆ', '#c41922', '#fff')
      sign(0, 0.772, tail - 0.068, 0.783, 0.263, pi, '1-03', '#fafaf7', '#ce1426', 'medical')
      box(0, 2.273, 1.47, 1.27, 0.107, 0.086, white, 0.035)
    }
    lightbar(fire ? 2.416 : 2.403, fire ? 1.911 : 1.02)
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
  }
  const main = new T.Mesh(mergeGeometries(parts), bodyMat)
  main.castShadow = main.receiveShadow = true
  root.add(main)
  root.name = spec.name
  return root
}
