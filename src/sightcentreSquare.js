import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { flat, mat, paint, phone, PI, scene, shade, std, TAU, beginProp, endThing } from './engine.js'
import { leafPicture } from './foliage.js'
import { cells, columns, rows } from './leafPaint.js'
import { cityPoint, plazaPoint, angle } from './republicPlan.js'
import { streets } from './streets.js'
import { lampAt } from './streetLighting.js'
import { winter } from './season.js'
import { kinds as plants, species } from './treeShapes.js'
import { bowl, lawns, squareFloor } from './sightcentrePlan.js'
import { plainInWater } from './sightcentreMirror.js'
import { pavingMesh } from './sightcentrePaving.js'

// The trees before the arcades are clipped into balls on short stems.
plants.globe = Object.keys(plants).length
species.globe = {
  h: 4.2, r: 0.09, fork: 0.4, bend: 0.06, wide: 2, limbs: 6, many: 44, per: 5, card: [1.15, 1.05],
  leaf: ['elm'], bark: 'barkElm', variants: 2, airy: 0, crown: (t) => 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)),
}
export const globe = plants.globe
export function heartLeaves(map) {
  const leaf = new T.MeshLambertMaterial({ color: 0xd8e6b4, map, vertexColors: true })
  leaf.userData.cut = true // see firstSight.js
  leaf.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float winter;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(winter>.5)discard;')
  }
  return leaf
}
// A tree that is cut every spring is so dense that no light comes through: behind
// the leaves lies a dark round heart. In winter it is gone and the twigs are bare.
// places: { x, y, z, h, tree }, tree as it is in planted. A car that fells it takes the heart along.
export function hearts(places) {
  const g = new T.IcosahedronGeometry(1, 2), { position: p, normal, uv } = g.attributes
  const tint = new Float32Array(p.count * 3), wide = 1.56
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const lump = 1 + 0.1 * Math.sin(5 * x + 3 * z) * Math.cos(5 * z - 4 * y) + 0.06 * Math.sin(11 * x - 9 * z + 7 * y)
    normal.setXYZ(i, x, y * 1.4, z)
    p.setXYZ(i, x * wide * lump, 2.7 + (y > 0 ? y * 1.3 : y * 0.98) * lump, z * wide * lump)
    const light = 1.45 + 0.35 * y
    tint.set([light, light, light], i * 3)
    // The picture of a clipped hedge, on every face another piece of it.
    const face = Math.floor(i / 3), corner = [[0, 0], [0.5, 0], [0.25, 0.44]][i % 3], turn = face % 2
    const u = ((face * 0.37) % 0.5) + (turn ? 0.5 - corner[0] : corner[0]), v = ((face * 0.23) % 0.5) + (turn ? 0.44 - corner[1] : corner[1])
    uv.setXY(i, ((cells.box % columns) + 0.02 + u * 0.96) / columns, (Math.floor(cells.box / columns) + 0.02 + v * 0.96) / rows)
  }
  g.setAttribute('color', new T.BufferAttribute(tint, 3))
  const all = new T.InstancedMesh(g, heartLeaves(leafPicture(phone)), places.length), m = new T.Matrix4()
  for (const [i, { x, y, z, h }] of places.entries())
    all.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), x), new T.Vector3(1, h / 3.8, 1)))
  all.receiveShadow = true
  all.name = 'Hearts of the clipped trees'
  scene.add(all)
  for (const [from, { tree }] of places.entries()) if (tree) tree.heart = { batch: all, from, count: 1 }
}

const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) =>
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
const plain = (g) => {
  const q = g.index ? g.toNonIndexed() : g
  for (const key of Object.keys(q.attributes)) if (!['position', 'normal'].includes(key)) q.deleteAttribute(key)
  return q
}

