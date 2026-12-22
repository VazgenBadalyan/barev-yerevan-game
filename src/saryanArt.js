import * as T from 'three'
import { paint, flat, mesh, PI } from './engine.js'

// A single atlas of original landscape and still-life studies. No images
// from the museum are embedded. Work in 400 x 300 picture coordinates.
const palettes = [
  ['#71acd1', '#dcb4a2', '#584b88', '#a64e48', '#c27536', '#2f4952', '#efc66c', '#db512f'],
  ['#282e65', '#dd8e88', '#50518a', '#703741', '#e1a629', '#142944', '#f9d291', '#fb7144'],
  ['#49b9dc', '#dfeacb', '#6a78a3', '#324877', '#2489a7', '#134960', '#f5b03b', '#ea5932'],
  ['#f8c374', '#e8713f', '#9c5d94', '#625777', '#77904f', '#223736', '#f0da9e', '#dc4528'],
]
function study(c, id) {
  let seed = 439 + id * 713
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const [sky, haze, ridge, far, field, ink, gold, red] = palettes[id % 4]
  const poly = (t, points) => {
    c.fillStyle = t
    c.beginPath()
    for (let [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fill()
  }
  const dot = (t, x, y, w, h, a = 0) => {
    c.fillStyle = t
    c.beginPath()
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2)
    c.fill()
  }
  const bar = (t, x, y, w, h) => {
    c.fillStyle = t
    c.fillRect(x, y, w, h)
  }
  const stroke = (t, x, y, u, v, w) => {
    c.strokeStyle = t
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  const grad = c.createLinearGradient(0, 0, 0, 200)
  grad.addColorStop(0, sky)
  grad.addColorStop(1, haze)
  bar(grad, 0, 0, 400, 300)
  if (id >= 12 && id < 20) {
    // Stone chapels and the river through a cut in the hills.
    dot(gold, 92 + r() * 181, 64, 36, 36)
    for (let k = 0; k < 4; k++) {
      const y = 83 + k * 39
      for (let j = 0; j < 14; j++) {
        const x = j * 34 - 24
        poly([ridge, far, field, ink][k], [
          [x - 106, y + 77],
          [x, y - 37 * r()],
          [x + 148, y + 31],
          [x + 146, 331],
          [x - 106, 331],
        ])
      }
    }
    if (id < 16) {
      const x = r() * 163 + 102
      c.save()
      c.translate(x, 216)
      bar(gold, -86, -87, 162, 87)
      bar(haze, 21, -77, 55, 77)
      bar(far, -46, -108, 84, 108)
      poly(ink, [
        [-97, -72],
        [-51, -117],
        [51, -114],
        [89, -72],
      ])
      poly(red, [
        [-50, -70],
        [0, -116],
        [45, -70],
      ])
      bar(red, -38, -70, 76, 70)
      bar(gold, -35, -113, 65, 35)
      bar(haze, -13, -115, 29, 35)
      poly(far, [
        [-49, -110],
        [0, -171],
        [45, -110],
      ])
      stroke(ink, 0, -184, 0, -161, 4)
      stroke(ink, -9, -176, 8, -176, 3)
      dot(ink, 0, -37, 13, 13)
      bar(ink, -13, -37, 26, 37)
      for (let i of [-24, 0, 22]) bar(ink, i - 3, -104, 6, 19)
      for (let i of [-68, 54]) bar(ink, i - 4, -52, 9, 23)
      c.restore()
      for (let i = 0; i < 93; i++) {
        const x = r() * 400,
          y = 212 + r() * 94
        dot(i % 2 ? field : gold, x, y, 10 * r() + 3, 3 + r() * 2, 0.23)
      }
    } else {
      for (let j = 0; j < 160; j++) {
        const x = 207 + Math.sin(j / 25 + id) * 48 + (r() - 0.5) * j * 0.9
        stroke([sky, gold, ridge][j % 3], x, 156 + j, x + j * 0.41 + 7, 157 + j, 5)
      }
      const x = 178 + r() * 49
      for (let k = 0; k < 2; k++) {
        c.beginPath()
        c.arc(x, 197, 76 + k * 10, PI, PI * 2)
        c.strokeStyle = k ? gold : far
        c.lineWidth = k ? 10 : 17
        c.stroke()
      }
      stroke(gold, 23, 112, 389, 107, 11)
      stroke(ink, 11, 104, 386, 99, 5)
    }
    for (let i = 0; i < 12; i++) {
      const x = i < 6 ? r() * 70 : 330 + r() * 87
      dot(i % 3 === 1 ? field : ink, x, 163 + r() * 81, 8 + r() * 16, 45 + r() * 57, r() * 0.29)
    }
  } else if (id >= 20) {
    const meadow = id < 24
    if (meadow) {
      for (let i = 0; i < 6; i++) dot(i % 2 ? far : field, 83 * i, 183 + Math.sin(i + id) * 48, 125, 104)
      bar(field, 0, 167, 400, 133)
      for (let i = 0; i < 92; i++) {
        const x = r() * 400,
          y = r() * 184 + 98,
          d = 2 + (y - 90) * 0.078
        stroke(ink, x + 10, y + 74, x, y, d * 0.23)
        dot(i % 3 ? red : gold, x, y, d * 1.47, d, r() * 0.77)
        dot(ink, x + 3, y + 2, d * 0.35, d * 0.34)
      }
    } else {
      poly(far, [
        [0, 141],
        [400, 180],
        [400, 300],
        [0, 300],
      ])
      poly(gold, [
        [0, 141],
        [340, 184],
        [103, 303],
        [0, 302],
      ])
      dot(ink, 207, 205, 149, 58, 0.068)
      dot(haze, 213, 194, 138, 54, 0.077)
      for (let j = 0; j < 14; j++) {
        let x = 118 + r() * 173,
          y = 101 + 8 * j
        dot(ink, x + 2, y + 7, 33, 29)
        dot(j % 2 ? red : field, x, y, 31, 31)
        stroke(ink, x, y - 26, x + 10, y - 49, 4)
        dot(ink, x + 17, y - 44, 15, 6, 0.47)
        dot(gold, x - 14, y - 11, 8, 5, -0.68)
      }
    }
  } else if (id % 3 === 0) {
    // A table of pomegranates and asters
    bar(field, 0, 208, 400, 100)
    poly(gold, [
      [0, 231],
      [301, 198],
      [387, 268],
      [137, 305],
      [0, 286],
    ])
    dot(ink, 224, 238, 111, 16, -0.06)
    const u = id === 3 ? 250 : 141
    for (let k = 0; k < 29; k++) {
      const x = u + (r() - 0.5) * 204,
        y = 20 + r() * 112
      stroke(ink, u, 171, x, y, 3)
      dot(ink, x + 9, y + 17, 17, 6, r() * 3)
      const t = [gold, red, '#fff2c7', haze][k % 4]
      for (let j = 0; j < 5; j++)
        dot(t, x + 9 * Math.cos(j * 1.26), y + 9 * Math.sin(j * 1.26), 11, 6, j * 1.26)
      dot(far, x, y, 5, 6)
    }
    dot(ink, u, 186, 61, 58)
    bar(ink, u - 36, 125, 72, 55)
    dot(ridge, u - 7, 184, 52, 51)
    bar(ridge, u - 35, 131, 61, 54)
    dot(sky, u - 31, 174, 12, 24, 0.44)
    dot(gold, u - 25, 169, 3, 11, 0.49)
    for (let j = 0; j < 4; j++) {
      const x = (u > 200 ? 64 : 225) + r() * 86,
        y = 206 + r() * 62
      dot(far, x + 16, y + 15, 44, 14)
      dot(ink, x, y, 32, 29)
      dot(red, x - 4, y - 4, 28, 25)
      dot(gold, x - 17, y - 13, 8, 5, -0.52)
      poly(red, [
        [x - 6, y - 22],
        [x - 13, y - 41],
        [x, y - 36],
        [x + 9, y - 43],
        [x + 5, y - 22],
      ])
    }
  } else {
    const sunX = 57 + r() * 268
    dot('#ffdd88', sunX, 42 + r() * 38, 26, 26)
    for (let k = 0; k < 37; k++) {
      const x = r() * 412,
        y = r() * 118
      stroke(k % 2 ? gold : haze, x, y, x + 5 + r() * 39, y - 3, 1 + r() * 3)
    }
    const x = id % 2 ? 123 : 212,
      y = 39 + Math.floor(r() * 36)
    poly(ridge, [
      [-21, 170],
      [x - 103, y + 73],
      [x - 38, y + 22],
      [x - 20, y + 4],
      [x + 12, y],
      [x + 33, y + 15],
      [x + 92, y + 60],
      [x + 125, y + 79],
      [420, 173],
      [420, 304],
      [-21, 304],
    ])
    poly(far, [
      [x + 4, y + 5],
      [x + 76, y + 55],
      [x + 119, y + 73],
      [x + 151, y + 42],
      [x + 234, y + 101],
      [400, 179],
      [x + 46, 167],
    ])
    poly('#ffedd7', [
      [x - 72, y + 55],
      [x - 19, y + 4],
      [x + 12, y],
      [x + 60, y + 38],
      [x + 23, y + 25],
      [x + 29, y + 41],
      [x - 9, y + 21],
      [x - 47, y + 52],
      [x - 33, y + 33],
    ])
    poly('#f3ddcb', [
      [x + 134, y + 61],
      [x + 151, y + 42],
      [x + 181, y + 64],
      [x + 152, y + 53],
    ])
    for (let k = 0; k < 37; k++) {
      const u = r() * 413,
        v = 137 + r() * 47
      dot(k % 2 ? far : ink, u, v, 26 + r() * 76, 7 + r() * 11, (r() - 0.5) * 0.65)
    }
    bar(field, 0, 170, 400, 130)
    for (let k = 0; k < 48; k++) {
      const u = r() * 400,
        v = 170 + r() * 132
      stroke([haze, far, ink, gold][k % 4], u, v, u + r() * 55, v - 6, 1 + r() * 6)
    }
    if (id % 4 !== 2) {
      for (let j = 0; j < 28; j++) {
        let a = r() * 401,
          b = 166 + j * 3.79,
          h = 12 + r() * 21,
          w = h * (0.73 + r())
        bar(j % 2 ? haze : gold, a, b, w, h)
        bar(far, a + w * 0.706, b, w * 0.294, h)
        poly(j % 3 ? red : ink, [
          [a - 5, b],
          [a + 10, b - 10],
          [a + w - 7, b - 12],
          [a + w + 3, b],
        ])
        bar(ink, a + 3, b + 4, 4, 8)
      }
    }
    for (let j = 0; j < 9; j++) {
      let a = (j < 5 ? 37 : 328) + r() * 82,
        b = 223 + r() * 74,
        h = 37 + r() * 102
      bar(ink, a - 3, b - h, 6, h)
      dot(ink, a, b - h * 0.72, h * 0.147, h * 0.63, 0.05)
      dot(j % 2 ? red : field, a - 4, b - h * 0.864, h * 0.086, h * 0.429, 0.048)
    }
  }
  // Dry dabs following the direction of the paint.
  c.globalAlpha = 0.13
  for (let j = 0; j < 2200; j++) {
    const x = r() * 400,
      y = r() * 300
    stroke(j % 2 ? '#fff4c2' : ink, x, y, x + 1 + r() * 9, y - 1 - r() * 4, r() * 2 + 0.55)
  }
  c.globalAlpha = 1
}

export function pictureWall() {
  const map = paint(1728, 1080, (c) => {
    for (let i = 0; i < 28; i++) {
      c.save()
      c.translate((i % 6) * 288, Math.floor(i / 6) * 216)
      c.scale(0.72, 0.72)
      c.beginPath()
      c.rect(0, 0, 400, 300)
      c.clip()
      study(c, i)
      c.restore()
    }
  })
  const pos = [],
    uv = []
  function hang(f, id, x, y, z, w, h, frameless = false) {
    const frame = id % 3 === 0 ? 0x64412d : id % 3 === 1 ? 0x513327 : 0xab8046
    if (!frameless) {
      f.box(frame, x, y, z, w + 0.142, h + 0.142, 0.087)
      f.box(0xddb67e, x, y, z + 0.041, w + 0.05, h + 0.05, 0.034, 0, false)
      f.box(0xf5edd8, x + w * 0.43, y - h * 0.5 - 0.178, z - 0.004, 0.226, 0.088, 0.058, 0, false)
    }
    for (let [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const [a, b] = f.point(x + w * (i - 0.5), z + 0.063)
      pos.push(a, y + (j - 0.5) * h, b)
      uv.push(((id % 6) + 0.013 + 0.974 * i) / 6, 1 - (Math.floor(id / 6) + 0.987 - 0.974 * j) / 5)
    }
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const paintings = mesh(g, flat(0xfff6e4, { map }), 0, 0, 0, false)
    paintings.name = 'Saryan · original studies'
  }
  return { hang, finish }
}
