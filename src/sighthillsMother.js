import * as T from 'three'
import { box, cyl, mesh, PI, scene, solid, std, TAU, tree, vegetation } from './engine.js'
import { elevation } from './elevation.js'
import { evening } from './squareShow.js'
import { winter } from './season.js'
import { flank, landing, motherStone, plinth, stairs } from './sighthillsMotherPlan.js'
import { mother, square } from './sighthillsMotherSquare.js'
import { motherArmenia, refineStatue } from './sighthillsStatue.js'
import { stoneMesh } from './sighthillsStone.js'
import { joined, painted } from './sighthillsParts.js'
import { fire } from './tsitsernakaberd.js'

export { mother }

// Beaten copper, brown in the shade, grey green where the rain runs.
const bare = new T.Color(0x3d3a31),
  green = new T.Color(0x656755),
  pale = new T.Color(0x8d9074),
  tone = new T.Color()
function copperMesh({ pos, normal, open, index }) {
  const col = new Float32Array(pos.length)
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]],
      o = open[i / 3],
      streak = 0.5 + 0.5 * Math.sin(x * 5.1 + 2 * Math.sin(z * 3.7) + 0.6 * Math.sin(y * 1.3))
    tone.copy(bare).lerp(green, o)
    tone.lerp(pale, Math.max(0, normal[i + 1]) * 0.45 * o + 0.16 * streak * o)
    tone.multiplyScalar(0.55 + 0.45 * o).toArray(col, i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}
