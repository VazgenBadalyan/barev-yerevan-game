// "The stolen shoe": five guests in front of Dvin, a lie, and a run around the hotel.
import * as T from 'three'
import { scene, V } from '../engine.js'
import { ground } from '../terrain.js'
import { chime, impact, whistle } from '../sound.js'
import { invitations } from '../invitations.js'
import { cast, clock, model, openSide, person, poses, set, turn, twoShot } from './stage.js'
import { denials, guests, lostAt, mystery, pursuit, route, stars } from './shoePlan.js'

const { hypot, sin, cos, atan2, PI } = Math
const box = (w, h, d) => new T.BoxGeometry(w, h, d)
const shoeOf = () => model((put) => {
  put(box(0.075, 0.03, 0.13), 0xffffff, 0, 0.05, 0.06, 0.32)
  put(new T.SphereGeometry(0.042, 10, 8), 0xffffff, 0, 0.026, 0.13)
  put(box(0.07, 0.075, 0.07), 0xffffff, 0, 0.1, -0.03, 0.2)
  put(new T.CylinderGeometry(0.014, 0.008, 0.095, 8), 0xe6c15a, 0, 0.045, -0.055)
  put(new T.IcosahedronGeometry(0.02, 1), 0xe6c15a, 0, 0.065, 0.13)
})
// What one finds behind a wedding: a crate, a pot of dolma, a chair, a balloon weight.
const litter = [
  () => model((put) => { put(box(0.5, 0.3, 0.36), 0x9a6b3f, 0, 0.15, 0); for (const y of [0.07, 0.23]) put(box(0.52, 0.03, 0.38), 0x6d4a2a, 0, y, 0) }),
  () => model((put) => { put(new T.CylinderGeometry(0.2, 0.18, 0.24, 18), 0xb9bdc0, 0, 0.12, 0); put(new T.CylinderGeometry(0.21, 0.21, 0.03, 18), 0x8d9295, 0, 0.25, 0); for (let i = 0; i < 7; i++) put(new T.CylinderGeometry(0.03, 0.03, 0.1, 8), 0x5d7a36, 0.3 + 0.07 * (i % 3), 0.03, -0.15 + i * 0.05, PI / 2) }),
  () => model((put) => { put(box(0.4, 0.05, 0.4), 0x8d2f3b, 0, 0.24, 0.1, 1.2); put(box(0.4, 0.45, 0.04), 0xd9b25c, 0, 0.06, -0.12, 1.5); for (const a of [-0.17, 0.17]) put(box(0.035, 0.42, 0.035), 0xd9b25c, a, 0.2, 0.32, 1.2) }),
]

