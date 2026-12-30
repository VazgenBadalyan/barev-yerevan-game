// The trains of the Yerevan metro and their paint. Every train is the same body in other
// colours: a sheet of pictures (front, doors, numbers, sign) and a long picture that runs
// along the sides and the roof. All of it is painted here, nothing is a photo.
import { dice, painted } from './outingKit.js'
import { doorPicture } from './metroTrainOutside.js'
import { cells, domePicture, facePicture, numberStep, signStep } from './metroTrainFace.js'
import { metroLogo } from './metroPosters.js'
import { roofEdge } from './metroTrainShapes.js'

const { PI, min, max, sin, cos, sqrt } = Math
const armenian = '"Noto Sans Armenian","Inter",sans-serif', plain = '"Inter","Arial",sans-serif'
const cream = '#ece7d8', orange = '#f48428', grey = '#7b7c76'

// cars: which car stands where. ends: 'front' has a cab, 'plain' looks at the next car.
// often: how many of ten trains on the main line look like this.
const two = [['front', 'plain'], ['plain', 'front']], three = [['front', 'plain'], ['plain', 'plain'], ['plain', 'front']]
const orangeSlots = { frame: 0xd4d1c4, strip: 0xe4dfcc, door: 0xb8641c, roof: 0x6f5b4c, cap: 0x3f342c, ledge: 0x3b3633, post: 0xf48428, film: 0xb7a04a }
const orangeSide = [[0.18, 0.42, cream], [0.42, 0.75, orange], [0.75, 1.0, cream], [roofEdge, roofEdge + 0.17, orange]]
export const liveries = {
  // The usual train: grey sides, cream and orange belt, orange doors, black front.
  orange: { cars: two, front: 'straight', inside: 'orange', often: 3, numbers: ['0101', '0102'], route: '21', base: grey, belt: orangeSide, roof: '#6d5a4c', door: orange, slots: orangeSlots, face: 'whiskers' },
  orange3: { cars: three, front: 'straight', inside: 'poles', often: 3, numbers: ['0110', '9924', '0111'], route: '82', base: grey, belt: orangeSide, roof: '#75655a', door: orange, slots: orangeSlots, face: 'whiskers' },
  // The original colours, restored in December 2022.
  sky: {
    cars: three, front: 'classic', inside: 'orange', often: 1, numbers: ['0341', '0910', '0342'], base: '#1a78c0', belt: [[0.89, 1.0, '#e2d9b8']], roof: '#76838a', door: '#1872b6', doorArt: 'v', face: 'classic', ribs: '#5fa9d0',
    slots: { frame: 0x8f8a7c, strip: 0x1a78c0, door: 0x18649e, roof: 0x76838a, cap: 0x566770, ledge: 0x1b1f24, post: 0x1a74ba, film: 0xb7a04a },
  },
  lime: {
    cars: two, front: 'bow', inside: 'green', often: 1, numbers: ['8788', '8789'], base: '#2e2f2d', belt: [[0.34, 0.52, '#e6e4d8'], [0.52, 0.84, '#8cc63f'], [0.84, 1.0, '#e6e4d8'], [roofEdge, roofEdge + 0.17, '#8cc63f']], roof: '#5d554c', door: '#8cc63f', face: 'bow', bow: ['#8cc63f', '#e6e4d8'],
    slots: { frame: 0x8f918c, strip: 0x8cc63f, door: 0x639700, roof: 0x5f564c, cap: 0x35312c, ledge: 0x1b1c1d, post: 0x8cc63f, film: 0x8d9a86 },
  },
  blue: {
    cars: three, front: 'framed', inside: 'blue', often: 1, numbers: ['8785', '8032', '8786'], route: '11', base: '#0d4a98', belt: [[0.1, 0.13, '#e8e8e4'], [0.9, 1.0, '#e8e8e4']], roof: '#565a5e', door: '#0d4a98', face: 'framed',
    slots: { frame: 0xb9bcba, strip: 0x0d4a98, door: 0x173f7c, roof: 0x5a5d60, cap: 0x3a3c3f, ledge: 0x17191d, post: 0x0d4a98, film: 0x8896a0 },
  },
  // "2800": the steps of a carpet along a white belt.
  carpet: {
    cars: two, front: 'straight', inside: 'painted', often: 1, numbers: ['0103', '0104'], route: '04', base: '#77746c', belt: [[0.1, 1.0, '#ece8dc'], [roofEdge, roofEdge + 0.13, '#e8dcb4']], carpet: true, ribs: '#cfcabc', roof: '#6d5d58', door: '#d34a22', doorArt: 'carpet', face: 'whiskers',
    slots: { ...orangeSlots, strip: 0xd34a22, door: 0xa03a22, post: 0xd9581f },
  },
  // The single car between Shengavit and Charbakh. A cab at both ends.
  shuttle: {
    cars: [['front', 'front']], front: 'bow', inside: 'blue', often: 0, numbers: ['0112'], base: '#76c50a', belt: [[-0.3, 0.12, '#76c50a'], [0.12, 0.84, '#0f4a99'], [0.84, 1.0, '#e6e0d0'], [1.0, 1.86, '#76c50a'], [1.86, roofEdge, '#e6e0d0'], [roofEdge, roofEdge + 0.24, '#0f4a99']], roof: '#4e5a66', door: '#76c50a', doorArt: 'half', face: 'bow', bow: ['#0f4a99', '#e6e0d0'],
    slots: { frame: 0xd4d1c4, strip: 0xe6e0d0, door: 0x173f7c, roof: 0x4e5a66, cap: 0x35404c, ledge: 0x17191d, post: 0x0f4a99, film: 0x8896a0 },
  },
}