function copper() {
  const m = std(0xffffff, { vertexColors: true, metalness: 0.28, roughness: 0.62 })
  m.customProgramCacheKey = () => 'mother armenia'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { dusk: evening, winter })
    s.vertexShader = 'varying vec3 beaten; varying float beatenUp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n beaten=position; beatenUp=normal.y;')
    s.fragmentShader =
      'varying vec3 beaten; varying float beatenUp; uniform float dusk, winter;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            // Sheets of copper meet in level seams.
            float px=length(fwidth(beaten)), row=beaten.y/1.24, f=abs(fract(row)-.5)*1.24;
            float seam=(1.-smoothstep(.012,.012+max(px,.01),.62-f))*min(1.,.03/max(px,.001));
            float sheet=fract(sin(floor(row)*12.9898)*43758.5453);
            diffuseColor.rgb*=(1.+.09*(sheet-.5))*(1.-.3*seam);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.88),winter*.7*smoothstep(.55,.9,beatenUp));
          }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          // Floodlights stand on the crown of the tower.
          totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(1.,.95,.84)*(.72-.016*beaten.y)*(.55+.45*clamp(-beatenUp+.35,0.,1.));`,
        )
  }
  return m
}

// The coarse figure behind the fine one in the same buffers, 7 cm slimmer: it
// alone throws the shadow, at a quarter of the cost and without dark spots.
function withShade(fine, coarse) {
  const g = new T.BufferGeometry(),
    n = fine.attributes.position.count,
    thin = coarse.attributes.position.array.map((v, i) => v - 0.07 * coarse.attributes.normal.array[i])
  for (const key of ['position', 'normal', 'color']) {
    const a = fine.attributes[key].array,
      b = key === 'position' ? thin : coarse.attributes[key].array,
      all = new Float32Array(a.length + b.length)
    all.set(a)
    all.set(b, a.length)
    g.setAttribute(key, new T.BufferAttribute(all, 3))
  }
  g.setIndex([...fine.index.array, ...Array.from(coarse.index.array, (i) => i + n)])
  g.boundingSphere = fine.boundingSphere.clone()
  g.setDrawRange(0, fine.index.count)
  return g
}
// Down the slope half of the faces do, seen from the city a quarter.
function statue(surface) {
  const o = new T.LOD(),
    m = copper(),
    coarse = copperMesh(surface)
  function add(fine, from) {
    const g = fine ? withShade(fine, coarse) : coarse,
      figure = new T.Mesh(g, m)
    if (fine) {
      const n = fine.index.count
      figure.onBeforeShadow = () => g.setDrawRange(n, coarse.index.count)
      figure.onAfterShadow = figure.onBeforeRender = () => g.setDrawRange(0, n)
    }
    figure.castShadow = figure.receiveShadow = true
    o.addLevel(figure, from)
  }
  add(null, 230)
  o.position.y = plinth
  o.name = 'Mother Armenia'
  scene.add(o)
  return refineStatue((detail, surface) => add(copperMesh(surface), detail === 1 ? 0 : 72))
}

const at = (parts, geometry, tint, x, y, z, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
  parts.push(painted(geometry, tint).applyMatrix4(m))
}
const cube = (w, h, d) => new T.BoxGeometry(w, h, d)
// A tube along z, thin at the end.
const tube = (r, r2, l, n = 12) => new T.CylinderGeometry(r2, r, l, n).rotateX(PI / 2)
function wheel(parts, x, y, z, r, w, tint) {
  at(parts, new T.CylinderGeometry(r, r, w, 14).rotateZ(PI / 2), 0x25262a, x, y, z)
  at(parts, new T.CylinderGeometry(r * 0.62, r * 0.62, w + 0.03, 10).rotateZ(PI / 2), tint, x, y, z)
}
// The S-75 rocket on its launcher, as in the photographs: unpainted metal.
function rocket() {
  const p = [],
    shell = 0xa9adad,
    olive = 0x3b4238
  at(p, tube(0.34, 0.34, 2.6), shell, 0, 0, -3.6)
  at(p, tube(0.34, 0.25, 0.4), shell, 0, 0, -2.1)
  at(p, tube(0.27, 0.27, 6.2), shell, 0, 0, 1.2)
  at(p, tube(0.27, 0.02, 1.7), shell, 0, 0, 5.15)
  at(p, tube(0.3, 0.2, 0.5), 0x4c1c18, 0, 0, -5.1)
  const fin = (z, root, span, tip, back) => {
    const s = new T.Shape([new T.Vector2(0.2, 0), new T.Vector2(0.2, root), new T.Vector2(span, back + tip), new T.Vector2(span, back)])
    for (let i = 0; i < 4; i++) {
      const g = new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false })
      g.rotateX(PI / 2).rotateZ(PI / 4 + (i * PI) / 2)
      at(p, g, 0x979c9d, 0, 0, z)
    }
  }
  fin(-4.7, 1.7, 1.28, 0.7, -0.1)
  fin(-0.6, 1.5, 0.86, 0.5, 0)
  fin(-1.7, 0.6, 0.6, 0.3, 0)
  fin(3.9, 0.5, 0.5, 0.2, 0)
  const tilt = new T.Matrix4().makeRotationX(-0.72).setPosition(0, 3.05, -0.2)
  at(p, cube(0.5, 0.34, 6.2), olive, 0, -0.56, -1.2)
  for (const g of p) g.applyMatrix4(tilt)
  at(p, cube(1.7, 1.1, 2.6), olive, 0, 1.35, -0.6)
  at(p, new T.CylinderGeometry(1.15, 1.3, 0.5, 16), olive, 0, 0.6, -0.4)
  for (const s of [-1, 1]) {
    at(p, cube(0.3, 0.26, 6.4), 0x30362e, s * 1.1, 0.2, 0)
    at(p, cube(5.2, 0.22, 0.3), 0x30362e, 0, 0.18, s * 2.3)
    at(p, cube(0.14, 2.2, 0.14), 0x54594f, s * 0.5, 2.1, 1.1, 0.5)
  }
  at(p, cube(2.9, 1.7, 0.08), 0x363d33, 0, 1.15, -3.3, 0.5)
  return p
}
// A field gun of the war with its shield.
function gun() {
  const p = [],
    olive = 0x4a5138
  at(p, tube(0.1, 0.07, 3.2, 10), olive, 0, 1.2, 1.35, -0.12)
  at(p, tube(0.14, 0.14, 0.42, 10), olive, 0, 1.4, 2.95, -0.12)
  at(p, cube(0.34, 0.3, 1.5), olive, 0, 0.98, 0.2, -0.12)
  for (const s of [-1, 1]) {
    at(p, cube(0.8, 0.95, 0.03), olive, s * 0.5, 1.22, 0.42, -0.25, s * -0.1)
    wheel(p, s * 0.88, 0.52, 0.1, 0.52, 0.18, olive)
    at(p, cube(0.14, 0.16, 3), olive, s * 0.5, 0.36, -1.5, 0.12, s * -0.22)
  }
  return p
}
// A medium tank: sloping hull, round turret, five big wheels on each side.
function tank() {
  const p = [],
    olive = 0x414a34,
    side = new T.Shape([[-2.9, 0.5], [2.35, 0.5], [2.95, 0.95], [1.5, 1.72], [-2.5, 1.72], [-3.05, 1.1]].map(([x, y]) => new T.Vector2(x, y)))
  at(p, new T.ExtrudeGeometry(side, { depth: 2.0, bevelEnabled: false }).translate(0, 0, -1), olive, 0, 0, 0, 0, -PI / 2)
  at(p, new T.CylinderGeometry(0.78, 1.12, 0.78, 14).scale(1, 1, 1.22), olive, 0, 2.1, 0.35)
  at(p, new T.CylinderGeometry(0.3, 0.32, 0.24, 10), olive, 0.3, 2.6, 0.05)
  at(p, tube(0.09, 0.075, 3.3, 10), olive, 0, 2.12, 2.9, -0.03)
  at(p, cube(0.7, 0.5, 0.5), olive, 0, 2.12, 1.45)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) wheel(p, s * 1.22, 0.47, -2.05 + i * 1.02, 0.42, 0.34, 0x384030)
    at(p, cube(0.46, 0.07, 5.1), 0x26261f, s * 1.24, 0.06, 0)
    at(p, cube(0.46, 0.07, 5.4), 0x26261f, s * 1.24, 0.95, 0)
    for (const k of [-1, 1]) at(p, cube(0.46, 0.07, 1.05), 0x26261f, s * 1.24, 0.5, k * 2.82, k * -0.95)
    at(p, cube(0.5, 0.05, 5.6), olive, s * 1.24, 1.12, 0)
    at(p, new T.CylinderGeometry(0.2, 0.2, 1.1, 8).rotateX(PI / 2), olive, s * 1.18, 1.36, -1.2)
  }
  return p
}
function exhibits() {
  const all = []
  for (const [make, x, z, turn, w, d, h] of [
    [rocket, -33, 26, -0.35, 5.4, 8, 3],
    [gun, -30.5, 9, -0.5, 2.2, 4.6, 1.8],
    [gun, 32.5, 21, 0.45, 2.2, 4.6, 1.8],
    [tank, 33, 5, 0.6, 3.2, 6.4, 2.6],
  ]) {
    const m = new T.Matrix4().makeRotationY(turn).setPosition(x, 0.16, z)
    for (const g of make()) all.push(g.applyMatrix4(m))
    // Low plinths of concrete.
    box(0x8d8a84, x, 0.05, z, w + 1, 0.24, d + 1.2, null, 0, turn)
    solid(x, z, w + 0.8, d + 0.8, 0, h)
  }
  const m = std(0xffffff, { vertexColors: true, roughness: 0.62, metalness: 0.22 })
  const o = mesh(joined(all), m, 0, 0, 0, true)
  o.name = 'Rocket, guns and tank'
  o.userData.range = 420
}
// Tall posts with two floodlights each, on both sides of the square.
function lamps() {
  for (const [x, z] of [[-23, 25], [23, 25], [-24, -16], [24, -16]]) {
    cyl(0xb5b6b2, x, 4.1, z, 0.075, 8.2)
    box(0xb5b6b2, x, 8.05, z, 1.1, 0.09, 0.09)
    for (const s of [-1, 1]) box(0x232527, x + 0.4 * s, 8.35, z, 0.52, 0.42, 0.24, null, 0.35, x < 0 ? 2.2 : -2.2)
    solid(x, z, 0.3, 0.3, 0, 8)
  }
}
function planting() {
  const grow = (x, z, h, kind, y = -0.05) => {
    tree(x, y, z, h, kind, x * 1.7 + z, false)
    vegetation.at(-1).userData.site = mother.world(x, z)
  }
  // Roses along the front of the walls, low junipers at the corners of the base.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) grow(s * (11 + i * 1.9), 21.4, 0.9, 14)
    for (let i = 0; i < 3; i++) grow(s * 19.6, 14 - i * 9, 2.1 + 0.3 * i, 8)
    grow(s * 21.4, 34, 1.2, 13)
    grow(s * 17.2, 35.5, 1.1, 13)
  }
  for (const [x, z, h, kind] of [[-31, 44, 8.6, 9], [-36, 38, 7.4, 9], [38, 33, 7.8, 9], [-29, -26, 9.2, 3], [29, -27, 8.4, 3], [40, 12, 7, 9]]) grow(x, z, h, kind)
}
// Below the edge the hill falls towards the city: pines and lilac on both
// sides of the axis, low shrubs in the middle so that the view stays open.
function slope() {
  const h = elevation(mother.origin.x, mother.origin.z)
  for (const [x, z, high, kind] of [
    ...[-31, -25, -19, -12, 16, 20, 25, 31].map((x, i) => [x, 58 + (i % 3) * 3, 1.5 + (i % 2) * 0.5, 13]),
    ...[-27, -20, -14, 16, 21, 27].map((x, i) => [x, 69 + (i % 2) * 4, 1.3 + (i % 3) * 0.3, i % 2 ? 13 : 16]),
    [-33, 66, 8, 9], [-36, 78, 9.4, 9], [-22, 83, 7.5, 9], [29, 70, 8.2, 9], [26, 86, 8.8, 9],
  ]) {
    const p = mother.world(x, z)
    tree(x, elevation(p.x, p.z) - h - 0.1, z, high, kind, x + z, false)
    vegetation.at(-1).userData.site = p
  }
}
// Fire for the soldier without a name, on the axis below the stairs.
function flame() {
  fire(0.56, square.flame.z)
  solid(0, square.flame.z, 5, 5, 0, 0.5)
}
export function motherSquare(surface = motherArmenia(0)) {
  stoneMesh(motherStone(), 'Pedestal of Mother Armenia')
  const floor = stoneMesh(square.stone(), 'Square of Mother Armenia', false)
  floor.userData.range = 420
  const refine = statue(surface)
  exhibits()
  lamps()
  planting()
  slope()
  flame()
  // The steps are too high for the walker of this game: they stop him softly.
  solid(0, (stairs.front + 12) / 2, 2 * stairs.half, stairs.front - 12, 0, landing)
  for (const s of [-1, 1]) solid((s * (flank.from + flank.to)) / 2, (flank.front + flank.back) / 2, flank.to - flank.from, flank.front - flank.back, 0, flank.top)
  return refine
}
