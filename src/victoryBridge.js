import { frame } from './sites.js'
import * as T from 'three'
import { victory, arches, halfDeck, shore, slope, stepDepth, stepCount, stepRise } from './gorgePlan.js'
import { box, cyl, mesh, mat, orb, std, PI, tree, vegetation } from './engine.js'
import { Stone, masonry } from './stonework.js'
import { elevation } from './elevation.js'
const sides = [-1, 1],
  ash = 0x766d66,
  rim = 0xb89d85,
  iron = 0x3a3e41
const frameStone = () => new Stone(masonry(), false, 0, (x, z) => ({ x, z }))

// Each ring has a real curved soffit, two facing courses and a recessed
// web above it. The roads pass through the openings, below the railings.
function bridge() {
  const b = frameStone(),
    f = b.frame(0, 0)
  const edge = halfDeck - 0.52
  for (const [x, r, h] of arches) {
    const n = r > 12 ? 42 : 24,
      spring = -2.37 - h
    const at = (k, y, z) => [
      x + (r + y) * Math.cos((PI * k) / n),
      spring + (h + y) * Math.sin((PI * k) / n),
      z,
    ]
    for (let i = 0; i < n; i++) {
      const a = at(i, 0, -edge),
        d = at(i + 1, 0, -edge)
      f.quad([a, d, at(i + 1, 0, edge), at(i, 0, edge)], 1, 0x675c55)
      for (const s of sides) {
        const k = edge * s,
          front = k + 0.134 * s
        const p = at(i, 0, k),
          q = at(i + 1, 0, k)
        f.quad([p, [p[0], -0.85, k], [q[0], -0.85, k], q], 1, ash, null, 0.88)
        const c = at(i + 0.019, 0.08, front),
          e = at(i + 0.981, 0.08, front)
        f.quad(
          [c, e, at(i + 0.981, 0.96, front), at(i + 0.019, 0.96, front)],
          1,
          i % 3 === 1 ? 0xa9937e : rim,
        )
        f.quad([p, q, e, c], 1, 0x766656)
      }
    }
    if (r > 12)
      for (const s of sides)
        for (const dir of sides)
          for (let i = 0; i < 3; i++) {
            const u = x + dir * (r - 1.39 - 1.59 * i)
            const lo = spring + h * Math.sqrt(1 - ((u - x) / r) ** 2) + 1.71
            if (lo > -3.05) continue
            box(0x413b39, u, (lo - 2.02) * 0.5, s * (edge + 0.025), 1.05, -lo - 2.02, 0.071)
            cyl(0x413b39, u, -2.025, s * (edge + 0.025), 0.52, 0.075, PI / 2)
          }
  }
  for (let i = 0; i <= arches.length; i++) {
    const l = i ? arches[i - 1][0] + arches[i - 1][1] : -95,
      r = i < arches.length ? arches[i][0] - arches[i][1] : 95
    const w = r - l,
      x = (l + r) * 0.5
    box(mat.wall, x, -17.5, 0, w, 33, edge * 2, 0x746961)
    for (const s of sides) {
      f.panel(x, -33, -0.86, s * (edge + 0.02), w + 0.056, 0x847469, 1)
      if (i >= 2 && i <= 5) {
        const base = i === 2 || i === 5 ? -13.68 : -21.96
        box(mat.wall, x, (base - 32) / 2, s * edge, w + 0.72, base + 32, 1.15, 0x726961)
        box(mat.wall, x, base, s * edge, w + 1.05, 0.548, 1.724, 0x988371)
        for (let j = -1; j <= 1; j++) {
          const u = x + j * w * 0.256
          box(mat.wall, u, (base - 1) / 2, s * (edge + 0.285), w * 0.19, -base - 1, 0.78, 0x978374)
          box(rim, u, -1.32, s * (edge + 0.29), w * 0.24, 0.53, 1.102)
        }
      }
    }
  }
  b.finish('Հաղթանակի կամուրջ · seven spans')
  box(ash, 0, -0.798, 0, 190, 1.18, 2 * halfDeck)
  box(mat.road, 0, -0.11, 0, 190, 0.221, 21.69, 0xe3e6eb)
  for (const s of sides) {
    box(mat.floor, 0, -0.083, s * 12.655, 190, 0.344, 3.617, 0xe1ddd5)
    box(rim, 0, -0.424, s * halfDeck, 190, 0.474, 0.695)
    box(0x584d4b, 0, -0.918, s * halfDeck, 190, 0.256, 0.305)
    box(0xfff3c8, 0, 0.014, s * 0.137, 189, 0.018, 0.098)
    box(0xf7e6cb, 0, 0.014, s * 10.58, 189, 0.018, 0.144)
    for (const lane of [3.54, 7.06])
      for (let i = -15; i <= 15; i++) box(0xeee8db, i * 6, 0.014, s * lane, 3.27, 0.016, 0.151)
    const z = s * (halfDeck - 0.26)
    for (let j = -18; j <= 18; j++) {
      const x = 5.17 * j
      box(mat.wall, x, 0.632, z, 0.577, 1.126, 0.588, 0x987f70)
      box(0x8c786b, x, 1.226, z, 0.674, 0.136, 0.68)
      if (j < 18) {
        for (let i = 1; i < 16; i++) box(iron, x + i * 0.322, 0.677, z, 0.035, 0.756, 0.057)
        for (const y of [0.323, 0.983, 1.107]) box(iron, x + 2.585, y, z, 5.17, 0.069, 0.079)
        for (let i = 1; i < 5; i++)
          for (const k of sides)
            box(iron, x + i * 0.969 + 0.16, 0.644, z, 0.035, 0.78, 0.044, null, 0, 0, k * 0.51)
      }
      if (j % 4) continue
      const lampZ = z - 0.434 * s
      cyl(iron, x, 4.432, lampZ, 0.081, 8.81)
      cyl(0x63605b, x, 0.548, lampZ, 0.172, 1.045)
      for (const d of [-1, 1]) {
        const dx = d * 1.23
        box(iron, x + dx * 0.53, 8.924, lampZ, 1.62, 0.071, 0.093, null, 0, 0, 0.339 * d)
        box(0x564e45, x + dx, 9.121, lampZ, 0.58, 0.152, 0.274)
        orb(mat.bulb, x + dx, 9.026, lampZ, 0.513, 0.11, 0.221)
      }
    }
  }
}

