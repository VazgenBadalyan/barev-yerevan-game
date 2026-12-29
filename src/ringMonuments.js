import { winter } from './season.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, cyl, orb, mesh, std, scene } from './engine.js'
import { Stone } from './stonework.js'
import { letters } from './stationBuildings.js'
import { cast } from './david.js'
import { reflectingSurface } from './squareWater.js'
import { horse, poet, pool } from './ringPlan.js'

const sides = [-1, 1],
  shadow = 0x252b27,
  bronze = 0x51574d,
  high = 0x82765f,
  mid = 0x66685a
function casting(name) {
  const pieces = []
  return {
    line(...knots) {
      cast(pieces, knots, 9)
      // Close exposed ends (gauntlet, sword pommel, cloak and stirrups).
      const tube = pieces.at(-1),
        index = Array.from(tube.index.array),
        end = tube.attributes.position.count - 10
      for (let i = 1; i < 8; i++) {
        index.push(0, i, i + 1, end, end + i + 1, end + i)
      }
      tube.setIndex(index)
    },
    finish() {
      const model = mesh(
        mergeGeometries(pieces),
        std(bronze, { roughness: 0.535, metalness: 0.29, side: T.DoubleSide }),
      )
      model.name = name
    },
  }
}

// Five planes along the flank. The shorter front tilts back, the rear
// follows the flight of the horse down to the paving behind it.
function plinth(stone) {
  const b = new Stone(stone, true, 0, (x, z) => ({ x, z })),
    f = b.frame(0, 0)
  const top = [
    [-10.83, 0.29, 2.8],
    [-3.19, 6.24, 1.92],
    [-0.17, 7.29, 1.81],
    [2.47, 7.89, 1.69],
    [3.87, 0.29, 2.8],
  ]
  for (const side of sides) {
    for (let i = 1; i < top.length; i++) {
      const [x, y, z] = top[i - 1],
        [u, v, w] = top[i]
      const a = [x, y, side * z],
        c = [u, v, side * w]
      f.quad(
        [[x, 0.21, side * 2.8], [u, 0.21, side * 2.8], c, a],
        0,
        [0, 0xcfab9c, 0xf3c6af, 0xeac0ab, 0xd19c8a][i],
        null,
        0.89,
      )
      if (side === 1) f.quad([a, c, [u, v, -w], [x, y, -z]], 0, 0xc68e7b)
    }
  }
  box(0x765044, -3.48, 0.115, 0, 14.94, 0.27, 5.78)
  box(0xbd8975, -3.48, 0.254, 0, 14.83, 0.102, 5.697)
  b.finish('Pink tuff · Vardanants')
}
function mounted(stone) {
  plinth(stone)
  const { line, finish } = casting('Vardan · repoussé copper')
  // Spiral support below the barrel, rises clear of the four legs.
  line(
    [-2.8, 6.39, 0, 0.206],
    [-1.72, 6.96, 0, 0.883],
    [-0.31, 7.52, 0, 1.37],
    [0.28, 8.86, 0, 1.051],
    [0.05, 10.31, 0, 0.98],
  )
  for (const s of sides)
    for (let i = 0; i < 4; i++) {
      const a = []
      for (let j = 0; j <= 13; j++) {
        const v = j / 13,
          t = v * 6.95,
          r = 0.792 - 0.702 * v
        a.push([
          -1.76 + i * 0.758 + r * Math.cos(t),
          7.61 + i * 0.585 + r * Math.sin(t),
          s * (0.667 + 0.381 * Math.sin(i) + 0.106 * v),
          0.146 - 0.088 * v,
        ])
      }
      line(...a)
    }
  line(
    [-3.79, 10.99, 0, 0.014],
    [-3.49, 11, 0, 0.795],
    [-2.666, 10.99, 0, 1.188],
    [-1.36, 10.92, 0, 1.149],
    [0.09, 10.87, 0, 1.323],
    [1.44, 11.19, 0, 1.239],
    [2.07, 11.6, 0, 1.074],
    [2.32, 12.44, 0, 0.984],
    [2.95, 13.255, 0, 0.725],
    [3.367, 13.47, 0, 0.385],
  )
  line(
    [2.87, 13.38, 0, 0.388],
    [3.36, 13.491, 0, 0.622],
    [3.673, 12.82, 0.092, 0.54],
    [4.143, 12.146, 0.12, 0.361],
    [4.289, 11.933, 0.121, 0.385],
    [4.322, 11.748, 0.112, 0.022],
  )
  for (let j = 0; j < 11; j++) {
    const v = j / 10
    line(
      [2.98 - v * 1.29, 13.55 - v * v * 1.38, 0, 0.209],
      [2.56 - v * 1.32, 13.968 - v * v * 1.37, 0.038, 0.184],
      [1.921 - v * 1.14, 13.931 - v * v * 1.36, -0.07, 0.117],
      [1.28 - v * 0.87, 13.79 - v * v * 1.38, 0.035, 0.006],
    )
  }
  for (let j = 0; j < 7; j++) {
    const r = j / 6
    line(
      [-3.25, 11.416, r - 0.5, 0.243],
      [-4.19, 11.83, r - 0.49, 0.264],
      [-5.39, 11.397 + 0.48 * r, r - 0.513, 0.185],
      [-6.55, 10.326 + 0.77 * r, 0.214, 0.116],
      [-7.336 - 0.68 * r, 10.552 + 0.91 * r, 0.37, 0.004],
    )
  }
  for (const s of sides) {
    const z = 0.69 * s
    orb(bronze, -2.79, 10.88, z, 1.91, 2.15, 1.093)
    orb(bronze, 1.84, 11.15, z, 1.565, 2.334, 1.068, null, 0, 0, -0.382)
    line([3.21, 13.717, s * 0.337, 0.166], [3.19, 14.079, s * 0.441, 0.135], [3.304, 14.514, s * 0.49, 0.004])
    orb(shadow, 3.867, 13.146, 0.066 + s * 0.42, 0.245, 0.151, 0.156)
    orb(shadow, 4.492, 12.064, 0.121 + s * 0.228, 0.16, 0.204, 0.11)
    line(
      [3.962, 13.21, 0.071 + s * 0.387, 0.023],
      [3.795, 13.301, 0.054 + s * 0.503, 0.091],
      [3.496, 13.34, 0.063 + s * 0.581, 0.008],
    )
    line(
      [3.057, 13.704, s * 0.474, 0.06],
      [3.27, 12.897, 0.055 + s * 0.586, 0.055],
      [4.176, 12.012, 0.116 + s * 0.392, 0.074],
      [4.518, 12.207, 0.121, 0.05],
    )
    line(
      [4.136, 12.001, 0.125 + s * 0.387, 0.055],
      [3.28, 11.733, s * 0.98, 0.041],
      [2.11, 12.223, s * 1.122, 0.039],
      [1.45, 13.22, -0.683, 0.048],
    )
  }
  // Near knee raised and far pastern extended, weight carried by the scrolls.
  line(
    [1.79, 11.17, 0.823, 0.546],
    [2.53, 10.717, 0.932, 0.454],
    [3.359, 11.532, 0.978, 0.285],
    [4.247, 12.008, 1.086, 0.274],
    [4.841, 11.826, 1.131, 0.184],
    [5.36, 11.542, 1.14, 0.148],
    [5.465, 11.244, 1.139, 0.18],
  )
  line(
    [1.739, 11.36, -0.724, 0.6],
    [2.549, 10.449, -0.886, 0.409],
    [3.584, 10.354, -0.889, 0.204],
    [4.191, 10.442, -0.93, 0.25],
    [5.74, 10.264, -1.025, 0.146],
    [6.055, 10.234, -1.021, 0.18],
  )
  line(
    [-2.719, 10.91, 0.66, 0.746],
    [-3.145, 10.014, 0.804, 0.52],
    [-4.391, 9.366, 0.782, 0.266],
    [-4.607, 8.792, 0.787, 0.175],
    [-5.308, 7.977, 0.785, 0.208],
  )
  line(
    [-2.562, 10.89, -0.711, 0.61],
    [-2.195, 9.938, -0.74, 0.485],
    [-2.994, 9.069, -0.855, 0.254],
    [-2.755, 8.378, -0.907, 0.17],
    [-2.336, 8.129, -0.853, 0.203],
  )
  for (const [x, y, z, a] of [
    [5.457, 11.098, 1.139, -0.098],
    [6.238, 10.163, -1.023, 1.113],
    [-5.426, 7.815, 0.785, -0.534],
    [-2.161, 7.986, -0.85, 0.687],
  ]) {
    orb(shadow, x, y, z, 0.4, 0.603, 0.46, null, 0, 0, a)
    cyl(high, x + 0.188 * Math.sin(a), y - 0.188 * Math.cos(a), z, 0.227, 0.085, 0, 0, a)
  }
  // Greaves, saddle, cloak blown behind the rider.
  orb(shadow, -0.241, 12.012, 0, 2.392, 0.552, 2.155)
  for (const s of sides) {
    line(
      [-0.26, 12.19, 0.366 * s, 0.514],
      [0.303, 11.878, 1.004 * s, 0.404],
      [0.415, 11.347, 1.26 * s, 0.337],
      [-0.065, 10.559, 1.366 * s, 0.257],
      [-0.306, 9.853, 1.327 * s, 0.182],
      [-0.191, 9.704, 1.321 * s, 0.199],
      [0.285, 9.693, 1.324 * s, 0.042],
    )
    cyl(mid, 0.187, 10.968, s * 1.35, 0.34, 0.154, 0, 0, -0.53)
    box(high, -0.069, 9.546, s * 1.338, 0.618, 0.089, 0.418)
    line(
      [-0.368, 11.979, s * 1.024, 0.063],
      [-0.365, 9.647, s * 1.545, 0.048],
      [0.159, 9.553, s * 1.54, 0.042],
      [0.492, 11.562, s * 1.127, 0.039],
    )
  }
  for (let i = 0; i < 9; i++) {
    const v = i / 8
    line(
      [-0.623, 14.44 - 0.414 * v, -0.579 + v, 0.171],
      [-1.572, 13.937 - 0.714 * v, -0.58 + 0.88 * v, 0.224],
      [-2.63, 13.42 - 1.185 * v, -0.526 + 0.799 * v, 0.193],
      [-3.831 + 0.366 * v, 13.028 - 1.17 * v, -0.951 + 1.13 * v, 0.041],
    )
  }
  line(
    [-0.28, 11.79, 0, 0.673],
    [-0.36, 12.524, 0, 0.625],
    [-0.412, 13.267, 0, 0.512],
    [-0.329, 14.144, 0, 0.721],
    [-0.42, 14.569, 0, 0.559],
    [-0.31, 15.01, 0, 0.293],
  )
  cyl(high, -0.391, 13.071, 0, 0.572, 0.17)
  orb(bronze, -0.254, 15.399, 0.009, 0.948, 1.27, 0.885)
  line([0.041, 15.531, 0.088, 0.154], [0.311, 15.293, 0.124, 0.099], [0.252, 15.219, 0.114, 0.01])
  line([-0.194, 15.165, 0.044, 0.392], [0.014, 14.826, 0.068, 0.334], [0.168, 14.416, 0.071, 0.082])
  cyl(high, -0.286, 15.69, 0, 0.511, 0.128)
  line([-0.294, 15.674, 0, 0.498], [-0.309, 15.971, 0, 0.345], [-0.363, 16.38, 0, 0.007])
  for (const s of sides) orb(shadow, 0.121, 15.419, s * 0.223, 0.123, 0.092, 0.134)
  line(
    [-0.342, 14.364, -0.47, 0.337],
    [0.127, 13.581, -0.946, 0.283],
    [0.552, 13.274, -1.02, 0.223],
    [1.419, 13.207, -0.719, 0.151],
    [1.542, 13.234, -0.691, 0.243],
  )
  line(
    [-0.393, 14.239, 0.428, 0.375],
    [-0.943, 14.928, 0.963, 0.319],
    [-1.13, 15.437, 1.376, 0.226],
    [-1.474, 16.017, 1.613, 0.176],
    [-1.518, 16.278, 1.599, 0.247],
  )
  // Diamond cross section on the blade tapering to its point.
  line([-0.863, 16.12, 1.155, 0.116], [-1.522, 16.291, 1.609, 0.081], [-1.924, 16.412, 1.912, 0.111])
  line([-1.78, 15.964, 1.888, 0.063], [-1.923, 16.401, 1.907, 0.121], [-2.044, 16.854, 1.931, 0.059])
  const blade = new T.BufferGeometry(),
    tip = [-5.9, 17, 4.42],
    a = [-1.92, 16.207, 1.9],
    b = [-1.92, 16.588, 1.9],
    c = [-5.47, 16.746, 4.178],
    d = [-5.47, 17.079, 4.178]
  const points = []
  for (const s of sides) {
    const e = [-1.872 + s * 0.038, 16.401, 1.939 + s * 0.086],
      g = [-5.461 + s * 0.061, 16.912, 4.17 + s * 0.075]
    points.push(a, c, g, g, e, a, e, g, d, b, e, d, c, tip, g, g, tip, d)
  }
  blade.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
  blade.computeVertexNormals()
  mesh(blade, std(0x928770, { side: T.DoubleSide, metalness: 0.41 }))
  finish()
}

