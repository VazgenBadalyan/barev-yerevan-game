import { label, paint, std } from './engine.js'
import { kozernHeights } from './kozernPlan.js'

const pair = [-1, 1],
  iron = 0x292c31,
  cream = 0xede7d6
export const proshyanModels = [
  [1047606733, -941.15, -638.2, -1.4118, daveHotel],
  [1002676386, -822.85, -1111.6, 1.073, grocer],
  [1337819856, -853.45, -1092.55, -1.178, carWash],
]
function daveHotel(f, outline) {
  const h = kozernHeights.get(1047606733)
  outline(h, 0x473e39, (e, w) => {
    if (Math.abs(e.z) < 0.1 && Math.abs(e.x) < 0.14) return
    const n = Math.max(1, Math.floor(w / 3.24))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 - n * 0.5) * w) / n
      e.box(0x6d5b51, x - w / (2 * n), h / 2, 0.039, 0.24, h, 0.144)
      for (let j = 0; j < 8; j++) e.window(x, 1.12 + j * 3.37, 3.13 + j * 3.37, 1.72, 0.053, i * 5 + j, false)
    }
  })
  // Blue curtain wall, with narrow vertical strips on either side of a tall
  // portico. Paint the reflected skyline continuously across the mullions.
  const skyline = paint(512, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#6db6c3')
    g.addColorStop(0.47, '#47989f')
    g.addColorStop(0.725, '#408087')
    g.addColorStop(1, '#1c3938')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 17; i++) {
      let x = i * 34 - 22,
        y = 761 + Math.round(31 * Math.sin(i * 0.656))
      c.fillStyle = '#1e323866'
      c.fillRect(x, y, 34, 324)
      for (let j = 0; j < 10; j++) {
        c.fillStyle = (i + 2 * j) % 11 ? '#1a292d59' : '#e6994744'
        c.fillRect(x + 5, y + j * 27 + 6, 13, 17)
      }
    }
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 10; i++) {
        c.fillStyle = (i + 4 * j) % 11 === 0 ? '#f2b26e42' : '#0c192124'
        c.fillRect((i * w) / 10, j * 128, w / 10, 128)
        for (let a of [2, 5, 9, 13, 17]) {
          c.fillStyle = '#c0e9ed17'
          c.fillRect((i * w) / 10 + a, j * 128, 2, 111)
        }
      }
  })
  const glass = std(0xffffff, { map: skyline, roughness: 0.21 })
  f.sign(glass, 0, h * 0.5, 0.056, 10.719, h)
  for (let s of pair) {
    f.box(0x253637, s * 5.193, h * 0.5, 0.183, 0.324, h, 0.332)
    f.box(iron, s * 2.698, h * 0.5, 0.24, 0.239, h, 0.424)
    f.box(0xe2cba4, s * 2.699, h * 0.5, 0.466, 0.072, h, 0.054)
    f.box(iron, s * 3.885, h * 0.5, 0.132, 0.051, h, 0.101)
  }
  for (let i = -2; i <= 2; i++) f.box(iron, i * 0.87, h * 0.5 + 3.36, 0.131, 0.043, h - 6.72, 0.087)
  for (let j = 0; j <= 16; j++) f.box(iron, 0, (j * h) / 16, 0.127, 10.61, j % 2 ? 0.055 : 0.091, 0.105)
  f.box(iron, 0, h, 0.173, 10.87, 0.276, 0.414)
  const steel = 0x625b53,
    brass = 0xe9cf9e
  f.panel(0, 0.13, 6.94, 0.207, 5.23, 0xffdfb3, 15)
  f.box(0xcfc2ab, 0, -0.297, 1.19, 5.62, 1.14, 2.421)
  f.box(0x938171, 0, -0.364, 2.48, 5.94, 1.013, 0.323)
  for (let s of pair) {
    f.box(0x4c4442, s * 2.501, 3.59, 1.04, 0.194, 6.92, 2.11)
    f.box(0x3f3c3a, s * 2.466, 3.57, 2.08, 0.29, 6.87, 0.156)
    f.box(brass, s * 2.38, 3.6, 2.17, 0.043, 6.82, 0.04)
    for (let x of [1.09, 2.118]) f.box(steel, x * s, 1.87, 0.301, 0.084, 3.29, 0.146)
    f.box(brass, s * 0.136, 1.41, 0.463, 0.038, 1.023, 0.074)
    f.box(0xffebc5, s * 1.562, 2.55, 0.388, 0.134, 0.547, 0.103)
    f.panel(s * 0.53, 0.33, 3.24, 0.345, 1.041, 0xf7e3c6, 13)
  }
  f.box(steel, 0, 1.822, 0.344, 0.066, 3.111, 0.125)
  f.box(steel, 0, 3.366, 0.36, 4.63, 0.099, 0.164)
  f.box(steel, 0, 6.963, 1.076, 5.22, 0.241, 2.213)
  f.box(iron, 0, 4.25, 1.526, 4.424, 0.356, 3.156)
  const bright = std(0xfff1da, { emissive: 0xffe2aa, emissiveIntensity: 1.31 })
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 4; j++) f.box(bright, 1.363 * i, 4.03, 0.655 + j * 0.67, 1.238, 0.078, 0.578)
  for (let j = -2; j <= 2; j++) f.box(bright, j * 0.891, 6.825, 1.69, 0.141, 0.07, 0.142)
  f.box(0x3d3a38, 0, 4.362, 3.102, 4.447, 0.574, 0.142)
  f.sign(label('ԴԵՅՎ ՀՈԹԵԼ    ◈    DAVE HOTEL', '#413b38', '#ffe5b8', 8.1), 0, 4.355, 3.183, 4.415, 0.529)
  f.sign(label('4', '#203d4a', '#ffffff', 1.1), 2.49, 2.36, 2.221, 0.29, 0.267)
}
function grocer(f, outline, level) {
  const h = kozernHeights.get(1002676386),
    clay = 0x967969
  outline(h, clay, (e, w) => {
    if (w < 8) return
    for (let i = 0; i < 4; i++) {
      let x = w * ((i + 0.5) / 4 - 0.5)
      e.window(x, 1.28, 2.55, 1.72, 0.043, i + 6, false)
      for (let k = -3; k <= 3; k++) e.box(iron, x + 0.237 * k, 1.899, 0.246, 0.039, 1.429, 0.047)
    }
    e.box(0x6d625e, 0, 3.49, 0.16, w, 0.11, 0.478)
  })
  f.box(0x9b8b7d, 0, -0.215, 0.728, 6.362, 1.614, 1.58)
  f.box(0x9c8671, 0, 0.58, 0.806, 6.47, 0.146, 1.63)
  f.panel(-1.49, 0.696, 2.956, 0.081, 2.97, 0xffd799, 19)
  const text = label('ՄԹԵՐՔ', '#753132', '#ffe5be', 4.41)
  f.sign(text, 0, 3.987, 0.094, 2.826, 0.641)
  const lettering = paint(512, 384, (c, w) => {
    c.textAlign = 'center'
    c.font = 'bold 60px "Noto Sans Armenian",sans-serif'
    c.fillStyle = '#edc758'
    c.shadowColor = '#33271b'
    c.shadowBlur = 7
    for (const [j, line] of ['ПРОДУКТЫ', 'ՄԹԵՐԱՅԻՆ', 'ԽԱՆՈՒԹ'].entries())
      c.fillText(line, w / 2, 103 + j * 95, 488)
  })
  f.sign(
    std(0xffffff, { map: lettering, transparent: true, alphaTest: 0.23 }),
    -1.49,
    1.927,
    0.129,
    2.937,
    1.967,
  )
  for (let s of pair) {
    f.panel(0.926 + s * 0.364, 0.794, 2.61, 0.137, 0.694, 0x99a5a4, 7)
    f.box(cream, 0.926 + s * 0.364, 0.993, 0.171, 0.741, 0.662, 0.075)
  }
  for (let x of [0.173, 0.922, 1.676]) f.box(cream, x, 1.662, 0.18, 0.061, 2.03, 0.127)
  f.box(cream, 0.922, 2.66, 0.178, 1.59, 0.092, 0.117)
  f.box(iron, 1.02, 1.55, 0.259, 0.034, 0.236, 0.061)
  f.box(0x248341, 1.913, 1.199, 0.314, 0.372, 1.122, 0.575)
  for (let i = 0; i < 4; i++) {
    const x = i === 3 ? 2.54 : -2.475 + i * 0.967
    f.box([0x79a8c4, 0xcce2e1, 0x5298b3, 0x364576][i], 0.96 * x, 1.013, 0.637, 0.928, 0.738, 0.704)
    f.box(cream, 0.96 * x, 1.416, 0.637, 0.955, 0.075, 0.746)
    f.sign(
      label(
        ['ՊԱՂՊԱՂԱԿ', 'ԿԱԹ', 'ICE', 'ՍՈՒՐՃ'][i],
        ['#3c789e', '#436c79', '#358bc1', '#353954'][i],
        '#fff8d4',
        3.3,
      ),
      x * 0.96,
      1.044,
      1,
      0.913,
      0.306,
    )
  }
  for (let s of pair) f.box(cream, 0.26 + s * 2.238, 1.878, 1.343, 0.069, 2.51, 0.069)
  for (let k = 0; k < 53; k++) {
    const x = 0.16 + (k - 26) * 0.108
    f.quad(
      [
        [x - 0.057, 3.56, 0.024],
        [x + 0.057, 3.56, 0.024],
        [x + 0.057, 3.063, 1.568],
        [x - 0.057, 3.063, 1.568],
      ],
      21,
      k % 2 ? 0xd5c5af : 0xffefda,
    )
    f.box(k % 2 ? 0xa89b89 : cream, x, 3.027, 1.559, 0.109, 0.089, 0.078)
  }
  f.box(0x584133, 0, 3.664, 0.129, 6.532, 0.117, 0.476)
  for (let i = 0; i < 3; i++) f.box(0xa99985, 0.99, 0.503 - i * 0.166, 1.77 + 0.287 * i, 1.987, 0.198, 0.32)
  const y = level(-2.92, 1.666)
  f.box(0x8e8884, -2.92, y + 1.23, 1.666, 0.049, 2.46, 0.049)
  const triangle = (w, z, col) =>
    f.quad(
      [
        [-2.92 - w, y + 2.69, z],
        [-2.92 + w, y + 2.69, z],
        [-2.92, y + 2.69 - w * 1.73, z],
        [-2.92, y + 2.69 - w * 1.73, z],
      ],
      21,
      col,
    )
  triangle(0.334, 1.699, 0xaf2c25)
  triangle(0.249, 1.714, 0xfff4dd)
}
function carWash(f, outline) {
  outline(kozernHeights.get(1337819856), 0x685e54)
  for (let s of pair) {
    f.panel(s * 2.452, -0.35, 3.46, 0.102, 4.404, 0x343b42, 21)
    for (let k = 0; k < 7; k++) f.box(0x667078, s * 2.45, 3.355 - k * 0.106, 0.179, 4.4, 0.073, 0.091)
    f.box(0x3d4a56, s * 2.356, 1.194, 0.15, 1.857, 2.945, 0.099)
    f.box(0x293240, s * 2.387, 1.212, 0.229, 1.638, 2.987, 0.089)
    for (let j of [-1, 1]) f.box(0x3896a1, s * 2.45 + 1.94 * j, 1.464, 0.144, 0.18, 3.67, 0.226)
  }
  f.sign(label('ANTARAYIN   /   ԱՎՏՈԼՎԱՑՈՒՄ', '#203745', '#e7faf1', 9.39), 0, 3.925, 0.143, 9.38, 0.927)
  f.box(iron, 0, 3.418, 0.299, 10.775, 0.114, 0.867)
}
