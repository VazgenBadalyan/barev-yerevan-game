import * as T from 'three'
import { kievyan, deckY, halfLength, piers } from './kievyanPlan.js'
import { box, cyl, mesh, mat, orb, PI } from './engine.js'
import { Stone, masonry } from './stonework.js'

const concrete = 0xaf9c83,
  light = 0xc4b39a,
  iron = 0x463e38
const sides = [-1, 1]
// Four separate concrete ribs, with an open space between the arch and
// the deck. The piers land outside the three lower road corridors.
function viaduct() {
  const b = new Stone(masonry(), false, 0, (x, z) => ({ x, z }))
  const f = b.frame(0, 0),
    length = 2 * halfLength
  const underside = (x) => -3.79 - 38.44 * (x / 69.2) ** 2
  const positions = [-9.66, -3.24, 3.24, 9.66]
  for (const z of positions) {
    const p = (x, h, d) => [x, underside(x) + h, z + d]
    for (let i = 0; i < 92; i++) {
      const l = ((i - 46) * 69.2) / 46,
        r = ((i - 45) * 69.2) / 46
      for (let s of sides) {
        const d = s * 0.972
        f.quad([p(l, 0, d), p(r, 0, d), p(r, 2.596, d), p(l, 2.596, d)], 21, i % 5 ? concrete : 0xab9883)
      }
      for (const y of [0, 2.596])
        f.quad([p(l, y, -0.972), p(r, y, -0.972), p(r, y, 0.972), p(l, y, 0.972)], 21, y ? light : 0x746857)
    }
    for (let j = -6; j <= 6; j++) {
      const x = j * 10.56,
        y = underside(x) + 1.916
      if (y < -2.26) box(light, x, (y - 1.32) / 2, z, 0.94, -y - 1.32, 1.218)
    }
    box(concrete, 0, -1.246, z, length, 1.594, 1.434)
  }
  for (let x of piers) {
    const depth = Math.abs(x) === 70 ? 45 : Math.abs(x) === 81 ? 35 : Math.abs(x) === 100 ? 21 : 9
    for (const z of positions) box(concrete, x, -depth / 2, z, 2.26, depth, 2.71)
    box(0xb4a087, x, -2.026, 0, 3.091, 1.241, 23.122)
    box(0x826d5e, x, -depth + 1.15, 0, 3.702, 3.227, 23.413)
    if (depth >= 35) box(concrete, x, -18.604, 0, 1.792, 1.37, 21.116)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 10.56
    box(0x8e7f6c, x, underside(x) + 1.365, 0, 0.928, 1.067, 19.33)
    box(concrete, x, -2.468, 0, 1.341, 1.597, 21.852)
  }
  b.finish('Կիևյան կամուրջ')
  box(concrete, 0, -0.674, 0, length, 1.144, 26.12)
  box(mat.road, 0, -0.111, 0, length, 0.222, 20.61, 0xe2e3e8)
  for (let s of sides) {
    const z = 12.824 * s
    box(mat.floor, 0, -0.083, 11.669 * s, length, 0.351, 2.729, 0xe0d9cd)
    box(0x756659, 0, -0.637, z, length, 0.25, 0.83)
    box(0xf4e8d1, 0, 0.013, 0.143 * s, length, 0.019, 0.112)
    box(0xf4e8d1, 0, 0.013, 10.032 * s, length, 0.019, 0.136)
    for (let k = -22; k <= 22; k++)
      for (let d of [3.41, 6.809]) box(0xeee2d1, k * 6, 0.013, s * d, 3, 0.015, 0.124, null, 0, 0, 0, false)
    const n = 68,
      w = length / n
    for (let j = 0; j <= n; j++) {
      const x = w * (j - n / 2)
      box(iron, x, 0.633, z, 0.17, 1.327, 0.223)
      box(iron, x, 1.289, z, 0.289, 0.124, 0.291)
      if (j < n) {
        for (let y of [0.283, 1.099, 1.229]) box(iron, x + w * 0.5, y, z, w, 0.073, 0.093)
        for (let l = 1; l < 16; l++)
          box(iron, x + (w * l) / 16, 0.684, z, 0.039, 0.829, 0.054, null, 0, 0, 0, false)
        for (let l = 0; l < 4; l++)
          for (let k of sides)
            box(
              iron,
              x + (w * (l + 0.5)) / 4 + 0.21 * k,
              0.663,
              z,
              0.055,
              0.92,
              0.044,
              null,
              0,
              0,
              k * 0.517,
              false,
            )
      }
      if (j % 6 !== 1) continue
      const a = z - s * 0.35
      box(light, x, 0.409, a, 0.592, 0.744, 0.584)
      cyl(iron, x, 5.215, a, 0.104, 9.785)
      for (const k of sides) {
        box(iron, x + k * 0.789, 8.578, a, 2.152, 0.109, 0.122, null, 0, 0, k * 0.38)
        box(iron, x + k * 1.614, 8.951, a, 0.823, 0.139, 0.321)
        orb(mat.bulb, x + k * 1.614, 8.854, a, 0.673, 0.18, 0.29)
      }
    }
  }
}
// A narrow stretch of the Hrazdan between the service lane and the east
// bank. The surface tapers under the rock at both ends of the crossing.
function river(clock) {
  const bed = new T.PlaneGeometry(1, 1, 1, 54),
    p = bed.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5,
      z = t * 139 - 66
    const x =
      z < -31.81
        ? -2.17 - 0.187 * (z + 31.81)
        : z < 38.02
          ? -2.17 - 0.0437 * (z + 31.81)
          : -5.22 + 0.03 * (z - 38.02)
    const w = 6.1 * Math.min(t * 9, (1 - t) * 9, 1)
    p.setXYZ(i, x + p.getX(i) * w, -58.14, z)
  }
  bed.computeVertexNormals()
  const water = new T.ShaderMaterial({
    uniforms: { clock },
    side: T.DoubleSide,
    vertexShader: `varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;uniform float clock;void main(){
    float a=p.y-clock*1.64;
    float u=sin(8.*a+2.*sin(p.x*4.+p.y))+sin(12.4*a+sin(a*4.6+p.x*6.));
    gl_FragColor=vec4(vec3(.167,.348,.337)+vec3(.26,.31,.36)*pow(.51+.24*u,7.),1.);
  }`,
  })
  mesh(bed, water, 0, 0, 0, false)
}
export function makeKievyan(build) {
  const clock = { value: 0 }
  const deck = build(
    kievyan,
    'Կիևյան կամուրջ',
    () => {
      viaduct()
      river(clock)
    },
    deckY,
  )
  return (p, t) => {
    clock.value = t
    deck.visible = Math.hypot(p.x - deck.position.x, p.z - deck.position.z) < 825
  }
}
