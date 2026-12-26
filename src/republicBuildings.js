import { winterSquare } from './winterSquare.js'
import { buildSquarePatio } from './squarePatio.js'
import { galleryCrown, galleryId } from './galleryCrown.js'
import { museumRear } from './aramStreet.js'
import { amiryanReturn } from './amiryanSquare.js'
import { evening } from './squareShow.js'
import * as T from 'three'
import { scene, phone, mesh, flat, label, paint, PI, TAU, mat, cyl, box, std } from './engine.js'
import { streets } from './streets.js'
import { plazaPoint, facades } from './republicPlan.js'
import { entranceSteps, front, treads } from './gallerySteps.js'
import { Stone, masonry } from './stonework.js'

function clockFace() {
  const dial = paint(768, 768, (c) => {
    c.translate(384, 384)
    for (const [r, col] of [
      [384, '#47382d'],
      [374, '#bd915f'],
      [364, '#204150'],
      [351, '#a9d4db'],
      [310, '#9cc6cd'],
    ]) {
      c.fillStyle = col
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.fill()
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = '#233d47'
      c.fillRect(i % 5 ? -2 : -5, -348, i % 5 ? 4 : 10, i % 5 ? 15 : 29)
      c.rotate(TAU / 60)
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 68px Georgia'
    for (let i = 1; i <= 12; i++)
      c.fillText(String(i), Math.sin((i * PI) / 6) * 273, -Math.cos((i * PI) / 6) * 273)
    c.fillStyle = '#18383e'
    c.beginPath()
    c.arc(0, 0, 26, 0, TAU)
    c.fill()
  })
  return flat(0xffffff, { map: dial })
}
function clockTower(b, tickers) {
  // The gateway is centred on the service drive underneath Government House.
  const x = 85.3,
    z = -71.65,
    a = PI / 2 + 0.06
  const dial = clockFace()
  for (let j = 0; j < 4; j++) {
    const f = b.frame(x, z, a + (j * PI) / 2).shift(0, 6.9)
    const w = 13.8
    if (j % 2 === 0) {
      f.arch(0, 6, 3.75, 0, 12, w, 6.91, 'pass')
      f.panel(0, 12, 22.9, 0, w)
    } else {
      f.panel(0, 0, 22.9, 0, w)
      for (const k of [-1, 1])
        for (const y of [2, 6.5, 11.4]) f.window(k * 3.8, y, y + 2.86, 1.54, 0.05, k + y)
    }
    f.cornice(w, 23.2, 0.91, 0xb58b72)
    for (const k of [-1, 1]) {
      f.box(0x9f7058, 6.71 * k, 11.46, 0.048, 0.35, 22.92, 0.25)
      f.window(4.3 * k, 11.8, 14.6, 1.28)
      f.panel(4.3 * k, 14.72, 15.27, 0.19, 1.63, 0xffddbf, 3)
      f.panel(6.25 * k, 1.12, 22.71, 0.081, 0.23, 0xf3cbb1, 2)
    }
    if (j === 0 || j === 3) {
      const [X, Z] = f.point(0, 0.15)
      const face = mesh(new T.CircleGeometry(2.64, 72), dial, X, 18.64, Z, false)
      face.rotation.y = f.yaw
      for (const [w, h, period] of [
        [0.125, 1.44, 720],
        [0.077, 2.07, 60],
      ]) {
        const hand = mesh(
          new T.BoxGeometry(w, h, 0.056).translate(0, h * 0.38, 0.09),
          mat.dark,
          0,
          0,
          0,
          false,
          face,
        )
        tickers.push({ hand, period })
      }
    } else f.panel(0, 16.5, 20.1, 0.03, 3.6, 0xbda891, 3)
    const lantern = f.shift(0, -0.78)
    lantern.panel(0, 23.4, 29.3, -0.8, 12.8, 0x554436)
    for (let k = -2; k <= 2; k++) {
      lantern.pillar(k * 2.65, 0.07, 23.5, 29.15, 0.468, 0xba8067)
      if (k < 2) lantern.window(k * 2.65 + 1.325, 24, 28.9, 1.5, -0.73, k, false)
    }
    lantern.cornice(12.7, 29.5, 1.48, 0xbd8d72)
  }
  const top = b.frame(x, z, a)
  top.box(0x624840, 0, 30.12, 0, 14, 0.43, 14)
  top.box(0x382922, 0, 30.52, 0, 12.6, 0.36, 12.6)
  const [X, Z] = top.point(0, 0)
  cyl(0x433c34, X, 35.5, Z, 0.075, 10)
}
function flyingFlag(b) {
  const pole = b.frame(85.3, -71.65).point(0, 0)
  const geo = new T.PlaneGeometry(4.6, 2.31, 22, 6)
  geo.translate(2.3, 0, 0)
  const attribute = geo.attributes.position
  const flag = mesh(
    geo,
    flat(0xffffff, {
      map: paint(24, 12, (c) => {
        for (const [i, col] of ['#d82731', '#1847a1', '#ff9829'].entries()) {
          c.fillStyle = col
          c.fillRect(0, i * 4, 24, 4)
        }
      }),
      side: T.DoubleSide,
    }),
    pole[0],
    39.1,
    pole[1],
    false,
  )
  return (t) => {
    for (let i = 0; i < attribute.count; i++) {
      const x = attribute.getX(i)
      attribute.setZ(
        i,
        x *
          (0.102 * Math.sin(2.08 * x - 5.1 * t + attribute.getY(i) * 0.33) + 0.044 * Math.cos(3 * x - 4 * t)),
      )
    }
    attribute.needsUpdate = true
    flag.rotation.y = 0.36 + Math.sin(t * 0.6) * 0.21
  }
}
function colonnade(f, w, start, top, count, color) {
  f.panel(0, start, top, -0.9, w + 0.13, 0x9e897d, undefined, 0.55)
  for (let j = 0; j < count; j++) {
    const x = w * ((j + 0.5) / count - 0.5)
    f.window(x, start + 0.3, top - 0.42, (w / count) * 0.7, -0.79, j, false)
    f.pillar(x - w / (2 * count), 0.03, start, top - 0.12, 0.3, color)
  }
  f.pillar(w * 0.5, 0.03, start, top - 0.12, 0.3, color)
  f.cornice(w + 0.13, top, 0.87, color)
}
// The lower stone screens are set back behind the outer arcade.
// The hotel has fanlights, the ministries have inset stone balustrades.
function innerBay(f, r, spring, hotel, post, pale, center) {
  const tint = pale ? 0xe2ccb0 : hotel ? 0xe3b99a : 0xd3a890
  const w = 2 * r
  const z = -0.65
  f.box(0x69534a, 0, 4.26, z, w, 0.2, 1.26)
  f.box(tint, 0, 4.52, z, w, 0.36, 1.17)
  f.panel(0, 4.37, 4.66, -0.042, w - 0.08, 0xffeed0, 3)
  for (const k of [-1, 1]) {
    f.panel(k * (r - 0.29), 0.72, spring, -0.4, 0.58, 0xf4dec9)
    f.pillar(k * (r - 0.52), -0.33, 0.16, spring + 0.02, 0.148, tint)
    f.panel(k * (r - 0.26), 0.36, 4.23, -0.25, 0.43, 0xf0dac0, 2)
    f.box(tint, k * (r - 0.25), 4.85, -0.16, 0.44, 0.52, 0.34)
  }
  if (hotel) {
    f.box(tint, 0, spring, -0.62, w, 0.22, 0.56)
    for (let i = 1; i <= 6; i++) {
      const a = (i * PI) / 7
      f.box(
        0xb9976b,
        0.47 * r * Math.cos(a),
        spring + 0.47 * r * Math.sin(a),
        -0.77,
        r * 0.94,
        0.076,
        0.097,
        a,
        false,
      )
    }
    for (const k of [-1, 0, 1])
      f.box(0xb99976, k * r * 0.45, (4.68 + spring) / 2, -0.81, 0.071, spring - 4.68, 0.091, 0, false)
    for (const k of [-1, 1]) f.box(0xffdfae, k * (r + 0.73), 2.43, 0.56, 0.16, 0.94, 0.24, 0, false)
  } else {
    f.panel(0, spring - 0.33, spring, -0.59, w, 0xecd3b9, 4)
    if (!post) f.arch(0, 2.53, 1.4, 0.45, 4.15, w - 0.23, 1.17, 'glass', -0.17)
  }
  const metal = hotel ? 0x79533c : 0x423b37
  for (let m = 1; m < 15; m++) f.box(metal, (m / 15 - 0.5) * w, 5.11, -0.13, 0.047, 0.88, 0.045, 0, false)
  f.box(metal, 0, 5.56, -0.13, w, 0.082, 0.097, 0, false)
  if (center && hotel) f.sign(label('ARMENIA   MARRIOTT', '#682b28', '#ffe1a7', 8), 0, 5.18, 0.13, 4.97, 0.68)
}
function postEntrance(f) {
  const metal = 0x352f2d
  f.box(metal, 0, 2.15, 0.033, 2.93, 3.23, 0.19)
  for (const k of [-1, 1]) {
    f.panel(k * 0.69, 0.65, 3.25, 0.16, 1.26, 0x768289, 7)
    f.box(0xb19265, k * 0.16, 1.62, 0.22, 0.046, 0.62, 0.07)
    f.box(metal, k * 1.42, 2.07, 0.17, 0.16, 3.01, 0.28)
  }
  f.box(metal, 0, 3.7, 0.31, 3.47, 0.23, 0.94)
  f.sign(label('ՀԱՅՓՈՍՏ   •   HAYPOST', '#124d72', '#fffbec', 6), 0, 4.24, 0.43, 5.6, 0.84)
  f.box(metal, 0, 6.64, 0.18, 0.052, 3.46, 0.052)
  for (let i = 0; i < 3; i++)
    f.box([0xcf222d, 0x104591, 0xffac1b][i], 0.15 - i * 0.17, 7.2, 0.22, 0.173, 1.86, 0.062)
  steps(f, entranceSteps(5.46, 4))
}
// Each bay follows the local tangent of its concave frontage. Keep the
// central post-office driveway open on both sides of the arch.
function arcade(b, points, type, decorations) {
  const hotel = type === 'hotel',
    post = type === 'post',
    pale = type === 'ministry'
  const tint = pale ? 0xe2cfae : 0xd6a084
  for (let j = 0; j < points.length - 1; j++) {
    const f = b.edge(points[j], points[j + 1]),
      w = f.width
    const center = j === Math.floor((points.length - 1) / 2)
    const gate = post && j === 3
    const height = pale ? 21.8 : hotel || post ? 22.8 : 22.3
    const top = height - 5.2
    const r = w * (gate ? 0.367 : center ? 0.358 : 0.317)
    const spring = 8.41 + (center && hotel ? 0.74 : 0)
    decorations.arch(f, r, spring, height)
    f.arch(0, spring, r, 0, top, w + 0.21, gate ? 12 : 1.36, gate ? 'pass' : 'loft')
    if (!gate) {
      f.box(0x63534e, 0, 0.4, -0.1, w + 0.19, 0.8, 0.27)
      innerBay(f, r, spring, hotel, post, pale, center)
    }
    for (const k of [-1, 1]) {
      f.pillar(k * (r + 0.64), 0.24, 0.19, spring, pale ? 0.387 : post ? 0.336 : 0.247, tint)
      if (post || pale) {
        f.panel(k * (r + 0.64), 0.87, spring - 0.73, 0.59, 0.21, 0xf7d7bb, 2)
        f.panel(k * (r + 0.64), spring - 0.63, spring - 0.07, 0.71, 0.86, 0xffe4c3, 5)
      }
      const u = k * w * (hotel ? 0.224 : 0.293)
      if (!center || !hotel) f.arch(u, 14.57, 0.66, 13.2, 15.56, 1.74, 0.12, 'glass', 0.049)
      f.panel(k * (r + 0.39), 0.48, 8.31, 0.25, 0.37, 0xf6cfad, 4)
    }
    for (const sign of [-1, 1]) {
      f.sign(rosette(), sign * (w / 2 - 0.39), 11.84, 0.125, 0.72, 0.72)
      if (!gate) f.panel(sign * (r + 0.42), 1.06, spring - 0.3, 0.41, 0.24, 0xdfb596, 2)
    }
    f.box(tint, 0, top - 0.37, 0.14, w + 0.24, 0.28, 0.57)
    f.panel(0, top - 0.22, top + 0.28, 0.27, w + 0.23, 0xf4d3bd, 3)
    f.box(0x58443c, 0, top + 0.35, 0.14, w + 0.3, 0.18, 0.52)
    colonnade(f, w + 0.16, top + 0.36, height, 3, tint)
    if (center && hotel) {
      f.sign(rosette(), 0, 14.4, 0.21, 1.45, 1.45)
      f.box(0x573529, 0, 4.42, 1.05, 6.42, 0.22, 3.18)
      f.box(0xcaa47d, 0, 4.22, 2.56, 6.62, 0.2, 0.22)
      for (const k of [-1, 1]) f.pillar(k * 2.78, 2.36, 0, 4.38, 0.114, 0x72554a)
      steps(f, entranceSteps(6.8, 5))
    }
    if (post && j === 1) postEntrance(f)
  }
}
function steps(f, flight) {
  for (const [j, step] of flight.entries()) {
    f.box(j % 2 ? 0x9d8e83 : 0xae9e91, 0, step.height / 2, step.z, step.width, step.height, step.depth)
  }
}
function bellTower(b) {
  const origin = b.frame(-78.5, -59.7, -0.73)
  for (let k = 0; k < 4; k++) {
    const f = origin.shift(0, 0, k * PI * 0.5).shift(0, 5.12)
    f.panel(0, 0, 27.9, 0, 10.26)
    f.window(0, 5.2, 14.4, 1.8)
    if (k === 0) f.arch(0, 3.7, 1.6, 0, 6.1, 4.43, 0.1, 'gate', 0.155)
    for (const side of [-1, 1]) f.arch(side * 1.18, 18.54, 0.66, 16.2, 19.47, 1.99, 0.27, 'glass', 0.03)
    f.panel(0, 20.12, 20.6, 0.06, 10.21, 0xf3e6cf, 2)
    for (let i = -2; i <= 2; i++) f.arch(i * 1.86, 25.5, 0.712, 22, 26.55, 1.86, 0.85, 'glass', 0.06)
    f.cornice(10.4, 27.43, 0.65, 0xd8c3a1)
    for (let i = -2; i <= 2; i++) f.box(0xe5ca9e, i * 2.23, 28.2, 0.15, 0.62, 0.84, 0.57)
  }
  origin.box(0x645a4c, 0, 27.78, 0, 10.43, 0.39, 10.43)
}
// Original exhibition graphics. The rounded heads sit behind the archivolts.
const posters = []
function exhibition(index) {
  if (posters[index]) return posters[index]
  const [sky, sun, land, ink] = [
    ['#253c51', '#ffc15c', '#b64a32', '#602b3d'],
    ['#6f2632', '#f3cb89', '#576a79', '#302338'],
    ['#145864', '#ffab57', '#d65333', '#34283e'],
    ['#d66d38', '#ffe4a3', '#387787', '#163251'],
    ['#385582', '#ffdd99', '#528484', '#1e2537'],
  ][index]
  const map = paint(256, 620, (ctx, w, h) => {
    const poly = (color, ...pts) => {
      ctx.fillStyle = color
      ctx.beginPath()
      for (const [x, y] of pts) ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fill()
    }
    ctx.beginPath()
    ctx.arc(128, 128, 128, Math.PI, 2 * Math.PI)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.clip()
    const light = ctx.createLinearGradient(0, 50, 0, 480)
    light.addColorStop(0, sky)
    light.addColorStop(1, sun)
    ctx.fillStyle = light
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = sun
    ctx.beginPath()
    ctx.arc(58 + index * 34, 174 + (index % 2) * 72, 61, 0, 2 * Math.PI)
    ctx.fill()
    ctx.save()
    if (index % 2) ctx.transform(-1, 0, 0, 1, w, 0)
    poly(
      land,
      [0, 328],
      [49, 282],
      [78, 236],
      [103, 229],
      [161, 316],
      [203, 272],
      [256, 338],
      [256, 534],
      [0, 534],
    )
    poly('#fbe7c3', [49, 282], [78, 236], [103, 229], [142, 287], [95, 259], [86, 272], [78, 254])
    for (let j = 0; j < 3; j++) {
      const y = 338 + j * 61
      poly(j === 1 ? sky : ink, [0, y - 34], [69, y + 7], [133, y + 20], [256, y - 38], [256, h], [0, h])
    }
    for (let i = 0; i < 13; i++) {
      const x = i * 23 - 22,
        y = 420 + Math.sin(i * 4.62 + index) * 45
      poly(
        i % 2 ? land : sun,
        [x - 10, y + 5],
        [x, y - 8],
        [x + 10, y + 5],
        [x + 10, y + 18],
        [x - 10, y + 18],
      )
      ctx.fillStyle = ink
      ctx.fillRect(x - 2, y + 10, 5, 8)
    }
    if (index === 0 || index === 3) {
      // The silhouette of a stone church on the ridge.
      poly(ink, [39, 481], [39, 355], [119, 289], [207, 355], [207, 481])
      poly(land, [87, 343], [87, 242], [167, 242], [167, 344], [127, 318])
      poly(ink, [74, 243], [126, 148], [180, 243])
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = ink
        ctx.fillRect(98 + i * 23, 256, 11, 38)
      }
      ctx.fillStyle = sun
      ctx.fillRect(116, 389, 21, 84)
    }
    if (index === 1 || index === 4) {
      for (const [x, y, r] of [
        [58, 289, 58],
        [196, 374, 71],
        [81, 401, 73],
      ]) {
        ctx.fillStyle = '#972135'
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        poly(
          '#972135',
          [x - 17, y - r + 15],
          [x - 28, y - r - 27],
          [x - 9, y - r - 12],
          [x, y - r - 36],
          [x + 10, y - r - 12],
          [x + 27, y - r - 27],
          [x + 13, y - r + 15],
        )
        for (let j = 0; j < 58; j++) {
          const a = 2.4 * j,
            d = 0.104 * r * Math.sqrt(j)
          ctx.fillStyle = j % 3 === 0 ? '#ffbc75' : '#e46642'
          ctx.beginPath()
          ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.restore()
    ctx.fillStyle = '#fff4d9'
    ctx.fillRect(0, 514, w, 106)
    ctx.textAlign = 'center'
    ctx.fillStyle = ink
    ctx.font = 'bold 27px serif'
    ctx.fillText('ԱԶԳԱՅԻՆ', 128, 556)
    ctx.font = 'bold 24px serif'
    ctx.fillText('ՊԱՏԿԵՐԱՍՐԱՀ', 128, 591, 225)
  })
  return (posters[index] = std(0xffffff, {
    map,
    alphaTest: 0.48,
    roughness: 0.94,
    emissiveMap: map,
    emissive: 0x696969,
  }))
}
function gallery(b) {
  const f = b.frame(front.x, front.z, front.angle)
  const w = front.width
  // Successively deeper portals frame the monumental entry. Four narrow
  // galleries on each side and two smaller arches flank the central one.
  const cream = 0xe5cfab
  for (const k of [-1, 1]) {
    for (let n = 0; n < 4; n++) {
      const u = k * (15.21 + n * 6.04),
        a = f.shift(u, 1.22)
      a.arch(0, 8.37, 2.04, 1, 14.74, 6.055, 3.7, 'glass')
      a.sign(exhibition(n + (k < 0 ? 1 : 0)), 0, 5.88, -0.59, 3.63, 8.78)
      a.pillar(k * 2.85, 0.06, 1, 8.39, 0.39, cream)
      a.panel(0, 12.26, 12.7, 0.13, 6.046, 0xeee2d0, 4)
      a.box(cream, 0, 11.94, 0.12, 6.06, 0.23, 0.55)
      a.box(0xb0997c, 0, 12.92, 0.02, 6.06, 0.14, 0.3)
      a.cornice(6.04, 14.76, 0.95, cream)
    }
    // Close the end of the loggia back to the mapped side wall.
    const end = f.shift(36.31 * k, 0.45, (-k * PI) / 2)
    end.panel(0, 1, 14.8, 0, 1.66, 0xf3dfc0, 1)
    end.box(cream, 0, 14.91, 0.07, 1.89, 0.31, 0.35)
    const side = f.shift(8.74 * k, 2.15)
    side.arch(0, 8.48, 2.04, 0.92, 14.93, 6.82, 3.91, 'glass')
    side.sign(exhibition(k > 0 ? 4 : 3), 0, 5.91, -0.68, 3.63, 8.81)
    side.pillar(k * 2.72, 0, 0.9, 8.45, 0.38, cream)
    side.sign(rosette(), 0, 12.58, 0.24, 1.73, 1.73)
    for (let i = 0; i < 3; i++) f.pillar((4.78 + 0.365 * i) * k, 2.3 + i * 0.11, 0.94, 8.52, 0.19, cream)
  }
  f.arch(0, 8.58, 4.36, 0.97, 14.98, 10.71, 4.3, 'gate', 2.23)
  for (let k = 0; k < 4; k++) {
    const r = 3.61 + k * 0.36
    for (let i = 0; i < 32; i++) {
      const a = ((i + 0.5) * PI) / 32
      f.box(
        k % 2 ? 0xe8d4af : 0xad9073,
        r * Math.cos(a),
        8.55 + r * Math.sin(a),
        1.34 + k * 0.4,
        (PI * r) / 32 + 0.04,
        0.24,
        0.35,
        a + PI * 0.5,
        false,
      )
    }
  }
  f.panel(0, 0.03, 1.12, 2.26, w, 0x746558)
  f.quad([
    [-12.2, 14.93, 2.16],
    [12.2, 14.93, 2.16],
    [0, 18.43, 2.16],
    [0, 18.43, 2.16],
  ])
  for (const k of [-1, 1]) {
    f.box(cream, 6.13 * k, 16.86, 2.37, 12.89, 0.5, 0.67, -k * 0.274)
    f.box(0x806754, 6.13 * k, 17.17, 2.42, 12.94, 0.19, 0.77, -k * 0.274)
  }
  for (const k of [-1, 1]) {
    const side = f.shift(24.25 * k, 1.15)
    side.box(0x9b856c, 0, 15.24, 0.1, 24.55, 0.18, 1.72)
    side.box(0x605246, 0, 15.54, -3.4, 24.5, 0.42, 7.5)
  }
  steps(f, treads)
  const block = streets.blocks.find((q) => q.id === galleryId)
  if (block) galleryCrown(b, block)
}
let seal
function rosette() {
  if (seal) return seal
  seal = flat(0xffffff, {
    transparent: true,
    map: paint(224, 224, (c) => {
      c.translate(112, 112)
      for (let j = 0; j < 12; j++) {
        c.beginPath()
        c.ellipse(0, 48, 16, 45, 0, 0, TAU)
        c.fillStyle = '#65503e'
        c.fill()
        c.lineWidth = 5
        c.strokeStyle = '#ead2b0'
        c.stroke()
        c.rotate(PI / 6)
      }
      c.beginPath()
      c.arc(0, 0, 28, 0, TAU)
      c.fillStyle = '#a99269'
      c.fill()
    }),
  })
  return seal
}

// The visible frontages follow the bends at the corners of the five plots.
// The return walls and rear wings below follow the imported perimeter.
const bays = {
  hotel: [
    [-51.7, 59.2],
    [-60.4, 58.3],
    [-69.15, 56.55],
    [-77.5, 54.29],
    [-86.5, 50.41],
    [-94, 44.7],
    [-100.98, 37.3],
    [-107.2, 27.3],
  ],
  post: [
    [109.7, 31.1],
    [104.1, 38.82],
    [98.12, 46.14],
    [93.3, 52.4],
    [84.44, 58.18],
    [76, 62.1],
    [67.84, 64.36],
    [59.42, 65.83],
    [51.5, 66.8],
  ],
  ministry: [
    [-112.5, -3.2],
    [-112.08, -12.1],
    [-109.8, -21.33],
    [-105.6, -30.1],
    [-100.8, -38.59],
    [-94, -46.25],
    [-86.5, -52.7],
    [-78.6, -57.08],
  ],
  government: [
    [83.6, -52.85],
    [91.1, -47.28],
    [98.2, -41.7],
    [104.55, -35.5],
    [109.5, -28.79],
    [113.21, -21.43],
    [115.91, -13.71],
    [116.5, -5.8],
  ],
}
function frontage(id, x, z) {
  switch (id) {
    case 2983284:
      return z > -146 && x < 44
    case 482593803:
      return x < 89 && z > -133
    case 31664493:
      return x < 118 && z < -5 && z > -59
    case 31624091:
      return x > -117 && z > -59
    case 31854855:
      return x > -108 && z < 60
    case 531981199:
      return z < 68 && x <= 110
  }
}
function shell(b, id) {
  const h = facades.get(id)
  for (const block of streets.blocks) {
    if (block.id !== id) continue
    const pts = block.pts.map(plazaPoint)
    const outline = pts.map((v) => new T.Vector2(...v))
    const reverse = T.ShapeUtils.area(outline) > 0
    const cap = b.frame(0, 0)
    for (const indices of T.ShapeUtils.triangulateShape(outline, [])) {
      const tile = indices.map((v) => [pts[v][0], h - 0.15, pts[v][1]])
      if (id === 2983284) cap.quad([...tile, tile[2]], 21, 0xab9e91)
      else cap.quad([...tile, tile[2]], 1, id === 482593803 ? 0xaf5343 : 0x847978)
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        p = pts[(i + 1) % pts.length]
      const f = reverse ? b.edge(p, a) : b.edge(a, p)
      const w = f.width
      if (w < 0.025) continue
      if (id === 2983284 && pts.length === 9 && (i === 3 || i === 2)) {
        museumRear(f, h, false)
        continue
      }
      if (amiryanReturn(f, id, i, h, pts.length)) continue
      if (frontage(id, f.x, f.z) && w < 93) {
        // Recess the backing behind the custom curved loggias. End returns
        // at a passage are always kept perpendicular to the façades.
        const close =
          id === 2983284
            ? Math.abs(Math.sin(f.dir)) < 0.38
            : id === 482593803
              ? Math.abs(Math.cos(f.dir)) < 0.4
              : true
        if (close) {
          if (id === 531981199 && Math.abs(f.x - 88 - (f.z - 56) * 0.62) < 5) {
            f.panel(0, 0, h - 0.09, 0, w + 0.025, 0xaa8b7d)
            continue
          }
          f.panel(0, 0, h - 0.3, -3.3, w + 2.42, 0x76685b)
          for (const k of [-1, 1])
            f.shift(k * w * 0.5, -1.65, (k * PI) / 2).panel(0, 0, h - 0.29, 0, 3.32, 0xa59a93)
          continue
        }
      }
      f.panel(0, 0, h, 0, w + 0.02, 0xf6eae2, undefined, 0.78)
      f.box(0x806b60, 0, 0.53, 0.03, w + 0.08, 1.05, 0.28, 0, false)
      if (w > 2.5) f.cornice(w, h - 0.27, 0.51, b.kind ? 0xdad1b9 : 0xc5937d)
      const floorCount = Math.max(3, Math.round(h / 4.5))
      const columns = Math.floor(w / 3.16)
      for (let n = 0; n < columns; n++) {
        const x = w * ((n + 0.5) / columns - 0.5)
        for (let j = 0; j < floorCount; j++) {
          const step = (h - 1.8) / floorCount,
            y = 1.29 + j * step
          if (j === 0 && n % 3 === 1) f.arch(x, 3.53, 0.95, 0.22, 4.92, 2.72, 0.42, 'glass', 0.07)
          else f.window(x, y, y + 2.45, 1.43, 0.075, n * 13 + j, w > 10)
        }
      }
    }
  }
}
function longWing(b, a, z, count) {
  const f = b.edge(a, z)
  const w = f.width / count
  for (let n = 0; n < count; n++) {
    const v = f.shift(w * (n - (count - 1) / 2), 0.15)
    v.arch(0, 7.45, 1.72, 0, 10.9, w + 0.05, 1.17, 'loft')
    v.window(0, 11.32, 14.37, 1.56)
    v.panel(0, 10.9, 15.99, 0, w + 0.05)
    v.panel(0, 14.99, 15.42, 0.13, w + 0.02, 0xf3d5ad, 2)
  }
  f.cornice(f.width, 16.15, 0.7)
}
export function squareBuildings() {
  const decorations = winterSquare(scene, phone)
  const material = masonry(),
    tickers = []
  const museum = new Stone(material, false),
    government = new Stone(material),
    former = new Stone(material, false),
    post = new Stone(material),
    hotel = new Stone(material)
  for (const [id, b] of [
    [2983284, museum],
    [31624091, former],
    [31664493, government],
    [482593803, government],
    [31854855, hotel],
    [531981199, post],
  ])
    shell(b, id)
  gallery(museum)
  // West entrance of Government House No. 2 and its lower wing on Abovyan.
  longWing(former, [-74.9, -58.5], [-71.2, -67.4], 2)
  longWing(former, [-71.2, -67.4], [-71.5, -77.2], 2)
  longWing(former, [-71.5, -77.2], [-96.2, -74.7], 5)
  const annex = former.frame(-83.7, -71.1, -0.091)
  annex.box(0x756455, 0, 16.78, 0, 24.92, 0.79, 10.2)
  // The hotel forecourt canopy occupies its own imported outline.
  const patio = buildSquarePatio(hotel)
  clockTower(government, tickers)
  const animate = flyingFlag(government)
  // Return along Nalbandyan. Leave the square-facing side of the gateway clear.
  longWing(government, [88.3, -132.5], [81.4, -77.6], 11)
  bellTower(former)
  for (const [type, b] of [
    ['government', government],
    ['ministry', former],
    ['hotel', hotel],
    ['post', post],
  ])
    arcade(b, bays[type], type, decorations)
  // Stone pavilions tie the loggias into the street façades.
  for (const [b, a, p, h] of [
    [government, [77.48, -64.85], [83.62, -52.85], 22.3],
    [government, [116.5, -5.8], [127, 2.7], 22.3],
    [hotel, [-57, 76.9], [-51.7, 59.2], 22.8],
    [post, [51.5, 66.8], [44.7, 85.6], 22.8],
    [post, [126.9, 35.3], [109.7, 31.1], 22.8],
  ]) {
    const f = b.edge(a, p)
    f.panel(0, 0, h, 0, f.width, 0xf9eee4)
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 4; j++)
        f.window(i * f.width * 0.27, 1.3 + j * 4.36, 4.18 + j * 4.36, 1.52, 0.09, i * 3 + j)
    colonnade(f, f.width, h - 4.3, h, 4, b.kind ? 0xe4ccad : 0xc5967b)
  }
  museum.finish('History Museum and National Gallery')
  government.finish('Government House')
  former.finish('Government House No. 2')
  hotel.finish('Armenia Marriott Hotel')
  post.finish('Trade Union House and Central Post Office')
  return (t, p, nearby) => {
    decorations.update(t, nearby, evening.value)
    if (!nearby) return
    patio(p, t)
    const minute = (evening.value > 0.5 ? 21 : 18) * 60 + 42 + (Math.floor(t / 35) % 18)
    for (const { hand, period } of tickers) hand.rotation.z = (-minute / period) * TAU
    animate(t)
  }
}
