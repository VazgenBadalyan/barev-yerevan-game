// "Who has the ring?": the square in front of Vernissage, three witnesses, and a dog with a
// paper bag.
import * as T from 'three'
import { label as sign, scene, V } from '../engine.js'
import { ground } from '../terrain.js'
import { chime, spoken, whistle } from '../sound.js'
import { market } from '../vernissagePlan.js'
import { Creature } from '../animalLife.js'
import { postures } from '../animalPostures.js'
import { herdHere } from '../animalHerd.js'
import plan from '../animalPlan.json' with { type: 'json' }
import { cast, clock, model, person, poses, set, turn, twoShot } from './stage.js'
import { file, parts, recorded } from './ringVoices.js'
import { accused, befriend, calls, calm, inquiry, stars, talks, witnesses } from './ringPlan.js'

const { hypot, sin, cos, atan2, PI } = Math
const at = (u, v) => market.world(u, v)
// Metres in the frame of the market: the square lies in front of its rows.
const places = { start: [1.3, 17], narek: [0.2, 15.4], garnik: [-20, 25], rafik: [18, 24], valod: [-23, 37] }
// Where he takes the bag. All of them lie off the wide way at `lane`.
const spots = [[0, 48], [-26, 50], [22, 54], [-9.4, 58], [-13, 32], [9.2, 60], [17, 36]]
const lane = 41

