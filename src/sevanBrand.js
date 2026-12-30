// The mark of Scream of Soul, and the things that carry it: the hooded pullover of the
// guides, the flags, the tent. Everything one might want to correct is together at the top.
//
// The mark is drawn from its measures (an octagon standing on a corner, an S cut into
// pieces, one of them a climbing link). Tent and flags are a guess: no picture shows them.
import * as T from 'three'
import { painted } from './outingKit.js'
import { inHoodie, knittedHat, dye } from './sevanClothes.js'
import { pile, place } from './sevanShapes.js'

const { PI, sin, cos, abs, max, min } = Math
export const look = {
  teal: 0x137579, hat: 0xc4201f, scarf: 0x17191c, trousers: 0x141517,
  tent: { long: 4, wide: 4, high: 2.15, cloth: 0x1d4f56, lower: 0x2f3437, inside: 0xc59a63 },
  flag: { high: 3.3, cloth: 0x137579, name: 'SCREAM OF SOUL' },
  small: ['scream', 'of', 'soul'],
}
const greens = [[0, '#145128'], [0.3, '#37742B'], [0.45, '#427D2A'], [0.6, '#56902A'], [0.85, '#7FB625'], [1, '#95CA20']]
const letters = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif', soft = '"Inter Variable", Inter, Arial, sans-serif'

// colour: any colour, or 'green' for the blend of the real mark. r: half its height.
export function drawMark(g, x, y, r, colour = '#fff') {
  let ink = colour
  if (colour === 'green') {
    ink = g.createLinearGradient(-100, 0, 100, 0)
    for (const [at, c] of greens) ink.addColorStop(at, c)
  }
  g.save()
  g.translate(x, y)
  g.scale(r / 100, r / 100)
  g.fillStyle = g.strokeStyle = ink
  g.lineCap = 'butt'
  const ring = (R) => {
    for (let k = 0; k < 8; k++) g[k ? 'lineTo' : 'moveTo'](sin((k * PI) / 4) * R, -cos((k * PI) / 4) * R)
    g.closePath()
  }
  g.beginPath()
  ring(100)
  ring(89)
  g.fill('evenodd')
  g.lineWidth = 14
  const curve = (...p) => {
    g.beginPath()
    g.moveTo(p[0], p[1])
    g.bezierCurveTo(...p.slice(2))
    g.stroke()
  }
  curve(-6, -53, -21, -51, -33, -42, -34, -27)
  curve(5, -53, 20, -51, 32, -42, 34, -27)
  curve(-34, -18, -33, -9, -22, -7, -8, -5.5)
  curve(-38, 28, -36, 42, -23, 51, -6, 53)
  curve(3, 53, 20, 52, 33, 44, 35.5, 31)
  // The bite in the end of the upper right piece, and the climbing link below it.
  g.save()
  g.translate(24, 8)
  g.rotate(0.97)
  const link = new Path2D()
  link.rect(-14, -8.5, 28, 17)
  for (const s of [-1, 1]) link.arc(s * 21, 0, 10.5, 0, PI * 2)
  g.fill(link)
  g.globalCompositeOperation = 'destination-out'
  g.fillStyle = '#000'
  for (const s of [-1, 1]) {
    g.beginPath()
    g.arc(s * 21, 0, 4.6, 0, PI * 2)
    g.fill()
  }
  g.restore()
  g.restore()
}

// Left half: the small mark with the name in three lines. Right half: the large one.
let prints = null
const printed = () => (prints ??= painted(1024, 512, (g) => {
  drawMark(g, 108, 256, 96)
  g.fillStyle = '#fff'
  g.font = `650 82px ${soft}`
  g.textBaseline = 'middle'
  look.small.forEach((w, k) => g.fillText(w, 224, 182 + k * 74, 270))
  drawMark(g, 768, 256, 200)
}, { repeat: false }))

// The guide: teal pullover, red knitted hat, dark scarf, black trousers. Gives the hat.
export function dressGuide(body, { hat = true } = {}) {
  inHoodie(body, { colour: look.teal, prints: printed(), scarf: look.scarf })
  dye(body, { bottom: look.trousers, shoes: 0x17181a })
  return hat ? knittedHat(body, look.hat) : null
}
export function forgetBrand() {
  prints?.dispose()
  prints = null
}

