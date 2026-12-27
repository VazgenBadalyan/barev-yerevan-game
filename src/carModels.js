// The cars drawn in tools/fleet as bodies of the fleet. The files hold the left half of
// each car, the parts it has only once, and one wheel; here they become whole cars.
//   public/models/fleet.glb       the middle and the far shapes, there from the start
//   public/models/fleet-near.glb  the careful ones, fetched once the city stands
// The Niva comes from niva.js. Without the files a simpler body made by code stands in.
import * as T from 'three'
import { buildBody, kinds } from './carShapes.js'
import { nivaCar } from './carNiva.js'

const unit = 4096 // steps of a metre in the files

// One list of numbers of a mesh, and how to walk through it.
function list(a) {
  const inside = a.isInterleavedBufferAttribute
  return { data: inside ? a.data.array : a.array, step: inside ? a.data.stride : a.itemSize, from: inside ? a.offset : 0 }
}
function mesh(models, name) {
  const g = models?.scene.getObjectByName(name)?.geometry
  if (!g) return null
  const { position, normal, _tint, _part } = g.attributes
  return { n: position.count, position: list(position), normal: list(normal), tint: list(_tint), part: list(_part), index: g.index.array }
}

// Room for a whole car, filled piece by piece.
class Frame {
  constructor(corners, entries) {
    this.position = new Float32Array(corners * 3)
    this.normal = new Int8Array(corners * 4)
    this.tint = new Uint8Array(corners * 4)
    this.part = new Uint8Array(corners * 4)
    this.index = corners < 65536 ? new Uint16Array(entries) : new Uint32Array(entries)
    this.corners = this.entries = 0
  }
  // flip: mirrored to the other side. wheel: 1 to 4, on its axle at x, y, z with radius r.
  add(q, { flip = false, wheel = 0, x = 0, y = 0, z = 0, r = 1, turn = false } = {}) {
    const from = this.corners,
      side = flip || turn ? -1 : 1,
      along = turn ? -1 : 1
    for (let i = 0; i < q.n; i++) {
      const p = q.position.from + i * q.position.step,
        n = q.normal.from + i * q.normal.step,
        t = q.tint.from + i * q.tint.step,
        a = q.part.from + i * q.part.step,
        to = from + i
      this.position[to * 3] = x + (side * r * q.position.data[p]) / unit
      this.position[to * 3 + 1] = y + (r * q.position.data[p + 1]) / unit
      this.position[to * 3 + 2] = z + (along * r * q.position.data[p + 2]) / unit
      this.normal[to * 4] = side * q.normal.data[n]
      this.normal[to * 4 + 1] = q.normal.data[n + 1]
      this.normal[to * 4 + 2] = along * q.normal.data[n + 2]
      for (let k = 0; k < 4; k++) {
        this.tint[to * 4 + k] = q.tint.data[t + k]
        this.part[to * 4 + k] = q.part.data[a + k]
      }
      this.part[to * 4 + 2] = wheel
    }
    // Seen in a mirror, a face goes round the other way.
    for (let i = 0; i < q.index.length; i += 3) {
      this.index[this.entries + i] = from + q.index[i]
      this.index[this.entries + i + 1] = from + q.index[i + (flip ? 2 : 1)]
      this.index[this.entries + i + 2] = from + q.index[i + (flip ? 1 : 2)]
    }
    this.corners += q.n
    this.entries += q.index.length
  }
  done() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(this.position, 3))
    g.setAttribute('normal', new T.BufferAttribute(this.normal, 4, true))
    g.setAttribute('tint', new T.BufferAttribute(this.tint, 4, true))
    g.setAttribute('part', new T.BufferAttribute(this.part, 4, true))
    g.setIndex(new T.BufferAttribute(this.index, 1))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
}

// The room for the shapes of all cars together: corners, and entries in the list of
// faces. Computers keep three levels of each car, phones only the two lighter ones.
export const room = { computer: [1250000, 3000000], phone: [380000, 860000] }

// Is the careful shape of this car here, or does the middle one have to do?
export const careful = (b, near) => (b.tuned ? !!near : !b.model || !!near?.scene.getObjectByName(`${b.model}-0`))

const places = (b, out) => b.axles.flatMap((z, k) => [1, -1].map((side) => ({ x: side * (b.wide / 2 - b.inset - out), z, wheel: 1 + k * 2 + (side > 0 ? 0 : 1), side })))

