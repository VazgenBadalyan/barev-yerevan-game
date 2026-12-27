// Exterior trim for the four body shells. Millimetres from the car origin,
// positive depth towards the tail. One indexed mesh shared by each family.
import * as T from 'three'

const trim = new Map()
const finish = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.42,
  roughness: 0.29,
  side: T.DoubleSide,
})
const rubber = 0x15171a,
  graphite = 0x424851,
  steel = 0x949ca5,
  chrome = 0xe2e6ea,
  ruby = 0x670d17,
  crystal = 0xd9e1e0
const bodies = ['gt', 'saloon', 'hatch', 'gt', 'suv', 'suv', 'gt']

export function rearTrim(index) {
  const key = bodies[index]
  if (!trim.has(key)) trim.set(key, makeTrim(key))
  const part = new T.Mesh(trim.get(key), finish)
  part.name = 'Badges, lenses and tailgate fittings'
  part.receiveShadow = true
  return part
}

function makeTrim(key) {
  const points = [],
    colors = [],
    faces = []
  // Sweep a strip along a curved panel. Bevel the upper and lower edges
  // so the glint follows the sun as the vehicle turns.
  function strip(color, width, depth, path) {
    const rgb = new T.Color(color)
    const start = points.length / 3
    for (let j = 0; j < path.length; j++) {
      const [x, y, z] = path[j],
        a = path[Math.max(0, j - 1)],
        b = path[Math.min(j + 1, path.length - 1)]
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
      const u = (-Math.sin(angle) * width) / 2,
        v = (Math.cos(angle) * width) / 2
      for (const [offset, h] of [
        [-1, -1],
        [-1, -0.2],
        [-0.77, 0],
        [0.77, 0],
        [1, -0.2],
        [1, -1],
      ]) {
        points.push((x + u * offset) / 1000, (y + v * offset) / 1000, -(z + h * depth) / 1000)
        colors.push(rgb.r, rgb.g, rgb.b)
      }
      const i = start + j * 6
      if (j) for (let k = 0; k < 5; k++) faces.push(i - 6 + k, i - 5 + k, i + k, i + k, i - 5 + k, i + 1 + k)
      if (j === 0 || j === path.length - 1) for (let k = 1; k < 5; k++) faces.push(i, i + k, i + k + 1)
    }
  }
  // A twin-peak enamel badge.
  function badge(y, z) {
    const ring = (color, width, rx, ry, back) =>
      strip(
        color,
        width,
        9,
        Array.from({ length: 33 }, (_, i) => {
          const a = (i * Math.PI) / 16
          return [Math.cos(a) * rx, y + Math.sin(a) * ry, z + back]
        }),
      )
    ring(rubber, 32, 35, 12, 0)
    ring(graphite, 6, 51, 28, 1)
    ring(chrome, 5, 50, 27, 4)
    strip(chrome, 7, 5, [
      [-40, y - 9, z + 4],
      [-14, y + 16, z + 4],
      [8, y - 8, z + 4],
    ])
    strip(chrome, 6, 5, [
      [-1, y - 12, z + 5],
      [20, y + 9, z + 5],
      [37, y - 8, z + 5],
    ])
  }
  function wiper(y, z, w, rise) {
    strip(rubber, 22, 29, [
      [0, y, z],
      [5, y + 18, z - 6],
      [w * 0.44, y + 21, z - rise * 0.44 + 4],
    ])
    strip(graphite, 6, 6, [
      [8, y + 22, z - 5],
      [w * 0.44, y + 26, z - rise * 0.44 + 5],
    ])
    strip(rubber, 12, 13, [
      [-w * 0.1, y + 24, z - 13],
      [w * 0.48, y + 30, z - rise * 0.48],
      [w, y + 21, z - rise],
    ])
  }
  // A second, inset light guide beneath each red lens.
  function lights(x, y, z, end, drop, slant) {
    for (const s of [-1, 1]) {
      const edge = (d, h, k = 0) => [s * (x + (end - x) * d), y + h - drop * d, z - slant * d + k]
      strip(ruby, 46, 18, [edge(0, 0), edge(0.8, 0), edge(1, 9)])
      strip(crystal, 15, 8, [edge(0.04, 1, 3), edge(0.53, 1, 3)])
      strip(0xf94332, 8, 6, [edge(0.57, 2, 3), edge(0.81, 2, 3), edge(0.97, 11, 3)])
      for (let i = 1; i < 7; i++) strip(steel, 3, 5, [edge(0.065 * i, -7, 5), edge(0.065 * i + 0.015, 8, 5)])
    }
  }
  function sides(color, h, d, path) {
    strip(color, h, d, [
      ...path
        .slice(1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
      ...path,
    ])
  }
  if (key === 'suv') {
    wiper(1242, 2265, 466, 37)
    badge(1109, 2285)
    sides(rubber, 32, 16, [
      [0, 991, 2307],
      [282, 991, 2296],
      [471, 1017, 2277],
    ])
    sides(chrome, 14, 8, [
      [0, 999, 2311],
      [282, 999, 2300],
      [471, 1025, 2281],
    ])
    lights(559, 1040, 2274, 862, 0, 17)
    sides(graphite, 17, 16, [
      [0, 648, 2335],
      [347, 648, 2328],
      [542, 648, 2314],
      [792, 663, 2305],
    ])
    sides(steel, 43, 22, [
      [0, 311, 2290],
      [424, 311, 2282],
      [566, 339, 2285],
    ])
    for (const s of [-1, 1]) {
      strip(steel, 63, 35, [
        [s * 606, 364, 2300],
        [s * 775, 370, 2290],
      ])
      strip(rubber, 41, 26, [
        [s * 615, 364, 2304],
        [s * 764, 370, 2294],
      ])
    }
  } else if (key === 'hatch') {
    wiper(1093, 1926, 397, 45)
    badge(913, 2003)
    sides(rubber, 25, 15, [
      [0, 798, 2024],
      [281, 798, 2010],
      [380, 815, 1999],
    ])
    sides(steel, 10, 10, [
      [0, 806, 2028],
      [281, 806, 2014],
      [380, 823, 2003],
    ])
    lights(534, 923, 1956, 809, 0, 17)
    sides(graphite, 9, 13, [
      [0, 429, 2053],
      [381, 429, 2036],
      [689, 447, 2008],
    ])
    for (const s of [-1, 1])
      strip(ruby, 24, 15, [
        [s * 605, 498, 2017],
        [s * 765, 507, 2004],
      ])
  } else if (key === 'saloon') {
    badge(934, 2427)
    sides(steel, 12, 13, [
      [0, 860, 2429],
      [256, 860, 2421],
      [524, 870, 2403],
    ])
    lights(561, 922, 2400, 837, 0, 25)
    for (const s of [-1, 1])
      strip(ruby, 18, 17, [
        [s * 558, 451, 2402],
        [s * 781, 455, 2385],
      ])
  } else {
    badge(758, 2318)
    for (const s of [-1, 1])
      strip(ruby, 13, 15, [
        [s * 477, 557, 2274],
        [s * 650, 566, 2250],
      ])
  }
  const g = new T.BufferGeometry()
  g.setIndex(faces)
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

// The six fins under the tail of the red car hang 13 cm below its floor and look
// like a comb from behind, where the player sees the car. Leave them 3 cm.
const tucked = new WeakSet()
export function tuckFins(body) {
  const at = body.geometry.getAttribute('position')
  if (tucked.has(at)) return
  tucked.add(at)
  const p = new T.Vector3(),
    back = body.matrixWorld.clone().invert()
  for (let k = 0; k < at.count; k++) {
    p.fromBufferAttribute(at, k).applyMatrix4(body.matrixWorld)
    if (p.z > -1.62 || Math.abs(p.x) > 0.55) continue
    const floor = 0.13 - (p.z + 1.62) * 0.28
    if (p.y >= floor) continue
    p.y = floor
    p.applyMatrix4(back)
    at.setY(k, p.y)
  }
  at.needsUpdate = true
}