// The cast iron lantern of the square: a slender column on a high foot, four
// scrolls that carry tapering glass lanterns, and a fifth on top.
let lanterns
function lantern() {
  const column = new T.LatheGeometry(
    [[0.34, 0], [0.34, 0.16], [0.24, 0.22], [0.22, 0.86], [0.27, 0.94], [0.14, 1.05], [0.1, 1.25], [0.13, 1.34], [0.075, 1.5], [0.06, 4.05], [0.11, 4.15], [0.075, 4.3], [0.055, 5.1], [0.1, 5.2]].map(([r, y]) => new T.Vector2(r, y)),
    8,
  )
  // Only the column and the caps throw a shadow, so they come first.
  const iron = [column], fine = [], glass = []
  const lamp = (x, y, z) => {
    glass.push(at(new T.CylinderGeometry(0.19, 0.12, 0.44, 6, 1, true), x, y, z))
    iron.push(at(new T.CylinderGeometry(0.05, 0.235, 0.16, 6, 1), x, y + 0.3, z))
    fine.push(at(new T.CylinderGeometry(0.13, 0.05, 0.09, 6, 1), x, y - 0.26, z))
    fine.push(at(new T.ConeGeometry(0.035, 0.17, 4), x, y + 0.45, z))
    for (let i = 0; i < 6; i += 2) {
      const a = (i * PI) / 3
      fine.push(at(new T.CylinderGeometry(0.011, 0.011, 0.45, 3, 1, true), x + Math.sin(a) * 0.158, y, z + Math.cos(a) * 0.158))
    }
  }
  lamp(0, 5.5, 0)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2, out = (r) => [Math.sin(a) * r, Math.cos(a) * r]
    const [x, z] = out(0.66)
    lamp(x, 4.98, z)
    // Two curls make the bracket.
    const curls = [[0.33, 4.36, 0.3, -PI / 2, PI], [0.2, 4.62, 0.13, 0, PI * 1.6]]
    for (const [r, y, size, from, arc] of curls) {
      const g = new T.TorusGeometry(size, 0.021, 3, 8, arc)
      g.rotateZ(from)
      const [u, v] = out(r)
      fine.push(at(g, u, y, v, 0, a - PI / 2, 0))
    }
    const [u, v] = out(0.35)
    fine.push(at(new T.BoxGeometry(0.62, 0.035, 0.035), u, 4.68, v, 0, a - PI / 2, 0))
  }
  const parts = [...iron, ...fine].map(plain)
  const casting = parts.slice(0, iron.length).reduce((n, g) => n + g.attributes.position.count, 0)
  return [mergeGeometries(parts), mergeGeometries(glass.map(plain)), casting]
}
const most = 48
export function lamp(x, z, turn = 0) {
  if (!lanterns) {
    const [iron, glass, casting] = lantern()
    const metal = std(0x2c3431, { roughness: 0.55, metalness: 0.35, side: T.DoubleSide })
    lanterns = [[iron, metal, true], [glass, mat.bulb, false]].map(([g, m, casts]) => {
      const all = new T.InstancedMesh(g, m, most)
      all.count = 0
      all.castShadow = casts
      all.receiveShadow = casts
      all.name = 'Lanterns of the square'
      if (casts) {
        all.onBeforeShadow = () => g.setDrawRange(0, casting)
        all.onAfterShadow = () => g.setDrawRange(0, Infinity)
        plainInWater(() => (all.onBeforeShadow(), all.onAfterShadow))
      }
      scene.add(all)
      return all
    })
  }
  const p = cityPoint(x, z), m = new T.Matrix4().makeRotationY(-angle - turn).setPosition(p.x, 0, p.z)
  beginProp()
  shade(p.x, 0.008, p.z, 1.35, 1.35)
  const post = endThing(p.x, p.z, 0.36, 0.36, 0, 5.7, 'lamp', -angle - turn)
  for (const all of lanterns) {
    // Each lantern is one instance of its own, see flush() in engine.js.
    post.parts.push({ mesh: all, i: all.count, matrix: m, glow: all.material === mat.bulb })
    all.setMatrixAt(all.count++, m)
    // Measured again with the next picture, so that nobody pays for them elsewhere.
    all.boundingSphere = null
  }
  post.light = lampAt(p.x, p.z)
}

