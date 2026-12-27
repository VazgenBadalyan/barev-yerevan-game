// Mount Aragats as a scene of its own, like the metro: Yerevan stays parked while
// you are up here, and nothing of this loads before the first visit.
import * as T from 'three'
import { Water } from 'three/addons/objects/Water.js'
import { aragatsGround, chance } from './aragatsGround.js'
import { grainTexture, haze, horizon, landMaterial, litter, tiles } from './aragatsLand.js'
import { station } from './aragatsStation.js'
import { stormSky } from './stormSky.js'

const { PI, hypot, sin, cos } = Math

function ripples() {
  const n = 256, h = new Float32Array(n * n), data = new Uint8Array(n * n * 4)
  // Waves that fit the picture a whole number of times, so it repeats.
  const waves = Array.from({ length: 46 }, (_, i) => {
    const a = 0.7 + (chance(i, 1) - 0.5) * 2.4, f = 3 + chance(i, 2) * 26
    return [Math.round(cos(a) * f), Math.round(sin(a) * f), chance(i, 3) * PI * 2, 1 / (3 + f)]
  })
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      for (const [u, v, p, k] of waves) h[j * n + i] += sin(((u * i + v * j) / n) * PI * 2 + p) * k
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const at = (x, y) => h[((y + n) % n) * n + ((x + n) % n)]
      const x = (at(i - 1, j) - at(i + 1, j)) * 2.2, y = (at(i, j - 1) - at(i, j + 1)) * 2.2, l = hypot(x, y, 1)
      data.set([128 + (x / l) * 127, 128 + (y / l) * 127, 128 + 127 / l, 255], (j * n + i) * 4)
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

function lakeWater(ground, sunward, phone) {
  const shape = new T.Shape(ground.lake.map(([x, z]) => new T.Vector2(x, -z)))
  const size = phone ? 256 : 768
  const water = new Water(new T.ShapeGeometry(shape), {
    textureWidth: size, textureHeight: size, waterNormals: ripples(), sunDirection: sunward,
    sunColor: 0xfff0d8, waterColor: 0x0d3a42, distortionScale: 0.9, fog: true,
  })
  water.material.uniforms.size.value = 2.6
  // Fresh water: dark when you look down into it, a mirror when you look across.
  water.material.fragmentShader = water.material.fragmentShader
    .replace('float rf0 = 0.3;', 'float rf0 = 0.045;')
    .replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( reflectionSample * vec3( .74, .84, .9 ) + specularLight * .12 )')
  water.rotation.x = -PI / 2
  return water
}

function cross(x, y, z, h, parent) {
  const g = new T.Group(), steel = new T.MeshLambertMaterial({ color: 0x8f9499 })
  for (const [w, t, py] of [[0.13, h, h / 2], [h * 0.52, 0.13, h * 0.7]]) {
    const m = new T.Mesh(new T.BoxGeometry(w, t, 0.13), steel)
    m.position.y = py
    m.castShadow = true
    g.add(m)
  }
  g.position.set(x, y - 0.2, z)
  parent.add(g)
}

// Stacks of flat stones. Visitors build them by the lake and on the peak.
function cairns(ground, scene) {
  const places = []
  const [cx, cz] = ground.map.cross
  for (let i = 0; i < 26; i++) {
    const a = chance(i, 60) * PI * 2, r = 4 + chance(i, 61) * 52
    places.push([cx + cos(a) * r, cz + sin(a) * r * 0.7 + 6])
  }
  for (let i = 0; i < 9; i++) places.push([ground.top.x - 9 + chance(i, 62) * 18, ground.top.z - 5 + chance(i, 63) * 14])
  const good = places.filter(([x, z]) => ground.offshore(x, z) < -2 && hypot(x - ground.top.x, z - ground.top.z) > 2.6 && !(ground.wayAt(x, z)?.d < 3))
  const slab = new T.IcosahedronGeometry(1, 1), m = new T.InstancedMesh(slab, new T.MeshLambertMaterial({ flatShading: true }), good.length * 8)
  const at = new T.Object3D(), tint = new T.Color()
  let n = 0
  good.forEach(([x, z], i) => {
    let y = ground.height(x, z) - 0.05
    const count = 4 + Math.floor(chance(i, 64) * 4)
    for (let k = 0; k < count; k++) {
      const w = (0.42 - k * 0.043) * (0.8 + chance(i, k, 65) * 0.45), h = 0.075 + chance(i, k, 66) * 0.06
      at.position.set(x + (chance(i, k, 67) - 0.5) * 0.1, y + h, z + (chance(i, k, 68) - 0.5) * 0.1)
      at.rotation.set(0, chance(i, k, 69) * 6, 0)
      at.scale.set(w, h, w * 0.8)
      at.updateMatrix()
      m.setMatrixAt(n, at.matrix)
      const l = 0.14 + chance(i, k, 70) * 0.12
      m.setColorAt(n++, tint.setRGB(l * 1.16, l, l * 0.88))
      y += h * 1.72
    }
  })
  m.count = n
  m.castShadow = m.receiveShadow = true
  m.frustumCulled = false
  scene.add(m)
}

// The dragon stone on the shore: a carved pillar some three thousand years old.
function dragonStone(ground, scene) {
  const [x, z] = ground.map.dragonStone
  const m = new T.Mesh(new T.CylinderGeometry(0.24, 0.42, 2.7, 9, 5), new T.MeshLambertMaterial({ color: 0x6d625a, flatShading: true }))
  m.scale.z = 0.62
  m.position.set(x, ground.height(x, z) + 1.2, z)
  m.rotation.set(0.05, 0.7, 0.04)
  m.castShadow = true
  scene.add(m)
}

// rest: a moment between the parts. Building in one go leaves a phone no time to clear
// away what each part needed only for itself, and all of it piles up.
export async function aragatsWorld(map, phone, rest = () => {}) {
  const ground = aragatsGround(map)
  await rest()
  const scene = new T.Scene()
  // A clear afternoon in June, with the sun behind you when you look at the peaks.
  const sunward = new T.Vector3(-0.52, 0.74, 0.5).normalize()
  scene.fog = new T.FogExp2(haze, 0.000062)
  const sun = new T.DirectionalLight(0xfff0da, 3.7)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  const reach = phone ? 34 : 58
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 420 })
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.06
  const sky = new T.HemisphereLight(0xb9d3f2, 0x6d6150, 1.55)
  scene.add(sun, sun.target, sky)
  const grain = grainTexture()
  await rest()
  const animate = horizon(ground, scene, grain, sunward)
  await rest()
  const land = tiles(ground, scene, landMaterial(grain), phone)
  const buildings = station(ground, scene)
  const stones = litter(ground, scene, phone, (x, z, r) => {
    let hit = false
    buildings.contact(x, z, r, () => (hit = true))
    return hit
  })
  await rest()
  const water = lakeWater(ground, sunward, phone)
  scene.add(water)
  await rest()
  cairns(ground, scene)
  cross(ground.top.x + 1.4, ground.height(ground.top.x + 1.4, ground.top.z - 1.2), ground.top.z - 1.2, 3.1, scene)
  cross(map.cross[0], ground.height(...map.cross), map.cross[1], 2.4, scene)
  dragonStone(ground, scene)
  const weather = stormSky({ scene, share: animate.share, sun, sky, phone, ground })
  const texel = (reach * 2) / sun.shadow.mapSize.x
  return {
    ground, scene, land, stones, buildings, weather,
    update(p, t, budget) {
      land.update(p, budget)
      stones.update(p)
      animate(t)
      water.material.uniforms.time.value = t * 0.32
      // Up on the peak the lake is a small spot. Its mirror is not worth a second picture.
      const middle = ground.lakeBox
      water.visible = hypot(p.x - (middle[0] + middle[1]) / 2, p.z - (middle[2] + middle[3]) / 2) < 6000
      // Whole texels, so that shadows do not crawl while you walk.
      const x = Math.round(p.x / texel) * texel, z = Math.round(p.z / texel) * texel
      sun.target.position.set(x, p.y, z)
      sun.position.copy(sun.target.position).addScaledVector(sunward, 200)
    },
  }
}
