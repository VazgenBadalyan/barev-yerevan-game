import * as T from 'three'
import {
  box,
  orb,
  cyl,
  mesh,
  mat,
  std,
  PI,
  TAU,
  solid,
  shade,
  V,
  paintNow,
  withSeed,
  pick,
  rnd,
} from './engine.js'

// Pale horizontal travertine, with mineral staining concentrated at joints.
// Project onto the local masonry so the courses meet around the corners.
let stone
export function travertine() {
  if (stone) return stone
  const map = withSeed(31217, () =>
    paintNow(1024, 1024, (c, w, h) => {
      c.fillStyle = '#7a5e43'
      c.fillRect(0, 0, w, h)
      for (let row = 0; row < 8; row++)
        for (let k = -1; k < 4; k++) {
          const x = k * 256 + (row % 2) * 128,
            y = row * 128,
            l = rnd(202, 229)
          c.fillStyle = 'rgb(' + l + ',' + (l - 23) + ',' + (l - 53) + ')'
          c.fillRect(x + 1, y + 1, 254, 126)
          const g = c.createLinearGradient(x, y, x + 22, y + 128)
          g.addColorStop(0, '#fffbe7a3')
          g.addColorStop(0.09, '#ffc89a16')
          g.addColorStop(0.7, '#e4d0b21b')
          g.addColorStop(1, '#80553633')
          c.fillStyle = g
          c.fillRect(x + 1, y + 1, 254, 126)
          for (let j = 0; j < 99; j++) {
            const y0 = y + rnd(1, 127)
            c.fillStyle = pick(['#542d1717', '#fffbea45', '#ffffff21', '#79572c10'])
            c.fillRect(x + rnd(-25, 223), y0, rnd(7, 75), rnd(0.35, 4))
          }
        }
      for (let j = 0; j < 37000; j++) {
        c.fillStyle = pick(['#42261942', '#89482640', '#fff4da61', '#fff9eb73'])
        c.fillRect(rnd(0, w), rnd(0, h), rnd(0.5, 5.71), rnd(0.43, 2.11))
      }
    }),
  )
  map.wrapS = map.wrapT = T.RepeatWrapping
  stone = std(0xfff9f5, { map, roughness: 0.88 })
  stone.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 n=abs(mat3(instanceMatrix)*normal);
        vMapUv=(n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy)/4.75;
      #endif`,
    )
  }
  return stone
}

export function sunWall(y, z, h) {
  const stone = travertine(),
    r = Math.min(6.35, h * 0.407),
    cy = y + h * 0.515
  const pos = [],
    tints = [],
    col = new T.Color()
  function vertex(a, d, depth, c) {
    pos.push(Math.cos(a) * d, -Math.sin(a) * d, depth)
    col.setHex(c)
    tints.push(col.r, col.g, col.b)
  }
  // Pleats radiate out of the central mouth, ending at the ring of spouts.
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 32,
      b = (PI * (i + 1)) / 32,
      c = i % 2 ? 0xe9c598 : 0xc69564
    vertex(a, 0.14, 0.78, c)
    vertex(b, r, i % 2 ? 0.18 : 0.98, c)
    vertex(a, r, i % 2 ? 0.98 : 0.18, c)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  g.computeVertexNormals()
  mesh(g, std(0xffffff, { vertexColors: true, side: T.DoubleSide }), 0, cy, z + 0.15)
  mesh(new T.CircleGeometry(r, 56, 0, PI), mat.glass, 0, cy, z + 0.1)
  mesh(new T.TorusGeometry(r + 0.21, 0.28, 10, 54, PI), stone, 0, cy, z + 0.44)
  for (let i = -13; i < 14; i++) {
    const a = (i * r) / 14,
      l = Math.sqrt(r * r - a * a)
    box(i % 3 === 0 ? 0x263237 : 0x45504d, a, cy + l * 0.5, z + 0.21, 0.076, l, 0.123)
  }
  for (let j = 0; j <= 20; j++) {
    const a = (PI * (j + 0.5)) / 21
    box(
      stone,
      (r + 0.54) * Math.cos(a),
      cy + (r + 0.54) * Math.sin(a),
      z + 0.31,
      0.965,
      0.513,
      0.56,
      null,
      0,
      0,
      a - PI / 2,
    )
  }
  box(stone, 0, cy, z + 0.48, r * 2, 0.193, 0.682)
  for (const k of [-1, 1]) {
    box(stone, k * 0.485, cy + r * 0.43, z + 0.512, 0.588, r * 0.864, 0.711)
    box(0x98694d, k * 0.485, cy + r * 0.51, z + 0.875, 0.12, r * 0.547, 0.067)
    for (const f of [0.19, 0.43, 0.67, 0.85]) orb(stone, k * 0.485, cy + r * f, z + 0.928, 0.359, 0.452, 0.32)
  }
  const mouth = (x, v, d, size) => {
    cyl(stone, x, v, d, size, 0.91, PI / 2)
    cyl(0x9d7956, x, v, d + 0.492, size * 0.74, 0.204, PI / 2)
    cyl(mat.bronze, x, v, d + 0.664, size * 0.58, 0.249, PI / 2)
    cyl(0x201617, x, v, d + 0.802, size * 0.35, 0.051, PI / 2)
  }
  for (let k = 0; k <= 16; k++) {
    const a = (k * PI) / 16
    mouth(r * Math.cos(a), cy - r * Math.sin(a), z + 1.09, 0.48)
  }
  mouth(0, cy, z + 1.01, 0.628)
  for (const k of [-1, 1]) {
    const x = k * 8.78
    box(stone, x, y + h / 2, z + 1.26, 3.7, h, 2.89)
    cyl(stone, x, cy, z + 2.84, 1.8, 0.64, PI / 2)
    mouth(x, cy, z + 3.28, 0.51)
    for (let j = 0; j < 3; j++) {
      box(stone, k * (11 + j * 2), y + h * 0.5, z + 1.8 + j * 2, 0.59, h, 4.05)
      box(stone, k * (11 + j * 2), y + h * 0.764, z + 4.17 + j * 2, 0.76, 0.39, 1.23)
      box(0x705943, k * (11 + j * 2), y + h * 0.745, z + 4.55 + j * 2, 0.53, 0.104, 0.451)
      solid(k * (11 + j * 2), z + 1.8 + j * 2, 0.59, 4.05, y, h)
    }
    solid(x, z + 1.26, 3.7, 2.89, y, h)
    box(stone, k * 13, y + 0.19, z + 3.55, 4.72, 0.384, 7)
  }
}

