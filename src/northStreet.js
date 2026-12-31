import * as T from 'three'
import { avenueAngle as angle, avenuePoint as point, crossings, galleries } from './northPlan.js'
import {
  box,
  cyl,
  orb,
  mat,
  shade,
  mesh,
  decal,
  paint, paintNow,
  std,
  flat,
  PI,
  TAU,
  scene,
  V,
  tree,
  arrival,
  beginProp,
  endThing,
  shape,
} from './engine.js'
import { size, streets } from './streets.js'
import { kinds } from './treeShapes.js'
import { keys } from './groundCover.js'
import { avenueFloor, forum } from './sightcentrePlan.js'
import { pavingMesh } from './sightcentrePaving.js'

const stones = '#aaa49f'
// Walks of the park around the Opera and the lake: small grey pavers.
// The first approach can see just the southern paths. A new street
// window supplies a new features index and must recompute the park.
const walks = new WeakMap()
function parkWalks() {
  const index = streets.features
  if (walks.has(index)) return walks.get(index)
  const seen = new Set()
  const o = point(0, 0), i = Math.floor(o.x / size), j = Math.floor(o.z / size)
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 1; b++)
    for (const f of streets.features(i + a, j + b)) if (f.type === 'path' && f.pts.some((q) => Math.hypot(q.x - o.x, q.z - o.z + 60) < 190)) seen.add(f)
  const paths = [...seen]
  walks.set(index, paths)
  return paths
}
// Draw in the avenue's own frame before painting the drivable cross streets.
export function paveNorth(c) {
  const zero = point(0, 0)
  c.save()
  c.strokeStyle = keys.wave
  for (const f of parkWalks()) {
    c.beginPath()
    for (const q of f.pts) c.lineTo(q.x, q.z)
    c.lineWidth = f.w
    c.stroke()
  }
  c.translate(zero.x, zero.z)
  c.rotate(angle)
  // Pale slabs with a breath of rose. The rows of stones, the dark red strips
  // and the paint of the crossings are drawn by sightcentrePlan.js on top of this.
  c.fillStyle = stones
  c.fillRect(-13.8, 72, 27.6, 478)
  for (const [x, z, w, h] of [
    [-22, 195, 49, 42],
    [-15, 256, 38, 142],
    [12, 295, 32, 42],
    [-14, 436, 29, 96],
    // The entrance to Europe Square opens into the eastern building.
    [11.9, 298, 19, 38.6],
    [30.9, 309, 12.7, 20],
  ]) {
    c.fillRect(x, z, w, h)
  }
  c.beginPath()
  for (const [x, z] of forum) c.lineTo(x, z)
  c.closePath()
  c.fillStyle = '#98958f'
  c.fill()
  c.restore()
}
export const shopHoles = galleries
  .filter((g) => !g.lift)
  .map(({ v, length }) => 'abs(avenue.y-' + v + '.0)<' + (length / 2 - 0.2).toFixed(2))
  .join('||')
export const openings = `
  vec2 rel=streetUV-vec2(-6001.3,3000.);
  vec2 avenue=vec2(dot(rel,vec2(.996650,.081779)),dot(rel,vec2(-.081779,.996650)));
  if(abs(avenue.x)<1.68&&abs(avenue.y-105.)<1.52)discard;
  if(abs(avenue.x)<2.23&&(${shopHoles}))discard;
`
export function northCrossings(c) {
  const o = point(0, 0)
  c.save()
  c.translate(o.x, o.z)
  c.rotate(angle)
  for (const { v: z, a, width: w } of crossings) {
    c.save()
    c.translate(0, z)
    c.rotate(a)
    c.fillStyle = '#686b72'
    c.fillRect(-5.3, -w / 2, 10.6, w)
    c.restore()
  }
  c.restore()
}

