// "Who has the ring?": the square in front of Vernissage, three witnesses, and a dog with a
// paper bag.
import * as T from 'three'
import { label as sign, scene, V } from '../engine.js'
import { ground } from '../terrain.js'
import { chime, whistle } from '../sound.js'
import { market } from '../vernissagePlan.js'
import { Creature } from '../animalLife.js'
import { postures } from '../animalPostures.js'
import { herdHere } from '../animalHerd.js'
import plan from '../animalPlan.json' with { type: 'json' }
import { cast, clock, model, person, poses, set, turn, openSide, twoShot } from './stage.js'
import { accused, befriend, calm, inquiry, stars, witnesses } from './ringPlan.js'

const { hypot, sin, cos, atan2, PI } = Math
const at = (u, v) => market.world(u, v)
// Metres in the frame of the market: the square lies in front of its rows.
const places = { start: [2, 13], narek: [0.2, 15.4], grill: [-20, 25], nardi: [18, 24], taxi: [-23, 37] }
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
const bagOf = () => model((put) => {
  put(box(0.12, 0.16, 0.07), 0xc9a574, 0, -0.06, 0.02)
  put(box(0.1, 0.04, 0.05), 0xa98452, 0, 0.03, 0.02, 0.2)
  put(new T.TorusGeometry(0.018, 0.005, 6, 14), 0xf2c84b, 0.04, -0.1, 0.062)
})
const meatOf = () => model((put) => { for (const [x, z] of [[0, 0], [0.06, 0.03], [-0.05, 0.04]]) put(new T.IcosahedronGeometry(0.04, 0), 0x8a4524, x, 0.03, z) })

