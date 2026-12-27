// Use the existing lighter variant of each body at street distance.
// Keep the wheel positions of the original asset for physics at all distances.
import * as T from 'three'
import { firstLocal, localCar, localNames } from './yerevanMix.js'
export const trafficModel = [3, 1, 2, 3, 4, 4, 3, ...localNames.map((_, i) => firstLocal + i)]

export function wheelMount(wheel) {
  return wheel.parent.name.startsWith('steer_') ? wheel.parent : wheel
}

export function axleLayout(model) {
  const axles = []
  model.traverse((o) => {
    if (!/^wheel_[FR][LR]$/.test(o.name)) return
    const { x, y, z } = wheelMount(o).position
    axles.push({ x, z, rest: y, front: z, left: x })
  })
  return axles
}

// Where the wheels of each detailed car stand: half the track, the height of the
// hub, the front and the rear axle. A phone opens before these cars are here.
const stance = {
  'electric-gt': [0.8, 0.35, 1.41, -1.44],
  'electric-gt1': [0.8, 0.35, 1.41, -1.44],
  'family-sedan1': [0.795, 0.334, 1.475, -1.355],
  suv: [0.81, 0.355, 1.385, -1.365],
  ...Object.fromEntries(localNames.map((name, i) => ['local-car-' + name, localCar(firstLocal + i).stance])),
}
export function axlesOf(name) {
  const [side, rest, front, rear] = stance[name]
  return [front, rear].flatMap((z) => [side, -side].map((x) => ({ x, z, rest, front: z, left: x })))
}

// Hysteresis keeps a car stopped on the boundary from repeatedly changing meshes.
export function detailedCar(isNear, distanceSquared, smooth) {
  const radius = (smooth ? 15 : 20) + (isNear ? 5 : 0)
  return distanceSquared < radius * radius
}

// Flatten the static parts once per model, not once per parked car. Vertices
// retain their normals, material colours, and the source wheel transforms.
// Paint and lamps are separate so changing a taxi or applying the brakes
// cannot affect any other vehicle. No change to the meshes used up close.
export function trafficGeometry(model, tag, suv = false) {
  model.updateMatrixWorld(true)
  const parts = new Map()
  const point = new T.Vector3(),
    norm = new T.Vector3(),
    nm = new T.Matrix3()
  function append(kind, g, transform, color) {
    let part = parts.get(kind)
    if (!part) {
      part = { pos: [], normal: [], idx: [], rgb: [] }
      parts.set(kind, part)
    }
    const { position, normal } = g.attributes
    const offset = part.pos.length / 3
    nm.getNormalMatrix(transform)
    for (let j = 0; j < position.count; j++) {
      point.fromBufferAttribute(position, j).applyMatrix4(transform).toArray(part.pos, part.pos.length)
      norm.fromBufferAttribute(normal, j).applyNormalMatrix(nm).toArray(part.normal, part.normal.length)
      color.toArray(part.rgb, part.rgb.length)
    }
    const count = g.index?.count ?? position.count
    const reverse = transform.determinant() < 0
    for (let j = 0; j < count; j += 3) {
      const a = offset + (g.index?.getX(j) ?? j)
      const b = offset + (g.index?.getX(j + 1) ?? j + 1)
      const c = offset + (g.index?.getX(j + 2) ?? j + 2)
      part.idx.push(a, reverse ? c : b, reverse ? b : c)
    }
  }
  const white = new T.Color(0xffffff),
    tinted = new T.Color(0x233244)
  model.traverseVisible((o) => {
    if (!o.isMesh) return
    const { name, color } = o.material
    if (/^(interior|leather|screen)/.test(name)) return
    const kind = /^paint/.test(name)
      ? 'paint'
      : /light_front|lamp_housing|lens_clear/.test(name)
        ? 'head'
        : /lamp_red|light_rear|lens_rear/.test(name)
          ? 'brake'
          : 'trim'
    // The decimated SUV shell intersects the middle of its rear window.
    // Bring the glazing and gasket forward together in car coordinates.
    let transform = o.matrixWorld
    if (suv && o.name.startsWith('glass_rear')) {
      transform = transform.clone()
      transform.elements[14] -= 0.019
    }
    append(kind, o.geometry, transform, kind === 'paint' ? white : /glass/.test(name) ? tinted : color)
  })
  const plate = new T.PlaneGeometry(0.531, 0.111)
  for (const side of [-1, 1]) {
    const [rear, y, front, h] = tag
    const matrix = new T.Matrix4().makeRotationY(side === 1 ? 0 : Math.PI)
    matrix.setPosition(0, side < 0 ? y : h, side * ((side < 0 ? rear : front) + 0.002))
    append('trim', plate, matrix, white)
  }
  plate.dispose()
  return Array.from(parts, ([kind, part]) => {
    const g = new T.BufferGeometry()
    g.setIndex(part.idx)
    g.setAttribute('position', new T.Float32BufferAttribute(part.pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(part.normal, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(part.rgb, 3))
    g.computeBoundingSphere()
    return [kind, g]
  })
}
