// The inside of whatever car you drive, with you at the wheel. The fleet paints a dim
// cabin on its windows, see carPaint.js. That is enough for traffic, but not for the one
// car you look at all the time. For that car the painted windows go, and here come clear
// panes, the inner side of its own body, seats, a dashboard and the seated player. The
// Niva has a cabin of its own in nivaCabin.js.
import * as T from 'three'
import { bodies } from './carBodies.js'
import { carGeometry } from './carModels.js'
import { Batch, cabin as seats, looks } from './carParts.js'
import { kinds } from './carShapes.js'
import { clearGlass, finish } from './carFinish.js'
import { nivaWheel } from './niva.js'
import { lineWith } from './dents.js'

// In the Niva the windscreen stands this far ahead, and its roof and window sill are this
// high. The seated figure fits there, so every other car is measured against it.
const known = { screen: 0.61, top: 0.25, roof: 1.62, sill: 1.11 }
const { min, max } = Math
// The steel truck has a closed body under its glass, so its windows stay painted.
export const sealed = new Set(['cyber'])

// The faces of a car without its wheels, as numbers of their first corner in the index:
// the windscreen, the other windows, and the body.
function sort(g, high) {
  const p = g.attributes.position.array,
    tint = g.attributes.tint.array,
    part = g.attributes.part.array,
    index = g.index.array
  const list = { front: [], rest: [], body: [] }
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]
    if (part[(a / 3) * 4 + 2]) continue
    if (tint[(a / 3) * 4 + 3] !== kinds.glass) {
      list.body.push(i)
      continue
    }
    // Not the glass over the lamps.
    if (min(p[a + 1], p[b + 1], p[c + 1]) < high * 0.5) continue
    // Which way the pane looks: forward, and in the front half, it is the windscreen.
    const [ux, uy, uz, vx, vy, vz] = [0, 1, 2].map((k) => p[b + k] - p[a + k]).concat([0, 1, 2].map((k) => p[c + k] - p[a + k]))
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx
    const ahead = nz > 0.3 * Math.hypot(nx, ny, nz) && min(p[a + 2], p[b + 2], p[c + 2]) > 0
    list[ahead ? 'front' : 'rest'].push(i)
  }
  return list
}

// Faces as a shape of their own, with the round normals they had. size: numbers in a
// colour. tone writes the colour of a corner that is this high.
function shape(g, faces, size, tone) {
  const { position: p, normal: n } = g.attributes,
    index = g.index.array,
    count = faces.length * 3
  const position = new Float32Array(count * 3),
    normal = new Float32Array(count * 3),
    color = new Float32Array(count * size)
  let to = 0
  for (const i of faces)
    for (let k = 0; k < 3; k++, to++) {
      const from = index[i + k]
      for (let j = 0; j < 3; j++) {
        position[to * 3 + j] = p.array[from * 3 + j]
        normal[to * 3 + j] = n.array[from * 4 + j] / 127
      }
      color.set(tone(position[to * 3 + 1]), to * size)
    }
  const part = new T.BufferGeometry()
  part.setAttribute('position', new T.BufferAttribute(position, 3))
  part.setAttribute('normal', new T.BufferAttribute(normal, 3))
  part.setAttribute('color', new T.BufferAttribute(color, size))
  return part
}

// Where the driver of this car sits: the middle of the steering wheel, and what is around it.
function measure(g, { front, rest, body }, { high, wide }) {
  const p = g.attributes.position.array,
    index = g.index.array
  const each = (faces, f) => {
    for (const i of faces) for (let k = 0; k < 3; k++) f(p[index[i + k] * 3], p[index[i + k] * 3 + 1], p[index[i + k] * 3 + 2])
  }
  let top = Infinity,
    screen = 0,
    sill = Infinity,
    back = Infinity
  each(front, (x, y, z) => ((top = min(top, z)), (screen = max(screen, z))))
  // The sill beside the seat, not that of a small pane further back.
  each(rest, (x, y, z) => {
    back = min(back, z)
    if (x > wide * 0.36 && z > -0.6) sill = min(sill, y)
  })
  // The roof straight over the driver.
  const ray = new T.Ray(new T.Vector3(0.36, high * 0.7, -0.3), new T.Vector3(0, 1, 0)),
    [a, b, c, hit] = Array.from({ length: 4 }, () => new T.Vector3())
  let roof = 0
  for (const i of [...body, ...rest, ...front]) {
    a.fromArray(p, index[i] * 3)
    b.fromArray(p, index[i + 1] * 3)
    c.fromArray(p, index[i + 2] * 3)
    if (max(a.y, b.y, c.y) > high * 0.8 && ray.intersectTriangle(a, b, c, false, hit)) roof = max(roof, hit.y)
  }
  // What stands on the roof of a patrol car is not its roof.
  roof = min(roof || high, high)
  return {
    x: min(0.39, (nivaWheel[0] * wide) / 1.68),
    y: nivaWheel[1] + min(roof - known.roof, sill - known.sill + 0.1),
    // In a van one sits right behind the windscreen.
    z: high > 2.1 ? screen - 0.5 : nivaWheel[2] + (top - known.top) * 0.5 + (screen - known.screen) * 0.25,
    sill,
    screen,
    back,
    roof,
  }
}

