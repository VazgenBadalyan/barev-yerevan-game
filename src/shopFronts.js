// The front of one shop: piers, windows, a door, the board with its name and what
// hangs around it. Nothing here needs a browser. A front stays within its width
// and below its top, the walls keep exactly that part free (housefronts.js).
import { cellOf, kinds, signText, shopKind, unseen, words } from './shopKinds.js'
import { armenian, capitals, capital, latin } from './shopLetters.js'
import { goodsSpot } from './shopCodes.js'
import { cloth, glass, goods, greenCross, paper, plain, skin, written } from './shopSheet.js'

// A number from 0 to 1 that belongs to a shop and a question.
export const die = (seed, k) => {
  const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}
const pick = (list, v) => list[Math.floor(v * list.length) % list.length]

const eating = new Set(['coffee', 'restaurant', 'pub', 'wine', 'sweets', 'bakery', 'snack'])
const alwaysOpen = new Set([...eating, 'pharmacy', 'bank', 'post', 'atm', 'grocery', 'produce', 'flowers'])
export const servesOutside = (trade) => eating.has(trade) && trade !== 'snack'
// Boards that people here paint for each trade.
const boards = {
  coffee: ['#3a2a20', '#1f3a34', '#1d1d1f', '#e9e2d2', '#5a2f22'],
  bakery: ['#a5622a', '#7a3b1e', '#e9dfc6', '#8c2f24'],
  sweets: ['#8c2f4a', '#e8d3cd', '#4b2a3c', '#c9553f'],
  snack: ['#c0392b', '#d9822b', '#1d1d1f', '#2f7a4a'],
  restaurant: ['#4a1f1f', '#1d1d1f', '#22382f', '#5a3a26', '#24303f'],
  pub: ['#1d1d1f', '#1f3a2c', '#3a2418', '#5a1f1f'],
  wine: ['#4a1626', '#1d1d1f', '#e9e2d2', '#3a2a22'],
  clothes: ['#1b1b1d', '#efece5', '#7a2430', '#30343f', '#c9b79a'],
  menswear: ['#17181c', '#22304a', '#3a2c22', '#efece5'],
  shoes: ['#1b1b1d', '#6b2f24', '#efece5', '#3a2c22'],
  bags: ['#3a2418', '#1b1b1d', '#e9dfcf', '#7a2430'],
  books: ['#1f3f5a', '#3f2a1c', '#e9dfc6', '#2f4a3a'],
  jewellery: ['#17181c', '#3a1f2f', '#22304a', '#4a3a1f'],
  electronics: ['#1f4f9a', '#c0392b', '#f2f2ee', '#22262b'],
  phones: ['#c0262c', '#f2f2ee', '#1f4f9a', '#e8842a', '#22262b'],
  optics: ['#f2f4f3', '#1f5f7a', '#22262b', '#2f7a6a'],
  produce: ['#3f7a34', '#d9822b'],
  bike: ['#22262b'],
}
const bright = (hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255
}
const frames = ['#2a2b2d', '#2a2b2d', '#a9abab', '#c9cac8', '#5a3622', '#1f3a32', '#6e6250']

// How high a front goes. The house keeps this part of its wall free (shopRoom.js).
export const topOf = (role) => (role === 'atm' ? 2.25 : role ? 2.883 : 3.22)
// How far its glass and its board stand before the wall.
export const glassOf = (role) => (role ? 0.212 : 0.07)
export const boardOf = (role) => glassOf(role) + 0.16

