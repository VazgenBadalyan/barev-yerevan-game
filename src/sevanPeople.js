// The people at the lake: the guide, a helper at the skates, guests who drink tea, lace their
// boots, hold each other up, lie on the ice and drink through straws. Those who may be led
// over the ice (skaters) only stand here; the skating moves them.
import * as T from 'three'
import { outingPeople } from './outingPeople.js'
import { bootGeometry, bootMaterial, lift, wearSkates } from './skateBoots.js'
import { dressGuide } from './sevanBrand.js'
import { dye, inCoat, inHoodie, knittedHat } from './sevanClothes.js'
import { pile, surface } from './sevanShapes.js'
import { spots } from './sevanPlan.js'
import { farPeople } from './sevanFar.js'

const { PI, sin, cos, max, abs } = Math
const jeans = 0x2c3f5c, pale = 0x5f7996, black = 0x17181a, grey = 0x43464b, sand = 0xa89a80

// figure, face, coat, trousers, hat, boots. Colours as in the pictures of such days: navy,
// black, lilac, mustard, dark red. No face here is somebody's.
const guests = {
  navy: { style: 3, face: 8, coat: 0x1d2a44, bottom: jeans, hat: 0x22335c, boots: 'hockey' },
  plum: { style: 2, face: 3, coat: 0x4b1c33, bottom: sand, hat: 0x5a1f2a, boots: 'figure' },
  lilac: { style: 2, face: 6, coat: 0x8f7cc0, bottom: grey, boots: 'rental' },
  mustard: { style: 6, face: 11, coat: 0xb9831f, bottom: black, hat: 0x2b2c2f, boots: 'rental' },
  black: { style: 4, face: 13, coat: 0x1b1c20, bottom: pale, hat: 0x3a3d42, boots: 'rental' },
  fur: { style: 2, face: 9, coat: 0x14161c, bottom: black, hat: 0x8c8378, boots: 'rental' },
  brown: { style: 3, face: 14, coat: 0x7a4a26, bottom: jeans, hat: 0x1e2c47, boots: 'rental' },
  red: { style: 6, face: 15, coat: 0x8d2430, bottom: 0x22304a, hat: 0xd9d4c8, boots: 'rental' },
  sky: { style: 2, face: 1, coat: 0x4f8fae, bottom: black, hat: 0xe7e3d8, bobble: true, boots: 'figure' },
  olive: { style: 4, face: 12, coat: 0x4c5238, bottom: black, hat: 0x7a2f3c, boots: 'hockey' },
  sage: { style: 3, face: 2, coat: 0x55706a, bottom: 0x2a2d33, hat: 0xb9831f, boots: 'hockey' },
  cream: { style: 2, face: 13, coat: 0xc9bfae, bottom: jeans, hat: 0x4b1c33, bobble: true, boots: 'rental' },
}

const set = (b, x = 0, y = 0, z = 0) => b.rotation.set(x, y, z)
const limbs = (bones, s, up, low, out = 0, twist = 0) => {
  const f = s === 'L' ? 1 : -1
  bones['UpperArm_' + s].rotation.set(up, twist * f, out * f)
  bones['LowerArm_' + s].rotation.set(low, 0, 0)
}
const leg = (bones, s, up, low, foot = 0, out = 0) => {
  const f = s === 'L' ? 1 : -1
  bones['UpperLeg_' + s].rotation.set(up, 0, out * f)
  bones['LowerLeg_' + s].rotation.set(low, 0, 0)
  bones['Foot_' + s].rotation.set(foot, 0, 0)
}

