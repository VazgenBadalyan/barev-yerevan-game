import './narekRun.css'
import * as T from 'three'
import { english } from './words.js'
import { camera, clamp, damp, paint, scene, V } from './engine.js'
import { blob } from './actors.js'
import { resident } from './residents.js'
import { towLine } from './towLine.js'
import { lanePlan } from './trafficFlow.js'
import { streets } from './streets.js'
import { streetFloor } from './elevation.js'
import { roadLevel } from './gorgePlan.js'
import { ground } from './terrain.js'
import { carHorn, chime, hushRadio, impact, readyHorn, spoken } from './sound.js'
import { file, parts, recorded } from './narekVoices.js'
import { crowd } from './carTraffic.js'
import { tally } from './counting.js'
import { followLine } from './followLine.js'
import { chase, grace, leash, nose, reach, tail, tumble, yard } from './narekPlan.js'
import { weddingDecor } from './weddingDecor.js'
import { ending } from './narekEnding.js'
import { ragdoll } from './ragdoll.js'
import { dead, smokes } from './carHealth.js'
import { bed, clutter, front, rear, towTruck } from './towTruck.js'
import route from './towRoute.json' with { type: 'json' }

const names = { KeyE: 'E', KeyF: 'F', KeyR: 'R', Escape: 'Esc' }
const button = (k, label) => `<button type="button" data-k="${k}"><kbd>${names[k]}</kbd>${label}</button>`
const angleTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')

