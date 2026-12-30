// The map over the way to the escalators at Republic Square: Greater Armenia and its
// fifteen regions, as the old geographers list them. Drawn anew from a handful of corner
// points; the borders between them get their bends by a rule, the same from both sides.
import { dice } from './outingKit.js'

const { hypot, round, max } = Math
// Corners, in the numbers of a sheet 1440 wide. [Armenian, English, colour, place of the name, turn, size, corners]
const regions = [
  ['ԲԱՐՁՐ ՀԱՅՔ', 'UPPER ARMENIA', '#8d7a6e', [290, 312], -0.13, 25, [45, 310, 50, 262, 130, 260, 235, 285, 240, 235, 280, 190, 425, 172, 430, 200, 450, 270, 480, 285, 460, 335, 415, 380, 390, 378, 310, 360, 265, 380, 240, 410, 200, 405, 165, 365, 80, 365]],
  ['ՏԱՅՔ', 'TAYK', '#a85549', [528, 205], 0, 28, [425, 172, 480, 115, 515, 150, 655, 175, 610, 220, 540, 275, 480, 285, 450, 270, 430, 200]],
  ['ԳՈՒԳԱՐՔ', 'GUGARK', '#a8703f', [762, 98], 0, 19, [515, 150, 540, 95, 600, 115, 690, 130, 705, 70, 770, 50, 815, 75, 815, 155, 870, 130, 930, 160, 888, 195, 885, 220, 850, 210, 780, 160, 690, 145, 655, 175]],
  ['ԱՅՐԱՐԱՏ', 'AYRARAT', '#d9a37c', [742, 404], -0.05, 29, [655, 175, 690, 145, 780, 160, 850, 210, 885, 220, 905, 225, 900, 260, 905, 300, 915, 380, 915, 440, 870, 435, 800, 450, 740, 455, 690, 435, 670, 440, 640, 380, 560, 360, 460, 335, 480, 285, 540, 275, 610, 220]],
  ['ՈՒՏԻՔ', 'UTIK', '#cf9fa0', [1088, 282], 0.6, 25, [930, 160, 1000, 200, 1090, 220, 1140, 270, 1180, 350, 1165, 380, 1060, 360, 1055, 300, 975, 265, 960, 215]],
  ['ԱՐՑԱԽ', 'ARTSAKH', '#dccf5f', [1112, 408], 0.95, 19, [888, 195, 930, 160, 960, 215, 975, 265, 1055, 300, 1060, 360, 1165, 380, 1150, 435, 1185, 445, 1160, 495, 1140, 500, 1105, 500, 1100, 440, 1070, 375, 1010, 390, 1000, 330, 940, 265, 905, 225, 885, 220]],
  ['ՍՅՈՒՆԻՔ', 'SYUNIK', '#8f845c', [1000, 432], -0.04, 23, [905, 225, 940, 265, 1000, 330, 1010, 390, 1070, 375, 1100, 440, 1105, 500, 1090, 540, 1045, 545, 1030, 500, 990, 490, 915, 440, 915, 380, 905, 300, 900, 260]],
  ['ՓԱՅՏԱԿԱՐԱՆ', 'PAYTAKARAN', '#cd8a59', [1254, 482], 0.03, 20, [1180, 350, 1215, 350, 1240, 370, 1310, 375, 1335, 410, 1340, 465, 1355, 515, 1335, 545, 1332, 610, 1305, 610, 1250, 545, 1220, 560, 1172, 550, 1160, 495, 1185, 445, 1150, 435, 1165, 380]],
  ['ԾՈՓՔ', 'TSOPK', '#e0d567', [222, 455], 0, 30, [45, 310, 80, 365, 165, 365, 200, 405, 240, 410, 265, 380, 310, 360, 390, 378, 360, 425, 390, 505, 365, 540, 275, 540, 265, 505, 205, 530, 135, 560, 125, 535, 60, 500, 35, 480, 50, 455, 105, 425]],
  ['ՏՈՒՐՈՒԲԵՐԱՆ', 'TURUBERAN', '#b19c8f', [548, 464], 0.03, 29, [390, 378, 415, 380, 460, 335, 560, 360, 640, 380, 670, 440, 690, 435, 740, 455, 710, 510, 650, 535, 590, 545, 570, 590, 530, 570, 450, 560, 420, 520, 390, 505, 360, 425]],
  ['ԱՂՁՆԻՔ', 'AGHDZNIK', '#66a27e', [440, 585], 0.12, 26, [205, 530, 265, 505, 275, 540, 365, 540, 390, 505, 420, 520, 450, 560, 530, 570, 570, 590, 585, 640, 560, 665, 510, 690, 420, 680, 330, 660, 285, 645, 290, 600, 230, 590]],
  ['ՄՈԿՔ', 'MOKK', '#b0694a', [628, 648], 0.7, 18, [570, 590, 640, 600, 665, 650, 685, 700, 665, 720, 640, 700, 590, 680, 585, 640]],
  ['ԿՈՐՃԱՅՔ', 'KORCHAYK', '#e2d86c', [668, 752], 0, 28, [510, 690, 560, 665, 585, 640, 590, 680, 640, 700, 665, 720, 685, 700, 835, 695, 845, 740, 885, 785, 760, 775, 700, 830, 590, 800, 570, 760, 530, 730]],
  ['ՎԱՍՊՈՒՐԱԿԱՆ', 'VASPURAKAN', '#8e918f', [858, 508], 0.05, 26, [740, 455, 800, 450, 870, 435, 915, 440, 990, 490, 1030, 500, 1045, 545, 1090, 540, 1105, 500, 1140, 500, 1160, 495, 1172, 550, 1090, 575, 1050, 620, 1040, 655, 985, 685, 965, 690, 960, 640, 915, 640, 930, 610, 925, 560, 905, 548, 885, 560, 880, 600, 840, 620, 835, 695, 685, 700, 665, 650, 640, 600, 570, 590, 590, 545, 650, 535, 710, 510]],
  ['ՊԱՐՍԿԱՀԱՅՔ', 'PERSARMENIA', '#a3bf98', [896, 706], 1.32, 21, [905, 548, 925, 560, 930, 610, 915, 640, 925, 690, 950, 730, 960, 800, 990, 840, 900, 835, 885, 785, 845, 740, 835, 695, 840, 620, 880, 600, 885, 560]],
]
const lakes = [
  [575, 580, 590, 545, 650, 535, 680, 510, 745, 510, 710, 540, 690, 560, 700, 600, 675, 612, 640, 590, 615, 600],
  [915, 640, 940, 632, 965, 650, 960, 690, 985, 715, 1000, 760, 1015, 780, 1000, 805, 975, 825, 955, 790, 945, 730, 925, 690],
  [897, 262, 915, 255, 940, 280, 960, 300, 975, 335, 935, 335, 925, 300, 905, 290],
]
const towns = [
  ['Կարս', 'Kars', 635, 210, -1], ['Շիրակավան', 'Shirakavan', 752, 222, 1], ['Անի', 'Ani', 714, 240, -1], ['Երվանդաշատ', 'Yervandashat', 778, 280, -1], ['Արմավիր', 'Armavir', 812, 270, 1],
  ['Բագարան', 'Bagaran', 744, 304, -1], ['Վաղարշապատ', 'Vagharshapat', 792, 328, -1], ['Երևան', 'Yerevan', 846, 312, 1], ['Արտաշատ', 'Artashat', 846, 352, -1], ['Դվին', 'Dvin', 876, 376, 1],
  ['Տուշպա-Վան', 'Tushpa-Van', 722, 583, 1], ['Տիգրանակերտ', 'Tigranakert', 405, 626, 1],
]
// A border bends like a river. The bends hang on its two ends only, so neighbours agree.
function bends(ax, ay, bx, by, depth, list) {
  const l = hypot(bx - ax, by - ay)
  if (!depth || l < 9) return void list.push([bx, by])
  const [x0, y0, x1, y1] = ax < bx || (ax === bx && ay < by) ? [ax, ay, bx, by] : [bx, by, ax, ay]
  const q = dice(round(x0 * 7 + y0 * 131 + x1 * 17 + y1 * 53))() - 0.5
  const mx = (ax + bx) / 2 - ((y1 - y0) / l) * q * l * 0.34, my = (ay + by) / 2 + ((x1 - x0) / l) * q * l * 0.34
  bends(ax, ay, mx, my, depth - 1, list)
  bends(mx, my, bx, by, depth - 1, list)
}
const border = (p) => {
  const path = new Path2D(), n = p.length / 2
  path.moveTo(p[0], p[1])
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, list = []
    bends(p[i * 2], p[i * 2 + 1], p[j * 2], p[j * 2 + 1], 3, list)
    for (const q of list) path.lineTo(...q)
  }
  path.closePath()
  return path
}

