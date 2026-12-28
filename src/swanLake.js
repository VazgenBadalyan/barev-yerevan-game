import { reflectionPrep } from './reflectionPrep.js'
import { venuePrep } from './venuePrep.js'
import { renderer, camera } from './engine.js'
import { pianoMemorial } from './babajanyan.js'
import { pianoSite } from './babajanyanPlan.js'
import * as T from 'three'
import { avenuePoint as point, avenueAngle, avenueCoords, lakeCentre, swanWalk } from './northPlan.js'
import { PI, TAU, box, cyl, mat, std, mesh, tree, scene, V, flat } from './engine.js'
import { reflectingSurface } from './squareWater.js'
import { slab, pole } from './northStreet.js'
import { pavingMesh } from './sightcentrePaving.js'
import { lakeFloor } from './sightcentrePlan.js'
import { streets, distance } from './streets.js'
import { winter } from './season.js'

function footbridge() {
  const q = point(82.12, 29.67)
  cyl(0x918f80, q.x, 0.124, q.z, 2.73, 0.25)
  cyl(0x808147, q.x, 0.234, q.z, 2.43, 0.039)
  slab(0xaba99d, 76.41, 0.118, 37.78, 10.81, 0.237, 1.93)
  const stone = 0xb4a698,
    iron = 0x403b31
  const count = 28
  function at(t) {
    const z = 30.57 + t * 7.24,
      q = point(81.78, z)
    return [z, swanWalk(q.x, q.z) ?? 0.235]
  }
  for (let i = 0; i < count; i++) {
    const [v, h] = at(i / count),
      [end, y] = at((i + 1) / count)
    const len = Math.hypot(y - h, end - v),
      a = -Math.atan2(y - h, end - v)
    slab(
      i % 2 ? 0xb7a790 : stone,
      81.78,
      (h + y) * 0.5 - 0.097,
      (v + end) * 0.5,
      2.116,
      0.189,
      len + 0.023,
      0,
      a,
    )
    for (const u of [80.78, 82.78]) {
      slab(stone, u, (h + y) * 0.5 - 0.17, (v + end) * 0.5, 0.18, 0.4, len + 0.021, 0, a)
      for (const r of [0.14, 0.87])
        slab(iron, u, (h + y) * 0.5 + r, (v + end) * 0.5, 0.053, 0.052, len + 0.018, 0, a)
      pole(iron, u, h + 0.437, v, 0.021, 0.866)
    }
  }
  for (let j = 0; j < 6; j++) {
    const a = -PI * 0.79 + j * 0.268
    const p = point(83.12 + Math.cos(a) * 2, 28.66 + Math.sin(a) * 1.6)
    const rock = mesh(new T.DodecahedronGeometry(0.74, 0), std(0x756e60), p.x, 0.15, p.z)
    rock.rotation.set(a, a * 3.6, a + 0.5)
  }
  // Drooping willow boughs above the bridge.
  tree(q.x + 1.53, 0.27, q.z - 0.78, 7.25, 1, 2.15)
  const leaves = [],
    colors = []
  for (let j = 0; j < 110; j++) {
    const a = j * 2.4,
      d = 1.53 + 1.24 * (0.5 + 0.5 * Math.sin(j * 7.1))
    for (let n = 0; n < 18; n++) {
      const f = n / 18,
        r = d * (0.66 + 0.36 * Math.sin(f * 1.73))
      const x = r * Math.cos(a) + 0.096 * Math.cos(n * 9 + j * 4),
        z = r * Math.sin(a) + 0.16 * Math.sin(f * 5.1 + a)
      // Raise the western branches above head height over the bridge and path.
      const y = 5.57 - f * (x < -0.31 ? 2.2 + 0.38 * Math.sin(1.23 * j) : 3.6 + 1.3 * Math.sin(1.23 * j))
      const light = 0.91 + 0.42 * Math.sin(j)
      for (const k of [-1, 1]) {
        leaves.push(x, y, z, x + 0.118 * k, y - 0.39, z - 0.128 * k, x - 0.051 * k, y - 0.267, z - 0.053)
        for (let i = 0; i < 3; i++) colors.push(0.15 * light, 0.238 * light, 0.05 * light)
      }
    }
  }
  const willow = new T.BufferGeometry()
  willow.setAttribute('position', new T.Float32BufferAttribute(leaves, 3))
  willow.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  willow.computeVertexNormals()
  const bough = std(0xffffff, { vertexColors: true, side: T.DoubleSide })
  // In winter only the twigs of the tree itself are left.
  bough.userData.cut = true // see firstSight.js
  bough.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float winter;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(winter>.5)discard;')
  }
  mesh(willow, bough, q.x + 1.53, 0.27, q.z - 0.78, false)
}
function swan(i) {
  const flock = new T.Group()
  scene.add(flock)
  const white = std(0xf8f5e9, { roughness: 0.66 }),
    black = std(0x211f20)
  function sphere(m, x, y, z, w, h, l) {
    const obj = mesh(new T.SphereGeometry(1, 20, 12), m, x, y, z, true, flock)
    obj.scale.set(w, h, l)
    return obj
  }
  sphere(white, 0, 0.087, 0, 0.242, 0.201, 0.484)
  for (const k of [-1, 1]) {
    const wing = sphere(white, 0.15 * k, 0.147, -0.09, 0.118, 0.144, 0.389)
    wing.rotation.x = 0.217
    sphere(black, 0.069 * k, 0.72, 0.473, 0.012, 0.012, 0.014)
  }
  const neck = new T.CatmullRomCurve3([
    V(0, 0.105, 0.32),
    V(0, 0.31, 0.422),
    V(0, 0.583, 0.328),
    V(0, 0.707, 0.413),
    V(0, 0.708, 0.472),
  ])
  mesh(new T.TubeGeometry(neck, 28, 0.057, 9, false), white, 0, 0, 0, true, flock)
  sphere(white, 0, 0.692, 0.479, 0.077, 0.079, 0.11)
  sphere(black, 0, 0.692, 0.557, 0.069, 0.054, 0.046)
  sphere(std(0xe37532), 0, 0.671, 0.612, 0.042, 0.029, 0.091).rotation.x = 0.18
  for (let j = 0; j < 3; j++) {
    const ripple = mesh(
      new T.RingGeometry(0.48 + j * 0.147, 0.494 + j * 0.147, 42),
      flat(0xaedbcb, { transparent: true, opacity: 0.43 - j * 0.097, depthWrite: false }),
      0,
      0.009,
      -0.04 - j * 0.108,
      false,
      flock,
    )
    ripple.scale.x = 0.72
    ripple.rotation.x = -PI / 2
  }
  return (t, active) => {
    flock.visible = active
    if (!active) return
    const a = t * 0.073 + i * 0.54,
      u = 50.84 + 9.9 * Math.cos(a),
      v = 70 + 6.15 * Math.sin(a) + i * 1.64
    const p = point(u, v)
    flock.position.set(p.x, 0.074, p.z)
    flock.rotation.y = Math.atan2(-9.9 * Math.sin(a), 6.15 * Math.cos(a)) - avenueAngle
    flock.rotation.z = 0.022 * Math.sin(2.66 * t + i)
  }
}
export function swanLake() {
  const time = { value: 0 },
    water = reflectingSurface(time, lakeCentre, streets.lake, true)
  const memorial = pianoMemorial()
  scene.add(memorial)
  const swans = [swan(0), swan(1)]
  pavingMesh('Walk around Swan Lake', lakeFloor(streets.lake, lakeCentre))
  footbridge()
  // Frame the theatre in trees, with sight lines down the centre.
  for (let j = 0; j < 68; j++) {
    const a = ((j + 0.41) * TAU) / 68,
      r = 57 + 4 * Math.sin(4.49 * j)
    let x = Math.cos(a) * r,
      v = Math.sin(a) * r - 25
    if (Math.abs(x) < 23 || v < -66) continue
    const q = point(x, v)
    if (!streets.solid(q.x, q.z) && streets.nearest(q.x, q.z).d > 7)
      tree(q.x, 0, q.z, 9.8 + 3.5 * Math.sin(j * 2.4), j % 5 === 0 ? 2 : 1, j * 0.62)
  }
  for (let j = 0; j < 78; j++) {
    const v = 12 + ((j * 33.6) % 71),
      x = j < 20 ? (j % 2 === 0 ? -17 : 16) : 31 + ((j * 47) % 86)
    const p = point(x + (j % 4) * 1.1, v)
    if (
      Math.hypot(x - 82, v - 34) < 11 ||
      streets.contact(p.x, p.z, 3) ||
      streets.solid(p.x, p.z) ||
      streets.nearest(p.x, p.z).d < 8.5
    )
      continue
    tree(p.x, 0, p.z, 7.2 + (j % 7), j % 4 === 0 ? 2 : 1, j)
  }
  for (const [u, v] of [
    [30, 54],
    [29, 64],
    [29, 74],
    [42, 46],
    [53, 41],
    [66, 35],
    [31, 84],
  ]) {
    const p = point(u, v)
    if (streets.solid(p.x, p.z)) continue
    slab(0x634e3e, u, 0.48, v, 0.546, 0.12, 2.31)
    for (const k of [-1, 1]) slab(0x433b35, u, 0.235, v + k * 0.86, 0.38, 0.465, 0.081)
    for (const h of [0.73, 0.9]) slab(0x816247, u - 0.27, h, v, 0.089, 0.145, 2.28)
  }
  const warmVehicles = reflectionPrep(renderer, water, scene)
  const warmSurface = venuePrep(renderer, camera, scene, water, 131)
  const prepareMemorial = venuePrep(renderer, camera, scene, memorial, 143, water)
  function update(p, t) {
    time.value = t
    prepareMemorial(distance(p, pianoSite.origin))
    memorial.visible = distance(p, pianoSite.origin) < 143
    const d = distance(p, lakeCentre)
    warmVehicles(d, t)
    warmSurface(d)
    // In winter the pond is a rink, the swans are away. The ice is in winterCity.js.
    water.visible = d < 131 && !winter.value
    for (const animate of swans) animate(t, water.visible)
  }
  return { water, update }
}
