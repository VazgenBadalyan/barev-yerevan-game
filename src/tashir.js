import { displayObjects } from './galleryExhibits.js'
import { goods } from './vernissageArt.js'
import { shopPicture } from './shopPictures.js'
import { cellOf } from './shopKinds.js'
import { across, cell } from './shopCodes.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { scene, paint, paintNow, flat, std, withSeed, rnd, PI } from './engine.js'
import { avenueAngle, avenuePoint, avenueCoords } from './northPlan.js'
import {
  floorY,
  ceiling,
  begin,
  end,
  bays,
  portals,
  travel,
  displays,
  stalls,
  coffee,
  seats,
} from './tashirPlan.js'

// The gallery is built in avenue coordinates. Only nearby sections are drawn
// from street level. Reflections use a layer containing the gallery alone.
const sides = [-1, 1],
  gold = 0xb99157,
  brass = 0xe6c591,
  cream = 0xfff7ea,
  ivory = 0xe4dfcf,
  steel = 0x919392,
  tar = 0x212329,
  wood = 0x7e4a32,
  basalt = 0x41302d
// Their windows, fields of the picture that all shops of the city share.
const trades = ['coffee', 'bakery', 'restaurant', 'menswear', 'clothes', 'bags', 'books', 'jewellery', 'phones'].map(cellOf)
const shopNames = [
  ['ԲՈՒՅՐ   /   BUYR', 'A R A M   •   B R E W', 'ՄՈԿԱ', 'COFFEE HOUSE'],
  ['ՓՈՒՌ', 'G A T A', 'Brioche', 'ԱՐԵՎ'],
  ['ԱՐԱՐԱՏ', 'V I N O', 'ԿԱՐՄԻՐ', 'N O Y'],
  ['S A R G I S', 'Tweed', 'G E N T', 'No. 36'],
  ['ÉLAN', 'ՄԵՏԱՔՍ', 'A R P I', 'M A R É'],
  ['ՕՂԱԿ', 'ATELIER 19', 'Cuir', 'T A N'],
  ['ԳԻՐՔ', 'L U Y S', 'BOOKS   &   ART', 'ՆՈԹԵՐ'],
  ['N A R', 'ԱՐԾԱԹ', 'LUMIÈRE', 'AREG'],
  ['S O U N D', 'P I X E L', 'ԿԱՊ', 'Studio 08'],
]
const fabrics = [0x3e505c, 0xc78c57, 0xdbc39b, 0x733932, 0xe3c7aa, 0x3e3730, 0x68726a]
function paving() {
  const tile = paintNow(1024, 1024, (c, w, h) => {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const a = w / 6,
          x = a * i,
          z = a * j
        c.save()
        c.beginPath()
        c.rect(x, z, a, a)
        c.clip()
        c.fillStyle = '#aca59b'
        c.fillRect(x, z, a, a)
        c.fillStyle = ['#e7e1d6', '#f0ede5', '#ece8de', '#ebe5d9'][Math.floor(rnd(0, 4))]
        c.fillRect(x + 1, z + 1, a - 1, a - 1)
        for (let k = 0; k < 7; k++) {
          let p = x - 9,
            b = z + rnd(-100, 187),
            s = rnd(-1.22, 1.22)
          c.beginPath()
          c.moveTo(p, b)
          for (let m = 0; m < 30; m++) {
            p += 6.8
            b += rnd(-6, 6) + s * 6.8
            if (m % 6 === 0) s += rnd(-0.61, 0.61)
            c.lineTo(p, b)
          }
          for (const [width, opacity] of [
            [14, 0.029],
            [4, 0.046],
            [0.91, 0.137],
          ]) {
            c.strokeStyle = 'rgba(56,43,35,' + opacity + ')'
            c.lineWidth = width
            c.stroke()
          }
        }
        c.restore()
      }
    for (let n = 0; n < 36000; n++) {
      c.fillStyle = n % 2 ? '#fff2' : '#4d3c2710'
      c.fillRect(rnd(0, w), rnd(0, h), 1.6, 1.6)
    }
  })
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.repeat.set(2, (end - begin) / 6)
  return tile
}
function showcase() {
  const g = new T.Group(),
    origin = avenuePoint(0, 0)
  g.position.set(origin.x, floorY, origin.z)
  g.rotation.y = -avenueAngle
  scene.add(g)
  const data = [],
    t = new T.Object3D(),
    c = new T.Color()
  const cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 9, 7),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 12)
  const lit = flat(0xffffff, { toneMapped: false }),
    glass = std(0xcbe2ef, {
      transparent: true,
      opacity: 0.13,
      roughness: 0.15,
      metalness: 0.33,
      depthWrite: false,
    })
  for (const shape of [cube, ball, round]) {
    const n = shape.attributes.normal,
      a = []
    for (let j = 0; j < n.count; j++) {
      const light = 0.79 + 0.18 * n.getY(j) + 0.083 * n.getZ(j) - 0.04 * n.getX(j)
      a.push(light, light, light)
    }
    shape.setAttribute('color', new T.Float32BufferAttribute(a, 3))
  }
  lit.vertexColors = true
  const panels = new Map()
  const panelShape = new T.PlaneGeometry()
  function part(shape, material, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const zone = Math.max(0, Math.min(6, Math.floor((z - begin) / 60)))
    const list = (data[zone] ??= new Map())
    const key = shape.id + ':' + material.id
    if (!list.has(key)) list.set(key, { shape, material, parts: [] })
    t.position.set(x, y, z)
    t.rotation.set(rx, ry, rz, 'YXZ')
    t.scale.set(w, h, d)
    t.updateMatrix()
    list.get(key).parts.push([t.matrix.clone(), color])
  }
  const box = (color, ...q) =>
    part(cube, color === glass ? glass : lit, color === glass ? 0xffffff : color, ...q)
  const orb = (color, ...q) => part(ball, lit, color, ...q)
  const cyl = (color, ...q) => part(round, lit, color, ...q)
  const panel = (mat, x, y, z, w, h, a = 0) => part(panelShape, mat, 0xffffff, x, y, z, w, h, 1, 0, a)
  function sign(text, x, y, z, w, h, a = 0, bg = '#232432', ink = '#fff5d6', serif = false) {
    const key = [text, bg, ink, serif].join('|')
    if (!panels.has(key))
      panels.set(
        key,
        flat(0xffffff, {
          toneMapped: false,
          map: paint(768, 128, (c) => {
            c.fillStyle = bg
            c.fillRect(0, 0, 768, 128)
            c.strokeStyle = ink + '77'
            c.lineWidth = 2
            c.strokeRect(7, 7, 754, 114)
            c.font = serif
              ? 'bold 81px Georgia'
              : '700 66px "Noto Sans Armenian", "Inter Variable",sans-serif'
            c.textAlign = 'center'
            c.textBaseline = 'middle'
            c.fillStyle = ink
            c.fillText(text, 384, 69, 707)
          }),
        }),
      )
    panel(panels.get(key), x, y, z, w, h, a)
  }
  const windows = shopNames.map((_, index) =>
    flat(0xffffff, {
      toneMapped: false,
      map: paint(512, 512, (c) => {
        // The room, and in front of it what lies in the window.
        const pic = shopPicture().image,
          n = trades[index]
        for (const [row, y, size] of [[0, 0, 512], [3, 512 * 0.31, 512 * 0.69]])
          for (const x of row ? [0, size] : [0]) c.drawImage(pic, (n % across) * cell + 1, (Math.floor(n / across) + row) * cell + 1, cell - 2, cell - 2, x, y, size, size)
      }),
    }),
  )
  function shop(s, z, i) {
    const a = (-s * PI) / 2
    const cafe = coffee.some((q) => q.u * s > 0 && q.v === z)
    const note = i === 31 && s === 1
    const k = cafe ? 0 : note ? 5 : (i * 7 + (s < 0 ? 5 : 2)) % 9
    const name = note ? 'NOTE MOTE' : cafe ? 'ԳԱԹԱ   •   COFFEE' : shopNames[k][Math.floor(i / 9)]
    const dark = (i + s + 1) % 3 === 0,
      frame = dark ? 0x2c2a2c : brass
    box(0x51433d, s * 7.91, 2.12, z, 3.21, 4.25, 11.98)
    for (let j = -1; j <= 1; j++) {
      panel(windows[k], s * 6.27, 1.792, z + 3.83 * j, 3.87, 3.54, a)
      box(steel, s * 6.15, 1.8, z + 3.83 * j + 1.92, 0.21, 3.58, 0.055)
    }
    box(glass, s * 6.096, 1.79, z, 0.032, 3.55, 11.62)
    box(frame, s * 6.12, 3.81, z, 0.48, 0.736, 11.59)
    box(0xffedc9, s * 5.86, 3.46, z, 0.034, 0.049, 11.39)
    box(basalt, s * 6.17, 0.105, z, 0.29, 0.21, 12)
    box(0x49312e, s * 5.916, 0.033, z, 0.53, 0.06, 11.96)
    sign(
      name,
      s * 5.857,
      3.799,
      z,
      5.15,
      0.613,
      a,
      dark ? '#232123' : '#eaddc1',
      dark ? '#ffedc5' : '#402d25',
      i % 3 === 1,
    )
    for (const side of sides) {
      box(steel, s * 6.04, 1.55, z + side * 0.946, 0.083, 3.1, 0.075)
      box(brass, s * 6.01, 1.32, z + side * 0.149, 0.105, 0.63, 0.052)
      if (cafe) continue
      // A shallow display window with a physical plinth, stock and mullions.
      const v = z + side * 3.68
      box(dark ? tar : cream, s * 5.981, 0.25, v, 0.51, 0.33, 3.44)
      box(glass, s * 5.698, 1.774, v, 0.039, 2.86, 3.53)
      for (const j of sides) box(frame, s * 5.72, 1.8, v + j * 1.75, 0.051, 2.93, 0.05)
      if (k === 4 || k === 3) {
        box(gold, s * 5.935, 2.326, v, 0.05, 0.053, 2.77)
        for (let j = -3; j <= 3; j++) {
          const color = fabrics[(i + j + 7) % 7],
            p = v + j * 0.346
          box(color, s * 5.941, 1.549, p, 0.373, 1.237 + j * 0.062, 0.304)
          orb(color, s * 5.94, 2.1, p, 0.407, 0.307, 0.326)
          box(gold, s * 5.94, 2.264, p, 0.019, 0.188, 0.028)
        }
      } else {
        for (let j = -2; j <= 2; j++) {
          const u = v + j * 0.6,
            h = 0.22 + 0.13 * ((i + 2 + j) % 4)
          box(dark ? wood : ivory, s * 5.963, 0.403 + h / 2, u, 0.388, h, 0.492)
          const color = fabrics[(i + 2 + j) % 7]
          if (k === 5 || k === 8) {
            orb(brass, s * 5.896, 0.83 + h, u, 0.061, 0.31, 0.274)
            box(color, s * 5.921, 0.61 + h, u, 0.221, 0.352, 0.427)
            box(gold, s * 5.791, 0.633 + h, u, 0.031, 0.066, 0.063)
          } else {
            cyl(k === 2 ? 0x4b241e : color, s * 5.914, 0.596 + h, u, 0.163, 0.381, 0.163)
            cyl(gold, s * 5.914, 0.846 + h, u, 0.084, 0.13, 0.084)
          }
        }
      }
    }
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(12, end - begin),
    flat(0xffffff, { map: paving(), toneMapped: false }),
  )
  floor.rotation.x = -PI / 2
  floor.position.set(0, 0, (end + begin) / 2)
  g.add(floor)
  const polish = new Reflector(floor.geometry, {
    textureWidth: 512,
    textureHeight: 288,
    multisample: 0,
    clipBias: 0.003,
  })
  polish.rotation.copy(floor.rotation)
  polish.position.copy(floor.position)
  polish.position.y = 0.008
  polish.material.transparent = true
  polish.material.depthWrite = false
  polish.material.uniforms.strength = { value: 0 }
  polish.material.fragmentShader =
    'uniform float strength;\n' + polish.material.fragmentShader.replace('color ), 1.0', 'color ), strength')
  polish.camera.layers.set(3)
  g.add(polish)
  function column(x, z) {
    box(cream, x, 1.995, z, 0.624, 3.99, 0.785)
    box(basalt, x, 0.171, z, 0.753, 0.342, 0.875)
    box(brass, x, 0.337, z, 0.751, 0.05, 0.863)
    for (const side of sides) box(ivory, x, 1.788, z + 0.34 * side, 0.693, 2.772, 0.068)
    const signX = x > 0 ? 1 : -1
    for (let j = -2; j <= 2; j++) box(0xc6c3b7, x - 0.32 * signX, 1.56, z + j * 0.11, 0.03, 2.17, 0.031)
    box(ivory, x, 3.324, z, 0.76, 0.181, 0.901)
    box(cream, x, 3.56, z, 0.844, 0.24, 0.965)
  }
  const isOpen = (z, r = 0) => portals.some((g) => !g.lift && Math.abs(z - g.v) < g.length * 0.5 + r)
  for (let i = 0; i < bays; i++) {
    const z = begin + 6 + 12 * i
    for (const s of sides) {
      shop(s, z, i)
      column(s * 5.71, z - 6)
      box(0xe4dfd4, s * 4.265, ceiling + 0.177, z, 4.084, 0.358, 12.017)
      box(0xf3eee1, s * 4.654, 4.025, z, 0.79, 0.394, 12.01)
      for (const x of [2.71, 3.96, 5.138]) {
        box(0xc1bcb4, s * x, 4.193, z, 0.232, 0.118, 12)
        for (let j = -2; j <= 2; j++) {
          const v = z + 2.38 * j
          box(0x99938c, s * x, 4.112, v, 0.234, 0.072, 0.601)
          for (const t of [-1, 0, 1]) cyl(0xfffdec, s * x, 4.07, v + t * 0.176, 0.125, 0.075, 0.125)
        }
      }
      box(cream, 4.28 * s, 3.924, z - 6, 4.18, 0.65, 0.59)
      for (const j of sides) box(0xb5a995, s * 4.29, 3.619, z - 6 + j * 0.306, 4.014, 0.048, 0.037)
    }
    if (!isOpen(z - 6, 0.38)) box(cream, 0, 3.924, z - 6, 4.47, 0.65, 0.59)
  }
  // Leave an exact skylight in the roof beneath each glass street canopy.
  let edge = begin
  for (const g of [...portals, { v: end, length: 0 }]) {
    const limit = g.v - g.length / 2 + (g.length ? 0.196 : 0),
      d = limit - edge
    box(0xe9e6dc, 0, ceiling + 0.164, edge + d / 2, 4.468, 0.342, d)
    for (const side of sides) {
      box(0xf8f6ef, side * 1.68, 4.062, edge + d / 2, 0.77, 0.344, d)
      box(0xc2c2b8, side * 0.72, 4.183, edge + d / 2, 0.29, 0.097, d)
      for (let v = edge + 1; v < limit - 0.3; v += 2.29) {
        box(steel, side * 0.72, 4.095, v, 0.276, 0.104, 0.76)
        for (const t of [-1, 0, 1]) cyl(0xfffff4, side * 0.72, 4.029, v + t * 0.225, 0.167, 0.062, 0.167)
      }
    }
    edge = g.v + g.length / 2 - 0.196
  }
  for (const s of sides) {
    const z = s === 1 ? begin : end
    box(0x343130, 0, 2, z, 12.66, 4.8, 0.25)
    sign(
      'T A S H I R    •    S T R E E T',
      0,
      2.71,
      z + s * 0.154,
      6.3,
      1,
      s < 0 ? PI : 0,
      '#f7f2e9',
      '#28221c',
      true,
    )
  }

  // Original screen-printed souvenirs on the back of the well double as
  // directional signs for visitors arriving from the other side.
  const posters = ['#083c43', '#8b342a', '#283351'].map((bg, i) =>
    flat(0xffffff, {
      toneMapped: false,
      map: paintNow(640, 512, (c) => {
        c.fillStyle = bg
        c.fillRect(0, 0, 640, 512)
        c.strokeStyle = '#deb97d'
        c.lineWidth = 3
        c.strokeRect(10, 10, 620, 492)
        c.fillStyle = '#f0c173'
        c.beginPath()
        c.arc(320, 206, 86, 0, PI * 2)
        c.fill()
        for (let j = 0; j < 3; j++) {
          c.fillStyle = ['#fbecce', '#d68a56', '#a5573e'][j]
          c.beginPath()
          c.moveTo(16, 302 + j * 9)
          for (const [x, y] of [
            [65, 263],
            [113, 254],
            [173, 166],
            [219, 242],
            [264, 237],
            [355, 131],
            [408, 110],
            [456, 186],
            [484, 195],
            [548, 254],
            [623, 280],
          ]) {
            c.lineTo(x, y + (308 - y) * j * 0.294 + Math.sin(x + j) * 12)
          }
          c.lineTo(624, 337)
          c.lineTo(16, 337)
          c.fill()
        }
        c.fillStyle = '#fff4de'
        c.textAlign = 'center'
        c.font = 'bold 47px "Noto Sans Armenian"'
        c.fillText(['Ե Ր Ե Վ Ա Ն', 'Վ Ե Ր Ն Ի Ս Ա Ժ', 'Ա Ր Ա Ր Ա Տ'][i], 320, 71)
        c.font = 'bold 40px Georgia'
        c.fillText('T A S H I R   S T R E E T', 320, 401)
        c.font = 'bold 23px "Inter Variable",sans-serif'
        c.fillStyle = '#ffd488'
        c.fillText('←    EXIT AROUND THE CORNER    →', 320, 463)
      }),
    }),
  )
  const belts = []
  for (const portal of portals) {
    const { top, bottom, id, v, lift } = portal
    if (lift) continue
    const angle = -Math.atan2(-floorY, travel),
      span = Math.hypot(floorY, travel)
    const middle = top - travel / 2
    for (const s of sides) {
      box(basalt, s * 2.212, -floorY - 0.33, v, 0.11, 0.73, portal.length)
      box(0x514942, s * 2.064, -floorY / 2, middle, 0.13, 1.26, span + 0.5, angle)
      box(0x5d5b59, s * 1.053, -floorY / 2 - 0.47, middle, 1.99, 0.59, span + 0.07, angle)
      // Panels under the incline are solid right down to the marble.
      for (let j = 0; j < 24; j++) {
        const r = (j + 0.5) / 24
        box(0x5d534e, s * 2.029, -floorY * r * 0.49, bottom + r * travel, 0.104, -floorY * r, 0.356)
      }
      for (const d of [-1, 1]) {
        box(
          steel,
          s * 1.015,
          d < 0 ? 0.044 : -floorY + 0.018,
          d < 0 ? bottom - 0.394 : top + 0.235,
          1.81,
          0.073,
          d < 0 ? 0.834 : 0.51,
        )
        box(
          0xf8cd58,
          s * 1.015,
          d < 0 ? 0.088 : -floorY + 0.058,
          d < 0 ? bottom - 0.04 : top + 0.061,
          1.86,
          0.028,
          0.048,
        )
      }
      if (s === -1)
        for (const x of [0, 1.98, -1.98]) {
          box(glass, x, -floorY * 0.5 + 0.486, middle, 0.126, 1.14, span + 0.116, angle)
          box(steel, x, -floorY * 0.5 + 0.155, middle, 0.212, 0.29, span + 0.163, angle)
          box(tar, x, -floorY * 0.5 + 1.073, middle, 0.206, 0.113, span + 0.092, angle)
          box(steel, x, -floorY * 0.5 + 0.971, middle, 0.163, 0.077, span + 0.098, angle)
          for (const d of sides) {
            const y = d === 1 ? -floorY : 0
            const z = d === 1 ? top : bottom
            box(steel, x, y + 0.505, z + d * 0.285, 0.14, 0.99, 0.626)
            box(tar, x, y + 1.057, z + d * 0.252, 0.204, 0.127, 0.614)
            for (let j = 0; j <= 8; j++) {
              const a = (PI * j) / 8
              box(
                tar,
                x,
                y + 0.686 + 0.367 * Math.cos(a),
                z + d * (0.52 + 0.367 * Math.sin(a)),
                0.205,
                0.118,
                0.167,
                d * a,
              )
            }
            box(0x373b42, x, y + 0.233, z + d * 0.538, 0.233, 0.418, 0.717)
          }
        }
    }
    // One instanced moving belt per lane. Each tread travels a whole number
    // of pitches before wrapping inside the comb plate at the landing.
    const count = 25,
      run = travel / count
    for (const side of sides) {
      const steps = new T.InstancedMesh(cube, lit, count * 2)
      for (let k = 0; k < count; k++) {
        steps.setColorAt(k * 2, c.setHex(0x35383b))
        steps.setColorAt(k * 2 + 1, c.setHex(0xd9ad58))
      }
      steps.frustumCulled = false
      steps.layers.enable(3)
      g.add(steps)
      belts.push((time, loc) => {
        steps.visible = Math.abs(loc - v) < 55
        if (!steps.visible) return
        for (let k = 0; k < count; k++) {
          const n = (k + 1 + side * ((time * 2.66) % 1)) % count
          const h = (-floorY * n) / count,
            p = bottom + run * n
          t.rotation.set(0, 0, 0)
          t.position.set(side * 1.01, h - 0.118, p)
          t.scale.set(1.885, 0.262, run + 0.012)
          t.updateMatrix()
          steps.setMatrixAt(k * 2, t.matrix)
          t.position.set(side * 1.01, h + 0.017, p - run * 0.455)
          t.scale.set(1.84, 0.018, 0.025)
          t.updateMatrix()
          steps.setMatrixAt(k * 2 + 1, t.matrix)
        }
        steps.instanceMatrix.needsUpdate = true
      })
    }
    box(basalt, 0, 2.416, top + 0.21, 4.182, 4.832, 0.427)
    box(gold, 0, 2.082, top + 0.458, 3.927, 3.222, 0.09)
    panel(posters[id % 3], 0, 2.082, top + 0.507, 3.872, 3.17)
    for (const s of sides) {
      const h = bottom - 1.74
      sign(
        '↑   ԵԼՔ   ' + id + '     ' + portal.street.toUpperCase(),
        3.88 * s,
        3.217,
        h,
        3.17,
        0.627,
        PI,
        '#174542',
        '#fffde9',
      )
      box(steel, 3.88 * s, 3.206, h + 0.06, 3.29, 0.712, 0.089)
      sign('ԵԼՔ   ' + id + '     EXIT  ↓', 3.88 * s, 3.217, h + 0.121, 3.17, 0.627, 0, '#174542', '#fffde9')
      for (const w of sides) box(steel, 3.88 * s + w * 1.14, 3.81, h + 0.06, 0.027, 0.63, 0.027)
    }
  }
  for (const v of seats)
    for (const s of sides) {
      box(cream, s * 5.481, 0.264, v, 0.83, 0.49, 2.94)
      box(wood, s * 5.481, 0.551, v, 0.842, 0.126, 2.98)
      for (const k of sides) box(cream, s * 5.481, 0.468, v + 1.47 * k, 0.863, 0.906, 0.156)
    }
  for (const { u, v } of coffee) {
    const s = Math.sign(u)
    box(wood, u, 0.553, v, 1.711, 1.106, 5.66)
    box(0x342820, u, 1.144, v, 1.857, 0.115, 5.81)
    for (let j = 0; j < 24; j++) box(brass, s * 4.922, 0.568, v + j * 0.228 - 2.65, 0.025, 0.855, 0.054)
    box(glass, s * 5.519, 1.544, v - 0.952, 1.19, 0.703, 2.655)
    for (let j = -2; j <= 2; j++)
      for (const level of [1.26, 1.566]) {
        cyl(cream, s * 5.361, level, v - 0.97 + j * 0.47, 0.37, 0.038, 0.37)
        orb(0xca7832, s * 5.361, level + 0.107, v - 0.97 + j * 0.47, 0.345, 0.171, 0.338)
      }
    box(tar, s * 5.468, 1.519, v + 1.458, 0.771, 0.624, 1.372)
    for (let j = 0; j < 4; j++) cyl(cream, s * 5.412, 1.917, v + 0.99 + j * 0.264, 0.192, 0.165, 0.192)
    sign('ԳԱԹԱ   •   700 ֏', s * 4.874, 0.771, v, 2.987, 0.493, (-s * PI) / 2, '#402822', '#ffedb3')
  }
  const rug = flat(0xffffff, {
    toneMapped: false,
    map: paint(384, 608, (c) => {
      c.fillStyle = '#7a1819'
      c.fillRect(0, 0, 384, 608)
      for (let j = 0; j < 7; j++) {
        c.strokeStyle = ['#e3bb76', '#361c21', '#395053', '#d38337'][j % 4]
        c.lineWidth = 4
        c.strokeRect(3 + j * 6, 3 + j * 6, 378 - j * 12, 602 - j * 12)
      }
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 6; j++) {
          c.save()
          c.translate(192, 132 + k * 172)
          c.rotate(PI / 4)
          const w = 130 - j * 22
          c.fillStyle = ['#ecb668', '#1b3639', '#a42e23', '#dfa859', '#672027', '#f3d595'][j]
          c.fillRect(-w / 2, -w / 2, w, w)
          c.restore()
        }
      for (const x of [61, 304])
        for (let z = 63; z < 550; z += 40) {
          c.fillStyle = '#e7b569'
          c.fillRect(x, z, 21, 19)
          c.fillStyle = '#3e3032'
          c.fillRect(x + 4, z + 4, 13, 11)
        }
    }),
  })
  for (const { v, u, craft } of stalls) {
    const s = Math.sign(u)
    box(wood, u, 0.49, v, 1.826, 0.97, 6.15)
    box(brass, u, 1.007, v, 1.93, 0.09, 6.18)
    for (const k of sides) box(wood, u, 1.913, v + k * 3, 0.123, 2.397, 0.128)
    sign(
      craft === 'rugs'
        ? 'ԳՈՐԳԵՐ   •   CARPETS'
        : craft === 'art'
          ? 'ՆԿԱՐՆԵՐ   •   PRINTS'
          : 'ՎԵՐՆԻՍԱԺ   •   VERNISSAGE',
      u - s * 0.13,
      2.937,
      v,
      5.976,
      0.621,
      (-s * PI) / 2,
      '#672621',
      '#f8dc9f',
    )
    if (craft) {
      for (const [j, q] of goods(craft).entries()) {
        const z = v + (j - 1) * 1.919,
          a = (-s * PI) / 2
        box(wood, u + s * 0.611, 1.984, z, 0.094, 1.363, 1.862)
        panel(q.material, u + s * 0.532, 1.984, z, 1.769, 1.242, a)
        if (craft === 'rugs') {
          for (let k = 0; k < 3; k++)
            box(fabrics[(k + 2 * j) % 7], u - s * 0.337, 1.1 + 0.097 * k, z, 0.865, 0.096, 1.612)
        } else {
          box(brass, u - s * 0.377, 1.337, z, 0.052, 0.58, 0.831)
          panel(q.material, u - s * 0.418, 1.337, z, 0.769, 0.538, a)
        }
      }
      continue
    }
    for (let k = -2; k <= 2; k++) panel(rug, u + s * 0.53, 1.968, v + k * 1.195, 1.121, 1.773, (-s * PI) / 2)
    for (let i = 0; i < 27; i++) {
      const z = v + (i - 13) * 0.211,
        h = 0.22 + 0.101 * (i % 4)
      orb(fabrics[i % 7], u - s * 0.49, 1.02 + h / 2, z, 0.234, h, 0.213)
      cyl(gold, u - s * 0.49, 1.029 + h, z, 0.122, 0.068, 0.119)
    }
  }
  for (const { v, name, hy } of displays) {
    box(tar, 0, 0.178, v, 1.483, 0.354, 1.371)
    box(glass, 0, 1.383, v, 1.407, 2.054, 1.31)
    box(brass, 0, 2.431, v, 1.497, 0.059, 1.378)
    box(basalt, 0, 0.724, v, 0.758, 0.814, 0.781)
    box(0xffe2a5, 0, 1.163, v, 1.102, 0.064, 0.911)
    for (const k of sides) {
      for (const j of sides) box(brass, 0.693 * k, 1.356, v + j * 0.65, 0.026, 2.11, 0.024)
      sign(hy + '   •   ' + name.toUpperCase(), 0, 0.853, v + k * 0.398, 0.736, 0.195, k === 1 ? 0 : PI)
    }
  }
  const carpet = goods('rugs')[0].map.clone()
  carpet.center.set(0.5, 0.5)
  carpet.rotation = PI * 0.5
  carpet.needsUpdate = true
  displayObjects(g, { panel, cyl, orb, box, rug: flat(0xffffff, { map: carpet, toneMapped: false }) })
  const groups = []
  for (const [i, zone] of data.entries()) {
    const root = new T.Group()
    for (const { shape, material, parts } of zone.values()) {
      const batch = new T.InstancedMesh(shape, material, parts.length)
      for (const [j, [matrix, rgb]] of parts.entries()) {
        batch.setMatrixAt(j, matrix)
        batch.setColorAt(j, c.setHex(rgb))
      }
      batch.layers.enable(3)
      root.add(batch)
    }
    g.add(root)
    groups.push({ root, v: begin + 30 + 60 * i })
  }
  return (p, time) => {
    const [x, v] = avenueCoords(p)
    const indoor = p.y < -0.35
    g.visible = Math.abs(x) < (indoor ? 24 : 44) && v > begin - 48 && v < end + 48
    if (!g.visible) return
    polish.visible = indoor
    polish.material.uniforms.strength.value = 0.224 * Math.min(1, Math.max(0, (-0.35 - p.y) * 1.25))
    for (const group of groups) group.root.visible = indoor || Math.abs(v - group.v) < 76
    for (const update of belts) update(time, v)
  }
}
export const gallery = () => withSeed(9251, showcase)
