import { box, cyl, decal, label, mat, PI, paint, std } from './engine.js'

// Counter faces along local +X. Stacked leather cases, knurled lens rings,
// hot shoes, rewind knobs and 35 mm cassettes stay visible in free roam.
export function cameraStall(x, z) {
  const ink = 0x201e1d,
    silver = 0xc6c3b5,
    tan = 0x8e4225,
    sun = 0xffbc34
  function body(px, y, pz, k, chrome) {
    const alloy = chrome ? silver : 0x393434
    function block(m, u, v, d, w, h, l) {
      box(m, px + d * k, y + v * k, pz - u * k, l * k, h * k, w * k)
    }
    function lens(m, r, d, len) {
      cyl(m, px + d * k, y + 0.057 * k, pz, r * k, len * k, 0, 0, PI / 2)
    }
    block(ink, 0, 0.055, 0, 0.191, 0.102, 0.074)
    block(alloy, 0, 0.111, 0, 0.189, 0.031, 0.076)
    block(alloy, 0, 0.006, 0, 0.19, 0.012, 0.076)
    block(alloy, 0.008, 0.134, 0, 0.073, 0.034, 0.064)
    block(ink, 0.008, 0.137, 0.034, 0.049, 0.014, 0.003)
    for (let s of [-1, 1]) cyl(ink, px, y + 0.136 * k, pz + s * 0.071 * k, 0.016 * k, 0.019 * k)
    for (let i = 0; i < 7; i++) lens(i % 2 ? ink : alloy, 0.051 - i * 0.0013, 0.047 + i * 0.011, 0.012)
    lens(ink, 0.039, 0.12, 0.017)
    lens(mat.glass, 0.034, 0.131, 0.007)
    lens(0x405365, 0.021, 0.136, 0.004)
    block(0xffd88c, -0.069, 0.075, 0.038, 0.015, 0.013, 0.006)
  }
  // A row of small prints hung on the back wall of the booth.
  const prints = std(0xffffff, {
    map: paint(1024, 256, (c, w, h) => {
      c.fillStyle = '#201d19'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) {
        const u = i * 204
        c.save()
        c.translate(u + 101, 120)
        c.rotate(0.063 * Math.sin(2.5 * i))
        c.fillStyle = '#f3debc'
        c.fillRect(-92, -93, 184, 201)
        c.fillStyle = ['#e1b594', '#9bb1ba', '#edd2a6', '#a7c1bc', '#deb197'][i]
        c.fillRect(-84, -85, 168, 158)
        c.fillStyle = '#fcdfab'
        c.beginPath()
        c.arc(26, -49, 20, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#64595b'
        c.beginPath()
        c.moveTo(-84, 26)
        c.lineTo(-31, -59 + i * 6)
        c.lineTo(18, -13)
        c.lineTo(43, -34)
        c.lineTo(84, 32)
        c.lineTo(84, 72)
        c.lineTo(-84, 72)
        c.fill()
        for (let j = -4; j <= 4; j++) {
          const y = 8 + Math.sin(i + j * 7) * 17
          c.fillStyle = j % 2 ? '#b27956' : '#825241'
          c.fillRect(j * 18 - 9, y, 19, 72 - y)
          c.fillStyle = '#433834'
          c.fillRect(j * 18 - 8, y + 4, 6, 11)
        }
        c.restore()
      }
    }),
  })
  decal(prints, x - 1.889, 1.862, z, 3.44, 0.811, PI / 2)
  decal(label('ԵՐԵՎԱՆ  •  35 mm', '#4a2b25', '#efcf99', 6), x - 1.878, 1.253, z + 0.83, 1.63, 0.274, PI / 2)
  box(0x482423, x, 0.889, z, 0.826, 0.024, 3.76)
  for (let i = 0; i < 3; i++) {
    box(i === 1 ? tan : 0x503123, x, 0.958, z + (i - 1) * 0.845, 0.443, 0.119, 0.51)
    box(0xcf9355, x + 0.225, 0.972, z + (i - 1) * 0.845, 0.009, 0.034, 0.086)
    body(x, 1.018, z + (i - 1) * 0.845, i === 1 ? 1.6 : 1.19, i !== 0)
  }
  for (let i = 0; i < 8; i++) {
    const u = x + 0.287,
      v = z + (i < 5 ? -0.56 : 0.47) + (i % 5) * 0.091
    cyl(ink, u, 0.964, v, 0.036, 0.12)
    cyl(i % 3 ? sun : 0xa2482a, u, 0.96, v, 0.039, 0.091)
    cyl(silver, u, 1.034, v, 0.013, 0.022)
  }
  for (const s of [-1, 1]) {
    const v = z + s * 1.469
    for (let j = 0; j < 4; j++) {
      const y = 0.902 + j * 0.348
      box(0x6b4231, x - 0.167, y, v, 0.49, 0.042, 0.65)
      body(x - 0.078, y + 0.023, v - 0.151, 1.14, j % 2)
      body(x - 0.078, y + 0.023, v + 0.146, 1.09, j % 2 === 0)
    }
    for (let k of [-1, 1]) box(0x524437, x - 0.27, 1.497, v + 0.303 * k, 0.086, 1.19, 0.039)
  }
  const cloth = std(0xffffff, {
    map: paint(1024, 128, (c, w, h) => {
      c.fillStyle = '#282424'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffb933'
      for (let j = 0; j < 42; j++) for (let y of [6, 107]) c.fillRect(j * 25 + 5, y, 14, 14)
      c.font = 'bold 59px "Noto Sans Armenian",sans-serif'
      c.textAlign = 'center'
      c.fillText('ՖՈՏՈ  •  FOTO   35 MM', 512, 85)
    }),
  })
  decal(cloth, x + 0.143, 2.485, z, 3.56, 0.445, PI / 2)
  decal(label('1 800 ֏', '#e6ca9f', '#4d2921', 3), x + 0.34, 0.981, z - 0.24, 0.217, 0.078, PI / 2)
}
