// People in a place of its own: they wait, sit, read their phones, chat, hold on to a rail
// or walk their way. The bodies are the same as in the streets.
import * as T from 'three'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { mat, phone } from './engine.js'
import { toBeSeen } from './seeThrough.js'

const { PI, hypot, sin, cos, atan2, exp, min, max, abs } = Math
const turnTo = (a, b) => atan2(sin(b - a), cos(b - a))

// Whoever the camera stands in is not drawn, as in the streets. Asked for right before each
// picture; without an eye everybody is there again, for a camera with a place of its own.
const drawn = new Set(), feet = { x: 0, y: 0, z: 0 }
export function stepAside(eye) {
  for (const person of drawn) {
    if (!person.shown && !person.out) continue
    const { group } = person.body
    let out = false
    if (eye) {
      group.updateWorldMatrix(true, false)
      const at = group.matrixWorld.elements
      feet.x = at[12]
      feet.y = at[13]
      feet.z = at[14]
      out = !toBeSeen(feet, null, eye, person.out ? 0 : 1)
    }
    if (out || person.out) group.visible = !out && person.shown
    person.out = out
  }
}

// The phone in somebody's hand: one shape and one paint for everybody.
let handset = null
function newPhone() {
  if (!handset) {
    const shape = new T.BoxGeometry(0.074, 0.154, 0.009), dark = new T.MeshStandardMaterial({ color: 0x15171b, roughness: 0.35 }), lit = new T.MeshBasicMaterial({ color: 0x9fb9d6 })
    // The screen is the fifth of the six sides. It comes last, so that the case is one piece.
    const sides = [...shape.index.array]
    shape.setIndex([...sides.slice(0, 24), ...sides.slice(30), ...sides.slice(24, 30)])
    shape.clearGroups()
    shape.addGroup(0, 30, 0)
    shape.addGroup(30, 6, 1)
    handset = [shape, [dark, lit]]
  }
  const o = new T.Mesh(...handset)
  o.name = 'phone'
  o.userData.shared = true
  return o
}
const wrist = new T.Vector3(), tips = new T.Vector3(), other = new T.Vector3(), face = new T.Vector3(), way = new T.Vector3(), side = new T.Vector3(), basis = new T.Matrix4(), turned = new T.Quaternion()
// Puts it into the right hand, or between both, the screen towards the eyes. Once: from
// then on it goes with the hand.
function hold(person) {
  const { bones, group } = person.body, { Hand_R, Hand_L, Fingers_R, Head } = bones, o = (person.phone = newPhone())
  group.updateWorldMatrix(true, true)
  Hand_R.getWorldPosition(wrist)
  Fingers_R.getWorldPosition(tips)
  Head.getWorldPosition(face)
  Hand_L.getWorldPosition(other)
  tips.lerp(wrist, 0.35)
  const both = person.pose === 'sit' && other.distanceTo(wrist) < 0.24
  if (both) tips.lerp(bones.Fingers_L.getWorldPosition(side).lerp(other, 0.35), 0.5)
  // Out of the page, up along the page, and across.
  way.copy(face).sub(tips).normalize()
  other.set(0, 1, 0).addScaledVector(way, -way.y).normalize()
  side.crossVectors(other, way)
  basis.makeBasis(side, other, way)
  o.quaternion.setFromRotationMatrix(basis).premultiply(Hand_R.getWorldQuaternion(turned).invert())
  Hand_R.worldToLocal(o.position.copy(tips).addScaledVector(way, 0.022).addScaledVector(other, 0.035))
  Hand_R.getWorldScale(side)
  o.scale.set(1 / side.x, 1 / side.y, 1 / side.z)
  Hand_R.add(o)
}

