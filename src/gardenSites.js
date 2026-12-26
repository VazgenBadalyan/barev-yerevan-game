import { memorialTime } from './tsitsernakaberd.js'
import { hamalirTime } from './hamalir.js'
import { artists, easels, marketTrees } from './museumPlan.js'
import { goods } from './vernissageArt.js'
import * as T from 'three'
import {
  tree,
  vegetation,
  box,
  orb,
  cyl,
  mesh,
  cone,
  paintNow,
  std,
  solid,
  decal,
  TAU,
  PI,
  scene,
  flush,
} from './engine.js'
import { frame } from './sites.js'
import { east, south, distance } from './streets.js'

const wood = 0x805032
function canvasArt(i) {
  return std(0xffffff, {
    map: paintNow(280, 220, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, ['#5c9ebb', '#32668f', '#f89e47', '#167c9c'][i % 4])
      sky.addColorStop(0.64, '#f4d399')
      sky.addColorStop(1, '#629d51')
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#fbdb8a'
      c.beginPath()
      c.arc(50 + i * 14, 44, 19, 0, TAU)
      c.fill()
      for (let j = 0; j < 4; j++) {
        const x = 48 + ((i * 38 + j * 86) % 206),
          y = 44 + 21 * j
        c.fillStyle = ['#b8b4c4', '#7875a0', '#685f83', '#52694e'][j]
        c.beginPath()
        c.moveTo(x - 208, 193)
        c.lineTo(x, y)
        c.lineTo(x + 199, 193)
        c.closePath()
        c.fill()
        c.fillStyle = '#fff0cc'
        c.beginPath()
        c.moveTo(x - 39, y + 34)
        c.lineTo(x, y)
        c.lineTo(x + 39, y + 29)
        c.lineTo(x + 6, y + 21)
        c.lineTo(x - 8, y + 28)
        c.fill()
      }
      for (let k = 0; k < 75; k++) {
        const x = (67 * k + i * 42) % w,
          y = 130 + Math.sin(k) * 19 + k * 0.94
        c.fillStyle = ['#c0522e', '#eda733', '#65762e', '#b04d36', '#994933', '#255945', '#d78239'][
          (k + i) % 7
        ]
        c.beginPath()
        c.ellipse(x, y, 12, 17, k * 0.36, 0, TAU)
        c.fill()
      }
      if (i % 3 === 1) {
        c.fillStyle = '#613e35'
        c.fillRect(93, 107, 85, 88)
        c.fillRect(116, 63, 37, 51)
        c.fillStyle = '#d79e57'
        c.fillRect(98, 115, 74, 72)
        c.fillRect(120, 66, 29, 50)
        c.fillStyle = '#522f29'
        c.fillRect(126, 146, 18, 41)
        for (const [x, y, r] of [
          [135, 113, 56],
          [134, 66, 24],
        ]) {
          c.beginPath()
          c.moveTo(x - r, y)
          c.lineTo(x, y - r)
          c.lineTo(x + r, y)
          c.fill()
        }
      }
      if (i % 3 === 2) {
        c.fillStyle = '#3b6654'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ba754e'
        c.fillRect(0, 169, w, 51)
        c.fillStyle = '#4e8ab1'
        c.beginPath()
        c.ellipse(139, 151, 58, 63, 0, 0, TAU)
        c.fill()
        for (let k = 0; k < 21; k++) {
          const a = k * 2.45
          c.fillStyle = ['#e79230', '#ee5737', '#ffdab5', '#922c34'][(i + k) % 4]
          c.beginPath()
          c.arc(139 + Math.cos(a) * (k * 5), 74 + Math.sin(a) * (k * 2.45), 21, 0, TAU)
          c.fill()
        }
      }
      c.strokeStyle = '#eed287'
      c.lineWidth = 6
      c.strokeRect(5, 5, w - 10, h - 10)
    }),
  })
}
function seatedStone(comp) {
  const m = comp ? 0x4b5148 : 0xd8d3c8
  const y = comp ? 0.28 : 1.1
  cyl(0x8a8173, 0, 0.11, 0, 2.29, 0.24)
  if (!comp) box(0xc9c2b5, 0, 0.63, 0, 2.13, 1.02, 2.2)
  const geo = new T.LatheGeometry(
    [
      [0.92, 0],
      [0.91, 0.21],
      [0.74, 0.65],
      [0.64, 1.06],
      [0.56, 1.19],
      [0.63, 1.81],
      [0.59, 2.14],
      [0.34, 2.29],
      [0.19, 2.37],
    ].map((p) => new T.Vector2(...p)),
    15,
  )
  const robe = mesh(geo, std(m), 0, y, 0.62)
  robe.rotation.x = -0.28
  orb(m, 0, y + 2.39, -0.08, 0.39, 0.53, 0.4)
  orb(m, 0, y + 2.63, -0.09, 0.62, 0.81, 0.65)
  orb(m, 0, y + 2.61, 0.23, 0.105, 0.171, 0.114)
  orb(m, 0, y + 2.42, 0.126, 0.48, comp ? 0.47 : 0.24, 0.39)
  for (const k of [-1, 1]) {
    orb(m, k * 0.54, y + 1.8, 0.11, 0.33, 1.16, 0.38, undefined, -0.47)
    orb(m, k * 0.424, y + 1.34, 0.65, 0.28, 0.91, 0.27, undefined, 1.23, 0, -k * 0.35)
    orb(m, k * 0.28, y + 1.27, 0.92, 0.246, 0.212, 0.39)
    orb(m, k * 0.36, y + 1.13, 0.67, 0.62, 0.62, 1.18)
    orb(m, k * 0.36, y + 0.61, 1.11, 0.53, 1.29, 0.51, undefined, -0.21)
    if (comp) {
      cyl(m, k * 0.53, 0.96, -0.56, 0.19, 2.12, 0, 0, k * 0.43)
      cyl(m, k * 0.68, 1.16, -0.6, 0.089, 1.12, 0, 0, -k * 1.16)
    }
  }
  solid(0, 0.45, 2.13, 2.97, 0, 3.94)
}
function exhibition() {
  for (const { x, z, h, kind } of marketTrees) {
    tree(x, 0, z, h, kind, z * 3.75)
    vegetation.at(-1).userData.site = artists.site.world(x, z)
  }
  // Flower borders around the plinth and the narrow grass verge.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 45; j++) {
      const a = j * 2.4,
        x = side * (2.67 + 0.342 * Math.sin(a)),
        z = -2.25 + j * 0.117
      orb(0x49612d, x, 0.184, z, 0.54, 0.451, 0.428)
      orb(
        [0xc53226, 0xff6e4e, 0xe7ac4e, 0xf5d3aa][j % 4],
        x,
        0.382 + 0.086 * Math.cos(a),
        z,
        0.166,
        0.162,
        0.165,
      )
    }
  }

  const arts = Array.from({ length: 10 }, (_, i) => canvasArt(i))
  const featured = goods('saryan')
  for (const { x, z, i, s, angle } of easels) {
    const a = -angle,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const k = i - 2,
      show = s === -1 && k >= 0 && k < 3
    const m = show ? featured[k].material : arts[(i + (s === 1 ? 5 : 0)) % 10]
    for (const d of [-1, 1])
      box(wood, x + d * 0.516 * cs, 0.972, z - d * 0.516 * sn, 0.078, 1.937, 0.071, null, 0, a, d * 0.098)
    box(0x613821, x, 1.214, z, 1.699, 1.218, 0.113, null, 0, a)
    decal(m, x + sn * 0.068, 1.214, z + cs * 0.068, 1.603, 1.114, a)
    box(wood, x, 0.573, z, 1.78, 0.086, 0.256, null, 0, a)
    box(wood, x - 0.34 * sn, 0.91, z - 0.34 * cs, 0.079, 1.71, 0.066, null, 0.44, a)
    if (i % 3 !== 1) {
      box(0xad8357, x + 0.391 * sn, 0.291, z + 0.391 * cs, 0.863, 0.571, 0.056, null, -0.12, a)
      decal(arts[(i * 3 + 1) % 10], x + 0.424 * sn, 0.29, z + 0.424 * cs, 0.801, 0.52, a, -0.12)
    }
  }
}
function playground() {
  const metal = 0x244b58,
    red = 0xb8462b,
    yellow = 0xe3aa43
  cyl(0x3b5f67, 0, 0.145, 0, 6.3, 0.29)
  cyl(metal, 0, 2.46, 0, 0.47, 4.82)
  solid(0, 0, 8.96, 8.96, 0, 2)
  flush()
  const start = scene.children.length
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10,
      c = Math.cos(a),
      s = Math.sin(a)
    const color = [red, yellow, 0xe2ded3, 0x387f95, 0x549575][i % 5]
    box(metal, c * 2.28, 1.69, s * 2.28, 4.75, 0.132, 0.21, null, 0, -a, 0.25 * Math.sin(a * 3))
    const x = c * 4.66,
      z = s * 4.66,
      y = 1.69 + 0.57 * Math.sin(a * 3)
    orb(color, x, y, z, 1.26, 0.81, 2.33, undefined, 0, -a)
    orb(0x234059, x, y + 0.39, z, 0.76, 0.56, 1.12, undefined, 0, -a)
    box(color, x, y - 0.05, z, 2.53, 0.095, 0.66, null, 0, -a)
  }
  cone(red, 0, 4.12, 0, 1.36, 1.91)
  flush()
  const spinner = new T.Group()
  spinner.add(...scene.children.slice(start))
  scene.add(spinner)
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = 9.71 * k,
        z = 6.87 - i * 4.51
      box(i % 2 ? yellow : red, x, 1.26, z, 2.86, 2.52, 3.38)
      box(0xefd6a8, x - k * 1.41, 1.68, z, 0.27, 1.1, 2.98)
      cone(i % 2 ? red : yellow, x, 3.04, z, 2.61, 1.45)
    }
  }
  return spinner
}
export function gardenSites(build) {
  const at = (x, z, a = 0) => frame(east + x, south + z, a)
  let spinner
  const items = [
    build(artists.site, 'Սարյան · outdoor gallery', exhibition),
    build(at(106, -244, 0.2), 'Կոմիտաս', () => seatedStone(true)),
    build(at(-669, 918), 'Մանկական այգի', () => {
      spinner = playground()
    }),
  ]
  return (p, t) => {
    for (const item of items) item.visible = distance(p, item.position) < 456
    if (spinner) spinner.rotation.y = t * 0.36
    memorialTime(t)
    hamalirTime(t)
  }
}
