// People on Aragats: hikers with rucksacks on the track, a few who rest by the lake
// and on the peak, and Mushegh next to the cross.
import * as T from 'three'
import { arrival, faces } from './engine.js'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { palmOffset } from './sleeves.js'
import { chance } from './aragatsGround.js'
import { mushegh } from './mushegh.js'
import { trail } from './aragatsTrail.js'
import { drenched, splashed } from './splashed.js'

const { PI, hypot, sin, cos, atan2, exp, min, max, abs, floor } = Math
const turnTo = (a, b) => atan2(sin(b - a), cos(b - a))

export const greetings = [
  ['Բարև ձեզ։', 'Hello!'],
  ['Ուժեղ կացեք։', 'Stay strong!'],
  ['Ի՜նչ տեսարան է։', 'What a view!'],
  ['Մի շտապեք, օդը նոսր է։', 'Take it slow, the air is thin.'],
  ['Բարի ճանապարհ։', 'Have a good way!'],
  ['Խաշը սպասում է ներքևում։', 'The khash is waiting down there.'],
  ['Բարև։ Քիչ մնաց։', 'Hi! Not far now.'],
  ['Վերևում քամի է։', 'It is windy at the top.'],
]
export const musheghLines = [
  ['Բարև, ջան։ Հասա՜ր։', 'Hello! You made it.'],
  ['Սա հարավային գագաթն է՝ 3879 մետր։', 'This is the southern peak, 3,879 metres.'],
  ['Նայիր ներքև. սա հրաբխի խառնարանն է։', 'Look down there. That is the crater of the volcano.'],
  ['Դիմացը հյուսիսային գագաթն է, ամենաբարձրը Հայաստանում։', 'The northern peak across from us is the highest in Armenia.'],
  ['Շրջվիր. պարզ օրը երևում է Արարատը։', 'Now turn around. On a clear day you can see Ararat.'],
]

const looks = [
  // figure, face, shirt, rucksack
  [3, 8, 0xd9d2c4, 0xc8452c], [5, 2, 0xffffff, 0x2c6e8f], [6, 11, 0xb9c4cf, 0x3f6b3a], [2, 3, 0xf0d9a0, 0xd98a24],
  [4, 13, 0xffffff, 0x7a2f3c], [3, 14, 0x9fc0d8, 0x2b3f63], [6, 15, 0xe0c4a0, 0xb33a2e], [5, 0, 0xffd9d9, 0x5a4a86],
  [2, 6, 0xc9e0c4, 0x26736b], [4, 12, 0xffffff, 0xd2a12c],
]

// Boxes with soft corners in one mesh.
function bundle() {
  const v = [], n = [], c = [], tint = new T.Color()
  const add = (g, color) => {
    const h = g.index ? g.toNonIndexed() : g
    tint.set(color)
    v.push(...h.attributes.position.array)
    n.push(...h.attributes.normal.array)
    for (let i = 0; i < h.attributes.position.count; i++) c.push(tint.r, tint.g, tint.b)
  }
  return {
    // A sphere pressed towards a box.
    pad(x, y, z, w, h, d, color, square = 0.55) {
      const g = new T.SphereGeometry(1, 14, 10), p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const q = [p.getX(i), p.getY(i), p.getZ(i)].map((k) => Math.sign(k) * abs(k) ** square)
        p.setXYZ(i, q[0] * w, q[1] * h, q[2] * d)
      }
      g.computeVertexNormals()
      add(g.translate(x, y, z), color)
    },
    rod(x, y, z, r, l, color, turn = 0) {
      add(new T.CylinderGeometry(r, r, l, 10).rotateZ(turn).translate(x, y, z), color)
    },
    strap(points, r, color) {
      add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((q) => new T.Vector3(...q))), 14, r, 5).scale(1, 1, 1), color)
    },
    done(material) {
      const g = new T.BufferGeometry()
      for (const [k, list] of [['position', v], ['normal', n], ['color', c]]) g.setAttribute(k, new T.Float32BufferAttribute(list, 3))
      const m = new T.Mesh(g, material)
      m.castShadow = true
      return m
    },
  }
}