// What the front looks like: the same shop gets the same answer every time.
export function design({ w, d, kind, role, name, seed, accent }) {
  const trade = shopKind(kind, role, name),
    title = signText(name, trade),
    of = (k) => die(seed, k)
  const small = role === 'atm'
  const top = topOf(role)
  // Light box, dark panel with single letters, letters on the wall, name on the cloth.
  const v = of(1)
  let style = role ? (v < 0.7 ? 'box' : 'panel') : eating.has(trade) ? (v < 0.2 ? 'box' : v < 0.52 ? 'panel' : v < 0.78 ? 'letters' : 'cloth') : ['phones', 'electronics'].includes(trade) ? (v < 0.62 ? 'box' : 'panel') : v < 0.3 ? 'box' : v < 0.72 ? 'panel' : 'letters'
  if (style === 'cloth' && d < 1) style = 'panel'
  const board = accent ?? (style === 'panel' && of(2) < 0.55 ? pick(['#1b1b1d', '#222428', '#2a211c'], of(3)) : pick(boards[trade] ?? ['#2a2b2d'], of(3)))
  const pale = bright(board) > 0.6
  const ink = pale ? pick(['#1b1b1d', '#7a1f24', '#1f3f6a', '#1f5a3a'], of(4)) : style === 'panel' && of(5) < 0.34 ? '#e2bd6a' : '#fbf7ec'
  // Latin names get their own letters, Armenian ones mostly stand in capitals.
  const scripted = latin(title) && ['coffee', 'sweets', 'restaurant', 'wine'].includes(trade) && title.length < 16 && of(6) < 0.2
  const font = !latin(title) ? 0 : scripted ? 4 : pick(role ? [1, 2] : [1, 1, 2, 3, 0], of(7))
  const text = armenian(title) ? (of(8) < 0.62 && title.length < 20 ? capitals(title) : title) : scripted || of(8) < 0.5 ? title : capitals(title)
  // Under or beside the name: what is sold here, in another alphabet than the name.
  const [hy, en, ru] = words[trade]
  const second = armenian(title) ? (of(9) < 0.6 ? en : ru) : hy
  const flat = (s) => capitals(s).replace(/[^\p{L}]/gu, '')
  const said = [hy, en, ru].some((word) => flat(title).includes(flat(word).slice(0, 6))) || flat(title).length < 2
  const note = small || said || trade === 'other' || of(10) > 0.66 ? null : second
  return {
    trade, title, text, font, note, noteFont: armenian(second) ? 0 : 1, style, board, ink, top, small,
    frame: pick(frames, of(11)),
    closed: !alwaysOpen.has(trade) && !role && of(12) > 0.955,
    // The small sign over the pavement, and cloth over the windows.
    blade: !role && d > 1.04 && of(13) < 0.5,
    awning: !role && d > 0.71 && style !== 'cloth' && style !== 'letters' && (eating.has(trade) ? of(14) < 0.45 : of(14) < 0.14),
    step: !small && w > 3.2 && of(15) < (role ? 0.42 : 0.3) ? 0.13 : 0,
    of,
  }
}
export const lettersOf = (plan) =>
  [[plan.text, plan.font], plan.note && [plan.note, plan.noteFont], [words[plan.trade][0], 0], ['ԲԱՑ Է', 0], ['ՓԱԿ Է', 0]].filter(Boolean)

// Where the door is: [middle, width], or null.
export function doorOf({ w, seed, role, node }, plan) {
  // LK Food has a separate mapped entrance on its short corner wall.
  if (plan.small || node === 12745724114) return null
  const wide = w > 6.4 && plan.of(16) < 0.6 ? 1.72 : 1.06,
    room = w / 2 - 0.2 - wide / 2
  if (room <= 0) return null
  // Shops one can visit keep the door near the middle, where the visitor stands.
  const place = role ? (seed % 2 ? -0.22 : 0.22) : pick([0, -0.62, 0.62, -0.9, 0.9], plan.of(17))
  return [Math.max(-room, Math.min(room, place * room)), wide]
}

