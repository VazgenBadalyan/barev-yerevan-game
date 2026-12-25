// Abovyan Street from Sayat-Nova Avenue towards Tumanyan, the south-eastern side:
// number 22, the lower house beside it and the bank at the start of number 20. The
// rest of 20 and the other side of the street keep their old look, nobody has seen
// them for this file yet.
//
// Seen in a street view from the Sayat-Nova crossing (2024): the left half of 22 up
// to x 20, its stone, balusters and loggias, the Kärcher shop, the hedge, the poster
// boxes and the first two trees. In a second one, from across the street: the ground
// floor of the lower house from x 4 with Villeroy & Boch and okaidi, and the bank. Its
// places are good to about half a metre. Everything marked
// "guess" below only carries that rhythm on. Nobody has seen the side of 22 to
// Sayat-Nova Avenue: its windows are a guess as a whole.
// Shops without a name on their sign: the kind of shop is known from a pin on open
// map data near that wall, or is a guess. The words only say what is sold.
const corner = '217834444,3079,2172' // Abovyan 22 up to the drive
const beyond = '217834444,3010,2248' // Abovyan 22, the narrow piece after the drive
const low = 1015338623 // the lower house beside it, also number 22
// Number 20 keeps its old wall. Only the bank gets a new front, up to x = to.
const aeb = { left: [-5728.9, 3235.6], right: [-5774.4, 3284], to: 10.4, top: 3.5 }
// The house runs on above the drive. That piece cannot be taken, so it gets a new
// face half a metre in front of the old one.
const drive = { from: [-5703.2, 3207.1], to: [-5707, 3211.3], top: 4.3 }

export const takes = [
  [corner, 1, 2],
  [beyond, 2],
  [low, 3],
]
export const covers = [[217834442, 3, 0, aeb.to]]
// The old trees, benches and lawns between the houses and the kerb. Lamps stay.
export const clear = [
  { from: [-5677.8, 3169.5], to: [-5706.8, 3201.2], width: 10.6, keep: ['lamps'], pave: true },
  { from: [-5714.4, 3209.8], to: [-5733.8, 3231.2], width: 10.6, keep: ['lamps'], pave: true },
]
export const places = [
  { name: 'Abovyan 22, towards Sayat-Nova', wall: [corner, 2], half: 0 },
  { name: 'Abovyan 22, towards the drive', wall: [corner, 2], half: 1 },
  { name: 'Abovyan 22, the side to Sayat-Nova', wall: [corner, 1], side: true },
  { name: 'Abovyan 22, after the drive', wall: [beyond, 2], narrow: true },
  { name: 'Abovyan 22, above the drive', wall: [beyond, 2], over: true },
  { name: 'lower house', wall: [low, 3], low: true },
  { name: 'bank at number 20', spot: [-5732.5, 3239.4], look: 313, bank: true },
  { name: 'pavement at Sayat-Nova', wall: [corner, 2], ground: 'crossing' },
  { name: 'pavement at 22', wall: [corner, 2], ground: 'hedge' },
  { name: 'pavement at the lower house', wall: [low, 3], ground: 'low' },
]

const tuff = 0xbfa377 // the yellowish stone of 22
const pale = 0xcfbd9f // the cream stone of the lower house
const trim = 0xc8b795
const dark = 'bronze'

export function build(at, place, kit) {
  if (place.ground) grounds[place.ground](at, kit)
  else if (place.low) cornerHouse(at, kit)
  else if (place.bank) bankFront(kit)
  else if (place.side) toSayatNova(at, kit)
  else if (place.narrow) afterDrive(at, kit)
  else if (place.over) aboveDrive(kit)
  else number22(at, place.half, kit)
}