export function flowers(map) {
  const m = std(0xffffff, { map, alphaTest: 0.42, side: T.DoubleSide, roughness: 1 })
  m.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    // Nothing flowers under the snow.
    s.vertexShader = 'uniform float winter;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y-=winter*.6;')
  }
  return m
}
// Petunias in rows. Two leaning ribbons a row carry a painted picture of the
// plants, so the bed stays full from above and from the side.
function petunias() {
  const picture = paint(512, 128, (c) => {
    let n = 7
    const luck = () => (n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff
    for (let i = 0; i < 260; i++) {
      const x = luck() * 512, y = 40 + luck() * 88, r = 5 + luck() * 9
      c.fillStyle = `hsl(${88 + luck() * 28} ${34 + luck() * 18}% ${17 + luck() * 17 + (y < 70 ? 7 : 0)}%)`
      for (const s of [-512, 0, 512]) {
        c.beginPath()
        c.ellipse(x + s, y, r, r * 0.55, luck() * 3, 0, TAU)
        c.fill()
      }
    }
    for (let i = 0; i < 74; i++) {
      const x = luck() * 512, y = 16 + luck() * 66, r = 6 + luck() * 6, pink = luck()
      c.fillStyle = pink < 0.55 ? '#c3264f' : pink < 0.8 ? '#e0567f' : pink < 0.92 ? '#f3dfe4' : '#8d2467'
      for (const s of [-512, 0, 512])
        for (let k = 0; k < 5; k++) {
          c.beginPath()
          c.ellipse(x + s + Math.cos(k * 1.257) * r * 0.5, y + Math.sin(k * 1.257) * r * 0.4, r * 0.55, r * 0.45, k * 1.257, 0, TAU)
          c.fill()
        }
      c.fillStyle = '#f4dd9a'
      for (const s of [-512, 0, 512]) c.fillRect(x + s - 1.5, y - 1.5, 3, 3)
    }
  })
  picture.wrapS = T.RepeatWrapping
  return flowers(picture)
}
let bloom
// Beds are [x, z, width, depth] in a frame given by "place", rows along the depth.
// "lean" is how far the flowers bend to the sides. Seen from above that covers the soil.
export function flowerBed(beds, place, gap = 0.46, tall = 0.34, lean = 0.16) {
  const position = [], normal = [], uv = [], index = []
  const push = (x, y, z, u, v) => {
    const p = place(x, z)
    position.push(p.x, y + (p.y || 0), p.z)
    normal.push(0, 1, 0)
    uv.push(u, v)
    return position.length / 3 - 1
  }
  for (const [x, z, w, d] of beds) {
    const rows = Math.max(1, Math.floor((w - 0.3) / gap))
    const long = Math.max(1, Math.ceil(d / 7))
    for (let i = 0; i < rows; i++) {
      const mid = x + (i - (rows - 1) / 2) * gap
      for (const side of [-lean, lean])
        for (let k = 0; k < long; k++) {
          const a = z - d / 2 + 0.15 + ((d - 0.3) * k) / long, b = z - d / 2 + 0.15 + ((d - 0.3) * (k + 1)) / long
          const u = (i * 0.37 + (side > 0 ? 0.5 : 0)) % 1
          const q = [push(mid - side * 0.7, 0.03, a, u + a / 1.5, 0), push(mid - side * 0.7, 0.03, b, u + b / 1.5, 0), push(mid + side, tall, b, u + b / 1.5, 1), push(mid + side, tall, a, u + a / 1.5, 1)]
          index.push(q[0], q[1], q[2], q[0], q[2], q[3])
        }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  const m = new T.Mesh(g, (bloom ??= petunias()))
  m.receiveShadow = true
  m.name = 'Petunias'
  scene.add(m)
  return m
}

// The gilded heads of two water creatures look over the rim of the bowl.
function heads() {
  const g = new T.SphereGeometry(1, 22, 14, 0, TAU, 0, PI * 0.56), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const a = Math.atan2(x, z), low = 1 - Math.max(0, y)
    // Rows of scales, a brow, and a mouth pushed forward.
    const scale = 0.05 * Math.abs(Math.sin(a * 5 + (Math.round(y * 6) % 2) * 1.57)) * low + 0.035 * Math.abs(Math.sin(y * 18))
    const mouth = Math.exp(-(a * a) / 0.35) * Math.exp(-((y - 0.18) ** 2) / 0.05) * 0.34
    const r = 1 + scale + mouth
    p.setXYZ(i, x * r * 0.62, y * (1 + 0.18 * Math.cos(a)) * 0.62, z * r * 0.72)
  }
  g.computeVertexNormals()
  const gold = std(0xc79a45, { metalness: 0.72, roughness: 0.38, envMapIntensity: 1.2 })
  const pair = new T.InstancedMesh(g, gold, 2)
  for (const [i, side] of [-1, 1].entries()) {
    const q = cityPoint(bowl.x + side * 5.3, bowl.z + 3.9)
    pair.setMatrixAt(i, new T.Matrix4().makeRotationY(-angle + side * 0.5).setPosition(q.x, 1.05, q.z))
  }
  pair.castShadow = pair.receiveShadow = true
  pair.name = 'Gilded heads'
  scene.add(pair)
}
export function republicFloor() {
  pavingMesh('Stone floor of Republic Square', squareFloor(streets.pool.map(plazaPoint)))
  flowerBed(lawns.filter((l) => l.bed).map((l) => l.bed), cityPoint)
  heads()
}
