// The drinking fountains of the city. Every one keeps its own stone for ever, see
// pulpulakPlan.json. Four things are drawn for all that are near: the stones, their
// shadow, the jets and the wet floor. The lists are filled anew after a few metres.
import * as T from 'three'
import { phone, scene } from './engine.js'
import { handOver } from './smallNumbers.js'
import { taps } from './invitations.js'
import { kinds, room, shape } from './pulpulakShapes.js'
import { pulpulakStone, running } from './pulpulakStone.js'
import { pulpulakFloor, pulpulakJets } from './pulpulakWater.js'
import { fountainAt, nearestWater, wallsOf, within } from './pulpulakPlaces.js'
import { carWall } from './carWalls.js'

const reach = 115, // metres a common one is drawn
  fineTo = 25,
  jetsTo = 60
export function streetSprings() {
  // A shape is made when it is first needed.
  const stones = new T.BatchedMesh(24, room.corners, room.entries, pulpulakStone())
  stones.frustumCulled = false
  stones.sortObjects = false
  stones.castShadow = stones.receiveShadow = true
  stones.name = 'pulpulaks'
  const jets = pulpulakJets(40),
    floor = pulpulakFloor(24)
  scene.add(stones, jets.mesh, floor.mesh)
  const made = new Map()
  const model = (kind, fine) => {
    const key = kind + (fine ? ' near' : ' far')
    if (!made.has(key)) made.set(key, stones.addGeometry(shape(kind, fine)))
    return made.get(key)
  }
  // The two big ones take a moment, so they are made while the city loads, not on the way.
  // A phone makes them all at once and keeps none of them twice.
  const early = phone ? kinds : ['seven', 'north']
  for (const kind of early) for (const fine of [true, false]) stones.getBoundingSphereAt(model(kind, fine), new T.Sphere())
  if (phone) handOver(stones.geometry)
  const near = [],
    m = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, 'YXZ'),
    one = new T.Vector3(1, 1, 1),
    tint = new T.Color()
  let lastX = Infinity,
    lastZ = Infinity,
    used = 0,
    before = 0
  function refresh(eye) {
    const now = performance.now() / 1000
    running.value += Math.min(0.1, Math.max(0, now - before))
    before = now
    if ((eye.x - lastX) ** 2 + (eye.z - lastZ) ** 2 < 9) return
    lastX = eye.x
    lastZ = eye.z
    near.length = 0
    jets.begin()
    floor.begin()
    let n = 0
    for (const tap of taps) {
      const d2 = (eye.x - tap.x) ** 2 + (eye.z - tap.z) ** 2
      if (d2 > 240 ** 2) continue
      const f = fountainAt(tap)
      if (!f || d2 > (f.size.far ?? reach) ** 2) continue
      if (d2 < reach ** 2) near.push(f)
      p.set(f.x, f.y, f.z)
      m.compose(p, q.setFromEuler(e.set(f.leanX, f.turn, f.leanZ)), one)
      const id = model(f.kind, d2 < fineTo ** 2)
      if (n >= used) {
        stones.addInstance(id)
        used++
      }
      stones.setGeometryIdAt(n, id)
      stones.setMatrixAt(n, m)
      stones.setColorAt(n, tint.setScalar(f.shade))
      stones.setVisibleAt(n, true)
      n++
      if (d2 > jetsTo ** 2) continue
      for (const s of f.mouths) jets.add(s.x, s.y, s.z, f.turn, s.rise, s.out, s.seed)
      floor.add(f.x, f.y + (f.size.floor ?? 0), f.z, f.turn, f.slopeX, f.slopeZ, f.half, f.size.wet, f.size.puddle)
    }
    // They stop a car as well, and stay: nobody breaks a pulpulak.
    carWall.bring('springs', near.flatMap(wallsOf))
    for (let k = n; k < used; k++) stones.setVisibleAt(k, false)
    stones.visible = n > 0
    jets.end()
    floor.end()
  }
  function hit(x, z, extra, height) {
    for (const f of near) if (Math.abs(height - f.y) < 1.05 && within(f, x, z, extra)) return true
    return false
  }
  // The nearest water, for whoever is thirsty: see fountainAt for what is in it.
  function drinkAt(x, z, away) {
    let best = null,
      least = away * away
    for (const f of near) {
      // Far ones first by the middle of the stone, the seven bowls are 0.76 from it.
      if (Math.abs(f.x - x) > away + 1.3 || Math.abs(f.z - z) > away + 1.3) continue
      const q = nearestWater(f, x, z),
        d = (q.x - x) ** 2 + (q.z - z) ** 2
      if (d < least) {
        least = d
        best = q
      }
    }
    return best
  }
  return { refresh, hit, drinkAt }
}