// Figures of the city: 2–6 stand and sit well in any scene, 1 is an older woman.
// face: which portrait. shirt: a colour, muted ones look real.
export function outingPeople(scene, plan) {
  const people = []
  let last = -9
  // where: { x, z, y, yaw } with yaw as in the city's compass (0 north, PI / 2 east).
  // pose: stand, sit, phone, chat, lean, hold (a rail over the head), pole (a rail in front).
  function add({ style = 2, face = 0, shirt = 0x8a8f96, serial = people.length, parent = scene, pose = 'stand', x = 0, y, z = 0, yaw = 0, seat = 0.45, name, lines, path, speed = 1.15, solid = true, greets = true, dress }) {
    const body = resident(serial % 7, blob, style, { parent, serial, shirt, tile: face })
    const person = { body, style, serial, pose, seat, name, lines, line: 0, home: PI - yaw, path, step: 0, speed, solid, greets, wave: 0, talk: 0, said: -99, shown: true, parent }
    body.pos.set(x, y ?? max(-1e3, plan?.height(x, z, 0) ?? 0), z)
    body.group.rotation.y = person.home
    body.expression.w = 0.35
    dress?.(body, person)
    people.push(person)
    drawn.add(person)
    return person
  }
  function pose(person, dt, t) {
    const { bones, root } = person.body, k = person.serial
    const arm = (s, up, low, out = 0, across = 0) => {
      const f = s === 'L' ? 1 : -1
      bones['UpperArm_' + s].rotation.set(up, 0, out * f)
      bones['LowerArm_' + s].rotation.set(low, 0, across * f)
    }
    if (person.pose === 'sit') {
      root.position.y = 0.17 + person.seat
      for (const s of ['L', 'R']) {
        const f = s === 'L' ? 1 : -1
        bones['UpperLeg_' + s].rotation.set(-1.5, 0.08 * f, 0)
        bones['LowerLeg_' + s].rotation.set(1.46 + 0.1 * f * (k % 2), 0, 0)
        bones['Foot_' + s].rotation.set(0.04, 0, 0)
      }
      if (k % 3 === 1) {
        // With a phone in the lap.
        arm('L', -0.42, -1.35, -0.05, -0.32)
        arm('R', -0.42, -1.3, -0.05, -0.36)
        bones.Head.rotation.x += 0.34
      } else for (const s of ['L', 'R']) arm(s, -0.3, -0.62, -0.03, -0.2)
      bones.Spine.rotation.x = 0.06
    } else if (person.pose === 'phone') {
      arm('R', -0.62, -1.5, -0.06, -0.24)
      bones.Head.rotation.x += 0.3
    } else if (person.pose === 'chat') {
      const beat = max(0, sin(t * 0.8 + k * 2)) * (0.7 + 0.3 * sin(t * 3.1 + k))
      bones.UpperArm_R.rotation.x -= 0.35 * beat
      bones.LowerArm_R.rotation.x -= 0.9 * beat
    } else if (person.pose === 'hold') {
      // The hand at a rail above, the body gives a little with the ride.
      arm('R', -2.72, -0.42, 0.12, 0)
      bones.Spine.rotation.z += 0.03 * sin(t * 1.3 + k)
    } else if (person.pose === 'pole') arm('R', -1.18, -0.72, -0.02, 0)
    else if (person.pose === 'lean') bones.Spine.rotation.x = -0.05
    if (person.wave > 0) {
      person.wave -= dt
      const up = min(1, person.wave * 3, (1.9 - person.wave) * 4)
      bones.UpperArm_R.rotation.x += (-2.3 - bones.UpperArm_R.rotation.x) * up
      bones.UpperArm_R.rotation.z += (-0.35 - bones.UpperArm_R.rotation.z) * up
      bones.LowerArm_R.rotation.x += (-0.55 - bones.LowerArm_R.rotation.x) * up
      bones.LowerArm_R.rotation.z = 0.4 * sin(person.wave * 11) * up
    }
    const reads = person.pose === 'phone' || (person.pose === 'sit' && k % 3 === 1 && !person.posed)
    if (reads && !person.phone && person.wave <= 0) hold(person)
    if (person.phone) person.phone.visible = reads && person.wave <= 0
    person.posed?.(person, dt, t)
  }
  // Shapes, faces and the spot under the feet belong to everybody in the game. Only the
  // joints and the dyes are a person's own.
  function free(person) {
    drawn.delete(person)
    person.phone?.removeFromParent()
    const gone = []
    person.body.group.traverse((o) => (o.isSkinnedMesh || o.material === mat.shade) && gone.push(o))
    for (const o of gone) {
      if (o.isSkinnedMesh) {
        o.skeleton.dispose()
        o.material.dispose()
      } else o.geometry.dispose()
      o.removeFromParent()
    }
  }
  return {
    people, add,
    remove(person) {
      const i = people.indexOf(person)
      if (i >= 0) people.splice(i, 1)
      person.body.group.removeFromParent()
      free(person)
    },
    // Everybody goes. What they carry stays for the place to clear away.
    clear() {
      for (const person of people.splice(0)) free(person)
    },
    near(p, r = 2.2) {
      let best = null, d = r
      for (const person of people) {
        const q = hypot(person.body.pos.x - p.x, person.body.pos.z - p.z)
        if (person.shown && q < d && abs(person.body.pos.y - p.y) < 1.5) [best, d] = [person, q]
      }
      return best
    },
    greet(p) {
      for (const m of people.filter((q) => q.shown && q.greets && hypot(q.body.pos.x - p.x, q.body.pos.z - p.z) < 6).slice(0, 3)) m.wave = 1.9
    },
    contact(x, z, y, r, visit) {
      for (const { body: { pos }, shown, solid } of people) {
        if (!shown || !solid || abs(pos.y - y) > 1.4) continue
        const dx = x - pos.x, dz = z - pos.z, d = hypot(dx, dz), gap = 0.24 + r
        if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
      }
    },
    // The next line of somebody who has something to say.
    talk(person, speak, seconds = 5) {
      if (!person.lines) return
      speak(person, person.lines[person.line], seconds)
      person.line = (person.line + 1) % person.lines.length
    },
    update(dt, t, p) {
      for (const person of people) {
        const { body } = person, { pos, group } = body
        let speed = 0
        if (person.path) {
          const [tx, tz, ty] = person.path[person.step], dx = tx - pos.x, dz = tz - pos.z, d = hypot(dx, dz)
          const waits = person.wait > 0 || person.talk > 0
          if (person.wait > 0) person.wait -= dt
          if (d < 0.12) {
            const next = person.step + 1
            if (next < person.path.length || person.loop !== false) person.step = next % person.path.length
            else {
              person.path = null
              person.arrived?.(person)
            }
          } else if (!waits && hypot(p.x - pos.x - (dx / d) * 0.5, p.z - pos.z - (dz / d) * 0.5) > 0.62) {
            speed = person.speed
            const go = min(d, speed * dt)
            pos.x += (dx / d) * go
            pos.z += (dz / d) * go
            const floor = ty ?? plan?.height(pos.x, pos.z, pos.y + 0.3)
            if (floor > -1e3) pos.y += (floor - pos.y) * (1 - exp(-dt * 14))
            group.rotation.y += turnTo(group.rotation.y, atan2(dx, dz)) * (1 - exp(-dt * 6))
          }
        }
        const d = hypot(pos.x - p.x, pos.z - p.z)
        person.shown = group.visible = person.hidden ? false : d < (phone ? 34 : 70)
        if (!person.shown) continue
        person.skip = (person.skip ?? person.serial) + 1
        person.rest = (person.rest ?? 0) + dt
        const near = d < (phone ? 9 : 18)
        if (!near && person.skip % 3) continue
        body.move(person.rest, speed, 0, false, 0, near && speed > 0)
        person.rest = 0
        pose(person, dt, t)
        if (person.talk > 0) person.talk -= dt
        group.userData.talking = person.talk > 0
        const off = turnTo(group.rotation.y, atan2(p.x - pos.x, p.z - pos.z))
        if (d < 3.4 && person.greets) {
          if (person.talk > 0 && person.pose !== 'sit' && !person.keeps) group.rotation.y += off * (1 - exp(-dt * 4))
          else if (abs(off) < 1.5 && (person.serial % 2 || person.talk > 0)) body.bones.Head.rotation.y += max(-0.8, min(0.8, off)) * min(1, (3.4 - d) / 1.2)
        } else if (!person.path) group.rotation.y += turnTo(group.rotation.y, person.home) * (1 - exp(-dt * 2))
        last = t
      }
    },
    get last() {
      return last
    },
  }
}
