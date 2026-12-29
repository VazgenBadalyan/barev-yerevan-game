// "The suit": Narek at the barber's, the drive to the yard, and the washing that has to be
// off Auntie's line before she has pulled it in.
import * as T from 'three'
import { label as sign, scene, V } from '../engine.js'
import { ground } from '../terrain.js'
import { streets } from '../streets.js'
import { actionSound, carHorn, chime, impact, readyHorn, spoken, whistle } from '../sound.js'
import { file, parts, scoldNames } from './suitVoices.js'
import { barber, courtyard, placeOf } from './places.js'
import { cast, clock, dressUp, model, person, poses, set, snowy, soft } from './stage.js'
import { guide, lineUp } from './drives.js'
import { balcony, blocks, car as parked, covers, coverTop, flying, inside, line, onLine, rail, roof, solidAt, start, suits, taken, theft, topAt } from './suitPlan.js'

const { world, local } = placeOf(courtyard)
const { sin, cos, min, max, hypot, atan2, abs, PI } = Math
const box = (w, h, d) => new T.BoxGeometry(w, h, d)
const smooth = (k) => { const q = min(1, max(0, k)); return q * q * (3 - 2 * q) }
// The balcony looks over the yard at an angle.
const facing = atan2(balcony.nu, -balcony.nv)

// What they say at the barber's. Aram's half is on the button.
const talk = [
  ['Aram, jan… there is something I have to tell you.', 'Where’s your suit?'],
  ['Vartan has it.', 'Why does Vartan have it?'],
  ['We were playing nardi… and it’s gone.', 'You bet your WEDDING suit?'],
  ['His wife washed it and hung it out. Go, take it, come back. She doesn’t know you.', 'You mean steal it?'],
  ['It’s not stealing. It’s mine. Almost.', 'Give me the keys'],
]