// ---- a flag like a feather: a bent pole, a sail that turns with the wind.
export function flags(list, height, { phone = false } = {}) {
  const group = new T.Group(), { high, cloth, name } = look.flag, wide = 0.72, time = { value: 0 }
  const sail = painted(192, 768, (g, w, h) => {
    const c = new T.Color(cloth).getStyle()
    g.fillStyle = c
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(0,0,0,.16)'
    g.fillRect(0, 0, 14, h)
    drawMark(g, w * 0.53, 168, 62)
    g.save()
    g.translate(w * 0.55, 268)
    g.rotate(PI / 2)
    g.fillStyle = '#fff'
    g.font = `800 76px ${letters}`
    g.textBaseline = 'middle'
    g.fillText(name, 0, 4, 440)
    g.restore()
  }, { repeat: false })
  const line = new T.CatmullRomCurve3([[0, 0], [0, 1.5], [0.015, 2.4], [0.09, 2.95], [0.3, 3.25], [0.62, 3.22]].map(([x, y]) => new T.Vector3(x, (y * high) / 3.3, 0)))
  const poles = pile(), rows = 24, cols = 6, p = [], uv = [], idx = [], bend = []
  for (let i = 0; i <= rows; i++) {
    const t = 0.24 + 0.76 * (i / rows), at = line.getPointAt(t), top = (line.getPointAt(1).y - at.y) / high
    // The free edge falls straight down from the tip and is cut round below.
    const edge = 0.62 + 0.1 * min(1, top * 5), low = i === 0 ? 0.0 : 0
    for (let j = 0; j <= cols; j++) {
      const s = j / cols, x = at.x + (max(at.x, edge) - at.x) * s, y = at.y - low - (1 - min(1, i / 3)) * 0.0 + (i < 3 ? 0.1 * s * (3 - i) / 3 : 0)
      p.push(x, y, 0)
      uv.push(x / wide, (y / high - 0.23) / 0.78)
      bend.push(s * (1 - 0.25 * (i / rows)))
      if (i && j) { const a = i * (cols + 1) + j; idx.push(a - cols - 2, a - cols - 1, a - 1, a - 1, a - cols - 1, a) }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('bend', new T.Float32BufferAttribute(bend, 1))
  g.setIndex(idx)
  g.computeVertexNormals()
  // At the tip the cloth has no width, and a corner without a direction is black in the mirror.
  const { normal } = g.attributes
  for (let i = 0; i < normal.count; i++) if (abs(normal.getZ(i)) < 0.5) normal.setXYZ(i, 0, 0, normal.getZ(0))
  const waving = (s) => {
    s.uniforms.time = time
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bend;uniform float time;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float beat=time*3.1+modelMatrix[3].x;
      transformed.z+=bend*(.07*sin(beat-position.x*7.+position.y*1.7)+.03*sin(beat*2.3+position.y*5.)+.05);
      transformed.x-=bend*.03*(1.+sin(beat*.7));`)
  }
  const m = new T.MeshStandardMaterial({ map: sail, side: T.DoubleSide, roughness: 0.75, emissive: cloth, emissiveIntensity: 0.12 })
  m.onBeforeCompile = (s) => {
    waving(s)
    // Printed on both sides: from behind, sign and name are turned round, so that they can be
    // read there too. The sleeve at the pole stays where it is.
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec2 spot=vMapUv;
      if(!gl_FrontFacing&&spot.x>.078) spot.x=max(1.06-spot.x,.08);
      diffuseColor*=textureGrad(map,spot,dFdx(vMapUv),dFdy(vMapUv));`)
  }
  m.customProgramCacheKey = () => 'feather flag'
  const cast = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  cast.onBeforeCompile = waving
  cast.customProgramCacheKey = () => 'feather flag shadow'
  const turned = []
  for (const [k, f] of list.entries()) {
    const y = height(f.x, f.z), o = new T.Mesh(g, m)
    o.position.set(f.x, y, f.z)
    o.castShadow = true
    o.customDepthMaterial = cast
    group.add(o)
    turned.push([o, k])
    // The foot: a cross of steel with a ring of water on it.
    for (const a of [0.4, 0.4 + PI / 2]) poles.box(0.9, 0.02, 0.05, f.x, y + 0.03, f.z, 0x2b2d2f, { ry: a, metal: 0.4, rough: 0.5, r: 0 })
    poles.add(new T.TorusGeometry(0.27, 0.065, 8, phone ? 14 : 24), 0x1a1c1e, 0.5, 0, place(f.x, y + 0.075, f.z, PI / 2))
  }
  return {
    group, poles, line,
    // yaw: where the wind goes to.
    update(t, yaw) {
      time.value = t
      for (const [o, k] of turned) o.rotation.y = PI / 2 - yaw + 0.12 * sin(t * 0.43 + k * 2) + 0.05 * sin(t * 1.1 + k)
    },
    dispose() {
      sail.dispose()
      cast.dispose()
    },
  }
}

// ---- the warm tent. Its door looks to +z, the ground is y 0.
export function tent(b, { phone = false } = {}) {
  const { long, wide, high, cloth, lower, inside } = look.tent, w = wide / 2, l = long / 2, wall = high - 0.32
  const door = { half: 0.48, high: 1.72, x: -0.75 }
  const sheet = (corners, colour, { cut = 6, puff = 0, inner = false, shade = null, hole = null } = {}) => {
    // A field of cloth between four poles, blown out a little in the middle.
    const [a, c, d, e] = corners.map((q) => new T.Vector3(...q)), p = [], idx = [], n = phone ? 4 : cut
    const out = new T.Vector3().subVectors(c, a).cross(new T.Vector3().subVectors(e, a)).normalize()
    const at = (u, v) => {
      const q = a.clone().lerp(c, u).lerp(e.clone().lerp(d, u), v)
      const crease = 1 - max(abs(u - 0.5), abs(v - 0.5)) * 2
      return q.addScaledVector(out, puff * crease * (inner ? 1 : 1) - (inner ? 0.02 : 0))
    }
    const us = hole ? [0, hole[0] / 2, hole[0], (hole[0] + hole[1]) / 2, hole[1], (1 + hole[1]) / 2, 1] : Array.from({ length: n * 2 + 1 }, (_, k) => k / (n * 2)), vs = hole ? [0, hole[2] / 2, hole[2], 1] : us
    for (const v of vs) for (const u of us) p.push(...at(u, v))
    const W = us.length
    for (let r = 0; r + 1 < vs.length; r++) for (let k = 0; k + 1 < W; k++) {
      if (hole && us[k] >= hole[0] - 1e-6 && us[k + 1] <= hole[1] + 1e-6 && vs[r + 1] <= hole[2] + 1e-6) continue
      const q = r * W + k
      inner ? idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1) : idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W)
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(idx)
    if (!hole) g = g.toNonIndexed()
    g.computeVertexNormals()
    b.add(g, colour, 0.72, 0, null, shade)
  }
  const top = high + 0.12, foot = 0.32
  const sides = [
    [[-w, 0, l], [w, 0, l]], [[w, 0, l], [w, 0, -l]], [[w, 0, -l], [-w, 0, -l]], [[-w, 0, -l], [-w, 0, l]],
  ]
  const glow = (x, y, z) => 0.34 + 0.66 * Math.exp(-((x - 0.3) ** 2 + (y - 1.7) ** 2 + z ** 2) / 5)
  sides.forEach(([p, q], k) => {
    const up = (c, y) => [c[0], y, c[2]], hole = k ? null : [(w + door.x - door.half) / wide, (w + door.x + door.half) / wide, door.high / wall]
    sheet([up(p, 0), up(q, 0), up(q, wall), up(p, wall)], cloth, { puff: hole ? 0 : 0.13, hole, shade: (x, y) => (y < foot ? 0.55 : 1) })
    b.glow = 0.55
    sheet([up(p, 0), up(q, 0), up(q, wall), up(p, wall)], inside, { puff: hole ? 0 : 0.13, inner: true, hole, shade: glow })
    b.glow = 0
    // Four fields of the roof meet in the middle.
    const eave = [up(p, wall), up(q, wall)], mid = [0, top, 0]
    for (const inner of [false, true]) {
      const g = new T.BufferGeometry(), o = inner ? 0.02 : 0
      const pts = [eave[0], eave[1], mid].map(([x, y, z]) => [x, y - o, z])
      g.setAttribute('position', new T.Float32BufferAttribute(inner ? [...pts[1], ...pts[0], ...pts[2]] : pts.flat(), 3))
      g.computeVertexNormals()
      b.glow = inner ? 0.55 : 0
      b.add(g, inner ? inside : cloth, 0.72, 0, null, inner ? glow : null)
      b.glow = 0
    }
    // Poles show under the cloth as a light edge.
    b.rod(up(p, 0), up(p, wall), 0.018, new T.Color(cloth).multiplyScalar(0.7), { sides: 6 })
    b.rod(up(p, wall), up(q, wall), 0.016, new T.Color(cloth).multiplyScalar(0.75), { sides: 6 })
    b.rod(up(p, wall + 0.005), [0, top + 0.005, 0], 0.012, new T.Color(cloth).multiplyScalar(0.75), { sides: 6 })
    // Ropes to pegs in the snow.
    const [cx, , cz] = p, k2 = 1.42
    b.rod(up(p, wall), [cx * k2, 0.02, cz * k2], 0.006, 0xd9d4c6, { sides: 4 })
    b.rod([cx * k2, -0.05, cz * k2], [cx * (k2 + 0.02), 0.09, cz * (k2 + 0.02)], 0.01, 0x8d9294, { sides: 5, metal: 0.5, rough: 0.4 })
  })
  // The door: its cloth is rolled up over it, held by two ties.
  b.rod([door.x - door.half - 0.04, door.high + 0.03, l + 0.045], [door.x + door.half + 0.04, door.high + 0.03, l + 0.045], 0.065, new T.Color(cloth).multiplyScalar(0.92), { rough: 0.8, sides: 12 })
  for (const s of [-1, 1]) {
    b.add(new T.TorusGeometry(0.07, 0.008, 5, 14), 0xd9d4c6, 0.8, 0, place(door.x + s * 0.3, door.high + 0.03, l + 0.045, 0, PI / 2))
    b.box(0.03, door.high, 0.012, door.x + s * (door.half + 0.012), door.high / 2, l + 0.008, 0x14181a, { r: 0 })
  }
  // A clear window beside it would show nothing; the mark is there instead (see below).
  // Inside: a mat, two benches with rugs, a small stove with its pipe through the roof.
  b.glow = 0.4
  b.box(wide - 0.1, 0.03, long - 0.1, 0, 0.015, 0, 0x5a4a3c, { r: 0, rough: 0.95, shade: glow })
  for (const [x, z, turn, rug] of [[1.55, -0.1, PI / 2, 0x8f3a2e], [0.1, -1.6, 0, 0x3d5a6b]]) {
    const m = (u, v) => [x + cos(turn) * u + sin(turn) * v, z - sin(turn) * u + cos(turn) * v]
    const [bx, bz] = m(0, 0)
    b.box(2.1, 0.045, 0.36, bx, 0.45, bz, 0xb08a5a, { ry: turn, r: 0.01, shade: glow })
    for (const s of [-0.85, 0.85]) { const [px, pz] = m(s, 0); b.box(0.05, 0.43, 0.32, px, 0.22, pz, 0x8d6c45, { ry: turn, r: 0, shade: glow }) }
    b.box(1.5, 0.03, 0.4, bx, 0.485, bz, rug, { ry: turn, r: 0.012, rough: 1, shade: glow })
  }
  b.glow = 0
  const sx = -1.45, sz = -1.35
  b.box(0.42, 0.4, 0.5, sx, 0.42, sz, 0x1d1e20, { r: 0.02, rough: 0.5, metal: 0.3 })
  b.glow = 2.5
  b.box(0.2, 0.14, 0.012, sx, 0.44, sz + 0.256, 0xff7a24, { r: 0, rough: 1 })
  b.glow = 0
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.03, 0.22, 0.03, sx + x * 0.17, 0.11, sz + z * 0.2, 0x1d1e20, { r: 0 })
  b.rod([sx, 0.6, sz], [sx, high + 0.75, sz], 0.045, 0x6d7073, { metal: 0.6, rough: 0.45, sides: 14 })
  b.add(new T.ConeGeometry(0.085, 0.07, 14), 0x6d7073, 0.45, 0.6, place(sx, high + 0.84, sz))
  b.box(0.3, 0.012, 0.3, sx, wall + 0.12, sz, 0x8f9496, { r: 0, metal: 0.5, rough: 0.4, rx: -0.12, rz: 0.12 })
  // A lamp in the middle.
  b.rod([0, top - 0.05, 0], [0, 1.72, 0], 0.005, 0x1b1c1d, { sides: 4 })
  b.glow = 5
  b.add(new T.SphereGeometry(0.05, 12, 8), 0xffe2a6, 1, 0, place(0, 1.68, 0))
  b.glow = 0
  return { door, pipe: [sx, high + 0.9, sz], half: [w, l] }
}
// The white mark on the front of the tent, right of the door.
export function tentMark() {
  const map = painted(512, 512, (g) => drawMark(g, 256, 256, 236), { repeat: false })
  const m = new T.Mesh(new T.PlaneGeometry(0.95, 0.95), new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
  m.position.set(0.95, 1.08, look.tent.long / 2 + 0.015)
  m.renderOrder = 1
  return m
}