// Coordinates from the chest joint, in metres of the scan: y up, z forward.
function rucksack(material, color, i) {
  const b = bundle(), dark = new T.Color(color).multiplyScalar(0.55), back = -0.235
  b.pad(0, 0.0, back, 0.15, 0.235, 0.095, color)
  b.pad(0, 0.225, back + 0.005, 0.148, 0.055, 0.1, dark)
  b.pad(0, -0.07, back - 0.09, 0.11, 0.115, 0.04, dark)
  for (const s of [-1, 1]) b.pad(s * 0.158, -0.11, back, 0.026, 0.09, 0.06, dark)
  if (i % 3) b.rod(0, i % 2 ? 0.315 : -0.275, back, 0.058, 0.4, [0x4b7a8c, 0xd8c04a, 0x6b7a4a][i % 3], PI / 2)
  b.rod(0.178, -0.06, back, 0.033, 0.2, 0xb8d4dc)
  b.rod(0.178, 0.055, back, 0.02, 0.035, 0x2b3a44)
  for (const s of [-1, 1])
    b.strap([[s * 0.09, 0.19, -0.16], [s * 0.115, 0.232, -0.07], [s * 0.12, 0.2, 0.03], [s * 0.115, 0.09, 0.105], [s * 0.13, -0.03, 0.1], [s * 0.165, -0.13, -0.05]], 0.015, dark)
  return b.done(material)
}
// Fitted to the scan: how high, wide and deep that head is, hair included.
function hat(material, i, geometry) {
  const p = geometry.attributes.position
  let up = 0, wide = 0, front = 0, back = 0
  for (let k = 0; k < p.count; k++) {
    const y = p.getY(k) - 0.632
    if (y < 0.13) continue
    up = max(up, y)
    if (y > 0.15) {
      wide = max(wide, abs(p.getX(k)))
      front = max(front, p.getZ(k) + 0.01)
    }
    if (y > 0.18) back = max(back, -p.getZ(k) - 0.01)
  }
  back = min(back, 0.125)
  const color = [0xd9cba8, 0x2f4a66, 0xa8382e, 0x5c6a4c][i % 4], brim = i % 2, rim = up - 0.088
  const w = wide + 0.016, d = (front + back) / 2 + 0.018, z = (front - back) / 2
  const g = new T.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI * 0.5).scale(w, up - rim + 0.022, d).translate(0, rim, z)
  const b = bundle()
  // Tipped a little, so that it sits lower at the back.
  if (brim) b.pad(0, rim, z, w * 1.55, 0.006, d * 1.45, color, 1)
  else b.pad(0, rim + 0.002, z + d * 0.95, w * 0.82, 0.006, 0.075, color, 0.9)
  const m = b.done(material), cap = new T.Mesh(g, new T.MeshLambertMaterial({ color, side: T.DoubleSide }))
  cap.castShadow = true
  m.add(cap)
  m.rotation.x = -0.1
  return m
}
function pole(material) {
  const b = bundle()
  b.rod(0, -0.5, 0, 0.009, 1.12, 0xa8adb2)
  b.rod(0, 0.02, 0, 0.018, 0.13, 0x2a2a2a)
  b.rod(0, -0.98, 0, 0.034, 0.008, 0x2a2a2a)
  return b.done(material)
}