export function slab(m, x, y, z, w, h, l, a = 0, rx = 0, rz = 0, shadow = true) {
  const p = point(x, z)
  box(m, p.x, y, p.z, w, h, l, null, rx, -angle - a, rz, shadow)
}
export function pole(m, x, y, z, r, h) {
  const p = point(x, z)
  cyl(m, p.x, y, p.z, r, h)
}
function glassEntrance({ v, length, width, lift }, glass, board, arch, crest, number) {
  const q = point(0, v),
    d = length / 2
  // The glass lift and the moving doors span both levels in tashirLift.js.
  if (lift) return
  const roof = mesh(
    new T.CylinderGeometry(2.31, 2.31, length, 48, 1, true, PI / 2, PI),
    glass,
    q.x,
    1.28,
    q.z,
    false,
  )
  roof.rotation.set(PI / 2, -angle, 0, 'YXZ')
  // Bands of steel interrupt the reflections in the long curved glazing.
  const n = Math.round(length / 1.48)
  for (let j = 0; j <= n; j++) {
    const p = point(0, v - d + (length * j) / n)
    mesh(arch, mat.dark, p.x, 1.28, p.z, false).rotation.y = -angle
  }
  for (const k of [-1, 1]) {
    slab(0x6e4c43, k * 2.28, -0.125, v, 0.257, 1.1, length)
    slab(0x583931, k * 2.29, 1.04, v, 0.211, 0.23, length)
    slab(glass, k * 2.25, 0.67, v, 0.08, 0.71, length)
    for (let j = 0; j <= n; j++) slab(0x4e403d, k * 2.28, 0.748, v - d + (length * j) / n, 0.133, 1.21, 0.096)
    for (const a of [0.42, 1.13])
      slab(0x434747, k * 2.32 * Math.sin(a), 1.28 + 2.31 * Math.cos(a), v, 0.04, 0.045, length)
    const p = point(0, v + k * (d + 0.061))
    decal(board, p.x, 2.811, p.z, 2.11, 0.512, (k < 0 ? PI : 0) - angle)
    const numberPlate = point(1.877 * k, v + k * (d + 0.105))
    decal(number, numberPlate.x, 1.243, numberPlate.z, 0.524, 0.525, (k < 0 ? PI : 0) - angle)
    // The incline below the canopy continues into the playable lower floor.
    slab(0x5c4033, 0, -0.374, v + k * (d - 0.089), 4.582, 0.728, 0.19)
    const rim = point(0, v + k * (d + 0.058))
    mesh(crest.shape, crest.mat, rim.x, 2.57, rim.z, false).rotation.y = (k < 0 ? PI : 0) - angle
  }
}