function diver(x, y, z, pose, metal) {
  // Elliptical sections along each limb taper to the wrist and ankle.
  // The three plinths carry a pike, an inverted tuck and an upright V.
  const positions = [],
    indices = []
  function loft(points, aspect = 1) {
    const centres = points.map((p) => V(...p.slice(0, 3)))
    const sides = 14,
      first = positions.length / 3
    let axis = V(1, 0, 0)
    for (let j = 0; j < points.length; j++) {
      const c = centres[j],
        r = points[j][3]
      const f = centres[Math.min(points.length - 1, j + 1)]
        .clone()
        .sub(centres[Math.max(0, j - 1)])
        .normalize()
      if (Math.abs(axis.dot(f)) > 0.99) axis = V(0, 0, 1)
      const b = V().crossVectors(f, axis).normalize()
      axis = V().crossVectors(b, f).normalize()
      for (let k = 0; k < sides; k++) {
        const a = (k * TAU) / sides
        positions.push(
          ...c
            .clone()
            .addScaledVector(axis, r * Math.cos(a))
            .addScaledVector(b, r * aspect * Math.sin(a))
            .toArray(),
        )
        if (j) {
          const u = first + (j - 1) * sides + k,
            v = first + (j - 1) * sides + ((k + 1) % sides)
          indices.push(u, v, u + sides, v, v + sides, u + sides)
        }
      }
    }
  }
  const body = [
    [
      [0, 0.16, -0.11, 0.18],
      [0, 0.28, -0.17, 0.34],
      [0, 0.51, -0.19, 0.282],
      [0, 0.674, -0.108, 0.297],
      [0, 0.788, 0.1, 0.367],
      [0, 0.776, 0.34, 0.415],
      [0, 0.711, 0.483, 0.257],
      [0, 0.666, 0.579, 0.125],
    ],
    [
      [0, 1.51, -0.15, 0.173],
      [0, 1.64, -0.1, 0.302],
      [0, 1.62, 0.11, 0.293],
      [0, 1.496, 0.298, 0.303],
      [0, 1.302, 0.39, 0.37],
      [0, 1.063, 0.431, 0.413],
      [0, 0.901, 0.39, 0.22],
      [0, 0.83, 0.393, 0.128],
    ],
    [
      [0, 0.196, -0.065, 0.213],
      [0, 0.296, -0.097, 0.35],
      [0, 0.511, -0.22, 0.269],
      [0, 0.694, -0.304, 0.279],
      [0, 0.888, -0.344, 0.396],
      [0, 1.083, -0.317, 0.41],
      [0, 1.16, -0.274, 0.202],
      [0, 1.27, -0.228, 0.135],
    ],
  ][pose]
  loft(body, 0.69)
  const [_, sy, sz] = body[5]
  const [hy, hz] = [
    [0.604, 0.73],
    [0.68, 0.343],
    [1.431, -0.123],
  ][pose]
  orb(metal, x, y + hy, z + hz, 0.363, 0.451, 0.436, null, [1.068, 2.78, 0.472][pose])
  for (const k of [-1, 1]) {
    loft(
      [
        [0.273 * k, sy, sz, 0.157],
        [0.434 * k, sy, sz, 0.152],
        [0.663 * k, sy + 0.018, sz, 0.109],
        [0.848 * k, sy + 0.031, sz, 0.096],
        [1.014 * k, sy + 0.066, sz, 0.099],
        [1.251 * k, sy + 0.093, sz, 0.061],
        [1.405 * k, sy + 0.079, sz, 0.084],
        [1.563 * k, sy + 0.061, sz, 0.011],
      ],
      0.89,
    )
    const leg = [
      [
        [0.203, 0.022],
        [0.209, 0.361],
        [0.203, 0.75],
        [0.205, 1.05],
        [0.247, 1.484],
        [0.283, 1.699],
        [0.294, 1.952],
      ],
      [
        [1.55, -0.147],
        [1.34, -0.248],
        [0.926, -0.256],
        [0.659, -0.234],
        [0.292, -0.196],
        [0.129, -0.171],
        [0.003, -0.071],
      ],
      [
        [0.271, 0.084],
        [0.512, 0.274],
        [0.91, 0.509],
        [1.16, 0.629],
        [1.575, 0.837],
        [1.809, 0.946],
        [2.055, 1.045],
      ],
    ][pose]
    loft(
      leg.map(([v, d], j) => [
        k * (0.147 - j * 0.008),
        v,
        d,
        [0.178, 0.169, 0.119, 0.131, 0.079, 0.082, 0.014][j],
      ]),
      1.11,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(geo, metal, x, y, z)
}
export function divers(y, z) {
  const metal = std(0x808282, {
    roughness: 0.334,
    metalness: 0.78,
    envMapIntensity: 1.61,
    side: T.DoubleSide,
  })
  box(travertine(), 0, y + 0.187, z, 14.6, 0.371, 11.4)
  box(0x233e3f, 0, y + 0.391, z, 14.05, 0.056, 10.94)
  for (const k of [-1, 1]) {
    box(travertine(), k * 7.13, y + 0.428, z, 0.38, 0.24, 11.4)
    box(travertine(), 0, y + 0.43, z + 5.53 * k, 14.6, 0.24, 0.34)
  }
  solid(0, z, 14.6, 11.4, y, 0.55)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 3.91
    box(0x292c2e, x, y + 0.49, z, 1.54, 0.14, 1.56)
    box(metal, x, y + 0.995, z, 1.034, 0.925, 1.121)
    diver(x, y + 1.45, z, i, metal)
  }
  for (const k of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      cyl(metal, 1.84 * j, y + 0.531, z + k * 3.72, 0.083, 0.266)
      orb(metal, 1.84 * j, y + 0.634, z + k * 3.72, 0.242, 0.242, 0.242)
    }
}

export function monument(y) {
  const grey = travertine()
  // A pierced canopy and deep ribs under the memorial deck.
  for (const k of [-1, 1]) {
    box(grey, k * 13.625, y + 8.377, -330, 15.75, 1.87, 19.71, 0x959388)
    box(grey, 0, y + 8.377, -330 + k * 8, 11.53, 1.87, 3.72, 0x99978c)
    for (const j of [5.88, 16.33]) {
      box(grey, k * j, y + 3.84, -330, 1.106, 7.68, 10.37, 0x97958c)
      box(0x433e36, k * j, y + 7.33, -330, 1.24, 0.52, 16.72)
      solid(k * j, -330, 1.106, 10.37, y, 7.68)
      shade(k * j, y, -330, 4.91, 16.38)
    }
    for (let j = 0; j < 12; j++) box(0x655f56, k * (6.04 + j * 1.33), y + 7.37, -330, 0.231, 0.412, 19.34)
    for (let j = 0; j < 4; j++) {
      box(0x6c675f, k * 13.68, y + 7.91 + j * 0.147, -320.124, 15.42, 0.028, 0.039)
    }
  }
  box(grey, 0, y + 1.521, -334, 8.71, 3.043, 8.2, 0x919083)
  box(grey, 0, y + 17.71, -334, 4.18, 30.83, 4.18, 0x89897e)
  for (let j = 0; j < 27; j++) {
    const h = y + 3.65 + j * 1.104
    box(0x554c41, 0, h, -334, 4.201, 0.081, 4.201)
    for (const k of [-1, 1])
      box(j % 2 ? 0x8e8578 : 0x70675b, k * (j % 2 ? 0.723 : 1.31), h + 0.552, -331.9, 0.047, 1.1, 0.047)
  }
  box(grey, 0, y + 35.42, -334, 1.78, 4.87, 1.78, 0x81786a)
  for (const k of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      box(grey, k * (0.84 + 0.399 * j), y + 38.6 + 0.211 * j, -334, 0.392, 2.352 + 0.333 * j, 1.843, 0x908679)
    box(0x776c5e, k * 1.754, y + 37.2, -334, 2.287, 0.461, 1.985, null, 0, 0, k * 0.218)
  }
  orb(mat.gold, 0, y + 41.431, -334, 0.961, 3.45, 0.947, null, 0, 0, -0.192)
  solid(0, -334, 8.71, 8.2, y, 42.8)
}