export function drawFront(o, shop, find) {
  const { w, d, seed, role } = shop,
    plan = design(shop),
    { trade, top, board, ink, frame, of } = plan
  const half = w / 2,
    // Behind the glass of a role shop lies the foot of the wall.
    g = glassOf(role),
    p = g + 0.1,
    f = p + 0.06,
    low = -0.12
  // From 32 on the glass carries no word, below zero the seed says: a dim view only.
  const cell = Math.max(0, cellOf(trade)) + (kinds.includes(trade) ? 0 : 32),
    fresh = (k) => (0.02 + 0.96 * of(k)) * (unseen.has(trade) ? -1 : 1)
  const pier = skin(of(20) < 0.3 ? 'stone' : 'metal', of(20) < 0.3 ? pick(['#3a3735', '#6a5f55', '#8a7d6d'], of(21)) : frame)
  if (plan.small) return cashpoint(o, half, top, board, ink, plan, find, g)

  const tall = role ? 0.5 : 0.56,
    sign = top - tall, // lower edge of the board
    head = sign - 0.03 // upper edge of the glass
  // Letters without a board stand before the wall of the house itself.
  const bare = plan.style === 'letters'
  const door = doorOf(shop, plan)
  const post = 0.14
  // Openings from left to right: glass and door, with piers between them.
  const holes = []
  const windows = (l, r) => {
    const n = r - l > 5 ? 2 : 1
    for (let i = 0; i < n; i++) {
      const a = l + ((r - l) * i) / n + (i ? post / 2 : 0),
        b = l + ((r - l) * (i + 1)) / n - (i < n - 1 ? post / 2 : 0)
      if (b - a > 0.5) holes.push([a, b, false])
    }
  }
  const l0 = -half + post,
    r0 = half - post
  // A bank keeps a piece of wall for its cash machine.
  const teller = role === 'bank' && w > 4 ? 0.95 : 0
  if (door) {
    windows(l0, door[0] - door[1] / 2 - post)
    holes.push([door[0] - door[1] / 2, door[0] + door[1] / 2, true])
    windows(door[0] + door[1] / 2 + post, r0 - teller)
  } else windows(l0, r0 - teller)

  let left = -half
  for (const [a, b, isDoor] of holes) {
    o.face(left, a, low, head, p, pier)
    o.side(a, low, head, g, p, pier, 1)
    o.side(b, low, head, g, p, pier, -1)
    left = b
    const foot = isDoor ? plan.step : low
    if (plan.closed) o.face(a, b, low, head, g + 0.02, skin('shutter', pick(['#8a8f90', '#a5a59c', '#55606a', '#6f5a48'], of(22))))
    else {
      const look = glass(cell, isDoor ? pick([frame, frame, '#3a3c3e'], of(23)) : frame, fresh(24), b - a, head, isDoor)
      look.at = [0, isDoor ? 0 : low, b - a, isDoor ? head - foot : head]
      if (isDoor) look.front[3] = head - foot
      o.face(a, b, foot, head, g, look)
    }
  }
  o.face(left, half, low, head, p, pier)
  for (const s of [-1, 1]) o.side(s * half, low, bare ? head + 0.12 : head, 0, p, pier, s)
  if (teller) machine(o, half - post - teller / 2, p + 0.03, find, ink, board)

  // The board and what is written on it.
  if (bare) {
    o.box(-half, half, head, head + 0.12, 0, f, skin('metal', frame), 'ftb')
    title(o, plan, find, 0, head + 0.12, top, Math.min(w - 0.3, 6), f + 0.02, { board: null, ink: of(25) < 0.24 ? '#1f1f21' : of(25) < 0.7 ? '#fbf7ec' : board })
  } else if (plan.style === 'cloth') {
    // Cloth with the name on it hangs over the whole front.
    const out = Math.min(d, 1.15),
      hem = 2.26
    o.box(-half, half, head, top, 0, p, skin('metal', frame), 'ft')
    title(o, plan, find, 0, 0, 0, w - 0.16, 0, { board, ink, lean: [hem, out, top - 0.03, p + 0.02], w: w - 0.06 })
    const edge = cloth(board, '#efe6d2', { striped: of(26) < 0.4, scallops: of(27) < 0.6 })
    o.face(-half + 0.03, half - 0.03, hem - 0.2, hem, out, { ...edge, at: [0, 0, w - 0.06, 0.2] })
    for (const s of [-1, 1]) o.triangle(...(s > 0 ? [[half - 0.03, hem, out], [half - 0.03, hem, p], [half - 0.03, top - 0.03, p + 0.02]] : [[-half + 0.03, hem, p], [-half + 0.03, hem, out], [-half + 0.03, top - 0.03, p + 0.02]]), cloth(board))
  } else {
    const box = plan.style === 'box',
      deep = f + (box ? 0.1 : 0.02),
      // Lit boards are plastic, dark panels stay dark and only the letters shine.
      light = box ? (bright(board) > 0.6 ? 0.85 : 0.62) : 0
    const side = plain(box ? '#c4c5c3' : board, 0)
    o.box(-half, half, sign, top, 0, deep, side, 'lrtb')
    title(o, plan, find, 0, sign, top, w - 0.24, deep, { board, ink, fill: [-half, half], boardLight: light, light: box ? 1 : 1.15, raised: !box })
  }
  if (plan.awning) {
    const out = Math.min(d, 1.2),
      hi = sign - 0.02,
      hem = Math.max(2.2, hi - 0.32 * out - 0.08)
    const main = pick([board, '#8c2f2a', '#e6d6b4', '#1f4a3a', '#24406a', '#b0451f'], of(28)),
      look = cloth(main, '#efe6d2', { striped: of(29) < 0.45 })
    o.lean(-half + 0.04, half - 0.04, hem, out, hi, f, look)
    o.face(-half + 0.04, half - 0.04, hem - 0.17, hem, out, { ...cloth(main, '#efe6d2', { striped: of(29) < 0.45, scallops: of(30) < 0.6 }), at: [0, 0, w - 0.08, 0.17] })
    for (const s of [-1, 1]) {
      const a = s * (half - 0.04)
      o.triangle(...(s > 0 ? [[a, hem, out], [a, hem, f], [a, hi, f]] : [[a, hem, f], [a, hem, out], [a, hi, f]]), cloth(main))
    }
  }
  if (plan.blade) blade(o, plan, find, (half - 0.3) * (of(31) < 0.5 ? 1 : -1), Math.min(d - 0.06, 1.05), f)
  if (trade === 'pharmacy') {
    const a = (half - 0.33) * (of(32) < 0.5 ? 1 : -1)
    if (d > 0.62) {
      // The cross stands across the pavement and is seen from both sides.
      o.box(a - 0.03, a + 0.03, top - 0.2, top - 0.16, p, 0.62, plain('#3a3c3e'), 'lrtb')
      for (const s of [-1, 1]) o.side(a + s * 0.03, top - 0.72, top - 0.2, f + 0.14, f + 0.66 > d ? d : f + 0.66, greenCross, s)
    } else o.face(a - 0.2, a + 0.2, sign + 0.05, sign + 0.45, f + 0.14, greenCross)
  }
  if (door && !plan.closed) entrance(o, plan, find, door, g, p, d)
  if (plan.closed && door) sticker(o, find('ՓԱԿ Է', 0), door[0], 1.5, 0.42, g + 0.045, '#1b1b1d', '#f2efe6')
  // Notices on a pier, where one is wide enough.
  if (!teller && holes.length > 1 && of(33) < 0.25) {
    const [, b] = holes[0],
      [a] = holes[1]
    if (a - b >= 0.13) o.face(b + 0.01, a - 0.01, 1.35, 1.52, p + 0.022, paper('notes'))
  }
  if (['grocery', 'produce'].includes(trade) && d > 0.5 && holes.some((q) => !q[2]) && of(34) < 0.6) stand(o, holes.filter((q) => !q[2]), p)
  if (trade === 'flowers' && d > 0.5) flowers(o, holes.filter((q) => !q[2]), p)
  return plan
}