// ------------------------------------------------------------------ the long picture
// Across: the outline of the body from its lower edge to the middle of the roof.
export function longPicture(about) {
  const W = 1024, H = 512, roll = dice(7), X = (s) => ((s + 0.3) / 3.9) * W
  const map = painted(W, H, (g) => {
    g.fillStyle = about.base
    g.fillRect(0, 0, W, H)
    for (const [a, b, c] of about.belt) {
      g.fillStyle = c
      g.fillRect(X(a), 0, X(b) - X(a), H)
    }
    if (about.carpet) steppedCarpet(g, X, H)
    // The roof: old paint, rust where the seams are, soot in the middle.
    const edge = X(roofEdge + 0.17)
    g.fillStyle = about.roof
    g.fillRect(edge + (about.base === '#76c50a' ? 18 : 0), 0, W, H)
    for (let i = 0; i < 260; i++) {
      const x = edge + 6 + roll() * (W - edge), y = roll() * H, r = 6 + roll() * 34
      g.fillStyle = `rgba(${roll() > 0.55 ? '58,38,26' : roll() > 0.4 ? '150,132,114' : '30,24,20'},${0.03 + roll() * 0.07})`
      for (const dy of [-H, 0, H]) {
        g.beginPath()
        g.ellipse(x, y + dy, r * 0.7, r * (1 + roll()), 0, 0, 7)
        g.fill()
      }
    }
    // Rain has drawn lines down the sides, soot sits under the ribs.
    for (let i = 0; i < 380; i++) {
      const y = roll() * H, x1 = X([0.9, 1.19, 1.42, 1.65, 1.94, 1.94][(roll() * 6) | 0]), l = (0.1 + roll() * 0.9) * 130
      const s = g.createLinearGradient(x1, 0, x1 - l, 0)
      s.addColorStop(0, `rgba(30,22,16,${0.04 + roll() * 0.09})`)
      s.addColorStop(1, 'rgba(30,22,16,0)')
      g.fillStyle = s
      g.fillRect(x1 - l, y, l, 0.7 + roll() * 2.2)
    }
    for (const y of [0.17, 0.4, 0.635, 1.19, 1.42, 1.65]) {
      if (about.ribs) {
        g.fillStyle = about.ribs
        g.fillRect(X(y + 0.004), 0, 7, H)
      }
      g.fillStyle = 'rgba(20,14,10,.16)'
      g.fillRect(X(y) - 5, 0, 5, H)
    }
    // Worn spots down to the primer.
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(${roll() > 0.5 ? '120,104,90' : '60,44,34'},${0.25 + roll() * 0.3})`
      g.fillRect(X(-0.15 + roll() * 1.2), roll() * H, 1 + roll() * 3, 1 + roll() * 5)
    }
  })
  map.name = 'train long'
  return map
}
// The carpet of the "2800" train: beside every door stepped arrows, between them a small
// star. The doors are at the middle of the picture, the windows at its ends.
function steppedCarpet(g, X, H) {
  const m = H / 4.6, bar = (y0, y1, far, c, near = 0.66) => {
    g.fillStyle = c
    for (const e of [-1, 1]) g.fillRect(X(y0), e > 0 ? H / 2 + near * m : H / 2 - far * m, X(y1) - X(y0), (far - near) * m)
  }
  const rows = [[0.16, 0.3, 0.86], [0.3, 0.42, 1.06], [0.42, 0.62, 1.34], [0.62, 0.74, 1.06], [0.74, 0.88, 0.86]]
  for (const [a, b, far] of rows) bar(a - 0.035, b + 0.035, far + 0.075, '#4c4742')
  for (const [a, b, far] of rows) bar(a - 0.022, b + 0.022, far + 0.062, '#ece8dc')
  for (const [a, b, far] of rows) bar(a, b, far, '#d34a22')
  for (const [a, b, far] of rows.slice(1, 4)) bar(a + 0.03, b - 0.03, far - 0.24, '#e9b23c')
  const step = 0.05
  for (let i = -3; i <= 3; i++) for (const c of [0, H]) {
    const w = (4 - Math.abs(i)) * step * m
    g.fillStyle = Math.abs(i) > 1 ? '#d9a63c' : '#c9862c'
    g.fillRect(X(0.52 + (i - 0.5) * step), c - w, X(step) - X(0) + 0.5, 2 * w)
  }
}

// ------------------------------------------------------------------ the sheet
export function liverySheet(about) {
  const S = 1024, map = painted(S, S, (g) => {
    // Between the pictures the sheet stays empty, or signs would get a white rim.
    // A frame with its own metres: x to the right, y upwards.
    const within = (r, w, y0, y1, draw) => {
      const x = r.u0 * S, y = (1 - r.v1) * S, W = (r.u1 - r.u0) * S, H = (r.v1 - r.v0) * S
      g.save()
      g.beginPath()
      g.rect(x - 6, y - 6, W + 12, H + 12)
      g.clip()
      g.translate(x, y + H)
      g.scale(W / w, -H / (y1 - y0))
      g.translate(0, -y0)
      draw(g)
      g.restore()
    }
    within(facePicture, facePicture.q, facePicture.y0, facePicture.y1, () => paintFace(g, about))
    within(domePicture, 1, 0, 1, () => {
      // u: from the middle of the roof to its edge, v: from the roof down to the front.
      fill(g, about.face === 'classic' ? '#565a58' : about.face === 'bow' && about.front === 'bow' ? '#33302e' : '#4b4744', [[-0.1, -0.1], [1.1, -0.1], [1.1, 1.1], [-0.1, 1.1]])
      fill(g, about.roof, [[-0.1, -0.1], [1.1, -0.1], [1.1, 0.03], [-0.1, 0.03]])
      if (about.face !== 'classic') fill(g, about.face === 'framed' ? '#e8e8e4' : hex(about.slots.post), [[0.955, -0.1], [0.9, 0.35], [0.72, 1.1], [1.1, 1.1], [1.1, -0.1]])
      if (about.face === 'framed') fill(g, hex(about.slots.post), [[0.97, -0.1], [0.95, 0.4], [0.82, 1.1], [1.1, 1.1], [1.1, -0.1]])
    })
    within(doorPicture, doorPicture.w, doorPicture.y0, doorPicture.y1, () => paintDoor(g, about))
    const cell = (c, draw, clear = true) => {
      const x = c.u0 * S, y = (1 - c.v1) * S, W = (c.u1 - c.u0) * S, H = (c.v1 - c.v0) * S
      g.save()
      g.beginPath()
      g.rect(x, y, W, H)
      g.clip()
      if (clear) g.clearRect(x, y, W, H)
      g.translate(x, y)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw(W, H)
      g.restore()
    }
    const light = { framed: '#e9ebec', classic: '#dfe6ea' }[about.face] ?? '#b9b8b0'
    about.numbers.forEach((number, i) => {
      for (const [c, tint] of [[cells.number, light], [cells.small, about.face === 'whiskers' ? '#e87420' : light]]) cell({ ...c, u0: c.u0 + i * numberStep, u1: c.u1 + i * numberStep }, (W, H) => stencil(g, number, W, H, tint))
    })
    cell(cells.lion, (W, H) => lion(g, W, H))
    cell(cells.logo, (W, H) => {
      if (about.face === 'framed') {
        g.fillStyle = '#2f3fae'
        g.beginPath()
        g.ellipse(W / 2, H / 2, W * 0.49, H * 0.49, 0, 0, 7)
        g.fill()
        metroLogo(g, W / 2, H / 2, W * 0.66, '#f2f3f4')
      } else if (about.face === 'bow') metroLogo(g, W / 2, H / 2, W * 0.94, '#c9cbcc')
    })
    cell(cells.route, (W, H) => {
      const text = about.route ?? ''
      ;[...text].forEach((d, i) => segments(g, d, W * (0.06 + i * 0.5), H * 0.08, W * 0.38, H * 0.84))
    })
    cell(cells.plate, (W, H) => {
      const night = about.front === 'bow'
      g.fillStyle = night ? '#2b5f9e' : '#ece9de'
      g.beginPath()
      g.roundRect(1, 1, W - 2, H - 2, night ? 4 : H / 2)
      g.fill()
      g.font = `700 ${H * 0.66}px ${armenian}`
      g.fillStyle = night ? '#f0f2f4' : '#1e2f55'
      g.letterSpacing = H * 0.08 + 'px'
      g.fillText('ՉԱՐԲԱԽ', W / 2 + H * 0.04, H * 0.54, W * 0.9)
      g.letterSpacing = '0px'
    })
    ;[['ԵՐԵՎԱՆ', 'ՄԵՏՐՈ'], ['ՄԵՏՐՈ', 'ԵՐԵՎԱՆ'], 'Metro Yerevan'].forEach((text, i) => {
      const c = cells.sign
      cell({ u0: c.u0, u1: c.u1, v0: c.v0 - i * signStep, v1: c.v1 - i * signStep }, (W, H) => dotSign(g, text, W, H), false)
    })
  }, { repeat: false })
  map.premultiplyAlpha = true
  map.name = 'train sheet'
  return map
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0')
const fill = (g, colour, pts) => {
  g.fillStyle = colour
  g.beginPath()
  for (const [x, y] of pts) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
// A band between two curves lower(q) and upper(q).
const sweep = (g, colour, q0, q1, lower, upper, n = 40) => {
  const at = (i) => q0 + ((q1 - q0) * i) / n, pts = []
  for (let i = 0; i <= n; i++) pts.push([at(i), lower(at(i))])
  for (let i = n; i >= 0; i--) pts.push([at(i), upper(at(i))])
  fill(g, colour, pts)
}
const soft = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// From the middle of the front (q 0) round the corner (1.13 to 1.53) back to the first door.
function paintFace(g, about) {
  const box = (q0, y0, q1, y1, c) => fill(g, c, [[q0, y0], [q1, y0], [q1, y1], [q0, y1]]), white = about.bow?.[1] ?? '#e8e8e4', post = hex(about.slots.post)
  const door = (c) => box(1.69, -0.02, 2.34, 1.93, c)
  box(-0.1, -0.5, 3.2, 2.6, about.base)
  for (const [a, b, c] of about.belt) box(-0.1, a, 3.2, min(b, 2.6), c)
  if (about.face === 'whiskers') {
    // Orange posts; the cream lines of the belt swing down over them into the front.
    box(-0.1, 0.1, 1.62, 2.6, post)
    box(1.62, 1.0, 1.7, roofEdge, about.base)
    const mix = (q) => soft(1.05, 1.62, q)
    sweep(g, cream, 1.05, 1.62, (q) => 0.655 + 0.095 * mix(q), (q) => 0.79 + 0.21 * mix(q) ** 1.6)
    sweep(g, cream, -0.1, 1.62, (q) => 0.105 + 0.075 * soft(0.5, 1.5, q), (q) => 0.4 + 0.02 * mix(q))
    fill(g, post, [[0.55, 0.36], [0.9, 0.4], [0.46, 0.105], [0.37, 0.1]])
    // Below the thin orange line the apron is grey.
    sweep(g, post, -0.1, 1.62, (q) => 0.05 + 0.05 * soft(0.5, 1.5, q), (q) => 0.105 + 0.075 * soft(0.5, 1.5, q))
    sweep(g, '#96958c', -0.1, 1.62, () => -0.5, (q) => 0.05 + 0.05 * soft(0.5, 1.5, q))
    sweep(g, '#18191c', -0.1, 1.1, (q) => 0.3 + 0.1 * (max(0, q) / 1.1) ** 2.4, () => 2.6)
    sweep(g, '#18191c', 1.09, 1.115, () => 0.46, () => 2.6)
    door(about.door)
  } else if (about.face === 'framed') {
    box(-0.1, -0.5, 1.62, 2.6, post)
    sweep(g, white, -0.1, 1.2, (q) => 0.2 + 0.11 * (max(0, q) / 1.1) ** 3, () => 2.6)
    sweep(g, '#15171b', -0.1, 1.11, (q) => 0.26 + 0.13 * (max(0, q) / 1.1) ** 2.4, () => 2.6)
    sweep(g, white, -0.1, 1.62, (q) => 0.075 + 0.025 * soft(0.6, 1.5, q), (q) => 0.105 + 0.025 * soft(0.6, 1.5, q))
    box(-0.1, -0.5, 1.62, 0.07, '#20242c')
    door(about.door)
  } else if (about.face === 'bow') {
    const [line, second] = about.bow, dark = '#17181a', edge = (y, wide, low) => (y > 1.05 ? wide : wide * sqrt(max(0, 1 - ((1.05 - y) / (1.05 - low)) ** 2)))
    // The belt bends down and forwards and meets the bow.
    if (about.doorArt !== 'half') {
      box(-0.1, -0.5, 1.68, roofEdge, about.base)
      const down = (q) => 0.62 * soft(1.68, 0.6, q) ** 1.2
      for (const [a, b, c] of about.belt.slice(0, 3)) sweep(g, c, 0, 1.72, (q) => a - down(q) * (0.55 + 0.3 * b), (q) => b - down(q) * (0.85 + 0.2 * b))
    } else {
      sweep(g, '#0f4a99', -0.1, 1.7, () => 0.1, () => 2.6)
      sweep(g, '#76c50a', -0.1, 1.7, (q) => -0.16 + 0.06 * soft(0.6, 1.5, q), (q) => -0.06 + 0.18 * soft(0.4, 1.6, q))
      sweep(g, '#12305c', -0.1, 1.7, () => -0.5, (q) => -0.16 + 0.06 * soft(0.6, 1.5, q))
      // The cream line of the roof edge swings down over the post to the lamps and takes the
      // line of the belt along; behind it the sides are lime.
      const swing = (y) => 1.19 + 0.45 * soft(0.2, 1.95, y), ys = Array.from({ length: 25 }, (_, i) => 0.3 + i * 0.0695)
      fill(g, '#76c50a', [...ys.filter((y) => y > 0.95 && y < 1.9).map((y) => [swing(y) + 0.05, y]), [1.76, 1.9], [1.76, 0.95]])
      box(swing(0.9), 0.84, 1.76, 1.0, second)
      box(swing(1.9), 1.86, 1.76, roofEdge, second)
      fill(g, second, [...ys.map((y) => [swing(y) - 0.045, y]), ...[...ys].reverse().map((y) => [swing(y) + 0.055, y])])
    }
    const ring = (c, wide, low, top = 2.6) => {
      const pts = []
      for (let i = 0; i <= 60; i++) {
        const y = low + (1.05 - low) * (1 - cos((i / 60) * PI * 0.5))
        pts.push([edge(y, wide, low), y])
      }
      fill(g, c, [[-0.2, low], ...pts, [wide, top], [-0.2, top]])
    }
    if (about.doorArt !== 'half') {
      ring(second, 1.3, -0.085, 1.2)
      ring(line, 1.235, -0.045)
      // Up at the roof the bow grows as wide as the post.
      sweep(g, line, 1.1, 1.7, (q) => 1.2 + 0.75 * soft(1.2, 1.62, q), () => 2.6)
    } else ring(line, 1.25, -0.03)
    ring(dark, 1.105, 0.045)
    door(about.doorArt === 'half' ? about.base : about.door)
    if (about.doorArt === 'half') {
      box(1.69, -0.02, 2.34, 0.1, '#76c50a')
      box(1.69, 0.12, 2.34, 0.84, '#0f4a99')
      box(1.69, 0.84, 2.34, 0.93, '#e6e0d0')
    }
  } else {
    // The original: blue, black fields with round corners.
    box(-0.1, 1.0, 1.7, 2.6, about.base)
    box(-0.1, -0.5, 1.6, 1.0, about.base)
    box(1.2, 0.89, 1.72, 1.0, about.belt[0][2])
    sweep(g, '#15181f', -0.1, 1.2, (q) => 0.335 + (q > 1.05 ? 0.12 * ((q - 1.05) / 0.15) ** 2 : 0), () => 2.6)
    sweep(g, '#8a897f', 1.18, 1.62, () => roofEdge - 0.03, () => 2.6)
  }
  // Dirt from the rails.
  const s = g.createLinearGradient(0, -0.4, 0, 0.12)
  s.addColorStop(0, 'rgba(46,34,25,.55)')
  s.addColorStop(0.4, 'rgba(46,34,25,.22)')
  s.addColorStop(1, 'rgba(46,34,25,0)')
  g.fillStyle = s
  g.fillRect(-0.1, -0.5, 3.3, 0.7)
}
function paintDoor(g, about) {
  const box = (x0, y0, x1, y1, c) => fill(g, c, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])
  box(-0.1, -0.2, 1.6, 2.1, about.door)
  if (about.doorArt === 'v') {
    // The white V of the first years: it grows out of the belt and meets low in the middle.
    const c = '#e2d9b8', m = 0.72
    for (const e of [-1, 1]) {
      fill(g, '#c98a3a', [[m + e * 0.72, 0.985], [m + e * 0.69, 0.985], [m + e * 0.012, 0.26], [m + e * 0.012, 0.13], [m + e * 0.72, 0.9]])
      fill(g, c, [[m + e * 0.72, 0.975], [m + e * 0.7, 0.975], [m + e * 0.012, 0.245], [m + e * 0.012, 0.145], [m + e * 0.72, 0.912]])
    }
  } else if (about.doorArt === 'carpet') {
    // Yellow steps grow from the middle of both leaves towards the arrows on the wall.
    for (const [a, b, w] of [[0.06, 0.2, 0.16], [0.2, 0.32, 0.34], [0.32, 0.68, 0.56], [0.68, 0.8, 0.34], [0.8, 0.94, 0.16]]) {
      box(0.72 - w - 0.02, a - 0.02, 0.72 + w + 0.02, b + 0.02, '#8f2f17')
      box(0.72 - w, a, 0.72 + w, b, '#edb840')
    }
  } else if (about.doorArt === 'half') {
    box(-0.1, -0.2, 1.6, 0.12, '#76c50a')
    box(-0.1, 0.12, 1.6, 0.84, '#0f4a99')
    box(-0.1, 0.84, 1.6, 0.96, '#e6e0d0')
  }
  // Hands and shoes leave their marks.
  const s = g.createLinearGradient(0, 0, 0, 0.5)
  s.addColorStop(0, 'rgba(40,28,18,.26)')
  s.addColorStop(1, 'rgba(40,28,18,0)')
  g.fillStyle = s
  g.fillRect(-0.1, -0.2, 1.7, 0.7)
  const hands = g.createLinearGradient(0.5, 0, 0.94, 0)
  hands.addColorStop(0, 'rgba(60,34,14,0)')
  hands.addColorStop(0.5, 'rgba(60,34,14,.16)')
  hands.addColorStop(1, 'rgba(60,34,14,0)')
  g.fillStyle = hands
  g.fillRect(0.5, -0.1, 0.44, 2.1)
}

// ------------------------------------------------------------------ letters and signs
function stencil(g, text, W, H, colour) {
  g.font = `700 ${H * 1.12}px ${plain}`
  g.fillStyle = colour
  g.letterSpacing = H * 0.06 + 'px'
  g.save()
  g.translate(W / 2, H * 0.55)
  g.scale(0.82, 1)
  g.fillText(text, 0, 0)
  // The bridges of the stencil.
  g.globalCompositeOperation = 'destination-out'
  g.fillRect(-W, -H * 0.02, 0, 0)
  const step = g.measureText(text).width / text.length
  for (let i = 0; i < text.length; i++) if (text[i] !== '1' && text[i] !== '7') g.fillRect((i + 0.5 - text.length / 2) * step - H * 0.035, -H, H * 0.07, 2 * H)
  g.restore()
  g.letterSpacing = '0px'
}
// Two digits made of seven strokes, the dark strokes stay faintly visible.
const strokes = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }
function segments(g, digit, x, y, w, h) {
  const t = w * 0.29, bars = { a: [0, 0, w, t], d: [0, h - t, w, t], g: [0, h / 2 - t / 2, w, t], f: [0, 0, t, h / 2], b: [w - t, 0, t, h / 2], e: [0, h / 2, t, h / 2], c: [w - t, h / 2, t, h / 2] }
  for (const [k, [i, j, a, b]] of Object.entries(bars)) {
    if (!strokes[digit]?.includes(k)) continue
    g.fillStyle = '#eef6ff'
    g.fillRect(x + i + 1, y + j + 1, a - 2, b - 2)
  }
}
// Letters of light, ten dots high, copied by eye from the signs of the trains.
const dots = {
  Ե: ['##.....', '##.....', '##.....', '##.....', '######.', '######.', '##.....', '##.....', '#######', '.######'],
  Ր: ['.#####.', '#######', '##...##', '##...##', '##...##', '##.....', '##.....', '##.....', '##.....', '##.....'],
  Վ: ['##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '#######.', '.######.', '.....##.', '.....###', '.....###'],
  Ա: ['##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '##...##.', '########', '.####.##'],
  Ն: ['###.....', '###.....', '.##.....', '.##.....', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.######.', '..####..'],
  Մ: ['###..##.', '###..##.', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.##..##.', '.#######', '..######'],
  Տ: ['.#####.', '#######', '##...##', '##.....', '#####..', '..#####', '.....##', '##...##', '#######', '.#####.'],
  Ո: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##'],
}
function dotSign(g, text, W, H) {
  g.fillStyle = '#0c0e10'
  g.fillRect(0, 0, W, H)
  const s = H / 16, put = (i, j) => {
    g.fillRect(i * s + s * 0.08, j * s + s * 0.08, s * 0.84, s * 0.84)
  }
  g.fillStyle = '#d3fff4'
  if (Array.isArray(text)) {
    const wide = (word) => [...word].reduce((n, c) => n + dots[c][0].length + 2, -2), all = wide(text[0]) + 6 + wide(text[1])
    let x = (W / s - all) / 2
    for (const word of text) {
      for (const c of word) {
        dots[c].forEach((row, j) => [...row].forEach((q, i) => q === '#' && put(x + i, j + 3)))
        x += dots[c][0].length + 2
      }
      x += 4
    }
    return
  }
  // Latin letters: set small, then every dot that is mostly covered lights up.
  const c = document.createElement('canvas'), n = c.width = 110, m = c.height = 16, o = c.getContext('2d', { willReadFrequently: true })
  o.font = `700 13px ${plain}`
  o.textAlign = 'center'
  o.fillText(text, n / 2, 12.5)
  const a = o.getImageData(0, 0, n, m).data, x0 = (W / s - n) / 2
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (a[(j * n + i) * 4 + 3] > 120) put(x0 + i, j)
}
// The striding lion of the city with its crown, and the year of the birthday.
function lion(g, W, H) {
  g.fillStyle = g.strokeStyle = '#eef0f0'
  const s = W / 100
  g.save()
  g.scale(s, s)
  g.beginPath()
  g.moveTo(30, 40)
  g.bezierCurveTo(28, 32, 36, 27, 43, 30)
  g.bezierCurveTo(50, 31, 54, 38, 58, 40)
  g.bezierCurveTo(68, 41, 78, 40, 84, 46)
  g.bezierCurveTo(88, 52, 84, 58, 88, 66)
  g.lineTo(93, 82)
  g.lineTo(82, 82)
  g.bezierCurveTo(80, 74, 74, 70, 72, 65)
  g.lineTo(66, 72)
  g.lineTo(69, 82)
  g.lineTo(58, 82)
  g.bezierCurveTo(58, 72, 58, 68, 60, 63)
  g.bezierCurveTo(54, 65, 48, 65, 44, 63)
  g.lineTo(40, 82)
  g.lineTo(28, 82)
  g.lineTo(34, 62)
  g.bezierCurveTo(30, 60, 26, 62, 20, 60)
  g.lineTo(12, 66)
  g.lineTo(9, 60)
  g.bezierCurveTo(14, 54, 22, 54, 29, 52)
  g.bezierCurveTo(26, 48, 26, 44, 30, 40)
  g.fill()
  // Tail, crown, sceptre.
  g.lineWidth = 3.4
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(83, 47)
  g.bezierCurveTo(96, 46, 95, 33, 84, 34)
  g.lineTo(66, 34)
  g.stroke()
  fill(g, '#eef0f0', [[32, 25], [30, 12], [35, 18], [39, 6], [43, 18], [48, 12], [47, 26]])
  g.fillRect(9, 34, 3.4, 26)
  g.beginPath()
  g.ellipse(10.7, 31, 3.4, 5, 0, 0, 7)
  g.fill()
  g.font = `700 21px ${plain}`
  g.save()
  g.translate(50, 96)
  g.scale(1.55, 1)
  g.fillText('2800', 0, 0)
  g.restore()
  g.font = `700 13px ${armenian}`
  g.letterSpacing = '2px'
  g.fillText('ԵՐԵՎԱՆ', 51, 113, 96)
  g.letterSpacing = '0px'
  g.restore()
}
