import * as T from 'three'
import { std } from './engine.js'
import { elevation } from './elevation.js'
import { groundNoise } from './groundNoise.js'
import { wind } from './foliage.js'
import { winter } from './season.js'
import { bankPlan, rockWalls } from './bankPlan.js'
import { bindCover, coverGLSL } from './groundCover.js'
import { shineWater, waterGLSL } from './waterCover.js'

// Stones and reeds along the Hrazdan and the lakes. In photos of the gorge grey
// brown blocks lie along the whole bank and in the stream, and reeds stand in
// groups where the water is slow. One draw call for the stones and one for the
// reeds of a tile, both only near the player.
const reach = 240
const chance = (n) => {
  const x = Math.sin(n * 78.233 + 1.71) * 43758.5453
  return x - Math.floor(x)
}

let kit
function shapes() {
  if (kit) return kit
  const stone = new T.IcosahedronGeometry(1, 1),
    at = stone.attributes.position,
    v = new T.Vector3()
  for (let k = 0; k < at.count; k++) {
    v.fromBufferAttribute(at, k)
    const bump = 0.8 + 0.42 * chance(Math.round(v.x * 50) + Math.round(v.y * 50) * 7.3 + Math.round(v.z * 50) * 3.1)
    at.setXYZ(k, v.x * bump * 1.18, Math.max(-0.45, v.y * bump * 0.72), v.z * bump * 0.92)
  }
  stone.computeVertexNormals()
  const rock = std(0xffffff, { roughness: 0.93, flatShading: true })
  rock.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { groundNoise: { value: groundNoise() }, winter })
    s.vertexShader = 'varying vec4 rockAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n rockAt=vec4((instanceMatrix*vec4(position,1.)).xyz,position.y);')
    s.fragmentShader =
      'varying vec4 rockAt; uniform sampler2D groundNoise; uniform float winter;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec4 fine=texture2D(groundNoise,rockAt.xz*1.3+rockAt.y*.9), wide=texture2D(groundNoise,rockAt.zy*.4+rockAt.x*.31);
        diffuseColor.rgb*=(.62+.34*fine.r+.42*wide.g)*mix(vec3(1.),vec3(1.04,1.05,.86),wide.a);
        // Wet and dark at the foot, dusty on top, snow in winter.
        diffuseColor.rgb*=.44+.60*smoothstep(-.12,.30,rockAt.w);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.78,.88),winter*smoothstep(.28,.5,rockAt.w)*.9);`,
      )
  }
  // Blades in a tuft, narrow at the tip, and two brown heads.
  const pos = [],
    col = []
  for (let k = 0; k < 26; k++) {
    const turn = chance(k + 0.3) * 6.28,
      r = 0.34 * Math.sqrt(chance(k + 5.1)),
      lean = 0.12 + 0.3 * chance(k + 9.7),
      h = 0.62 + 0.38 * chance(k + 2.9),
      w = 0.011 + 0.007 * chance(k + 4.4)
    const x = Math.cos(turn * 3) * r,
      z = Math.sin(turn * 3) * r,
      cx = Math.cos(turn),
      cz = Math.sin(turn)
    const point = (t, side) => [x + cx * lean * t * t - cz * side * w * (1 - 0.8 * t), h * t, z + cz * lean * t * t + cx * side * w * (1 - 0.8 * t)]
    const shade = (t) => [0.095 + 0.17 * t, 0.115 + 0.155 * t, 0.042 + 0.06 * t]
    for (const [t0, t1] of [[0, 0.55], [0.55, 1]])
      for (const [t, side] of [[t0, -1], [t0, 1], [t1, 1], [t0, -1], [t1, 1], [t1, -1]]) {
        pos.push(...point(t, side))
        col.push(...shade(t))
      }
    if (k % 7 === 3)
      for (const [t, side] of [[0.8, -1], [0.8, 1], [0.97, 1], [0.8, -1], [0.97, 1], [0.97, -1]]) {
        const [a, b, c] = point(t, 0)
        pos.push(a - cz * side * 0.014, b + 0.05, c + cx * side * 0.014)
        col.push(0.11, 0.06, 0.03)
      }
  }
  const tuft = new T.BufferGeometry()
  tuft.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  tuft.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  tuft.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, k) => [0.2, 0.95, 0.2][k % 3]), 3))
  const reed = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  reed.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { reedTime: wind, winter })
    s.vertexShader = 'uniform float reedTime;\n' + s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      float sway=sin(reedTime*1.3+root.x*.31+root.z*.23)+.4*sin(reedTime*3.1+root.x*1.7);
      transformed.xz+=vec2(.055,.03)*sway*position.y*position.y;`,
    )
    s.fragmentShader = 'uniform float winter;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.27,.15)*(.5+3.*diffuseColor.g),winter*.85);')
  }
  return (kit = { stone, rock, tuft, reed })
}

