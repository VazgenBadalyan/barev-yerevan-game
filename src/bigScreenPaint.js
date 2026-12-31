// Paints one picture for the big screen on Republic Square. While you write, the screen
// shows the same picture, so what you see there is what goes up.
import { linesOf } from './bigScreenWishes.js'
import armenian from '@fontsource/noto-sans-armenian/files/noto-sans-armenian-armenian-500-normal.woff2?url'

export const wide = 1024,
  tall = 512
const face = '"Inter Variable","Screen Armenian","Noto Sans Armenian",sans-serif'
// Down the sky, then the shade and the light on the snow, and the glow behind the slopes.
const skies = {
  night: { down: ['#04070f', '#0a1530', '#1b2a52', '#54516f'], shade: '#0d1732', snow: '#dfe6fb', glow: '#e2a56a' },
  rose: { down: ['#10060f', '#2c0f28', '#6b2a44', '#d17a68'], shade: '#2a0f28', snow: '#ffb7a2', glow: '#ffb287' },
  gold: { down: ['#0b0709', '#241512', '#6a3d1f', '#dc9a4e'], shade: '#28150f', snow: '#ffcf86', glow: '#ffcf83' },
  dawn: { down: ['#06101f', '#12304c', '#3f6581', '#e3ae84'], shade: '#142f48', snow: '#ffe0c0', glow: '#ffd2a0' },
}
const range = document.createElement('canvas')
let mountain = null,
  ready = null
export function prepare() {
  ready ??= Promise.all([
    new Promise((ok) => {
      const image = new Image()
      // Without its mountain the screen still shows the words.
      image.onload = () => ok((mountain = image))
      image.onerror = () => ok(null)
      image.src = globalThis.bundleFiles?.['textures/screen-ararat.webp'] || './textures/screen-ararat.webp'
    }),
    new FontFace('Screen Armenian', `url(${armenian})`, { weight: '500', unicodeRange: 'U+0530-058F,U+FB13-FB17' })
      .load()
      .then((font) => document.fonts.add(font))
      .catch(() => {}),
  ])
  // Asked for along with the first files, before the page may know this typeface. So it is
  // asked for again when the screen is made. What is here already takes no time.
  const letters = ['Happy', 'Анна'].map((text) => document.fonts.load('500 90px "Inter Variable"', text).catch(() => {}))
  return Promise.all([ready, ...letters])
}

function sky(k, name) {
  const q = skies[name]
  let g = k.createLinearGradient(0, 0, 0, tall)
  q.down.forEach((c, i) => g.addColorStop([0, 0.42, 0.74, 1][i], c))
  k.fillStyle = g
  k.fillRect(0, 0, wide, tall)
  // Stars, always the same ones, fewer towards the light.
  let n = 7
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647
  k.fillStyle = '#fff6e4'
  for (let i = 0; i < 150; i++) {
    const x = next() * wide,
      y = next() * next() * 330,
      r = 0.5 + next() * next() * 1.5
    k.globalAlpha = (0.2 + 0.6 * next()) * (1 - y / 360)
    k.beginPath()
    k.arc(x, y, r, 0, 7)
    k.fill()
  }
  k.globalAlpha = 1
  g = k.createRadialGradient(660, 430, 20, 660, 430, 520)
  g.addColorStop(0, q.glow + '8c')
  g.addColorStop(0.5, q.glow + '2b')
  g.addColorStop(1, q.glow + '00')
  k.fillStyle = g
  k.fillRect(0, 0, wide, tall)
  if (!mountain) return
  // Colour the light on the snow: dark parts take the shade, bright ones the last sun.
  range.width = mountain.width
  range.height = mountain.height
  const m = range.getContext('2d')
  m.drawImage(mountain, 0, 0)
  m.globalCompositeOperation = 'multiply'
  m.fillStyle = q.snow
  m.fillRect(0, 0, range.width, range.height)
  m.globalCompositeOperation = 'lighten'
  m.fillStyle = q.shade
  m.fillRect(0, 0, range.width, range.height)
  m.globalCompositeOperation = 'destination-in'
  m.drawImage(mountain, 0, 0)
  const h = (wide * 1.06 * range.height) / range.width
  k.drawImage(range, -wide * 0.03, tall - h + 14, wide * 1.06, h)
  // The plain below lies in the haze.
  g = k.createLinearGradient(0, tall - 90, 0, tall)
  g.addColorStop(0, q.down[1] + '00')
  g.addColorStop(1, q.down[1] + 'e6')
  k.fillStyle = g
  k.fillRect(0, tall - 90, wide, 90)
}

