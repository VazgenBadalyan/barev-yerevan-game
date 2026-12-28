// What stands behind the glass. Every window is one flat face; the shader in
// material.js looks into a box behind it, so shelves shift as you walk past.
// A room has a back wall and a row of goods close to the glass.
// Backs 0 to 8 are pictures of the ordinary shops, see trades. The rest is painted here.
import { cellOf } from '../shopKinds.js'
export const cell = 256
export const columns = 8
export const rows = 5
const shopBacks = 9
const backs = ['grocery', 'pharmacy', 'cellar', 'florist', 'salon', 'bank', 'souvenirs', 'carpets', 'toys', 'optics', 'office', 'lobby', 'papered', 'gallery', 'sweets', 'kitchen']
const fronts = ['tables', 'cakes', 'covers', 'suit', 'dresses', 'shoes', 'books', 'busts', 'gadgets', 'crates', 'boxes', 'bottles', 'bouquets', 'posters', 'keepsakes', 'rolls']
// The fifth row holds what came later: backs, goods and side walls. Only the first
// five cells may be backs, because 30 and 31 mean something else.
const later = ['tableware', 'machines', 'cleaners', 'crockery', 'garments', 'devices']
export const none = 31,
  home = 30
const back = (name) => shopBacks + [...backs, ...later].indexOf(name),
  front = (name) => [...fronts, ...later].indexOf(name)
// The words a stretch may use for "goods".
export const goods = {
  home: [home, none],
  cafe: [0, front('tables')],
  bakery: [1, front('cakes')],
  restaurant: [2, front('covers')],
  bar: [2, front('tables')],
  menswear: [3, front('suit')],
  clothes: [4, front('dresses')],
  shoes: [5, front('shoes')],
  books: [6, front('books')],
  jewellery: [7, front('busts')],
  phones: [8, front('gadgets')],
  grocery: [back('grocery'), front('crates')],
  pharmacy: [back('pharmacy'), front('boxes')],
  wine: [back('cellar'), front('bottles')],
  flowers: [back('florist'), front('bouquets')],
  salon: [back('salon'), none],
  bank: [back('bank'), front('posters')],
  souvenirs: [back('souvenirs'), front('keepsakes')],
  carpets: [back('carpets'), front('rolls')],
  toys: [back('toys'), front('boxes')],
  optics: [back('optics'), none],
  office: [back('office'), none],
  lobby: [back('lobby'), none],
  papered: [back('papered'), none],
  gallery: [back('gallery'), none],
  sweets: [back('sweets'), front('cakes')],
  fastfood: [back('kitchen'), front('posters')],
  tableware: [back('tableware'), front('crockery')],
  machines: [back('machines'), front('cleaners')],
}
// What stands along the side walls of a room, for every back: a square of the
// picture painted here plus 100, a piece of the old shop picture with the same
// number, see shelfPieces, or -1 for a plain wall.
const square = (n) => 100 + (n < shopBacks + backs.length ? n - shopBacks : n - shopBacks + 16)
export const sideWalls = Array.from({ length: home }, (_, n) => (n < shopBacks ? n : square(n)))
sideWalls[goods.clothes[0]] = square(back('garments'))
sideWalls[goods.phones[0]] = square(back('devices'))
sideWalls[back('office')] = goods.books[0]
sideWalls[back('lobby')] = -1
// The first nine backs are fields of the picture that all shops of the city share.
export const trades = ['coffee', 'bakery', 'restaurant', 'menswear', 'clothes', 'shoes', 'books', 'jewellery', 'phones'].map(cellOf)
// Their shelves: left, bottom, width and height as a share of one field.
export const shelfPieces = [
  [0.55, 0.4, 0.41, 0.4],
  [0.05, 0.4, 0.9, 0.45],
  [0.05, 0.56, 0.9, 0.3],
  [0.03, 0.3, 0.94, 0.56],
  [0.02, 0.3, 0.96, 0.56],
  [0.02, 0.28, 0.96, 0.55],
  [0.02, 0.2, 0.96, 0.68],
  [0.02, 0.4, 0.96, 0.44],
  [0.02, 0.3, 0.3, 0.52],
]
export function roomCode(name, seed = 0, near = true) {
  const pair = goods[name]
  if (!pair) throw new Error('Unknown goods "' + name + '". Use one of ' + Object.keys(goods).join(', '))
  return pair[0] + (near ? pair[1] : none) * 32 + Math.min(0.98, Math.max(0.01, seed))
}

const random = (n) => {
  const x = Math.sin(n * 91.7 + 13.1) * 27183.31
  return x - Math.floor(x)
}
const of = (list, n) => list[Math.floor(random(n) * list.length) % list.length]

