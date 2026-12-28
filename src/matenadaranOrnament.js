// The carved bands, the capitals, the window, the copper doors and the old stones of the
// Matenadaran, all drawn here on one sheet of 1024 dots. Patterns follow photographs that
// one only looked at; no dot of a photograph is in the game.
export const size = 1024
export const parts = {
  window: [0, 0, 512, 836],
  door: [520, 0, 330, 566],
  cross: [860, 0, 164, 330],
  crossTwo: [860, 336, 164, 300],
  capital: [520, 576, 320, 256],
  fanStone: [850, 646, 174, 110],
  arch: [850, 762, 174, 90],
  band: [0, 850, 1024, 82],
  scales: [0, 940, 700, 50],
  leaves: [0, 996, 700, 28],
  plaque: [720, 944, 96, 56],
  sky: [830, 944, 60, 60],
}
// A place on a part: a to the right and b up, both from 0 to 1.
export function spot(name, a, b) {
  const [x, y, w, h] = parts[name]
  return [(x + 1 + a * (w - 2)) / size, 1 - (y + 1 + (1 - b) * (h - 2)) / size]
}
const luck = (n) => { const s = Math.sin(n * 91.17 + 4.3) * 7316.19; return s - Math.floor(s) }
const TAU = Math.PI * 2