const dark = new T.Color(0x24262a).toArray(),
  pale = new T.Color(0x6f6c66).toArray(),
  clear = [...new T.Color(0x93a8a6).toArray(), 0.16]

// All that never changes for a kind of car.
export function cabinParts(name, models) {
  const own = bodies[name],
    g = carGeometry(own, 1, models),
    faces = sort(g, own.high),
    at = measure(g, faces, own)
  // The body as seen from the seats: pale above the windows, dark below.
  const pillar = at.sill + (at.roof - at.sill) * 0.6
  const walls = shape(g, faces.body, 3, (y) => (y > pillar ? pale : dark))

  const room = new Batch(),
    inner = min(own.wide - 0.3, 1.56),
    van = own.high > 2.1,
    long = min(1.62, at.z - at.back - 0.25)
  seats(room, [at.x, at.y, at.z], { wide: inner, rear: !van && long > 1.2, long, old: name === 'lada07' })
  // From the dashboard to the windscreen, and from the bench to the rear window. Behind
  // the seats of a van comes a wall.
  const shelf = min(at.sill, at.y + 0.06) - 0.03,
    from = at.z + 0.3,
    end = at.z - long - 0.08
  if (at.screen - from > 0.05) room.box(looks.dark, 0, shelf, (from + at.screen) / 2, inner, 0.03, at.screen - from + 0.06)
  if (van) room.box(looks.cloth, 0, at.y + 0.1, at.z - 1.05, inner + 0.1, 1.5, 0.04)
  else if (end - at.back > 0.1) room.box(looks.cloth, 0, shelf - 0.02, (end + at.back) / 2, inner, 0.03, end - at.back)
  const parts = { at, walls, room: room.geometry(), front: shape(g, faces.front, 4, () => clear), rest: shape(g, faces.rest, 4, () => clear) }
  g.dispose()
  return parts
}

// How much of the inside a foil hides. The windscreen stays clear, whoever drives.
export const covered = (foil) => 0.16 + 0.42 * min(1, foil)

const made = new Map()
let lining, upholstery
export function carCabin(name, models, foil = 0) {
  if (!made.has(name)) made.set(name, cabinParts(name, models))
  const { at, walls, room, front, rest } = made.get(name)
  lining ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.BackSide })
  upholstery ??= finish()
  const root = new T.Group()
  root.name = 'Car cabin'
  root.visible = false
  const add = (part, g, material) => {
    const mesh = new T.Mesh(g, material)
    mesh.name = part
    root.add(mesh)
    return mesh
  }
  const shaded = rest.clone()
  for (let i = 0; i < shaded.attributes.color.count; i++) shaded.attributes.color.setW(i, covered(foil))
  const inside = add('Car lining', walls, lining)
  add('Car seats', room, upholstery)
  add('Car windscreen', front, clearGlass()).renderOrder = 1
  const panes = add('Car windows', shaded, clearGlass())
  panes.renderOrder = 1
  // The seated figure is posed for the wheel of the Niva, so its place moves instead.
  const place = new T.Group()
  place.name = 'Driver seat'
  place.position.set(at.x - nivaWheel[0], at.y - nivaWheel[1], at.z - nivaWheel[2])
  root.add(place)
  let who = null
  return {
    root,
    sit(driver) {
      if (who !== driver && who?.parent === place) place.remove(who)
      if (driver && driver.parent !== place) place.add(driver)
      who = driver
      root.visible = !!driver
    },
    // What happened to the outside is seen from inside too.
    bend(dents) {
      lineWith(inside, walls, dents)
      lineWith(panes, shaded, dents)
    },
    // Nothing of it comes later, unlike the careful Niva.
    careful() {},
    // Another car stands here now. The shapes are kept, only the tinted copy goes.
    gone() {
      this.sit(null)
      root.removeFromParent()
      this.bend(null)
      shaded.dispose()
    },
  }
}
