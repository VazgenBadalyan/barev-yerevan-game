// Parked cars that are only scenery: the light models of distant traffic, one
// draw call for each model however many stand in the street. A car made with
// "drive: true" is a real one instead and costs 50 draw calls close by.
import * as T from 'three'
import { autos, models, scene, std } from '../engine.js'
import { elevation } from '../elevation.js'
import { trafficGeometry } from '../trafficGeometry.js'

// Where the plates sit, as in vehicles.js: rear, height, front, height.
const plates = {
  1: [2.445, 0.624, 2.415, 0.462],
  2: [2.056, 0.547, 2.057, 0.546],
  3: [2.3, 0.586, 2.334, 0.46],
  4: [2.321, 0.878, 2.333, 0.57],
}
function whole(kind) {
  const parts = trafficGeometry(models[autos[kind]].scene, plates[kind], kind === 4)
  // The dark underside, so that no daylight shows below the doors.
  const under = new T.PlaneGeometry(1.6, 3.9).rotateX(-Math.PI / 2).translate(0, 0.16, 0)
  under.setAttribute('color', new T.Float32BufferAttribute(new Array(12).fill(0.004), 3))
  parts.push(['trim', under])
  const g = new T.BufferGeometry(),
    index = []
  let n = 0
  const data = { position: [], normal: [], color: [], painted: [] }
  for (const [part, { attributes, index: own }] of parts) {
    for (const name of ['position', 'normal', 'color']) for (const v of attributes[name].array) data[name].push(v)
    for (let i = 0; i < attributes.position.count; i++) data.painted.push(part === 'paint' ? 1 : 0)
    for (const i of own.array) index.push(i + n)
    n += attributes.position.count
  }
  for (const [name, list] of Object.entries(data)) g.setAttribute(name, new T.Float32BufferAttribute(list, name === 'painted' ? 1 : 3))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}
function lacquer() {
  const m = std(0xffffff, { vertexColors: true, metalness: 0.34, roughness: 0.25, envMapIntensity: 1.9, side: T.DoubleSide })
  m.name = 'Living car'
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float painted;\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `vColor=color;
        #ifdef USE_INSTANCING_COLOR
          vColor*=mix(vec3(1.),instanceColor,painted);
        #endif`,
      )
  }
  return m
}
export function parkedCars(list) {
  const material = lacquer(),
    t = new T.Object3D(),
    colour = new T.Color()
  t.rotation.order = 'YXZ'
  const meshes = [...new Set(list.map((c) => c.type))].map((type) => {
    const cars = list.filter((c) => c.type === type)
    const mesh = new T.InstancedMesh(whole(type), material, cars.length)
    mesh.name = 'Living cars'
    mesh.castShadow = mesh.receiveShadow = true
    mesh.count = 0
    mesh.visible = false
    scene.add(mesh)
    return { mesh, cars }
  })
  let at = null
  return (p, range) => {
    if (at && at.range === range && Math.hypot(at.x - p.x, at.z - p.z) < 6) return
    at = { x: p.x, z: p.z, range }
    for (const { mesh, cars } of meshes) {
      let n = 0
      for (const { x, z, yaw, tone } of cars) {
        if (Math.hypot(x - p.x, z - p.z) > range) continue
        const dx = Math.sin(yaw) * 1.4,
          dz = Math.cos(yaw) * 1.4
        const nose = elevation(x + dx, z + dz),
          tail = elevation(x - dx, z - dz)
        t.position.set(x, (nose + tail) / 2 + 0.008, z)
        t.rotation.set(Math.atan2(tail - nose, 2.8), yaw, 0)
        t.updateMatrix()
        mesh.setMatrixAt(n, t.matrix)
        mesh.setColorAt(n++, colour.setHex(tone))
      }
      mesh.count = n
      mesh.visible = n > 0
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      if (n) mesh.computeBoundingSphere()
    }
  }
}
