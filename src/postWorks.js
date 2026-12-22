import { paint, std } from './engine.js'
import { postFence, postBase } from './saryanPlan.js'

// Original dusk illustration for the temporary site hoarding. The proposed
// towers belong to the print, never to the October 2026 city skyline.
let panorama
function hoarding() {
  if (panorama) return panorama
  const map = paint(1536, 384, (c, w, h) => {
    const fill = (ink, x, y, a, b) => {
      c.fillStyle = ink
      c.fillRect(x, y, a, b)
    }
    const wash = (y1, y2, colors) => {
      const ramp = c.createLinearGradient(0, y1, 0, y2)
      colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
      return ramp
    }
    fill(wash(0, h, ['#637baa', '#c0b8c6', '#f4ceb7', '#605469', '#292937']), 0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      for (let x = 0; x <= w; x += 8)
        c.lineTo(
          x,
          161 + i * 16 + 9 * Math.sin(x / 64 + i) + 3 * Math.cos(x / 13) + 16 * Math.cos(x / 122 - i),
        )
      c.lineTo(w, h)
      c.lineTo(0, h)
      c.fillStyle = ['#978592', '#806f81', '#66596b', '#4b4355'][i]
      c.fill()
    }
    let seed = 22
    const unit = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let y = 222; y < 425; y += 18)
      for (let x = -8; x < w; x += 17 + unit() * 30) {
        const width = 11 + unit() * 49,
          roof = y - unit() * 28
        fill(unit() < 0.4 ? '#474054' : '#363349', x, roof, width, 55)
        fill('#675464', x, roof, width, 3)
        for (let a = 5; a < width; a += 5)
          for (let b = 6; b < 40; b += 6)
            if (unit() < 0.37) fill(unit() > 0.5 ? '#f2bb78' : '#958480', x + a, roof + b, 2.4, 1.4)
      }
    // Two slim volumes with glazed links, ribs and lit sky lobbies.
    for (const [x, y, wide] of [
      [770, 69, 48],
      [715, 40, 49],
    ]) {
      fill(wash(y, 319, ['#dcd3ca', '#57738c', '#262c43']), x, y, wide, 312 - y)
      fill('#485475', x + wide * 0.71, y, wide * 0.29, 312 - y)
      for (let i = 0; i < wide; i += 4.6) fill('#dacabb', x + i, y, 1.2, 312 - y)
      for (let j = y + 3; j < 312; j += 4.1)
        for (let k = x; k < x + wide - 3; k += 4.6) if (unit() > 0.65) fill('#ffd48f', k, j, 3, 1.9)
      for (let j = y + 48; j < 311; j += 59) fill('#ecd19b', x, j, wide, 4)
      fill('#fff4df', x - 1, y, wide + 2, 2)
    }
    for (const y of [134, 241, 272]) fill('#f1c58d', 753, y, 34, 6)
    fill('#d6bd90', 696, 304, 144, 8)
    for (const s of [-1, 1])
      for (let i = 0; i < 70; i++)
        fill(i % 3 ? '#ffd48b' : '#f9815d', 767 + s * (14 + (i * i) / 48), 316 + i, 1 + i / 18, 1)
    c.fillStyle = '#fff9eb'
    c.font = 'bold 28px sans-serif'
    c.fillText('WORLD TRADE CENTER', 878, 75)
    c.font = '26px sans-serif'
    c.fillText('Y E R E V A N', 879, 110)
    c.font = 'bold 31px sans-serif'
    c.fillText('Ե Ր Ե Վ Ա Ն', 93, 84)
    c.fillRect(94, 100, 292, 2)
    c.font = '21px sans-serif'
    c.fillText('ՍԱՐՅԱՆ  22', 94, 134)
  })
  panorama = std(0xffffff, { map, emissiveMap: map, emissive: 0x767676, roughness: 0.76 })
  return panorama
}
export function postWorks(f) {
  for (const { x, z, w, top, angle } of postFence) {
    const side = f.shift(x, z, angle),
      y = top - postBase
    side.box(0x435061, 0, y - 2.14, 0, w * 2 + 0.015, 4.28, 0.23)
    side.box(0x969799, 0, y - 3.73, 0, w * 2, 0.99, 0.34)
    side.box(0xbdbcb8, 0, y + 0.017, 0, w * 2 + 0.02, 0.064, 0.31, 0, false)
    if (!angle) side.sign(hoarding(), 0, y - 1.63, 0.131, w * 2 - 0.08, 3.2)
    else for (let i = -14; i <= 14; i++) side.panel(i * 0.2, y - 3.25, y, 0.128, 0.031, 0x697585, 21)
    for (const s of [-1, 1]) side.box(0x999892, s * (w - 0.026), y - 1.8, 0.125, 0.052, 3.61, 0.081, 0, false)
    if (angle) continue
    for (const u of [-5.25, -1.75, 1.75, 5.25]) {
      side.box(0x313137, u, y + 0.38, -0.065, 0.056, 0.78, 0.066, 0, false)
      side.box(0x313137, u, y + 0.74, 0.33, 0.061, 0.062, 0.86, 0, false)
      side.box(0x373943, u, y + 0.68, 0.744, 0.46, 0.115, 0.21, 0, false)
      side.panel(u, y + 0.629, y + 0.691, 0.855, 0.371, 0xffefb4, 31)
    }
  }
}