// The upper half holds the backs, the lower half the goods on a clear ground.
export function paintRooms(c) {
  const box = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const round = (x, y, r, col, s = r) => {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, r, s, 0, 0, Math.PI * 2)
    c.fill()
  }
  const line = (points, w, col) => {
    c.strokeStyle = col
    c.lineWidth = w
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.stroke()
  }
  // A piece of clothing or a figure: lit from the left, with a few folds.
  function cloth(points, col, folds = 0) {
    const xs = points.map(([x]) => x),
      ys = points.map(([, y]) => y),
      [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const g = c.createLinearGradient(l, 0, r, 0)
    g.addColorStop(0, '#fff3')
    g.addColorStop(0.35, '#fff1')
    g.addColorStop(1, '#0008')
    for (const fill of [col, g]) {
      c.fillStyle = fill
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.closePath()
      c.fill()
    }
    for (let i = 1; i <= folds; i++) {
      const u = i / (folds + 1) - 0.5
      line([[(l + r) / 2 + u * (r - l) * 0.35, t + (b - t) * 0.45], [(l + r) / 2 + u * (r - l) * 0.85, b - 2]], 1.6, '#0003')
    }
  }
  function room(wall, low, floor) {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, wall)
    g.addColorStop(0.8, low)
    box(0, 0, 256, 256, g)
    box(0, 218, 256, 38, floor)
  }
  // Rows of small things on boards, lit from above.
  function shelves(x, w, rows, top, step, item, board = '#d9c7a4') {
    for (let j = 0; j < rows; j++) {
      const y = top + (j + 1) * step
      const g = c.createLinearGradient(0, y - step, 0, y)
      g.addColorStop(0, '#fff3cf55')
      g.addColorStop(1, '#00000033')
      box(x, y - step, w, step, g)
      item(x, y, w, j)
      box(x - 2, y, w + 4, 4, board)
      box(x - 2, y + 4, w + 4, 3, '#0005')
    }
  }
  const packs = (colours, wide, high) => (x, y, w, j) => {
    for (let u = x + 2, i = 0; u < x + w - wide; u += wide + 1, i++) {
      const group = Math.floor(i / 4) + j * 9,
        h = high * (0.72 + 0.28 * random(group)),
        col = of(colours, group + 3)
      box(u, y - h, wide, h, col)
      box(u, y - h * 0.62, wide, h * 0.24, '#fffc')
      box(u + wide - 1.5, y - h, 1.5, h, '#0003')
    }
  }
  const bottle = (x, y, h, col, label = '#efe3c4') => {
    box(x - h * 0.13, y - h * 0.62, h * 0.26, h * 0.62, col)
    box(x - h * 0.05, y - h, h * 0.1, h * 0.42, col)
    box(x - h * 0.13, y - h * 0.4, h * 0.26, h * 0.2, label)
    box(x - h * 0.05, y - h, h * 0.1, h * 0.1, '#7c2a2a')
    box(x - h * 0.1, y - h * 0.58, h * 0.04, h * 0.5, '#fff4')
  }
  const lights = (y, n, col = '#fff6da') => {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * 256) / n
      const g = c.createRadialGradient(x, y, 2, x, y, 80)
      g.addColorStop(0, '#ffe9b788')
      g.addColorStop(1, '#ffe9b700')
      box(x - 80, y - 20, 160, 110, g)
      box(x - 12, y - 3, 24, 5, col)
    }
  }
  // A cleaning machine on its wheels, h high: a low one with a hose or a tall one.
  function machine(x, y, h, tall) {
    const body = '#e2b92c',
      black = '#25272b',
      k = h / 62
    if (tall) {
      line([[x - 9 * k, y - 34 * k], [x - 9 * k, y - 60 * k], [x + 9 * k, y - 60 * k], [x + 9 * k, y - 34 * k]], 3 * k, black)
      box(x - 11 * k, y - 42 * k, 22 * k, 36 * k, body)
      box(x - 11 * k, y - 42 * k, 22 * k, 9 * k, black)
      box(x - 6 * k, y - 27 * k, 12 * k, 11 * k, black)
      line([[x + 12 * k, y - 38 * k], [x + 18 * k, y - 20 * k], [x + 12 * k, y - 8 * k]], 2.6 * k, black)
    } else {
      line([[x + 4 * k, y - 26 * k], [x + 13 * k, y - 48 * k], [x + 20 * k, y - 40 * k], [x + 20 * k, y - 3 * k]], 3 * k, black)
      box(x - 16 * k, y - 23 * k, 30 * k, 18 * k, body)
      round(x - k, y - 23 * k, 14 * k, black, 7 * k)
      box(x - 16 * k, y - 12 * k, 30 * k, 3 * k, black)
    }
    for (const s of [-1, 1]) round(x + s * 9 * k, y - 5 * k, 5 * k, black)
  }
  const painters = {
    grocery() {
      room('#d8cfb8', '#a99c80', '#7a6a55')
      shelves(6, 244, 5, 14, 34, packs(['#b9372b', '#e2a72e', '#3f7f49', '#2f5f97', '#e8dfc8', '#d86b2c', '#7a3a6a'], 9, 29))
      box(0, 196, 256, 40, '#6b4a2f')
      lights(6, 3)
    },
    pharmacy() {
      room('#eef4ef', '#cddcd4', '#9fb0a8')
      shelves(6, 244, 5, 26, 31, packs(['#6fbfa5', '#f3f5f4', '#8fb4dd', '#e7c6cf', '#f1e3a2', '#5f9fc0'], 8, 24), '#f7faf8')
      box(0, 196, 256, 60, '#dfe9e4')
      box(0, 196, 256, 5, '#3aa77d')
      box(118, 4, 20, 6, '#2fae74')
      box(125, -3, 6, 20, '#2fae74')
      lights(20, 3, '#ffffff')
    },
    cellar() {
      room('#4b3022', '#2a1b14', '#3b2a1f')
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 9; i++) {
          box(i * 28 + 3, 12 + j * 25, 26, 23, '#1c120d')
          round(i * 28 + 16, 25 + j * 25, 8, of(['#33131a', '#1f2b1c', '#3b2a12'], i * 3 + j * 7))
          round(i * 28 + 16, 25 + j * 25, 3.4, of(['#a33a3f', '#c9a657', '#7f2a35'], i + j * 5))
        }
      for (let i = 0; i < 9; i++) bottle(18 + i * 27, 216, 34, of(['#1d2a1a', '#3a1218', '#6a5a2a'], i))
      box(0, 216, 256, 6, '#8b5a35')
      lights(8, 4, '#ffd896')
    },
    florist() {
      room('#c9d0bd', '#8f9c82', '#6a6d5d')
      // Bunches on steps, each with its own colour
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++) {
          const x = 16 + i * 32 + (j % 2) * 8,
            y = 74 + j * 40
          for (let k = 0; k < 16; k++) {
            c.save()
            c.translate(x + (random(k + i * 9 + j) - 0.5) * 34, y + 8 + random(k * 3 + i + j * 5) * 26)
            c.rotate(random(k + i) * 6)
            round(0, 0, 8, of(['#3f6b35', '#5b8a3f', '#2f5230', '#74994f'], i + k + j), 2.6)
            c.restore()
          }
          const col = of(['#d64560', '#f3e8ee', '#f0b43c', '#b05fb2', '#e8798d', '#e2552e'], i * 5 + j * 3)
          for (let k = 0; k < 13; k++) {
            const u = x + (random(k * 7 + i + j) - 0.5) * 28,
              v = y + (random(k * 5 + i * 3 + j) - 0.5) * 20
            round(u, v, 4.4, col)
            round(u - 1, v - 1, 1.6, '#fff7')
          }
        }
      for (let i = 0; i < 7; i++) box(8 + i * 36, 200, 26, 34, of(['#8f9aa0', '#5e676b', '#b9c0bf'], i))
      lights(8, 3)
    },
    salon() {
      room('#e6dcd2', '#c2b3a6', '#8d7d70')
      for (let i = 0; i < 3; i++) {
        const x = 14 + i * 82
        box(x, 30, 64, 108, '#c79a4a')
        const g = c.createLinearGradient(x, 30, x + 64, 138)
        g.addColorStop(0, '#dfe9ee')
        g.addColorStop(0.5, '#9db0b8')
        g.addColorStop(1, '#e9eff0')
        box(x + 3, 33, 58, 102, g)
        box(x - 4, 146, 72, 7, '#5b4030')
        for (let k = 0; k < 5; k++) bottle(x + 6 + k * 13, 146, 18, of(['#d6728f', '#5a8fae', '#e8e0d4', '#373230'], i * 5 + k))
        box(x + 12, 168, 40, 32, '#2a2527')
        box(x + 16, 200, 32, 12, '#38333a')
        box(x + 29, 210, 6, 22, '#a9adb0')
      }
      lights(14, 3)
    },
    bank() {
      room('#e4e5e2', '#c4c8c6', '#8e9494')
      box(0, 28, 256, 30, '#244c7d')
      for (let i = 0; i < 3; i++) box(20 + i * 82, 38, 54, 9, '#e9eef3')
      for (let i = 0; i < 3; i++) {
        box(10 + i * 84, 150, 70, 72, '#b18b5e')
        box(8 + i * 84, 144, 74, 8, '#e9e3d6')
        box(28 + i * 84, 112, 34, 26, '#23282d')
        box(31 + i * 84, 115, 28, 20, '#5b97c9')
        box(42 + i * 84, 138, 6, 6, '#23282d')
      }
      box(214, 76, 30, 50, '#f4f5f3')
      lights(8, 4, '#ffffff')
    },
    souvenirs() {
      room('#8f4a35', '#6a3527', '#4a3328')
      shelves(6, 244, 4, 12, 44, (x, y, w, j) => {
        for (let i = 0; i < 12; i++) {
          const u = x + 12 + i * 20,
            k = Math.floor(random(i * 5 + j * 17) * 4)
          if (k === 0) {
            // A pomegranate
            round(u, y - 9, 9, '#b0232e')
            box(u - 3, y - 22, 6, 6, '#8a1a24')
          } else if (k === 1) bottle(u, y, 32, '#a8622a', '#f1dfae')
          else if (k === 2) {
            // A doll in a costume
            c.fillStyle = of(['#a52a35', '#2c5a7a', '#c98b2a'], i + j)
            c.beginPath()
            c.moveTo(u, y - 28)
            c.lineTo(u + 10, y)
            c.lineTo(u - 10, y)
            c.fill()
            round(u, y - 30, 5, '#e8c3a0')
            box(u - 5, y - 37, 10, 4, '#d6a53a')
          } else {
            box(u - 9, y - 22, 18, 22, '#d9b98a')
            round(u, y - 11, 6, '#7b3f2a')
          }
        }
      })
      box(0, 200, 256, 26, '#5a3524')
      lights(6, 4)
    },
    carpets() {
      room('#cdbfa8', '#a08f78', '#6f5a48')
      for (let i = 0; i < 3; i++) {
        const x = 8 + i * 84,
          col = ['#8f1f24', '#24365c', '#a4532a'][i]
        box(x, 14, 74, 196, col)
        for (const [m, tint] of [[4, '#e4cfa0'], [8, col], [11, '#1f1a1c'], [16, col]]) {
          c.strokeStyle = tint
          c.lineWidth = 3
          c.strokeRect(x + m, 14 + m, 74 - 2 * m, 196 - 2 * m)
        }
        for (let j = 0; j < 4; j++) {
          const y = 48 + j * 42
          for (const [r, tint] of [[22, '#e4cfa0'], [16, i === 1 ? '#8f1f24' : '#24365c'], [8, '#e8b44c']]) {
            c.fillStyle = tint
            c.beginPath()
            for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) c.lineTo(x + 37 + a * r, y + b * r * 0.8)
            c.fill()
          }
        }
        for (let k = 0; k < 24; k++) box(x + 1 + k * 3.1, 210, 1.4, 6, '#e9dcbe')
      }
      lights(6, 3)
    },
    toys() {
      room('#f3d98a', '#e6b65a', '#a97b48')
      shelves(6, 244, 4, 14, 44, (x, y, w, j) => {
        for (let i = 0; i < 9; i++) {
          const u = x + 16 + i * 27,
            col = of(['#d94a3a', '#3b80c4', '#5aa84c', '#8a5a36', '#e88ab0'], i * 3 + j * 11)
          if (random(i + j * 31) > 0.5) {
            round(u, y - 11, 11, col)
            round(u, y - 26, 8, col)
            for (const s of [-1, 1]) round(u + s * 7, y - 33, 3.5, col)
            round(u, y - 24, 3, '#fff8')
          } else {
            box(u - 11, y - 30, 22, 30, col)
            box(u - 8, y - 24, 16, 12, '#fff9')
          }
        }
      }, '#fff7e0')
      lights(8, 3)
    },
    optics() {
      room('#f1f2f0', '#d5d9d8', '#9aa0a0')
      shelves(8, 240, 6, 24, 28, (x, y, w, j) => {
        for (let i = 0; i < 9; i++) {
          const u = x + 14 + i * 26,
            col = of(['#1c1c1f', '#6b3a24', '#a02c3a', '#3a5a86'], i * 7 + j * 3)
          c.strokeStyle = col
          c.lineWidth = 2.4
          for (const s of [-1, 1]) {
            c.beginPath()
            c.ellipse(u + s * 6, y - 9, 5, 4, 0, 0, Math.PI * 2)
            c.stroke()
          }
        }
      }, '#ffffff')
      lights(12, 4, '#ffffff')
    },
    office() {
      room('#c9c6be', '#a5a29b', '#6d6962')
      for (let i = 0; i < 2; i++) {
        box(16 + i * 124, 26, 100, 90, '#8e979b')
        for (let k = 0; k < 15; k++) box(16 + i * 124, 28 + k * 6, 100, 3, '#d9dcd9')
      }
      for (let i = 0; i < 3; i++) {
        box(8 + i * 84, 168, 72, 6, '#8a6a4b')
        box(24 + i * 84, 138, 34, 24, '#1f2428')
        box(12 + i * 84, 174, 5, 50, '#55524e')
        box(70 + i * 84, 174, 5, 50, '#55524e')
      }
      lights(8, 3, '#ffffff')
    },
    lobby() {
      room('#c7b395', '#8f7c62', '#5e5145')
      for (let i = 0; i < 9; i++) box(130, 208 - i * 15, 120, 15, i % 2 ? '#a7a097' : '#8c867e')
      line([[132, 190], [250, 76]], 4, '#4a3322')
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
        box(14 + i * 19, 92 + j * 17, 17, 14, '#4d6a72')
        box(17 + i * 19, 96 + j * 17, 9, 2, '#1b2629')
      }
      box(0, 170, 128, 48, '#7c8f86')
      lights(10, 1)
    },
    papered() {
      box(0, 0, 256, 256, '#b8a688')
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        box(i * 66 - 6 + random(i + j * 4) * 8, j * 66 - 5, 68, 68, of(['#c9b895', '#bfae8c', '#d2c3a2', '#b3a27f'], i + j * 5))
        for (let k = 0; k < 7; k++) box(i * 66 + 4, j * 66 + 6 + k * 8, 24 + random(k + i) * 28, 2, '#6b5f4c44')
      }
    },
    gallery() {
      room('#efece4', '#dedad0', '#9d8d78')
      for (const [x, y, w, h, a, b, d] of [[14, 48, 70, 92, '#c2502d', '#e8b04a', '#2d4a6b'], [98, 62, 58, 66, '#2f5d4d', '#d9d0b0', '#a03a34'], [170, 44, 72, 96, '#d9a441', '#7a2a3a', '#35566e']]) {
        box(x - 3, y - 3, w + 6, h + 6, '#2b2320')
        box(x, y, w, h, b)
        c.fillStyle = a
        c.beginPath()
        for (let k = 0; k <= 8; k++) c.lineTo(x + (k * w) / 8, y + h * (0.35 + 0.3 * random(k + x)))
        c.lineTo(x + w, y + h)
        c.lineTo(x, y + h)
        c.fill()
        round(x + w * 0.62, y + h * 0.25, w * 0.14, d)
      }
      lights(24, 3, '#ffffff')
    },
    sweets() {
      room('#e9d6bd', '#c7a883', '#7d5f49')
      shelves(6, 244, 4, 16, 36, (x, y, w, j) => {
        for (let i = 0; i < 11; i++) {
          const u = x + 13 + i * 22
          box(u - 8, y - 22, 16, 22, '#ffffff55')
          for (let k = 0; k < 8; k++) round(u - 5 + (k % 3) * 5, y - 3 - Math.floor(k / 3) * 5, 3, of(['#8c4a22', '#d9822b', '#5a2a1c', '#c23b3b', '#e7c35a'], i + j * 13))
          box(u - 8, y - 25, 16, 4, '#b98c4a')
        }
      })
      // Strings of dried fruit and sujukh
      for (let i = 0; i < 16; i++) {
        box(10 + i * 16, 168, 1.5, 34, '#6b4a2f')
        for (let k = 0; k < 6; k++) round(11 + i * 16, 172 + k * 6, 4, i % 2 ? '#7a2f1c' : '#c9702a', 3)
      }
      lights(8, 3)
    },
    kitchen() {
      room('#3b3a3a', '#2c2b2b', '#55504b')
      for (let i = 0; i < 4; i++) {
        box(6 + i * 63, 18, 56, 44, '#191919')
        box(9 + i * 63, 21, 24, 38, of(['#c8772e', '#a5442b', '#d9a044'], i))
        for (let k = 0; k < 5; k++) box(37 + i * 63, 24 + k * 7, 21, 2.5, '#f2e7cf')
      }
      box(0, 74, 256, 60, '#8f979a')
      // The spit
      box(176, 80, 5, 52, '#d6d9da')
      c.fillStyle = '#8a4a26'
      c.beginPath()
      c.moveTo(160, 84)
      c.lineTo(198, 84)
      c.lineTo(188, 128)
      c.lineTo(170, 128)
      c.fill()
      box(0, 150, 256, 74, '#a43a2b')
      box(0, 144, 256, 8, '#e8dfd0')
      lights(68, 4)
    },
    // Plates standing on edge, bowls in piles, pots and cups
    tableware() {
      room('#e6dfd2', '#c8bca8', '#8a7660')
      const rims = ['#2f5a8c', '#4f7f5a', '#b5533f', '#c9a24a', '#6d7f8a']
      shelves(6, 244, 5, 12, 38, (x, y, w, j) => {
        for (let i = 0; i < 9; i++) {
          const u = x + 15 + i * 27,
            rim = of(rims, Math.floor(i / 3) + j * 7),
            k = (Math.floor(i / 3) + j) % 3
          if (k === 0) {
            round(u, y - 12, 12, rim)
            round(u, y - 12, 10.4, '#f8f6f0')
            round(u, y - 12, 6.4, '#e3dfd5')
            round(u, y - 12, 5.6, '#f8f6f0')
          } else if (k === 1) {
            for (let n = 0; n < 4; n++) {
              box(u - 10 + n * 0.8, y - 5 - n * 5, 20 - n * 1.6, 4.4, '#f6f3ec')
              box(u - 10 + n * 0.8, y - 5 - n * 5, 20 - n * 1.6, 1.3, rim)
            }
          } else if (i % 3 === 1) {
            // A pot with its spout and lid
            round(u, y - 9, 9.5, '#f6f3ec', 9)
            line([[u + 7, y - 7], [u + 13, y - 15]], 3, '#f6f3ec')
            round(u, y - 18, 4, rim, 2)
          } else {
            box(u - 7, y - 12, 13, 12, '#f6f3ec')
            box(u - 7, y - 12, 13, 2, rim)
            c.strokeStyle = '#f6f3ec'
            c.lineWidth = 2
            c.strokeRect(u + 5, y - 9, 4, 5)
          }
        }
      }, '#a98a66')
      box(0, 210, 256, 24, '#8d6d4d')
      lights(6, 4)
    },
    // Boxed parts above, machines on a long step below
    machines() {
      room('#dadbd8', '#b2b4b2', '#75767a')
      shelves(6, 244, 3, 12, 38, packs(['#e2b92c', '#2d2f33', '#e2b92c', '#8d9297', '#f0efe9'], 17, 32), '#3a3c40')
      box(0, 206, 256, 14, '#3a3c40')
      for (let i = 0; i < 5; i++) machine(28 + i * 50, 206, 62, i % 2)
      lights(6, 3, '#ffffff')
    },
  }
  // Side walls. 79 dots are one metre, the lower edge is the floor.
  const walls = {
    // Two rails of clothes under a shelf with folded things
    garments() {
      room('#cdb692', '#a98d69', '#6f563f')
      const colours = ['#7c2a35', '#b08a58', '#2b2f38', '#d9cbb0', '#5d6b4c', '#4d6379', '#8a4f33', '#e2d9c8']
      box(0, 44, 256, 5, '#5b3f2a')
      for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) box(8 + i * 28, 38 - k * 6, 21, 5, of(colours, i * 5 + k))
      for (const [y, h] of [[60, 62], [140, 74]]) {
        box(0, y, 256, 3, '#c9a65a')
        for (let i = 0; i < 28; i++) {
          const x = 5 + i * 9,
            group = Math.floor(i / 5) + y,
            low = y + h * (0.8 + 0.2 * random(group))
          cloth([[x + 3, y + 5], [x + 6, y + 5], [x + 9.5, y + 11], [x + 9, low], [x - 0.5, low], [x, y + 11]], of(colours, group * 3 + (i % 5 > 2 ? 1 : 0)))
        }
      }
      box(0, 226, 256, 30, '#5b3f2a')
      lights(6, 3)
    },
    // Boxes, headphones and telephones on lit shelves
    devices() {
      room('#e4ded2', '#c3bcae', '#9a8f80')
      shelves(4, 248, 4, 26, 36, (x, y, w, j) => {
        for (let i = 0; i < 11; i++) {
          const u = x + 12 + i * 22.5,
            col = of(['#2a2d33', '#efece5', '#3f6fb0', '#b0584a', '#5d8f86'], Math.floor(i / 3) + j * 5)
          if ((Math.floor(i / 3) + j) % 3 === 0) {
            // Headphones on a stand
            c.strokeStyle = '#2a2d33'
            c.lineWidth = 2.6
            c.beginPath()
            c.arc(u, y - 15, 8, Math.PI, 0)
            c.stroke()
            for (const s of [-1, 1]) box(u + s * 8 - 2.5, y - 16, 5, 9, '#2a2d33')
            box(u - 1, y - 22, 2, 22, '#a9a39a')
          } else if ((Math.floor(i / 3) + j) % 3 === 1) {
            box(u - 9, y - 26, 18, 26, col)
            box(u - 6, y - 22, 12, 12, '#fff8')
          } else {
            box(u - 6, y - 23, 12, 22, '#1c1e22')
            box(u - 5, y - 21, 10, 18, of(['#4a86cf', '#c06a8f', '#62aa9c', '#dda04a'], i + j * 3))
          }
        }
      }, '#f3efe6')
      for (let i = 0; i < 5; i++) box(i * 51.4, 182, 50, 60, i % 2 ? '#cfc7b8' : '#d6cfc1')
      lights(12, 4, '#ffffff')
    },
  }
  const stands = {
    tables() {
      for (const x of [62, 194]) {
        box(x - 44, 178, 88, 6, '#7a4d2c')
        box(x - 3, 184, 6, 72, '#1e1c1c')
        round(x - 14, 172, 7, '#f4efe6', 6)
        round(x + 16, 172, 7, '#f4efe6', 6)
        box(x - 2, 158, 4, 20, '#4d7a3d')
        round(x, 154, 8, '#d95f6f')
        for (const s of [-1, 1]) {
          box(x + s * 56 - 3, 160, 6, 96, '#3a2417')
          box(x + s * 48 - 12, 206, 24, 6, '#5a3a24')
        }
      }
    },
    cakes() {
      for (let i = 0; i < 4; i++) {
        const x = 34 + i * 63
        box(x - 3, 216, 6, 24, '#d9d4cb')
        box(x - 24, 212, 48, 5, '#f7f3ea')
        box(x - 18, 188, 36, 24, of(['#6a3420', '#f1d9d6', '#e8c06a', '#fff3e2'], i))
        box(x - 18, 188, 36, 7, of(['#f3e6d6', '#c94a5c', '#7a3a22'], i + 2))
        for (let k = 0; k < 4; k++) round(x - 12 + k * 8, 186, 3.4, '#c0222f')
      }
      box(0, 238, 256, 18, '#e9e2d4')
    },
    covers() {
      for (const x of [66, 190]) {
        c.fillStyle = '#f1ece2'
        c.beginPath()
        c.moveTo(x - 46, 182)
        c.lineTo(x + 46, 182)
        c.lineTo(x + 54, 240)
        c.lineTo(x - 54, 240)
        c.fill()
        for (const s of [-1, 1]) {
          box(x + s * 20 - 1, 166, 2, 16, '#dfe8ea')
          round(x + s * 20, 160, 6, '#c9d9dd99', 9)
          round(x + s * 20, 163, 4.5, '#7a1f2a', 5)
        }
        bottle(x, 182, 36, '#22301f')
      }
    },
    suit() {
      for (const [x, col, shirt] of [[74, '#2c3444', '#e6e4dc'], [184, '#5a4a3c', '#cfd9e2']]) {
        box(x - 3, 170, 6, 78, '#8f6d38')
        box(x - 22, 246, 44, 6, '#8f6d38')
        cloth([[-14, 70], [14, 70], [38, 86], [42, 150], [34, 152], [33, 188], [-33, 188], [-34, 152], [-42, 150], [-38, 86]].map(([a, b]) => [x + a, b]), col)
        cloth([[-11, 70], [11, 70], [0, 126]].map(([a, b]) => [x + a, b]), shirt)
        box(x - 3, 74, 6, 44, '#8c2532')
        for (const s of [-1, 1]) {
          line([[x + s * 13, 70], [x + s * 15, 96], [x, 128]], 2, '#0005')
          line([[x + s * 30, 100], [x + s * 32, 152]], 1.6, '#0005')
        }
        for (const y of [138, 154]) round(x, y, 1.8, '#0008')
        round(x, 60, 7, '#b99c74', 9)
      }
    },
    dresses() {
      const skin = '#b7a58d'
      for (const [x, col] of [[56, '#8f2833'], [128, '#2b3138'], [202, '#b89f78']]) {
        box(x - 24, 243, 48, 7, '#5d5348')
        for (const s of [-1, 1]) {
          cloth([[x + s * 8 - 4, 206], [x + s * 8 + 4, 206], [x + s * 8 + 2, 243], [x + s * 8 - 3, 243]], skin)
          cloth([[14, 74], [20, 78], [27, 112], [21, 146], [17, 144], [20, 112]].map(([a, b]) => [x + s * a, b]), skin)
        }
        cloth([[-4, 58], [4, 58], [6, 74], [-6, 74]].map(([a, b]) => [x + a, b]), skin)
        cloth(Array.from({ length: 14 }, (_, i) => [x + Math.cos(i * 0.449) * 9, 50 + Math.sin(i * 0.449) * 12]), skin)
        cloth([[-6, 71], [6, 71], [17, 75], [13, 116], [21, 160], [29, 210], [-29, 210], [-21, 160], [-13, 116], [-17, 75]].map(([a, b]) => [x + a, b]), col, 5)
        box(x - 13, 114, 26, 4, '#0005')
      }
    },
    // Shoes and bags on low wooden blocks
    shoes() {
      for (let i = 0; i < 5; i++) {
        const x = 26 + i * 51,
          y = 256 - (16 + (i % 2) * 22),
          col = of(['#2a1f1c', '#7a3a22', '#7f2f2f', '#a58a66'], i)
        box(x - 22, y, 44, 256 - y, '#8a6a4c')
        box(x - 22, y, 44, 3, '#b8946c')
        if (i % 2) {
          c.strokeStyle = col
          c.lineWidth = 2.6
          c.beginPath()
          c.ellipse(x, y - 24, 8, 13, 0, Math.PI, 0)
          c.stroke()
          cloth([[-15, -24], [15, -24], [18, 0], [-18, 0]].map(([a, b]) => [x + a, y + b]), col)
          box(x - 15, y - 18, 30, 1.6, '#0005')
          box(x - 2, y - 20, 4, 5, '#c9a65a')
        } else
          for (const [u, v] of [[-3, -4], [0, 0]]) {
            // A pair in side view: heel, arch and toe
            cloth([[-16, -17], [-7, -15], [3, -8], [16, -5], [18, -1], [-4, -1], [-9, -5], [-11, 0], [-15, 0]].map(([a, b]) => [x + u + a, y + v + b]), col)
          }
      }
    },
    books() {
      for (let i = 0; i < 6; i++)
        for (let k = 0; k < 3 + Math.floor(random(i) * 5); k++) box(12 + i * 41 + random(i + k) * 5, 246 - k * 8, 32, 7, of(['#7c2a2c', '#2a4a66', '#d8c79a', '#3e5a3c', '#b8792f'], i * 9 + k))
      box(0, 250, 256, 6, '#6a4830')
    },
    busts() {
      for (let i = 0; i < 4; i++) {
        const x = 34 + i * 63
        c.fillStyle = '#efe6d6'
        c.beginPath()
        for (const [a, b] of [[-7, 168], [7, 168], [9, 184], [24, 204], [18, 232], [-18, 232], [-24, 204], [-9, 184]]) c.lineTo(x + a, b)
        c.fill()
        c.strokeStyle = '#d8a93f'
        c.lineWidth = 3
        c.beginPath()
        c.ellipse(x, 192, 12, 17, 0, 0.1, Math.PI - 0.1)
        c.stroke()
        round(x, 210, 4, of(['#b3222f', '#2f64a8', '#3c8a5a'], i))
        box(x - 26, 232, 52, 24, '#3a2a30')
      }
    },
    gadgets() {
      box(0, 222, 256, 8, '#d2b083')
      for (let i = 0; i < 7; i++) {
        box(14 + i * 35, 188, 18, 33, '#17181b')
        box(16 + i * 35, 191, 14, 27, of(['#3f7fd6', '#c75a8a', '#5ab0a0', '#e8a23f'], i))
      }
      for (const x of [20, 232]) box(x, 230, 6, 26, '#b08d63')
    },
    crates() {
      for (let i = 0; i < 5; i++) {
        const x = 2 + i * 51,
          col = ['#d23b2f', '#e99a2b', '#7da33c', '#8a3f78', '#e3c93f'][i]
        for (let k = 0; k < 24; k++) round(x + 5 + (k % 6) * 8, 222 - Math.floor(k / 6) * 6 + random(k) * 3, 5, k % 5 ? col : '#ffffff55')
        box(x, 222, 48, 32, '#9a6f43')
        for (let k = 0; k < 3; k++) box(x, 230 + k * 9, 48, 2, '#5f4227')
      }
    },
    boxes() {
      for (let i = 0; i < 8; i++) {
        const h = 24 + random(i * 3) * 40
        box(6 + i * 31, 256 - h, 27, h, of(['#3aa77d', '#e6eef0', '#d9803a', '#5a86c0', '#e3c14a'], i * 5))
        box(9 + i * 31, 262 - h, 21, 7, '#ffffffcc')
      }
    },
    bottles() {
      for (let i = 0; i < 9; i++) bottle(16 + i * 28, 240, 58 + random(i) * 16, of(['#1c2a1b', '#3f1119', '#7a4a1c', '#22282c'], i * 3))
      box(0, 240, 256, 16, '#6a4327')
    },
    bouquets() {
      for (let i = 0; i < 6; i++) {
        const x = 24 + i * 42,
          h = 40 + random(i * 5) * 40
        box(x - 13, 224, 26, 32, of(['#7d868a', '#b8bfbd', '#8a5b3c'], i))
        for (let k = 0; k < 13; k++) line([[x, 228], [x + (random(k + i * 9) - 0.5) * 44, 228 - h * (0.6 + 0.4 * random(k * 3 + i))]], 2, '#4a7a3a')
        for (let k = 0; k < 15; k++) round(x + (random(k * 5 + i) - 0.5) * 46, 226 - h * (0.55 + 0.5 * random(k * 7 + i)), 6, of(['#d6405a', '#f2ecea', '#eeb13f', '#b066bb'], i * 3 + (k % 2)))
      }
    },
    posters() {
      for (const [x, a, b] of [[26, '#c7392f', '#f2c14b'], [152, '#23508a', '#e9eef2']]) {
        box(x, 96, 78, 116, '#dfe0dc')
        box(x + 4, 100, 70, 108, a)
        round(x + 39, 138, 22, b)
        box(x + 14, 172, 50, 8, '#ffffffdd')
        box(x + 22, 186, 34, 5, '#ffffffaa')
      }
    },
    keepsakes() {
      for (let i = 0; i < 8; i++) {
        const x = 18 + i * 32
        if (i % 3 === 0) {
          round(x, 230, 14, '#b3252f')
          c.fillStyle = '#8d1b25'
          c.beginPath()
          for (const [a, b] of [[-5, 217], [-7, 206], [0, 212], [7, 206], [5, 217]]) c.lineTo(x + a, b)
          c.fill()
        } else if (i % 3 === 1) bottle(x, 244, 52, '#a35f28', '#f3e2b2')
        else {
          // A small cross-stone
          box(x - 12, 196, 24, 48, '#9a5f4a')
          box(x - 2, 202, 4, 34, '#d6a184')
          box(x - 8, 211, 16, 4, '#d6a184')
        }
      }
      box(0, 244, 256, 12, '#5a3a28')
    },
    rolls() {
      for (let i = 0; i < 7; i++) {
        const x = 20 + i * 36,
          h = 96 + random(i) * 50,
          col = of(['#8f1f24', '#24365c', '#a4532a', '#5a2a3a'], i * 3)
        box(x - 14, 252 - h, 28, h, col)
        for (let k = 0; k < 6; k++) box(x - 14, 252 - h + 12 + k * (h / 6), 28, 5, k % 2 ? '#e4cfa0' : '#1f1a1ccc')
        box(x + 8, 252 - h, 6, h, '#0004')
        round(x, 252 - h, 14, '#d9c6a0', 5)
      }
    },
    // Plates on edge, bowls, cups and a pot on a low stand of two steps
    crockery() {
      const white = '#efeae0',
        rims = ['#2f5a8c', '#4f7f5a', '#b5533f']
      box(0, 200, 256, 56, '#8d6d4d')
      box(0, 200, 256, 3, '#b8946c')
      box(0, 230, 256, 26, '#7a5c40')
      box(0, 230, 256, 3, '#b8946c')
      for (let i = 0; i < 6; i++) {
        const x = 22 + i * 42.5,
          rim = rims[i % 3]
        if (i % 3 === 2) {
          // A pot with its spout, handle and lid
          line([[x + 11, 189], [x + 21, 176]], 5, white)
          c.strokeStyle = white
          c.lineWidth = 3
          c.beginPath()
          c.ellipse(x - 14, 186, 7, 8, 0, Math.PI * 0.5, Math.PI * 1.5)
          c.stroke()
          round(x, 187, 15, white, 13)
          round(x + 4, 190, 10, '#0001', 9)
          box(x - 14, 184, 28, 2.4, rim)
          round(x, 175, 7, white, 3.4)
          round(x, 171, 2.6, rim)
        } else {
          for (const [r, col] of [[20, rim], [18, white], [12, '#d5cfc3'], [11, white]]) round(x, 180, r, col)
          line([[x - 9, 201], [x, 195], [x + 9, 201]], 2.4, '#5a4330')
        }
        const u = x + 2
        if (i % 2) {
          for (let k = 0; k < 3; k++) {
            box(u - 13 + k, 224 - k * 6, 26 - k * 2, 6, k % 2 ? '#dcd6ca' : white)
            box(u - 13 + k, 224 - k * 6, 26 - k * 2, 1.4, rims[(i + 1) % 3])
          }
        } else
          for (const s of [-1, 1]) {
            box(u + s * 10 - 9, 228, 18, 2, '#dcd6ca')
            box(u + s * 10 - 6, 217, 12, 11, white)
            box(u + s * 10 - 6, 217, 12, 2, rims[(i + 2) % 3])
            c.strokeStyle = white
            c.lineWidth = 2
            c.strokeRect(u + s * 10 + 5, 219, 4, 5)
          }
      }
    },
    cleaners() {
      box(0, 246, 256, 10, '#3a3c40')
      for (let i = 0; i < 3; i++) machine(44 + i * 84, 246, i % 2 ? 122 : 94, i % 2)
    },
  }
  const draw = (list, set, row) => {
    for (const [i, name] of list.entries()) {
      c.save()
      c.translate((i % columns) * cell, (row + Math.floor(i / columns)) * cell)
      c.beginPath()
      c.rect(0, 0, cell, cell)
      c.clip()
      set[name]()
      c.restore()
    }
  }
  draw(backs, painters, 0)
  draw(fronts, stands, 2)
  draw(later, { ...painters, ...stands, ...walls }, 4)
}