// Charents emerges from the split in the vertical organ pipes.
function pipes(stone) {
  const { line, finish } = casting('Charents · hands and portrait')
  const b = new Stone(stone, true, 0, (x, z) => ({ x, z })),
    f = b.frame(0, 0)
  for (let j = 0; j < 3; j++)
    f.box(0xaa7363, 0, 0.074 + j * 0.121, 0, 4.986 - 0.26 * j, 0.135, 4.012 - 0.183 * j)
  const pipes = [
    [-1.39, -0.831, 0.73, 0.69, 0.35, 10.38],
    [-1.08, -0.17, 0.692, 0.73, 0.35, 13.63],
    [-1.047, 0.547, 0.688, 0.735, 0.35, 8.92],
    [-0.73, -0.817, 0.569, 0.514, 3.71, 16.17],
    [-0.419, -0.121, 0.463, 0.706, 3.224, 14.421],
    [0, -0.769, 0.736, 0.645, 3.91, 18.5],
    [0.064, 0.121, 0.537, 0.679, 3.878, 15.734],
    [0.565, -0.736, 0.382, 0.48, 3.852, 15.982],
    [0.692, 0.082, 0.657, 0.681, 0.35, 12.659],
    [1.104, 0.816, 0.709, 0.79, 0.35, 9.403],
    [1.341, -0.459, 0.816, 0.867, 0.35, 11.93],
    [1.632, 0.238, 0.52, 0.718, 0.46, 8.63],
    [-1.599, 0.323, 0.45, 0.711, 3.71, 9.61],
    [-0.697, 0.664, 0.241, 0.384, 6.41, 15.366],
    [0.386, 0.669, 0.417, 0.484, 6.149, 13.857],
  ]
  for (const [i, [x, z, w, d, lo, hi]] of pipes.entries()) {
    const y = (lo + hi) / 2,
      h = hi - lo
    box([0x414740, 0x565749, 0x3d433b, 0x6a6655][i % 4], x, y, z, w, h, d)
    box(mid, x - w * 0.454, y, z + d * 0.508, w * 0.094, h, 0.046)
    box(shadow, x + w * 0.164, hi - 0.38, z + d * 0.505, w * 0.44, 0.687, 0.024)
    box(0x7f7964, x, hi - 0.043, z, w + 0.034, 0.085, d + 0.026)
  }
  // The narrow, stooped shoulders flow down into the left pier.
  line(
    [-1.22, 3.618, 0.766, 0.261],
    [-0.84, 4.616, 1.15, 0.517],
    [-0.133, 4.795, 1.056, 0.702],
    [0.69, 4.997, 0.92, 0.465],
    [1.144, 5.569, 0.545, 0.204],
  )
  line([0.228, 4.734, 1.076, 0.359], [0.042, 5.391, 1.49, 0.464], [-0.154, 5.821, 1.635, 0.424])
  orb(bronze, -0.168, 5.594, 1.857, 1.097, 1.519, 1.184, null, -0.215, 0.191, 0.231)
  orb(mid, -0.184, 5.218, 2.031, 0.862, 0.781, 0.816, null, -0.212)
  for (let i = 0; i < 13; i++) {
    const t = i / 12,
      x = (t - 0.5) * 1.14 - 0.203
    line(
      [x, 5.923 - 0.28 * t, 2.098, 0.12],
      [x + 0.027, 6.236 - 0.913 * (t - 0.5) ** 2, 2.113, 0.154],
      [x + 0.23, 6.426 - 0.849 * (t - 0.5) ** 2, 1.708, 0.15],
      [x + 0.262, 6.114, 1.398, 0.103],
    )
  }
  for (let s of sides) {
    line(
      [-0.123, 5.595, 2.425, 0.077],
      [-0.119 + s * 0.206, 5.612 + s * 0.036, 2.433, 0.087],
      [-0.119 + s * 0.389, 5.613 + s * 0.067, 2.303, 0.015],
    )
    orb(shadow, -0.126 + s * 0.21, 5.516 + 0.031 * s, 2.386, 0.214, 0.093, 0.071)
    orb(bronze, -0.166 + s * 0.49, 5.49 + 0.08 * s, 1.952, 0.164, 0.376, 0.237)
  }
  line([-0.132, 5.628, 2.371, 0.089], [-0.123, 5.317, 2.527, 0.093], [-0.094, 5.231, 2.425, 0.113])
  orb(shadow, -0.146, 5.127, 2.446, 0.36, 0.051, 0.04, null, 0, 0, 0.11)
  line(
    [-0.876, 4.742, 1.237, 0.328],
    [-1.131, 3.91, 1.682, 0.244],
    [-0.888, 4.103, 2.121, 0.224],
    [-0.637, 4.59, 2.333, 0.167],
    [-0.627, 4.924, 2.383, 0.211],
  )
  for (let j = 0; j < 4; j++) {
    const x = -0.788 + 0.092 * j
    line(
      [x, 4.89, 2.411, 0.072],
      [x + 0.021, 5.135, 2.429, 0.064],
      [x + 0.127, 5.334 + 0.065 * j, 2.381, 0.04],
    )
  }
  // A second figure emerges on the right flank.
  orb(bronze, 1.923, 4.617, 0.362, 0.596, 0.743, 0.632, null, 0.119, -0.6, -0.466)
  line(
    [1.384, 2.615, 0.244, 0.257],
    [2.147, 3.134, 0.761, 0.397],
    [1.793, 3.71, 0.461, 0.404],
    [1.827, 4.326, 0.417, 0.207],
  )
  line([1.89, 4.056, 0.416, 0.183], [2.63, 4.865, 0.187, 0.125], [2.16, 5.377, 0.127, 0.063])
  finish()
  f.box(0xb18571, 0, 0.39, 2.185, 6.183, 0.736, 0.472)
  f.box(0x736458, 0, 0.745, 2.211, 6.233, 0.087, 0.535)
  letters(f, 0, 1.1, 1.949, 3.28, 0.308, 'ԵՂԻՇԵ ՉԱՐԵՆՑ', '#dfb888')
  box(0x533e33, 0, 1.061, 1.676, 3.44, 0.593, 0.58)
  const d = pool.end - pool.start
  for (const s of sides) {
    f.box(0x9c6558, 5.064 * s, 0.157, pool.start + d / 2, 0.318, 0.393, d + 0.557)
    f.box(0x6c5046, 5.064 * s, 0.384, pool.start + d / 2, 0.33, 0.067, d + 0.622)
    f.box(0xb68672, 0, 0.16, pool.start + d / 2 + s * (d + 0.296) * 0.5, 9.877, 0.393, 0.284)
  }
  b.finish('Charents · fountain steps')
  for (let i = 0; i < 40; i++) {
    const x = (i - 19.5) * 0.145
    cyl(shadow, x, 0.535, 2.45, 0.044, 0.127, Math.PI / 2)
  }
}
function springs(time) {
  // A single point cloud follows forty short ballistic arcs. No CPU updates.
  const g = new T.BufferGeometry(),
    pos = []
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 22; j++) {
      const p = poet.world((i - 19.5) * 0.145, 2.525)
      pos.push(p.x, 0.553, p.z)
    }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.boundingSphere = new T.Sphere(new T.Vector3(poet.origin.x, 0, poet.origin.z), 6)
  const drops = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { time, dir: { value: new T.Vector2(-Math.sin(poet.angle), Math.cos(poet.angle)) } },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float time;
  uniform vec2 dir;
  varying float opacity;
  void main(){
    float i=float(gl_VertexID);
    float p=fract(time*2.16+i*.04545455+floor(i/22.)*.31);
    float n=sin(i*4.827);
    vec3 a=position;
    a.xz+=dir*(p*.859+.019*n)*(.976+.079*sin(floor(i/22.)*8.12));
    a.y+=p*.593-1.078*p*p+.025*n;
    vec4 v=modelViewMatrix*vec4(a,1.);
    opacity=.42+.25*n+.23*p;
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(28./-v.z,1.,7.);
  }`,
      fragmentShader: `varying float opacity;
  void main(){gl_FragColor=vec4(.85,.96,1.,opacity*(1.-smoothstep(.22,.5,length(gl_PointCoord-.5))));}`,
    }),
  )
  drops.name = 'Charents · forty springs'
  scene.add(drops)
  return drops
}
export function ringMonuments(build, stone, sights) {
  sights.push(
    build(horse, 'Վարդան Մամիկոնյան', () => mounted(stone), 0),
    build(poet, 'Եղիշե Չարենց', () => pipes(stone), 0),
  )
  const time = { value: 0 },
    { left, right, start, end } = pool,
    centre = poet.world(0, (start + end) / 2)
  const water = reflectingSurface(
    time,
    centre,
    [poet.world(left, start), poet.world(right, start), poet.world(right, end), poet.world(left, end)],
    true,
  )
  water.name = 'Charents pool'
  const drops = springs(time)
  return (p, t) => {
    time.value = t
    const distance = Math.hypot(p.x - centre.x, p.z - centre.z)
    water.visible = distance < 86
    drops.visible = distance < 64 && !winter.value
  }
}