// Jacket and trousers on a hanger, as they hang on the line. Its top is at 0.
export function garment(color) {
  return model((put) => {
    const c = new T.Color(color), dark = c.clone().multiplyScalar(0.7), light = c.clone().lerp(new T.Color(0xffffff), 0.12)
    put(new T.TorusGeometry(0.035, 0.008, 6, 10, 4.4), 0x8a8f94, 0, 0.02, 0)
    put(box(0.4, 0.035, 0.06), 0x9a6b3f, 0, -0.04, 0)
    put(box(0.44, 0.6, 0.1), c, 0, -0.36, 0)
    for (const s of [-1, 1]) {
      put(box(0.13, 0.62, 0.1), light, s * 0.275, -0.37, 0, 0, 0, s * 0.09)
      put(box(0.07, 0.32, 0.014), dark, s * 0.07, -0.22, 0.056, 0, 0, s * 0.2)
      put(box(0.17, 0.78, 0.07), dark, s * 0.095, -1.03, -0.01)
    }
    put(box(0.09, 0.24, 0.012), 0xf6f3ea, 0, -0.19, 0.05)
    put(new T.IcosahedronGeometry(0.032, 1), 0xd41f35, 0.13, -0.22, 0.068)
  }, soft)
}
// Everything in the yard that does not move, in one drawing.
function yard(cold) {
  const white = 0xf2f5f8, wood = 0x8d6a48, iron = 0x59636a
  return model((put) => {
    const at = (g, c, u, y, v, rx, ry, rz) => put(g, c, u, y, -v, rx, ry, rz)
    const snow = (b, over = 0.12) => cold && at(box(b.w + over, 0.09, b.d + over), white, b.u, b.top + 0.01, b.v)
    for (const b of blocks) {
      if (b.kind === 'crates') {
        const high = b.top / 1.05
        for (const [du, y, dv, s] of [[-0.42, 0.26, 0, 0.52], [0.42, 0.26, 0.05, 0.52], [0, 0.78, 0, 0.5], [-0.42, 0.26, -0.45, 0.5], [0.42, 0.26, -0.45, 0.5], [-0.42, 0.78, -0.3, 0.5], [0.45, 0.78, 0.3, 0.5]]) {
          at(box(s * 1.55, s * high, s * 1.3), wood, b.u + du, y * high, b.v + dv)
          for (const k of [-1, 0, 1]) at(box(s * 1.57, 0.03, s * 1.32), 0x6d4f34, b.u + du, (y + k * s * 0.32) * high, b.v + dv)
        }
      } else {
        at(box(b.w, b.top - 0.12, b.d), 0xa9a08f, b.u, (b.top - 0.12) / 2, b.v)
        at(box(b.w + 0.16, 0.14, b.d + 0.2), 0x6f7478, b.u, b.top - 0.07, b.v)
        for (const s of [-1, 1]) {
          const u = b.u + s * 1.47, f = b.v - b.d / 2 - 0.03
          at(box(2.7, 2.9, 0.07), b.paint, u, 1.47, f)
          at(box(0.05, 2.9, 0.09), 0x20262a, u, 1.47, f - 0.01)
          for (const y of [0.4, 1.45, 2.5]) at(box(2.62, 0.05, 0.1), new T.Color(b.paint).multiplyScalar(0.75), u, y, f - 0.01)
          at(new T.CylinderGeometry(0.05, 0.05, 0.06, 10), 0xc9a24a, u + 0.16, 1.02, f - 0.06, PI / 2)
        }
      }
      snow(b)
    }
    // Racks with sheets, where one can stand behind them.
    for (const c of covers) {
      for (const v of [c.from - 0.08, c.to + 0.08]) at(new T.CylinderGeometry(0.03, 0.04, coverTop + 0.1, 8), iron, c.u, roof + coverTop / 2, v)
      at(new T.CylinderGeometry(0.014, 0.014, c.to - c.from + 0.16, 6), iron, c.u, roof + coverTop + 0.02, (c.from + c.to) / 2, PI / 2)
      for (const v of [c.from + 0.3, c.to - 0.3]) at(box(0.05, 0.1, 0.03), 0xc9503c, c.u, roof + coverTop, v)
    }
    // The pole at the far end, with its wheel.
    at(new T.CylinderGeometry(0.06, 0.08, line.y + 0.35, 10), iron, line.to.u, (line.y + 0.35) / 2, line.to.v)
    at(new T.TorusGeometry(0.12, 0.03, 6, 16), 0x3a4045, line.to.u, line.y, line.to.v, PI / 2)
  })
}
// One sheet on its rack. It has a material of its own: it clears when it hangs in front of him.
const sheet = (c) => model((put) => {
  const n = 9, w = (c.to - c.from) / n
  for (let i = 0; i < n; i++) put(box(0.02, coverTop - 0.12, w * 1.06), i % 2 ? new T.Color(c.color).multiplyScalar(0.94) : c.color, c.u + 0.035 * (i % 2 ? 1 : -1), roof + coverTop / 2 + 0.06, -(c.from + w * (i + 0.5)))
}, soft.clone())
// Her balcony, built onto the house years ago without asking anybody. z: away from the wall.
function perch(cold) {
  const { floor: y, deep, wide } = balcony
  return model((put) => {
    const wall = 0xd9c7a6, iron = 0x3f6f63
    put(box(wide + 0.5, 3.5, 0.24), wall, 0, y + 1.45, 0.02)
    put(box(wide, 0.18, deep), 0xa79c8a, 0, y - 0.09, deep / 2)
    for (const s of [-1, 1]) put(box(0.14, 0.16, deep * 1.15), 0x7d7467, s * (wide / 2 - 0.4), y - 0.32, deep * 0.42, 0.5)
    // The door with its strings of beads, and a window.
    put(box(1.12, 2.22, 0.06), 0x5f4634, 0.75, y + 1.11, 0.15)
    put(box(0.94, 2.1, 0.07), 0x120f0e, 0.75, y + 1.05, 0.16)
    for (let i = 0; i < 12; i++) put(box(0.05, 2.02, 0.012), [0xc2456a, 0xe2b04a, 0x4c8f8a][i % 3], 0.33 + i * 0.077, y + 1.08, 0.2)
    put(box(1.3, 1.15, 0.06), 0x5f4634, -1.1, y + 1.5, 0.15)
    put(box(1.14, 0.99, 0.07), 0x9fc0cf, -1.1, y + 1.5, 0.16)
    put(box(0.05, 1, 0.09), 0x5f4634, -1.1, y + 1.5, 0.16)
    // The rail, with a carpet over it, and a roof of iron sheet.
    for (const h of [0.16, 0.98]) (put(box(wide, 0.05, 0.05), iron, 0, y + h, deep - 0.04), [-1, 1].forEach((s) => put(box(0.05, 0.05, deep), iron, s * wide / 2, y + h, deep / 2)))
    for (let i = 0; i <= 22; i++) put(box(0.025, 0.84, 0.025), iron, -wide / 2 + (wide * i) / 22, y + 0.56, deep - 0.04)
    for (const s of [-1, 1]) (put(box(0.07, 2.5, 0.07), iron, s * wide / 2, y + 1.25, deep - 0.04), [0.35, 0.8, 1.2].forEach((z) => put(box(0.025, 0.84, 0.025), iron, s * wide / 2, y + 0.56, z)))
    put(box(1.25, 0.78, 0.03), 0x9d2f35, -1.35, y + 0.62, deep + 0.01)
    for (const q of [0.24, 0.42]) put(box(1.25 - q, 0.78 - q, 0.034), q < 0.3 ? 0xe0b75a : 0x2f4668, -1.35, y + 0.62, deep + 0.012)
    put(box(wide + 0.4, 0.06, deep + 0.35), 0x8a5a44, 0, y + 2.62, deep / 2 + 0.05, 0.12)
    if (cold) put(box(wide + 0.4, 0.09, deep + 0.35), 0xf2f5f8, 0, y + 2.68, deep / 2 + 0.05, 0.12)
    // The wheel the line runs over, a basket, geraniums, and what she throws.
    put(new T.TorusGeometry(0.12, 0.03, 6, 16), 0x3a4045, 0, line.y - 0, deep + 0.16, 0, PI / 2)
    put(box(0.05, 0.05, 0.3), 0x3a4045, 0, line.y, deep + 0.02)
    put(new T.CylinderGeometry(0.3, 0.23, 0.32, 14), 0xb98d54, -1.75, y + 0.16, 0.7)
    put(new T.SphereGeometry(0.25, 10, 6, 0, 7, 0, 1.6), 0xf4f1ea, -1.75, y + 0.24, 0.7)
    for (const x of [0.9, 1.3, 1.7]) (put(box(0.3, 0.18, 0.2), 0xb5573a, x, y + 1.08, deep), put(new T.IcosahedronGeometry(0.15, 1), 0x4f8a3f, x, y + 1.26, deep), put(new T.IcosahedronGeometry(0.06, 1), 0xe0304a, x + 0.05, y + 1.38, deep + 0.05))
    for (let i = 0; i < 12; i++) put(box(0.1, 0.05, 0.25), [0xc2456a, 0x3b6fa5, 0x7a9b4a][i % 3], 1.5 + (i % 4) * 0.13, y + 0.03 + Math.floor(i / 4) * 0.055, 0.6, 0, 0.2 * (i % 2))
  })
}
// A chair, a mirror and a striped pole on the pavement. z: towards the street.
function salon() {
  return model((put) => {
    put(box(3.6, 0.05, 2.6), 0xb9b2a6, 0, 0.03, 0.1)
    for (let i = 0; i < 24; i++) if ((i + Math.floor(i / 6)) % 2) put(box(0.58, 0.012, 0.62), 0x33373b, -1.5 + (i % 6) * 0.6, 0.06, -0.8 + Math.floor(i / 6) * 0.63)
    // The mirror on its table.
    put(box(1.7, 0.08, 0.45), 0x7b4a2d, 0, 0.86, -1.05)
    for (const x of [-0.75, 0.75]) put(box(0.08, 0.86, 0.4), 0x5f3721, x, 0.43, -1.05)
    put(box(1.4, 1.2, 0.07), 0x7b4a2d, 0, 1.52, -1.2)
    put(box(1.22, 1.02, 0.075), 0xb9d3dc, 0, 1.52, -1.195)
    for (const [x, h, c] of [[-0.6, 0.22, 0x3b6fa5], [-0.45, 0.16, 0xe2d9c4], [0.45, 0.2, 0x7a9b4a], [0.62, 0.14, 0xc2456a]]) put(new T.CylinderGeometry(0.04, 0.05, h, 10), c, x, 0.9 + h / 2, -1.0)
    // The chair.
    put(new T.CylinderGeometry(0.3, 0.34, 0.08, 20), 0xb7bcc1, 0, 0.1, 0.1)
    put(new T.CylinderGeometry(0.07, 0.07, 0.36, 12), 0x8d9398, 0, 0.3, 0.1)
    put(box(0.62, 0.13, 0.6), 0x8e2230, 0, 0.5, 0.1)
    put(box(0.6, 0.72, 0.12), 0x8e2230, 0, 0.9, -0.24, -0.12)
    for (const s of [-1, 1]) (put(box(0.09, 0.07, 0.5), 0x2a2d31, s * 0.36, 0.76, 0.1), put(box(0.05, 0.26, 0.05), 0x8d9398, s * 0.36, 0.62, 0.3))
    put(box(0.5, 0.05, 0.2), 0x8d9398, 0, 0.2, 0.62)
    // Red, blue, white: the whole world knows this pole.
    put(new T.CylinderGeometry(0.05, 0.07, 1.4, 12), 0x8d9398, 1.65, 0.7, 0.9)
    for (let i = 0; i < 12; i++) put(new T.CylinderGeometry(0.11, 0.11, 0.055, 18), [0xc62f36, 0xf4f1ea, 0x2f5597, 0xf4f1ea][i % 4], 1.65, 1.43 + i * 0.055, 0.9)
    put(new T.SphereGeometry(0.12, 12, 8), 0xd9b25c, 1.65, 2.14, 0.9)
  })
}
const projectile = (kind) => model((put) => {
  if (kind === 'slipper') (put(box(0.15, 0.04, 0.36), 0xc2456a), put(new T.TorusGeometry(0.075, 0.028, 6, 10, PI), 0x8f2347, 0, 0.03, 0.07))
  else (put(new T.CylinderGeometry(0.27, 0.22, 0.08, 20), 0x1d2022), put(new T.CylinderGeometry(0.235, 0.2, 0.082, 20), 0x3a3f43, 0, 0.004), put(box(0.05, 0.03, 0.42), 0x5b3a28, 0, 0.02, 0.45))
})
const linen = (w, h, c) => model((put) => {
  for (let i = 0; i < 5; i++) put(box((w / 5) * 1.04, h, 0.02), i % 2 ? new T.Color(c).multiplyScalar(0.94) : c, -w / 2 + (w / 5) * (i + 0.5), -h / 2 - 0.02, 0.02 * (i % 2 ? 1 : -1))
}, soft)