// For browsers where the animals never came: a dog out of boxes is still a dog.
function woodenDog() {
  return model((put) => {
    const b = (w, h, d, c, x, y, z, rx = 0) => put(new T.BoxGeometry(w, h, d), c, x, y, z, rx)
    b(0.2, 0.2, 0.5, 0x9a6b47, 0, 0.36, 0)
    b(0.17, 0.17, 0.2, 0x9a6b47, 0, 0.55, 0.3)
    b(0.09, 0.08, 0.12, 0xe9dfd0, 0, 0.51, 0.44)
    for (const s of [-1, 1]) {
      b(0.05, 0.1, 0.04, 0x6d4a30, s * 0.07, 0.66, 0.27)
      for (const z of [-0.18, 0.18]) b(0.06, 0.28, 0.06, 0xe9dfd0, s * 0.07, 0.14, z)
    }
    b(0.05, 0.05, 0.24, 0x9a6b47, 0, 0.5, -0.32, 0.7)
  })
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d)
const stall = () => model((put) => {
  // A mangal with skewers, a table with lavash and onions, a big umbrella pole.
  put(box(1.5, 0.12, 0.42), 0x2c2e30, 0, 0.82, 0)
  put(box(1.42, 0.04, 0.34), 0xd9531e, 0, 0.885, 0)
  for (const s of [-1, 1]) for (const z of [-0.15, 0.15]) put(box(0.05, 0.78, 0.05), 0x2c2e30, s * 0.66, 0.39, z)
  for (let i = 0; i < 8; i++) {
    put(new T.CylinderGeometry(0.008, 0.008, 0.62, 5), 0xb9bdc0, -0.62 + i * 0.177, 0.94, 0.02, PI / 2)
    for (let k = 0; k < 4; k++) put(new T.IcosahedronGeometry(0.043, 0), [0x8a4524, 0xa7552b, 0x7a3a1d][(i + k) % 3], -0.62 + i * 0.177, 0.95, -0.12 + k * 0.085)
  }
  put(box(1.1, 0.05, 0.6), 0x8d6a48, 1.55, 0.8, 0)
  for (const s of [-1, 1]) for (const z of [-0.24, 0.24]) put(box(0.05, 0.78, 0.05), 0x6d4f34, 1.55 + s * 0.48, 0.39, z)
  for (let i = 0; i < 4; i++) put(box(0.4, 0.012, 0.3), 0xe9d8b6, 1.35, 0.84 + i * 0.014, 0, 0, i * 0.2)
  for (let i = 0; i < 6; i++) put(new T.IcosahedronGeometry(0.05, 1), i % 2 ? 0x8f2f5a : 0xc93a2b, 1.75 + (i % 3) * 0.1, 0.87, -0.1 + Math.floor(i / 3) * 0.13)
})
const table = () => model((put) => {
  put(box(0.95, 0.05, 0.7), 0x6d4f34, 0, 0.7, 0)
  for (const s of [-1, 1]) for (const z of [-0.28, 0.28]) put(box(0.05, 0.7, 0.05), 0x54402c, s * 0.4, 0.35, z)
  put(box(0.62, 0.05, 0.5), 0x9a5b2f, 0, 0.75, 0)
  put(box(0.56, 0.012, 0.44), 0xd9b27a, 0, 0.78, 0)
  for (let i = 0; i < 12; i++) put(new T.ConeGeometry(0.018, 0.17, 3), i % 2 ? 0x5b2c1c : 0xf0dcb0, -0.25 + (i % 6) * 0.1, 0.788, i < 6 ? -0.13 : 0.13, i < 6 ? PI / 2 : -PI / 2)
  for (let i = 0; i < 14; i++) put(new T.CylinderGeometry(0.022, 0.022, 0.012, 12), i % 2 ? 0x23201d : 0xf6efe0, -0.25 + (i % 6) * 0.1, 0.795, (i % 3 - 1) * 0.16)
  for (const s of [-1, 1]) {
    put(box(0.4, 0.05, 0.4), 0x7c5434, s * 0.95, 0.44, 0)
    for (const a of [-0.16, 0.16]) for (const z of [-0.16, 0.16]) put(box(0.04, 0.44, 0.04), 0x5f4028, s * 0.95 + a, 0.22, z)
  }
})
// What he sits on: a crate from the market.
const crate = () => model((put) => {
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) put(box(0.62, 0.11, 0.025), i % 2 ? 0xa9814f : 0xb98f5a, 0, 0.07 + i * 0.14, s * 0.2)
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) put(box(0.025, 0.11, 0.4), i % 2 ? 0xb98f5a : 0xa9814f, s * 0.3, 0.07 + i * 0.14, 0)
  for (let i = 0; i < 4; i++) put(box(0.64, 0.022, 0.095), 0xb08753, 0, 0.42, -0.158 + i * 0.105)
})
const bagOf = () => model((put) => {
  put(box(0.12, 0.16, 0.07), 0xc9a574, 0, -0.06, 0.02)
  put(box(0.1, 0.04, 0.05), 0xa98452, 0, 0.03, 0.02, 0.2)
  put(new T.TorusGeometry(0.018, 0.005, 6, 14), 0xf2c84b, 0.04, -0.1, 0.062)
})
const meatOf = () => model((put) => { for (const [x, z] of [[0, 0], [0.06, 0.03], [-0.05, 0.04]]) put(new T.IcosahedronGeometry(0.04, 0), 0x8a4524, x, 0.03, z) })