export const poses = {
  // A paper cup in the right hand, from time to time a sip.
  tea({ body: { bones }, serial }, dt, t) {
    const sip = max(0, sin(t * 0.37 + serial * 2.1) - 0.78) / 0.22, k = sip * sip * (3 - 2 * sip)
    limbs(bones, 'R', -0.62 - 0.72 * k, -1.62 - 0.46 * k, 0.05, -0.12)
    limbs(bones, 'L', -0.34, -1.5, 0.02, -0.5)
    bones.Head.rotation.x -= 0.16 * k
  },
  // Bent down to the boot, both hands at the laces.
  lace({ body: { bones } }, dt, t) {
    const pull = sin(t * 2.2) * 0.5 + 0.5
    bones.Spine.rotation.x = 0.62
    bones.Chest.rotation.x = 0.38
    bones.Head.rotation.x = 0.1
    leg(bones, 'R', -1.62, 0.92, 0.35)
    leg(bones, 'L', -1.5, 1.75, 0)
    limbs(bones, 'R', -0.98 + 0.05 * pull, -0.42 - 0.12 * pull, -0.02)
    limbs(bones, 'L', -1.12 + 0.05 * pull, -0.32 - 0.12 * pull, -0.28)
  },
  // Holds out a pair of skates.
  offer({ body: { bones } }, dt, t) {
    bones.Spine.rotation.x += 0.08
    limbs(bones, 'R', -0.42 + 0.02 * sin(t), -0.95, 0.08)
    bones.Head.rotation.x += 0.12
  },
  // Not at all sure on the feet: bent knees, arms up on the two friends.
  shaky({ body }, dt, t) {
    const { bones, root } = body, w = sin(t * 2.6) * 0.6 + sin(t * 4.3 + 1) * 0.4
    root.position.y -= 0.085
    root.rotation.z = 0.035 * w
    bones.Spine.rotation.x = 0.34 + 0.03 * w
    bones.Head.rotation.x = 0.16
    for (const s of ['L', 'R']) {
      const f = s === 'L' ? 1 : -1
      leg(bones, s, -0.62 - 0.08 * w * f, 0.86, -0.24, 0.13)
      limbs(bones, s, -0.75, -0.72, 0.72)
    }
  },
  // A friend at the left or the right (side 1: their charge is on their left).
  holding(person, dt, t) {
    const { bones, root } = person.body, near = person.side > 0 ? 'L' : 'R', far = near === 'L' ? 'R' : 'L', w = sin(t * 2.6) * 0.5
    root.position.y -= 0.02
    for (const s of ['L', 'R']) leg(bones, s, -0.24, 0.36, -0.12, 0.09)
    bones.Spine.rotation.x = 0.1
    limbs(bones, near, -0.55 + 0.03 * w, -1.05, 0.34)
    limbs(bones, far, -0.95 + 0.03 * w, -1.2, -0.42)
    bones.Head.rotation.y = 0.6 * person.side
    bones.Head.rotation.x = 0.1
  },
  // Hand in hand; side as above.
  together(person, dt, t) {
    const { bones, root } = person.body, near = person.side > 0 ? 'L' : 'R', far = near === 'L' ? 'R' : 'L', w = sin(t * 0.8 + person.serial)
    root.position.y -= 0.012
    for (const s of ['L', 'R']) leg(bones, s, -0.17 + 0.02 * w, 0.27, -0.1, 0.07)
    limbs(bones, near, -0.16, -0.36, 0.36)
    limbs(bones, far, 0.06 + 0.05 * w, -0.3, 0.3)
    bones.Spine.rotation.x = 0.07
    bones.Head.rotation.y = 0.42 * person.side
  },
  // On the stomach, on both elbows, the head over a hole in the ice.
  drink({ body: { bones, root }, serial }, dt, t) {
    const w = sin(t * 0.7 + serial * 1.7), sip = max(0, w) * 0.12
    root.position.y = 0.155
    root.rotation.x = PI / 2
    bones.Spine.rotation.x = -0.22
    bones.Chest.rotation.x = -0.26 + sip
    bones.Head.rotation.x = -0.1 + sip
    for (const s of ['L', 'R']) {
      const kick = s === 'L' ? max(0, sin(t * 0.9 + serial)) : 0
      leg(bones, s, 0.0, 0.03 + kick * 1.1, 0.35 + kick * 0.3, 0.1)
      limbs(bones, s, -1.13 - sip, -1.42, 0.12, 0.42)
    }
  },
  // The same, with a telephone for a picture from below.
  shoot({ body: { bones, root } }, dt, t) {
    root.position.y = 0.155
    root.rotation.x = PI / 2
    bones.Spine.rotation.x = -0.26
    bones.Chest.rotation.x = -0.3
    bones.Head.rotation.x = -0.72
    for (const s of ['L', 'R']) {
      leg(bones, s, 0.0, 0.04, 0.12, 0.16)
      limbs(bones, s, -1.35, -1.75, 0.1, 0.5)
    }
    void t
  },
  // Smiling for the picture: one arm up high, the other a little out, one toe behind.
  wide({ body: { bones, root } }, dt, t) {
    const w = sin(t * 0.9), v = sin(t * 0.53 + 1)
    root.position.y -= 0.02
    leg(bones, 'L', -0.16, 0.26, -0.1, 0.06)
    leg(bones, 'R', 0.16, 0.62, -0.02, 0.1)
    limbs(bones, 'L', -0.3 + 0.05 * v, -0.55 - 0.06 * w, 1.42 + 0.05 * w)
    limbs(bones, 'R', 0.05 + 0.03 * w, -0.62, 0.72 + 0.04 * v)
    bones.Spine.rotation.z = -0.07 + 0.012 * v
    bones.Chest.rotation.x = -0.05
    bones.Head.rotation.x = -0.05
    bones.Head.rotation.z = 0.09
  },
  // Easy, on skates.
  easy({ body: { bones, root }, serial }, dt, t) {
    const w = sin(t * 0.7 + serial)
    root.position.y -= 0.012
    for (const s of ['L', 'R']) {
      leg(bones, s, -0.17, 0.27, -0.1, 0.09)
      limbs(bones, s, -0.05 + 0.03 * w, -0.35, 0.2)
    }
    bones.Spine.rotation.x += 0.05
  },
}

