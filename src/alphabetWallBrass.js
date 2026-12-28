import { paint } from './engine.js'
import { letters } from './alphabetWallLetters.js'
import { ornaments } from './alphabetWallOrnaments.js'

// Two sheets of brass for the letter wall: all the ornaments on one, all the small name
// plates on the other. "atlas" says where each of them lies.
const W = 2048,
  H = 1024,
  fine = 4.2 // pixels for one hundredth of a sheet, more than four hundred for a metre
export const atlas = { brass: {}, plate: {} }
{
  // Boxes in rows, the high ones first.
  let x = 4,
    y = 4,
    row = 0
  const size = ([l, t, r, b]) => [(r - l) * fine + 4, (b - t) * fine + 4]
  for (const [hy, [box]] of Object.entries(ornaments).sort((p, q) => size(q[1][0])[1] - size(p[1][0])[1])) {
    const [w, h] = size(box)
    if (x + w > W - 4) {
      x = 4
      y += row + 4
      row = 0
    }
    row = Math.max(row, h)
    const [u0, u1, v0, v1] = [x / W, (x + w) / W, 1 - (y + h) / H, 1 - y / H]
    atlas.brass[hy] = { box, x, y, w, h, uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] }
    x += w + 4
  }
  atlas.full = y + row
}
export function brassSheet() {
  return paint(W, H, (c) => {
    // Where nothing is, the sheet has the colour of brass too, or its edges would turn dark.
    c.fillStyle = 'rgba(150,122,58,.004)'
    c.fillRect(0, 0, W, H)
    c.lineJoin = 'round'
    for (const [hy, [box, marks]] of Object.entries(ornaments)) {
      const { x, y, w, h } = atlas.brass[hy]
      c.save()
      c.beginPath()
      c.rect(x, y, w, h)
      c.clip()
      c.translate(x + 2 - box[0] * fine, y + 2 - box[1] * fine)
      c.scale(fine, fine)
      const metal = c.createLinearGradient(0, box[1], 0, box[3])
      metal.addColorStop(0, '#d9c07a')
      metal.addColorStop(0.35, '#bfa256')
      metal.addColorStop(1, '#8d7434')
      const path = marks.map(([kind, d, t]) => [kind, new Path2D(d), t])
      const cut = '#4b3a16'
      for (const [kind, d, t] of path) {
        c.lineCap = kind === 'r' ? 'round' : 'butt'
        c.globalCompositeOperation = kind === 'x' ? 'destination-out' : 'source-over'
        if (kind === 's' || kind === 'r') {
          c.strokeStyle = metal
          c.lineWidth = t
          c.stroke(d)
        } else if (kind === 'e') {
          // Engraved lines lie on the brass, and only there: the knots cut their own edges.
          c.strokeStyle = cut
          c.lineWidth = t
          c.stroke(d)
        } else {
          c.fillStyle = kind === 'x' ? '#000' : metal
          c.fill(d)
          if (kind === 'f') {
            c.strokeStyle = '#6d5826'
            c.lineWidth = 0.28
            c.stroke(d)
          }
        }
      }
      // Light on the upper edges, as on a bevel.
      c.globalCompositeOperation = 'source-atop'
      c.translate(-0.16, -0.2)
      c.strokeStyle = 'rgba(255,240,190,.34)'
      c.lineWidth = 0.24
      for (const [kind, d] of path) if (kind === 'f') c.stroke(d)
      c.restore()
    }
  })
}