// Turned stone posts with a rail, standing in the foot of a tall window.
function balusters(w, { x, y, width, h = 0.62, z = -0.06 }, { MIDDLE, NEAR, FAR }) {
  w.box({ x, y, z: z - 0.06, w: width, h: 0.08, d: 0.18, tone: trim, faces: 'ft', level: MIDDLE })
  w.box({ x, y: y + h - 0.09, z: z - 0.06, w: width, h: 0.09, d: 0.2, tone: trim, faces: 'ftb', level: MIDDLE })
  const n = Math.round(width / 0.26)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * width
    w.post({ x: u, y: y + 0.08, z, r: 0.045, top: 0.085, h: 0.18, sides: 4, tone: trim, level: NEAR })
    w.post({ x: u, y: y + 0.26, z, r: 0.085, top: 0.035, h: h - 0.35, sides: 4, tone: trim, level: NEAR })
  }
  w.sheet(x, y, z + 0.06, width, h, 0xab9b7e, FAR)
}
// Vertical bars, for the upper loggias.
function bars(w, { x, y, width, h = 0.95 }, { MIDDLE, NEAR }) {
  w.box({ x, y: y + h - 0.05, z: -0.1, w: width, h: 0.05, d: 0.06, tone: 'iron', faces: 'ftb', level: MIDDLE })
  w.box({ x, y: y + 0.08, z: -0.09, w: width, h: 0.04, d: 0.04, tone: 'iron', faces: 'ft', level: MIDDLE })
  const n = Math.round(width / 0.14)
  for (let i = 1; i < n; i++) w.box({ x: x + (i / n - 0.5) * width, y: y + 0.1, z: -0.08, w: 0.02, h: h - 0.13, d: 0.02, tone: 'iron', faces: 'flr', level: NEAR })
}
function tall(w, x, y, kit, more = {}) {
  w.window({ x, y, w: 1.35, h: 2.25, panes: 'cross', frame: dark, sill: null, ...more })
  balusters(w, { x, y, width: 1.35 }, kit.levels)
}
// A balcony that lies inside the wall, with a door at its back.
function loggia(w, x, y, kit, stone) {
  const width = 2.2,
    h = 2.55,
    deep = 1.15
  w.hole({ x, y, w: width, h, depth: deep })
  w.sheet(x, y, -deep, width, h, 0xa08c6c)
  w.glass(x - 0.25, y + 0.05, 0.03 - deep, 1.3, 2.2, { goods: 'home', depth: 3.4 })
  for (const s of [-0.63, 0, 0.63]) w.sheet(x - 0.25 + s, y + 0.05, 0.06 - deep, 0.07, 2.2, dark, kit.levels.MIDDLE)
  if (stone) balusters(w, { x, y, width, h: 0.9, z: -0.09 }, kit.levels)
  else bars(w, { x, y, width }, kit.levels)
}

const floors = [4.45, 7.55, 10.75, 13.8]
// Ten columns of windows. The first five are where they are in the picture, the
// others repeat them the other way round (guess).
const columns = [2.3, 6.6, 11.3, 15.7, 20.2, 24.75, 29.25, 33.7, 38.35, 42.6]
const middle = 22.45

// Stone, foot, band and cornice of 22, the same on every side of the house. With
// round: true the foot and the band close the corner at the right end.
function shell22(w, from, to, round = false) {
  const foot = 0.05,
    belt = 0.09
  w.stone({ tone: tuff, course: 0.46, from, to })
  w.plinth({ tone: 'darkBasalt', kind: 'plaster', top: 0.34, out: foot, from, to: to + (round ? foot : 0) })
  w.band({ y: 3.95, h: 0.16, out: belt, tone: trim, from, to: to + (round ? belt : 0) })
  w.cornice({ h: 0.5, out: 0.6, tone: trim, from, to })
}
function facade22(w, xs, from, to, kit, open = []) {
  shell22(w, from, to)
  for (const [i, x] of xs.entries())
    for (const [f, y] of floors.entries()) {
      if (f && open.includes(x)) loggia(w, x, y - 0.1, kit, f === 1)
      else if (f < 2) tall(w, x, y, kit, { seed: i * 7 + f, frame: (i + f) % 3 === 2 ? 'white' : dark })
      else w.window({ x, y: y + 0.35, w: 1.35, h: 1.8, panes: 'cross', frame: (i + f) % 4 === 1 ? 'white' : dark, sill: trim, seed: i * 5 + f })
    }
}