export function sevanPeople({ scene, plan, ground, phone, layer, chairs }) {
  const shoes = [], crowd = outingPeople(scene, plan), height = ground.ground, skin = surface(), skaters = [], hats = [], far = farPeople({ scene, layer, phone })
  let serial = 0
  const asFar = { drink: 'lies', shoot: 'lies', lace: 'sits', wide: 'wide', easy: 'glide' }
  const add = (look, x, z, yaw, pose, { skates = false, kind, y, side = 1, ...more } = {}) => {
    const q = guests[look] ?? look, own = serial++
    const person = crowd.add({
      style: q.style, face: q.face, shirt: q.coat, serial: own, x, z, yaw, y: y ?? height(x, z) + (skates ? lift : 0), pose: pose === 'lace' ? 'sit' : 'stand',
      dress(body) {
        if (!q.own) inCoat(body)
        dye(body, { bottom: q.bottom, shoes: skates ? 0x101113 : q.shoes ?? 0x2b2521 })
        if (q.hat !== undefined) knittedHat(body, q.hat, { bobble: q.bobble })
        q.own?.(body)
        body.group.traverse((o) => o.layers.enable(layer))
      },
      ...more,
    })
    if (skates) {
      wearSkates(person.body, kind ?? q.boots)
      person.body.group.traverse((o) => {
        if (o.name !== 'Skate') return
        o.castShadow = false
        shoes.push([o, o.geometry, person, kind ?? q.boots])
      })
    }
    person.boots = skates ? kind ?? q.boots : null
    person.posed = poses[pose]
    person.side = side
    // The skates and whatever is in the hands show in the ice too.
    person.body.group.traverse((o) => {
      o.layers.enable(layer)
      if (o.name === 'hat') hats.push([o, person])
    })
    far.add(person, q, person.name === 'guide' ? 'glide' : asFar[pose])
    return person
  }

  // ---- the crew
  const guide = add({ style: 3, face: 14, coat: 0x137579, bottom: 0x141517, top: 0xc22a22, own: (body) => dressGuide(body) }, -81.2, -9.2, 0.9, null, { name: 'guide' })
  const helper = add({ style: 6, face: 15, coat: 0x4a4d35, bottom: black, hat: 0x141517, own: (body) => inHoodie(body, { colour: 0x3c4029, scarf: 0x131416 }) }, -84.9, -13.1, 3.0, 'offer', { name: 'helper', lines: [['Ի՞նչ չափս ունես։ Բոլոր զույգերը չոր են։', 'What is your size? Every pair is dry.']] })
  {
    const pair = new T.Group()
    for (const side of [1, -1]) {
      const m = new T.Mesh(bootGeometry('rental', { side }), bootMaterial())
      m.position.set(side * 0.055, -0.34, 0)
      m.rotation.set(0, 0, side * 0.12)
      pair.add(m)
    }
    pair.position.set(0, -0.06, 0.02)
    pair.rotation.set(1.25, 0, 0)
    helper.body.bones.Hand_R.add(pair)
    pair.traverse((o) => o.layers.enable(layer))
  }

  // ---- tea at the table
  const cup = paperCup()
  const inHand = (person) => {
    const m = new T.Mesh(cup, skin)
    m.position.set(-0.012, -0.075, 0.055)
    m.rotation.set(2.05, 0, 0)
    m.castShadow = true
    person.body.bones.Hand_R.add(m)
    m.layers.enable(layer)
  }
  inHand(add('brown', -91.9, -12.35, 5.9, 'tea', { lines: [['Սառույցի մոտ թեյն ուրիշ համ ունի։', 'Tea tastes different next to the ice.']] }))
  if (!phone) inHand(add('sky', -90.5, -12.4, 0.35, 'tea'))

  // ---- somebody laces up in the chair next to yours
  const chair = chairs.find((c) => c.who === 'guest')
  add('plum', chair.x, chair.z, chair.yaw, 'lace', { skates: true, kind: 'rental', seat: 0.4, y: height(chair.x, chair.z), solid: false, lines: [['Կոճի մոտ ամուր կապիր, մատների մոտ՝ թույլ։', 'Tie them tight at the ankle and loose at the toes.']] })

  // ---- first steps: two friends hold the third, beside the way of your own first steps
  if (!phone) {
    const x = -52, z = -2, yaw = 2.35, c = cos(yaw), s = sin(yaw)
    add('red', x, z, yaw, 'shaky', { skates: true })
    // To the right of somebody who looks along yaw is (cos, sin).
    add('fur', x + c * 0.62, z + s * 0.62, yaw, 'holding', { skates: true, side: 1 })
    add('black', x - c * 0.62, z - s * 0.62, yaw, 'holding', { skates: true, side: -1 })
  }
  // ---- a couple, hand in hand
  {
    const x = -71, z = 27, yaw = 0.7, c = cos(yaw), s = sin(yaw)
    add('navy', x - c * 0.36, z - s * 0.36, yaw, 'together', { skates: true, side: -1 })
    add('cream', x + c * 0.36, z + s * 0.36, yaw, 'together', { skates: true, side: 1 })
  }
  // ---- four in a row drink the lake through straws
  const row = { x: -30, z: 40, yaw: 0.98 }, holes = []
  if (!phone) {
    const c = cos(row.yaw), s = sin(row.yaw)
    ;['lilac', 'olive', 'cream', 'mustard'].forEach((look, k) => {
      const u = (k - 1.5) * 0.92, x = row.x + c * u, z = row.z + s * u, turn = row.yaw + (k - 1.5) * 0.05
      add(look, x, z, turn, 'drink', { skates: false, y: 0, solid: false, greets: false })
      holes.push([x + sin(turn) * 0.93, z - cos(turn) * 0.93, turn])
    })
    scene.add(strawsAndOranges(holes, skin, layer))
    // Out of reach for whoever skates by: the row counts as one thing.
    add('sage', 14, 36, 0.98 + PI, 'wide', { skates: true, lines: [['Լեռները երևո՞ւմ են նկարում։', 'Are the mountains in the picture?']] })
    const eye = add('brown', 12.3, 37.1, 0.98, 'shoot', { skates: true, y: 0, solid: false, greets: false })
    const phoneIn = new T.Mesh(new T.BoxGeometry(0.075, 0.155, 0.009), new T.MeshStandardMaterial({ color: 0x111214, roughness: 0.25 }))
    phoneIn.position.set(0.02, -0.1, 0.04)
    eye.body.bones.Hand_R.add(phoneIn)
  }

  // ---- those who may be led: they wait around the free round of ice
  const { middle } = spots, wait = [['lilac', 0.4, 60], ['black', 2.0, 52], ['sky', 3.4, 66], ['mustard', 1.45, 128], ['olive', 4.5, 58], ['plum', 5.4, 50], ['red', 2.75, 150], ['navy', 0.62, 165], ['fur', 3.75, 118]]
  for (const [look, a, r] of wait.slice(0, phone ? 4 : 9)) {
    const x = middle.x + sin(a) * r, z = middle.z - cos(a) * r, person = add(look, x, z, a + PI, 'easy', { skates: true })
    skaters.push({ person, kind: person.boots, x, z, r: 0.45 })
  }
  const lying = phone ? [] : [[row.x, row.z, row.yaw, 1.9, 0.95], [12.3, 37.1, 0.98, 0.35, 0.95]]
  let turn = 0
  return {
    crowd, guide, helper, skaters,
    // From afar a skate is a few boxes. A handful of people are asked in each picture.
    update(eye, dt) {
      far.update(dt, eye)
      for (const [o, { body: { pos } }] of hats) {
        if (Math.hypot(pos.x - eye.x, pos.z - eye.z) > 12) o.layers.disable(layer)
        else o.layers.enable(layer)
      }
      for (let k = 0; k < 6 && shoes.length; k++) {
        const [o, fine, person, kind] = shoes[turn = (turn + 1) % shoes.length], { pos } = person.body
        const far = Math.hypot(pos.x - eye.x, pos.z - eye.z) > (phone ? 9 : 17)
        o.geometry = far ? plainBoot(kind) : fine
      }
    },
    dispose() {
      crowd.clear()
      far.dispose()
    },
    solid(x, z, y, r, visit) {
      if (y > 1) return
      for (const [cx, cz, yaw, w, l] of lying) {
        const dx = x - cx, dz = z - cz, u = dx * cos(yaw) + dz * sin(yaw), v = dx * sin(yaw) - dz * cos(yaw), eu = w + r - abs(u), ev = l + r - abs(v)
        if (eu <= 0 || ev <= 0) continue
        const [nu, nv, e] = eu < ev ? [u < 0 ? -1 : 1, 0, eu] : [0, v < 0 ? -1 : 1, ev]
        visit(nu * cos(yaw) + nv * sin(yaw), nu * sin(yaw) - nv * cos(yaw), e)
      }
    },
  }
}