export function narekChase({ request, park, hero, blocked, pink, contacts, fleet, garage, enter, exit, clear, recover, slow, nudge, won, failed }) {
  const hud = document.getElementById('hud'), root = document.createElement('div')
  root.id = 'narekRun'
  root.hidden = true
  root.innerHTML = `
    <aside><small>ՈՒ՞Ր Է ՆԱՐԵԿԸ　/　Where is Narek?</small><h2></h2><div class="meter"><b></b></div><div class="far"><span>Distance</span><strong></strong></div><div class="gap"><b></b></div><div class="facts"></div></aside>
    <div class="where"><i></i><span></span></div>
    <div class="talk" role="status" hidden><b></b><span></span></div>
    <button type="button" class="horn" data-k="KeyE"><kbd>E</kbd>Honk!</button>
    <div class="keys">${button('KeyR', 'Recover')}${button('Escape', 'Pause')}</div>
    <article></article>`
  hud.append(root)
  const voices = spoken(file, parts)
  const q = (s) => root.querySelector(s)
  const label = (el, s) => { if (english(el) !== s) el.textContent = s }
  let phase = '', run = null, made = null, line = null, off = 0, goal = 0, rest = 0, pace = 0, sway = 0, jam = 0, tumbled = null, last = null, stuck = 0, held = 0, age = 0, bend = 0, next = 0, thrown = 0, home = null, up = 0, dist = 40, player = null, shown = ''
  const A = {}, F = {}, R = {}, B = {}, C = {}, spot = V(), eye = V()

  function make() {
    const truck = towTruck()
    const body = resident(3, blob, 3, { tile: 14, serial: 1, parent: scene }, true)
    body.group.visible = false
    // Three letters that rise from whoever sleeps.
    const z = new T.SpriteMaterial({ transparent: true, depthWrite: false, map: paint(96, 96, (c) => {
      c.font = 'italic 900 84px "Barlow Condensed", sans-serif'
      c.textAlign = 'center'
      c.lineWidth = 9
      c.strokeStyle = '#26101c'
      c.fillStyle = '#fff'
      c.strokeText('Z', 48, 78), c.fillText('Z', 48, 78)
    }) })
    const snore = [0, 1, 2].map(() => { const s = new T.Sprite(z.clone()); s.visible = false; scene.add(s); return s })
    const entry = { car: truck, own: true, order: -1, speed: 0, rolling: 0, edge: null, dir: 1, along: 0, nose, ends: [{ pos: V() }, { pos: V() }] }
    line ??= towLine(route, streets.towNear ?? streets.near, lanePlan(garage))
    made = { truck, body, snore, entry, decor: weddingDecor(), things: clutter() }
  }
  // The off-roader itself rides on the bed, and goes back to its place afterwards.
  function load() {
    home ??= { pos: pink.pos.clone(), rot: pink.group.rotation.clone() }
    pink.hit = null
    pink.bus = true
    pink.obj.add(made.decor)
    fleet.includes(made.entry) || fleet.push(made.entry)
    contacts.cars.includes(made.truck) || contacts.cars.push(made.truck)
    made.truck.group.visible = made.body.group.visible = true
  }
  function unload() {
    if (!made) return
    for (const list of [fleet, contacts.cars]) {
      const i = list.findIndex((v) => v === made.entry || v === made.truck)
      if (i >= 0) list.splice(i, 1)
    }
    made.truck.group.visible = made.body.group.visible = false
    made.decor.removeFromParent()
    for (const o of [...made.things.map((o) => o.view), ...made.snore]) o.visible = false
    if (home) {
      pink.pos.copy(home.pos)
      pink.group.rotation.copy(home.rot)
      pink.bus = undefined
      home = null
    }
  }
  // ---------------------------------------------------------------- the truck
  const at = (s, shift, out) => {
    line.at(s, out), line.at(s + 1, C)
    const l = Math.hypot(C.x - out.x, C.z - out.z) || 1, dx = (C.x - out.x) / l, dz = (C.z - out.z) / l
    out.x -= dz * shift
    out.z += dx * shift
    out.dx = dx
    out.dz = dz
    return out
  }
  // Where he is beside his line. A change of lane is a curve along the road and not a step to
  // the side: the front wheels go first and the rear ones follow over the same ground.
  const changes = []
  const curve = (k) => k * k * k * (k * (6 * k - 15) + 10)
  function beside(s) {
    for (let i = changes.length - 1; i >= 0; i--) {
      const c = changes[i]
      if (s >= c.s) return c.from + (c.to - c.from) * curve(Math.min(1, (s - c.s) / c.long))
    }
    return changes[0]?.from ?? 0
  }
  function change(to) {
    changes.push({ s: run.s + front, from: goal, to, long: Math.max(15, run.v * 2.1) })
    if (changes.length > 3) changes.shift()
    goal = to
    rest = 2.6
  }
  // The road before him, two metres apart, and who is on it.
  const road = Array.from({ length: 24 }, () => ({}))
  const others = []
  function survey() {
    for (const [i, q] of road.entries()) at(run.s + nose + i * 2, 0, q)
    others.length = 0
    const see = (pos, pace, dir, parked) => {
      if (Math.abs(pos.y - made.truck.pos.y) > 2.4 || Math.abs(pos.x - truckAt.x) > 56 || Math.abs(pos.z - truckAt.z) > 56) return null
      let best = 81, k = -1
      for (const [i, q] of road.entries()) {
        const d = (pos.x - q.x) ** 2 + (pos.z - q.z) ** 2
        if (d < best) (best = d), (k = i)
      }
      if (k < 0) return null
      const q = road[k], x = pos.x - q.x, z = pos.z - q.z, along = q.dx * x + q.dz * z
      if (!k && along < -1.2) return null
      const one = { far: k * 2 + along - 2.3, side: q.dx * z - q.dz * x, lead: dir ? pace * (dir.x * q.dx + dir.z * q.dz) : 0, parked }
      others.push(one)
      return one
    }
    const truckAt = made.truck.pos
    for (const v of fleet) {
      if (v === made.entry || (!v.edge && !v.kerb)) continue
      const dir = v.edge && { x: v.edge.nx * v.dir, z: v.edge.nz * v.dir }
      for (const o of v.parts ?? [v]) {
        const one = see(o.car.pos, v.rolling ?? 0, dir, !!v.kerb)
        if (one && !v.bus) one.who = v
      }
    }
    for (const v of garage) if (v !== player && v !== pink) see(v.pos, 0, null, true)
    // While Narek sleeps, he drives around whoever gets in his way. Later he has other worries.
    if (run.phase === 'sleep') {
      const a = player.group.rotation.y
      const one = see(player.pos, pace, { x: Math.sin(a), z: Math.cos(a) }, false)
      if (one) one.mine = true
    }
  }
  // How far he gets there, this far beside his line, and what stops him.
  function lane(shift) {
    let room = 44, first = null, worst = Infinity
    for (const o of others) {
      if (Math.abs(o.side - shift) > (o.parked ? 1.95 : 2.2)) continue
      // Somebody who comes towards him is there sooner, one who drives ahead later.
      const free = Math.max(0, o.far) + clamp(o.lead * 1.6, -30, 30)
      if (free < worst) (worst = free), (first = o), (room = Math.max(0, o.far - 1.4))
    }
    return { room, first, free: Math.min(44, worst) }
  }
  function steer(dt) {
    survey()
    rest -= dt
    const now = lane(goal), done = !changes.length || run.s + rear > changes.at(-1).s + changes.at(-1).long
    const leg = line.legAt(run.s + 6), next = line.legAt(run.s + 38), half = (l) => l.edge.street.w / 2 - 1.3
    const fits = (k, l) => l.offset + k < half(l) && l.offset + k > (l.edge.street.one ? -half(l) : 0.9)
    // A turn comes: he needs his own lane for it.
    const turn = Math.abs(angleTo(Math.atan2(road[4].dx, road[4].dz), Math.atan2(road[19].dx, road[19].dz))) > 0.35
    if (done && goal && (turn || !fits(goal, next) || rest < 0) && lane(0).free > (turn ? 9 : 32)) change(0)
    else if (done && rest < 0 && !turn && now.free < 12 + run.v * 0.9) {
      // Only for somebody who is really in the way, and only where it gets him further.
      let best = null, far = now.free + 11
      for (const k of [-3.1, 3.1, -6.2, 6.2]) {
        const to = goal + k, own = fits(to, leg) && fits(to, next)
        // Over the middle line only when nobody comes.
        if (!own && !(k === -3.1 && !leg.edge.street.one && leg.offset + to > -2.6)) continue
        const { free } = lane(to), worth = free - Math.abs(to) * 0.7 - (own ? 0 : 9)
        if (free > (own ? 16 : 40) && worth > far) (far = worth), (best = to)
      }
      if (best !== null) change(best)
    }
    off = beside(run.s)
    // Whoever still stands in his way is pushed aside, like it or not.
    const { room, first } = now
    stuck = room < 3.2 && run.v < 4 && run.running && first && !first.mine ? stuck + dt : 0
    if (stuck > 0.5 && first?.who && !first.who.car.hit) {
      const s = first.side - goal < 0 ? -1 : 1, q = road[0]
      contacts.shove(first.who.car, V(q.dx * 0.65 - q.dz * 0.76 * s, 0, q.dz * 0.65 + q.dx * 0.76 * s).multiplyScalar(6 + run.v * 0.5), s * 0.8)
      impact()
      stuck = 0
    }
    // Never for long, whatever it is: this is a chase.
    jam = run.v < 1 && run.phase === 'sleep' ? jam + dt : Math.max(0, jam - dt * 2)
    return first && !first.mine ? { room: jam > 1.6 ? Infinity : room, lead: Math.max(0, first.lead) } : { room: Infinity, lead: 0 }
  }
  function put(dt) {
    const { truck, entry } = made
    const leg = line.legAt(run.s), level = roadLevel(leg.edge.street)
    at(run.s + front, beside(run.s + front), F), at(run.s + rear, beside(run.s + rear), R), at(run.s + front + 2, beside(run.s + front + 2), B)
    const fy = streetFloor(F.x, F.z, null, level), ry = streetFloor(R.x, R.z, null, level)
    const yaw = truck.place(F, R, fy, ry)
    // It is tall and loaded, so it leans out of every curve.
    const swing = last === null || !dt ? 0 : angleTo(last, yaw) / dt
    last = yaw
    sway = damp(sway, clamp(swing * run.v * 0.011, -0.07, 0.07), 4, dt)
    truck.group.rotation.z += sway
    truck.update(dt, run.v, clamp(angleTo(yaw, Math.atan2(B.x - F.x, B.z - F.z)) / 0.4, -1, 1), run.block > 0.05 || !run.running)
    // Local traffic compares edges by identity. Reconnect after each region change.
    if (entry.leg !== leg || entry.network !== streets.edges) {
      entry.leg = leg
      entry.network = streets.edges
      const { a, b } = leg.edge
      entry.edge = streets.near(a.x, a.z).find(e =>
        e.a.x === a.x && e.a.z === a.z && e.b.x === b.x && e.b.z === b.z) ?? leg.edge
    }
    entry.dir = leg.dir
    entry.along = clamp(run.s - leg.s, 0, leg.edge.length)
    entry.rolling = entry.speed = run.v
    const dx = Math.sin(yaw), dz = Math.cos(yaw)
    entry.ends[0].pos.set(truck.pos.x + dx * 1.7, fy, truck.pos.z + dz * 1.7)
    entry.ends[1].pos.set(truck.pos.x - dx * 1.7, ry, truck.pos.z - dz * 1.7)
    truck.group.updateMatrixWorld()
    // The car on the bed, and the groom on the roof of the car.
    truck.group.localToWorld(pink.pos.set(0, bed.y - 0.02, bed.z))
    pink.group.rotation.copy(truck.group.rotation)
    pink.group.visible = true
    const { body } = made
    if (run.phase === 'fell') return fall(dt)
    up = damp(up, run.phase === 'sleep' ? 0 : 1, 5, dt)
    const roll = Math.sin(age * 1.7) * 0.02 + bend * 0.05
    body.move(dt, 0)
    const lie = 1 - up
    truck.group.localToWorld(body.pos.set(0, bed.y + pink.roof - 0.02 + 0.14 * lie - 0.62 * up, bed.z - 0.72 * lie - 0.28 * up))
    body.group.rotation.set(truck.group.rotation.x - (Math.PI / 2) * lie, truck.group.rotation.y, roll, 'YXZ')
    if (end) end.sit(body.bones)
    else pose(body.bones, up)
    if (end?.down) body.group.visible = false
    body.expression.x = run.phase === 'sleep' ? 1 : body.expression.x
    for (const [i, s] of made.snore.entries()) {
      const k = (age * 0.42 + i / 3) % 1
      s.visible = run.phase === 'sleep'
      truck.group.localToWorld(s.position.set(0.25 + Math.sin(k * 6 + i) * 0.13, bed.y + pink.roof + 0.42 + k * 1.15, bed.z + 0.85))
      s.scale.setScalar(0.16 + k * 0.32)
      s.material.opacity = Math.min(1, k * 5) * (1 - k)
    }
  }
  // Off the roof and onto the road, beside the truck. He sits up again.
  function fall(dt) {
    const { body, truck, snore } = made
    for (const s of snore) s.visible = false
    body.expression.x = 0
    body.move(dt, 0)
    if (!dt) return
    if (!tumbled) {
      const yaw = truck.group.rotation.y
      body.group.updateMatrixWorld(true)
      tumbled = { doll: ragdoll(body, V(Math.cos(yaw) * 3 + Math.sin(yaw) * 2, 0, -Math.sin(yaw) * 3 + Math.cos(yaw) * 2)), down: false, up: false }
    }
    const under = (p) => ground(p.x, p.z, truck.pos.y)
    if (!tumbled.down) tumbled.down = tumbled.doll.fall(dt, under, () => null)
    else if (!tumbled.up) tumbled.up = tumbled.doll.rise(dt, under)
  }
  // Flat on his back with one arm hanging, or sitting up and waving for his life.
  function pose(b, k) {
    const w = Math.sin(age * 11), set = (o, x, y, z, m = 1) => o.rotation.set(x * m + o.rotation.x * (1 - m), y * m + o.rotation.y * (1 - m), z * m + o.rotation.z * (1 - m))
    set(b.UpperLeg_L, -1.5 * k, 0, 0.12)
    set(b.UpperLeg_R, -1.5 * k - 0.5 * (1 - k), 0, -0.12)
    set(b.LowerLeg_L, 0.75 * k, 0, 0)
    set(b.LowerLeg_R, 0.75 * k + 0.95 * (1 - k), 0, 0)
    set(b.UpperArm_L, -0.1 - 0.4 * k, 0, 0.95 * (1 - k) + (2.45 + 0.3 * w) * k)
    set(b.UpperArm_R, -0.35 * (1 - k) - 0.4 * k, 0, -0.35 * (1 - k) - (2.45 - 0.3 * w) * k)
    set(b.LowerArm_L, 0, 0, 0.3 * (1 - k) + 0.35 * w * k)
    set(b.LowerArm_R, -1.7 * (1 - k), 0, 0.35 * w * k)
    b.Head.rotation.y = 0.35 * (1 - k) + 0.25 * k * Math.sin(age * 4)
  }
  // ---------------------------------------------------------------- what it drops
  function drop() {
    const o = made.things[next++ % made.things.length], { truck } = made
    const yaw = truck.group.rotation.y, dx = Math.sin(yaw), dz = Math.cos(yaw), s = next % 2 ? 1 : -1, v = run.v * (o.kind === 'tyre' ? 0.55 : 0.4)
    truck.group.localToWorld(spot.set(s * 0.6, 1.2, -tail - 0.2))
    const across = s * (0.6 + Math.random() * 1.7)
    Object.assign(o, { x: spot.x, y: spot.y, z: spot.z, vx: dx * v + dz * across, vz: dz * v - dx * across, vy: 1.6, still: false, live: true, turn: yaw, spin: 0, age: 0 })
    o.view.visible = true
  }
  function things(dt, p, speed) {
    for (const o of made.things) {
      if (!o.live) continue
      o.age += dt
      tumble(o, dt, ground)
      if (o.age > 14) { o.live = o.view.visible = false; continue }
      const x = p.x - o.x, z = p.z - o.z
      if (!o.knocked && x * x + z * z < 16 && Math.abs(o.y - p.y) < 1.6) {
        const h = player.group.rotation.y, lx = x * Math.cos(h) - z * Math.sin(h), lz = x * Math.sin(h) + z * Math.cos(h)
        if (Math.abs(lx) < 0.95 + o.r && Math.abs(lz) < 2.2 + o.r) {
          const go = Math.max(3, Math.abs(speed) * 1.1)
          Object.assign(o, { vx: Math.sin(h) * go + (Math.random() - 0.5) * 4, vz: Math.cos(h) * go + (Math.random() - 0.5) * 4, vy: 3.2, still: false, knocked: true })
          impact()
          slow(o.kind === 'tyre' ? 0.72 : 0.88)
          if (o.kind === 'tyre') run.hit(false)
        }
      }
      o.view.position.set(o.x, o.y, o.z)
      if (o.kind === 'tyre') o.view.rotation.set(o.spin, Math.atan2(o.vx || 0.001, o.vz || 0.001), 0, 'YXZ')
      else o.view.rotation.set(o.still && !o.knocked ? 0 : o.spin, o.turn, o.knocked && o.still ? 1.35 : 0, 'YXZ')
      if (o.still && o.kind === 'tyre') (o.view.rotation.set(0, o.turn, Math.PI / 2), (o.view.position.y = ground(o.x, o.z) + 0.11))
      if (o.still && o.kind === 'cone' && o.knocked) o.view.position.y = ground(o.x, o.z) + 0.18
      if (o.view.visible && o.still && o.knocked === undefined) o.knocked = false
    }
    if (!run.running) return
    thrown -= dt
    if (thrown < 0 && dist > 11 && dist < 60 && bend < 0.2 && run.v > 8) {
      drop()
      thrown = 3.4 + Math.random() * 3.2
    }
  }
  // ---------------------------------------------------------------- what is shown
  function mode(to) {
    phase = to
    age = to === 'drive' || to === 'saved' ? age : 0
    clear()
    root.hidden = false
    if (to === 'pause') voices.stop()
    hud.classList.add('cab')
    hud.classList.toggle('cabStopped', phase !== 'drive')
    root.classList.toggle('running', phase === 'drive' || phase === 'talk')
    root.classList.toggle('talking', phase === 'talk')
    if (phase === 'drive' || phase === 'talk') return
    if (['lost', 'fell', 'wrecked', 'yard'].includes(phase)) failed?.()
    const stars = '★'.repeat(run.stars) + '☆'.repeat(3 - run.stars)
    const [eyebrow, title, words, choices] = {
      pause: ['Where is Narek?', 'Hold on', run.phase === 'sleep' ? 'Stay within 17 metres of the truck and honk until Narek wakes up.' : 'He is awake! Get in front of the truck and slow down until it stops.',
        button('KeyE', 'Resume') + button('KeyR', 'Start again') + button('KeyF', 'Leave')],
      lost: ['Անի　/　Ani', 'They got away', '“You lost a truck with a pink car on it. With my groom on the car!”', button('KeyR', 'Try again') + button('Escape', 'Leave')],
      fell: ['Նարեկ　/　Narek', 'Narek fell off', '“Ow… Aram? Is it Sunday already?” You rammed the truck too hard. He is fine. The suit is not.', button('KeyR', 'Try again') + button('Escape', 'Leave')],
      wrecked: ['Արամ　/　Aram', 'Your car is finished', '“The engine is dead, and the truck is gone. Now I need a tow truck too.”', button('KeyR', 'Try again') + button('Escape', 'Leave')],
      yard: ['Անի　/　Ani', 'Narek missed his wedding', '“He woke up in the pound, between two buses. The guests have eaten the cake.”', button('KeyR', 'Try again') + button('Escape', 'Leave')],
      saved: [`ԱՊՐԵՍ　/　${stars}`, 'You found Narek!', `He is off to the barber’s.　·　${clock(run.time)}　·　${run.dents} ${run.dents === 1 ? 'dent' : 'dents'}`,
        button('KeyE', 'Done') + button('KeyR', 'Again')],
    }[phase]
    const card = q('article')
    card.innerHTML = '<small></small><h2></h2><p></p><footer>' + choices + '</footer>'
    card.querySelector('small').textContent = eyebrow
    card.querySelector('h2').textContent = title
    card.querySelector('p').textContent = words
    if (phase === 'saved') card.append(followLine('mission'))
  }
  // The truck with its load, some metres before whoever stands at `pos` and looks along `a`.
  function prepare() {
    clearEnd()
    for (const o of made.things) o.live = o.view.visible = false
    run = chase()
    off = goal = rest = pace = sway = jam = stuck = bend = up = next = held = 0
    last = tumbled = null
    changes.length = 0
    load()
    put(0)
    // In his lane, behind him. The game may move the car a little to where there is room.
    at(4, 0, spot)
    return { x: spot.x, z: spot.z, yaw: Math.atan2(spot.dx, -spot.dz) }
  }
  function before(pos, a, gap = 30) {
    let best = Infinity
    for (let s = -150; s < 200; s += 2) {
      line.at(s + 1, spot)
      const x = spot.x - pos.x, z = spot.z - pos.z, ahead = x * Math.sin(a) + z * Math.cos(a)
      const off = Math.abs(Math.hypot(x, z) - gap) + (ahead < 7 ? 40 : 0)
      if (off < best) (best = off), (run.s = s)
    }
    last = null
    put(0)
  }
  // Before the chase: the truck with him on it, and right behind it the player's car. roll() lets
  // it drive off, slowly at first. Whoever is not at the wheel in time has lost it.
  function stage() {
    if (!made) make()
    if (!line) return null
    prepare()
    // Past the corner, where the street is straight.
    at(13, 0, spot)
    const q = { x: spot.x, z: spot.z, yaw: Math.atan2(spot.dx, -spot.dz) }, v = park(q)
    player = v
    before(v.pos, v.group.rotation.y, 11)
    phase = 'stage'
    rolling = 0
    return { car: v, yaw: q.yaw, truck: made.truck.pos, leash, voices, roll: (v) => (rolling = v) }
  }
  function start() {
    if (!made) make()
    if (!line) return
    if (request(at(4, 0, spot), 'Where is Narek?', start)) return
    tally('mission started', { mission: 'narek' })
    // He goes on from where he has got to meanwhile.
    const on = phase === 'stage', q = on ? { x: player.pos.x, z: player.pos.z, yaw: Math.PI - player.group.rotation.y } : prepare()
    for (const k of Object.keys(warned)) delete warned[k]
    long = 0
    voices.ready()
    hushRadio(true)
    readyHorn()
    crowd.share = 0.3
    thrown = 7
    shown = ''
    player = enter(q)
    // He waits on his line thirty metres from there, before the player and not behind.
    if (!on) before(player.pos, player.group.rotation.y)
    mode('drive')
  }
  // The truck has stopped: what they say then is in narekEnding.js.
  let end = null, rolling = 0, long = 0
  const warned = {}
  function speak(who, text = '') {
    const talk = q('.talk')
    talk.hidden = !who
    talk.querySelector('b').textContent = who
    talk.querySelector('span').textContent = text
    return text ? voices.say(recorded[text]) || 1.05 + text.length * 0.055 : 0
  }
  function clearEnd() {
    end?.hide()
    end = null
  }
  function leave() {
    phase = ''
    clearEnd()
    voices.stop()
    hushRadio(false)
    crowd.share = 1
    clear()
    unload()
    hud.classList.remove('cab', 'cabStopped')
    root.hidden = true
    exit()
  }
  function press(k) {
    if (k === 'Enter') k = 'KeyE'
    if (phase === 'drive') {
      if (k === 'Escape' || k === 'KeyM') return mode('pause')
      if (k === 'KeyR') return recover()
      if (k === 'KeyE' || k === 'KeyH') {
        carHorn()
        run.honk(dist)
      }
      return
    }
    if (phase === 'talk') return ['KeyE', 'Space', 'Escape', 'KeyR'].includes(k) ? void end.skip() : undefined
    if (k === 'KeyR') return start()
    if (phase === 'pause') {
      if (k === 'KeyE' || k === 'Escape') return mode('drive')
      if (k === 'KeyF') return leave()
    }
    if (k === 'Escape' || (k === 'KeyE' && phase === 'saved')) leave()
  }
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.horn')
    if (b) (e.preventDefault(), press('KeyE'))
  })
  root.onclick = (e) => {
    const b = e.target.closest('[data-k]')
    if (b && !b.classList.contains('horn')) press(b.dataset.k)
  }
  function show() {
    const awake = run.phase !== 'sleep'
    q('aside').classList.toggle('awake', awake)
    label(q('h2'), !awake ? (dist > reach ? 'Catch the truck' : 'Honk! Wake him up') : run.block > 0.05 ? 'Hold him there!' : 'Get in front and brake')
    q('.meter b').style.transform = `scaleX(${(awake ? run.block : run.wake).toFixed(3)})`
    label(q('.facts'), `${clock(run.time)}　·　${run.dents} ${run.dents === 1 ? 'dent' : 'dents'}`)
    // How much of the rope is left. Past the end of it he is gone in three seconds.
    const left = clamp(1 - dist / leash, 0, 1)
    q('.gap b').style.transform = `scaleX(${left.toFixed(3)})`
    q('aside').classList.toggle('far-off', dist > leash * 0.7)
    label(q('.far strong'), run.away ? `${Math.max(0, grace - run.away).toFixed(1)} s` : `${Math.round(dist)} / ${leash} m`)
    q('.horn').hidden = awake
    q('.horn').classList.toggle('near', dist <= reach)
    const talk = q('.talk'), says = run.line && run.said < Math.max(3.4, long) ? run.who + '|' + run.line : run.time < 5 && dist < leash * 0.9 ? 'Aram|There he is, on the roof of the pink one!' : dist > leash * 0.8 ? 'Aram|They’re getting away!' : player.harm > smokes ? 'Aram|The engine is smoking!' : ''
    if (says !== shown) {
      shown = says
      talk.hidden = !says
      const [who, text] = says.split('|')
      talk.querySelector('b').textContent = who ?? ''
      talk.querySelector('span').textContent = text ?? ''
      // What he says about the drive itself, not again and again.
      const own = text && text !== run.line
      if (text && !(own && (voices.busy || run.time < warned[text]))) long = voices.say(recorded[text])
      if (own) warned[text] = Math.max(warned[text] ?? 0, run.time + 12)
    }
    // An arrow over the groom, or at the edge of the picture on his side.
    spot.copy(made.body.pos)
    spot.y += 1.55
    spot.project(camera)
    const behind = spot.z > 1, w = q('.where')
    let x = behind ? -spot.x : spot.x, y = behind ? -1 : spot.y
    const out = behind || Math.abs(x) > 0.9 || Math.abs(y) > 0.75
    if (out) (x = clamp(x * (behind ? 9 : 1), -0.9, 0.9)), (y = clamp(y, -0.55, 0.6))
    w.style.left = (x + 1) * 50 + '%'
    w.style.top = (1 - y) * 50 + '%'
    w.firstChild.style.transform = out ? `rotate(${x > 0.85 ? -90 : x < -0.85 ? 90 : 0}deg)` : ''
    label(w.lastChild, Math.round(dist) + ' m')
  }
  // Beside the truck, for the first look and for the last.
  function look(dt) {
    const g = made.truck.group, a = 2.2 - age * 0.12, r = 10
    g.localToWorld(eye.set(Math.sin(a) * r, 4.6, bed.z + Math.cos(a) * r))
    g.localToWorld(spot.set(0, 2.5, bed.z + 0.3))
    eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 1.4)
    camera.position.copy(eye)
    if (phase === 'fell') {
      // Down to where he lies.
      const q = made.body.pos
      camera.position.set(q.x + Math.sin(age * 0.12 + 1) * 5, q.y + 2.6, q.z + Math.cos(age * 0.12 + 1) * 5)
      spot.set(q.x, q.y + 1.6, q.z)
    }
    // The card covers the lower half of the picture.
    camera.lookAt(spot.x, spot.y - 1.7, spot.z)
    camera.fov = 50
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  // Nobody ends up inside the truck: cars are pushed away, and where they cannot go he stops,
  // back at `from`. Only the chase itself may not hang for ever on somebody who is stuck.
  function clearWay(dt, from) {
    const yaw = made.truck.group.rotation.y
    const push = contacts.plough(made.truck, Math.sin(yaw) * run.v, Math.cos(yaw) * run.v, pink)
    if ((push.x || push.z) && phase === 'drive') nudge(push.x, push.z)
    held = push.held ? Math.min(3.5, held + dt) : Math.max(0, held - dt * 2)
    if (push.held && (held < 3 || push.held === player || phase !== 'drive')) {
      run.s = from
      run.v = Math.min(run.v, 0.5)
      put(0)
    }
  }
  function update(dt, p, speed) {
    if (!phase || phase === 'pause') return false
    age += dt
    if (phase === 'talk' || phase === 'saved' || phase === 'fell') {
      things(dt, p, 0)
      const from = run.s
      run.v = Math.max(0, run.v - 9 * dt)
      run.s += run.v * dt
      put(dt)
      clearWay(dt, from)
      if (phase === 'fell' || !end) look(dt)
      else if (phase === 'saved') end.rest(dt)
      else if (!end.tick(dt)) mode('saved')
      return true
    }
    if (phase === 'stage') {
      const from = run.s, { room, lead } = steer(dt), want = Math.min(rolling, Math.sqrt(lead * lead + 14 * Math.max(0, room)))
      run.v = run.v < want ? Math.min(want, run.v + 1.1 * dt) : Math.max(want, run.v - 9 * dt)
      run.s += run.v * dt
      put(dt)
      clearWay(dt, from)
      return false
    }
    if (phase !== 'drive') { put(dt); return false }
    const g = made.truck.group, x = p.x - g.position.x, z = p.z - g.position.z, yaw = g.rotation.y
    const ahead = x * Math.sin(yaw) + z * Math.cos(yaw), side = x * Math.cos(yaw) - z * Math.sin(yaw)
    dist = Math.hypot(x, z)
    line.at(run.s + 5, F), line.at(run.s + 11, R), line.at(run.s + 17, B)
    bend = Math.abs(angleTo(Math.atan2(R.x - F.x, R.z - F.z), Math.atan2(B.x - R.x, B.z - R.z)))
    pace = Math.abs(speed)
    const from = run.s
    run.step(dt, { ahead, side, speed: pace, bend, ...steer(dt) })
    put(dt)
    clearWay(dt, from)
    things(dt, p, speed)
    if (dead(player)) run.wreck()
    show()
    if (run.phase === 'saved') {
      chime(true)
      won(run)
      end = ending({ truck: made.truck.group, body: made.body, hero, blocked, say: speak })
      mode('talk')
    } else if (run.phase === 'lost' || run.phase === 'yard' || run.phase === 'fell' || run.phase === 'wrecked') mode(run.phase)
    return false
  }
  return {
    start, press, update, stage,
    // Nobody drives after them.
    unstage() {
      if (phase !== 'stage') return
      phase = ''
      unload()
    },
    // hard: how much speed it took off the player's car, in m/s.
    impact(hard = 0) {
      if (phase === 'drive') run.hit(dist < 8, hard)
    },
    get active() { return !!phase && phase !== 'stage' },
    // At the end he stands beside the truck.
    get onFoot() { return !!end?.onFoot && (phase === 'talk' || phase === 'saved') },
    get frozen() { return !!phase && phase !== 'drive' && phase !== 'stage' },
    get paused() { return phase === 'pause' },
    get state() { return { ...run, phase, dist, off, goal, bend } },
    yard,
  }
}