function fit(k, text, room, size, weight) {
  for (; size > 24; size -= 2) {
    k.font = `${weight} ${size}px ${face}`
    if (k.measureText(text).width <= room) break
  }
  return size
}
// Gold leaf: a bright upper half, a dark line where it bends, and light from below.
function gold(k, text, y, size) {
  const up = size * 0.76
  k.save()
  k.shadowColor = '#000000a6'
  k.shadowBlur = size * 0.16
  k.shadowOffsetY = size * 0.035
  k.fillStyle = '#6d4517'
  k.fillText(text, wide / 2, y + Math.max(1.5, size * 0.016))
  k.restore()
  const g = k.createLinearGradient(0, y - up, 0, y + size * 0.16)
  for (const [at, c] of [[0, '#fff8e1'], [0.3, '#f8dfa4'], [0.55, '#dfae5e'], [0.62, '#c48b3d'], [0.72, '#f0cc85'], [1, '#fbe7b6']]) g.addColorStop(at, c)
  k.fillStyle = g
  k.fillText(text, wide / 2, y)
}
// The wheel of eternity, as on old stones, between two thin lines.
function wheel(k, y, reach, r = 15) {
  k.save()
  k.translate(wide / 2, y)
  k.strokeStyle = k.fillStyle = '#e9c684'
  for (const s of [-1, 1]) {
    const g = k.createLinearGradient(s * (r + 14), 0, s * reach, 0)
    g.addColorStop(0, '#e9c684')
    g.addColorStop(1, '#e9c68400')
    k.fillStyle = g
    k.fillRect(s > 0 ? r + 14 : -reach, -0.9, reach - r - 14, 1.8)
  }
  k.fillStyle = '#f1d59b'
  for (let i = 0; i < 8; i++) {
    k.rotate(Math.PI / 4)
    k.beginPath()
    k.moveTo(0, 0)
    k.quadraticCurveTo(r * 0.72, -r * 0.62, 0, -r)
    k.quadraticCurveTo(r * 0.3, -r * 0.5, 0, 0)
    k.fill()
  }
  k.restore()
}

// words: { sky, top, big }, see wordsOf.
export function paint(canvas, { sky: name, top, big }) {
  if (canvas.width !== wide) {
    canvas.width = wide
    canvas.height = tall
  }
  const k = canvas.getContext('2d')
  sky(k, name)
  k.textAlign = 'center'
  k.textBaseline = 'alphabetic'
  // A soft dark behind the words keeps them clear in front of any sky.
  const g = k.createRadialGradient(wide / 2, 190, 40, wide / 2, 190, 520)
  g.addColorStop(0, '#0000004d')
  g.addColorStop(1, '#00000000')
  k.fillStyle = g
  k.fillRect(0, 0, wide, tall)
  if (!top && !big) return canvas
  if (top) {
    k.fillStyle = '#fbf1dc'
    k.shadowColor = '#00000080'
    k.shadowBlur = 10
    fit(k, top, 880, 50, 430)
    k.fillText(top, wide / 2, 92)
    k.shadowColor = 'transparent'
  }
  k.font = `500 100px ${face}`
  const lead = 1.16,
    { size: s, lines } = linesOf(big, { width: (word) => k.measureText(word).width / 100, room: 900, tall: top ? 197 : 264, most: 170, lead })
  k.font = `500 ${s}px ${face}`
  // Short lines sit a little lower, so the picture stays in balance.
  const middle = (top ? 197 : 172) + s * 0.07
  lines.forEach((line, i) => gold(k, line, middle + (i - (lines.length - 1) / 2) * lead * s + s * 0.35, s))
  wheel(k, 340, 260)
  return canvas
}
