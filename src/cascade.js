import { driftGLSL, iceGLSL } from './frozen.js'
import { inSummer, winter } from './season.js'
import { buildMonumentWalk } from './upperCascade.js'
import { travertine, divers, sunWall, monument } from './cascadeArt.js'
import * as T from 'three'
import {
  scene,
  withSeed,
  mat,
  box,
  orb,
  cyl,
  shade,
  solid,
  beginProp,
  endProp,
  tree,
  mesh,
  std,
  cone,
  clamp,
  PI,
  rnd,
  pick,
} from './engine.js'
import { flowerBed } from './sightcentreSquare.js'

import { levels, rise, run, summit } from './terrain.js'
export { levels, rise, run, summit, ground } from './terrain.js'
const jets = []
export function pool(x, y, z, w, d, num = 5, scale = 1) {
  box(mat.wall, x, y + 0.12, z, w, 0.26, d)
  solid(x, z, w, d, y, 0.46)
  for (const sign of [-1, 1]) {
    box(mat.wall, x + sign * (w / 2 - 0.15), y + 0.31, z, 0.3, 0.3, d)
    box(mat.wall, x, y + 0.31, z + sign * (d / 2 - 0.15), w, 0.3, 0.3)
  }
  box(mat.water, x, y + 0.345, z, w - 0.55, 0.07, d - 0.55)
  for (let i = 0; i < num; i++) {
    let a = (i - (num - 1) / 2) * Math.min((w - 1) / num, 1.35)
    jets.push([x + a, y + 0.38, z, scale * (i === (num - 1) / 2 ? 2.45 : 1.18), 0.14])
    cyl(mat.dark, x + a, y + 0.385, z, 0.074, 0.12)
  }
}
export const jetCount = () => jets.length
export function fountains(start = 0) {
  const points = [],
    params = [],
    fall = []
  for (const [x, y, z, h, w, end] of jets.slice(start)) {
    if (end) {
      // Horizontal streams leaving the bronze mouths accelerate under gravity.
      // The nozzle and its landing point share the same bath dimensions.
      const [u, v, d] = end
      const drop = y - v
      withSeed(7103 + Math.floor(z * 200 + x * 13), () => {
        for (let i = 0; i < Math.ceil(85 + drop * 23); i++) {
          points.push(x, y, z)
          params.push(drop, rnd(-w, w), rnd(-w, w), rnd())
          fall.push(u - x, d - z)
        }
        for (let i = 0; i < 31; i++) {
          points.push(u + rnd(-0.09, 0.09), v, d + rnd(-0.09, 0.09))
          params.push(rnd(0.04, 0.29), rnd(-0.12, 0.12), rnd(-0.12, 0.12), rnd())
          fall.push(0, 0)
        }
      })
    } else {
      for (let j = 0; j < 90; j++) {
        points.push(x, y, z)
        params.push(h * rnd(0.8, 1.12), rnd(-w, w), rnd(-w, w), rnd())
        fall.push(0, 0)
      }
    }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('fall', new T.Float32BufferAttribute(fall, 2))
  geo.setAttribute('jet', new T.Float32BufferAttribute(params, 4))
  let time = { value: 0 }
  const water = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float time;attribute vec4 jet;attribute vec2 fall;varying float a;varying float tint;
  void main(){
    bool stream=fall.y>0.;
    float u=fract(jet.w+time*(stream?2.215:1.107)/sqrt(jet.x));
    vec2 scatter=jet.yz*(.24+u*u);
    vec3 p=position+(stream?vec3(fall.x*u+scatter.x,-jet.x*u*u,fall.y*u+scatter.y):vec3(jet.y*u*3.,4.*jet.x*u*(1.-u),jet.z*u*3.));
    tint=stream ? .34+.66*fract(jet.w*57.) : .86;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((stream?108.:78.)/-mv.z,1.32,16.);
    a=clamp(119./-mv.z,0.,.74);
  }`,
    fragmentShader: `varying float a; varying float tint; void main(){gl_FragColor=vec4(mix(vec3(.14,.43,.53),vec3(1.),tint),a*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`,
  })
  const spray = new T.Points(geo, water)
  scene.add(inSummer(spray))
  mat.water.onBeforeCompile = (shader) => {
    shader.uniforms.time = time
    shader.uniforms.winter = winter
    shader.fragmentShader =
      'uniform float time, winter;\n' + driftGLSL +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>' + iceGLSL,
      ).replace(
        '#include <normal_fragment_maps>',
        `
  #include <normal_fragment_maps>
  vec3 wp=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
  normal+=(1.-winter)*(.095*sin(wp.zxx*17.+time*2.7)+.07*cos(wp.xxx*25.-time*3.));
  normal=normalize(normal);`,
      )
  }
  return (t) => {
    time.value = t
  }
}
// Beds of petunias on the terraces. "thick" thins out the wild patches of the story.
export function flowers(x, y, z, w, d, petal = 0xe52437, thick = 1) {
  if (thick === 1) {
    // This material turns white in winter, when the flowers are gone.
    box(mat.flowerBed, x, y + 0.02, z, w, 0.05, d, 0x4a3a2c)
    flowerBed([[x, z, w, d]], (a, b) => ({ x: a, y: y + 0.03, z: b }), 0.42, 0.33, 0.27)
    return
  }
  box(mat.grass, x, y + 0.025, z, w, 0.05, d, 0x738153)
  for (let i = 0; i < Math.min(168, w * d * 12 * thick); i++) {
    let a = x + rnd(-0.47, 0.47) * w,
      b = z + rnd(-0.47, 0.47) * d
    orb(
      mat.flowerBed,
      a,
      y + rnd(0.14, 0.25),
      b,
      0.41,
      0.32,
      0.37,
      pick([0x4d702b, 0x547728, 0x789241, 0x4f842e]),
      0,
      0,
      0,
      false,
    )
    orb(
      mat.flowerBed,
      a,
      y + rnd(0.22, 0.38),
      b,
      0.144,
      0.113,
      0.157,
      pick([petal, petal, petal, 0xff6459, 0xffb084]),
      0,
      0,
      0,
      false,
    )
  }
}
export function lamp(x, y, z, sign = 1) {
  beginProp()
  shade(x, y, z, 1.4, 1.25)
  cyl(mat.dark, x, y + 0.12, z, 0.23, 0.24)
  cyl(mat.dark, x, y + 0.6, z, 0.126, 1.15)
  cyl(mat.dark, x, y + 2.36, z, 0.066, 4.7)
  for (const h of [0.26, 1.12, 3.96, 4.55]) cyl(mat.gold, x, y + h, z, 0.14, 0.06)
  cyl(mat.dark, x + sign * 0.41, y + 4.42, z, 0.045, 0.96, 0, 0, PI / 2)
  cyl(mat.dark, x + sign * 0.34, y + 4.13, z, 0.032, 0.82, 0, 0, -sign * 0.91)
  cyl(mat.dark, x + sign * 0.83, y + 4.26, z, 0.05, 0.32)
  cone(mat.dark, x + sign * 0.83, y + 4.1, z, 0.32, 0.26)
  cyl(mat.bulb, x + sign * 0.83, y + 3.82, z, 0.172, 0.35)
  orb(mat.bulb, x + sign * 0.83, y + 3.68, z, 0.33, 0.21, 0.33)
  cyl(mat.dark, x + sign * 0.83, y + 3.64, z, 0.187, 0.055)
  orb(mat.gold, x, y + 4.77, z, 0.16)
  endProp(x, z, 0.25, 0.25, y, 4, 'lamp')
}
export function bench(x, y, z, sign) {
  beginProp()
  shade(x, y, z, 1.75, 3.1)
  for (const i of [-1, 1]) {
    box(mat.dark, x, y + 0.25, z + i * 0.85, 0.51, 0.43, 0.12)
    box(mat.dark, x + sign * 0.25, y + 0.61, z + i * 0.85, 0.07, 0.85, 0.09, null, 0, 0, -0.1 * sign)
  }
  for (let j = 0; j < 5; j++) box(0x995236, x + (j - 2) * 0.119, y + 0.5, z, 0.105, 0.07, 2.53)
  for (let j = 0; j < 3; j++)
    box(
      0x914527,
      x + sign * (0.22 + j * 0.02),
      y + 0.69 + j * 0.123,
      z,
      0.065,
      0.112,
      2.53,
      null,
      0,
      0,
      -0.16 * sign,
    )
  endProp(x, z, 0.66, 2.55, y, 1.03, 'bench')
}
const chalk = 0xe6d2ac
function nozzle(x, y, z, r) {
  cyl(mat.wall, x, y, z, r, 0.48, PI / 2)
  cyl(mat.bronze, x, y, z + 0.27, r * 0.49, 0.26, PI / 2)
  orb(mat.dark, x, y, z + 0.41, r * 0.66, r * 0.66, r * 0.57)
}
function shell(x, y, z, r, detail = false) {
  const shellM = std(0xebd6b5, { side: T.DoubleSide, roughness: 0.82 })
  const geometry = new T.RingGeometry(0.16, r, 36, 5, 0, PI)
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const d = Math.hypot(pos.getX(i), pos.getY(i))
    pos.setZ(i, 0.82 * (d / r) ** 1.5 + (i % 2 ? 0.052 : 0))
  }
  geometry.computeVertexNormals()
  mesh(geometry, shellM, x, y, z)
  mesh(new T.TorusGeometry(r, 0.112, 8, 40, PI), mat.wall, x, y, z + 0.814)
  for (let j = 0; j <= 16; j++) {
    let a = (j * PI) / 16
    const d = r * 0.51
    box(
      detail ? 0xffebca : 0xe0c69e,
      x + d * Math.cos(a),
      y + d * Math.sin(a),
      z + 0.39,
      detail ? 0.125 : 0.034,
      r,
      0.07,
      null,
      0,
      0,
      a - PI / 2,
      false,
    )
    // Lateral ribs follow the bowl radius.
    if (detail)
      orb(mat.wall, x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a), z + 0.72, 0.17, 0.17, 0.34)
  }
  nozzle(x, y + 0.1, z + 0.51, 0.5)
}
// The three repeated diamonds are visible from overhead and on the
// descent. Clip the collision shape to the diagonal coping in strips.
function terrace(y, z, i) {
  const a = PI / 4
  const stone = (side, h, w, tint) => box(mat.wall, 0, y + h, z, side, w, side, tint, 0, a)
  stone(10.25, 0.125, 0.25, 0xe2cfb0)
  stone(9.73, 0.292, 0.15, 0xf6e7cc)
  box(mat.water, 0, y + 0.396, z, 9.26, 0.086, 9.26, null, 0, a)
  for (let j = -9; j <= 9; j++) {
    const width = (7.33 - Math.abs(j) * 0.754) * 2
    solid(0, z + j * 0.754, width, 0.756, y, 0.56)
  }
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      box(mat.wall, 3.35 * s, y + 0.428, z + 3.35 * k, 9.77, 0.32, 0.37, null, 0, k * s * a)
      box(mat.wall, 3.35 * s, y + 0.593, z + 3.35 * k, 9.83, 0.064, 0.43, 0xfff4dd, 0, k * s * a)
      for (let j = 0; j < 4; j++) {
        const x = s * (j + 0.5) * 1.42,
          v = z + k * (5.68 - Math.abs(x))
        cyl(mat.bronze, x, y + 0.456, v, 0.091, 0.11)
        jets.push([x, y + 0.472, v, 1.43 - 0.36 * Math.sin((j * PI) / 3), 0.092])
      }
      // Paired rows step with the four triangular planting beds.
      for (let row = 0; row < 7; row++) {
        const w = 0.85 * row + 0.66
        const x = s * (7.66 - w * 0.5),
          v = z + k * (1.66 + row * 0.9)
        box(mat.grass, x, y + 0.14, v, w, 0.29, 0.94, 0x93bd62)
        for (let col = 0; col <= row; col++) {
          const u = s * (7.39 - col * 0.853)
          orb(mat.grass, u, y + 0.28, v, 0.93, 0.47, 0.81, 0x90c862)
          for (let b = -1; b <= 1; b++)
            orb(
              mat.plain,
              u + b * 0.239,
              y + 0.467 + 0.048 * Math.sin(col * 2 + b),
              v + 0.15 * Math.cos(row + b),
              0.216,
              0.18,
              0.196,
              (row + col + i) % 3 ? [0xd92328, 0xea4620, 0xe7293f][i] : 0xf5a421,
              0,
              0,
              0,
              false,
            )
        }
      }
    }
  // The lowest basin has a stepped checker of little stone islands.
  for (let j = -4; j <= 4; j++)
    for (let k = -4; k <= 4; k++) {
      const q = Math.abs(k) + Math.abs(j)
      if (q > 4) continue
      const height = 0.14 + 0.095 * (4 - q)
      box(
        travertine(),
        j * 1.09,
        y + 0.399 + height * 0.5,
        z + k * 1.09,
        0.963,
        height,
        0.963,
        q % 2 ? 0xe1cdb6 : 0xf8eed7,
      )
      cyl(mat.bronze, j * 1.09, y + 0.415 + height, z + k * 1.09, 0.085, 0.075)
      if ((j + k) % 2 === 0) jets.push([j * 1.09, y + 0.446 + height, z + k * 1.09, (5 - q) * 0.39, 0.081])
    }
}
function arcade(L, i) {
  let z = -L.end + 0.5,
    H = L.top - L.y
  const y = L.y
  // Recesses and overhangs cast the dark horizontal line under each cap.
  for (let j = -8; j <= 8; j++) {
    box(travertine(), j * 1.86, L.top - 0.38, z + 0.32, 1.845, 0.31, 0.66, j % 3 ? 0xf2dec2 : 0xe7cfb1)
    box(travertine(), j * 1.86, L.top - 0.13, z + 0.39, 1.855, 0.173, 0.88)
  }
  for (const k of [-1, 1]) {
    box(travertine(), k * 15.51, y + H / 2, z + 0.49, 0.894, H, 1.41)
    box(travertine(), k * 15.51, y + 0.27, z + 0.62, 1.18, 0.524, 1.69)
  }
  box(travertine(), 0, y + H / 2, z - 1.5, 32, H, 3)
  box(travertine(), 0, L.top - 0.1, z, 32, 0.25, 0.48)
  for (let sign of [-1, 1]) {
    let x = sign * 13.65
    box(mat.glass, x, y + 1.72, z + 0.03, 2.66, 3.45, 0.16)
    mesh(new T.CircleGeometry(1.33, 26, 0, PI), mat.glass, x, y + 3.45, z + 0.12)
    mesh(new T.TorusGeometry(1.42, 0.135, 7, 32, PI), travertine(), x, y + 3.45, z + 0.18)
    for (let j = -1; j <= 1; j++) box(mat.dark, x + j * 1.23, y + 1.7, z + 0.2, 0.08, 3.47, 0.1)
    for (let k = 0; k < 3; k++)
      box(travertine(), x, y + 0.09 + k * 0.17, z + 0.68 - k * 0.17, 3.25, 0.17, 1.24 - k * 0.34)
    shade(x, y, z + 0.9, 5, 2.1)
  }
  if (!i) {
    for (let row = 0; row < 3; row++) {
      const level = y + 4.98 - row * 2.08
      box(travertine(), 0, level - 0.15, z + 0.41 + row * 0.2, 23.12 - row * 4.56, 0.226, 1.52, 0xe5d1b4)
      box(0x987960, 0, level - 0.277, z + 1.126 + row * 0.2, 23.1 - row * 4.56, 0.052, 0.052)
      // The outer pair turn in towards the narrower pool.
      for (let j = 0; j < 5 - row; j++) {
        const x = (j - (4 - row) * 0.5) * 4.56
        jets.push([
          x,
          level + 0.1,
          z + 1.024 + row * 0.2,
          0,
          0.129,
          [x * 0.82, y + 0.39, z + 4.38 - row * 0.91],
        ])
      }
      let n = 5 - row
      for (let j = 0; j < n; j++)
        shell(
          (j - (n - 1) / 2) * 4.56,
          y + 4.98 - row * 2.08,
          z + 0.08 + row * 0.2,
          2.08,
          j === 3 && row === 1,
        )
    }
    pool(0, y, z + 3.49, 17.1, 3.98, 11, 0.75)
    for (const sign of [-1, 1]) flowers(sign * 10.25, y, z + 3.48, 2.4, 3)
  } else {
    sunWall(y, z, H)
    const r = Math.min(6.35, H * 0.407),
      centre = y + H * 0.515
    for (let j = 0; j <= 16; j += 2) {
      const a = (j * PI) / 16,
        x = r * Math.cos(a)
      jets.push([x, centre - r * Math.sin(a), z + 1.91, 0, 0.109, [x * 0.746, y + 0.39, z + 5.13]])
    }
    jets.push([0, centre, z + 1.84, 0, 0.192, [0, y + 0.39, z + 6.99]])
    pool(0, y, z + 5.8, 11, 4, 7)
    for (const sign of [-1, 1]) flowers(sign * 8, y, z + 5.7, 3.3, 4.2)
  }
}
export function cascade(mapped = false) {
  levels.forEach((L, i) => {
    const { s, end, count, y, top } = L,
      len = end - s,
      H = top - y,
      mid = -(end + s) * 0.5
    box(travertine(), 0, y - 0.33, mid, 32, 0.65, len + 0.04)
    box(travertine(), 0, top - 0.6, -end - 9, 50, 1.2, 18.1)
    box(mat.wall, 0, top - 6, -end - 9, 50, 10, 18)
    // Layered nosings cast a distinct horizontal shadow below each garden.
    box(0x927864, 0, top - 0.586, -end + 1.12, 31.91, 0.122, 0.222)
    box(travertine(), 0, top - 0.073, -end + 1.074, 32.24, 0.171, 0.537)
    for (const k of [-1, 1]) {
      box(travertine(), k * 12.18, top + 0.18, -end - 0.38, 6.36, 0.38, 0.68)
      box(0x94806c, k * 12.18, top + 0.375, -end - 0.38, 6.45, 0.074, 0.723)
      box(travertine(), k * 12.18, top + 0.455, -end - 0.38, 6.58, 0.126, 0.837)
      solid(k * 12.18, -end - 0.38, 6.37, 0.68, top, 0.53)
    }

    solid(0, 0.275 - end, 32, 0.55, y, H - 0.12).ledge = true
    arcade(L, i)
    if (i)
      for (const k of [-1, 1]) {
        // Curbed lawns along the arcade walls leave the walking line open.
        const length = len - 14
        const z = mid + 3
        box(mat.grass, k * 13.3, y + 0.06, z, 4.55, 0.128, length, 0xc4f09a)
        for (const n of [11.13, 15.5]) box(travertine(), k * n, y + 0.093, z, 0.166, 0.194, length)
        // People may cross the lawn, cars would drive through its hedges.
        if (mapped) solid(k * 13.315, z, 4.55, length, y, 0.5).carsOnly = true
        for (let j = 0; j < 7; j++) {
          const a = z + length * (j / 7 - 0.423)
          box(mat.grass, k * 13.18, y + 0.286, a, 3.25, 0.42, 0.466, 0x8fc765)
          for (const s of [-1, 1])
            box(mat.grass, k * 13.24 + s * 1.16, y + 0.248, a + 0.468, 0.41, 0.41, 1.257, 0x86c06c)
        }
        for (const j of [0.31, 0.5, 0.69]) {
          const a = -s - j * len
          shade(k * 13.78, y + 0.155, a, 3.88, 3.81)
          cyl(0x74573d, k * 13.89, y + 0.964, a, 0.132, 1.86)
          for (let d = 0; d < 4; d++)
            orb(
              mat.grass,
              k * 13.89,
              y + 1.89 + 0.825 * d,
              a,
              1.44 - 0.23 * d,
              1.757,
              1.41 - 0.23 * d,
              0x7aa852,
            )
          solid(k * 13.89, a, 0.42, 0.42, y, 3.7)
        }
      }
    for (const sign of [-1, 1]) {
      let x = sign * 20.45
      for (let j = 0; j < count; j++) {
        const h = y + rise * (j + 1),
          z = -s - (j + 0.5) * run
        box(travertine(), x, h - 0.26, z, 8.5, 0.52, run + 0.002, 0xfffcf5)
        box(0xc5a585, x, h - 0.023, z + run * 0.5, 8.53, 0.046, 0.043, null, 0, 0, 0, false)
      }
      for (const xx of [16.05, 24.82]) {
        const theta = Math.atan2(H, len)
        box(mat.wall, sign * xx, y + H * 0.5 + 0.45, mid, 0.52, 0.94, Math.hypot(H, len) + 0.08, null, theta)
        box(mat.wall, sign * xx, y + H * 0.5 + 0.922, mid, 0.66, 0.15, Math.hypot(H, len) + 0.1, null, theta)
        solid(sign * xx, mid, 0.56, len, y, H + 1).rail = L
        for (let j = 0; j < count; j += 4) {
          let steps = Math.min(count - j, 4)
          let h = (j + 0.6 * steps) * rise
          box(
            travertine(),
            xx * sign,
            y + h / 2 - 0.32,
            -s - run * (j + steps * 0.5),
            0.5,
            h + 1.1,
            steps * run + 0.002,
          )
        }
      }
      for (let j = 0; j < count; j += 9) {
        // Transverse grass strips on the retaining ledges. Match the steps
        // exactly at both ends and leave both playable flights unchanged.
        const n = Math.min(count - j, 9),
          z = -s - (j + n * 0.5) * run,
          h = y + (j + n) * rise
        const left = sign * 25.09,
          width = 4.15 + (i > 0 ? 0.57 : 0)
        box(travertine(), left + sign * width * 0.5, h - 0.65, z, width, 1.62, n * run - 0.01, 0xd4b896)
        // The hillside beside the stairs is lower than the ledges in places.
        if (mapped) solid(left + sign * width * 0.5, z, width, n * run, y, h + 0.64 - y)
        box(
          mat.grass,
          left + sign * width * 0.5,
          h + 0.215,
          z,
          width - 0.28,
          0.157,
          n * run - 0.258,
          0xc0e286,
        )
        for (const u of [-1, 1])
          box(
            travertine(),
            left + sign * width * 0.5,
            h + 0.261,
            z + u * ((n * run) / 2 - 0.097),
            width,
            0.247,
            0.175,
          )
        box(mat.grass, left + sign * width * 0.5, h + 0.454, z, width - 0.41, 0.372, n * run - 0.42, 0x93bd62)
        for (let d = 0; d < 9; d++) {
          const f = Math.sin(j * 37 + sign + d * 2.73)
          orb(
            mat.grass,
            left + sign * (0.51 + (d * (width - 0.99)) / 8),
            h + 0.618 + 0.127 * f,
            z + 0.25 * f,
            0.951,
            0.507 + 0.173 * f,
            n * run * 0.71,
            0x98cc60,
            0,
            0,
            0,
            false,
          )
        }
      }
      lamp(sign * 23.7, top, -end - 3, -sign)
      if (!mapped || i < 4 || sign > 0) bench(sign * 22.5, top, -end - 9, sign)
      flowers(sign * 12, top, -end - 9, 4.5, 6, i % 2 ? 0xffbb19 : 0xe22f3f)
      if (!mapped) tree(sign * 31, top - 1, -end - 9, rnd(5, 8), 2)
      if (i > 0) lamp(sign * 23.57, top, -end - 15, sign)
    }
    if (i < 4) {
      if (i < 3) terrace(top, -end - 9, i)
      else divers(top, -end - 9)
    }
  })
  if (mapped) {
    // Close the terrace cross-sections down to street level, leaving the
    // east and west access streets outside the retaining walls.
    for (const { s, end, top, y } of levels) {
      if (y) box(mat.wall, 0, y / 2 - 0.32, -(s + end) / 2, 50, y, end - s + 0.04)
      for (const sign of [-1, 1]) {
        for (let step = s; step < end; step += 2) {
          const length = Math.min(2, end - step)
          const height = y + ((step + length / 2 - s) * rise) / run
          box(
            mat.wall,
            sign * 26.46,
            height / 2 - 0.33,
            -step - length / 2,
            3.6,
            height + 0.65,
            length + 0.02,
            0xbba084,
          )
        }
        if (sign > 0 || end < 283) {
          box(mat.wall, sign * 25, top / 2, -end - 9, 1.1, top + 1.5, 18)
          solid(sign * 25, -end - 9, 1.1, 18, 0, top + 0.75)
        }
      }
      box(mat.wall, 0, top / 2 - 0.75, -end - 9, 50, top, 18)
    }
    // For cars only: one that flies down the stairs must not come down in the planters. People
    // may climb out to the hillside.
    for (const sign of [-1, 1]) solid(sign * 25.24, -142, 0.5, 284, 0, summit + 2).carsOnly = true
    buildMonumentWalk()
  } else {
    for (const k of [-1, 1]) {
      box(mat.slope, k * 99, 25, -151, 148, 34, 334, null, Math.atan(summit / 302))
      for (let i = 0; i < 98; i++) {
        const z = -rnd(4, 316),
          x = k * rnd(31, 94)
        tree(x, -z * 0.295 - 3, z, rnd(6, 18), pick([2, 2, 3, 1]))
      }
      for (let i = 0; i < 12; i++) {
        const z = -i * 24 - 12,
          x = k * rnd(53, 74),
          h = rnd(13, 20)
        box(mat.wall, x, -z * 0.29 + h * 0.5 - 3, z, 18, h, 17, pick([0xf2ccc3, 0xe7ad88, 0xffffe8]))
        box(0x825b47, x, -z * 0.29 + h - 3, z, 18.78, 0.6, 17.8)
        for (let j = 0; j < 4; j++)
          for (let l = 0; l < 4; l++) {
            let Y = -z * 0.29 - 1.17 + l * 2.75
            for (let dir of [1, -1]) {
              box(mat.glass, x - 6 + j * 4, Y, z + dir * 8.5, 1.68, 1.66, 0.26)
              box(mat.glass, x - 9 * k, Y, z + j * 4 - 6, 0.3, 1.79, 1.89)
              box(0xc4a28b, x - 9 * k, Y - 0.9, z + j * 4 - 6, 0.57, 0.14, 2.11)
            }
          }
      }
    }
    box(mat.wall, 0, summit - 1, -336, 160, 2, 69)
  }
  if (!mapped) monument(summit)
}