function number22(w, half, kit) {
  const from = half ? middle : 0,
    to = half ? w.length : middle
  facade22(w, columns.filter((x) => x > from && x < to), from, to, kit, [6.6, 38.35])
  const shop = { frame: 'iron', y: 0.36, h: 2.4 }
  if (!half) {
    // A cocktail bar has its pin near x 9 (Overture, 2025), 11 m inside the house.
    w.display({ ...shop, x: 2.1, w: 1.5, goods: 'bar' })
    // Behind the tree in the picture. A door is there, its shape is a guess.
    w.door({ x: 6.6, w: 1.7, h: 2.3, y: 0.02, style: 'glass', fanlight: 0.45, goods: 'bar' })
    w.display({ ...shop, x: 11.3, w: 1.9, goods: 'bar' })
    w.sign({ x: 6.6, y: 3.06, w: 4.4, h: 0.6, text: 'ԿՈԿՏԵՅԼ ԲԱՐ', style: 'board', bg: 'walnut', fg: '#ecd9b0' })
    // Kärcher, name read in the picture. Yellow letters on a narrow black board.
    w.box({ x: 18.2, y: 3.05, w: 7.2, h: 0.64, d: 0.1, tone: 'iron' })
    // Small enough for the dots of the Ä to stay on the board.
    w.sign({ x: 16.4, y: 3.01, z: 0.1, w: 2.9, h: 0.62, text: 'ԿԵՐԽԵՐ', style: 'letters', fg: '#e3bd2c' })
    w.sign({ x: 20, y: 3.01, z: 0.1, w: 2.9, h: 0.62, text: 'KÄRCHER', style: 'letters', fg: '#e3bd2c' })
    w.display({ ...shop, x: 15.8, w: 1.9, goods: 'machines' })
    w.door({ x: 18.15, w: 1.2, h: 2.4, style: 'glass', goods: 'machines', fanlight: 0.35 })
    w.display({ ...shop, x: 20.5, w: 1.9, goods: 'machines' })
    w.pipe({ x: 14.2 })
    for (const [x, y] of [[0.6, 11.6], [12.75, 5.5], [17.15, 5.6], [18.75, 5.6]]) w.aircon({ x, y })
    return
  }
  // Axis is on the OpenStreetMap at this wall. Its look is a guess.
  w.sign({ x: 26.1, y: 3.05, w: 6.6, h: 0.64, text: 'Axis', style: 'board', bg: 'graphite' })
  w.display({ ...shop, x: 24.3, w: 2.2, goods: 'phones' })
  w.door({ x: 26.5, w: 1.2, h: 2.4, style: 'glass', goods: 'phones', fanlight: 0.35 })
  w.display({ ...shop, x: 28.5, w: 1.9, goods: 'phones' })
  // Guess: two more shops with windows like those before, without names.
  w.display({ ...shop, x: 32.4, w: 2, goods: 'menswear' })
  w.door({ x: 34.7, w: 1.2, h: 2.4, style: 'glass', goods: 'menswear', fanlight: 0.35 })
  w.sign({ x: 33.35, y: 3.06, w: 4.3, h: 0.56, text: 'ՏՂԱՄԱՐԴՈՒ ՀԱԳՈՒՍՏ', style: 'board', bg: 0x2d3a46 })
  w.display({ ...shop, x: 38.35, w: 2.2, goods: 'shoes' })
  w.door({ x: 40.28, w: 1.1, h: 2.4, style: 'glass', goods: 'shoes', fanlight: 0.35 })
  w.display({ ...shop, x: 42.1, w: 2, goods: 'shoes' })
  w.sign({ x: 40.2, y: 3.04, w: 5.6, h: 0.62, text: 'ԿՈՇԻԿ ԵՎ ՊԱՅՈՒՍԱԿ', style: 'letters', fg: '#4a2a1c', lit: false })
  w.sign({ x: 44.1, y: 2.75, w: 0.5, h: 0.32, text: '22', style: 'plate' })
  w.pipe({ x: 30.95 })
  gatePillar(w, w.length)
  for (const [x, y] of [[26.2, 8.8], [35.15, 5.6], [44.1, 11.8]]) w.aircon({ x, y })
}
// Guess: five columns with a balcony in the middle, as this wall had them in the
// game before. The heights and the shape of the windows are those of the front.
function toSayatNova(w, kit) {
  shell22(w, 0, w.length, true)
  for (let i = 0; i < 5; i++) {
    const x = ((i + 0.5) / 5) * w.length
    w.window({ x, y: 1.2, w: 1.35, h: 1.85, panes: 'cross', frame: i % 3 === 1 ? 'white' : dark, sill: trim, seed: i + 40 })
    for (const [f, y] of floors.entries()) {
      const o = { seed: i * 7 + f + 50, frame: (i + f) % 3 === 1 ? 'white' : dark }
      if (i === 2) {
        w.window({ ...o, x, y, w: 1.35, h: 2.3, panes: 'cross', sill: null })
        w.balcony({ x, y, w: 2.5, out: 0.95, style: 'iron', tone: trim })
      } else if (f < 2) tall(w, x, y, kit, o)
      else w.window({ ...o, x, y: y + 0.35, w: 1.35, h: 1.8, panes: 'cross', sill: trim })
    }
  }
  for (const [x, y] of [[3.1, 8.6], [12.4, 5.6]]) w.aircon({ x, y })
}
// Flat pillars where two houses meet, one on each side of the joint (guess).
// They also hide the end of a belt on the wall between the houses. kentron.js lets it
// stick out here, 3.4 m up, by 0.06 m and as far as 0.35 m into the lower house.
function joint(w, x, stone, foot) {
  w.pier({ x, w: 0.4, bottom: foot.top, top: w.height - 0.4, out: 0.13, cap: false, ...stone })
  w.box({ x, y: -0.4, w: 0.4, h: foot.top + 0.4, d: 0.15, tone: 'darkBasalt', faces: 'flrt', ...foot.look })
}
// The drive has old pillars of its own before the wall, 0.12 m deep with a cap at
// 4.1 m that reaches 0.24 m out. New ones stand around them, not wider than the wall.
function gatePillar(w, x) {
  const width = 0.36,
    u = x + (x ? -1 : 1) * (width / 2)
  w.box({ x: u, y: -0.3, w: width, h: 0.64, d: 0.2, tone: 'darkBasalt', kind: 'plaster', faces: 'flrt' })
  w.box({ x: u, y: 0.34, w: width, h: 3.7, d: 0.16, tone: tuff, kind: 'ashlar', course: 0.46, faces: 'flr' })
  w.box({ x: u, y: 4, w: width + 0.12, h: 0.4, d: 0.27, tone: trim, faces: 'flrtb' })
  w.box({ x: u, y: 4.4, w: width, h: 0.45, d: 0.16, tone: tuff, kind: 'ashlar', course: 0.46, faces: 'flrt' })
}
function afterDrive(w, kit) {
  facade22(w, [w.length / 2], 0, w.length, kit)
  // A beauty shop has its pin at this piece, but only the house is sure (Overture,
  // 2026). Door and window are a guess.
  w.display({ x: 1.75, w: 2, y: 0.36, h: 2.4, goods: 'salon' })
  w.door({ x: 3.62, w: 1.1, h: 2.4, style: 'glass', goods: 'salon', fanlight: 0.35 })
  w.sign({ x: 2.4, y: 3.06, w: 3.6, h: 0.54, text: 'ԳԵՂԵՑԿՈՒԹՅԱՆ ՍՐԱՀ', style: 'board', bg: 0x5e3442 })
  gatePillar(w, 0)
  joint(w, w.length - 0.2, { tone: tuff, course: 0.46 }, { top: 0.34, look: { kind: 'plaster' } })
}