export function ring(ctx) {
  const { ui, game } = ctx, p = game.player.pos, three = witnesses.map((w) => w.id)
  let made = null, run = null, pal = null, stage = '', prompt = '', near = '', t = 0, dog = null, goal = [], spot = 0, asked = 0
  // The line that is being said: who, how long still, what comes after it. side: where the camera is.
  let line = null, side = 1, trail = [], fed = 0, age = 0, hush = 0, low = 0.25
  const mouth = V(), target = V(), voices = spoken(file, parts)
  function make() {
    const props = new T.Group()
    const put = (o, [u, v], a = 0) => {
      const q = at(u, v)
      o.position.set(q.x, ground(q.x, q.z), q.z)
      o.rotation.y = -market.angle + a
      props.add(o)
      return o
    }
    put(stall(), [places.garnik[0], places.garnik[1] - 0.9])
    put(table(), [places.rafik[0], places.rafik[1]])
    put(crate(), places.narek)
    const board = new T.Mesh(new T.PlaneGeometry(1.3, 0.4), sign('ԽՈՐՈՎԱԾ · 24/7', '#7b1e2f', '#fff3d8', 3.2))
    put(board, [places.garnik[0], places.garnik[1] - 1.13]).position.y += 0.52
    const cab = game.vehicle('elantra', ...Object.values(at(...places.valod)), 0, 0xf2c230, true)
    const q = at(places.valod[0] - 2, places.valod[1])
    cab.pos.set(q.x, ground(q.x, q.z), q.z)
    cab.group.rotation.y = -market.angle
    const meat = meatOf(), bag = bagOf()
    scene.add(props, meat, bag)
    made = {
      props, cab, meat, bag, narek: person(cast.narek),
      garnik: person(cast.garnik), rafik: person(cast.rafik), valod: person(cast.valod),
    }
    
    made.garnik.pose((b) => { set(b.UpperArm_R, -0.75, 0, -0.2); set(b.LowerArm_R, -0.9 + 0.3 * sin(t * 5), 0, 0) })
    made.valod.pose(poses.crossed)
    const like = plan.dogs.find((q) => q.name.en === 'Kolobak') ?? plan.dogs[0]
    if (herdHere()) {
      dog = new Creature(like.body, like.look, like.size, postures, (x, z) => ground(x, z))
      dog.tail = like.tail ?? null
      dog.earsAre = like.ears ?? null
    } else {
      const view = woodenDog()
      scene.add(view)
      dog = {
        x: 0, y: 0, z: 0, yaw: 0, high: 0.5, speed: 0, goal: null, name: 'stand', beast: { show: (on) => (view.visible = on) },
        put(x, z, yaw) { Object.assign(this, { x, z, yaw, y: ground(x, z), goal: null }) },
        go(x, z, pace) { this.goal = { x, z, pace } },
        stop() { this.goal = null }, take(name) { this.name = name },
        update(dt) {
          this.speed = this.goal?.pace ?? 0
          if (this.goal) {
            const dx = this.goal.x - this.x, dz = this.goal.z - this.z, d = hypot(dx, dz)
            this.yaw += turn(this.yaw, atan2(dx, dz)) * Math.min(1, dt * 6)
            if (d < 0.2) this.goal = null
            else (this.x += (dx / d) * this.speed * dt), (this.z += (dz / d) * this.speed * dt)
          }
          this.y = ground(this.x, this.z)
          view.position.set(this.x, this.y + Math.abs(sin(t * 12)) * 0.03 * this.speed, this.z)
          view.rotation.y = this.yaw
        },
      }
    }
  }
  // On the crate, his elbows on his knees, and his head in his hands while nobody talks to him.
  const sits = (b) => {
    const k = (low += ((stage === 'ask' && !line && !ui.asking ? 1 : 0.25) - low) * 0.12)
    b.Chest.rotation.x += 0.2 + 0.14 * k
    for (const [s, q] of [['L', 1], ['R', -1]]) {
      set(b['UpperLeg_' + s], -1.5, 0, 0.14 * q), set(b['LowerLeg_' + s], 1.45, 0, 0)
      set(b['UpperArm_' + s], -0.62 - 0.3 * k, 0, 0.12 * q), set(b['LowerArm_' + s], -0.85 - 1.1 * k, 0, -0.1 * q)
    }
    b.Head.rotation.x += 0.3 * k - 0.35 * (1 - k)
  }
  const own = {
    light: 13 * 60,
    intro: { title: 'Who has the ring?' },
    get pause() {
      return stage === 'dog' ? 'Walk up to the dog slowly and offer him khorovats. He runs away from people who run.'
        : stage === 'return' ? 'Take the ring back to Narek.' : 'Ask Garnik at the khorovats, Rafik at the nardi board and Valod at the taxi. Then tell Narek who has the ring.'
    },
    get holds() { return hush > 0 || !!line || ui.asking },
    get prompt() { return prompt },
    get state() { return { stage, near, line: line?.text, trust: pal?.trust, meat: pal?.meat, phase: pal?.phase, startled: pal?.startled, dog: dog && [dog.x, dog.z], met: run?.met.size, wrong: run?.wrong } },
    start() {
      if (!made) make()
      made.props.visible = made.cab.group.visible = true
      if (!game.contacts.cars.includes(made.cab)) game.contacts.cars.push(made.cab)
      run = inquiry()
      pal = line = null
      hush = 0
      voices.ready()
      near = prompt = ''
      stage = 'hello'
      ui.head('ՄԱՏԱՆԻՆ　/　The ring', 'In front of Vernissage')
      t = asked = fed = 0
      const s = at(...places.start), n = at(...places.narek)
      game.place({ x: s.x, z: s.z, yaw: atan2(n.x - s.x, s.z - n.z) })
      made.narek.put(n.x, n.z, atan2(s.x - n.x, s.z - n.z), ground(n.x, n.z) - 0.43)
      made.narek.pose(sits)
      for (const k of three) {
        const [u, v] = places[k], q = at(k === 'rafik' ? u + 1.45 : k === 'valod' ? u + 0.3 : u, k === 'garnik' ? v + 0.1 : v)
        made[k].put(q.x, q.z, PI - market.angle)
      }
      made.meat.visible = made.bag.visible = false
      dog.beast.show(false)
      return true
    },
    begin() {
      hush = 6
    },
    stop() {
      voices.stop()
      line = null
      stage = ''
      for (const k of ['narek', ...three]) made[k].hide()
      made.props.visible = made.cab.group.visible = made.meat.visible = made.bag.visible = false
      dog.beast.show(false)
      const i = game.contacts.cars.indexOf(made.cab)
      if (i >= 0) game.contacts.cars.splice(i, 1)
    },
    hit(x, z, r) {
      if (!made?.props.visible) return false
      const q = at(...places.garnik), n = at(...places.rafik), c = at(...places.narek)
      return hypot(x - q.x, z - q.z) < 1 + r || hypot(x - n.x, z - n.z) < 0.62 + r || hypot(x - c.x, z - c.z) < 0.42 + r || three.some((k) => hypot(x - made[k].pos.x, z - made[k].pos.z) < 0.3 + r)
    },
    press(k) {
      // Who has read it need not wait.
      if (line && ['KeyE', 'Enter', 'Space'].includes(k)) return (line.left = 0), true
      if (k !== 'KeyE' || !prompt) return false
      if (stage === 'ask') near === 'narek' ? answer() : talk(near)
      else if (stage === 'return') finish()
      else if (pal.ready(away())) take()
      else throwMeat()
      return true
    },
    play(dt) {
      t += dt
      age += dt
      people(dt)
      if (hush > 0) {
        hush -= dt
        voices.ready()
        if (hush < 5.4 && (voices.here || !voices.awake || hush <= 0)) (hush = 0), converse(talks.hello, () => walk('ask'))
        return
      }
      if (line && (line.left -= dt) <= 0) line.go()
      if (line || ui.asking) {
        prompt = ''
        ui.where(null)
        if (dog && pal) (dog.update(dt), carryBag())
        return
      }
      asked += dt
      if (stage === 'ask') ask()
      else if (stage === 'dog') chase(dt)
      else if (stage === 'return') follow(dt)
    },
    rest(dt) {
      t += dt
      people(dt)
      if (pal) (dog.update(dt), carryBag())
    },
    look(dt) {
      if (stage === 'dog' && line) return toDog(dt)
      if (hush > 0) return pair(dt, made.narek.pos, p, 0.42)
      if (!line && !ui.asking) return ctx.film.cut()
      const who = line?.who ?? 'Narek', body = made[who.toLowerCase()], other = made[near] ?? made.narek
      // Somebody across the square answers for himself.
      if (line?.alone) {
        const a = body.body.group.rotation.y + 0.35
        return ctx.film.look(dt, { x: body.pos.x + sin(a) * 2.3, y: body.pos.y + 1.6, z: body.pos.z + cos(a) * 2.3 }, { x: body.pos.x, y: body.pos.y + 1.25, z: body.pos.z }, 42)
      }
      who === 'Aram' ? pair(dt, p, other.pos, 0) : pair(dt, body.pos, p, who === 'Narek' && stage !== 'return' ? 0.42 : 0)
    },
    view(dt, a) {
      const n = made.narek.pos, x = sin(a * 0.12 + 0.5) * 3.6, z = cos(a * 0.12 + 0.5) * 3.6
      ctx.film.look(dt, { x: n.x + x, y: ground(n.x, n.z) + 1.5, z: n.z + z }, { x: (n.x + p.x) / 2, y: ground(n.x, n.z) + 0.7, z: (n.z + p.z) / 2 }, 48)
    },
  }
  function people(dt) {
    for (const k of ['narek', ...three]) made[k].tick(dt)
  }
  // ---------------------------------------------------------------- the talk
  // Onto one, past the shoulder of the other, always from the same side of the two.
  let shot = ''
  function pair(dt, a, b, low) {
    const key = a === p ? 'me' : 'you'
    if (key !== shot) (ctx.film.cut(), (shot = key))
    twoShot(ctx.film, dt, { x: a.x, y: ground(a.x, a.z) - low, z: a.z }, b, a === p ? -side : side)
  }
  // Lines one after the other, then what follows. alone: a picture of him by himself.
  function converse(list, then, alone = false) {
    const say = (i) => {
      if (!list[i]) {
        voices.stop()
        line = null
        ui.talk('')
        shot = ''
        game.clear()
        return then()
      }
      const [who, text] = list[i], long = voices.say(recorded[text]) || lasts(text)
      for (const k of ['narek', ...three]) made[k].talks(0)
      made[who.toLowerCase()]?.talks(long)
      ui.talk(who, text, long + 1)
      line = { who, text, alone, left: long + 0.3, go: () => say(i + 1) }
      ctx.turned()
    }
    age = 0
    say(0)
  }
  const lasts = (text) => 1.3 + text.length * 0.052
  // A word in passing, while he goes on.
  const aram = (text, who = 'Aram') => ui.talk(who, text, (voices.say(recorded[text]) || lasts(text)) + 0.6)
  function walk(to) {
    stage = to
    near = ''
    ctx.turned()
  }
  function facing(body) {
    game.face(atan2(body.pos.x - p.x, p.z - body.pos.z))
    body.look(p)
  }
  function ask() {
    near = [...three.filter((k) => !run.met.has(k)), ...(run.ready ? ['narek'] : [])].find((k) => made[k].near(p) < 2.7) ?? ''
    for (const k of three) made[k].look(made[k].near(p) < 7 ? p : null)
    prompt = near === 'narek' ? 'Tell him who has it' : near ? 'Talk to ' + witnesses.find((w) => w.id === near).name : ''
    ui.head('ՄԱՏԱՆԻՆ　/　The ring', run.ready ? 'Tell Narek who has it' : 'Ask around')
    ui.bars([])
    ui.facts(run.notes)
    const to = made[run.next || 'narek']
    ui.where(target.set(to.pos.x, ground(to.pos.x, to.pos.z), to.pos.z), run.ready ? 1.6 : 2.15, Math.round(to.near(p)) + ' m')
  }
  function talk(id) {
    facing(made[id])
    converse(talks[id], () => {
      run.hear(id)
      chime()
      walk('ask')
    })
  }
  function answer() {
    facing(made.narek)
    converse(talks.who, choose)
  }
  function choose() {
    near = 'narek'
    ui.ask({ who: 'Narek', text: talks.who[0][1] }, accused.map((q) => ({ label: q.name })), (i) => {
      const q = accused[i]
      if (run.accuse(q.id)) return converse(talks.solved, find)
      converse([[q.name.split(',')[0], q.no]], choose, true)
    })
    ctx.turned()
  }
  // ---------------------------------------------------------------- best man number two
  function find() {
    stage = 'dog'
    near = ''
    pal = befriend()
    pal.wait = 2
    spot = fed = 0
    goal = []
    const q = at(...spots[0]), s = at(0, 40)
    dog.put(q.x, q.z, atan2(s.x - q.x, s.z - q.z))
    dog.beast.show(true)
    made.bag.visible = true
    dog.take?.('sit')
    game.face(atan2(q.x - p.x, p.z - q.z))
    ctx.film.cut()
    converse(talks.dog, () => ctx.turned())
  }
  function toDog(dt) {
    const a = dog.yaw + 0.5 - age * 0.06
    ctx.film.look(dt, { x: dog.x + sin(a) * 2.5, y: dog.y + 0.85, z: dog.z + cos(a) * 2.5 }, { x: dog.x, y: dog.y + 0.35, z: dog.z }, 40)
  }
  const away = () => hypot(dog.x - p.x, dog.z - p.z)
  function throwMeat() {
    const d = away(), k = Math.min(1, 3.2 / Math.max(d, 0.1)), x = p.x + (dog.x - p.x) * k, z = p.z + (dog.z - p.z) * k
    if (!pal.offer({ x, z })) return
    made.meat.visible = true
    made.meat.position.set(x, ground(x, z), z)
    aram(fed++ % 2 ? calls.eat : calls.come)
  }
  // The ring is his again. The dog comes along: he has been promised a wedding.
  function take() {
    pal.take()
    made.bag.visible = made.meat.visible = false
    chime(true)
    aram(calls.bag)
    trail = []
    walk('return')
  }
  function follow(dt) {
    const n = made.narek, d = n.near(p), last = trail.at(-1)
    if (!last || hypot(last.x - p.x, last.z - p.z) > 0.7) trail.push({ x: p.x, z: p.z })
    // In his steps, a little behind.
    while (trail.length && hypot(trail[0].x - dog.x, trail[0].z - dog.z) < 0.6) trail.shift()
    const q = trail[0], far = away()
    if (q && far > 1.9) dog.go(q.x, q.z, far > 9 ? 5.6 : far > 4 ? 3.6 : far > 2.6 ? 2 : 1.3)
    else if (dog.goal) (dog.stop(), dog.take?.('sit'))
    dog.gaze = { x: p.x, y: p.y + 1.4, z: p.z }
    dog.wagging = 1
    dog.update(dt)
    near = d < 2.7 ? 'narek' : ''
    prompt = near ? 'Give him the ring' : ''
    ui.head('ՄԱՏԱՆԻՆ　/　The ring', 'Take the ring to Narek')
    ui.bars([])
    ui.facts('')
    ui.where(target.set(n.pos.x, ground(n.pos.x, n.pos.z), n.pos.z), 1.6, Math.round(d) + ' m')
  }
  function finish() {
    const n = made.narek, a = atan2(p.x - n.pos.x, p.z - n.pos.z)
    prompt = ''
    near = 'narek'
    // He gets up for it.
    n.pose(null)
    n.put(n.pos.x + sin(a) * 0.5, n.pos.z + cos(a) * 0.5, a)
    facing(n)
    dog.stop()
    if (away() > 3) dog.put(p.x + sin(a + 0.8) * 1.4, p.z + cos(a + 0.8) * 1.4, a + PI)
    dog.take?.('sit')
    converse(talks.end, () => {
      ctx.mark({ ring: run.wrong })
      ctx.win(stars(run, pal), 'You have the ring!', `Kolobak kept it safe all night.　·　${clock(asked)}　·　${run.wrong} wrong ${run.wrong === 1 ? 'name' : 'names'}`)
    })
  }
  function bolt() {
    // The spot that is farthest from you, but not the one he has just left.
    const from = spot
    spot = spots.map(([u, v], i) => ({ i, d: i === from ? -1 : hypot(at(u, v).x - p.x, at(u, v).z - p.z) - hypot(at(u, v).x - dog.x, at(u, v).z - dog.z) * 0.35 })).sort((a, b) => b.d - a.d)[0].i
    const [u, v] = spots[spot], o = at(0, 0), e = at(1, 0)
    // First out onto the wide way, along it, and then in between the rows.
    const du = (dog.x - o.x) * (e.x - o.x) + (dog.z - o.z) * (e.z - o.z)
    goal = [at(du, lane), at(u, lane), at(u, v)]
    made.meat.visible = false
    whistle()
    aram(calls.back)
  }
  function chase(dt) {
    const v = game.velocity(), pace = hypot(v.x, v.z), d = away()
    const event = pal.step(dt, d, pace)
    if (event === 'bolt') bolt()
    if (event === 'eaten') {
      made.meat.visible = false
      dog.take?.('sit')
      if (pal.trust < 0.95) chime()
    }
    if (pal.phase === 'bolting') {
      if (!dog.goal) {
        const q = goal.shift()
        if (q) dog.go(q.x, q.z, 5.6)
        else (pal.settled(), dog.take?.('sit'))
      } else if (hypot(dog.goal.x - dog.x, dog.goal.z - dog.z) < 1.2 && goal.length) {
        const q = goal.shift()
        dog.go(q.x, q.z, 5.6)
      }
    } else if (pal.food && pal.eating <= 0) {
      const q = pal.food, l = hypot(q.x - dog.x, q.z - dog.z), reach = 0.42
      if (l < reach + 0.32) (dog.stop(), pal.reached(), dog.take?.(herdHere() ? 'sniff' : 'eat'))
      else if (!dog.goal || dog.goal.pace > 2) dog.go(q.x + ((dog.x - q.x) / l) * reach, q.z + ((dog.z - q.z) / l) * reach, 1.25)
    } else if (d < 9 && dog.goal === null && pal.eating <= 0) dog.facing = atan2(p.x - dog.x, p.z - dog.z)
    dog.gaze = { x: p.x, y: p.y + 1.4, z: p.z }
    dog.wagging = pal.trust
    dog.update(dt)
    carryBag()
    if (pal.meat <= 0 && !pal.food && pal.trust < 0.95 && pal.phase === 'wary') {
      // Garnik has more. He always has more.
      pal.meat = 2
      aram(calls.more, 'Garnik')
    }
    const ready = pal.ready(d)
    prompt = pal.phase === 'bolting' ? '' : ready ? 'Take the bag' : pal.food ? '' : d < 15 ? 'Offer khorovats' : ''
    ui.head('ՄԱՏԱՆԻՆ　/　The ring', ready ? 'Now. Gently.' : pal.phase === 'bolting' ? 'He ran away. You ran first.' : d > 15 ? 'Find him, and walk' : pace > calm ? 'Slower!' : 'Make friends')
    ui.bars([{ name: 'Trust', value: pal.trust }])
    ui.facts(`${pal.meat} ${pal.meat === 1 ? 'piece' : 'pieces'} of khorovats`)
    ui.where(target.set(dog.x, dog.y, dog.z), 1.15, Math.round(d) + ' m')
  }
  // In his mouth, wherever that is just now.
  function carryBag() {
    const l = dog.high * 0.85 + 0.08, sits = dog.name === 'sit'
    made.bag.position.copy(mouth.set(dog.x + sin(dog.yaw) * (sits ? l * 0.55 : l), dog.y + dog.high * (sits ? 1.12 : 1.02), dog.z + cos(dog.yaw) * (sits ? l * 0.55 : l)))
    made.bag.rotation.y = dog.yaw
  }
  return own
}