export function draw(c) {
  c.fillStyle = '#b9b9b7'
  c.fillRect(0, 0, size, size)
  const on = (name, work) => {
    const [x, y, w, h] = parts[name]
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    c.translate(x, y)
    c.lineCap = c.lineJoin = 'round'
    work(w, h)
    c.restore()
  }
  // One stroke that stands out of the stone: its shadow, its body and its lit edge.
  const relief = (path, wide, body, shade, light, off = wide * 0.45) => {
    for (const [d, color, k] of [[off, shade, 1.25], [0, body, 1], [-off * 0.55, light, 0.38]]) {
      c.save()
      c.translate(d * 0.8, d)
      c.strokeStyle = color
      c.lineWidth = wide * k
      c.beginPath()
      path()
      c.stroke()
      c.restore()
    }
  }
  const blob = (path, body, shade, light, off = 2.4) => {
    for (const [d, color] of [[off, shade], [-off * 0.5, light], [0, body]]) {
      c.save()
      c.translate(d * 0.8, d)
      c.fillStyle = color
      c.beginPath()
      path()
      c.fill()
      c.restore()
    }
  }
  const grey = ['#b9b9b6', '#74746f', '#d6d6d2'], stone = (path, wide) => relief(path, wide, ...grey)
  on('window', (w, h) => windowLattice(c, w, h, relief))
  on('door', (w, h) => copperDoor(c, w, h, relief, blob))
  on('cross', (w, h) => crossStone(c, w, h, relief, 1))
  on('crossTwo', (w, h) => crossStone(c, w, h, relief, 2))
  on('capital', (w, h) => {
    c.fillStyle = '#9c9c98'
    c.fillRect(0, 0, w, h)
    // Two palms with rolled leaves on each side, under a plain band.
    for (let k = 0; k < 2; k++) {
      const x = w * (0.25 + 0.5 * k)
      stone(() => { c.moveTo(x, h * 0.95); c.lineTo(x, h * 0.3) }, 11)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const y = h * (0.86 - 0.17 * j)
          stone(() => { c.moveTo(x, y); c.quadraticCurveTo(x + s * w * 0.13, y - h * 0.02, x + s * w * (0.2 - 0.02 * j), y - h * 0.16) }, 13 - j)
        }
        stone(() => c.arc(x + s * w * 0.12, h * 0.2, w * 0.055, 0, TAU), 9)
      }
      blob(() => c.ellipse(x, h * 0.24, w * 0.05, h * 0.11, 0, 0, TAU), ...grey)
    }
    blob(() => c.rect(0, 0, w, h * 0.055), ...grey)
    blob(() => c.rect(0, h * 0.95, w, h * 0.05), ...grey)
  })
  // Leaves that lean against each other all along the arch, between two fillets.
  on('band', (w, h) => {
    c.fillStyle = '#9b9b97'
    c.fillRect(0, 0, w, h)
    const n = 16, t = w / n
    for (let i = -1; i <= n; i++) {
      const x = i * t
      stone(() => { c.moveTo(x, h * 0.84); c.lineTo(x + t / 2, h * 0.16); c.lineTo(x + t, h * 0.84) }, 6)
      for (let j = 1; j < 5; j++) {
        const f = j / 5
        stone(() => { c.moveTo(x + (t / 2) * f, h * (0.84 - 0.68 * f)); c.quadraticCurveTo(x + (t / 2) * f + t * 0.12, h * (0.9 - 0.5 * f), x + t * 0.5, h * 0.8) }, 3.4)
        stone(() => { c.moveTo(x + t * 0.5 + (t / 2) * f, h * (0.16 + 0.68 * f)); c.quadraticCurveTo(x + t * 0.62 + (t / 2) * f, h * (0.1 + 0.5 * f), x + t, h * 0.2) }, 3.4)
      }
    }
    for (const y of [0.05, 0.95]) stone(() => { c.moveTo(-9, h * y); c.lineTo(w + 9, h * y) }, 7)
  })
  // Rows of small shells under the dentils.
  on('scales', (w, h) => {
    c.fillStyle = '#a3a39f'
    c.fillRect(0, 0, w, h)
    const t = w / 26
    for (let j = 0; j < 3; j++)
      for (let i = -1; i < 27; i++) {
        const x = (i + (j % 2) / 2) * t, y = h * (0.42 + 0.3 * j)
        for (let k = 0; k < 7; k++) {
          const a = Math.PI + (Math.PI * (k + 0.5)) / 7
          c.strokeStyle = '#82827e'
          c.lineWidth = 1.2
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x + Math.cos(a) * t * 0.46, y + Math.sin(a) * h * 0.3)
          c.stroke()
        }
        stone(() => c.ellipse(x, y, t * 0.48, h * 0.32, 0, Math.PI, TAU), 2.6)
      }
    stone(() => { c.moveTo(-9, h * 0.04); c.lineTo(w + 9, h * 0.04) }, 4)
  })
  on('leaves', (w, h) => {
    c.fillStyle = '#a0a09c'
    c.fillRect(0, 0, w, h)
    for (let i = -1; i < 62; i++) stone(() => { c.moveTo(i * 11.6, h * 0.88); c.quadraticCurveTo(i * 11.6 + 3, h * 0.35, i * 11.6 + 13, h * 0.14) }, 4.2)
  })
  on('plaque', (w, h) => {
    c.fillStyle = '#4a3627'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#8c6b45'
    c.lineWidth = 2
    c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#b39364'
    for (let j = 0; j < 4; j++) for (let x = 12; x < w - 14; x += 5) if (luck(x + j * 31) > 0.2) c.fillRect(x, 13 + j * 9, 3.4, j ? 1.8 : 3)
  })
  on('sky', (w, h) => {
    c.fillStyle = '#1c2226'
    c.fillRect(0, 0, w, h)
  })
  on('fanStone', (w, h) => {
    skin(c, w, h, '#8f7f70')
    const tuff = ['#a08d7c', '#4a4038', '#c2b09c']
    for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) {
      const x = w * (0.18 + 0.32 * i), a = Math.PI * (1.1 + (0.8 * k) / 6)
      relief(() => { c.moveTo(x, h * 0.86); c.quadraticCurveTo(x + Math.cos(a) * 12, h * 0.5, x + Math.cos(a) * w * 0.15, h * 0.86 + Math.sin(a) * h * 0.66) }, 5, ...tuff)
    }
    relief(() => { c.moveTo(0, h * 0.93); c.lineTo(w, h * 0.93) }, 6, ...tuff)
  })
  on('arch', (w, h) => {
    skin(c, w, h, '#94826f')
    const tuff = ['#a69380', '#4d4238', '#c4b3a0']
    for (let j = 0; j < 4; j++) relief(() => { c.moveTo(0, h * (0.14 + 0.24 * j)); c.lineTo(w, h * (0.14 + 0.24 * j)) }, 4, ...tuff)
    for (let i = 0; i < 15; i++) relief(() => c.arc((i + 0.5) * (w / 15), h * 0.5, 5, 0, TAU), 2.6, ...tuff)
  })
}

