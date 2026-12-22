import { paint } from './engine.js'

// Each tile represents a 4.8m square. The irregular shapes and mortar stop
// a continuous wall looking like a single tinted slab on the steep lanes.
let cached
export function oldMasonry() {
  if (cached) return cached
  cached = paint(1536, 1536, (c, W) => {
    let n = 7204
    const rand = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
    const N = W / 2
    for (let k = 0; k < 4; k++) {
      c.save()
      c.translate((k % 2) * N, k < 2 ? N : 0)
      c.beginPath()
      c.rect(0, 0, N, N)
      c.clip()
      c.fillStyle = ['#675e52', '#897b67', '#d8c9af', '#8f887a'][k]
      c.fillRect(0, 0, N, N)
      if (k < 2) {
        const m = k ? 28 : 16,
          H = N / m
        for (let j = 0; j < m; j++) {
          const y = j * H
          for (let x = -rand() * H * 3; x < N; ) {
            const w = H * (k ? 1.81 + 0.47 * rand() : 0.77 + rand() * 2.35),
              d = k ? 1.65 : 4
            const points = [
              [x + d, y + H * 0.4],
              [x + rand() * d * 3, y + H - d],
              [x + w * 0.48, y + H - d * rand()],
              [x + w - d - rand() * d, y + H - d * 1.23],
              [x + w - d, y + d + rand() * d],
              [x + w * 0.72, y + d],
              [x + d * rand() * 3, y + d * rand() * 1.7],
            ]
            const g = c.createLinearGradient(x, y, x + 3, y + H)
            let light = k ? 50 + rand() * 19 : 40 + rand() * 32,
              hue = k ? 14 + rand() * 14 : 23 + rand() * 14
            g.addColorStop(0, 'hsl(' + hue + ' 25% ' + (light + 12) + '%)')
            g.addColorStop(0.31, 'hsl(' + hue + ' 19% ' + (light + 4) + '%)')
            g.addColorStop(1, 'hsl(' + hue + ' 23% ' + (light - 10) + '%)')
            c.beginPath()
            for (const p of points) c.lineTo(...p)
            c.closePath()
            c.fillStyle = g
            c.fill()
            c.lineWidth = 1.62
            c.strokeStyle = '#26181060'
            c.stroke()
            x += w
          }
        }
      } else if (k === 2) {
        for (let j = 0; j < 670; j++) {
          const x = rand() * N,
            y = rand() * N,
            r = rand() * 45
          c.fillStyle = rand() < 0.48 ? '#8c786012' : '#fcf4de14'
          c.beginPath()
          c.arc(x, y, r, 0, Math.PI * 2)
          c.fill()
        }
        for (let j = 0; j < 9; j++) {
          c.beginPath()
          let x = rand() * N,
            y = rand() * N
          c.moveTo(x, y)
          for (let i = 0; i < 15; i++) {
            x += rand() * 16 - 7
            y += rand() * 11
            c.lineTo(x, y)
          }
          c.strokeStyle = '#453d3657'
          c.lineWidth = 0.72
          c.stroke()
        }
      } else {
        for (let i = 0; i < N; i += 12) {
          const g = c.createLinearGradient(i, 0, i + 12, 0)
          g.addColorStop(0, '#706559')
          g.addColorStop(0.27, '#b6b4ae')
          g.addColorStop(0.65, '#d9d4cd')
          g.addColorStop(1, '#796d63')
          c.fillStyle = g
          c.fillRect(i, 0, 12, N)
        }
      }
      for (let j = 0; j < 570; j++) {
        c.fillStyle = j % 2 ? '#432e1a1d' : '#fff6e81e'
        let x = rand() * N,
          y = rand() * N
        for (let i = 0; i < 54; i++) {
          c.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 4)
          x += rand() * 8 - 4
          y += rand() * 6 - 3
        }
      }
      c.restore()
    }
  })
  return cached
}
