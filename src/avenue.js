import { garden } from './lettersGarden.js'
import { hill } from './sites.js'
import { extraMeals } from './pushkinFood.js'
import { northCoffee, northDining, avenuePoint, avenueAngle } from './northPlan.js'
import { lakeOrder } from './moskovyanWalk.js'
import { coffee } from './koghPlan.js'
import {
  abovyan,
  mashtots,
  vernissage,
  tumanyan,
  sayatNova,
  tigran,
  khorenatsi,
  kond,
  saryan,
  nalbandyan,
  charents,
  campus,
  kingPap,
  shahumyan,
  artsWalk,
  moskovyan,
  gorge,
  cathedral,
  aznavour,
  kilikia,
  nork,
} from './streets.js'
import { cityPoint } from './republicPlan.js'
import * as T from 'three'
import { scene, mat, box, orb, cyl, shade, solid, mesh, std, flat, PI, label, decal, V } from './engine.js'
import { character, point, dist } from './actors.js'
import { serve } from './marketSales.js'
import { toast, el, say } from './hud.js'
import { chime } from './sound.js'
export const cafes = [
  {
    x: -19.8,
    z: 36.6,
    name: 'Arev Coffee',
    sign: 'ԱՐԵՎ   •   COFFEE',
    color: '#264d40',
    items: [
      ['Armenian coffee', 600, 18],
      ['Gata & espresso', 1200, 40],
    ],
  },
  {
    x: 19.8,
    z: 36.6,
    name: 'Tonir',
    sign: 'ԹՈՆԻՐ   •   TONIR',
    color: '#893626',
    items: [
      ['Lahmajo', 850, 25],
      ['Khorovats with lavash', 2200, 80],
    ],
  },
  {
    x: -19.8,
    z: 80.5,
    name: 'Nran',
    sign: 'ՆՈՒՌ   •   BISTRO',
    color: '#7e2136',
    items: [
      ['Pomegranate juice', 700, 22],
      ['Dolma & matsun', 1500, 52],
    ],
  },
]
const tracks = [
  [9.85, 51, 'Vardavar'],
  [-9.85, 51, 'Splash arcade'],
]
// In-game prices and speed bonuses. Keep the Cascade activity indices stable.
const abovyanCafes = [
  {
    ...cityPoint(-52.35, -205.4),
    name: 'Jazzve',
    items: [
      ['Armenian coffee', 600, 20],
      ['Gata and mountain tea', 1100, 37],
    ],
  },
  {
    ...cityPoint(-68.8, -151.9),
    name: 'Diamond',
    items: [
      ['A slice of pizza', 850, 27],
      ['Pizza and tan', 1350, 46],
    ],
  },
  {
    ...cityPoint(-73.5, -106.4),
    name: 'Grand Ost',
    items: [
      ['Jingalov hats', 900, 32],
      ['Khorovats and lavash', 1750, 62],
    ],
  },
]
export const stops = [
  ...cafes.map((c) => Object.assign(point(c.x - Math.sign(c.x) * 2.1, c.z), { name: c.name, cafe: c, story: true })),
  ...tracks.map(([x, z, name]) => {
    const q = hill.world(x, z)
    return Object.assign(point(q.x, q.z), { name })
  }),
  ...[
    ...extraMeals,
    ...abovyan,
    ...mashtots,
    ...vernissage,
    ...tumanyan,
    ...sayatNova,
    ...tigran,
    ...khorenatsi,
    ...kond,
    ...saryan,
    ...nalbandyan,
    ...charents,
    ...campus,
    ...kingPap,
    ...shahumyan,
    ...artsWalk,
    ...moskovyan,
    ...gorge,
    ...cathedral,
    ...aznavour,
    ...kilikia,
    ...nork,
  ]
    .filter((p) => p.cafe)
    .map(({ cafe }) => Object.assign(point(cafe.x, cafe.z), { name: cafe.name, cafe })),
  {
    ...coffee,
    name: 'Affogato',
    cafe: {
      ...coffee,
      name: 'Affogato',
      district: 'ԵԶՆԻԿ ԿՈՂԲԱՑԻ',
      sign: 'ԱՖՖՕԳԱՏՈ',
      color: '#43332b',
      items: [
        ['Espresso', 800, 20],
        ['Affogato', 1600, 35],
      ],
    },
  },
  Object.assign(point(northCoffee.cafe.x, northCoffee.cafe.z), {
    name: northCoffee.name,
    cafe: northCoffee.cafe,
  }),
  ...northDining.map(({ name, cafe }) => Object.assign(point(cafe.x, cafe.z), { name, cafe })),
  ...abovyanCafes.map((c) => Object.assign(point(c.x, c.z), { name: c.name, cafe: c })),
]
export const vendors = []
export function venues() {
  for (const c of cafes) {
    let { x, z } = c,
      k = Math.sign(x),
      angle = (-k * PI) / 2
    const b = (m, a, h, s, w, d, l) => box(m, x - k * a, h, z + s, w, d, l)
    b(0x84543b, 0, 0.57, 0, 1.45, 1.14, 3.63)
    b(mat.dark, 0, 1.17, 0, 1.74, 0.11, 3.86)
    for (let j = -13; j <= 13; j++) b(0xb78051, 0.73, 0.58, j * 0.129, 0.048, 0.99, 0.1)
    for (let s of [-1, 1]) for (let a of [-0.64, 0.64]) cyl(mat.dark, x + a, 1.25, z + s * 1.74, 0.05, 2.5)
    b(c.color, 0, 2.68, 0, 2.05, 0.44, 4.18)
    for (let j = -5; j <= 5; j++) b(0xeacb9a, 0.05, 2.94, j * 0.37, 2.33, 0.096, 0.18)
    for (let j = -3; j <= 3; j++) orb(mat.bulb, x - k * 0.76, 2.39, z + j * 0.49, 0.115)
    decal(label(c.sign, c.color, '#fff2d6', 7), x - k * 1.05, 2.68, z, 3.85, 0.46, angle)
    decal(label(c.name, c.color, '#ffda8b', 4), x - k * 0.78, 0.62, z, 2.13, 0.51, angle)
    for (let n = 0; n < 7; n++) {
      const a = z - 1.37 + n * 0.43
      cyl(0xf7ead5, x - 0.44 * k, 1.249, a, 0.157, 0.024)
      if (n < 3 && c !== cafes[1]) {
        cyl(0xf5e0c2, x - 0.44 * k, 1.35, a, 0.089, 0.18)
        cyl(0x3c221a, x - 0.44 * k, 1.443, a, 0.07, 0.013)
      } else {
        orb(0xeaad56, x - 0.44 * k, 1.307, a, 0.29, 0.12, 0.265)
        for (let j = 0; j < 7; j++)
          orb(
            c === cafes[1] ? 0xb23919 : 0xffde95,
            x - 0.42 * k + 0.094 * Math.cos(j),
            1.353,
            a + Math.sin(j) * 0.078,
            0.044,
          )
      }
    }
    solid(x, z, 1.6, 3.82)
    shade(x, 0, z, 3.2, 6)
    const portrait = character(c === cafes[1] ? 1 : 5)
    portrait.pos.set(x + k * 1.1, 0, z)
    portrait.group.rotation.y = angle
    vendors.push({ body: portrait, behindBar: true })
  }
  const barista = character(5)
  const counter = avenuePoint(-15.36, 442.78)
  barista.pos.set(counter.x, 0.128, counter.z)
  barista.group.rotation.y = Math.PI / 2 - avenueAngle
  vendors.push({ body: barista, behindBar: true })
  const host = character(4)
  const bar = garden.world(3.98, -3.35)
  host.pos.set(bar.x, 0, bar.z)
  host.group.rotation.y = -garden.angle - Math.PI * 0.69
  vendors.push({ body: host, behindBar: true })
  for (const [look, u, v, angle] of [[0, -3.53, -7.28, Math.PI], [3, -3.43, -8.81, 0]]) {
    const guest = character(look)
    const spot = garden.world(u, v)
    guest.pos.set(spot.x, 0, spot.z)
    guest.group.rotation.y = angle - garden.angle
    vendors.push({ body: guest })
  }
  for (const [i, { x, y, z }] of stops.slice(3, 5).entries()) {
    const color = i ? '#55e7ed' : '#f58756'
    mesh(
      new T.RingGeometry(1.49, 1.57, 50),
      flat(color, { side: T.DoubleSide }),
      x, y + 0.035, z, false,
    ).rotation.x = -PI / 2
  }
}
export function activities(account) {
  let type = '',
    score = 0,
    chain = 0,
    bestChain = 0,
    timer = 0
  const targetMat = flat(0x43fff4)
  const targets = []
  for (let i = 0; i < 5; i++) {
    let group = new T.Group()
    scene.add(group)
    mesh(new T.SphereGeometry(0.39, 20, 12), std(0x274e6f, { metalness: 0.2 }), 0, 0, 0, true, group)
    mesh(new T.TorusGeometry(0.45, 0.047, 8, 34), targetMat, 0, 0, 0, false, group)
    mesh(new T.SphereGeometry(0.154, 14, 12), flat(0xffd652), 0, 0, 0.322, false, group)
    group.visible = false
    targets.push(group)
  }
  const effects = []
  const bead = new T.SphereGeometry(0.11, 10, 8),
    glow = flat(0xffdb65)
  function burst(v) {
    for (let i = 0; i < 12; i++) {
      let a = mesh(bead, i % 2 ? glow : targetMat, 0, 0, 0, false)
      a.position.copy(v)
      effects.push({
        a,
        vel: V(Math.sin(i * 2.4) * 2.3, Math.random() * 3.7, Math.cos(i * 2.4) * 2.3),
        age: 0,
      })
    }
  }
  function finish(win = false) {
    if (!type) return
    if (win) {
      const amount = score * 150 + bestChain * 25
      account.add(amount)
      chime(true)
      toast('Splash score  ' + score + '   ·   Best streak  ' + bestChain + '  ·  + ֏ ' + amount, 3.8)
    } else toast('Round over  ·  Press E in the ring to retry')
    type = ''
    targets.forEach((m) => (m.visible = false))
    el('round').hidden = true
  }
  function scoreShot(target, t) {
    if (type !== 'splash') return
    if (!target) {
      chain = 0
      return
    }
    target.visible = false
    target.userData.down = t + 1.13
    burst(target.position)
    score++
    chain++
    bestChain = Math.max(bestChain, chain)
    chime()
    if (score === 15) finish(true)
  }
  function enter(i) {
    const c = stops[i].cafe
    if (c) {
      account.menu(c, (choice) => {
        const [name, cost, duration] = choice
        if (account.cash() < cost) {
          toast('Find pomegranates to earn more dram')
          return
        }
        account.add(-cost)
        account.boost(duration)
        chime()
        if (name === 'Gata & coffee' || c === lakeOrder || charents.some((stop) => stop.cafe === c))
          toast('Անուշ լինի!  ·  ' + name + '  ·  ' + duration + ' s sprint boost', 3.6)
        else say(c.name, 'Անուշ լինի! ' + name + '  ·  ' + duration + ' seconds of faster running.')
      })
      return
    }
    if (i === 3) return account.festival()
    type = 'splash'
    timer = 25
    score = chain = bestChain = 0
    const start = hill.world(-10, 53)
    account.place(point(start.x, start.z), hill.angle)
    targets.forEach((m) => {
      m.userData.down = 0
      m.visible = true
    })
    el('round').hidden = false
  }
  function update(dt, p, t, driving) {
    // Leave the garden guests at their table. Only the bar
    // staff and the three Cascade kiosks reach over their counters.
    for (let i = 0; i < vendors.length; i++) {
      const { body, hit, wet, behindBar } = vendors[i]
      if (!behindBar || hit || wet || Math.abs(body.pos.x - p.x) > 22) continue
      const distance = dist(body.pos, p)
      if (distance > 22) continue
      body.move(dt, 0)
      serve(body, t + 2.4 * i, driving ? 0 : Math.max(0, Math.min(1, 4.2 - distance)), true)
    }
    if (type && driving) finish()
    if (type) {
      for (let [i, m] of targets.entries()) {
        const q = hill.world(-10 + (i - 2) * 1.65 + 0.59 * Math.sin(t * 2 + i), 43.5 - (i % 2) * 2.3)
        m.position.set(q.x, stops[4].y + 2.1 + 1.15 * Math.sin(t * 2.2 + i * 3), q.z)
        m.rotation.y = -hill.angle + Math.sin(t + i) * 0.33
        if ((m.userData.down || 0) < t) m.visible = true
      }
      el('round').innerHTML =
        '<small>SPLASH ARCADE &nbsp; / &nbsp; ' +
        Math.ceil(timer) +
        ' s</small><b>' +
        score +
        ' / 15 targets</b><div>' +
        (chain > 1 ? chain + ' in a row' : 'Hold right mouse to aim') +
        '   ·   E Leave</div>'
      if (dist(p, stops[4]) > 5.2) finish()
    }
    if (type && (timer -= dt) <= 0) finish(type === 'splash' && score > 0)
    for (let i = effects.length - 1; i >= 0; i--) {
      let e = effects[i]
      e.vel.y -= dt * 6
      e.a.position.addScaledVector(e.vel, dt)
      e.age += dt
      e.a.scale.setScalar(Math.max(0, 0.73 - e.age))
      if (e.age > 0.73) {
        scene.remove(e.a)
        effects.splice(i, 1)
      }
    }
  }
  return {
    enter,
    scoreShot,
    targets,
    finish,
    update,
    get type() {
      return type
    },
  }
}