export function greaterArmenia(g, W, H) {
  const roll = dice(8), serif = '"Noto Serif Armenian","Noto Serif",Georgia,serif', sans = '"Noto Sans Armenian","Inter",sans-serif'
  g.fillStyle = '#d5cdbd'
  g.fillRect(0, 0, W, H)
  // An old atlas shines through: hills as soft patches, rivers, the net of the degrees.
  for (let i = 0; i < 260; i++) {
    const x = roll() * W, y = roll() * H, r = (0.01 + 0.05 * roll()) * W, a = g.createRadialGradient(x, y, 0, x, y, r), c = roll() < 0.4 ? '178,160,150' : roll() < 0.5 ? '233,228,216' : '190,186,176'
    a.addColorStop(0, `rgba(${c},.30)`)
    a.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = a
    g.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  g.lineWidth = 0.9
  for (let i = 0; i < 46; i++) {
    let x = roll() * W, y = roll() * H, a = roll() * 6.3
    g.strokeStyle = i % 3 ? 'rgba(120,112,104,.34)' : 'rgba(110,128,150,.4)'
    g.beginPath()
    g.moveTo(x, y)
    for (let k = 0; k < 24; k++) {
      a += (roll() - 0.5) * 1.1
      g.lineTo((x += Math.cos(a) * W * 0.009), (y += Math.sin(a) * W * 0.009))
    }
    g.stroke()
  }
  g.strokeStyle = 'rgba(110,102,94,.35)'
  for (const x of [0.11, 0.33, 0.55, 0.77, 0.95]) {
    g.beginPath()
    g.moveTo(x * W, 0)
    g.lineTo((x + (x - 0.5) * 0.05) * W, H)
    g.stroke()
  }
  // The sheet of 1440 lies a little right of the middle.
  g.save()
  const k = (W * 0.655) / 1440
  g.translate(W * 0.225, H * 0.055)
  g.scale(k, k * max(0.9, (H * 0.94) / (870 * k)))
  g.lineJoin = 'round'
  const shapes = regions.map((q) => border(q[6]))
  g.strokeStyle = '#3a241b'
  g.lineWidth = 17
  for (const p of shapes) g.stroke(p)
  shapes.forEach((p, i) => {
    g.fillStyle = regions[i][2]
    g.fill(p)
  })
  // Printed ink, a little pale.
  g.fillStyle = 'rgba(206,196,182,.3)'
  for (const p of shapes) g.fill(p)
  g.strokeStyle = '#2c1c16'
  g.lineWidth = 5.5
  for (const p of shapes) g.stroke(p)
  for (const p of lakes.map(border)) {
    g.fillStyle = '#4a6fa8'
    g.fill(p)
    g.lineWidth = 3.5
    g.stroke(p)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [hy, en, , [x, y], turn, size] of regions) {
    g.save()
    g.translate(x, y)
    g.rotate(turn)
    g.fillStyle = 'rgba(46,32,26,.86)'
    g.letterSpacing = size * 0.13 + 'px'
    g.font = `500 ${size}px ${serif}`
    g.fillText(hy, 0, 0)
    g.font = `italic 500 ${size * 0.66}px ${serif}`
    g.fillText(en, 0, size * 0.92)
    g.restore()
  }
  g.letterSpacing = '0px'
  for (const [hy, en, x, y, side] of towns) {
    g.fillStyle = '#241813'
    g.textAlign = side > 0 ? 'left' : 'right'
    g.font = `600 17px ${sans}`
    g.fillText(hy, x + side * 9, y - 3)
    g.font = `500 9px ${sans}`
    g.fillText(en, x + side * 9, y + 10)
    g.beginPath()
    g.arc(x, y, 5, 0, 7)
    g.fillStyle = '#fff'
    g.fill()
    g.lineWidth = 2.4
    g.stroke()
  }
  g.restore()
  // The words at both sides.
  g.textAlign = 'center'
  g.fillStyle = '#33291f'
  g.font = `500 ${H * 0.088}px ${serif}`
  g.fillText('GREATER ARMENIA', W * 0.172, H * 0.775, W * 0.235)
  g.fillText('ՄԵԾ ՀԱՅՔ', W * 0.84, H * 0.79, W * 0.16)
  const heavy = (parts, x, y) => {
    g.textAlign = 'left'
    const wide = parts.map(([t, s]) => ((g.font = `900 ${s * H}px ${sans}`), g.measureText(t).width + H * 0.022))
    let at = x - wide.reduce((a, b) => a + b, 0) / 2
    parts.forEach(([t, s, c], i) => {
      g.font = `900 ${s * H}px ${sans}`
      g.fillStyle = c
      g.fillText(t, at, y)
      at += wide[i]
    })
  }
  heavy([['THE', 0.058, '#2a211b'], ['15', 0.1, '#7c2b35'], ['REGIONS', 0.058, '#2a211b']], W * 0.172, H * 0.885)
  heavy([['15', 0.1, '#7c2b35'], ['ՆԱՀԱՆԳՆԵՐԸ', 0.058, '#2a211b']], W * 0.84, H * 0.895)
}