export function aragatsPeople(world, phone) {
  const { ground, scene } = world, { track, top } = ground
  const gear = new T.MeshLambertMaterial({ vertexColors: true })
  const people = []
  const { length, spot, nearest } = trail(track)

  function add(look, serial, more) {
    const [usual, tile, shirt, color] = looks[look % looks.length], style = more.style ?? usual
    const body = resident(look % 7, blob, style, { parent: scene, serial, shirt, tile })
    const person = { body, style, look, speed: more.fixed ? 0 : 1.2, wave: 0, said: -99, shown: true, ...more }
    body.expression.w = 0.4
    if (more.pack !== false) {
      person.sack = rucksack(gear, color, look + serial)
      body.bones.Chest.add(person.sack)
    }
    if ((look + serial) % 3 && more.pack !== false)
      arrival(faces[style], () => {
        person.hat = hat(gear, look + serial, body.group.getObjectByProperty('isSkinnedMesh', true).geometry)
        body.bones.Head.add(person.hat)
      })
    person.poles = more.poles && ['R', 'L'].map((side) => {
      const m = pole(gear)
      palmOffset(m.position, style, side)
      body.bones['LowerArm_' + side].add(m)
      return m
    })
    people.push(person)
    return person
  }

  // Twos and threes on the track. Whoever falls far behind you turns up again
  // further along, so the climb never feels empty and never needs a crowd.
  const reach = phone ? 130 : 240, groups = []
  for (let g = 0; g < (phone ? 4 : 7); g++) {
    const way = chance(g, 401) < 0.6 ? 1 : -1, size = 1 + (g % 3 === 0) + (g % 2), side = way > 0 ? 1 : -1
    const group = { s: 40 + g * (reach / 3.6), way, speed: (way > 0 ? 0.92 : 1.25) + chance(g, 402) * 0.25, side, members: [] }
    for (let k = 0; k < size; k++)
      group.members.push(add(g * 3 + k, g * 5 + k, { group, behind: k * 1.9, lane: side * (2 + (k % 2) * 0.75), poles: chance(g, k, 403) < 0.7 }))
    groups.push(group)
  }
  const stay = (look, serial, x, z, face, pose, more = {}) => {
    const person = add(look, serial, { fixed: true, pose, home: face, ...more })
    person.body.pos.set(x, ground.height(x, z), z)
    person.body.group.rotation.y = face
    return person
  }
  // A face of 0 looks south (+z), PI looks north over the crater.
  const seats = []
  function stone(x, z, w) {
    const g = new T.DodecahedronGeometry(1, 1)
    g.scale(w, 0.46, w * 0.8)
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: 0x776b62, flatShading: true }))
    m.position.set(x, ground.height(x, z) - 0.02, z)
    m.rotation.y = x * 3
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    seats.push([x, z, w * 0.9])
  }
  const tx = top.x, tz = top.z
  stone(tx - 5.2, tz + 1.2, 0.62)
  stone(tx - 3.9, tz + 2.6, 0.55)
  stay(5, 61, tx - 5.2, tz + 1.05, PI * 0.85, 'sit', { pack: false })
  stay(3, 62, tx - 3.9, tz + 2.45, -PI * 0.7, 'sit', { pack: false })
  stay(8, 63, tx + 4.6, tz - 0.6, PI * 0.95, 'photo')
  const guide = stay(4, 71, tx + 0.1, tz - 1.5, 0.2, 'stand', { pack: false, name: 'Mushegh', line: 0, style: 3 })
  mushegh(guide.body, (use) => arrival(faces[guide.style], use))
  guide.body.group.scale.setScalar(0.985)
  // She cooks the khash overnight, and stands by the tables of the restaurant.
  const cook = stay(1, 72, 8.1, -51.6, -PI * 0.7, 'stand', { pack: false, name: 'Hasmik' })
  // By the lake.
  stay(1, 64, -8.4, -3.2, -PI * 0.75, 'photo')
  stay(6, 65, -9.7, -1.6, PI * 0.45, 'chat')
  stay(0, 66, -8.3, -1.1, -PI * 0.55, 'chat')
  stay(9, 67, ground.map.cross[0] + 2.2, ground.map.cross[1] + 1.8, 0.7, 'stand')
  stay(7, 68, ground.map.cross[0] + 3.5, ground.map.cross[1] + 1.2, 0.5, 'photo')

  // Arms and legs after the stride has set them.
  function pose(person, dt, t) {
    const { bones, root } = person.body, k = person.serial ?? person.look
    if (person.pose === 'sit') {
      root.position.y = 0.55
      for (const s of ['L', 'R']) {
        const f = s === 'L' ? 1 : -1
        bones['UpperLeg_' + s].rotation.set(-1.5, 0.1 * f, 0)
        bones['LowerLeg_' + s].rotation.set(1.42 + 0.12 * f, 0, 0)
        bones['Foot_' + s].rotation.set(0.05, 0, 0)
        bones['UpperArm_' + s].rotation.set(-0.3, 0, -0.03 * f)
        bones['LowerArm_' + s].rotation.set(-0.52, 0, -0.16 * f)
      }
      bones.Spine.rotation.x = 0.12
    } else if (person.pose === 'photo') {
      for (const s of ['L', 'R']) {
        const f = s === 'L' ? 1 : -1
        bones['UpperArm_' + s].rotation.set(-1.02 + 0.03 * sin(t * 0.7 + k), 0, -0.1 * f)
        bones['LowerArm_' + s].rotation.set(-1.12, 0, -0.42 * f)
      }
    } else if (person.pose === 'chat') {
      const beat = max(0, sin(t * 0.8 + k * 2)) * (0.7 + 0.3 * sin(t * 3.1 + k))
      bones.UpperArm_R.rotation.x -= 0.35 * beat
      bones.LowerArm_R.rotation.x -= 0.9 * beat
    } else if (person.poles && person.poles[0].visible) {
      // Elbows bent, the poles swing opposite to the legs.
      for (const [i, s] of ['R', 'L'].entries()) {
        const swing = bones['UpperArm_' + s].rotation.x, upper = -0.3 + swing * 0.8, lower = -0.88
        bones['UpperArm_' + s].rotation.set(upper, 0, bones['UpperArm_' + s].rotation.z)
        bones['LowerArm_' + s].rotation.set(lower, 0, 0)
        person.poles[i].rotation.set(-upper - lower + 0.22 - swing * 0.5, 0, 0)
      }
    }
    if (person.wave > 0) {
      person.wave -= dt
      const up = min(1, person.wave * 3, (1.9 - person.wave) * 4)
      bones.UpperArm_R.rotation.x += (-2.3 - bones.UpperArm_R.rotation.x) * up
      bones.UpperArm_R.rotation.z += (-0.35 - bones.UpperArm_R.rotation.z) * up
      bones.LowerArm_R.rotation.x += (-0.55 - bones.LowerArm_R.rotation.x) * up
      bones.LowerArm_R.rotation.z = 0.4 * sin(person.wave * 11) * up
    }
  }

  let last = -1, turn = 0, was = -1e4
  const { splash, pursue } = splashed()
  // Friends wait for somebody who was hit or splashed.
  const waits = (g) => g.members.some((m) => m.hit || m.chase || m.wet > 0)
  return {
    people, guide, cook, splash,
    // Somebody close enough to talk to, the nearest first.
    near(p, r = 2.6) {
      let best = null, d = r
      for (const person of people) {
        const q = hypot(person.body.pos.x - p.x, person.body.pos.z - p.z)
        if (q < d && abs(person.body.pos.y - p.y) < 1.8) [best, d] = [person, q]
      }
      return best
    },
    // The last two are for the upper half of the mountain.
    words: (person, a) => greetings[floor(a * (greetings.length - (person.body.pos.y > 400 ? 0 : 2)))],
    // You wave, and up to three people wave back.
    greet(p) {
      const list = people.filter((m) => m.shown && !m.hit && !m.chase && !(m.wet > 0) && hypot(m.body.pos.x - p.x, m.body.pos.z - p.z) < 7).slice(0, 3)
      for (const m of list) m.wave = 1.9
      return list
    },
    contact(x, z, r, visit) {
      for (const { body: { pos }, shown } of people) {
        if (!shown) continue
        const dx = x - pos.x, dz = z - pos.z, d = hypot(dx, dz), gap = 0.3 + r
        if (d < gap) visit(dx / (d || 1), dz / (d || 1), gap - d)
      }
      for (const [a, b, w] of seats) {
        const dx = x - a, dz = z - b, d = hypot(dx, dz)
        if (d < w + r) visit(dx / (d || 1), dz / (d || 1), w + r - d)
      }
    },
    // Water in reply goes through toss; chaseFloor says where a chase may run.
    update(dt, t, p, driving, greet, toss, chaseFloor) {
      const here = nearest(p)
      // After a jump along the track people are already spread out around you.
      if (abs(here.s - was) > 120) {
        const lo = max(6, here.s - reach), hi = min(length - 12, here.s + reach)
        for (const [i, g] of groups.entries()) {
          if (waits(g)) continue
          g.s = lo + ((i + 0.5 + chance(i, floor(here.s), 415) * 0.6 - 0.3) / groups.length) * (hi - lo)
          for (const m of g.members) m.fresh = true
        }
      }
      was = here.s
      for (const g of groups) {
        if (waits(g)) continue
        g.s += g.way * g.speed * dt
        const lo = max(4, here.s - reach), hi = min(length - 12, here.s + reach)
        if (g.s > hi + 25 || g.s < lo - 25 || g.s > length - 10 || g.s < 3) {
          // Out of sight on the far side, and coming towards you more often than not.
          turn++
          const ahead = hi >= length - 14 ? false : lo <= 6 ? true : driving ? chance(turn, 411) < 0.75 : chance(turn, 411) < 0.55
          g.s = ahead ? hi - chance(turn, 412) * 40 : lo + chance(turn, 412) * 40
          // At the ends of the track there is less room, so people start there.
          g.way = ahead ? (chance(turn, 413) < 0.65 ? -1 : 1) : chance(turn, 413) < 0.65 ? 1 : -1
          if (g.s > length - 60) g.way = -1
          if (g.s < 60) g.way = 1
          g.speed = (g.way > 0 ? 0.92 : 1.25) + chance(turn, 414) * 0.25
          for (const m of g.members) m.fresh = true
        }
      }
      for (const person of people) {
        const { body } = person, { pos, group } = body
        let speed = 0
        if (person.hit || person.chase) {
          person.shown = group.visible = hypot(pos.x - p.x, pos.z - p.z) < (phone ? 95 : 190)
          if (person.hit || pursue(person, dt, p, chaseFloor, toss, driving)) continue
        }
        const wet = person.wet > 0
        if (person.group && !waits(person.group)) {
          const g = person.group, q = spot(min(length - 1, max(0.5, g.s - g.way * person.behind)))
          const lane = person.lane * (g.way * person.lane > 0 ? 1 : -1)
          const x = q.x - q.w * lane, z = q.z + q.u * lane, y = ground.height(x, z)
          const dx = x - pos.x, dz = z - pos.z
          if (person.fresh || hypot(dx, dz) > 12) {
            pos.set(x, y, z)
            group.rotation.y = atan2(q.u * g.way, q.w * g.way)
            person.fresh = false
          } else {
            speed = min(2.2, hypot(dx, dz) / (dt || 1))
            pos.set(x, pos.y + (y - pos.y) * (1 - exp(-dt * 14)), z)
            if (speed > 0.15) group.rotation.y += turnTo(group.rotation.y, atan2(dx, dz)) * (1 - exp(-dt * 5))
          }
        }
        const d = hypot(pos.x - p.x, pos.z - p.z), near = d < (phone ? 22 : 45)
        person.shown = group.visible = d < (phone ? 95 : 190)
        if (!person.shown) continue
        for (const part of [...(person.poles || []), person.hat]) if (part) part.visible = d < 70
        // Far away every third picture is enough.
        person.skip = (person.skip ?? person.look) + 1
        person.rest = (person.rest ?? 0) + dt
        if (!near && !wet && person.skip % 3) continue
        body.move(person.rest, speed, 0, false, 0, near && speed > 0)
        person.rest = 0
        pose(person, dt, t)
        const facing = atan2(p.x - pos.x, p.z - pos.z)
        if (wet) {
          if (person.pose !== 'sit') group.rotation.y += turnTo(group.rotation.y, facing) * (1 - exp(-dt * 6))
          person.talk = person.wave = 0
          group.userData.talking = false
          drenched(person, p, toss, driving)
          continue
        }
        if (d < 5 && !driving) {
          // A look over the shoulder, and Mushegh turns to you altogether.
          const off = turnTo(group.rotation.y, facing)
          if (((person === guide && person.pose !== 'sit') || person === cook || person.talk > 0) && person.pose !== 'sit') group.rotation.y += off * (1 - exp(-dt * 4))
          else if (abs(off) < 1.9) body.bones.Head.rotation.y += max(-0.9, min(0.9, off)) * min(1, (5 - d) / 1.5)
        } else if (person.fixed) group.rotation.y += turnTo(group.rotation.y, person.home) * (1 - exp(-dt * 2))
        if (person.talk > 0) person.talk -= dt
        group.userData.talking = person.talk > 0
        if (d < 4.2 && !driving && person !== guide && t - person.said > 50 && t - last > 7) {
          person.said = last = t
          person.wave = 1.9
          person.talk = 1.8
          greet(person, this.words(person, chance(person.look, floor(t), 421)), 2.4)
        }
      }
    },
  }
}