export function ring(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  let made = null, run = null, pal = null, part = '', prompt = '', near = '', t = 0, dog = null, goal = [], spot = 0, asked = 0, side = 0
  const mouth = V(), target = V()
  function make() {
    const props = new T.Group()
    const put = (o, [u, v], a = 0) => {
      const q = at(u, v)
      o.position.set(q.x, ground(q.x, q.z), q.z)
      o.rotation.y = -market.angle + a
      props.add(o)
      return o
    }
    put(stall(), [places.grill[0], places.grill[1] - 0.9])
    put(table(), [places.nardi[0], places.nardi[1]])
    const board = new T.Mesh(new T.PlaneGeometry(1.3, 0.4), sign('ԽՈՐՈՎԱԾ · 24/7', '#7b1e2f', '#fff3d8', 3.2))
    put(board, [places.grill[0], places.grill[1] - 1.13]).position.y += 0.52
    const cab = game.vehicle('elantra', ...Object.values(at(...places.taxi)), 0, 0xf2c230, true)
    const q = at(places.taxi[0] - 2, places.taxi[1])
    cab.pos.set(q.x, ground(q.x, q.z), q.z)
    cab.group.rotation.y = -market.angle
    const meat = meatOf(), bag = bagOf()
    scene.add(props, meat, bag)
    made = {
      props, cab, meat, bag, narek: person(cast.narek),
      grill: person(cast.garnik), nardi: person(cast.rafik), taxi: person(cast.valod),
    }
    made.narek.pose(poses.head)
    made.grill.pose((b) => { set(b.UpperArm_R, -0.75, 0, -0.2); set(b.LowerArm_R, -0.9 + 0.3 * sin(t * 5), 0, 0) })
    made.taxi.pose(poses.crossed)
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
  const own = {
    light: 13 * 60,
    intro: {
      small: 'Նարեկ　/　Narek, slightly better', title: 'Who has the ring?',
      words: '“Aram. Don’t get angry. I had the ring at midnight. I remember showing it to a man with a fire. Then there was a nardi board. Then a taxi. Then a truck, but that part you know.” Ask around on the square in front of Vernissage.',
      go: 'Ask around',
    },
    pause: 'Talk to the khorovats man, the nardi player and the taxi driver. The first question to each is free. Then name the one who has the ring, and get it back slowly: he doesn’t like people who run.',
    get prompt() { return prompt },
    get state() { return { part, near, trust: pal?.trust, meat: pal?.meat, phase: pal?.phase, startled: pal?.startled, dog: dog && [dog.x, dog.z], extra: run?.extra, wrong: run?.wrong } },
    start() {
      if (!made) make()
      made.props.visible = made.cab.group.visible = true
      if (!game.contacts.cars.includes(made.cab)) game.contacts.cars.push(made.cab)
      run = inquiry()
      pal = null
      part = 'ask'
      t = asked = 0
      const s = at(...places.start), n = at(...places.narek)
      game.place({ x: s.x, z: s.z, yaw: atan2(n.x - s.x, s.z - n.z) + 0.5 })
      made.narek.put(n.x, n.z, 0)
      made.narek.look(p)
      for (const k of ['grill', 'nardi', 'taxi']) {
        const [u, v] = places[k], q = at(k === 'nardi' ? u + 1.45 : k === 'taxi' ? u + 0.3 : u, k === 'grill' ? v + 0.1 : v)
        made[k].put(q.x, q.z, PI - market.angle)
      }
      made.meat.visible = made.bag.visible = false
      dog.beast.show(false)
    },
    stop() {
      for (const k of ['narek', 'grill', 'nardi', 'taxi']) made[k].hide()
      made.props.visible = made.cab.group.visible = made.meat.visible = made.bag.visible = false
      dog.beast.show(false)
      const i = game.contacts.cars.indexOf(made.cab)
      if (i >= 0) game.contacts.cars.splice(i, 1)
    },
    hit(x, z, r) {
      if (!made?.props.visible) return false
      const q = at(...places.grill), n = at(...places.nardi)
      return hypot(x - q.x, z - q.z) < 0.55 + r + 0.45 || hypot(x - n.x, z - n.z) < 0.62 + r || ['grill', 'nardi', 'taxi'].some((k) => hypot(x - made[k].pos.x, z - made[k].pos.z) < 0.3 + r)
    },
    press(k) {
      if (k !== 'KeyE' || !prompt) return false
      if (part === 'ask') near === 'narek' ? name() : talk(near)
      else if (pal.ready(away())) take()
      else throwMeat()
      return true
    },
    play(dt) {
      t += dt
      asked += dt
      for (const k of ['narek', 'grill', 'nardi', 'taxi']) made[k].tick(dt)
      if (part === 'ask') {
        near = ['grill', 'nardi', 'taxi', 'narek'].find((k) => made[k].near(p) < 2.6 && (k !== 'narek' || run.met.size)) ?? ''
        for (const k of ['grill', 'nardi', 'taxi']) made[k].look(made[k].near(p) < 7 ? p : null)
        prompt = near === 'narek' ? (run.ready ? 'Tell him who has it' : 'Compare notes') : near ? 'Talk to ' + witnesses.find((q) => q.id === near).who.split(',')[0] : ''
        ui.head('ՄԱՏԱՆԻՆ　/　The ring', run.ready ? 'Tell Narek who has it' : 'Ask three witnesses')
        ui.bars([])
        ui.facts(run.notes.length ? run.notes : 'Khorovats, nardi, taxi. In that order, says Narek.')
        const next = run.ready ? made.narek : ['grill', 'nardi', 'taxi'].filter((k) => !run.met.has(k)).map((k) => made[k]).sort((a, b) => a.near(p) - b.near(p))[0]
        ui.where(next.pos, 2.15, Math.round(next.near(p)) + ' m')
      } else chase(dt)
    },
    rest(dt) {
      t += dt
      for (const k of ['narek', 'grill', 'nardi', 'taxi']) made[k].tick(dt)
      if (part !== 'ask') (dog.update(dt), carryBag())
    },
    // While they talk: past Aram's shoulder.
    look(dt) {
      if (!ui.asking || part !== 'ask' || !made[near]) return ctx.film.cut()
      twoShot(ctx.film, dt, made[near].pos, p)
    },
    view(dt, age, phase) {
      const n = made.narek.pos
      if (phase === 'intro') {
        const a = at(places.narek[0] - 1.6 + age * 0.12, places.narek[1] - 4.4)
        ctx.film.look(dt, { x: a.x, y: n.y + 1.9, z: a.z }, { x: n.x, y: n.y + 0.85, z: n.z }, 50)
      } else if (part !== 'ask') {
        const a = side + sin(age * 0.2) * 0.1
        ctx.film.look(dt, { x: dog.x + sin(a) * 2.6, y: dog.y + 1.05, z: dog.z + cos(a) * 2.6 }, { x: dog.x, y: dog.y + 0.12, z: dog.z }, 42)
      } else ctx.film.look(dt, { x: n.x + 2.6, y: n.y + 1.7, z: n.z + 2.4 }, { x: n.x, y: n.y + 0.9, z: n.z }, 46)
    },
  }
  // ---------------------------------------------------------------- the questions
  function talk(id) {
    const w = witnesses.find((q) => q.id === id), body = made[id]
    body.look(p)
    body.talks(2.5)
    game.face(atan2(body.pos.x - p.x, p.z - body.pos.z))
    const list = w.ask.map(([q], i) => ({ label: q, note: run.knows(id, i) ? 'again' : run.free(id) ? '' : 'costs time' }))
    ui.ask({ who: w.who, text: run.met.has(id) ? 'Again? Alright. Ask.' : w.hello }, [...list, { label: 'Thanks, that’s all' }], (i) => {
      if (i >= w.ask.length) return
      const answer = run.ask(id, i)
      body.talks(4)
      chime()
      ui.ask({ who: w.who, text: answer }, [{ label: 'Ask something else' }, { label: 'Thank you!' }], (j) => {
        if (!j) return talk(id)
        if (run.ready) ui.talk('Aram', 'A paper bag, a paw… I should talk to Narek.', 4.5)
      })
    })
  }
  function name() {
    const body = made.narek
    game.face(atan2(body.pos.x - p.x, p.z - body.pos.z))
    body.talks(2)
    if (!run.ready) return ui.ask({ who: 'Narek', text: `“So? What did they say?” You have asked ${run.met.size} of 3.` }, [{ label: 'I’ll ask the others' }], () => {})
    ui.ask({ who: 'Narek', text: '“You’re a detective, Aram. So. Who has my ring?”' }, accused.map((q) => ({ label: q.name })), (i) => {
      const q = accused[i]
      if (run.accuse(q.id)) {
        body.talks(4)
        return ui.ask({ who: 'Narek', text: '“' + q.yes + '”' }, [{ label: 'Take the leftovers from Garnik and find him' }], find)
      }
      ui.ask({ who: witnesses.find((w) => w.id === q.id).who, text: '“' + q.no + '”' }, [{ label: 'Sorry. Think again' }], () => {})
    })
  }
  // ---------------------------------------------------------------- best man number two
  function find() {
    part = 'dog'
    pal = befriend()
    pal.wait = 2
    spot = 0
    goal = []
    const q = at(...spots[0]), s = at(0, 40)
    dog.put(q.x, q.z, atan2(s.x - q.x, s.z - q.z))
    dog.beast.show(true)
    made.bag.visible = true
    dog.take?.('sit')
    game.face(atan2(q.x - p.x, p.z - q.z))
    ui.talk('Aram', 'There he is. With the bag. Slowly now. Don’t run, and offer him something better.', 5)
  }
  const away = () => hypot(dog.x - p.x, dog.z - p.z)
  function throwMeat() {
    const d = away(), k = Math.min(1, 3.2 / Math.max(d, 0.1)), x = p.x + (dog.x - p.x) * k, z = p.z + (dog.z - p.z) * k
    if (d > 15) return ui.talk('Aram', 'Too far. He can’t smell it from here.', 2)
    if (!pal.offer({ x, z })) return
    made.meat.visible = true
    made.meat.position.set(x, ground(x, z), z)
    ui.talk('Aram', ['Look. Khorovats. Fresh. Well, from yesterday.', 'Good boy. Who’s a good best man?', 'You and me, we both only want what’s best for Narek.', 'Eat, eat. No hurry. We only have a wedding.', 'That’s it. We’re friends now.', 'This is the last piece, so think about it.'][5 - pal.meat] ?? 'Here, boy.', 3)
  }
  function take() {
    pal.take()
    part = 'done'
    const n = stars(run, pal)
    made.bag.visible = false
    dog.take?.('sit')
    ctx.mark({ ring: run.wrong })
    chime(true)
    const s = { x: p.x - (dog.x - p.x) * 0.3, z: p.z - (dog.z - p.z) * 0.3 }
    made.narek.put(s.x + 0.9, s.z + 0.4, 0)
    made.narek.look(dog)
    side = openSide(dog, game.blocked, dog.yaw + 0.6)
    ctx.win(n, 'You have the ring!', `“Best man number two! He kept it safe all night. Aram, he comes to the wedding.”　·　${clock(asked)}　·　${run.wrong} wrong ${run.wrong === 1 ? 'name' : 'names'}`)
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
    ui.talk('Aram', ['No no no! Slowly! Come back!', 'I ran. Why did I run?', 'Alright. He’s faster than me. Noted.'][Math.min(2, pal.startled - 1)], 3)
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
      run.extra++
      ui.talk('Garnik, khorovats', 'Hey, detective! Catch! Two more. That’s all, I have a business!', 4)
    }
    const ready = pal.ready(d)
    prompt = pal.phase === 'bolting' ? '' : ready ? 'Take the paper bag' : pal.food ? '' : d < 15 ? 'Offer khorovats' : ''
    ui.head('ՄԱՏԱՆԻՆ　/　Best man no. 2', ready ? 'Now. Gently.' : pal.phase === 'bolting' ? 'He ran away. You ran first.' : d > 15 ? 'Find him, and walk' : pace > calm ? 'Slower!' : 'Make friends')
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