function light(x, z, ring) {
  const q = point(x, z)
  beginProp()
  pole(0x343432, x, 3.32, z, 0.069, 6.64)
  pole(0x494846, x, 0.37, z, 0.147, 0.74)
  shape(ring, mat.dark, q.x, 6.59, q.z, PI / 2, 0, 0, false)
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2
    slab(0x4a4b48, x + 0.31 * Math.cos(a), 6.56, z + 0.31 * Math.sin(a), 0.69, 0.062, 0.052, a)
    const p = point(x + 0.57 * Math.cos(a), z + 0.57 * Math.sin(a))
    cyl(mat.bulb, p.x, 6.512, p.z, 0.119, 0.052)
  }
  shade(q.x, 0.002, q.z, 0.87, 0.87)
  endThing(q.x, q.z, 0.29, 0.29, 0, 6.64, 'lamp')
}
function planter(x, z, i, patches) {
  const q = point(x, z)
  // Red granite around the beds.
  slab(0x6b4138, x, 0.192, z, 1.31, 0.38, 3.81)
  slab(0x7b4c41, x, 0.45, z, 1.43, 0.14, 3.92)
  slab(0x4d372b, x, 0.531, z, 1.21, 0.054, 3.78)
  for (const sign of [-1, 1]) {
    const p = point(x, z + sign * 0.862)
    patches.push([p, sign])
  }
  if (i % 2) tree(q.x, 0.51, q.z, 3.2 + (i % 3) * 0.35, i % 4 === 1 ? kinds.spruce : kinds.young, i * 1.37)
  shade(q.x, 0.002, q.z, 2.64, 4.49, -angle)
}
function flowers(patches) {
  // Group the two sides by block. The last planted beds are on the
  // crossing and should never share a batch with the far end.
  const beds = []
  patches.sort(([a], [b]) => a.z - b.z)
  const place = new T.Group()
  scene.add(place)
  arrival('wildflower-patch', ({ scene }) => plant(patches, scene, beds, place))
  return (p) => {
    for (const bed of beds) {
      bed.patch.visible = bed.pieces.some(([q]) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < 106 ** 2)
    }
  }
}
function plant(patches, model, beds, place) {
  model.updateMatrixWorld(true)
  const size = new T.Box3().setFromObject(model).getSize(V())
  const t = new T.Object3D()
  model.traverse((o) => {
    if (!o.isMesh) return
    for (let j = 0; j < patches.length; j += 8) {
      const pieces = patches.slice(j, j + 8)
      const patch = new T.InstancedMesh(o.geometry, o.material, pieces.length)
      patch.receiveShadow = true
      pieces.forEach(([p, k], i) => {
        t.position.set(p.x, 0.536, p.z)
        t.rotation.y = -angle + (k < 0 ? PI : 0)
        t.scale.set(1.22 / size.x, 0.68 / size.y, 1.89 / size.z)
        t.updateMatrix()
        patch.setMatrixAt(i, t.matrix.multiply(o.matrixWorld))
      })
      beds.push({ patch, pieces })
      place.add(patch)
    }
  })
}
function seat(x, z) {
  // Blocks of granite carry it, so it only slides in a really hard hit.
  beginProp()
  for (const k of [-1, 1]) slab(0xcca68d, x, 0.181, z + k * 1.02, 0.71, 0.36, 0.33)
  for (let j = -2; j <= 2; j++) slab(j % 2 ? 0x8e522f : 0xa8693b, x + j * 0.135, 0.417, z, 0.126, 0.108, 2.69)
  const p = point(x, z)
  shade(p.x, 0.002, p.z, 1.51, 3.07, -angle)
  endThing(p.x, p.z, 0.71, 2.69, 0, 0.47, 'benchStone', -angle)
}
export function promenadeStreet() {
  pavingMesh('Stone floor of Northern Avenue', avenueFloor(crossings))
  const glass = std(0xb4d3d8, {
    roughness: 0.078,
    metalness: 0.34,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    envMapIntensity: 2.8,
    depthWrite: false,
  })
  const arch = new T.TorusGeometry(2.32, 0.045, 6, 36, PI)
  const board = flat(0xffffff, {
    map: paint(576, 146, (c) => {
      c.fillStyle = '#403635'
      c.fillRect(0, 0, 576, 146)
      c.fillStyle = '#e8e1d6'
      c.fillRect(5, 5, 566, 136)
      c.strokeStyle = '#574438'
      c.lineWidth = 3
      c.strokeRect(14, 12, 548, 122)
      c.fillStyle = '#423737'
      c.textAlign = 'center'
      c.font = 'bold 47px Georgia'
      c.fillText('T A S H I R', 288, 68)
      c.font = '25px Georgia'
      c.fillText('S  T  R  E  E  T', 288, 111)
    }),
  })
  // Curved enamel band with three languages around the mouth of the vault.
  const crest = {
    shape: new T.PlaneGeometry(5.16, 2.58),
    mat: flat(0xffffff, {
      alphaTest: 0.44,
      map: paint(1024, 512, (ctx) => {
        ctx.translate(512, 512)
        ctx.strokeStyle = '#193e7a'
        ctx.lineWidth = 69
        ctx.beginPath()
        ctx.arc(0, 0, 462, PI, PI * 2)
        ctx.stroke()
        ctx.strokeStyle = '#d9c39a'
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.strokeStyle = '#193e7a'
        ctx.lineWidth = 6
        ctx.stroke()
        ctx.fillStyle = '#fff9ed'
        ctx.font = 'bold 37px "Noto Sans Armenian",sans-serif'
        ctx.textAlign = 'center'
        const letters = Array.from('ԱՌԵՎՏՐԻ ԿԵՆՏՐՈՆ   •   SHOPPING CENTER   •   ТОРГОВЫЙ ЦЕНТР')
        const total = letters.reduce((sum, l) => sum + ctx.measureText(l).width + 1, 0)
        let a = -1.5
        for (const l of letters) {
          const step = (3 * (ctx.measureText(l).width + 1)) / total
          ctx.save()
          ctx.rotate(a + step / 2)
          ctx.fillText(l, 0, -448)
          ctx.restore()
          a += step
        }
      }),
    }),
  }
  for (const [i, g] of galleries.entries()) {
    if (g.lift) continue
    const number = flat(0xffffff, {
      map: paintNow(160, 160, (c) => {
        c.fillStyle = '#14325b'
        c.fillRect(0, 0, 160, 160)
        c.lineWidth = 4
        c.strokeStyle = '#edcd91'
        c.strokeRect(6, 6, 148, 148)
        c.textAlign = 'center'
        c.fillStyle = '#fff6d9'
        c.font = 'bold 112px "Inter Variable",sans-serif'
        c.fillText(i + 1, 80, 121)
      }),
    })
    glassEntrance(g, glass, board, arch, crest, number)
  }
  const ring = new T.TorusGeometry(0.631, 0.054, 6, 28),
    patches = []
  for (const side of [-1, 1]) {
    for (let [i, v] of [
      112, 128, 144, 160, 176, 193, 247, 264, 281, 298, 315, 332, 349, 366, 382, 434, 450, 466, 482, 498, 514,
      530,
    ].entries()) {
      const x = side * 9.14
      // Keep the path to the coffee counter open.
      if (side < 0 && (v === 349 || v === 315)) continue
      planter(x, v, i, patches)
      seat(x, v + 3.61)
      if (i % 2 === 0) light(x, v + 6.39, ring)
      if (i % 3 === 0) {
        const q = point(x, v - 3)
        beginProp()
        pole(0x433b34, x, 0.51, v - 3, 0.299, 1.02)
        pole(0x211b18, x, 1.03, v - 3, 0.224, 0.019)
        endThing(q.x, q.z, 0.6, 0.6, 0, 1.04, 'bin')
      }
    }
  }
  for (const z of [298, 334]) {
    light(16, z, ring)
    planter(21, z, 1, patches)
    seat(26, z)
  }
  return flowers(patches)
}