function skin(c, w, h, color) {
  c.fillStyle = color
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < w * h * 0.03; i++) {
    c.fillStyle = luck(i * 1.3) > 0.5 ? 'rgba(255,240,220,.10)' : 'rgba(30,20,12,.14)'
    const r = 0.6 + 1.6 * luck(i * 2.7)
    c.fillRect(luck(i * 1.7) * w, luck(i * 2.9) * h, r, r)
  }
}

// Five strips of a dark metal grille: eight sided frames that lock into each other, half of
// them clear, half of them filled with a rose.
function windowLattice(c, w, h, relief) {
  c.fillStyle = '#222c33'
  c.fillRect(0, 0, w, h)
  const t = w / 5, metal = ['#262b2f', '#0e1215', '#4a5359'], lace = ['#566871', '#12191e', '#74878f'], cut = 0.293
  const eight = (x, y, r) => {
    for (let k = 0; k <= 8; k++) {
      const a = (Math.PI / 4) * k + Math.PI / 8
      c.lineTo(x + (r / Math.cos(Math.PI / 8)) * Math.cos(a), y + (r / Math.cos(Math.PI / 8)) * Math.sin(a))
    }
  }
  for (let j = 0; j * t < h + t; j++)
    for (let i = 0; i < 5; i++) {
      const x = (i + 0.5) * t, y = h - (j + 0.5) * t, r = t * 0.46
      if ((i + j) % 2 === 0) {
        // Clear glass: the sky in it, a little different in every pane, darker lower down.
        const k = luck(i * 7 + j * 3), low = 1 - 0.42 * Math.min(1, Math.max(0, y / h - 0.35) / 0.65)
        const pane = c.createLinearGradient(x, y - r, x, y + r), tone = (q) => `rgb(${(80 + 24 * k) * low * q},${(108 + 22 * k) * low * q},${(130 + 20 * k) * low * q})`
        pane.addColorStop(0, tone(1.08))
        pane.addColorStop(1, tone(0.86))
        c.fillStyle = pane
        c.beginPath()
        eight(x, y, r * 0.9)
        c.fill()
        relief(() => eight(x, y, r * 0.88), 2.4, ...metal)
      } else {
        // A net as fine as lace: a small rose and two rings of loops round it.
        for (let k = 0; k < 16; k++) {
          const a = (Math.PI / 8) * k
          relief(() => c.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.14, 0, TAU), 1.3, ...lace)
          if (k % 2) relief(() => c.ellipse(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.2, r * 0.11, a, 0, TAU), 1.4, ...lace)
        }
        relief(() => c.arc(x, y, r * 0.6, 0, TAU), 1.4, ...lace)
        relief(() => c.arc(x, y, r * 0.16, 0, TAU), 2, ...lace)
      }
      relief(() => eight(x, y, r), 5, ...metal)
      // The small crosses where four frames meet.
      for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5]]) {
        const u = x + a * t, v = y + b * t, d = t * cut * 0.42
        relief(() => { c.moveTo(u - d, v); c.lineTo(u + d, v); c.moveTo(u, v - d); c.lineTo(u, v + d) }, 2.2, ...metal)
      }
    }
  for (let i = 1; i < 5; i++) relief(() => { c.moveTo(i * t, 0); c.lineTo(i * t, h) }, 5, ...metal)
  relief(() => c.rect(2, 0, w - 4, h - 3), 7, ...metal)
}