// Water for the bridge that brings a piece of the river with it. The u of the
// mesh runs from -1 at one bank to 1 at the other.
export function streamMaterial() {
  const m = std(0xffffff, { roughness: 0.9, side: T.DoubleSide })
  m.customProgramCacheKey = () => 'stream'
  m.onBeforeCompile = (s) => {
    bindCover(s, 0, 0)
    s.vertexShader =
      'varying vec3 current;\n' +
      s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n current=vec3((modelMatrix*vec4(position,1.)).xz,uv.x);`)
    s.fragmentShader =
      'varying vec3 current;\n' + coverGLSL + waterGLSL +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `waterShare=1.;
        float pixel=max(length(dFdx(current.xy)),length(dFdy(current.xy)));
        diffuseColor.rgb=waterColor(current.xy,smoothstep(0.,1.15,1.-abs(current.z)),0.,pixel);`,
      )
    shineWater(s)
  }
  return m
}

const standing = new Set()
// Draws them and returns the rocks a car can hit.
export function riverBanks(group, items, i, j, net) {
  const waters = items.filter((f) => f.type === 'park' && f.w === 2)
  if (!waters.length) return []
  const dry = (x, z, r = 0) => {
    const q = net.nearest(x, z)
    return q.d > q.edge.street.w / 2 + 1.9 + 2 * r && !net.solid(x, z)
  }
  const stones = [],
    reeds = []
  for (const f of waters) {
    const plan = bankPlan(f.pts, i, j, dry, f.gap)
    stones.push(...plan.stones)
    reeds.push(...plan.reeds)
  }
  const t = new T.Object3D(),
    tint = new T.Color()
  const batch = (list, geometry, material, set) => {
    if (!list.length) return
    const mesh = new T.InstancedMesh(geometry, material, list.length)
    for (const [k, q] of list.entries()) {
      set(q)
      t.updateMatrix()
      mesh.setMatrixAt(k, t.matrix)
      mesh.setColorAt(k, tint)
    }
    mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    mesh.raycast = () => {}
    mesh.name = 'River bank'
    // Along a narrow stream the banks hide them from further away.
    mesh.userData.far = waters.every((f) => f.gap) ? 140 : reach
    // The tile takes its geometry down with it. This one is shared.
    mesh.addEventListener('dispose', () => standing.delete(mesh))
    group.add(mesh)
    standing.add(mesh)
  }
  const { stone, rock, tuft, reed } = shapes()
  batch(stones, stone, rock, ([x, z, h, turn, luck]) => {
    t.position.set(x, elevation(x, z) + h * 0.06, z)
    t.rotation.set((luck - 0.5) * 0.5, turn, (chance(luck * 91) - 0.5) * 0.5)
    t.scale.setScalar(h)
    // Grey basalt, brown stones, now and then a pale one.
    luck < 0.12 ? tint.setRGB(0.36, 0.33, 0.28) : tint.setRGB(0.15 + 0.13 * luck, 0.138 + 0.115 * luck, 0.124 + 0.09 * luck)
  })
  batch(reeds, tuft, reed, ([x, z, h, turn, luck]) => {
    t.position.set(x, elevation(x, z) - 0.06, z)
    t.rotation.set(0, turn, 0)
    t.scale.set(h * 1.2, h, h * 1.2)
    tint.setRGB(0.85 + 0.4 * luck, 0.95 + 0.15 * luck, 0.8 + 0.2 * luck)
  })
  return rockWalls(stones)
}
export function updateBanks(p) {
  for (const mesh of standing) {
    const { center, radius } = mesh.boundingSphere
    mesh.visible = Math.hypot(center.x - p.x, center.z - p.z) < radius + mesh.userData.far - 90
  }
}
