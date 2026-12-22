// The picture of a highlight. The tall one is for the player to keep. The wide
// one is made once by a contributor and shows in chats when a link is shared.
import { wrap } from './wishLink.js'
import { storyYear } from './cityCards.js'

const words = '"Inter Variable","Noto Sans Armenian",sans-serif'
const headline = (size) => `italic 800 ${size}px "Barlow Condensed"`
const navy = '#111d2b',
  gold = '#ffcf50',
  white = '#fffaf0'
const credit = 'Map data © OpenStreetMap contributors'

function cover(c, frame, width, height, lift = 0.55) {
  const scale = Math.max(width / frame.width, height / frame.height)
  const w = width / scale,
    h = height / scale
  c.drawImage(frame, (frame.width - w) / 2, (frame.height - h) * lift, w, h, 0, 0, width, height)
}
// Take the largest size at which every row fits the width and the space.
function fit(c, line, font, width, room, sizes, leading) {
  let rows, size
  for (size of sizes) {
    c.font = font(size)
    rows = wrap((s) => c.measureText(s).width, line, width)
    if (rows.length * size * leading <= room && rows.every((s) => c.measureText(s).width <= width)) break
  }
  return { rows, size, height: rows.length * size * leading }
}
// Share the words between the rows, so a title never ends on one short word.
function even(c, line, font, width, block) {
  c.font = font(block.size)
  const measure = (s) => c.measureText(s).width
  for (let w = width / 2; w < width; w += 8) {
    const rows = wrap(measure, line, w)
    if (rows.length === block.rows.length && rows.every((s) => measure(s) <= w)) return { ...block, rows }
  }
  return block
}
function heading(c, story, width, room, sizes) {
  const line = story.title.toUpperCase()
  return even(c, line, headline, width, fit(c, line, headline, width, room, sizes, 0.94))
}
const steps = (from, to, by) => Array.from({ length: Math.floor((from - to) / by) + 1 }, (_, i) => from - i * by)
function star(c, x, y, r, color = gold) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      l = i % 2 ? r * 0.43 : r
    c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
  }
  c.closePath()
  c.fillStyle = color
  c.fill()
}
// The same gold badge on every picture says what the card is.
function badge(c, x, y, size) {
  const label = `${storyYear} HIGHLIGHT`
  c.font = `800 ${size}px ${words}`
  c.textAlign = 'left'
  const w = c.measureText(label).width
  c.fillStyle = gold
  c.beginPath()
  c.roundRect(x, y, w + size * 2.75, size * 2, size)
  c.fill()
  star(c, x + size * 1.15, y + size * 1.02, size * 0.56, navy)
  c.fillStyle = navy
  c.fillText(label, x + size * 1.95, y + size * 1.36)
}
const where = (q) => [q.place, q.when].filter(Boolean).join('  ·  ')

export function drawStory(sheet, frame, story, address = '') {
  sheet.width = 1080
  sheet.height = 1350
  const c = sheet.getContext('2d')
  c.fillStyle = navy
  c.fillRect(0, 0, 1080, 1350)
  cover(c, frame, 1080, 790, frame.height > frame.width ? 0.32 : 0.55)
  const fade = c.createLinearGradient(0, 480, 0, 791)
  fade.addColorStop(0, '#111d2b00')
  fade.addColorStop(1, navy)
  c.fillStyle = fade
  c.fillRect(0, 480, 1080, 311)
  c.textAlign = 'left'
  badge(c, 48, 48, 30)
  const title = heading(c, story, 968, 220, steps(116, 60, 4))
  const body = fit(c, story.text, (s) => `500 ${s}px ${words}`, 968, 268, steps(41, 28, 1), 1.38)
  // Set the block from the bottom so short stories keep the picture larger.
  let y = 1184 - body.height
  c.font = `500 ${body.size}px ${words}`
  c.fillStyle = white
  body.rows.forEach((s, i) => c.fillText(s, 56, y + body.size * (1 + i * 1.38)))
  y -= 36
  c.font = `bold 31px ${words}`
  c.fillStyle = gold
  c.fillText(where(story), 56, y, 968)
  y -= 48 + title.height
  c.font = headline(title.size)
  c.fillStyle = white
  title.rows.forEach((s, i) => c.fillText(s, 52, y + title.size * (0.82 + i * 0.94)))
  c.fillStyle = '#ffffff30'
  c.fillRect(56, 1236, 968, 2)
  star(c, 72, 1290, 17)
  c.font = `bold 27px ${words}`
  c.fillStyle = white
  c.fillText(address || 'Barev, Yerevan!', 102, 1300, 520)
  c.font = `500 18px ${words}`
  c.fillStyle = '#b6c3cf'
  c.textAlign = 'right'
  c.fillText(credit, 1024, 1299, 390)
  return sheet
}

export function drawCover(sheet, frame, story) {
  sheet.width = 1200
  sheet.height = 630
  const c = sheet.getContext('2d')
  cover(c, frame, 1200, 630)
  const fade = c.createLinearGradient(0, 210, 0, 630)
  fade.addColorStop(0, '#0c162100')
  fade.addColorStop(0.55, '#0c1621b8')
  fade.addColorStop(1, '#0c1621f2')
  c.fillStyle = fade
  c.fillRect(0, 210, 1200, 420)
  c.textAlign = 'left'
  badge(c, 48, 44, 27)
  const title = heading(c, story, 1090, 200, steps(124, 64, 4))
  c.fillStyle = gold
  c.font = `bold 30px ${words}`
  c.fillText(where(story), 56, 578, 820)
  c.font = headline(title.size)
  c.fillStyle = white
  const top = 520 - title.height
  title.rows.forEach((s, i) => c.fillText(s, 52, top + title.size * (0.84 + i * 0.94)))
  c.textAlign = 'right'
  c.font = `500 15px ${words}`
  c.fillStyle = '#d3dce4'
  c.fillText(credit, 1144, 577, 300)
  return sheet
}
