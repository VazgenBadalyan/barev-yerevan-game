import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, std, paint, label, box, cyl, solid, shade } from './engine.js'

const steel = 0x211f23,
  vermilion = 0xd12224
// Street and corner elevations from THINK Architects. Keep the roof polygon,
// street grade and the angled park return of the mapped shell.
export function campusNine(f, outline, level) {
  const round = []
  // Use one continuous reflection per window bay, so each mullion does
  // not restart the neighbouring apartment texture.
  const panes = [0, 1, 2].map((k) =>
    std(0xffffff, {
      map: paint(768, 256, (c, w, h) => {
        const sky = c.createLinearGradient(0, 0, 0, h)
        sky.addColorStop(0, k === 2 ? '#395061' : '#1d2b32')
        sky.addColorStop(1, k === 2 ? '#98aab2' : '#586568')
        c.fillStyle = sky
        c.fillRect(0, 0, w, h)
        if (k !== 2)
          for (let i = 0; i < 91; i++) {
            c.fillStyle =
              'rgba(224,218,203,' + (0.29 + 0.18 * Math.sin(i * 1.7) + 0.15 * Math.cos(i * 0.17 + k)) + ')'
            c.fillRect(i * 8.6, 5, 8.6, h)
          }
        c.fillStyle = 'rgba(26,33,35,.24)'
        for (let j = 0; j < 9; j++) c.fillRect(j * 97, 141 + 18 * Math.sin(j), 90, 150)
        c.fillStyle = 'rgba(250,219,140,.29)'
        for (let j = 0; j < 4; j++) c.fillRect(58 + j * 188, 49, 72, 3)
      }),
      emissive: k === 2 ? 0x151617 : 0x211c16,
      roughness: 0.36,
    }),
  )
  const foyer = std(0xffffff, {
    map: paint(768, 384, (c, w, h) => {
      const back = c.createLinearGradient(0, 0, 0, h)
      back.addColorStop(0, '#231d19')
      back.addColorStop(0.64, '#654331')
      back.addColorStop(1, '#321d13')
      c.fillStyle = back
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 41; i++) {
        c.fillStyle = '#a56748'
        c.fillRect(22 + i * 6, 90, 3, 154)
      }
      c.fillStyle = '#312923'
      c.fillRect(344, 98, 166, 142)
      c.fillStyle = '#7d6a61'
      c.fillRect(471, 205, 297, 62)
      c.fillStyle = '#dca46b'
      c.fillRect(471, 207, 297, 4)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#fff2b0'
        c.fillRect(42 + i * 130, 46, 17, 4)
      }
      c.fillStyle = 'rgba(225,231,245,.09)'
      c.beginPath()
      c.moveTo(225, 0)
      c.lineTo(334, 0)
      c.lineTo(209, h)
      c.lineTo(100, h)
      c.fill()
    }),
    emissive: 0x1c1311,
  })

  function pad(face, x, y, z, w, h, d, r = 0.16) {
    const [u, v] = face.point(x, z)
    round.push(new RoundedBoxGeometry(w, h, d, 2, r).rotateY(face.yaw).translate(u, y, v))
  }
  function glass(e, x, y, w, h, n, retail = false) {
    e.panel(x, y, y + h, 0.125, w, steel, 21)
    if (retail || e === f)
      e.sign(retail ? foyer : panes[y < 1 ? 0 : y < 6 ? 1 : 2], x, y + h / 2, 0.154, w - 0.04, h - 0.16)
    const span = w / n
    for (let i = 0; i < n; i++) {
      const t = x - w / 2 + (i + 0.5) * span
      if (!retail && e !== f)
        e.panel(
          t,
          y + 0.081,
          y + h - 0.082,
          0.15,
          span - 0.067,
          retail ? 0xa49a92 : 0xa7b2bb,
          retail ? 14 : 8,
          0.78,
        )
      e.box(steel, t - span / 2, y + h / 2, 0.176, 0.049, h, 0.096)
    }
  }
  const H = 10.6
  outline(H, 0x7b242c, (e, w) => {
    if (e.z > -0.2 || w < 1.5) return
    const edge = Math.abs(e.x) > 13
    for (let j = 0; j < 3; j++) {
      const lo = j === 0 ? -1.92 : j === 1 ? 3.56 : 7.56,
        hi = [2.38, 6.3, 10.01][j]
      glass(e, 0, lo, w - 0.55, hi - lo, Math.max(2, Math.round(w / 1.18)), false)
      pad(e, 0, hi + 0.36, 0.144, w + 0.19, 0.89, 0.75, 0.26)
      for (let s of [-1, 1])
        pad(e, s * (w * 0.5 - 0.22), (hi + lo) / 2, 0.149, 0.64, hi - lo + 0.56, 0.682, 0.21)
      if (w > 10) {
        for (const s of [-0.224, 0.158])
          pad(e, w * s, (hi + lo) / 2, 0.124, 0.398, hi - lo + 0.51, 0.652, 0.142)
        if (edge) pad(e, 0, hi - 0.123, 0.36, w - 0.25, 0.12, 0.26, 0.045)
      }
    }
  })
  const low = -1.21
  f.panel(0, low, H, 0.078, 27.93, 0x6e2227, 21)
  const bays = [-10.68, -4.28, -1.64, 5.49, 8.62, 13.76]
  for (let j = 0; j < 3; j++) {
    const bottom = [low, 3.53, 7.67][j],
      top = [2.43, 6.34, 10.12][j]
    for (let i = 1; i < bays.length; i++) {
      const l = bays[i - 1],
        r = bays[i],
        w = r - l
      if (i !== 3 || j === 2) glass(f, (l + r) / 2, bottom, w - 0.21, top - bottom, Math.round(w / 0.88))
      if (i !== 3 || j !== 0) pad(f, l, (bottom + top) / 2, 0.174, 0.293, top - bottom + 0.47, 0.46, 0.093)
    }
    pad(f, 1.48, [2.981, 7.015, 10.342][j], 0.27, 24.95, j === 2 ? 0.714 : 1.372, 0.994, 0.324)
  }
  pad(f, 13.731, 4.705, 0.192, 0.605, 12.0, 0.844, 0.223)
  // A deep portal tucked beneath the projecting, pillow-edged red panel.
  const entry = 1.92
  glass(f, entry, -0.71, 5.45, 3.73, 4, true)
  f.box(steel, entry, 2.58, 0.25, 5.45, 0.13, 0.18)
  for (const s of [-1, 1]) {
    pad(f, entry + s * 3.027, 1.3, 0.524, 1.034, 4.82, 1.472, 0.359)
    f.box(0xceac79, entry + s * 0.14, 1.071, 0.307, 0.05, 1.197, 0.116)
  }
  pad(f, entry, 5.223, 0.592, 7.102, 4.78, 1.48, 0.408)
  const wordmark = std(0xffffff, {
    map: paint(768, 216, (c, w, h) => {
      c.fillStyle = '#faf8ef'
      c.textBaseline = 'middle'
      c.font = 'bold 163px monospace'
      c.fillText('AI9', 24, 118)
      c.font = '600 66px Arial'
      c.fillText('startup', 369, 77)
      c.fillText('campus', 369, 146)
    }),
    transparent: true,
    depthWrite: false,
    emissive: 0x252123,
  })
  f.sign(wordmark, entry, 5.3, 1.342, 3.64, 1.03)
  f.sign(label('BOXX', '#231f1e', '#ece8da', 3), entry - 1.94, 1.944, 0.29, 1.16, 0.36)
  // A single screen represents the grid of punched openings.
  pad(f, -12.356, 6.538, 0.42, 3.26, 8.79, 1.148, 0.299)
  glass(f, -12.34, -0.46, 2.54, 2.94, 2)
  for (const s of [-1, 1]) pad(f, -12.34 + s * 1.364, 1.02, 0.32, 0.51, 3.267, 0.897, 0.143)
  const dots = std(0xffffff, {
    map: paint(256, 768, (c) => {
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 23; j++) {
          const x = 14 + i * 32,
            y = 22 + j * 32
          c.fillStyle = '#f5635e'
          c.fillRect(x - 6, y - 4, 13, 12)
          c.fillStyle = '#401520'
          c.fillRect(x - 6, y - 6, 13, 12)
        }
    }),
    transparent: true,
    alphaTest: 0.25,
  })
  f.sign(dots, -12.356, 6.461, 1.002, 2.55, 7.194)
  mesh(mergeGeometries(round), std(vermilion, { metalness: 0.092, roughness: 0.43 }))
  // Small tables on the lower, park-facing side. Sample the grade per seat.
  for (let i = -1; i <= 1; i++) {
    const x = i * 4.16,
      z = -25.08,
      y = level(x, z)
    cyl(steel, x, y + 1.31, z, 0.04, 2.62)
    box(0xe7c695, x, y + 2.654, z, 3.38, 0.162, 3.19)
    box(0xb38050, x, y + 0.774, z, 1.32, 0.092, 0.808)
    shade(x, y, z, 2.56, 1.81)
    solid(x, z, 1.4, 0.94, y, 0.835)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const X = x + a * 0.464,
          Z = z + b * 0.84,
          Y = level(X, Z)
        box(0xb4262e, X, Y + 0.411, Z, 0.432, 0.083, 0.437)
        box(0xa4252b, X, Y + 0.656, Z + b * 0.197, 0.432, 0.44, 0.056)
        for (const k of [-1, 1]) box(steel, X + k * 0.163, Y + 0.218, Z, 0.046, 0.46, 0.372)
      }
  }
}