// Two leaves of copper: knots of three cords, stars between them, a great round shield
// with a ring of brass on each.
function copperDoor(c, w, h, relief, blob) {
  const copper = ['#5f5046', '#171210', '#8f7e70'], dark = ['#463c35', '#120e0c', '#6f6259'], half = w / 2
  c.fillStyle = '#29221d'
  c.fillRect(0, 0, w, h)
  for (let leaf = 0; leaf < 2; leaf++) {
    c.save()
    c.translate(leaf * half, 0)
    c.beginPath()
    c.rect(0, 0, half, h)
    c.clip()
    const rim = 21, t = (half - 2 * rim) / 3, rows = Math.round((h - 2 * rim) / t), v = (h - 2 * rim) / rows
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= 3; i++) {
        const x = rim + i * t, y = rim + j * v
        for (const [a, b] of [[1, 1], [1, -1]]) relief(() => { c.moveTo(x, y); c.lineTo(x + a * t, y + b * v) }, 6.5, ...dark)
        for (const [a, b] of [[1, 1], [1, -1]]) relief(() => { c.moveTo(x, y); c.lineTo(x + a * t, y + b * v) }, 1.6, ...copper)
      }
    for (let j = 0; j <= rows * 2; j++)
      for (let i = 0; i <= 6; i++)
        if ((i + j) % 2) {
          const x = rim + (i * t) / 2, y = rim + (j * v) / 2
          for (let k = 0; k < 10; k++) relief(() => { c.moveTo(x, y); c.lineTo(x + Math.cos(k * 0.628) * t * 0.23, y + Math.sin(k * 0.628) * t * 0.23) }, 1.2, ...copper)
          blob(() => c.arc(x, y, t * 0.085, 0, TAU), ...copper, 1.4)
        }
    const x = half / 2, y = h * 0.56, R = half * 0.36
    blob(() => c.arc(x, y, R, 0, TAU), '#433830', '#0f0c0a', '#6d5f54', 3)
    for (let k = 0; k < 26; k++) {
      const a = (TAU * k) / 26
      blob(() => c.arc(x + Math.cos(a) * R * 0.91, y + Math.sin(a) * R * 0.91, R * 0.062, 0, TAU), ...copper, 1)
      relief(() => { c.moveTo(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2); c.lineTo(x + Math.cos(a + 0.35) * R * 0.52, y + Math.sin(a + 0.35) * R * 0.52); c.lineTo(x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78) }, 1.5, ...copper)
    }
    const brass = ['#a18b55', '#241b0e', '#ddcb94']
    blob(() => c.arc(x, y, R * 0.15, 0, TAU), ...brass, 2)
    relief(() => c.arc(x, y + R * 0.32, R * 0.3, 0, TAU), 4.6, ...brass)
    // The rim: a cord, a plain bar and a chain.
    c.fillStyle = '#332a24'
    for (const r of [[0, 0, rim - 3, h], [half - rim + 3, 0, rim, h], [0, 0, half, rim - 3], [0, h - rim + 3, half, rim]]) c.fillRect(...r)
    const run = (x0, y0, x1, y1) => {
      const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / 5.5), a = (x1 - x0) / l, b = (y1 - y0) / l
      for (let k = 0; k < n; k++) {
        const px = x0 + a * k * 5.5, py = y0 + b * k * 5.5
        relief(() => { c.moveTo(px - b * 2.6, py + a * 2.6); c.lineTo(px + b * 2.6 + a * 3.4, py - a * 2.6 + b * 3.4) }, 2, ...copper)
      }
    }
    for (const q of [rim - 5, 6]) {
      run(q, q, half - q, q)
      run(q, h - q, half - q, h - q)
      run(q, q, q, h - q)
      run(half - q, q, half - q, h - q)
    }
    c.restore()
  }
  c.fillStyle = '#0e0a08'
  c.fillRect(half - 1.2, 0, 2.4, h)
}