function waterway(clock) {
  const pos = [],
    uv = [],
    faces = []
  for (let i = 0; i < shore.length; i++) {
    const p = shore[i]
    for (const s of sides) {
      const w = p.w * 1.1
      pos.push(
        p.x - victory.origin.x - s * w * Math.sin(p.angle),
        p.y + 0.437,
        p.z - victory.origin.z + s * w * Math.cos(p.angle),
      )
      uv.push(s, i * 0.34)
    }
    if (!i) continue
    const j = i * 2
    faces.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const water = std(0x4c9289, { roughness: 0.257, metalness: 0.27, side: T.DoubleSide })
  water.onBeforeCompile = (shader) => {
    shader.uniforms.flow = clock
    shader.vertexShader =
      'varying vec2 current;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncurrent=uv;')
    shader.fragmentShader =
      'varying vec2 current; uniform float flow;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   float x=current.x, v=current.y;
   float r=sin(47.*v-4.*flow+sin(17.*x+v*8.1)+.91*cos(24.*x));
   float t=sin(v*22.-flow*1.9+sin(9.*x-flow)+sin(11.*v+6.*x));
   diffuseColor.rgb *= (.8+.123*t+.108*r);
   diffuseColor.rgb += vec3(.42,.53,.57)*smoothstep(1.56,2.,r+t);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.38,.275),smoothstep(.67,1.,abs(x)));
   `,
      )
  }
  mesh(geo, water, 0, 0, 0, false).name = 'Հրազդան'
  // Rocks interrupt the margins. Large willow and plane crowns frame the
  // view, with openings kept along the two roads beneath the deck.
  for (const [i, p] of shore.entries()) {
    if (p.w < 2) continue
    const s = i % 2 ? 1 : -1
    const point = (d) => [p.x - s * d * Math.sin(p.angle), p.z + s * d * Math.cos(p.angle)]
    const [x, z] = point(p.w + 0.13 * Math.sin(i * 2))
    const h = 0.47 + 0.25 * Math.sin(i * 0.812)
    orb(
      i % 3 ? 0x827866 : 0x726756,
      x - victory.origin.x,
      p.y + 0.34,
      z - victory.origin.z,
      1.8,
      h * 1.81,
      2.66,
      null,
      0,
      i * 2.43,
    )
    if (i % 3 !== 0) continue
    const [a, c] = point(p.w + 3 + 0.85 * Math.cos(31 * i))
    const q = victory.local(a, c)
    if (Math.abs(q.z) < 21) continue
    const y = elevation(a, c)
    if (i % 6 === 0 || i % 9 === 0) {
      tree(
        a - victory.origin.x,
        y - 0.25,
        c - victory.origin.z,
        9.32 + 2.302 * Math.sin(i),
        i % 4 === 2 ? 2 : 1,
        i * 2.4,
      )
      vegetation.at(-1).userData.site = { x: a, z: c }
    } else
      orb(i % 5 ? 0x4d632a : 0x6d8134, a - victory.origin.x, y + 0.369, c - victory.origin.z, 2.88, 2.44, 2.4)
  }
}

function flights() {
  for (const s of sides)
    for (let i = 0; i < stepCount - 3; i++) {
      const y = stepRise * (i + 1) + 0.168,
        z = -stepDepth * (i + 0.5)
      box(mat.floor, s * 5.21, y - 0.259, z, 3.42, 0.518, stepDepth + 0.014, 0xbcad97)
      for (const d of sides) box(ash, s * 5.21 + 1.76 * d, y - 0.14, z, 0.205, 0.526, stepDepth + 0.012)
    }
  for (let k = 0; k < 8; k++) {
    const y = (k + 1) * stepRise * 12,
      z = -12 * stepDepth * (k + 1)
    box(mat.wall, 0, y - 0.796, z, 6.84, 2.16, 0.376, 0xc7baa7)
    box(mat.grass, 0, y - 0.829, z + 3.745, 6.73, 2.24, 7.138)
    for (const x of [-2.62, 0, 2.62]) {
      orb(0x415825, x, y + 0.679, z + 1.45, 0.84, 1.056, 0.84)
      orb(0x58803c, x, y + 1.04, z + 1.45, 0.673, 1.326, 0.676)
    }
  }
  for (const s of sides)
    for (let i = 0; i < 9; i++) {
      const x = (10 + (i % 3) * 4.74) * s,
        z = -2.8 - i * 7.99
      const p = slope.world(x, z)
      tree(x, elevation(p.x, p.z), z, 6.7 + 2.21 * Math.sin(i * 1.332), i % 4 ? 1 : 2, i * 1.2)
      vegetation.at(-1).userData.site = p
    }
}

export function victoryBridge(build) {
  const clock = { value: 0 }
  const deck = build(victory, 'Հաղթանակի կամուրջ', bridge, 0)
  const stream = build(frame(victory.origin.x, victory.origin.z, 0), 'Հրազդան', () => waterway(clock), 0)
  const steps = build(slope, 'Արարատ', flights, 0)
  return (p, t) => {
    clock.value = t
    const d = Math.hypot(p.x - deck.position.x, p.z - deck.position.z)
    deck.visible = d < 620
    stream.visible = d < 737
    steps.visible = Math.hypot(p.x - steps.position.x, p.z - steps.position.z) < 465
  }
}
