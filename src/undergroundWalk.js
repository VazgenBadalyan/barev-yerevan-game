import * as T from 'three'
import { paint, PI, renderer, clamp } from './engine.js'
import { passageLength as length } from './railwayPlan.js'
import { tunnelStep } from './sound.js'

const r = 1.965,
  h = 2.16
export function undergroundWalk() {
  const stage = new T.Scene(),
    eye = new T.PerspectiveCamera(69, 1, 0.024, length + 10)
  stage.background = new T.Color(0xfff8e4)
  stage.fog = new T.FogExp2(0x29211b, 0.009)
  let seed = 135
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function finish(surface) {
    const map = paint(2048, 512, (c, w, h) => {
      c.fillStyle = ['#ac9771', '#95856d', '#a69982'][surface]
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 3700; i++) {
        c.fillStyle = 'rgba(32,20,11,' + rand() * 0.144 + ')'
        c.fillRect(rand() * w, rand() * h, rand() * 9, rand() * (surface ? 11 : 124))
      }
      for (let i = 0; i <= 16; i++) {
        c.beginPath()
        const x = i * 128
        for (let j = 0; j <= h; j += 32) c.lineTo(x + rand() * 2, j)
        c.strokeStyle = '#2d201854'
        c.lineWidth = 1.66
        c.stroke()
      }
      if (!surface) {
        const words = ['ԵՐԵՎԱՆ', 'KOND', 'SUN', '44', 'ԱՐԵՎ', 'ՍԱՐՅԱՆ', 'LOVE', 'ՀՐԱԶԴԱՆ', 'YVN']
        for (let i = 0; i < 32; i++) {
          const ink = ['#994025', '#116d62', '#d09b39', '#a73e59', '#7983a2', '#449a87'][i % 6]
          c.save()
          c.translate(rand() * w, 205 + rand() * 263)
          c.transform(1, 0.21 - rand() * 0.33, -0.223, 1, 0, 0)
          c.font = '900 ' + (45 + rand() * 138) + 'px "Noto Sans Armenian",sans-serif'
          const word = words[Math.floor(rand() * words.length)]
          c.lineJoin = 'round'
          c.strokeStyle = ink
          c.lineWidth = 21
          c.strokeText(word, 0, 0, 392)
          c.strokeStyle = '#262524'
          c.lineWidth = 12
          c.strokeText(word, 0, 0, 392)
          c.fillStyle = rand() < 0.5 ? '#e9dbbd' : ink
          c.fillText(word, 0, 0, 392)
          for (let j = 0; j < 28; j++) c.fillRect(rand() * 249, -rand() * 101, 1, rand() ** 5 * 98)
          c.restore()
        }
      }
      const raw = c.getImageData(0, 0, c.canvas.width, c.canvas.height),
        a = raw.data
      for (let i = 0; i < a.length; i += 4) {
        const noise = rand() * 45 - 22
        for (let j = 0; j < 3; j++) a[i + j] += noise
      }
      c.putImageData(raw, 0, 0)
    })
    map.wrapS = T.RepeatWrapping
    return new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide })
  }
  const wall = finish(0),
    vault = finish(1),
    floor = finish(2)
  const n = 45,
    span = length / n
  // Continuous lighting across each wall, the soffit, and the centre of the path.
  function sweep(line, material, offset = 0) {
    const g = new T.BufferGeometry(),
      pos = [],
      colour = [],
      uv = [],
      ix = [],
      size = line.length
    for (let j = 0; j <= n * 16; j++) {
      const d = (j * span) / 16
      for (let [k, [x, y]] of line.entries()) {
        const nearEnd = 1.6 * Math.exp(-Math.min(d, length - d) / 2.9)
        const light =
          0.047 +
          nearEnd +
          2.04 / (2.4 + x * x * 0.59 + (3.65 - y) ** 2 * 0.136 + ((((j % 16) - 8) * span) / 16) ** 2 * 1.091)
        pos.push(x, y, -d)
        uv.push(((offset > 0 ? -1 : 1) * d) / 13.6 + offset, 1 - k / (size - 1))
        colour.push(light * 1.31, light * 0.983, light * 0.562 + nearEnd * 0.297)
        if (j && k) {
          const b = pos.length / 3 - 1
          ix.push(b - 1, b, b - size, b - size, b - size - 1, b - 1)
        }
      }
    }
    for (let [key, buffer, stride] of [
      ['position', pos, 3],
      ['color', colour, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(buffer, stride))
    g.setIndex(ix)
    stage.add(new T.Mesh(g, material))
  }
  sweep(
    [
      [-r, 0],
      [-1, 0],
      [0, 0],
      [1, 0],
      [r, 0],
    ],
    floor,
  )
  for (let s of [-1, 1])
    sweep(
      [
        [r * s, h],
        [r * s, 1.05],
        [r * s, 0],
      ],
      wall,
      s * 0.31,
    )
  const arch = Array.from({ length: 29 }, (_, i) => [
    r * Math.cos((PI * i) / 28),
    h + r * Math.sin((PI * i) / 28),
  ])
  sweep(arch, vault)
  const basic = (color) => new T.MeshBasicMaterial({ color, toneMapped: false })
  const wire = basic(0x32271b),
    bulb = basic(0xffefbb)
  function beam(x, y, z, w, b, d, mat = wire) {
    const m = new T.Mesh(new T.BoxGeometry(w, b, d), mat)
    m.position.set(x, y, z)
    stage.add(m)
  }
  for (let side of [-1, 1]) {
    for (let y of [2.12, 2.24, 2.31]) beam(side * 1.868, y, -length / 2, 0.077, 0.062, length)
    beam(side * 1.91, 0.088, -length / 2, 0.12, 0.176, length)
  }
  beam(0, 4.087, -length / 2, 0.045, 0.063, length)
  const rib = new T.TubeGeometry(
    new T.CatmullRomCurve3(arch.map(([x, y]) => new T.Vector3(x, y, 0))),
    28,
    0.044,
    5,
  )
  const halo = new T.SpriteMaterial({
    map: paint(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#ffd37afb')
      g.addColorStop(0.23, '#feca5835')
      g.addColorStop(1, '#ffcf7900')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.69,
  })
  for (let j = 0; j < n; j++) {
    const z = -(j + 0.5) * span
    for (let u of [0, 0.5]) {
      const m = new T.Mesh(rib, wire)
      m.position.z = z + u * span
      stage.add(m)
    }
    beam(0, 3.929, z, 0.469, 0.176, 0.713)
    beam(0, 3.819, z, 0.391, 0.067, 0.606, bulb)
    const shine = new T.Sprite(halo)
    shine.position.set(0, 3.727, z)
    shine.scale.set(2.23, 1.55, 1)
    stage.add(shine)
  }
  let d, x, yaw, pitch, walk
  function turn(dx, dy) {
    yaw += dx
    pitch = clamp(pitch + dy, -1.21, 1.23)
  }
  return {
    turn,
    start(end) {
      d = end ? length - 2.55 : 2.55
      x = walk = 0
      pitch = 0.004
      yaw = end ? PI : 0
    },
    remaining(end) {
      return end ? d : length - d
    },
    tick(held, dt) {
      turn(
        (held('ArrowRight') - held('ArrowLeft')) * dt * 1.8,
        (held('ArrowUp') - held('ArrowDown')) * dt * 1.55,
      )
      const a = held('KeyW') - held('KeyS'),
        b = held('KeyD') - held('KeyA')
      const pace = (dt * (held('ShiftLeft', 'ShiftRight') ? 8.15 : 3.42)) / Math.max(1, Math.hypot(a, b))
      const before = d,
        side = x
      x = clamp(x + pace * (a * Math.sin(yaw) + b * Math.cos(yaw)), -1.521, 1.521)
      d += pace * (a * Math.cos(yaw) - b * Math.sin(yaw))
      if (d < 0.44 || d > length - 0.44) return d < 0.44 ? 0 : 1
      const prev = Math.floor(walk)
      walk += Math.hypot(d - before, x - side) / 0.998
      if (Math.floor(walk) !== prev) tunnelStep()
      eye.position.set(x, 1.679 - 0.035 * Math.cos(2 * PI * walk), -d)
      eye.rotation.set(pitch, -yaw, 0, 'YXZ')
      eye.aspect = innerWidth / innerHeight
      eye.updateProjectionMatrix()
      renderer.render(stage, eye)
      return null
    },
  }
}
