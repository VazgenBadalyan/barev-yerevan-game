import * as T from 'three'
import { PI, box, cyl, orb, mat, shade, label, decal, solid, paint, std, flush, scene } from './engine.js'
import { grill, bakery, breadSteps } from './hillsidePlan.js'
import { khorovats as cook } from './khorovats.js'

const coal = 0x312a26,
  walnut = 0x643621,
  cream = 0xeec18a
function bakeryStair() {
  const { center: x, half, foot, rise, run, n, door } = breadSteps
  const edge = foot - n * run,
    high = 0.465 + n * rise
  for (let i = 0; i < n; i++) {
    const z = foot - (i + 0.5) * run,
      top = 0.465 + (i + 1) * rise
    box(mat.wall, x, top / 2, z, half * 2, top, run + 0.004, 0x9c8d7f)
    box(0xc7b7a5, x, top - 0.026, z + 0.008, half * 2 + 0.03, 0.052, run + 0.039)
  }
  box(mat.wall, x, high / 2, (edge + door) / 2, half * 2, high, edge - door, 0xae9f8b)
  const w = 5.194
  box(mat.wall, x, 3.728, door - 2.96, w, 6.33, 5.92, 0xc99569)
  solid(x, door - 2.96, w, 5.92, 0.45, 6.501)
  box(0x983024, x, 6.941, door - 2.974, w + 0.19, 0.268, 6.26)
  box(0x563322, x, high + 1.363, door + 0.081, 1.626, 2.754, 0.151)
  box(mat.glass, x, high + 1.394, door + 0.176, 1.471, 2.535, 0.069)
  box(mat.gold, x + 0.477, high + 1.327, door + 0.243, 0.041, 0.489, 0.061)
  box(0x573832, x, high + 2.784, door + 0.674, 3.419, 0.14, 1.553)
  for (const side of [-1, 1]) {
    const u = x + side * (half - 0.095),
      v = x + side * 1.897
    box(walnut, v, 4.951, door + 0.068, 0.787, 1.51, 0.139)
    box(mat.glass, v, 4.951, door + 0.15, 0.639, 1.387, 0.046)
    box(cream, v, 5.219, door + 0.187, 0.664, 0.048, 0.047)
    const angle = Math.atan2(rise, run)
    for (let i = 0; i <= n; i += 3) {
      cyl(0xbfb7aa, u, 0.952 + rise * i, foot - run * i, 0.04, 0.946)
    }
    box(
      0xcac6b9,
      u,
      1.43 + (rise * n) / 2,
      (foot + edge) / 2,
      0.079,
      0.077,
      Math.hypot(rise, run) * n + 0.087,
      undefined,
      angle,
    )
    box(0xcac6b9, u, high + 0.962, (edge + door) / 2, 0.079, 0.077, edge - door)
    solid(u, (foot + door) / 2, 0.077, foot - door, 0.461, high + 0.584)
  }
}
function kitchen(oven) {
  if (!oven) bakeryStair()
  const tint = oven ? 0x71301d : 0x483127,
    h = oven ? 3.64 : 4.1
  box(mat.wall, 0, 1.4, 0.117, 9.15, 5.29, 0.192, oven ? 0xcc8d64 : 0x8b6654)
  box(tint, 0, h - 0.226, 0.469, 9.1, 0.795, 0.965)
  box(walnut, 0, h + 0.23, 0.78, 9.6, 0.122, 1.613)
  for (let j = -5; j <= 5; j++) box(0x3c2722, j * 0.851, h + 0.149, 0.792, 0.115, 0.198, 1.714)
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.753,
      door = j === (oven ? -2 : 1)
    box(0x241f1c, x, 1.37, 0.286, 1.601, 3.595, 0.13)
    box(tint, x + 0.882, 1.27, 0.34, 0.19, 3.906, 0.417)
    box(0x3e2922, x, 2.751, 0.557, 1.65, 0.119, 0.55)
    if (door) {
      box(mat.glass, x, 1.38, 0.394, 1.417, 2.642, 0.088)
      for (const s of [-1, 1]) box(mat.gold, x + 0.14 * s, 1.214, 0.473, 0.056, 0.667, 0.08)
      box(0xaa9786, x, 0.019, 0.66, 1.8, 0.26, 0.869)
    } else {
      box(walnut, x, 0.059, 0.419, 1.709, 1.539, 0.261)
      for (const sign of [-1, 1]) box(cream, x + sign * 0.72, 0.402, 0.55, 0.048, 0.73, 0.049)
      box(cream, x, 0.763, 0.55, 1.483, 0.055, 0.046)
      for (let r = 0; r < 3; r++) {
        const y = 0.962 + 0.545 * r
        box(0x765336, x, y, 0.511, 1.634, 0.061, 0.356)
        for (let k = -3; k <= 3; k++) {
          const u = x + k * 0.214
          if (oven) {
            const n = (j + 2) * 31 + (k + 3) * 17 + 7 * r
            const tint = [0x4b5417, 0x582d20, 0xa62f21, 0xcf812d, 0x333921, 0x803836][Math.floor(n / 4) % 6]
            const height = 0.228 + 0.014 * (n % 6)
            cyl(tint, u, y + height * 0.51, 0.523, 0.076, height)
            cyl(n % 4 ? tint : mat.gold, u, y + height + 0.039, 0.523, 0.036, 0.096)
            cyl(0x342b24, u, y + height + 0.086, 0.523, 0.041, 0.036)
            cyl(
              [0xefd7a8, 0xaf9d71, 0x66241e][Math.floor(n / 13) % 3],
              u,
              y + height * 0.52,
              0.523,
              0.077,
              0.107,
            )
          } else {
            if (k % 2 !== 0) continue
            for (let a = 0; a < 2; a++) {
              const v = y + 0.076 + a * 0.109
              orb(a ? 0xd59b55 : 0xa96630, u, v, 0.501, 0.387, 0.156, 0.217)
              for (const s of [-1, 0, 1])
                box(0xf3cc89, u + 0.076 * s, v + 0.048, 0.585, 0.029, 0.059, 0.034, undefined, 0, 0, -0.56)
            }
          }
        }
      }
      box(walnut, x + 0.58, 1.688, 0.733, 0.082, 2.08, 0.089)
    }
    box(0x271f1a, x, 2.992, 0.667, 1.77, 0.19, 0.686)
    box(mat.bulb, x, 2.894, 0.709, 1.39, 0.032, 0.067)
  }
  const text = oven ? 'ԽՈՐՈՎԱԾ   •   ՊՌՈՇՅԱՆ' : 'TSITRON    ·    GOLDEN BAKERY'
  decal(label(text, oven ? '#73261b' : '#352421', '#ffdf9b', 9), 0, h - 0.19, 0.977, 6.794, 0.77)
  solid(0, 0.41, 9, 0.752, -1, h + 1)
  if (oven) {
    const menu = paint(320, 496, (c, w, h) => {
      c.fillStyle = '#23302b'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#e8deb0'
      c.lineWidth = 3
      c.strokeRect(12, 13, w - 24, h - 26)
      c.textAlign = 'center'
      c.fillStyle = '#f4c56a'
      c.font = 'bold 37px "Noto Sans Armenian", sans-serif'
      c.fillText('ՄԵՆՅՈՒ', 160, 66)
      for (let i = 0; i < 4; i++) {
        const y = 138 + i * 76
        c.fillStyle = '#f7f0d9'
        c.font = '26px "Noto Sans Armenian", sans-serif'
        c.fillText(['Խորոված', 'Քյաբաբ', 'Լավաշ', 'Թան'][i], 160, y)
        c.fillStyle = '#d9b273'
        c.font = 'italic 22px sans-serif'
        c.fillText(['2 800 ֏', '1 500 ֏', '200 ֏', '350 ֏'][i], 160, y + 32)
      }
      c.fillText('Պռոշյան   •   21', 160, 451)
    })
    box(walnut, 3.493, 1.783, 0.761, 1.376, 2.116, 0.134)
    decal(std(0xffffff, { map: menu }), 3.493, 1.783, 0.838, 1.25, 1.962)
  }
  if (!oven) {
    for (const j of [-1, 1]) {
      const x = -1.74 + 0.74 * j
      cyl(0x6f4138, x, 0.32, 1.259, 0.251, 0.728)
      orb(0x46622b, x, 0.987, 1.259, 0.84, 1.126, 0.84)
      shade(x, -0.07, 1.259, 1.33, 1.31)
      solid(x, 1.259, 0.554, 0.554, -0.36, 1.66)
    }
    return
  }
  for (const s of [-1, 1]) {
    box(0x382d26, s * 1.973, 1.03, 1.489, 0.181, 3.231, 0.148)
    box(coal, s * 1.111, 0.22, 1.416, 0.092, 1.453, 0.829)
    box(0x976543, s * 1.453, 0.85, 1.42, 0.564, 0.097, 0.922)
  }
  for (let j = 0; j < 6; j++) {
    orb(
      [0x982e20, 0xe39928, 0x30722c][j % 3],
      1.323 + (j % 2) * 0.195,
      0.963,
      1.14 + Math.floor(j / 2) * 0.202,
      0.175,
      0.164,
      0.182,
    )
    orb(0xe9ca92, -1.462, 0.926 + 0.039 * j, 1.493, 0.489, 0.047, 0.61)
  }
  box(coal, 0, 2.7, 1.331, 4.31, 0.273, 1.734)
  for (let i = 0; i < 9; i++)
    box(0x4f4138, 0, 2.843 + i * 0.031, 1.359, 4.2 - i * 0.391, 0.042, 1.59 - i * 0.089)
  cyl(0x544842, 0, 4.03, 1.42, 0.23, 2.19)
  box(coal, 0, 0.698, 1.458, 2.518, 0.373, 0.874)
  for (let i = -12; i <= 12; i++)
    for (let j = -2; j <= 2; j++)
      orb(
        (i + j) % 3 === 0 ? 0x44332c : 0xd35629,
        i * 0.098,
        0.894 + 0.024 * Math.sin(i + j),
        1.457 + 0.157 * j,
        0.113,
        0.112,
        0.168,
      )
  solid(0, 1.414, 3.678, 0.935, -0.5, 1.38)
  shade(0, -0.118, 1.589, 4.761, 1.774)
}
// Rotate each skewer around its own shaft. All nine share the same
// geometry batches by turning the instance matrices only on a flip.
function skewers() {
  const meshStart = scene.children.length
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.259
    cyl(mat.dark, x, 1, 1.566, 0.018, 1.32, PI / 2)
    cyl(walnut, x, 1, 2.166, 0.04, 0.33, PI / 2)
    for (let i = -2; i <= 2; i++) {
      const z = 1.464 + i * 0.174
      box(j % 3 ? 0xc77639 : 0xb74424, x, 0.998, z, 0.183, 0.148, 0.171, undefined, i * 0.34, 0.172, j * 0.29)
      orb(0x823d1b, x, 1.058, z, 0.164, 0.077, 0.147)
      cyl((i + j) % 3 === 0 ? 0x517431 : 0xe0ae64, x, 0.997, z + 0.079, 0.091, 0.037, PI / 2)
    }
  }
  flush()
  const batches = scene.children.slice(meshStart).map((m) => [m, m.instanceMatrix.array.slice()])
  const mx = new T.Matrix4(),
    tr = new T.Matrix4(),
    rot = new T.Matrix4()
  return (angle) => {
    rot
      .makeTranslation(0, 1, 0)
      .multiply(tr.makeRotationZ(angle))
      .multiply(tr.makeTranslation(0, -1, 0))
    for (const [m, data] of batches) {
      for (let i = 0; i < m.count; i++) {
        mx.fromArray(data, i * 16)
        const x = mx.elements[12]
        mx.elements[12] = 0
        mx.premultiply(rot)
        mx.elements[12] += x
        m.setMatrixAt(i, mx)
      }
      m.instanceMatrix.needsUpdate = true
    }
  }
}
function embers() {
  // Two instanced meshes keep transparent smoke and fire to two draws.
  const profile = [
    [-0.5, 0.034],
    [-0.37, 0.124],
    [-0.1, 0.109],
    [0.12, 0.078],
    [0.26, 0.041],
    [0.5, 0.003],
  ]
  const geometry = new T.LatheGeometry(
    profile.map(([h, r]) => new T.Vector2(r, h)),
    9,
  )
  const colors = []
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    const p = geometry.attributes.position,
      h = p.getY(i) + 0.5
    p.setX(i, p.getX(i) + Math.sin(h * 6.1) * 0.047 * h)
    colors.push(2.9 - h * 1.4, 1.4 * (1 - h) ** 2 + 0.07, 0.02)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const fire = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    25,
  )
  const smoke = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    std(0xe0d9d3, { transparent: true, opacity: 0.139, depthWrite: false }),
    13,
  )
  scene.add(fire, smoke)
  const transform = new T.Object3D()
  for (const o of [fire, smoke]) {
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.boundingSphere = new T.Sphere(new T.Vector3(0, 1.5, 1.5), 2.5)
  }
  return (t) => {
    const flare = cook.phase === 'flare',
      steam = t - cook.steam < 1.03
    for (let j = 0; j < fire.count; j++) {
      const u = (t * (1.233 + (j % 3) * 0.482) + j * 0.716) % 1
      const h =
        (flare ? 0.58 : 0.079 + cook.heat(t) * 0.157) *
        (0.68 + 0.39 * Math.sin(j * 93) + 0.254 * Math.sin(9 * t + j * 1.31))
      const size = flare ? 0.82 : 0.423
      transform.scale.set(size, h, size)
      transform.rotation.set(0.166 * Math.sin(t * 9 + j), 0, 0.17 * Math.cos(11 * t + 3 * j))
      transform.position.set((j - 12) * 0.081, 0.929 + h * 0.5, 1.621 + 0.178 * Math.sin(j * 3.71))
      transform.updateMatrix()
      fire.setMatrixAt(j, transform.matrix)
      if (j >= smoke.count) continue
      const puff = (0.052 + 0.292 * u) * (steam ? 1.71 : 0.69) * Math.sin(PI * u)
      transform.position.set(
        ((j % 3) - 1) * 0.652 + 0.329 * Math.sin(t + j) * u,
        1.077 + u * 1.49,
        1.446 + 0.23 * Math.cos(t + j),
      )
      transform.scale.set(puff, puff * 1.17, puff)
      transform.updateMatrix()
      smoke.setMatrixAt(j, transform.matrix)
    }
    fire.instanceMatrix.needsUpdate = smoke.instanceMatrix.needsUpdate = true
  }
}
export function proshyanShops(build) {
  let heat,
    flip,
    angle = 0
  const bread = build(bakery, 'Պռոշյան 17', () => kitchen(false))
  const grillShop = build(grill, 'Խորոված', () => {
    kitchen(true)
    flush()
    flip = skewers()
    heat = embers()
  })
  return (p, t) => {
    const d = Math.hypot(p.x - grill.origin.x, p.z - grill.origin.z)
    bread.visible = grillShop.visible = d < 114
    if (d > 55) return
    heat?.(t)
    const f = Math.min(1, Math.max(0, (t - cook.flipped) * 3.15))
    const turn = cook.flipped < 0 ? 0 : PI * (cook.phase === 'served' ? f + 1 : f)
    if (flip && turn !== angle) {
      angle = turn
      flip(angle)
    }
  }
}
