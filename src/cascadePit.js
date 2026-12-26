import * as T from 'three'
import { paint, std, decal, PI } from './engine.js'
import { hill } from './sites.js'
import { elevation } from './elevation.js'
import { ends, heading, pitWalls } from './cascadePitPlan.js'

// The unfinished top of the Cascade. The pit between the last steps and the
// monument is laid out after the 2024 panorama from the viewing deck: low
// poured walls without a roof, rows of rusty starter bars, a bare slab,
// broken rock and forty years of weeds. Metres from the city origin.
const height = (x, z) => elevation(x - 6000, z + 3000)
const noise = (n) => {
  const v = Math.sin(n * 91.7 + 47.3) * 24634.6345
  return v - Math.floor(v)
}
function concrete() {
  return std(0xffffff, {
    roughness: 0.96,
    map: paint(512, 256, (c, w, h) => {
      c.fillStyle = '#a09b90'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 900; i++) {
        c.fillStyle = i % 2 ? '#7a756a22' : '#cfcabd22'
        c.fillRect(noise(i) * w, noise(i + 900) * h, 2 + noise(i + 7) * 34, 1 + noise(i + 3) * 9)
      }
      // Board marks, pour joints, rust below the bars and damp at the foot.
      for (let y = 0; y < h; y += 21) {
        c.fillStyle = '#6f6a5f55'
        c.fillRect(0, y, w, 1.6)
        c.fillStyle = '#c9c4b74a'
        c.fillRect(0, y + 1.6, w, 1.2)
      }
      for (let x = 0; x < w; x += 128) {
        c.fillStyle = '#57524966'
        c.fillRect(x, 0, 3, h)
      }
      for (let i = 0; i < 26; i++) {
        const x = noise(i + 60) * w,
          len = (0.2 + noise(i + 80) * 0.6) * h
        const g = c.createLinearGradient(0, 0, 0, len)
        g.addColorStop(0, i % 3 ? '#4d473d88' : '#8a553488')
        g.addColorStop(1, '#4d473d00')
        c.fillStyle = g
        c.fillRect(x, 0, 3 + noise(i) * 13, len)
      }
      const damp = c.createLinearGradient(0, h * 0.72, 0, h)
      damp.addColorStop(0, '#4c4a3800')
      damp.addColorStop(1, '#4c4a38b0')
      c.fillStyle = damp
      c.fillRect(0, h * 0.72, w, h * 0.28)
    }),
  })
}
// Plants are crossed cards. They face any viewpoint and share two textures.
function plant(kind) {
  const map = paint(256, 256, (c, w, h) => {
    c.lineCap = 'round'
    if (kind === 'weeds') {
      for (let i = 0; i < 210; i++) {
        const x = w * (0.18 + 0.64 * noise(i)),
          lean = (noise(i + 40) - 0.5) * w * 0.46,
          tall = h * (0.3 + 0.66 * noise(i + 90))
        c.strokeStyle = ['#7d7f3d', '#99904c', '#5f6e33', '#b3a565', '#6d7a3b'][i % 5]
        c.lineWidth = 1.3 + noise(i + 5) * 1.7
        c.beginPath()
        c.moveTo(x, h)
        c.quadraticCurveTo(x + lean * 0.2, h - tall * 0.6, x + lean, h - tall)
        c.stroke()
      }
      return
    }
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = '#4f3f2c'
      c.lineWidth = 4 - i * 0.25
      c.beginPath()
      c.moveTo(w / 2 + (i - 4) * 3, h)
      c.quadraticCurveTo(w / 2 + (i - 4) * 12, h * 0.62, w * (0.12 + 0.095 * i), h * (0.42 - 0.2 * noise(i)))
      c.stroke()
    }
    // Low, uneven mounds of leaves around the stems, down to the soil.
    const mounds = [
      [0.5, 0.3, 0.17], [0.31, 0.47, 0.18], [0.67, 0.43, 0.19], [0.17, 0.72, 0.14], [0.45, 0.62, 0.23],
      [0.83, 0.68, 0.15], [0.66, 0.77, 0.19], [0.32, 0.82, 0.16],
    ]
    for (let i = 0; i < 1150; i++) {
      const [mx, my, mr] = mounds[i % mounds.length],
        a = noise(i) * 2 * PI,
        r = mr * Math.sqrt(noise(i + 700)) * 1.1
      const y = Math.min(0.97, my + r * Math.sin(a))
      const light = noise(i + 31) + (my - y) * 1.6
      c.fillStyle = light > 0.9 ? '#8b9a4c' : light > 0.6 ? '#6d7f3b' : light > 0.3 ? '#55692f' : '#3c4c25'
      c.beginPath()
      c.ellipse(w * (mx + r * Math.cos(a)), h * y, 6, 3, noise(i + 9) * PI, 0, 2 * PI)
      c.fill()
    }
  })
  return std(0xffffff, { map, alphaTest: 0.42, side: T.DoubleSide, roughness: 1 })
}
const near = (x, z, r) => pitWalls.some((q) => {
  const at = ends(q)
  return Array.from({ length: 9 }, (_, i) => at(i / 8)).some(([a, b]) => Math.hypot(a - x, b - z) < r)
})
export function buildPit({ block, fence, stone }) {
  const poured = concrete(),
    rust = [0x7a452b, 0x68402c, 0x8c5231]
  const bars = (x, z, y, tall, yaw, n = 4) => {
    for (let i = 0; i < n; i++) {
      const u = ((i % 2) - 0.5) * 0.3,
        v = (Math.floor(i / 2) - 0.5) * 0.3
      block(rust[i % 3], x + u, y + tall / 2, z + v, 0.035, tall, 0.035, yaw, (noise(x + i) - 0.5) * 0.09)
    }
  }
  for (const q of pitWalls) {
    const [, , len, rise, a] = q,
      yaw = -heading(a),
      at = ends(q)
    const n = Math.max(1, Math.round(len / 4)),
      piece = len / n
    // Each pour is level. On the slope the next one steps up.
    for (let i = 0; i < n; i++) {
      const [x, z] = at((i + 0.5) / n),
        feet = [i / n, (i + 1) / n].map((t) => height(...at(t)))
      const top = (feet[0] + feet[1]) / 2 + rise * (0.88 + 0.18 * noise(x + z)),
        low = Math.min(...feet) - 0.4
      block(poured, x, (top + low) / 2, z, 0.34, top - low, piece + 0.02, yaw)
      block(0xb5b0a4, x, top + 0.012, z, 0.35, 0.03, piece, yaw)
      // The bars are part of the barrier. Nobody can jump into the concrete.
      fence(x, z, 0.34, piece, low, top - low + 1.3, yaw)
      // Buttress and starter bars where the next storey should have begun.
      const [u, v] = at(i / n)
      block(poured, u, (top + low) / 2 + 0.1, v, 0.5, top - low + 0.2, 0.5, yaw)
      bars(u, v, top + 0.2, 0.7 + 1.5 * noise(u * 3 + v), yaw)
      for (let j = 1; j < 5; j++) {
        const [e, f] = at((i + j / 5) / n)
        if (noise(e + f * 2) > 0.34) block(rust[j % 3], e, top + 0.24, f, 0.024, 0.5, 0.024, yaw, (noise(e) - 0.5) * 0.3)
      }
    }
  }
  // Column feet that never carried a floor.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 8; j++) {
      const x = 36 + i * 6 + noise(i * 9 + j) * 0.3,
        z = -905 - j * 11
      if (near(x, z, 1.4) || Math.hypot(x - 46.9, z + 943.1) < 4 || noise(i + j * 7) < 0.2) continue
      const y = height(x, z),
        tall = 0.35 + noise(i * 5 + j) * 1.1
      block(poured, x, y + tall / 2 - 0.25, z, 0.62, tall + 0.5, 0.62)
      bars(x, z, y + tall, 1.1 + noise(j * 3 + i) * 1.3, 0)
      fence(x, z, 0.62, 0.62, y - 0.2, 2.8)
    }
  // The slab beside the west rooms lies on the slope, flush with the soil, so
  // people walk over it. A raised block would trap somebody who jumps on it.
  const [upper, lower] = [-991.7, -983.3].map((z) => (height(56.5, z) + height(63, z) + height(69.5, z)) / 3)
  const lie = Math.atan2(upper - lower, 8.4),
    level = (z) => lower + ((upper - lower) * (-983.3 - z)) / 8.4
  block(poured, 63, level(-987.5) - 0.13, -987.5, 13, 0.34, 8.5, 0, lie)
  block(0x918c80, 63, level(-987.5) + 0.045, -987.5, 12.9, 0.02, 8.4, 0, lie)
  for (const k of [-1, 0, 1]) block(0x77726a, 63 + k * 3.3, level(-987.5) + 0.056, -987.5, 0.04, 0.012, 8.4, 0, lie)
  // Loose beams dropped between the rooms.
  for (let i = 0; i < 9; i++) {
    const x = 77 + i * 1.35,
      z = -975.6 - noise(i) * 2.2
    block(poured, x, height(x, z) + 0.2, z, 0.36, 0.34, 2.6 + noise(i + 4), 0.3 + noise(i + 8) * 0.5)
  }
  // Blasted rock along the east face and at the feet of the walls.
  for (let i = 0; i < 250; i++) {
    const face = i % 5 < 3,
      x = face ? 90 + noise(i) * 17 : 34 + noise(i) * 54,
      z = -892 - noise(i + 400) * (face ? 100 : 104)
    if (Math.hypot(x - 46.9, z + 943.1) < 2.5) continue
    const s = (face ? 0.5 : 0.24) + noise(i + 30) ** 2 * (face ? 1.5 : 0.62)
    stone([0x77706a, 0x8c8172, 0x655d55, 0x9a8f80, 0x574f49][i % 5], x, height(x, z) + s * 0.12, z,
      s * (1 + noise(i + 2)), s * 0.8, s * (0.8 + noise(i + 6) * 0.6), i)
  }
  const cards = (m, x, z, w, h, n) => {
    const p = hill.local(x - 6000, z + 3000),
      y = height(x, z)
    for (let k = 0; k < n; k++) decal(m, p.x, y + h / 2 - 0.08, p.z, w, h, noise(x + z) * PI + (k * PI) / n)
  }
  const weeds = plant('weeds'),
    shrub = plant('shrub')
  for (let i = 0; i < 560; i++) {
    const x = 18 + noise(i + 11) * 94,
      z = -886 - noise(i + 777) * 112
    if (Math.hypot(x - 46.9, z + 943.1) < 1.2) continue
    const s = 0.45 + noise(i + 50) * 0.75
    cards(weeds, x, z, s * 1.5, s, 2)
  }
  for (let i = 0; i < 78; i++) {
    // Seedlings take the sheltered side of the walls first.
    const q = pitWalls[i % pitWalls.length],
      [a, b] = ends(q)(noise(i + 5)),
      loose = i % 3 === 0
    const x = loose ? 30 + noise(i) * 72 : a + (noise(i + 1) < 0.5 ? -1 : 1) * 1.1,
      z = loose ? -894 - noise(i + 70) * 100 : b + (noise(i + 2) < 0.5 ? -1 : 1) * 1.1
    if (Math.hypot(x - 46.9, z + 943.1) < 3) continue
    const s = 1.1 + noise(i + 23) * 1.9
    cards(shrub, x, z, s * 1.45, s, 3)
  }
}
