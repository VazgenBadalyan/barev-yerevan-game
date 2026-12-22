import * as T from 'three'

const { sin, cos, PI, abs, exp } = Math
const { lerp: mix, smoothstep: ease } = T.MathUtils
const tau = PI * 2
const group = (parent) => {
  const o = new T.Group()
  parent.add(o)
  return o
}
export function part(parent, geometry, material) {
  const object = new T.Mesh(geometry, material)
  object.castShadow = object.receiveShadow = true
  parent.add(object)
  return object
}

// Cubic interpolation between measured cross sections. Unlike evenly spaced
// rings this allows closely spaced rows at the seams and at the turned cuffs.
export function section(points, t) {
  const u = Math.min(points.length - 1, Math.max(0, t * (points.length - 1)))
  const i = Math.min(points.length - 2, Math.floor(u)),
    f = u - i
  const a = points[Math.max(i - 1, 0)],
    b = points[i],
    c = points[i + 1],
    d = points[Math.min(i + 2, points.length - 1)]
  return b.map(
    (k, j) =>
      mix(k, c[j], f * f * (3 - 2 * f)) + 0.5 * f * (1 - f) * ((c[j] - a[j]) * (1 - f) - (d[j] - k) * f),
  )
}

// Procedural panels carry their own fabric coordinates. The fourth component
// of a sample is ambient occlusion, baked into folds and overlapping edges.
export function panel(parent, material, rows, cols, sample, { inside = false, closed = false } = {}) {
  const pos = [],
    uv = [],
    tone = [],
    ix = []
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const [x, y, z, shade = 1, u = j / cols, v = i / rows] = sample(i / rows, j / cols)
      pos.push(x, y, z)
      uv.push(u, v)
      tone.push(shade, shade, shade)
      if (!i || !j) continue
      const n = i * (cols + 1) + j
      ix.push(n - cols - 2, n - 1, n, n - cols - 2, n, n - cols - 1)
    }
  }
  if (inside) ix.reverse()
  const g = new T.BufferGeometry()
  g.setIndex(ix)
  for (const [key, data, n] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['color', tone, 3],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, n))
  g.computeVertexNormals()
  if (closed) {
    const norm = g.attributes.normal,
      v = new T.Vector3(),
      sum = new T.Vector3()
    for (let i = 0; i <= rows; i++) {
      const a = i * (cols + 1),
        b = a + cols
      sum.fromBufferAttribute(norm, a).add(v.fromBufferAttribute(norm, b)).normalize()
      for (const j of [a, b]) norm.setXYZ(j, sum.x, sum.y, sum.z)
    }
  }
  return part(parent, g, material)
}
export function seam(parent, m, points, r = 0.00075) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return part(parent, new T.TubeGeometry(path, Math.max(12, points.length), r, 5, false), m)
}
export function woven() {
  // Fine cotton knit. Use the regular mip chain and anisotropic filtering
  // so the threads average out as soon as they are smaller than a pixel.
  const n = 128,
    pixels = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const q = 4 * (i + j * n)
      const fiber = 3 * cos((i * PI) / 2) + 3 * sin((j * PI) / 2) + 2.5 * cos(((i + j) * PI) / 4)
      const value = 239 + fiber
      pixels.set([value, value, value, 255], q)
    }
  const weave = new T.DataTexture(pixels, n, n, T.RGBAFormat)
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  weave.magFilter = T.LinearFilter
  weave.minFilter = T.LinearMipmapLinearFilter
  weave.generateMipmaps = true
  weave.anisotropy = 4
  weave.needsUpdate = true
  return weave
}
// Deterministic variation at two scales to break up the forearm highlights.
export function skinTexture() {
  const n = 256,
    pixels = new Uint8Array(n * n * 4)
  let seed = 4143
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n) * 2 * PI) / n,
      y = (Math.floor(i / n) * 2 * PI) / n
    const d =
      10 + random() * 17 + 3 * sin(x * 4 + sin(y * 7)) + 5 * cos(y * 8 + x * 3) + 4 * sin(x * 14 - y * 5)
    pixels.set([255 - d * 0.74, 255 - d, 255 - d * 1.17, 255], i * 4)
  }
  for (let i = 0; i < 440; i++) {
    const u = random() * n,
      v = random() * n,
      slope = 0.6 + random() * 0.8,
      length = random() * 14
    for (let j = 0; j < length; j++) {
      const a = (Math.floor(v + j * slope) % n) * n + (Math.floor(u + j + 0.02 * j * j) % n)
      const strength = 1 - 0.35 * sin((j * PI) / length)
      for (let c = 0; c < 3; c++) pixels[a * 4 + c] *= strength
    }
  }
  const tex = new T.DataTexture(pixels, n, n, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
export function wardrobe(portrait) {
  const material = (color, options = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.79, side: T.DoubleSide, vertexColors: true, ...options })
  const map = woven()
  return {
    cloth: material(0xbdd2e5, { map }),
    trim: material(0xd4dfeb, { map }),
    stitching: material(0x889cad, { vertexColors: false }),
    neck: material(portrait ? 0xe9e4e1 : 0xcf977a, { map: portrait ?? null, roughness: 0.63 }),
    forearm: material(0xd2a083, { map: skinTexture(), roughness: 0.6 }),
    skin: material(0xc79577, { roughness: 0.62 }),
    nails: material(0xe2ad98, { roughness: 0.49 }),
  }
}
const torso = [
  [0.661, 0.083, 0.046, -0.114],
  [0.641, 0.124, 0.059, -0.142],
  [0.623, 0.183, 0.071, -0.166],
  [0.602, 0.218, 0.082, -0.18],
  [0.575, 0.229, 0.094, -0.186],
  [0.535, 0.228, 0.106, -0.19],
  [0.48, 0.219, 0.119, -0.19],
  [0.425, 0.21, 0.127, -0.185],
  [0.38, 0.204, 0.124, -0.182],
  [0.335, 0.197, 0.125, -0.177],
  [0.286, 0.19, 0.122, -0.175],
  [0.245, 0.188, 0.121, -0.17],
  [0.213, 0.192, 0.127, -0.168],
  [0.174, 0.182, 0.126, -0.165],
  [0.13, 0.191, 0.142, -0.162],
  [0.086, 0.188, 0.133, -0.156],
  [0.038, 0.195, 0.143, -0.159],
  [-0.025, 0.184, 0.124, -0.145],
  [-0.048, 0.163, 0.107, -0.132],
]
const gaussian = (v) => exp(-v * v)
function fabric(ring, a) {
  const [y, half, front, back] = ring
  const w = half + 0.027 * (1 - ease(y, 0.27, 0.6))
  const s = sin(a),
    c = cos(a),
    x = w * s,
    dx = abs(x)
  const tension = gaussian((dx - 0.147) / 0.082)
  const f1 = y - 0.331 + 1.05 * dx + 0.017 * sin(x * 29)
  const f2 = y - 0.38 - 0.73 * dx + 0.023 * sin(x * 21)
  const f3 = y - 0.55 + 0.66 * dx - 0.018 * sin(x * 34)
  const folds =
    tension *
    (0.0075 * gaussian(f1 / 0.023) -
      0.005 * gaussian((f1 + 0.03) / 0.017) +
      0.0052 * gaussian((f2 - 0.023) / 0.013) -
      0.0067 * gaussian(f2 / 0.016) +
      0.0054 * gaussian(f3 / 0.016) -
      0.0073 * gaussian((f3 - 0.016) / 0.012))
  const crease = y - 0.207 - 0.043 * sin(x * 14) + 0.026 * sin(x * 31)
  const drape =
    (0.0066 * gaussian((crease + 0.027) / 0.022) - 0.0064 * gaussian(crease / 0.013)) *
    gaussian((x + 0.067) / 0.134)
  const tuck =
    0.0047 *
    sin(102 * x - 9 * y + 1.5 * sin(x * 32 + y * 22)) *
    gaussian((y - 0.292) / 0.14) *
    gaussian((x - 0.117) / 0.061)
  const ripple =
    0.0021 * sin(37 * x + 9 * y) * sin(32 * y + 6 * x) + 0.0016 * sin(118 * x - 12 * y + 1.1 * sin(y * 21))
  const diagonal =
    (0.006 * gaussian((y - 0.288 - 0.57 * x) / 0.029) - 0.005 * gaussian((y - 0.252 - 0.57 * x) / 0.021)) *
    gaussian((x - 0.028) / 0.134)
  const slack = (folds + 0.58 * ripple + drape + tuck + diagonal) * (1 - ease(y, 0.54, 0.637))
  const chest = 0.006 * gaussian((dx - 0.103) / 0.066) * gaussian((y - 0.448) / 0.065)
  const z = (back + front) / 2 + ((front - back) / 2) * c + slack * c + chest * Math.max(c, 0)
  const underarm = gaussian((dx - 0.213) / 0.05) * gaussian((y - 0.397) / 0.108)
  const shoulder = gaussian((dx - 0.164 + 0.58 * (y - 0.58)) / 0.005) * gaussian((y - 0.557) / 0.068)
  const chin = gaussian((y - 0.604) / 0.057) * gaussian((x + 0.019) / 0.074)
  const color =
    1 +
    folds * 25 +
    drape * 25 +
    tuck * 19 -
    0.31 * underarm -
    0.08 * shoulder -
    0.38 * chin -
    0.12 * (1 - ease(y, 0.13, 0.314))
  return [x + slack * s, y, z, Math.max(0.32, color), a * 5, y * 28]
}
function neckline(parent, m) {
  const throat = [
    [0.723, 0.051, 0.024, -0.077, 0.44],
    [0.698, 0.06, 0.039, -0.094, 0.46],
    [0.669, 0.064, 0.045, -0.098, 0.56],
    [0.641, 0.067, 0.051, -0.097, 0.75],
    [0.608, 0.074, 0.063, -0.107, 0.87],
    [0.579, 0.097, 0.077, -0.13, 0.94],
    [0.55, 0.116, 0.091, -0.143, 0.98],
    [0.516, 0.132, 0.104, -0.149, 0.96],
    [0.451, 0.14, 0.102, -0.14, 0.77],
  ]
  panel(
    parent,
    m.neck,
    48,
    96,
    (t, u) => {
      const [y, w, front, back, col] = section(throat, t),
        a = tau * u
      const x = w * sin(a),
        hollow = 0.006 * gaussian((y - 0.564) / 0.031) * gaussian(x / 0.02)
      const tendon = gaussian((abs(x) - 0.034 - (y - 0.61) * 0.24) / 0.012) * gaussian((y - 0.62) / 0.077)
      const z = mix(back, front, (1 + cos(a)) / 2) + 0.0027 * tendon - hollow
      // Sample only the visible neck in the portrait, clear of beard and shirt.
      const portraitX = 430 + Math.tanh(x * 17) * mix(55, 145, ease(y, 0.508, 0.624))
      const v = 763 + T.MathUtils.clamp((0.644 - y) * 1340, 0, 186)
      const shade =
        col *
        (0.97 -
          0.24 * ease(abs(x), 0.018, 0.061) +
          0.107 * tendon -
          0.15 * gaussian(x / 0.018) * gaussian((y - 0.561) / 0.018))
      return [x, y, z, shade, portraitX / 914, 1 - v / 1024]
    },
    { closed: true },
  )

  // Ribbed jersey neckline dips in front, meeting the back of the neck.
  panel(
    parent,
    m.trim,
    12,
    110,
    (t, u) => {
      const a = u * tau,
        c = cos(a),
        f = Math.max(c, 0)
      const roll = 0.0022 * sin(PI * t)
      return [
        (0.073 + 0.015 * t + roll) * sin(a),
        0.656 - 0.049 * f * f - 0.017 * t,
        (0.1 + 0.013 * t + roll) * c - 0.024 + 0.004 * f,
        0.88 + 0.12 * sin(t * PI) + 0.024 * cos(44 * a),
        u * 12,
        t,
      ]
    },
    { closed: true },
  )
}

export function dress(chest, m) {
  const root = group(chest)
  root.name = 'Armen · cotton tee'
  root.position.set(0, -0.35, 0.024)
  neckline(root, m)
  panel(
    root,
    m.cloth,
    116,
    136,
    (t, u) => {
      const a = tau * u,
        front = Math.max(0, cos(a))
      const edge = 0.655 - 0.057 * front ** 2
      const start = [0.083 * sin(a), edge, 0.104 * cos(a) - 0.024 + 0.009 * front]
      const ring = section(torso, t)
      const out = fabric(ring, a)
      if (ring[0] > 0.548) {
        const f = (0.661 - ring[0]) / 0.113
        // Vary the height of the opening without distorting the shoulder slope.
        out[0] = mix(start[0], out[0], ease(f, 0, 0.44))
        out[1] = mix(edge, 0.548, f)
        out[2] = mix(start[2], out[2], ease(f, 0, 0.85))
        out[3] *= 0.76 + 0.24 * ease(f, 0, 0.52)
      }
      return out
    },
    { closed: true },
  )
  return root
}