export function suit(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  let run = null, made = null, me = { u: 0, v: 0, y: 0, vu: 0, vv: 0 }, last = null, carried = null, prompt = '', t = 0, pant = 9
  let stage = '', said = 0, warned = 0, car = null, home = null, reached = false
  const voices = spoken(file, parts), at = V(), floor = ground(courtyard.x, courtyard.z)
  // The way in from the street, and the frame of the barber's: z towards the street.
  const kerb = streets.nearest(courtyard.x, courtyard.z, true), road = streets.nearest(barber.x, barber.z, true)
  const turned = atan2(road.x - barber.x, road.z - barber.z), low = ground(barber.x, barber.z)
  const shop = (x, z) => ({ x: barber.x + cos(turned) * x + sin(turned) * z, z: barber.z - sin(turned) * x + cos(turned) * z })
  function make() {
    const place = new T.Group(), q = world(0, 0)
    place.position.set(q.x, floor, q.z)
    place.add(yard(snowy()))
    for (const b of blocks.filter((q) => q.number)) {
      const o = new T.Mesh(new T.PlaneGeometry(0.5, 0.36), sign('№ ' + b.number, '#e9e2cf', '#2a2a2a', 1.4))
      o.position.set(b.u, 3.22, -(b.v - b.d / 2 - 0.09))
      place.add(o)
    }
    const nest = perch(snowy())
    nest.position.set(balcony.u, 0, -balcony.v)
    nest.rotation.y = facing
    place.add(nest)
    // The two halves of the rope, and everything that hangs on it and moves.
    const slope = atan2(line.to.v - line.from.v, line.to.u - line.from.u), rope = model((put) => {
      const mid = onLine(line.long / 2)
      for (const y of [line.y + 0.1, line.y - 0.1]) put(new T.CylinderGeometry(0.012, 0.012, line.long, 5), 0xf4efe0, mid.u, y, -mid.v, 0, slope, PI / 2)
    })
    place.add(rope)
    const sheets = covers.map((c) => { const o = sheet(c); o.material.transparent = true; place.add(o); return o })
    const hung = Object.fromEntries(Object.entries(suits).map(([k, s]) => [k, garment(s.color)]))
    const wash = [[4.4, 1, 1.1, 0xf4f1ea], [6.4, 0.6, 0.7, 0xd05a4c], [8.2, 0.9, 1.15, 0xf0e6c8], [11.8, 0.8, 1, 0xb9cfae], [15.3, 0.75, 0.9, 0x86a9c4], [18.6, 0.95, 1.2, 0xf4f1ea]].map(([s, w, h, c]) => ({ s, o: linen(w, h, c) }))
    for (const o of [...Object.values(hung), ...wash.map((q) => q.o)]) {
      o.rotation.y = slope
      place.add(o)
    }
    scene.add(place)
    const ring = (c) => {
      const o = new T.Mesh(new T.RingGeometry(0.62, 0.8, 36).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
      o.visible = false
      scene.add(o)
      return o
    }
    const flights = Object.fromEntries(['slipper', 'pan'].map((k) => [k, [0, 1, 2].map(() => { const o = projectile(k); o.visible = false; scene.add(o); return o })]))
    // The chair stands where Narek sits.
    const room = salon(), foam = model((put) => {
      put(new T.SphereGeometry(0.095, 12, 8), 0xffffff, 0, -0.03, 0.075, 0, 0, 0)
      for (const s of [-1, 1]) put(new T.SphereGeometry(0.06, 10, 7), 0xffffff, s * 0.07, 0.01, 0.06)
    }), cape = model((put) => {
      const g = new T.CylinderGeometry(0.17, 0.44, 0.62, 18, 1, true)
      g.scale(1, 1, 0.86)
      put(g, 0xf3f5f7, 0, -0.1, 0.05)
    }, soft)
    room.position.set(barber.x, low, barber.z)
    room.rotation.y = turned
    scene.add(room)
    made = { place, sheets, hung, wash, slope, rings: [ring(0xff4a2f), ring(0xff4a2f), ring(0xff4a2f)], wide: ring(0xff1f1f), flights, room, foam, cape, narek: person(cast.narek), tatik: person(cast.tatik), man: person(cast.valod) }
    made.narek.body.bones.Head.add(foam)
    made.narek.body.bones.Chest.add(cape)
    made.man.pose((b) => {
      // A brush that never stops.
      set(b.UpperArm_R, -1.25, 0, -0.35 + 0.1 * sin(t * 7)); set(b.LowerArm_R, -0.7 + 0.2 * sin(t * 7), 0, 0)
      set(b.UpperArm_L, -0.7, 0, 0.3); set(b.LowerArm_L, -1.1, 0, 0)
    })
    made.tatik.pose((b) => {
      const k = max(0, 1 - pant * 2.4), raise = run?.wind ? 1 : 0
      if (run?.mode === 'look' && run.pull > 0) {
        // Hand over hand.
        for (const [s, o] of [['L', 0], ['R', PI]]) (set(b['UpperArm_' + s], -1.5 + 0.35 * sin(t * 8 + o), 0, s === 'L' ? 0.25 : -0.25), set(b['LowerArm_' + s], -0.5 - 0.4 * sin(t * 8 + o), 0, 0))
        return
      }
      set(b.UpperArm_L, 0.15 - 2.3 * raise, 0, 0.75 * (1 - raise)); set(b.LowerArm_L, -0.6, 0, -1.5 * (1 - raise))
      const up = max(k, raise)
      set(b.UpperArm_R, 0.15 - 2.7 * up, 0, -0.75 * (1 - up)); set(b.LowerArm_R, -0.6 * (1 - up) - 0.4 * up, 0, 1.5 * (1 - up))
    })
  }
  const seated = (b) => {
    for (const s of ['L', 'R']) (set(b['UpperLeg_' + s], -1.45, 0, 0), set(b['LowerLeg_' + s], 1.35, 0, 0), set(b['UpperArm_' + s], -0.45, 0, s === 'L' ? 0.15 : -0.15), set(b['LowerArm_' + s], -0.75, 0, 0))
    // He turns his head to Aram when there is something to say.
    b.Head.rotation.y += 0.35
  }
  function carry(k) {
    carried?.removeFromParent()
    carried = null
    if (!k) return
    carried = garment(suits[k].color)
    // Over his shoulder.
    carried.position.set(-0.13, 0.27, -0.2)
    carried.rotation.set(0.12, PI, 0.1)
    game.player.bones[2].add(carried)
  }
  const own = {
    light: 10.6 * 60,
    intro: { small: 'Նարեկ　/　Narek, half shaved', title: 'The suit', words: 'Narek is at the barber’s on Mashtots. He has a car, a hangover and half a beard. What he does not have is a suit.', go: 'Talk to him' },
    get pause() {
      return stage === 'yard'
        ? 'Get up on the garages. Stay behind the sheets while she looks, move while she is inside. Take the black suit off the line before she has pulled it in, then run to the car. Red ring: a slipper, jump aside. Big red ring: the pan.'
        : 'Follow the gold route to Vartan’s yard. E is the horn.'
    },
    get holds() { return stage === 'talk' },
    get drives() { return stage === 'drive' },
    get action() { return stage === 'drive' ? 'Honk!' : '' },
    get prompt() { return prompt },
    get state() { return { ...run, me, stage } },
    // Says true when it goes on in the yard, without the talk and the drive.
    start(again) {
      if (!made) make()
      made.place.visible = made.room.visible = true
      run = theft()
      carry('')
      t = said = warned = 0
      pant = 9
      car = game.pink
      home ??= { pos: car.pos.clone(), rot: car.group.rotation.clone() }
      made.vest?.removeFromParent()
      made.vest = null
      voices.stop()
      voices.ready()
      if (again && reached) return true
      stage = 'talk'
      reached = false
      for (const o of [made.foam, made.cape]) o.visible = true
      const n = shop(0, 0.12), m = shop(-0.62, -0.1), a = shop(1.75, 0.95)
      made.narek.put(n.x, n.z, turned, low - 0.33)
      made.narek.look(null)
      made.narek.pose(seated)
      made.man.put(m.x, m.z, turned + 1.2)
      made.man.look(null)
      game.place({ x: a.x, z: a.z, yaw: PI - (turned + PI - 0.75) })
      game.face(PI - (turned + PI + 0.65))
    },
    begin() {
      if (stage === 'talk') say(0)
      else yardOf()
    },
    stop() {
      voices.stop()
      carry('')
      ui.root.classList.remove('spotted', 'dark')
      made.place.visible = made.room.visible = false
      for (const k of ['narek', 'tatik', 'man']) made[k].hide()
      for (const o of [...made.rings, made.wide, ...Object.values(made.flights).flat()]) o.visible = false
      if (stage === 'drive') {
        const a = car.group.rotation.y
        game.place({ x: car.pos.x + cos(a) * 2, z: car.pos.z - sin(a) * 2, y: car.pos.y, yaw: PI - a })
      }
      if (home) (car.pos.copy(home.pos), car.group.rotation.copy(home.rot))
      home = null
      stage = ''
    },
    hit(x, z, r, y) {
      if (!made?.place.visible || abs(x - courtyard.x) > 18 || abs(z - courtyard.z) > 18) return false
      const q = local(x, z)
      return solidAt(q.u, q.v, r, y - floor) || (stage === 'yard' && y - floor < 1.2 && abs(q.u - parked.u) < 2.2 + r && abs(q.v - parked.v) < 0.95 + r)
    },
    top(x, z, y) {
      if (!made?.place.visible || abs(x - courtyard.x) > 18 || abs(z - courtyard.z) > 18) return -Infinity
      const q = local(x, z)
      return floor + topAt(q.u, q.v, y - floor)
    },
    press(k) {
      if (stage === 'drive') {
        if (k === 'KeyE' || k === 'KeyH' || k === 'Enter') carHorn(car.name)
        if (k === 'KeyR') game.recover()
        return true
      }
      if (k !== 'KeyE' || !prompt || stage !== 'yard') return false
      const near = run.near(me)
      if (near) {
        const before = run.carrying
        run.take(near)
        carry(near)
        chime()
        whistle()
        aram(near === 'black' ? 'Black. Red flower. Now down, quick, before she gets another slipper.' : before ? 'Alright, this one then.' : 'Well, a suit’s a suit.', 3.4)
      } else if (run.away(me)) give()
      return true
    },
    play(dt, _, speed = 0) {
      t += dt
      if (stage === 'talk') return ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', 'At the barber’s'), people(dt)
      if (stage === 'drive') return drive(dt, speed)
      steal(dt)
    },
    rest(dt) {
      t += dt
      people(dt)
      if (run) draw(dt)
    },
    look(dt) {
      if (stage === 'talk') chat(dt)
    },
    view(dt, age, phase) {
      if (stage !== 'yard') return chat(dt, phase === 'intro' ? age : 0)
      // After a failure: him on the ground, or her and the empty line.
      const h = made.tatik.pos, gone = run.phase === 'gone'
      const a = gone ? world(-5.4, 0.8) : { x: p.x + sin(age * 0.12 + 0.6) * 3.1, z: p.z + cos(age * 0.12 + 0.6) * 3.1 }
      ctx.film.look(dt, { x: a.x, y: gone ? floor + 5.6 : p.y + 1.9, z: a.z }, gone ? { x: h.x, y: floor + 5, z: h.z } : { x: p.x, y: p.y + 0.35, z: p.z }, 46, 3)
    },
  }
  // ---------------------------------------------------------------- the barber's
  function chat(dt, age = 9) {
    if (stage === 'back') {
      const a = shop(-0.55, 4.3), b = shop(0.5, 1.25)
      return ctx.film.look(dt, { x: a.x, y: low + 1.5, z: a.z }, { x: b.x, y: low + 0.86, z: b.z }, 44, 3)
    }
    const k = smooth(age / 3.2), a = shop(1.5 + 0.5 * (1 - k), 2.6 + 2.1 * (1 - k)), b = shop(-0.05, 0.1)
    ctx.film.look(dt, { x: a.x, y: low + 1.5, z: a.z }, { x: b.x, y: low + 0.98, z: b.z }, 42, 3)
  }
  function say(i) {
    said = i
    made.narek.talks(1.2 + talk[i][0].length * 0.045)
    ui.ask({ who: 'Narek', text: talk[i][0] }, [{ label: talk[i][1] }], () => (talk[i + 1] ? say(i + 1) : drives()))
  }
  function people(dt) {
    if (stage === 'yard') return made.tatik.tick(dt)
    made.narek.tick(dt)
    made.man.tick(dt)
  }
  // ---------------------------------------------------------------- the way there
  function drives() {
    stage = 'drive'
    const { start: from } = lineUp(barber, kerb, 14, 1.7)
    game.drive(car, from)
    readyHorn()
    game.nav.select({ x: kerb.x, z: kerb.z }, 'Vartan’s yard')
    ctx.turned()
  }
  function drive(dt, speed) {
    people(dt)
    const d = guide(ui, game.nav, car.pos, kerb, 'ԿՈՍՏՅՈՒՄԸ　/　The suit', 'Vartan’s yard')
    ui.bars([])
    ui.facts(d < 40 ? 'Stop here' : '')
    if (d < 13 && abs(speed) < 5) yardOf()
  }
  // ---------------------------------------------------------------- the yard
  function yardOf() {
    stage = 'yard'
    reached = true
    run = theft()
    game.nav.select(null, '')
    const c = world(parked.u, parked.v), s = world(start.u, start.v), i = world(rail().u, rail().v)
    game.place({ x: s.x, z: s.z, yaw: -0.68 })
    car.pos.set(c.x, ground(c.x, c.z), c.z)
    car.group.rotation.set(0, PI / 2, 0)
    made.narek.hide()
    made.man.hide()
    made.tatik.put(i.x, i.z, facing, floor + balcony.floor)
    last = null
    ctx.turned()
    aram('She’s pulling the washing in. I wait until she goes inside.', 4.5)
  }
  function steal(dt) {
    const q = local(p.x, p.z), y = p.y - floor
    const vu = last ? (q.u - last.u) / dt : 0, vv = last ? (q.v - last.v) / dt : 0
    last = q
    me = { u: q.u, v: q.v, y, vu: max(-7, min(7, vu)), vv: max(-7, min(7, vv)) }
    const before = run.told.length, event = run.step(dt, me), what = event?.kind
    pant += dt

    warned = max(0, warned - dt)
    const h = made.tatik, on = (along) => { const w = rail(along), a = world(w.u, w.v); return { x: a.x, z: a.z, y: floor + balcony.floor } }
    if (what === 'out') {
      const d = world(inside.u, inside.v)
      h.put(d.x, d.z, facing, floor + balcony.floor)
      h.go([on(run.her.along)], 3.4)
      actionSound('splash', 0.25)
    }
    if (what === 'in') {
      const d = world(inside.u, inside.v)
      h.go([{ x: d.x, z: d.z, y: floor + balcony.floor }], 2)
    }
    if (what === 'taken') chime()
    if (what === 'seen') whistle()
    if (what === 'throw') (actionSound('splash', 0.5), (pant = 0))
    if (what === 'miss') event.with === 'pan' ? impact() : actionSound('splash', 0.35)
    if (what === 'pan') warned = 3.2
    if (what === 'hit') {
      impact()
      const a = world(event.u, event.v), o = world(0, 0), hard = event.with === 'pan' ? 2.2 : 4.4
      if (event.with === 'pan') (impact(), voices.stop(), ui.talk(''))
      else aram('Auntie, jan, don’t hit me!', 2)
      // Off his feet, and off the roof if he stands near its edge.
      game.trip((a.x - o.x) * hard, (a.z - o.z) * hard, event.with === 'pan' ? 0.4 : 1.6)
    }
    if (run.told.length > before) {
      const i = run.told.at(-1), long = voices.say(scoldNames[i], ears(h.pos))
      ui.talk('Auntie', run.line, max(2.6, long))
      h.talks(long || 1.6)
    }
    if (!h.walking && run.mode !== 'in') {
      const w = on(run.her.along)
      h.pos.x = w.x
      h.pos.z = w.z
      h.look(run.seen || run.mode === 'angry' ? p : lookout())
    } else if (h.walking) h.look(null)
    draw(dt)
    h.tick(dt)
    const root = ui.root.classList
    root.toggle('spotted', run.mode === 'angry' && run.seen)
    root.toggle('dark', run.phase !== 'steal' && run.phase !== 'gone')
    if (run.phase === 'caught') {
      h.talks(voices.say('auntie-eat', { wait: 0.4 }))
      return ctx.fail('Մորքուր　/　Auntie', 'Knocked out by the pan', '“Sit. Eat. Then you explain.”　When she calls Vartan, the pan comes next. Get out of the big red ring.')
    }
    if (run.phase === 'gone') return ctx.fail('Վարդան　/　Vartan', 'He is trying it on', 'She has pulled the suit in, and it fits him. Climb while she is inside, and hide behind the sheets while she looks.')
    show()
  }
  // While she has not seen anybody, her eyes go up and down the line.
  const eyes = V()
  function lookout() {
    const w = onLine(6 + 5 * sin(t * 0.8)), a = world(w.u, w.v)
    return eyes.set(a.x, 0, a.z)
  }
  // Where a voice comes from: quieter from far, and from its side of the picture.
  function ears(from) {
    const dx = from.x - p.x, dz = from.z - p.z, d = hypot(dx, dz) || 1, e = game.camera.matrixWorld.elements
    return { near: max(0.55, min(1, 1.15 - d * 0.028)), side: max(-0.6, min(0.6, ((dx * e[0] + dz * e[2]) / d) * min(1, d / 5) * 0.6)) }
  }
  function aram(text, seconds) {
    ui.talk('Aram', text, seconds)
  }
  // Into the car, and Narek sees what it is.
  function give() {
    const n = run.give(), k = run.carrying, s = shop(0.35, 1.25), a = shop(1.35, 1.75)
    ctx.mark({ suit: k })
    carry('')
    run.thrown.length = 0
    draw(0)
    made.tatik.hide()
    ui.root.classList.remove('spotted', 'dark')
    stage = 'back'
    reached = false
    for (const o of [made.foam, made.cape]) o.visible = false
    made.vest = dressUp(made.narek.body, suits[k].color)
    made.narek.put(s.x, s.z, turned)
    made.narek.look(null)
    made.narek.pose(k === 'black' ? poses.wave(() => t) : poses.crossed)
    game.place({ x: a.x, z: a.z, yaw: PI - (turned + PI) })
    made.narek.talks(voices.say('narek-' + k, { wait: 0.7 }))
    ctx.win(n, k === 'black' ? 'A groom!' : 'It is a suit', `“${suits[k].says}”　·　${clock(run.time)}　·　${run.hits} ${run.hits === 1 ? 'hit' : 'hits'}`)
  }
  function draw(dt) {
    for (const o of [...made.rings, made.wide, ...Object.values(made.flights).flat()]) o.visible = false
    if (stage !== 'yard') return
    const eye = local(game.camera.position.x, game.camera.position.z), high = game.camera.position.y - floor
    covers.forEach((c, i) => {
      const k = (c.u - eye.u) / (me.u - eye.u || 1e-9), v = eye.v + (me.v - eye.v) * k, y = high + (me.y + 1 - high) * k
      const between = k > 0 && k < 1.02 && v > c.from - 0.5 && v < c.to + 0.5 && y > roof && y < roof + coverTop + 0.4
      const o = made.sheets[i], m = o.material
      m.opacity += ((between ? 0.22 : 1) - m.opacity) * min(1, (dt || 0.02) * 9)
      m.depthWrite = m.opacity > 0.9
    })
    // The washing sways, more when she pulls.
    const sway = run.pull > 0 && run.mode === 'look' ? 0.16 : 0.05
    const hang = (o, s, on, i) => {
      const w = onLine(s)
      // Nothing hangs in front of him when he lies there.
      o.visible = on && s > taken * 0.8 && !(run.phase === 'caught' && hypot(w.u - me.u, w.v - me.v) < 4.5)
      if (!o.visible) return
      o.position.set(w.u, line.y - 0.1, -w.v)
      o.rotation.set(sway * sin(t * 2.1 + i), made.slope, 0.03 * sin(t * 3 + i))
    }
    Object.keys(suits).forEach((k, i) => hang(made.hung[k], suits[k].s - run.moved, run.hanging(k), i))
    made.wash.forEach((q, i) => hang(q.o, q.s - run.moved, true, i + 4))
    const used = {}
    let ring = 0
    for (const o of run.thrown) {
      const q = flying(o), w = world(q.u, q.v), i = (used[o.kind] = (used[o.kind] ?? -1) + 1), view = made.flights[o.kind][i]
      if (view && !(q.down && o.hit && o.kind !== 'pan')) {
        view.visible = true
        view.position.set(w.x, floor + (q.down ? o.to.y + 0.06 : q.y), w.z)
        const a = q.down ? o.flight : o.age
        view.rotation.set(q.down ? 0 : o.spin + a * 9, o.spin + a * 5, 0)
      }
      if (q.down) continue
      const big = o.kind === 'pan', r = big ? made.wide : made.rings[ring++]
      if (!r) continue
      const e = world(o.to.u, o.to.v), k = o.age / o.flight
      r.visible = true
      r.position.set(e.x, floor + o.to.y + (snowy() && o.to.y > 1 ? 0.09 : 0.05), e.z)
      r.scale.setScalar((big ? 1.65 : 1) * (1.6 - 0.6 * k))
      r.material.opacity = big ? 0.55 + 0.45 * abs(sin(o.age * 14)) : 0.4 + 0.55 * k
    }
  }
  function show() {
    const near = run.near(me), k = run.carrying, away = run.away(me)
    prompt = near ? (k ? 'Swap for ' : 'Take ') + suits[near].name.toLowerCase() : away ? 'Drive off' : ''
    const coming = run.mode === 'in' && run.left < 1.1
    ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit',
      run.phase === 'out' ? 'Bonk.' : warned ? 'THE PAN! Move!' : run.mode === 'angry' ? (run.seen ? 'She sees you!' : k ? 'To the car!' : 'Stay hidden') : coming ? 'She is coming back!' : run.mode === 'in' ? (k ? 'Inside. Run!' : 'She is inside. Go!') : run.seen ? 'She is noticing you!' : 'She is looking. Hide!')
    ui.bars([{ name: 'She notices', value: run.notice, bad: true }, { name: 'Suit to her', value: run.hanging('black') ? 1 - (suits.black.s - run.moved - taken) / (suits.black.s - taken) : 0, bad: true, out: !run.hanging('black') }])
    ui.facts(k ? 'You have a suit. Back to the car.' : 'Get the black one off the line.')
    const q = k && k === 'black' ? parked : run.at('black'), w = world(q.u, q.v)
    if (k && k !== 'black') at.set(world(parked.u, parked.v).x, floor, world(parked.u, parked.v).z)
    else at.set(w.x, floor + (k ? 0 : roof), w.z)
    ui.where(at, k ? 1.9 : 2.2, Math.round(hypot(at.x - p.x, at.z - p.z)) + ' m')
  }
  return own
}
