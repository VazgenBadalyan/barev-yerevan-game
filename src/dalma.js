import * as T from 'three'
import { label, paint, flat } from './engine.js'
const pair = [-1, 1]
// The gate is of light grey stone with a dark window: "Dalma Garden Mall - 0 - Yerevan.JPG"
// (Benoît Prieur, CC0, 2017).
const stone = 0xe9dfcf,
  white = 0xf5f0e7,
  ash = 0xdcdad5,
  frame = 0x4f5558,
  shadow = 0x877564,
  dark = 0x413739,
  green = 0x196346
function word(text) {
  const map = paint(1280, 182, (c, w, h) => {
    c.fillStyle = '#075d31'
    c.font = '700 158px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, w * 0.5, h * 0.5, w - 28)
  })
  return flat(0xffffff, { map, alphaTest: 0.38, side: T.DoubleSide })
}
export function gardenMall(f, outline, level, arch) {
  const logo = word('DALMA'),
    sign = word('DALMA GARDEN MALL')
  outline(15.21, 0xe3dfd6, (e, w, h) => {
    if (w > 182) return
    const n = Math.ceil(w / 7)
    for (let i = 1; i < n; i++) e.box(shadow, w * (i / n - 0.5), 7.163, 0.086, 0.169, 14.376, 0.137)
    e.box(0x999386, 0, 2.2, 0.06, w, 4.45, 0.144)
    if (w > 82) {
      e.sign(sign, 0, 12.33, 0.279, 31.232, 2.791)
      for (let j = 0; j < 6; j++) e.panel((j - 2.5) * 5.36, 0.33, 6.39, 0.219, 5.145, 0x9b958c, 12 + j)
    }
  })
  const gate = (e) => {
    e.box(0xc9c7c2, 0, 9.26, 0.794, 18.767, 18.469, 1.964)
    for (const k of pair) {
      const x = k * 10.193
      e.box(0xcfcdc8, x, 7.661, 0.721, 3.773, 15.28, 2.376)
      e.box(0x6c6d6d, x, 3.346, 1.884, 1.19, 6.912, 0.149)
      e.pillar(x, 2.345, 0.14, 15.217, 0.686, ash)
      e.pillar(7.796 * k, 2.432, 0.087, 15.173, 0.665, ash)
      e.box(0xc4c2bd, x, 15.449, 1.323, 5.421, 0.711, 4.765)
      e.box(ash, x, 16.046, 1.337, 5.809, 0.526, 5.011)
    }
    for (let j = 0; j < 3; j++) arch(e, 0, 0.15, 7.41, 6.77 - 0.332 * j, 1.827 + j * 0.11, ash, 0x283643)
    const rim = frame
    for (let j = -5; j <= 5; j++) {
      const x = j * 1.028,
        y = 7.41 + Math.sqrt(5.98 ** 2 - x * x)
      e.box(rim, x, (y + 6.21) / 2, 2.14, 0.064, y - 6.21, 0.096)
    }
    for (let j = 0; j < 4; j++) {
      const y = 7.451 + j * 1.31
      e.box(rim, 0, y, 2.132, 2 * Math.sqrt(6.03 ** 2 - (y - 7.41) ** 2), 0.097, 0.116)
    }
    for (let k = 0; k < 32; k++) {
      const a = ((k + 0.5) * Math.PI) / 32
      e.box(0xbab8b3, 6.032 * Math.cos(a), 7.41 + 6.032 * Math.sin(a), 2.14, 0.164, 0.61, 0.179, a)
    }
    for (let j = -2; j <= 2; j++) {
      e.box(0x35383a, j * 1.492, 3.068, 2.213, 1.485, 6.139, 0.216)
      e.panel(j * 1.492, 0.11, 5.858, 2.338, 1.377, 0x87929a, 8 + j)
      e.box(0x8d9193, j * 1.492 + 0.556, 1.23, 2.377, 0.062, 1.144, 0.206)
    }
    e.box(0x474b4d, 0, 6.137, 2.394, 7.618, 0.372, 0.491)
    for (let i = -17; i <= 17; i++) e.box(0xb5b3ae, i * 0.482, 17.516, 1.891, 0.266, 1.015, 0.428)
    for (let k = 0; k < 4; k++)
      e.box(k % 2 ? ash : 0xc4c2bd, 0, 18.29 + k * 0.243, 0.927, 18.5 + k * 0.416, 0.256, 3.29 + k * 0.399)
    for (let i = -4; i <= 4; i++) e.box(green, i * 1.335, 20.163, 0.752, 0.079, 2.362, 0.08)
    e.sign(logo, 0, 21.89, 0.993, 14.458, 4.976)
    for (let i = 0; i < 4; i++)
      e.box(0x8f8f8d, 0, 0.169 - i * 0.044, 2.53 + 0.461 * i, 16.862 + i * 0.937, 0.332, 0.466)
  }
  // Large pale panels and narrow expansion joints above the display windows.
  f.box(0xe1ded6, 0, 10.092, 0.066, 197.81, 10.161, 0.151)
  for (let j = 0; j < 64; j++) {
    const x = (j + 0.5) * 3.096 - 98.55
    if (Math.abs(x - 6.9) > 11.91) {
      f.panel(x, 0.41, 4.94, 0.193, 2.998, 0xa8a49a, 12 + (j % 8))
      f.box(0xbdb9af, x - 1.501, 9.81, 0.15, 0.077, 10.667, 0.137)
      if (j % 4 === 1) f.box(white, x - 1.52, 2.496, 0.376, 0.436, 5.014, 0.827)
    }
  }
  for (let j = 0; j < 4; j++) f.box(0xbab4ae, 0, 5.2 + j * 2.416, 0.198, 197.994, 0.05, 0.131)
  f.box(0x8eaea5, 0, 15.798, -0.689, 196.114, 1.11, 1.501)
  for (let k of pair) {
    f.sign(sign, k * 36 + 6.99, 16.514, 0.25, 28.486, 1.931)
    const x = k * 77.631
    f.box(0xd1c6b2, x, 8.27, 0.345, 29.386, 16.411, 0.888)
    for (let j = -1; j <= 1; j++)
      f.panel(x + 9.612 * j, 3.53, 14.893, 0.897, 9.204, 0xcaab91, 13 + ((j + 2) * (k + 3)) / 2)
  }
  gate(f.shift(6.9, 0))
}
// The two neighbouring slabs have continuous light balcony bands broken
// by rounded vertical bays of blue glass and brown masonry end walls.
export function residence(f, outline) {
  outline(39.4, 0xbd9c80, (e, w) => {
    const n = Math.max(1, Math.round(w / 4.814)),
      bay = w / n
    e.box(0x665848, 0, 3.99, 0.1, w, 0.369, 0.519)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * bay - w / 2
      const arc = w > 19 && (j === 1 || j === n - 2 || (n > 13 && j % 8 === 6))
      e.panel(x, 0.376, 3.66, 0.117, bay - 0.33, 0xa9afae, 6 + (j % 5))
      e.box(0xb69b73, x - bay / 2, 1.94, 0.17, 0.424, 3.91, 0.377)
      for (let i = 1; i < 12; i++) {
        const y = 4.17 + (i - 1) * 3.183
        if (arc) {
          for (let m = -3; m <= 3; m++) {
            const a = m * 0.27,
              z = 0.095 + 1.45 * Math.cos(a),
              u = x + 0.594 * bay * Math.sin(a),
              l = bay * 0.151 * Math.cos(a)
            e.box((m + i) % 3 ? 0x256499 : 0x427fa7, u, y + 1.536, z, l + 0.048, 3.167, 0.297)
            e.box(0x254057, u + l * 0.475, y + 1.577, z + 0.149, 0.039, 3.192, 0.083)
            e.box(0x294153, u, y + 0.374, z + 0.155, l + 0.094, 0.049, 0.067)
          }
        } else {
          e.window(x, y + 0.517, y + 2.644, Math.min(2.068, bay - 0.43), 0.114, i + j, false)
          if (w > 20 && j % 5 !== 0) {
            e.box(0xede0c9, x, y + 0.141, 0.511, bay, 0.258, 1.106)
            e.box(stone, x, y + 0.571, 1.012, bay - 0.13, 0.846, 0.166)
            e.box(dark, x, y + 1.012, 1.015, bay, 0.056, 0.099)
            if (i % 3 === j % 3) e.box(0xdad7d2, x - 0.302, y + 0.515, 1.246, 0.781, 0.481, 0.367)
          }
        }
      }
    }
    e.cornice(w, 39.19)
  })
}
export function otherFront(row) {
  const [, , , , , , , h, levels, c, sign, key] = row
  return (f, outline, level, arch) => {
    const glass = key === 'glass',
      ground = key === 'service' || key === 'fuel'
    outline(h - 0.21, c, (e, w) => {
      const n = Math.max(1, Math.floor(w / (ground ? 4.61 : 3.59)))
      const main = Math.hypot(e.x, e.z) < 0.45
      const dy = (h - 0.5) / levels
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * w) / n - w / 2,
          width = Math.min(w / n - 0.425, glass || ground ? 4.45 : 1.825)
        if (ground) {
          e.panel(u, -0.03, h - 0.453, 0.119, width, 0x757577, 8 + (j % 3))
          for (let k = 0; k < 7; k++) e.box(0x685b55, u, 0.28 + k * 0.344, 0.146, width, 0.044, 0.04)
        } else
          for (let k = 0; k < levels; k++) {
            const y = k * dy
            if (main && k === 0 && j === Math.floor(n / 2)) {
              e.panel(u, 0, Math.min(2.869, dy - 0.142), 0.155, width + 0.29, 0x776451, 10)
              e.box(0x554c43, u, 2.789, 0.47, width + 0.573, 0.14, 1.205)
            } else if (key === 'villa' && k === 1) {
              arch(e, u, y + 0.176, y + 1.88, Math.min(1.15, width * 0.52), 0.222, stone, 0x393632)
              e.box(stone, u, y + 0.277, 0.356, width + 0.707, 0.445, 0.668)
            } else if (glass) {
              e.panel(u, y + 0.212, y + dy - 0.238, 0.167, w / n - 0.192, 0x788f9c, 7 + ((j + k) % 5))
              e.box(dark, u + w / (2 * n), y + dy * 0.5, 0.191, 0.121, dy, 0.187)
            } else {
              e.window(u, y + 0.578, y + dy - 0.574, width, 0.084, j + k, k === 1)
              if (levels >= 3 && w > 12 && k > 0 && j % 3 === 0) {
                e.box(stone, u, y + 0.122, 0.37, width + 0.741, 0.168, 0.88)
                for (let l = -4; l <= 4; l++)
                  e.box(dark, u + l * width * 0.143, y + 0.56, 0.757, 0.043, 0.876, 0.075)
                e.box(dark, u, y + 0.98, 0.757, width + 0.696, 0.078, 0.076)
              }
            }
          }
      }
      e.box(ground ? 0xaa3a26 : 0x8e7160, 0, h - 0.25, 0.081, w, 0.314, 0.414)
      if (!ground) e.cornice(w, h - 0.46, 0.41, c)
    })
    if (sign) {
      const width = sign.length <= 3 ? 1.876 : Math.min(16.4, Math.max(sign.length * 0.56, 5))
      f.sign(
        label(
          sign,
          key === 'glass' ? '#bb4a1b' : '#3f362b',
          '#fff4e4',
          sign.length <= 3 ? 2 : Math.max(4, sign.length * 0.49),
        ),
        0,
        h - 0.773,
        0.578,
        width,
        1.132,
      )
    }
    if (key === 'villa')
      for (let s of pair) f.box(0x907261, s * 3.615, 7.432, -7.86, 8.881, 0.653, 11.631, s * 0.216)
  }
}