// The name, as large as it fits, with the plain word beside or under it. With
// fill the board is drawn too, from its left to its right end.
function title(o, plan, find, middle, lo, hi, room, d, { board, ink, fill, lean, w = 0, ...light }) {
  const name = find(plan.text, plan.font),
    note = plan.note && find(plan.note, plan.noteFont)
  if (!name) return
  const tall = lean ? Math.hypot(lean[2] - lean[0], lean[1] - lean[3]) : hi - lo
  const beside = note && name.long * 0.3 + note.long * 0.16 < room * 0.8 && plan.of(40) < 0.4,
    under = note && !beside && tall > 0.45
  // Rows are measured whole, a capital fills only a part of them.
  const largest = (under ? 0.46 : 0.62) * (plan.font === 4 ? 1.25 : 1)
  let h = Math.min((tall * largest) / capital, room / name.long, 0.62)
  if (beside) h = Math.min(h, (room * 0.6) / name.long)
  const long = name.long * h
  const pieces = []
  if (beside) {
    const s = Math.min(h * 0.5, (room - long - 0.3) / note.long),
      all = long + 0.25 + note.long * s
    pieces.push([-all / 2, h, name, 0.5], [-all / 2 + long + 0.25, s, note, 0.5])
  } else {
    pieces.push([-long / 2, h, name, under ? 0.66 : 0.5])
    if (under) {
      const s = Math.min((tall * 0.165) / capital, room / note.long)
      pieces.push([(-note.long * s) / 2, s, note, 0.145])
    }
  }
  const back = board === null ? null : board
  const place = (l, r, b, t, look) => {
    if (r - l < 0.004 || t - b < 0.004) return
    if (!lean) return o.face(middle + l, middle + r, lo + b, lo + t, d, look)
    const at = (v) => [lean[0] + ((lean[2] - lean[0]) * v) / tall, lean[1] + ((lean[3] - lean[1]) * v) / tall]
    const [y0, d0] = at(b),
      [y1, d1] = at(t)
    o.lean(l, r, y0, d0, y1, d1, look)
  }
  const [L, R] = fill ?? (lean ? [-w / 2, w / 2] : [0, 0])
  if (back === null) {
    for (const [l, s, spot, v] of pieces) {
      const y0 = Math.max(0, tall * v - s / 2),
        y1 = Math.min(tall, tall * v + s / 2)
      place(l, l + spot.long * s, y0, y1, written(cutRow(spot, s, tall * v, y0, y1), ink, { light: 1.1 }))
    }
    return
  }
  // Board and letters lie in one plane: the board is cut around the words, so
  // nothing can flicker. Each line of words is a strip of its own.
  const paintBoard = plain(back, light.boardLight ?? 0)
  const lines = beside ? [pieces] : pieces.map((q) => [q])
  let from = 0
  for (const line of [...lines].reverse()) {
    const b = Math.max(from, Math.min(...line.map(([, s, , v]) => tall * v - s / 2))),
      t = Math.min(tall, Math.max(...line.map(([, s, , v]) => tall * v + s / 2)))
    place(L, R, from, b, paintBoard)
    let at = L
    for (const [l, s, spot, v] of line) {
      // Cut the empty margin of a row where lines come close to each other.
      const y0 = Math.max(b, tall * v - s / 2),
        y1 = Math.min(t, tall * v + s / 2)
      place(at, l, b, t, paintBoard)
      place(l, l + spot.long * s, b, y0, paintBoard)
      place(l, l + spot.long * s, y1, t, paintBoard)
      place(l, l + spot.long * s, y0, y1, written(cutRow(spot, s, tall * v, y0, y1), ink, { board: back, raised: !lean, ...light }))
      at = l + spot.long * s
    }
    place(at, R, b, t, paintBoard)
    from = t
  }
  place(L, R, from, tall, paintBoard)
}

