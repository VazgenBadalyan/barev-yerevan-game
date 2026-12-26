// The cloths of the exhibitions in the arches of the History Museum: Ararat, a church
// on a ridge and pomegranates, drawn for the first version of the game. They hang
// inside the openings, and one walks under them into the arcade.
import * as T from 'three'
import { paint, scene, std } from './engine.js'
import { museum } from './sightcentreMuseum.js'

function picture(ctx, index) {
  const [sky, sun, land, ink] = [
    ['#253c51', '#ffc15c', '#b64a32', '#602b3d'],
    ['#6f2632', '#f3cb89', '#576a79', '#302338'],
    ['#145864', '#ffab57', '#d65333', '#34283e'],
    ['#d66d38', '#ffe4a3', '#387787', '#163251'],
    ['#385582', '#ffdd99', '#528484', '#1e2537'],
  ][index]
  // Each picture has a field of 256 by 620 in one shared sheet.
  const w = 256,
    h = 620
  ctx.save()
  ctx.translate(index * w, 0)
  {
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
  }
  ctx.restore()
}
// "f" is the front of the museum, see museumFront.
export function museumBanners(f) {
  const map = paint(1280, 620, (ctx) => {
    for (let i = 0; i < 5; i++) picture(ctx, i)
  })
  const position = [],
    uv = [],
    index = []
  const wide = museum.arches.at(-1).r - 0.04,
    top = museum.impost + wide,
    high = (2 * wide * 620) / 256
  const across = 6,
    down = 8
  const openings = museum.arches.filter((q) => Math.abs(q.x) > museum.middle).sort((p, q) => p.x - q.x)
  openings.forEach(({ x }, k) => {
    const first = position.length / 3
    for (let j = 0; j <= down; j++)
      for (let i = 0; i <= across; i++) {
        const u = i / across,
          v = j / down
        // Fixed above, a little loose below.
        const [X, Z] = f.point(x + (u * 2 - 1) * wide, museum.wing - 0.5 + 0.06 * v * Math.sin(u * 9 + k * 1.7) + 0.05 * v * v)
        position.push(X, top - v * high, Z)
        uv.push((((k * 2) % 5) + 0.004 + u * 0.992) / 5, 1 - v)
      }
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const a = first + j * (across + 1) + i,
          b = a + across + 1
        index.push(a, b, a + 1, a + 1, b, b + 1)
      }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const m = new T.Mesh(g, std(0xffffff, { map, alphaTest: 0.48, roughness: 0.94, side: T.DoubleSide, emissiveMap: map, emissive: 0x303030 }))
  m.name = 'Exhibition cloths'
  m.castShadow = m.receiveShadow = true
  scene.add(m)
}