export function carGeometry(b, level, models, near) {
  if (b.tuned) return tunedNiva(b, level, level ? models : near ?? models)
  // Panel by panel up to where nobody can see that any more.
  if (b.panels && level < 2) return nivaCar(level)
  const file = level ? models : near,
    half = b.model && mesh(file, `${b.model}-${level}`)
  if (!half) return byCode(b, level)
  const one = mesh(file, `${b.model}-one-${level}`),
    wheel = mesh(file, `${b.model}-wheel-${level}`)
  const frame = new Frame(half.n * 2 + (one?.n ?? 0) + wheel.n * 4, half.index.length * 2 + (one?.index.length ?? 0) + wheel.index.length * 4)
  frame.add(half)
  frame.add(half, { flip: true })
  if (one) frame.add(one)
  // The wheels on the right are the same ones, turned round.
  for (const q of places(b, b.rim)) frame.add(wheel, { ...q, y: b.wheel, r: b.wheel, turn: q.side < 0 })
  return frame.done()
}

// The body made by code, stretched to the measures of the car it stands in for.
function byCode(b, level) {
  const like = b.like ?? b,
    g = buildBody(like, level),
    p = g.attributes.position.array
  if (like === b) return g
  const x = b.wide / like.wide,
    y = b.high / like.high,
    z = b.long / like.long
  for (let i = 0; i < p.length; i += 3) (p[i] *= x), (p[i + 1] *= y), (p[i + 2] *= z)
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

// The Niva of the young: its body a hand higher, big alloys that stand out a little, and
// round lamps with a ring of light diodes. 65 marks them for carPaint.js.
function tunedNiva(b, level, models) {
  const g = level < 2 ? nivaCar(level) : buildBody(b.facts, 2),
    { lift, wide } = b.tuned,
    plain = b.facts
  const p = g.attributes.position.array,
    t = g.attributes.tint.array,
    a = g.attributes.part.array,
    alloy = mesh(models, `gclass-wheel-${level}`)
  const grown = b.wheel / plain.wheel
  for (let i = 0; i < p.length / 3; i++) {
    const wheel = a[i * 4 + 2]
    if (!wheel) {
      p[i * 3 + 1] += lift
      if (t[i * 4 + 3] === kinds.lamp || (level === 2 && t[i * 4 + 3] === kinds.head)) {
        const [cx, cy, r] = plain.round[0]
        a[i * 4] = Math.max(1, Math.min(254, Math.round(128 + ((p[i * 3] - Math.sign(p[i * 3]) * cx) / r) * 122)))
        a[i * 4 + 1] = Math.max(1, Math.min(254, Math.round(128 + ((p[i * 3 + 1] - lift - cy) / r) * 122)))
        t[i * 4] = 65
        t[i * 4 + 3] = kinds.head
      }
    } else {
      // The wheels made by code grow about their hub.
      const z = b.axles[wheel < 3 ? 0 : 1]
      p[i * 3] += Math.sign(p[i * 3]) * wide
      p[i * 3 + 1] = b.wheel + (p[i * 3 + 1] - plain.wheel) * grown
      p[i * 3 + 2] = z + (p[i * 3 + 2] - z) * grown
    }
  }
  if (!alloy) return finish(g)
  // Real alloys instead of the steel wheels.
  const kept = [],
    index = g.index.array
  for (let i = 0; i < index.length; i += 3) if (!a[index[i] * 4 + 2]) kept.push(index[i], index[i + 1], index[i + 2])
  const used = new Map()
  for (const i of kept) if (!used.has(i)) used.set(i, used.size)
  const frame = new Frame(used.size + alloy.n * 4, kept.length + alloy.index.length * 4)
  for (const [i, to] of used) {
    for (let k = 0; k < 3; k++) frame.position[to * 3 + k] = p[i * 3 + k]
    for (let k = 0; k < 4; k++) {
      frame.normal[to * 4 + k] = g.attributes.normal.array[i * 4 + k]
      frame.tint[to * 4 + k] = t[i * 4 + k]
      frame.part[to * 4 + k] = a[i * 4 + k]
    }
  }
  kept.forEach((i, k) => (frame.index[k] = used.get(i)))
  frame.corners = used.size
  frame.entries = kept.length
  for (const q of places({ ...b, inset: 0 }, 0.13)) frame.add(alloy, { ...q, y: b.wheel, r: b.wheel, turn: q.side < 0 })
  return frame.done()
}
function finish(g) {
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}