// A skate for people at a distance: shoe, cuff and blade.
const plainBoots = new Map()
export function plainBoot(kind) {
  if (plainBoots.has(kind)) return plainBoots.get(kind)
  const b = pile(), shoe = kind === 'figure' ? 0xe6e3da : 0x17181b
  b.box(0.1, 0.1, 0.27, 0, 0.14, 0.05, shoe, { r: 0 }).box(0.1, 0.16, 0.12, 0, 0.23, -0.01, shoe, { r: 0 }).box(0.012, 0.07, 0.28, 0, 0.045, 0.05, 0x6c7377, { r: 0 })
  if (kind === 'rental') b.box(0.05, 0.12, 0.02, 0, 0.24, 0.06, 0xa3251d, { r: 0 })
  const g = b.done()
  plainBoots.set(kind, g)
  return g
}
function paperCup() {
  const b = pile(), n = 12
  b.add(new T.CylinderGeometry(0.037, 0.027, 0.088, n, 1, true), 0xe9e4d8, 0.9)
  b.add(new T.CylinderGeometry(0.0355, 0.0325, 0.04, n, 1, true), 0xb8672f, 0.9)
  b.add(new T.CircleGeometry(0.0345, n).rotateX(-PI / 2).translate(0, 0.03, 0), 0x7a3512, 0.15)
  return b.done()
}
// Small round holes, dark with water, a black straw in each and a slice of orange beside it.
function strawsAndOranges(holes, skin, layer) {
  const b = pile()
  for (const [k, [x, z, yaw]] of holes.entries()) {
    b.add(new T.CircleGeometry(0.035, 16).rotateX(-PI / 2).translate(x, 0.004, z), 0x03090c, 0.05)
    b.add(new T.TorusGeometry(0.037, 0.006, 5, 18).rotateX(-PI / 2).translate(x, 0.004, z), 0xcfe0e6, 0.5)
    b.rod([x, -0.05, z], [x - sin(yaw) * 0.075, 0.2, z + cos(yaw) * 0.075], 0.0035, 0x141516, { sides: 6 })
    const ox = x + cos(yaw) * (0.13 + 0.02 * k), oz = z + sin(yaw) * 0.13
    b.add(new T.CylinderGeometry(0.036, 0.036, 0.008, 18).translate(ox, 0.006, oz), 0xe07714, 0.6)
    b.add(new T.CylinderGeometry(0.031, 0.031, 0.0015, 18).translate(ox, 0.0112, oz), 0xf6a93a, 0.35)
  }
  const m = new T.Mesh(b.done(), skin)
  m.receiveShadow = true
  m.layers.enable(layer)
  return m
}