// A cross stone: a frame of knots, the cross with split arms and leaves at its foot, the
// disc of eternity below. The real ones in the arcades differ, these two are free.
function crossStone(c, w, h, relief, which) {
  skin(c, w, h, which === 1 ? '#7b675a' : '#84756a')
  const tuff = which === 1 ? ['#8f7a6a', '#3a2f28', '#b7a18d'] : ['#978879', '#443a33', '#bfb0a0'], m = w * 0.17
  for (const x of [m / 2, w - m / 2])
    for (let y = m; y < h; y += m) {
      relief(() => c.arc(x, y, m * 0.34, 0, TAU), 3.2, ...tuff)
      relief(() => { c.moveTo(x - m * 0.4, y - m / 2); c.lineTo(x + m * 0.4, y + m / 2); c.moveTo(x + m * 0.4, y - m / 2); c.lineTo(x - m * 0.4, y + m / 2) }, 2.4, ...tuff)
    }
  for (let x = m; x < w - m / 2; x += m) relief(() => c.arc(x, m / 2, m * 0.34, 0, TAU), 3.2, ...tuff)
  const l = m * 1.15, r = w - l, top = m * 1.4, foot = h * 0.66, mid = w / 2
  relief(() => { c.moveTo(l, foot); c.lineTo(l, top + w * 0.24); if (which === 1) c.quadraticCurveTo(mid - 14, top + 8, mid, top); else c.quadraticCurveTo(l + 4, top, mid, top); if (which === 1) c.quadraticCurveTo(mid + 14, top + 8, r, top + w * 0.24); else c.quadraticCurveTo(r - 4, top, r, top + w * 0.24); c.lineTo(r, foot); c.closePath() }, 4, ...tuff)
  const y = top + (foot - top) * 0.42, arm = (r - l) * 0.36
  const branch = (a, b, x1, y1) => {
    relief(() => { c.moveTo(a, b); c.lineTo(x1, y1) }, 9, ...tuff)
    const d = Math.hypot(x1 - a, y1 - b), u = (x1 - a) / d, v = (y1 - b) / d
    for (const s of [-1, 1]) relief(() => c.arc(x1 - v * s * 6, y1 + u * s * 6, 5, 0, TAU), 3, ...tuff)
  }
  branch(mid, y, mid, top + 17)
  branch(mid, y, mid, foot - 12)
  branch(mid, y, mid - arm, y)
  branch(mid, y, mid + arm, y)
  for (const s of [-1, 1]) {
    relief(() => { c.moveTo(mid, foot - 7); c.quadraticCurveTo(mid + s * arm * 0.9, foot - 10, mid + s * arm * 0.95, y + 22) }, 5, ...tuff)
    for (let k = 1; k < 5; k++) relief(() => { c.moveTo(mid + s * arm * 0.18 * k, foot - 8 - k * 3); c.lineTo(mid + s * (arm * 0.18 * k + 7), foot - 24 - k * 5) }, 3, ...tuff)
    relief(() => c.arc(mid + s * arm * 0.62, y - arm * 0.62, 6, 0, TAU), 3, ...tuff)
  }
  const cy = foot + (h - foot) * 0.52, R = Math.min(w * 0.26, (h - foot) * 0.42)
  relief(() => c.arc(mid, cy, R, 0, TAU), 4, ...tuff)
  for (let k = 0; k < 10; k++) {
    const a = (TAU * k) / 10
    relief(() => { c.moveTo(mid, cy); c.quadraticCurveTo(mid + Math.cos(a + 0.6) * R * 0.6, cy + Math.sin(a + 0.6) * R * 0.6, mid + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9) }, 2.6, ...tuff)
  }
}
