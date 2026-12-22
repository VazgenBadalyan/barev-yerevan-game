import * as T from 'three'
import { resident } from './residents.js'
import { PI, box, orb, cyl, mat, paint, std, label, decal, shade } from './engine.js'
import { cashier, storeFrame, shopLevel, groceries, shopSteps, shopSize, storeId } from './cityShopPlan.js'
const dark = 0x343435,
  stone = 0xb5947b,
  shell = 0xd1b395,
  pale = 0xf9e7c9,
  zinc = 0x948e82,
  scarlet = 0xb6222d,
  oak = 0x9d603c,
  trim = 0x563b30,
  side = [-1, 1],
  y = shopLevel
const { half, length, door } = shopSize
function wordmark() {
  const map = paint(1024, 192, (g, w, h) => {
    g.fillStyle = '#f7f4e9'
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '950 147px "Barlow Condensed", sans-serif'
    g.fillStyle = '#c31228'
    g.fillText('CITY', 512, 79, 213)
    g.fillStyle = '#13367c'
    g.font = '900 27px "Barlow Condensed", sans-serif'
    g.fillText('Y E R E V A N', 512, 162, 198)
    for (let [x, hy, en] of [
      [212, 'ՄԻՇՏ ՑԱԾՐ ԳՆԵՐ', 'ALWAYS LOW PRICES'],
      [812, 'ՕՆԼԱՅՆ ԳՆՈՒՄՆԵՐ', 'ONLINE SHOPPING'],
    ]) {
      g.fillStyle = '#b7102d'
      g.font = '900 35px "Noto Sans Armenian", sans-serif'
      g.fillText(hy, x, 79, 317)
      g.fillStyle = '#26437b'
      g.font = '800 30px "Barlow Condensed", sans-serif'
      g.fillText(en, x, 123, 315)
    }
  })
  return std(0xffffff, { map, emissiveMap: map, emissive: 0x776961, emissiveIntensity: 0.72 })
}
// The front edge is recessed around an open shop. Retain the far three
// survey edges and the staggered mix of glazed and open loggias above it.
export function apartment75(f) {
  const centre = -16.2,
    width = 98.78
  box(0x7d7069, centre, 33.27, -6.97, width, 0.191, 14.03)
  for (let [e, w, front] of [
    [f.shift(centre, 0), width, true],
    [f.shift(centre, -13.94, PI), width, false],
    [f.shift(33.19, -6.97, -PI / 2), 13.94, false],
    [f.shift(-65.59, -6.97, PI / 2), 13.94, false],
  ]) {
    const n = w > 40 ? 28 : 4,
      bay = w / n
    e.panel(0, front ? 4.24 : -0.296, 33.21, 0, w, shell, 1)
    e.box(trim, 0, 33.267, 0.1, w + 0.12, 0.239, 0.334)
    if (!front) {
      e.panel(0, -0.4, 1.163, 0.048, w, 0x877563)
      for (let i = 0; i < n; i++) e.window((i + 0.5 - n / 2) * bay, 1.27, 3.41, 1.721, 0.08, i)
    }
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * bay
      const balcony = w > 40 && [0, 1, 3, 6].includes(i % 7)
      if (balcony) e.box(stone, x - bay * 0.467, 18.81, 0.489, 0.17, 28.92, 1.089)
      for (let j = 0; j < 9; j++) {
        const lo = 4.32 + j * 3.21,
          seed = i * 39 + 13 * j
        if (!balcony) {
          e.window(x, lo + 0.794, lo + 2.616, 2.06, 0.063, seed)
          if (seed % 5 === 0) {
            e.box(0xdad8cc, x + 0.586, lo + 0.371, 0.201, 0.774, 0.456, 0.454)
            e.box(0x716f69, x + 0.488, lo + 0.371, 0.439, 0.442, 0.314, 0.034)
          }
          continue
        }
        e.box(0xd7c0ab, x, lo + 0.024, 0.498, bay, 0.162, 1.171)
        const open = (31 * i + j) % 5 === 1
        const c = [0x835747, 0xceac97, 0xbdb8aa, 0xf2e2d0][(i * 11 + 7 * j) % 4]
        e.panel(x, lo + 0.64, lo + 2.963, open ? 0.084 : 0.927, bay - 0.23, 0x98a9ae, 6 + (seed % 6))
        e.box(open ? stone : c, x, lo + 0.549, 0.952, bay - 0.11, 0.912, 0.147)
        e.box(trim, x, lo + 1.031, 0.969, bay - 0.068, 0.051, 0.102)
        if (!open) {
          for (let k = -2; k <= 2; k++) e.box(c, x + k * bay * 0.229, lo + 2.011, 0.991, 0.071, 2.074, 0.123)
          e.box(c, x, lo + 2.593, 0.983, bay - 0.146, 0.059, 0.106)
        } else if (j % 2) e.box(0x587137, x, lo + 1.17, 1.039, 0.928, 0.271, 0.216)
      }
    }
  }
  for (let [l, r] of [
    [-65.59, -half],
    [half, 33.19],
  ]) {
    const w = r - l,
      x = (l + r) / 2,
      n = Math.round(w / 3.278)
    f.panel(x, -0.43, 4.27, 0.006, w, 0x867664, 1)
    f.box(0x413d39, x, 3.448, 0.305, w, 0.889, 0.791)
    for (let j = 0; j < n; j++) {
      const u = l + ((j + 0.5) * w) / n
      f.panel(u, 0.183, 3.153, 0.13, w / n - 0.174, 0xb2bbc5, j % 4 === 0 ? 8 : 12 + ((j * 7) % 9))
      f.box(dark, u, 1.641, 0.162, 0.075, 2.983, 0.107)
      f.box(dark, u, 2.577, 0.171, w / n, 0.081, 0.109)
    }
  }
  f.sign(label('EXTERIOR', '#342e2a', '#fff1d4', 7), -34.1, 3.495, 0.713, 6.804, 0.746)
  f.sign(label('ՆԱՐ-ԴՈՍ   75', '#133867', '#fff6ce', 6), 14.52, 3.481, 0.713, 2.685, 0.438)
  for (const s of side) {
    box(0x635a53, s * half, 2.225, -6.3, 0.18, 4.623, length)
    const w = half - door
    box(0x5a4a44, s * (door + w / 2), 0.367, -0.217, w, 0.91, 0.468)
    box(zinc, s * (door + w / 2), 3.838, -0.184, w, 1.081, 0.422)
    for (let i = 0; i <= 5; i++) box(dark, s * (door + (w * i) / 5), 2.099, -0.133, 0.107, 2.631, 0.128)
    box(ironBlue, s * (door + w / 2), 2.73, -0.133, w, 0.096, 0.125)
    box(0x32312e, s * door, 2.143, 0.006, 0.12, 3.014, 0.193)
    box(0xd2c6b0, s * 3.774, 1.033, 0.252, 0.441, 2.309, 0.624)
  }
  box(0xd2c8b5, 0, 4.099, 0.288, 24.489, 0.462, 1.009)
  for (let j = -50; j <= 50; j++) box(0xa69e91, j * 0.237, 3.733, 0.099, 0.035, 0.763, 0.178)
  box(pale, 0, 3.908, 0.516, 8.473, 1.476, 0.754)
  decal(wordmark(), 0, 3.91, 0.901, 8.353, 1.44)
  for (let j = -3; j <= 3; j++) box(mat.bulb, j, 3.149, 0.57, 0.17, 0.033, 0.174)
  for (let j = 0; j < shopSteps.count; j++) {
    const d = shopSteps.depth - j * shopSteps.run
    box(0x968578, 0, (j + 0.499) * shopSteps.rise, d / 2, 7.585, shopSteps.rise, d)
    box(0xd4cec2, 0, (j + 1) * shopSteps.rise - 0.019, d / 2, 7.611, 0.037, d + 0.029)
  }
  for (let j = 0; j < 2; j++) {
    const u = (j ? 1 : -1) * 3.21
    for (let z of [0.29, 2.26]) box(zinc, u, 1.123 - 0.27 * z, z, 0.056, 1.01, 0.055)
    box(zinc, u, 1.35, 1.277, 0.067, 0.067, 2.352, undefined, 0.278)
  }
}
const ironBlue = 0x213647
export const shopModel = [storeId, storeFrame, apartment75]
function fixtures() {
  const white = 0xfff7de
  box(0x695242, 0, y + 1.912, -length, half * 2, 4.32, 0.16)
  box(0x554b40, 0, y + 3.52, -6.34, half * 2, 0.18, length)
  box(0xbcac93, 0, y - 0.066, -6.308, half * 2, 0.12, length + 0.01)
  for (let i = -12; i <= 12; i++)
    for (let j = 0; j < 13; j++)
      box((i + j) % 2 ? 0xe8e3d6 : 0xdedace, i * 0.972, y - 0.013, -0.483 - j * 0.963, 0.956, 0.025, 0.947)
  for (let j = 0; j < 4; j++) {
    box(0x55473e, 0, y + 3.338, -1.583 - j * 3.139, 24, 0.201, 0.36)
    for (let i = -4; i <= 4; i++) box(mat.bulb, i * 2.63, y + 3.219, -1.583 - j * 3.139, 2.424, 0.066, 0.217)
  }
  const cartons = [0x92282b, 0x99a557, 0xd5be74, 0xe0d6bd, 0xd77536, 0x455973, 0xa2402e, 0xc6a855]
  // Shelves return around the corners, leaving a separate aisle alongside each stand.
  function shelf(x, z, angle, n) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    function slot(m, a, b, d, w, h, l) {
      box(m, x + a * c + d * s, y + b, z - a * s + d * c, w, h, l, undefined, 0, angle)
    }
    slot(trim, 0, 1.04, 0, n, 2.08, 0.781)
    slot(0xf3cf99, 0, 2.124, 0.013, n, 0.183, 1.083)
    for (let j = 0; j < 5; j++) {
      const v = 0.248 + j * 0.368
      slot(oak, 0, v, 0.41, n, 0.084, 0.467)
      slot(white, 0, v + 0.016, 0.671, n, 0.047, 0.021)
      for (let i = 0; i < n * 5; i++) {
        const a = (i + 0.5) / 5 - n / 2
        const h = 0.284 - 0.022 * ((Math.floor(i / 4) + j) % 4)
        if (!angle && x > 0) {
          const u = x + a,
            depth = z + 0.54
          const tint = i % 12 < 6 ? 0x368773 : 0x69a7c9
          cyl(tint, u, y + v + 0.154, depth, 0.073, 0.224)
          cyl(0xfdf0cb, u, y + v + 0.144, depth, 0.074, 0.078)
          cyl(tint, u, y + v + 0.277, depth, 0.039, 0.045)
          cyl(i % 12 < 6 ? scarlet : ironBlue, u, y + v + 0.311, depth, 0.04, 0.023)
          continue
        }
        if (!angle) {
          const tint = [0x21699c, 0xbd3632, 0x478785][Math.floor(i / 7) % 3]
          slot(white, a, v + 0.167, 0.504, 0.172, 0.249, 0.206)
          slot(tint, a, v + 0.159, 0.611, 0.169, 0.088, 0.017)
          slot(tint, a, v + 0.301, 0.504, 0.123, 0.019, 0.169)
          continue
        }
        slot(cartons[(Math.floor(i / 5) * 3 + 3 * j) % 8], a, v + 0.04 + h / 2, 0.504, 0.176, h, 0.208)
        slot(white, a, v + 0.159, 0.614, 0.155, 0.046, 0.022)
      }
    }
  }
  for (let s of side) {
    shelf(s * 11.785, -6.229, (-s * PI) / 2, 11)
    shelf(s * 6.935, -12.118, 0, 9)
    const aisle = label(
      s < 0 ? 'ԿԱԹՆԱՄԹԵՐՔ   /   DAIRY' : 'ՀԱՆՔԱՅԻՆ ՋՈՒՐ   /   WATER',
      '#204955',
      '#fff2ce',
      6,
    )
    box(ironBlue, s * 6.935, y + 2.629, -11.78, 4.12, 0.614, 0.128)
    decal(aisle, s * 6.935, y + 2.629, -11.706, 4.085, 0.593)
  }
  for (let [j, q] of groceries.entries()) {
    const { x, z } = q
    shade(x, y + 0.009, z, 3.366, 4.49)
    box(oak, x, y + 0.425, z, 1.581, 0.849, 2.447)
    for (let k = -4; k <= 4; k++) box(0xbb8757, x, y + 0.453, z + k * 0.268, 1.614, 0.513, 0.231)
    for (let s of side) {
      box(trim, x + s * 0.791, y + 0.895, z, 0.055, 0.236, 2.491)
      box(trim, x, y + 0.895, z + s * 1.223, 1.641, 0.236, 0.075)
    }
    box(0x3b4026, x, y + 0.893, z, 1.483, 0.069, 2.399)
    for (let i = -4; i <= 4; i++)
      for (let l = -5; l <= 5; l++) {
        const u = x + i * 0.161 + 0.018 * Math.sin(l),
          v = z + l * 0.201 + 0.038 * Math.cos(i)
        const c = y + 1.01 + 0.067 * Math.cos(l * 3 + i * 7)
        if (j === 0 || j === 1) {
          const radius = j ? 0.185 : 0.153
          const tint = j ? ((i + l) % 2 ? 0xa51b18 : 0xcc4230) : (i - l) % 3 ? 0xffab31 : 0xff8124
          orb(tint, u, c, v, radius, radius, radius)
          if (j === 1) cyl(0x89311b, u, c + 0.097, v, 0.029, 0.037)
          if ((i + 3 * l) % 7 === 0)
            orb(0x5e822c, u + 0.044, c + radius * 0.53, v, 0.112, 0.025, 0.052, undefined, 0, l, 0.28)
        } else if (i % 3 === 0 && l % 2 === 0) {
          const top = y + 1.104 + 0.02 * Math.cos(i + l)
          if (j === 2) {
            // Folded sheets of lavash, blistered from the tonir.
            for (let t = 0; t < 7; t++)
              box(
                t % 2 ? 0xeec48c : 0xffdfaa,
                u,
                top - 0.026 * t,
                v,
                0.417,
                0.025,
                0.314,
                undefined,
                0,
                0.046 * Math.sin(i + t + l),
              )
            for (let k = 0; k < 9; k++)
              orb(
                k % 2 ? 0xb77838 : 0xcf9656,
                u + 0.171 * Math.sin(23 * k + l),
                top + 0.013,
                v + 0.116 * Math.cos(17 * k + i),
                0.043,
                0.007,
                0.029,
              )
          } else {
            for (let t = 0; t < 2; t++) cyl(0xad5b1c, u, top - 0.083 * t, v, 0.173, 0.081)
            orb(0xe29b38, u, top + 0.042, v, 0.352, 0.06, 0.352)
            for (let k of side)
              for (let a of side)
                box(
                  0x994518,
                  u + (k > 0 ? a * 0.046 : 0),
                  top + 0.068,
                  v + (k < 0 ? a * 0.046 : 0),
                  0.177,
                  0.007,
                  0.009,
                  undefined,
                  0,
                  k < 0 ? 0 : PI / 2,
                )
          }
        }
      }
    box(dark, x, y + 1.403, z, 0.042, 1.02, 0.062)
    const price = label(q.hy + ' · ' + q.price + ' ֏', '#304c3a', '#fff4c6', 5.5)
    box(dark, x, y + 1.873, z, 1.841, 0.418, 0.067)
    for (let s of side) decal(price, x, y + 1.873, z + 0.04 * s, 1.822, 0.394, s === 1 ? 0 : PI)
  }
  box(scarlet, 0, y + 0.489, -9.85, 3.46, 0.978, 1.134)
  box(dark, 0, y + 1.016, -9.85, 3.54, 0.132, 1.175)
  box(0xddd6c8, 0, y + 0.781, -9.276, 3.46, 0.081, 0.045)
  box(black, 0.829, y + 1.379, -9.824, 0.638, 0.418, 0.106)
  box(black, 0.829, y + 1.157, -9.824, 0.096, 0.261, 0.104)
  box(0x4b7860, 0.829, y + 1.379, -9.756, 0.552, 0.337, 0.044)
  for (let k of side) box(zinc, k * 1.34, y + 3.128, -9.76, 0.021, 0.713, 0.021)
  box(scarlet, 0, y + 2.769, -9.76, 3.72, 0.632, 0.093)
  decal(label('ԴՐԱՄԱՐԿՂ   /   CHECKOUT', '#bd1926', '#ffffff', 6), 0, y + 2.774, -9.701, 3.702, 0.618)
}
const black = 0x22242b
export function marketLife(build) {
  const staff = []
  const room = build(storeFrame, 'Երևան Սիթի · Նար-Դոս 75', () => {
    fixtures()
    for (let [i, [model, tile, shirt, x, z, angle]] of [
      [2, 1, 0xb7232c, cashier.x, cashier.z, 0],
      [5, 5, 0xeab474, -9.295, -4.34, -1.37],
      [3, 8, 0x54706c, 4.824, -3.139, -1.67],
      [6, 11, 0xcac5b9, 9.239, -8.227, 1.29],
    ].entries()) {
      const q = resident(0, () => new T.Object3D(), model, { serial: i, tile, shirt })
      q.pos.set(x, y, z)
      q.group.rotation.y = angle
      staff.push(q)
    }
  })
  let previous = 0
  return (p, t) => {
    const d = Math.hypot(p.x - room.position.x, p.z - room.position.z)
    room.visible = d < 112
    if (!room.visible) return
    const dt = Math.max(0, Math.min(0.055, t - previous))
    previous = t
    for (let [i, q] of staff.entries()) {
      q.group.visible = d < 43
      if (!q.group.visible) continue
      q.move(dt, 0)
      q.bones.Head.rotation.y += 0.25 * Math.sin(i * 2.18 + t * 0.714)
      if (i === 0) {
        q.bones.UpperArm_R.rotation.x -= 0.33
        q.bones.LowerArm_R.rotation.x -= 0.81 + 0.15 * Math.sin(t * 2.53)
      }
    }
  }
}