// The part of a row of letters between two heights. s: height of the whole row.
const cutRow = (spot, s, middle, lo, hi) => {
  const at = (y) => spot.bottom + ((spot.top - spot.bottom) * (y - middle + s / 2)) / s
  return { ...spot, bottom: at(lo), top: at(hi) }
}

function sticker(o, spot, a, h, w, d, board, ink, light = 0) {
  if (!spot) return
  const tall = (w / spot.long) * 1
  o.face(a - w / 2, a + w / 2, h, h + tall, d, written(spot, ink, { board, raised: false, light, boardLight: light * 0.5 }))
}

// Step, rail, metal ramp and the words on the door.
function entrance(o, plan, find, [a, wide], g, p, d) {
  const { of, step } = plan
  if (of(41) < 0.45) sticker(o, find('ԲԱՑ Է', 0), a - wide * 0.22 + (wide > 1.5 ? 0 : 0.1), 1.72, 0.3, g + 0.022, '#8c2622', '#fbf0dc', 0.3)
  if (!step) return
  const l = a - wide / 2 - 0.12,
    r = a + wide / 2 + 0.12,
    far = Math.min(p + 0.3, 0.52)
  o.box(l, r, -0.12, step, g, far, skin('stone', pick(['#8d8780', '#6f6a66', '#a39a8c'], of(42))), 'flrt')
  if (d > 0.62 && of(43) < 0.4) {
    // Two rails for a pram, laid over the step.
    const steel = skin('metal', '#70777a')
    for (const s of [-0.24, 0.24]) o.lean(a + s - 0.075, a + s + 0.075, 0.012, far + 0.62, step + 0.02, far - 0.08, steel)
  }
  if (of(44) < 0.35) {
    const steel = skin('metal', '#9ba1a3'),
      s = of(45) < 0.5 ? -1 : 1,
      x = s * (wide / 2 + 0.09) + a
    o.box(x - 0.018, x + 0.018, step, step + 0.88, far - 0.06, far - 0.02, steel, 'flr')
    o.box(x - 0.022, x + 0.022, step + 0.86, step + 0.91, p, far, steel, 'flrt')
  }
}