// How the names are written in Latin letters on the plates.
const latin = {
  Ա: 'A (aib)', Բ: 'B (ben)', Գ: 'G (gim)', Դ: 'D (da)', Ե: "E (eč')", Զ: 'Z (za)', Է: 'Eh (ē)', Ը: "Ə (ət')", Թ: "Th (t'o)",
  ԺԻ: ['Ժ (ժէ)', 'Zh (žē)', 'Ի (ինի)', 'I (ini)'], Լ: 'L (liwn)', Խ: 'Kh (xē)', Ծ: 'Ts (ca)', Կ: 'K (ken)', Հ: 'H (ho)', Ձ: 'Dz (ja)', Ղ: 'Ġ (łat)',
  Ճ: 'Č (čē)', Մ: 'M (men)', Յ: 'Y (yi)', Ն: 'N (nu)', ՇՈ: ['Շ (շա)', 'Sh (ša)', 'Ո (ո)', 'Vo (vo)'], Չ: "Ch (č'a)", Պ: 'P (pē)', Ջ: 'J (jē)', Ռ: 'R (ṙa)',
  Ս: 'S (sē)', Վ: 'V (vew)', Տ: 'T (tiwn)', ՐՑ: ['Ր (րէ)', 'R (rē)', 'Ց (ցո)', "Ts (c'o)"], ՈՒ: 'U (vo + wiwn)', Փ: "Ph (p'iwr)", Ք: "Kh (k'ē)",
}
const cell = [200, 128],
  twice = 234
{
  let one = 0,
    two = 0
  for (const { hy, two: pair } of letters) {
    const x = pair ? 20 + 210 * two : 12 + 203 * (one % 5),
      y = pair ? 780 : 4 + 129 * Math.floor(one / 5),
      h = pair ? twice : cell[1]
    if (pair) two++
    else one++
    atlas.plate[hy] = [[x, y + h], [x + cell[0], y + h], [x + cell[0], y], [x, y]].map(([a, b]) => [a / 1024, 1 - b / 1024])
    atlas.plate[hy].at0 = [x, y, h]
  }
  atlas.plate.wall = [[660, 1020], [1016, 1020], [1016, 780], [660, 780]].map(([a, b]) => [a / 1024, 1 - b / 1024])
}
export function plateSheet() {
  return paint(1024, 1024, (c) => {
    const plate = (x, y, w, h) => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, '#c3a85e')
      g.addColorStop(0.5, '#ab9048')
      g.addColorStop(1, '#8f7637')
      c.fillStyle = g
      c.fillRect(x - 2, y - 2, w + 4, h + 4)
      for (let i = 0; i < h; i += 1.5) {
        c.fillStyle = (i * 7) % 5 < 2.5 ? '#fff0b81c' : '#3f310c1c'
        c.fillRect(x, y + i, w, 1)
      }
      c.fillStyle = '#5a4818'
      for (const s of [8, w - 8]) {
        c.beginPath()
        c.arc(x + s, y + h * 0.52, 3, 0, 7)
        c.fill()
      }
    }
    c.textBaseline = 'middle'
    const word = (text, x, y, px, bold = true) => {
      c.font = `${bold ? '700 ' : ''}${px}px Arial, "Noto Sans Armenian", sans-serif`
      c.fillText(text, x, y)
    }
    for (const { hy, name, two } of letters) {
      const [x, y, h] = atlas.plate[hy].at0
      plate(x, y, cell[0], h)
      c.fillStyle = '#2a2008'
      const rows = Array.isArray(latin[hy]) ? latin[hy] : [`${hy} (${hy === 'ՈՒ' ? 'ո + հիւն' : name})`, latin[hy]]
      rows.forEach((text, i) => {
        const Y = y + 28 + i * (two ? 52 : 50)
        word(text, x + 22, Y, 24)
        word(i % 2 ? '"Eternal Alphabet" project' : '«Հայոց գրերի երթ» նախագիծ', x + 22, Y + 19, 9.5)
      })
    }
    const [x, y, w, h] = [660, 780, 356, 240]
    // The large plate stands upright on the wall, here it lies stretched.
    plate(x, y, w, h)
    c.save()
    c.translate(x, y)
    c.scale(w / 380, h / 600)
    c.fillStyle = '#2a2008'
    c.textAlign = 'center'
    word('Հայոց գրերի երթ', 190, 84, 36)
    word('արտ-ռելիեֆ', 190, 128, 24, false)
    word('Գայանե Մանուկյան', 190, 196, 21, false)
    word('Վահան Բալասանյան', 190, 226, 21, false)
    word('2015', 190, 262, 24)
    word('Eternal Alphabet', 190, 352, 39)
    word('art-relief', 190, 394, 24, false)
    word('Author of the project', 190, 456, 17, false)
    word('Gayane Manukyan', 190, 482, 21, false)
    word('Sketches', 190, 524, 17, false)
    word('Vahan Balasanyan', 190, 550, 21, false)
    c.restore()
  })
}
