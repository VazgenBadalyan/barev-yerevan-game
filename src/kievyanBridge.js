import * as T from 'three'
import { kievyan, deckY, halfLength, piers } from './kievyanPlan.js'
import { box, cyl, decal, mat, orb, paint, PI, std } from './engine.js'
import { Stone, masonry } from './stonework.js'

const concrete = 0x9a978f,
  light = 0xaeaba3,
  black = 0x45474a,
  yellow = 0xd9a821
const sides = [-1, 1]
// Four separate concrete ribs, with an open space between the arch and
// the deck. The piers land outside the three lower road corridors.
function viaduct() {
  const b = new Stone(masonry(), false, 0, (x, z) => ({ x, z }))
  const f = b.frame(0, 0),
    length = 2 * halfLength
  const underside = (x) => -3.79 - 38.44 * (x / 69.2) ** 2
  const positions = [-9.66, -3.24, 3.24, 9.66]
  for (const z of positions) {
    const p = (x, h, d) => [x, underside(x) + h, z + d]
    for (let i = 0; i < 92; i++) {
      const l = ((i - 46) * 69.2) / 46,
        r = ((i - 45) * 69.2) / 46
      for (let s of sides) {
        const d = s * 0.972
        f.quad([p(l, 0, d), p(r, 0, d), p(r, 2.596, d), p(l, 2.596, d)], 21, i % 5 ? concrete : 0x93908a)
      }
      for (const y of [0, 2.596])
        f.quad([p(l, y, -0.972), p(r, y, -0.972), p(r, y, 0.972), p(l, y, 0.972)], 21, y ? light : 0x6c6a65)
    }
    for (let j = -6; j <= 6; j++) {
      const x = j * 10.56,
        y = underside(x) + 1.916
      if (y < -2.26) box(light, x, (y - 1.32) / 2, z, 0.94, -y - 1.32, 1.218)
    }
    box(concrete, 0, -1.246, z, length, 1.594, 1.434)
  }
  for (let x of piers) {
    const depth = Math.abs(x) === 70 ? 45 : Math.abs(x) === 81 ? 35 : Math.abs(x) === 100 ? 21 : 9
    // The heads end under the asphalt, or they flicker through it.
    for (const z of positions) box(concrete, x, -depth / 2 - 0.15, z, 2.26, depth - 0.3, 2.71)
    box(0x9b9890, x, -2.026, 0, 3.091, 1.241, 23.122)
    box(0x74716b, x, -depth + 1.15, 0, 3.702, 3.227, 23.413)
    if (depth >= 35) box(concrete, x, -18.604, 0, 1.792, 1.37, 21.116)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 10.56
    box(0x86837c, x, underside(x) + 1.365, 0, 0.928, 1.067, 19.33)
    box(concrete, x, -2.468, 0, 1.341, 1.597, 21.852)
  }
  b.finish('Կիևյան կամուրջ')
  box(concrete, 0, -0.674, 0, length, 1.144, 26.12)
  // Brighter than the texture alone: the streets at both ends are paler too.
  box(mat.road, 0, -0.111, 0, length, 0.222, 20.61, new T.Color(2.3, 2.3, 2.35))
  for (let s of sides) {
    const z = 12.824 * s
    box(mat.floor, 0, -0.083, 11.669 * s, length, 0.351, 2.729, 0xcfccc6)
    box(0x6b6864, 0, -0.637, z, length, 0.25, 0.83)
    box(0xf4e8d1, 0, 0.013, 0.143 * s, length, 0.019, 0.112)
    box(0xf4e8d1, 0, 0.013, 10.032 * s, length, 0.019, 0.136)
    for (let k = -22; k <= 22; k++)
      for (let d of [3.41, 6.809]) box(0xeee2d1, k * 6, 0.013, s * d, 3, 0.015, 0.124, null, 0, 0, 0, false)
    // The railing of black cast iron, after "Yerevan, Kiev Bridge, Kiev Street,
    // Armenia" of 2014 by Vyacheslav Argenberg (CC BY 4.0): thick posts, a broad rail
    // and between them arches above and below a field of worn brass knobs.
    const n = 90,
      w = length / n
    box(black, 0, 1.17, z, length, 0.12, 0.32)
    box(black, 0, 1.075, z, length, 0.07, 0.2)
    box(black, 0, 0.16, z, length, 0.14, 0.2)
    for (let j = 0; j <= n; j++) {
      const x = w * (j - n / 2)
      box(black, x, 0.62, z, 0.27, 1.16, 0.27)
      for (const y of [0.16, 0.5, 0.78]) box(0x54575a, x, y, z, 0.32, 0.07, 0.32, null, 0, 0, 0, false)
      box(black, x, 1.18, z, 0.42, 0.16, 0.42)
      if (j < n) for (const d of sides) decal(lattice(), x + w / 2, 0.64, z + 0.045 * d, w - 0.27, 0.86)
    }
    // A yellow pipe on a kerb of dark blocks keeps the cars off the pavement.
    const guard = 10.52 * s
    box(0x3f4042, 0, 0.2, guard, length, 0.24, 0.2)
    for (let x = -length / 2 + 1; x < length / 2; x += 4) box(0xd6d3ca, x, 0.2, guard, 1.4, 0.245, 0.206, null, 0, 0, 0, false)
    cyl(yellow, 0, 0.61, guard, 0.065, length - 0.4, 0, 0, PI / 2)
    for (let x = -length / 2 + 1; x < length / 2; x += 2) box(yellow, x, 0.44, guard, 0.07, 0.28, 0.1, null, 0, 0, 0, false)
    // Black posts beside it, each with two lamps on bent arms.
    for (let x = -11 * 12.1; x <= 11 * 12.1 + 0.1; x += 24.2) {
      const a = 10.86 * s
      cyl(black, x, 0.62, a, 0.17, 1.1)
      cyl(black, x, 4.6, a, 0.09, 8.9)
      box(black, x, 7.3, a, 0.07, 0.07, 1.5, null, 0, 0, 0, false)
      for (const k of sides) {
        box(black, x + k * 0.2, 9.12, a, 0.62, 0.06, 0.06, null, 0, 0, k * 0.95)
        box(black, x + k * 0.72, 9.55, a, 0.75, 0.06, 0.06, null, 0, 0, k * 0.42)
        box(black, x + k * 1.32, 9.66, a, 0.56, 0.06, 0.06, null, 0, 0, k * -0.12)
        box(0xb9b9b4, x + k * 1.66, 9.62, a, 0.6, 0.13, 0.28)
        orb(mat.bulb, x + k * 1.68, 9.53, a, 0.46, 0.12, 0.22)
      }
    }
  }
}
// One panel of the railing: six arches that cross each other at the top, the same
// upside down at the foot, knobs between them.
let iron
function lattice() {
  if (iron) return iron
  const map = paint(768, 232, (c, w, h) => {
    const step = w / 6
    const arches = (width, tone, off) => {
      c.lineWidth = width
      c.strokeStyle = tone
      for (const up of [0, 1])
        for (let i = -1; i < 7; i++) {
          c.beginPath()
          const x = (i + 0.5) * step
          c.ellipse(x, up ? h * 0.45 + off : h * 0.55 + off, step * 0.62, h * 0.44, 0, up ? Math.PI : 0, up ? 2 * Math.PI : Math.PI)
          c.stroke()
        }
    }
    arches(19, '#34373a', 0)
    arches(6, '#6a6f72', -3)
    for (const y of [4, h - 4]) (c.fillStyle = '#3a3d40'), c.fillRect(0, y - 6, w, 12)
    for (let row = 0; row < 3; row++)
      for (let i = 0; i <= 12; i++) {
        const x = (i + (row % 2 ? 0.5 : 0)) * (step / 2),
          y = h * (0.36 + 0.14 * row)
        for (const [r, tone, up] of [[17, '#2c2f32', 0], [11, '#5f5a4a', 0], [6, '#a08c5c', 2]]) {
          c.fillStyle = tone
          c.beginPath()
          c.arc(x, y - up, r, 0, 2 * Math.PI)
          c.fill()
        }
      }
  })
  iron = std(0xffffff, { map, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: 0.7 })
  iron.name = 'Kievyan bridge railing'
  return iron
}
export function makeKievyan(build) {
  const deck = build(
    kievyan,
    'Կիևյան կամուրջ',
    // The Hrazdan below it is part of the ground.
    viaduct,
    deckY,
  )
  return (p) => {
    deck.visible = Math.hypot(p.x - deck.position.x, p.z - deck.position.z) < 825
  }
}