// A small sign on an iron arm. Read from both ends of the street.
function blade(o, plan, find, a, out, from) {
  const { of, board, ink, trade } = plan
  const iron = plain('#2a2623'),
    short = plan.text.length < 9 ? find(plan.text, plan.font) : find(words[trade][0], 0)
  if (!short) return
  const near = from + 0.12,
    width = out - near,
    pale = bright(board) > 0.6
  if (width < 0.4) return
  const tall = short.long < 3.4 ? Math.min(0.56, width) : 0.34,
    hi = 2.94,
    lo = hi - tall
  o.box(a - 0.014, a + 0.014, hi + 0.03, hi + 0.06, 0, out, iron, 'lrtb')
  const h = Math.min(width / short.long, tall)
  for (const s of [-1, 1]) {
    const x = a + s * 0.035
    const fill = plain(board, 0.35)
    const l = (width - short.long * h) / 2
    o.side(x, lo, lo + (tall - h) / 2, near, out, fill, s)
    o.side(x, lo + (tall + h) / 2, hi, near, out, fill, s)
    if (l > 0.004) {
      o.side(x, lo + (tall - h) / 2, lo + (tall + h) / 2, near, near + l, fill, s)
      o.side(x, lo + (tall - h) / 2, lo + (tall + h) / 2, out - l, out, fill, s)
    }
    o.side(x, lo + (tall - h) / 2, lo + (tall + h) / 2, near + l, out - l, written(short, pale ? '#1b1b1d' : ink, { board, raised: false, boardLight: 0.35, light: 0.9 }), s)
  }
  o.face(a - 0.035, a + 0.035, lo, hi, out, plain(of(46) < 0.5 ? board : '#c9a25a'))
  o.level(a - 0.035, a + 0.035, lo, near, out, plain(board), -1)
}

// A cash machine in its steel frame, with a small lamp over it.
function machine(o, a, d, find, ink, board) {
  const steel = skin('metal', '#8f9698')
  o.box(a - 0.38, a + 0.38, 0.55, 2.02, 0, d, steel, 'flrt')
  o.face(a - 0.32, a + 0.32, 0.62, 1.9, d + 0.022, paper('atm', 0.75, 0.75))
}
function cashpoint(o, half, top, board, ink, plan, find, g) {
  const steel = skin('metal', '#4a5254')
  const f = g + 0.1
  o.box(-half, half, -0.12, top - 0.36, 0, g, steel, 'flr')
  o.face(-Math.min(half - 0.08, 0.36), Math.min(half - 0.08, 0.36), 0.42, 1.84, g + 0.022, paper('atm', 0.75, 0.75))
  o.box(-half, half, top - 0.36, top, 0, f, plain(board), 'lrtb')
  title(o, plan, find, 0, top - 0.36, top, 2 * half - 0.1, f, { board, ink, fill: [-half, half], boardLight: 0.7, light: 1, raised: false })
  return plan
}
// Fruit in a sloping rack under the window.
function stand(o, holes, p) {
  const [a, b] = holes.sort((q, s) => s[1] - s[0] - (q[1] - q[0]))[0],
    wood = skin('wood', '#8a5d36'),
    l = a + 0.05,
    r = Math.min(b - 0.05, l + 2.6),
    far = p + 0.34
  o.box(l, r, 0, 0.5, p, far, wood, 'flr')
  o.lean(l, r, 0.5, far, 0.86, p + 0.02, goods(goodsSpot(8, 0.02, 0.02, 0.98, 0.4)))
}
function flowers(o, holes, p) {
  for (const [a, b] of holes) {
    const r = Math.min(b, a + 2)
    o.face(a, r, 0, r - a > 1.5 ? 1 : 0.8, p + 0.2, goods(goodsSpot(21, 0, 0, Math.min(1, (r - a) / 2), 0.5), true))
  }
}