export function shoe(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  const place = invitations.find((q) => q.id === 'wedding').spot
  const fx = sin(place.yaw), fz = -cos(place.yaw), rx = cos(place.yaw), rz = sin(place.yaw)
  const at = (u, v) => ({ x: place.x + rx * u + fx * v, z: place.z + rz * u + fz * v })
  let made = null, plot = null, run = null, part = '', near = -1, prompt = '', heard = null, wrong = 0, t = 0, chased = 0, path = [], next = 0, side = 0, trip = 0, along = 0
  const hand = V()
  function make() {
    const people = guests.map((q) => person(q)), shoe = shoeOf(), things = [...litter, ...litter].map((f) => { const o = f(); o.visible = false; scene.add(o); return { view: o, on: false, age: 0 } })
    shoe.visible = false
    scene.add(shoe)
    made = { people, shoe, things, ani: person(cast.ani) }
    for (const [i, q] of people.entries()) q.pose([poses.crossed, null, poses.head, null, null][i])
    // Along his way: straight pieces, a point every metre.
    let s = 0
    for (let i = 1; i < route.length; i++) {
      const [a, b] = route[i - 1], [c, d] = route[i], l = hypot(c - a, d - b)
      for (let k = 0; k < l; k++) path.push({ x: a + ((c - a) * k) / l, z: b + ((d - b) * k) / l, s: s + k })
      s += l
    }
    // Rounder corners.
    for (let n = 0; n < 6; n++) path = path.map((q, i) => (i && i < path.length - 1 ? { ...q, x: (path[i - 1].x + q.x * 2 + path[i + 1].x) / 4, z: (path[i - 1].z + q.z * 2 + path[i + 1].z) / 4 } : q))
    along = s
  }
  const own = {
    light: 22.4 * 60,
    intro: {
      small: 'Անի　/　Ani, on one foot', title: 'The stolen shoe',
      words: '“Aram, somebody took my shoe. It’s a tradition: the thief wants money, and I want my shoe. It was one of those five. They were all under the table. Four of them tell the truth, and one of them lies like a politician.”',
      go: 'Question them',
    },
    pause: 'Four guests tell the truth, the thief lies. Read what they say about each other and find the one liar. Then run after him. He gets a stitch now and then, that’s your chance. Jump over what he throws.',
    get prompt() { return prompt },
    get guests() { return made.people.map((q) => q.pos) },
    get state() { return { part, thief: plot?.thief, lines: plot?.lines, heard: heard?.size, wrong, run: run && { ...run }, near, dist: run ? made.people[plot.thief].near(p) : 0 } },
    start() {
      if (!made) make()
      plot = mystery()
      heard = new Set()
      run = null
      part = 'ask'
      wrong = t = chased = next = trip = 0
      const s = at(0.5, -1.4), n = at(-2.6, -0.2)
      game.place({ x: s.x, z: s.z, yaw: place.yaw })
      made.people.forEach((q, i) => {
        const a = at(-5 + i * 2.5, 4.4 + 0.5 * Math.abs(i - 2) * -0.8)
        q.put(a.x, a.z, atan2(p.x - a.x, p.z - a.z))
        q.look(null)
      })
      made.people.forEach((q, i) => q.pose([poses.crossed, null, poses.head, null, null][i]))
      made.ani.put(n.x, n.z, atan2(-fx, -fz))
      made.ani.look(p)
      made.shoe.visible = false
      for (const o of made.things) o.on = o.view.visible = false
    },
    begin() {
      ui.talk('Ani', 'Ask them what they saw. And hurry, my foot is freezing.', 4.5)
    },
    stop() {
      for (const q of made.people) q.hide()
      made.ani.hide()
      made.shoe.visible = false
      for (const o of made.things) o.view.visible = false
    },
    hit(x, z, r) {
      return part === 'ask' && !!made && made.people.some((q) => hypot(x - q.pos.x, z - q.pos.z) < 0.28 + r)
    },
    press(k) {
      if (k !== 'KeyE' || !prompt) return false
      if (part === 'ask' && near >= 0) talk(near)
      return true
    },
    play(dt) {
      t += dt
      made.ani.tick(dt)
      for (const [i, q] of made.people.entries()) if (part === 'ask' || i !== plot.thief) q.tick(dt)
      if (part === 'ask') {
        near = made.people.reduce((a, q, i) => (q.near(p) < (a < 0 ? 2.1 : made.people[a].near(p)) ? i : a), -1)
        for (const [i, q] of made.people.entries()) q.look(i === near || q.near(p) < 3.2 ? p : null)
        prompt = near >= 0 ? 'Talk to ' + guests[near].name : ''
        ui.head('ԿՈՇԻԿԸ　/　The stolen shoe', heard.size < 5 ? `${heard.size} of 5 have talked` : 'Who is the liar?')
        ui.bars([])
        ui.facts(heard.size ? [...heard].map((i) => [guests[i].name, plot.lines[i]]) : 'Four tell the truth. The thief lies.')
        const to = heard.size < 5 ? made.people.map((q, i) => ({ q, i })).filter(({ i }) => !heard.has(i)).sort((a, b) => a.q.near(p) - b.q.near(p))[0]?.q : null
        ui.where(to?.pos ?? null, 2.1, to ? guests[made.people.indexOf(to)].name : '')
      } else chase(dt)
    },
    rest(dt) {
      t += dt
      made.ani.tick(dt)
      for (const q of made.people) q.tick(dt)
      if (run) hold()
    },
    look(dt) {
      if (!ui.asking || near < 0) return ctx.film.cut()
      twoShot(ctx.film, dt, made.people[near].pos, p)
    },
    view(dt, age, phase) {
      if (phase === 'intro') {
        const a = at(3.4 - age * 0.25, -2.6), b = at(-0.6, 2.2)
        ctx.film.look(dt, { x: a.x, y: p.y + 1.75, z: a.z }, { x: b.x, y: p.y + 0.55, z: b.z }, 54)
      } else {
        const q = run ? made.people[plot.thief].pos : p, a = side + sin(age * 0.2) * 0.1
        ctx.film.look(dt, { x: q.x + sin(a) * 2.8, y: q.y + 1.6, z: q.z + cos(a) * 2.8 }, { x: q.x, y: q.y + 0.8, z: q.z }, 44)
      }
    },
  }
  function talk(i) {
    const q = made.people[i], name = guests[i].name
    game.face(atan2(q.pos.x - p.x, p.z - q.pos.z))
    q.look(p)
    q.talks(3.5)
    heard.add(i)
    ui.ask({ who: name, text: '“' + plot.lines[i] + '”' }, [{ label: 'Thank you' }, { label: `It was you, ${name}!`, note: heard.size < 5 ? 'not everybody has talked' : '' }], (k) => {
      if (!k) return
      if (i === plot.thief) return bolt(i)
      wrong++
      impact()
      q.talks(3)
      ui.ask({ who: name, text: '“' + denials[i] + '”' }, [{ label: 'I’m so sorry' }], () => {})
    })
  }
  function bolt(i) {
    const q = made.people[i]
    q.talks(2)
    ui.ask({ who: guests[i].name, text: '“…” ' + guests[i].name + ' looks at you, and then at the street. There is a white shoe under that coat.' }, [{ label: 'Don’t you dare' }], () => {
      part = 'run'
      run = pursuit(along)
      q.look(null)
      made.shoe.visible = true
      q.pose((b) => { set(b.UpperArm_R, -0.5, 0, -2.6); set(b.LowerArm_R, 0, 0, 0.25 * sin(t * 12)) })
      whistle()
      game.face(atan2(path[8].x - p.x, p.z - path[8].z))
      ui.talk(guests[i].name, 'Fifty thousand! Fifty thousand and she gets it back!', 3)
    })
  }
  function chase(dt) {
    const q = made.people[plot.thief], d = q.near(p), v = game.velocity(), event = run.step(dt, d)
    chased = run.time
    // On his way, and first of all to it.
    const g = q.body.group, k = Math.min(path.length - 1, Math.floor(run.s)), to = path[Math.min(path.length - 1, k + 1)], here = path[k], f = Math.min(1, run.s - Math.floor(run.s)), join = Math.min(1, run.time / 1.6)
    const x = here.x + (to.x - here.x) * f, z = here.z + (to.z - here.z) * f
    g.position.x += (x - g.position.x) * (join < 1 ? join * 0.35 : 1)
    g.position.z += (z - g.position.z) * (join < 1 ? join * 0.35 : 1)
    g.position.y = ground(g.position.x, g.position.z, g.position.y)
    const ahead = path[Math.min(path.length - 1, k + 2)]
    if (hypot(ahead.x - x, ahead.z - z) > 0.2) g.rotation.y += turn(g.rotation.y, atan2(ahead.x - x, ahead.z - z)) * Math.min(1, dt * 9)
    q.body.group.userData.talking = run.said < 2
    q.body.move(dt, run.v)
    if (run.puff > 0) {
      const b = q.body.bones
      b.Spine.rotation.x += 0.5
      set(b.UpperArm_L, -0.9, 0, 0.2), set(b.LowerArm_L, -0.4, 0, 0)
    } else { const b = q.body.bones; set(b.UpperArm_R, -0.5, 0, -2.6); set(b.LowerArm_R, 0, 0, 0.25 * sin(t * 12)) }
    hold()
    if (event === 'puff') ui.talk(guests[plot.thief].name, run.line, 2.4)
    if (event === 'drop') {
      const o = made.things[next++ % made.things.length]
      o.on = o.view.visible = true
      o.age = 0
      o.view.position.set(g.position.x, g.position.y, g.position.z)
      o.view.rotation.y = g.rotation.y + 0.6
      impact()
    }
    trip = Math.max(0, trip - dt)
    for (const o of made.things) {
      if (!o.on) continue
      if ((o.age += dt) > 14) (o.on = o.view.visible = false)
      else if (o.age > 0.25 && trip <= 0 && hypot(o.view.position.x - p.x, o.view.position.z - p.z) < 0.62 && p.y - o.view.position.y < 0.34) {
        trip = 1.2
        run.slips++
        v.multiplyScalar(0.15)
        impact()
        ui.talk('Aram', ['Ow! Who puts a chair there?!', 'Was that DOLMA?!', 'My knee!'][run.slips % 3], 1.8)
      }
    }
    ui.head('ԲՌՆԵ՜Ք　/　Catch the thief', run.puff > 0 ? 'Now! Out of breath!' : d > lostAt * 0.75 ? 'Faster! Too far away' : `After ${guests[plot.thief].name}!`)
    ui.bars([{ name: 'Distance', value: d / lostAt, bad: true }])
    ui.facts(`${clock(run.time)}　·　Shift to sprint, Space to jump`)
    prompt = ''
    ui.where(q.pos, 2.2, Math.round(d) + ' m')
    if (run.phase === 'caught') {
      const n = stars(wrong, run.time)
      ctx.mark({ thief: guests[plot.thief].name })
      chime(true)
      side = openSide(q.pos, game.blocked, atan2(p.x - q.pos.x, p.z - q.pos.z) + 0.75, 2.8)
      q.look(p)
      q.body.move(0.1, 0)
      ctx.win(n, 'You have the shoe', `“Alright, alright! It was tradition! Do I at least get cake?”　·　${clock(run.time)}　·　${wrong} wrong ${wrong === 1 ? 'name' : 'names'}`)
    } else if (run.phase === 'lost') ctx.fail('Անի　/　Ani', 'Gone, with the shoe', '“So I dance on one foot. Fine. I’ll be famous. Aram, the best man who couldn’t run.”')
  }
  // The shoe, high up in the thief's right hand.
  function hold() {
    const b = made.people[plot.thief].body
    b.group.updateMatrixWorld(true)
    b.bones.Hand_R.getWorldPosition(hand)
    made.shoe.position.copy(hand)
    made.shoe.position.y += 0.05
    made.shoe.rotation.y = b.group.rotation.y
  }
  return own
}