function aboveDrive(kit) {
  // The old wall stays behind this one, and its window sills reach 0.28 m out of it.
  // The new glass has to lie in front of them.
  const out = 0.46,
    depth = 0.13,
    [a, b] = [drive.from, drive.to],
    l = Math.hypot(b[0] - a[0], b[1] - a[1])
  const move = ([x, z]) => [x - ((b[1] - a[1]) / l) * out, z + ((b[0] - a[0]) / l) * out]
  const w = kit.line(move(a), move(b), 17.1),
    x = l / 2,
    y = drive.top
  w.stone({ tone: tuff, course: 0.46, bottom: y })
  for (const [u, s] of [[0, -1], [l, 1]]) w.side(u, y, w.height, -out, 0, s, tuff, { kind: 'ashlar', course: 0.46 })
  w.box({ x, y, z: -out, w: l, h: 0.2, d: out + 0.08, tone: trim, faces: 'flrtb' })
  w.cornice({ h: 0.5, out: 0.2, tone: trim })
  for (const [f, v] of floors.entries()) w.window({ x, y: v + 0.4, w: 1.6, h: 1.8, depth, panes: 'cross', frame: f % 2 ? 'white' : dark, sill: trim, seed: f })
}

function cornerHouse(w, kit) {
  w.stone({ tone: pale, course: 0.44 })
  w.plinth({ tone: 'darkBasalt', top: 0.85, out: 0.08 })
  w.band({ y: 4.02, h: 0.2, out: 0.11, tone: trim })
  w.cornice({ h: 0.55, out: 0.6, tone: trim })
  const n = 7
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * w.length
    tall(w, x, 4.4, kit, { seed: i })
    w.window({ x, y: 7.75, w: 1.35, h: 1.85, panes: 'cross', frame: i % 3 ? dark : 'white', sill: trim, seed: i + 20 })
  }
  const shop = { frame: 'iron', y: 0.5, h: 2.5 }
  // Villeroy & Boch: door, board, hanging sign and the windows at 5.9 and 13.2 stand
  // where the picture has them. The window at 2.4 is outside of it, a guess.
  for (const [x, width, bays] of [[2.4, 2.4, 2], [5.9, 2.4, 2], [13.2, 1.9, 1]]) w.display({ ...shop, x, w: width, bays, goods: 'tableware' })
  w.door({ x: 10, w: 1.3, h: 2.4, style: 'glass', goods: 'tableware', fanlight: 0.5 })
  w.sign({ x: 11.7, y: 3.16, w: 4.4, h: 0.72, text: 'Villeroy & Boch', style: 'board', font: 'serif', bg: 0x1d2c4a })
  w.sign({ x: 8.75, y: 2.35, w: 0.7, h: 0.7, text: 'V&B', style: 'hanging', font: 'serif', bg: 0x1d2c4a })
  // okaidi, clothes for children, with its name over the glass door
  w.door({ x: 16.6, w: 1.5, h: 2.4, style: 'glass', goods: 'clothes', fanlight: 0.5 })
  w.sign({ x: 16.6, y: 3.16, w: 2.3, h: 0.72, text: 'okaidi', style: 'letters', fg: '#2f3640', lit: false })
  for (const x of [19.9, 23.3]) w.display({ ...shop, x, w: 2.3, bays: 2, goods: 'clothes' })
  w.window({ x: 26.9, y: 1.15, w: 0.7, h: 1.9, panes: 'one', frame: dark, sill: trim, goods: 'clothes' })
  const foot = { top: 0.85, look: { kind: 'rough', course: 0.5 } }
  for (const x of [0.2, w.length - 0.2]) joint(w, x, { tone: pale, course: 0.44 }, foot)
}
// The bank has the first eleven metres of number 20. Door, white letters, window,
// pale stone and dark foot are from the picture. What is above this ground floor has
// not been seen, so the house keeps its old look there.
function bankFront(kit) {
  // The old wall stays 0.22 m behind. Its first balcony hangs at 3.3 m.
  const out = 0.22,
    { left, right, to, top } = aeb,
    l = Math.hypot(right[0] - left[0], right[1] - left[1]),
    [dx, dz] = [(right[0] - left[0]) / l, (right[1] - left[1]) / l]
  const move = (x) => [left[0] + dx * x - dz * out, left[1] + dz * x + dx * out]
  const w = kit.line(move(0), move(to), top)
  w.stone({ tone: pale, course: 0.44 })
  w.plinth({ tone: 'darkBasalt', top: 0.85, out: 0.08 })
  for (const [x, s] of [[0, -1], [to, 1]]) {
    w.side(x, -0.3, 0.85, -out, 0, s, 'darkBasalt', { kind: 'rough', course: 0.5 })
    w.side(x, 0.85, top, -out, 0, s, pale, { kind: 'ashlar', course: 0.44 })
  }
  w.box({ x: to / 2, y: top - 0.22, z: -out, w: to, h: 0.22, d: out + 0.1, tone: trim, faces: 'flrtb' })
  w.door({ x: 4, w: 1.7, h: 2.35, depth: 0.15, y: 0.16, style: 'wood', surround: trim })
  for (const x of [1.65, 6.35]) w.sign({ x, y: 2, w: 1.5, h: 0.62, text: 'AEB', style: 'letters', fg: '#f5f1e8' })
  w.window({ x: 8, y: 1.15, w: 1.3, h: 1.75, depth: 0.15, panes: 'two', frame: dark, sill: trim, surround: trim, goods: 'bank' })
}

// Along the kerb: paving by the houses, a clipped hedge, a green bed with trees.
const verge = 4.9
function strip(w, from, to) {
  const x = (from + to) / 2
  w.hedge({ x, z: verge, w: to - from, d: 0.6, h: 0.7 })
  w.bed({ x, z: 7.7, w: to - from, d: 4, plants: 'grass', tone: 0x4f6b30 })
}
const crown = (w, x, z, h) => w.tree({ x, z, h, wide: 0.3, grate: false })
const grounds = {
  crossing(w, kit) {
    // The way from the crossing to the houses stays open between x -1 and 4.4.
    strip(w, 5, 13.4)
    crown(w, 6.6, 6.2, 12.5)
    crown(w, 12.1, 7.3, 11.5)
    for (const [x, z, r] of [[5.7, 8.9, 0.6], [8.6, 8.6, 0.5], [10.3, 9, 0.6]]) w.bush({ x, z, r })
    // A dark cast poster box with a cap, close to the house.
    w.advert({ x: 2.9, z: 6.4, text: 'ԹԱՏՐՈՆ', small: 'ամեն երեկո', bg: 'graphite' })
    w.box({ x: 2.9, y: 2.52, z: 6.2, w: 1.5, h: 0.14, d: 0.4, tone: 'graphite', kind: 'metal' })
    w.box({ x: 2.9, y: 2.66, z: 6.27, w: 1.1, h: 0.12, d: 0.26, tone: 'graphite', kind: 'metal', level: kit.levels.MIDDLE })
    w.advert({ x: 5.4, z: 10.6, turn: -8, text: 'ԵՐԵՎԱՆ', small: 'իմ քաղաք' })
    for (const [x, z, r] of [[-1.9, 8.6, 0.55], [-2.6, 7.4, 0.45], [-5.4, 8.9, 0.5]]) w.bush({ x, z, r })
    billboard(w, -3.7, 8.75, kit)
  },
  hedge(w) {
    for (const [from, to] of [[15.4, 27.6], [29.6, 42.4]]) strip(w, from, to)
    // Guess: the same trees on to the drive.
    for (const [x, h] of [[18.4, 12], [24.9, 11.5], [31.3, 12.5], [37.8, 11.8]]) crown(w, x, 7.2, h)
  },
  low(w) {
    // Guess: the hedge goes on, open in front of the second shop.
    for (const [from, to] of [[1.2, 15.4], [17.8, 27.4]]) strip(w, from, to)
    for (const [x, h] of [[4.1, 12], [14.6, 11.5], [21.6, 12.2]]) crown(w, x, 7.2, h)
    // The old bench before the bank stood half in the cleared strip.
    w.bench({ x: 31.4, z: 5.7 })
  },
}
// The large picture on a turned column at the corner. Its poster is our own.
function billboard(w, x, z, { levels }) {
  const s = w.spot(x, z, -14)
  s.solid({ w: 1, d: 1, h: 2.2, name: 'billboard' })
  s.post({ r: 0.78, h: 0.32, sides: 10, tone: 'granite', kind: 'plaster' })
  s.disc({ y: 0.32, r: 0.78, sides: 10, tone: 0x4a3a2a, level: levels.MIDDLE })
  let y = 0.2
  for (const [r, top, h] of [[0.3, 0.24, 0.35], [0.17, 0.25, 0.4], [0.25, 0.15, 0.55], [0.19, 0.19, 0.12], [0.14, 0.14, 0.6]]) {
    s.post({ y, r, top, h, sides: 8, tone: 'bronze', kind: 'metal' })
    y += h
  }
  s.box({ y, z: -0.14, w: 2.4, h: 2.8, d: 0.28, tone: 0xa88f55, kind: 'metal', faces: 'flrtbk' })
  for (const turn of [0, 180]) {
    const p = (u, v) => [u, v, 0.15]
    s.spot(0, 0, turn).words([p(-1.08, y + 0.12), p(1.08, y + 0.12), p(1.08, y + 2.68), p(-1.08, y + 2.68)], { text: 'ԱԲՈՎՅԱՆ\nփողոց', bg: 'cream', fg: '#5f2229', font: 'poster', w: 2.16, h: 2.56, lit: true })
  }
}
