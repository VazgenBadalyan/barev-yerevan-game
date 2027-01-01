// "The door": the gate of Ani's yard, two brothers in front of it, Narek between them and you.
import * as T from 'three'
import { clamp, scene, std } from '../engine.js'
import { ground } from '../terrain.js'
import { chime, dhol, impact } from '../sound.js'
import { gate as spot, placeOf } from './places.js'
import { cast, clock, groom, model, person, poses, set, snowy, soft } from './stage.js'
import { suits } from './suitPlan.js'
import { beat, dance, first, haggle, hearts, pickQuestions, stars, tactics, whisper } from './doorPlan.js'

const { world } = placeOf(spot)
let floor = 0
const spots = { narek: [0, -0.7], aram: [1.55, -2.1], gagik: [-0.95, 1.1], hrach: [0.95, 1.1] }
const signs = ['←', '→', '✦']
const box = (w, h, d) => new T.BoxGeometry(w, h, d)

function yard() {
  return model((put) => {
    const at = (g, c, u, y, v, rx = 0, ry = 0, rz = 0) => put(g, c, u, y, -v, rx, ry, rz)
    // Two pieces of wall, two pillars, and an arch of flowers.
    for (const s of [-1, 1]) {
      at(box(4.2, 2.1, 0.34), 0xc98f6d, s * 3.75, 1.05, 2.4)
      at(box(4.3, 0.12, 0.46), 0x8d5a42, s * 3.75, 2.15, 2.4)
      for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) at(box(0.78, 0.6, 0.03), [0xd59c7a, 0xbf8362, 0xcf9573][(i * 2 + k) % 3], s * (2.08 + i * 0.83), 0.36 + k * 0.67, 2.2)
      at(box(0.46, 2.7, 0.5), 0xb27a5b, s * 1.55, 1.35, 2.4)
      at(box(0.58, 0.14, 0.62), 0x8d5a42, s * 1.55, 2.76, 2.4)
      if (snowy()) (at(box(4.3, 0.07, 0.48), 0xf2f5f8, s * 3.75, 2.24, 2.4), at(box(0.6, 0.07, 0.64), 0xf2f5f8, s * 1.55, 2.86, 2.4))
      // Balloons, because an aunt insisted.
      for (let i = 0; i < 4; i++) at(new T.SphereGeometry(0.17, 12, 10), [0xffffff, 0xe7b84a, 0xd98a9f, 0xffffff][i], s * (1.95 + (i % 2) * 0.28), 2.7 + Math.floor(i / 2) * 0.3, 2.1)
      for (let i = 0; i < 2; i++) at(new T.CylinderGeometry(0.004, 0.004, 0.6, 4), 0xeeeeee, s * (1.95 + i * 0.28), 2.3, 2.1)
    }
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI, u = Math.cos(a) * 1.5, y = 2.72 + Math.sin(a) * 0.75
      at(new T.IcosahedronGeometry(0.13 + (i % 3) * 0.02, 1), [0xfff4ea, 0xd41f35, 0xf0b3bd, 0x55793f, 0xfff4ea][i % 5], u, y, 2.3 + ((i * 7) % 5) * 0.03)
    }
    // Carpet up to the gate, a table with gata and a bottle.
    at(box(1.5, 0.02, 4.2), 0x8f1f2f, 0, 0.012 + (snowy() ? 0.02 : 0), -0.1)
    for (const s of [-1, 1]) at(box(0.07, 0.022, 4.2), 0xe0b04a, s * 0.66, 0.014 + (snowy() ? 0.02 : 0), -0.1)
    at(box(1.2, 0.05, 0.6), 0xf6f1e6, -2.9, 0.8, 1.2)
    at(box(1.16, 0.4, 0.56), 0xe9e0cf, -2.9, 0.6, 1.2)
    for (const s of [-1, 1]) for (const z of [-0.22, 0.22]) at(box(0.05, 0.78, 0.05), 0x6d4f34, -2.9 + s * 0.52, 0.39, 1.2 + z)
    at(new T.CylinderGeometry(0.2, 0.2, 0.06, 20), 0xc98a3c, -3.1, 0.86, 1.2)
    at(new T.CylinderGeometry(0.045, 0.05, 0.24, 12), 0x6a2f12, -2.6, 0.95, 1.25)
    at(new T.CylinderGeometry(0.018, 0.02, 0.1, 10), 0x6a2f12, -2.6, 1.11, 1.25)
  })
}
const wing = (s) => {
  // Iron with the pattern his grandfather made.
  const o = model((put) => {
    const iron = 0x20262b, gold = 0xc79a3c
    put(box(1.26, 0.07, 0.05), iron, s * 0.65, 0.12, 0), put(box(1.26, 0.07, 0.05), iron, s * 0.65, 2.1, 0), put(box(1.26, 0.05, 0.05), iron, s * 0.65, 1.1, 0)
    for (let i = 0; i < 8; i++) put(new T.CylinderGeometry(0.016, 0.016, 2.05, 6), iron, s * (0.06 + i * 0.169), 1.1, 0)
    for (const y of [0.62, 1.6]) put(new T.TorusGeometry(0.24, 0.022, 6, 22), gold, s * 0.65, y, 0.01)
    put(new T.OctahedronGeometry(0.09), gold, s * 0.65, 1.6, 0.02), put(new T.OctahedronGeometry(0.09), gold, s * 0.65, 0.62, 0.02)
  })
  return o
}
function veil(body) {
  // Behind the face, not over it.
  const o = new T.Mesh(new T.SphereGeometry(0.15, 18, 12, Math.PI * 0.02, Math.PI * 0.96, 0, 1.9), std(0xffffff, { transparent: true, opacity: 0.55, side: T.DoubleSide, roughness: 0.9, depthWrite: false }))
  o.position.set(0, 0.1, -0.005)
  o.rotation.y = Math.PI
  const tail = new T.Mesh(new T.CylinderGeometry(0.14, 0.32, 0.85, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), o.material)
  tail.position.set(0, -0.36, -0.07)
  const crown = model((put) => { for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.6; put(new T.IcosahedronGeometry(0.022, 1), i % 2 ? 0xffffff : 0xf3c6cf, Math.sin(a) * 0.125, 0.2 - Math.abs(a) * 0.03, Math.cos(a) * 0.115) } })
  body.bones.Head.add(o, tail, crown)
}

export function door(ctx) {
  floor = ground(spot.x, spot.z)
  const { ui, game } = ctx, p = game.player.pos
  let made = null, part = '', left = hearts, t = 0, price = first, deal = null, list = [], asking = 0, choice = 0, ear = null, reel = null, share = 0, opened = 0, prompt = '', held = false, hops = [0, 0, 0, 0], sway = 0, wait = 0, beats = -1, rows = [], fine = '', flash = 0, shot = false
  function make() {
    const place = new T.Group(), q = world(0, 0)
    place.position.set(q.x, floor, q.z)
    place.add(yard())
    const wings = [-1, 1].map((s) => { const o = wing(-s); o.position.set(s * 1.32, 0, -2.4); place.add(o); return o })
    // The ribbon nobody gets through.
    const ribbon = new T.Group()
    for (const s of [-1, 1]) {
      const o = model((put) => { put(box(1.36, 0.11, 0.012), 0xc4162f, s * 0.68, 0, 0); if (s > 0) for (const k of [-1, 1]) (put(new T.TorusGeometry(0.09, 0.028, 6, 14), 0xc4162f, k * 0.11, 0.02, 0.02, 0, 0, 0), put(box(0.07, 0.26, 0.012), 0xa8122a, k * 0.05, -0.16, 0.012, 0, 0, k * 0.2)) }, soft)
      o.position.set(0, 1.05, -2.05)
      ribbon.add(o)
    }
    place.add(ribbon)
    scene.add(place)
    made = { place, wings, ribbon, grooms: {}, narek: null, gagik: person(cast.gagik), hrach: person(cast.hrach), ani: person(cast.ani) }
    veil(made.ani.body)
  }
  const speaker = (i) => (i ? made.hrach : made.gagik)
  const nameOf = (i) => (i ? 'Hrach' : 'Gagik')
  const lives = () => '♥'.repeat(left) + '♡'.repeat(hearts - left)
  const own = {
    holds: true,
    light: 14.5 * 60,
    intro: {
      small: 'Գագիկ և Հրաչ　/　Gagik and Hrach, her brothers', title: 'The door',
      words: '“Stop. Who is this? A groom? We don’t know any groom. This is our sister’s door, and this door costs a hundred thousand.” Uncle Vahan gave you thirty. The rest is talent.',
      go: 'Talk to them',
    },
    pause: 'First the price: listen to what they really want to hear. Then the questions: hold E to whisper, and let go when they look. Then the dance: left, right and stamp on the beat. Three hearts for all of it.',
    get prompt() { return prompt },
    get state() { return { part, left, price: deal?.price, tell: deal?.tell, offers: deal && !deal.done ? deal.offers() : null, q: list[asking], ear: ear && { ...ear }, reel, opened } },
    start() {
      if (!made) make()
      made.place.visible = true
      left = hearts
      t = opened = share = flash = 0
      shot = false
      beats = -1
      price = first
      part = 'price'
      prompt = ''
      deal = haggle()
      list = pickQuestions()
      asking = 0
      ear = reel = null
      const a = world(...spots.aram)
      game.place({ x: a.x, z: a.z, yaw: -0.2 })
      // In the suit he got this morning.
      const wears = suits[ctx.marks.suit] ? ctx.marks.suit : 'black'
      made.narek = made.grooms[wears] ??= groom(suits[wears].color)
      for (const [k, yaw] of [['narek', Math.PI], ['gagik', 0], ['hrach', 0]]) {
        const q = world(...spots[k])
        made[k].put(q.x, q.z, yaw)
      }
      made.narek.look(null)
      made.narek.pose(null)
      made.gagik.pose(poses.crossed)
      made.hrach.pose(poses.crossed)
      const q = world(0, 5)
      made.ani.put(q.x, q.z, 0)
      made.ani.body.group.visible = false
      made.ribbon.visible = true
      made.ribbon.children.forEach((o) => o.rotation.set(0, 0, 0))
      for (const o of made.wings) o.rotation.y = 0
      ui.q('.extra').hidden = true
    },
    begin() {
      const suit = ctx.marks.suit
      if (suit === 'blue' || suit === 'velvet') {
        made.gagik.talks(3)
        return ui.ask({ who: 'Gagik', text: suit === 'blue' ? 'What is he WEARING? Hrach. Hrach, look. It’s 1978.' : 'Velvet? Did somebody lose a sofa?' }, [{ label: 'It’s a long story' }], bargain)
      }
      bargain()
    },
    stop() {
      made.place.visible = false
      for (const k of ['narek', 'gagik', 'hrach', 'ani']) made[k].hide()
    },
    press(k) {
      if (part === 'dance' && reel) {
        const i = { KeyA: 0, ArrowLeft: 0, KeyD: 1, ArrowRight: 1, Space: 2, KeyE: 2, KeyS: 2, ArrowDown: 2 }[k]
        if (i === undefined) return true
        step(i)
        return true
      }
      return true
    },
    play(dt) {
      t += dt
      flash = Math.max(0, flash - dt)
      people(dt)
      if (part === 'whisper') listen(dt)
      if (part === 'dance') moves(dt)
      if (part === 'pause' && (wait -= dt) <= 0) {
        const f = own.then
        own.then = null
        f?.()
      }
      ui.head('ԴՈՒՌԸ　/　The door', { price: `֏${deal.price.toLocaleString('en-US')}`, whisper: 'Whisper!', dance: 'Kochari!' }[part] ?? own.title ?? 'The door')
      ui.facts(`${lives()}　·　${clock(t)}`)
      if (part !== 'whisper') ui.bars(part === 'price' ? [{ name: 'Price', value: deal.price / first, bad: true }] : part === 'dance' ? [{ name: 'On the beat', value: reel.hits / reel.notes.length }] : [])
    },
    rest(dt) {
      t += dt
      people(dt)
      if (part === 'open') {
        opened = Math.min(1, opened + dt / 1.6)
        const k = opened * opened * (3 - 2 * opened)
        made.wings[0].rotation.y = -1.75 * k
        made.wings[1].rotation.y = 1.75 * k
        made.ribbon.children[0].rotation.z = 1.2 * k
        made.ribbon.children[1].rotation.z = -1.2 * k
        made.ribbon.visible = opened < 0.9
        // Now the picture: Ani in her own door.
        if (opened >= 1 && !shot && made.ani.near(world(0, 1.7)) < 0.4) (shot = true), ctx.picture()
      }
    },
    look(dt) {
      // Behind Aram, a little above. Closer to the one who talks.
      const who = part === 'price' && ui.asking && !deal.done ? speaker(deal.tell.who) : null
      const a = world(part === 'dance' ? 0.2 : 2.7, part === 'dance' ? -5.4 : -4.2), b = who ? world((who === made.hrach ? 0.95 : -0.95) * 0.7, 1.1) : world(0, 0.9)
      ctx.film.look(dt, { x: a.x, y: floor + (part === 'dance' ? 2.3 : 1.95), z: a.z }, { x: b.x, y: floor + (part === 'dance' ? 0.75 : ui.asking ? 0.62 : 1.0), z: b.z }, who ? 40 : 47, 2.6)
    },
    view(dt, age, phase) {
      if (phase === 'intro') {
        const a = world(-2.6 + age * 0.13, -3.9)
        ctx.film.look(dt, { x: a.x, y: floor + 1.5, z: a.z }, { x: world(0, 1.1).x, y: floor + 0.75, z: world(0, 1.1).z }, 47)
      } else if (part === 'open') {
        const a = world(-1.3 + age * 0.04, -3), b = world(0.25, 1.2)
        ctx.film.look(dt, { x: a.x, y: floor + 1.6, z: a.z }, { x: b.x, y: floor + 0.75, z: b.z }, 45)
      } else own.look(dt)
    },
  }
  function then(seconds, title, f) {
    part = 'pause'
    own.title = title
    own.then = f
    wait = seconds
  }
  // Says whether the day goes on.
  function lose(line, who = 'Gagik') {
    left--
    flash = 0.4
    impact()
    ui.talk(who, line, 3)
    if (left > 0) return true
    ctx.fail('Գագիկ　/　Gagik', 'The door stays shut', '“Go home. Learn to dance, learn to talk, learn where our sister wants to live. Then ring the bell again. The bell also costs extra.”')
    return false
  }
  // ---------------------------------------------------------------- 1. the price
  function bargain() {
    part = 'price'
    const { who, line } = deal.tell, offers = deal.offers()
    speaker(who).talks(3.4)
    ui.ask({ who: `${nameOf(who)}　·　${deal.turn + 1} / 5`, text: '“' + line + '”' }, offers.map((k) => ({ label: tactics[k].label })), (i) => {
      const other = 1 - who, good = deal.say(offers[i])
      good ? chime() : impact()
      speaker(good ? who : other).talks(2)
      ui.talk(nameOf(who), deal.reply, 2.4)
      then(2.1, `֏${deal.price.toLocaleString('en-US')}`, () => {
        if (!deal.done) return bargain()
        price = deal.price
        ctx.mark({ price })
        if (deal.cost() && !lose(`֏${price.toLocaleString('en-US')}? You have thirty. We’ll take the thirty, and we’re offended.`, 'Hrach')) return
        if (!deal.cost()) ui.talk('Hrach', `Fine. ֏${price.toLocaleString('en-US')}, because it’s you. But now, some questions.`, 3)
        made.gagik.pose(null)
        then(2.8, 'Questions', question)
      })
    })
  }
  // ---------------------------------------------------------------- 2. the questions
  function question() {
    const q = list[asking], who = asking % 2
    part = 'ask'
    own.title = `${asking + 1} / 3`
    speaker(who).talks(3)
    ui.ask({ who: nameOf(who), text: `“Narek! ${q.q}”　Narek looks at you. He has no idea.` }, q.order.map((i) => ({ label: q.a[i] })), (i) => {
      choice = q.order[i]
      ear = whisper(Math.random, asking)
      part = 'whisper'
      held = false
      ui.talk('Narek', '(quietly) What? Aram, what do I say?', 2.4)
    })
  }
  function listen(dt) {
    held = game.held('KeyE', 'Space')
    const event = ear.step(dt, held)
    prompt = 'Hold to whisper'
    ui.bars([{ name: 'Whisper', value: ear.said }, { name: ear.look === 'here' ? 'They look!' : ear.look === 'warn' ? 'Careful…' : 'They talk', value: ear.look === 'here' ? 1 : ear.look === 'warn' ? 0.6 : 0.1, bad: true }])
    if (event === 'here') dhol(false, 0.5)
    if (event === 'caught') {
      if (!lose(['No whispering! I saw your lips!', 'Is the best man also the groom?', 'One more word, Aram, and YOU marry her!'][Math.min(2, ear.caught - 1)], nameOf(asking % 2))) return
    }
    if (event === 'said') {
      prompt = ''
      const q = list[asking], right = choice === q.right
      made.narek.talks(2.5)
      ui.talk('Narek', q.says[choice], 4)
      right ? chime() : null
      asking++
      const on = () => (asking < list.length ? question() : ready())
      then(3.4, right ? 'Correct!' : 'Oh no', () => {
        if (!right && !lose('Wrong. That costs you something.', nameOf(asking % 2))) return
        right ? on() : then(1.8, 'Oh no', on)
      })
    }
  }
  // ---------------------------------------------------------------- 3. the dance
  function ready() {
    part = 'ask'
    own.title = 'One dance'
    made.hrach.talks(3)
    ui.ask({ who: 'Hrach', text: '“Money, yes. Answers, more or less. But nobody marries my sister without a kochari. Gagik! The dhol!”' }, [{ label: 'Take his little finger', note: '←  →  Space' }], () => {
      reel = dance()
      beats = -1
      part = 'dance'
      hops = [0, 0, 0, 0]
      for (const k of ['narek', 'gagik', 'hrach']) made[k].look(null)
      // One line, shoulder to shoulder.
      for (const [k, u] of [['gagik', -1.35], ['narek', -0.45], ['hrach', 1.35]]) { const q = world(u, 0.6); made[k].go([q], 1.2, () => { made[k].body.group.rotation.y = 0 }) }
      const q = world(0.45, 0.6)
      p.set(q.x, floor, q.z)
      game.player.group.rotation.y = 0
      lane()
    })
  }
  function lane() {
    const el = ui.q('.extra')
    el.hidden = false
    el.className = 'extra lane'
    el.innerHTML = '<div class="notes"><i></i></div><div class="steps"><button type="button" data-k="KeyA"><kbd>A</kbd>←</button><button type="button" data-k="Space"><kbd>Space</kbd>✦</button><button type="button" data-k="KeyD"><kbd>D</kbd>→</button></div>'
    const track = el.querySelector('.notes')
    rows = reel.notes.map((n) => {
      const o = document.createElement('b')
      o.textContent = signs[n.step]
      o.className = 's' + n.step
      track.append(o)
      return o
    })
  }
  function step(i) {
    const how = reel.press(i)
    sway = [-1, 1, 0][i]
    hops[3] = 1
    fine = how
    if (how === 'wrong' || how === 'early') dhol(false, 0.35)
    else dhol(i === 2, 1)
  }
  function moves(dt) {
    const missed = reel.step(dt), b = Math.floor(reel.time / beat)
    if (b !== beats) {
      beats = b
      dhol(b % 4 === 0 || b % 4 === 2, 0.55)
      hops[0] = hops[1] = hops[2] = 1
      const n = reel.notes.find((q) => Math.abs(q.at - reel.time) < beat * 0.6)
      if (n) sway = [-1, 1, 0][n.step]
    }
    if (missed) fine = 'missed'
    for (const [i, o] of rows.entries()) {
      const n = reel.notes[i], away = n.at - reel.time, x = 14 + away * 24
      o.style.left = x.toFixed(2) + '%'
      o.hidden = x > 104 || (n.hit === true) || away < -0.6
      o.classList.toggle('bad', n.hit === false)
    }
    own.title = fine
    if (!reel.done) return
    share = reel.share
    ui.q('.extra').hidden = true
    if (!reel.good() && !lose('What was THAT? My grandmother dances better, and she is a photograph.', 'Hrach')) return
    if (!reel.good()) return then(3, 'Again', () => { reel = dance(); beats = -1; part = 'dance'; lane() })
    open()
  }
  function open() {
    part = 'open'
    chime(true)
    for (const k of ['gagik', 'hrach']) {
      const s = k === 'gagik' ? -1 : 1
      made[k].go([world(s * 1.9, 0.9)], 1.4, () => made[k].look(made.ani.pos))
      made[k].pose(poses.wave(() => t + s))
    }
    const a = world(0, 4.6), q = world(2.5, -0.4)
    made.ani.put(a.x, a.z, 0)
    made.ani.go([world(0, 1.7)], 1, () => made.ani.look(made.narek.pos))
    const n = world(0, 0.35)
    made.narek.go([n], 1.2, () => made.narek.look(made.ani.pos))
    p.set(q.x, floor, q.z)
    ctx.win(stars(left, share), 'The door is open', `“Narek. You’re late. You smell of khorovats. Come here.”　֏${price.toLocaleString('en-US')}　·　${Math.round(share * 100)}% on the beat　·　${lives()}`)
  }
  function people(dt) {
    const look = part === 'whisper' ? ear?.look : null
    const me = world(...spots.aram), side = world(-5, 3)
    if (part !== 'dance' && part !== 'open') {
      made.gagik.look(look === 'away' ? made.hrach.pos : look ? me : p)
      made.hrach.look(look === 'away' ? side : look ? me : p)
      if (look === 'away' && Math.random() < dt) made.hrach.talks(1)
    }
    for (const [i, k] of ['narek', 'gagik', 'hrach'].entries()) {
      made[k].tick(dt)
      if (part === 'dance' && !made[k].walking) (jig(made[k].body.bones, hops[i]), (made[k].body.pos.y = floor + 0.09 * hop(hops[i])))
      hops[i] = Math.max(0, hops[i] - dt / (beat * 0.9))
    }
    made.ani.tick(dt)
    hops[3] = Math.max(0, hops[3] - dt / (beat * 0.9))
    if (part === 'dance') {
      // Aram dances too. His bones have their own names.
      const b = game.player.bones
      if (b) {
        p.y = floor + 0.09 * hop(hops[3])
        game.player.group.rotation.y = 0
        jig({ UpperArm_L: b[4], LowerArm_L: b[5], UpperArm_R: b[7], LowerArm_R: b[8], UpperLeg_L: b[10], LowerLeg_L: b[11], UpperLeg_R: b[13], LowerLeg_R: b[14], Spine: b[1] }, hops[3])
        game.player.fitSleeves()
      }
    } else if (part === 'whisper') {
      const b = game.player.bones, k = held ? 1 : 0
      b[7].rotation.set(-1.1 * k, 0, -0.25 * k)
      b[8].rotation.set(-2.0 * k, 0, 0.3 * k)
      game.player.fitSleeves()
      game.player.group.rotation.y = Math.PI - 0.5
    }
  }
  const hop = (k) => Math.sin(clamp(k, 0, 1) * Math.PI)
  // Arms linked low, knees that never rest.
  function jig(b, k) {
    const h = hop(k)
    set(b.UpperArm_L, -0.15, 0, 0.5), set(b.LowerArm_L, -0.9, 0, 0)
    set(b.UpperArm_R, -0.15, 0, -0.5), set(b.LowerArm_R, -0.9, 0, 0)
    const l = sway <= 0 ? h : 0, r = sway >= 0 ? h : 0
    set(b.UpperLeg_L, -0.95 * l, 0, 0.05), set(b.LowerLeg_L, 1.2 * l, 0, 0)
    set(b.UpperLeg_R, -0.95 * r, 0, -0.05), set(b.LowerLeg_R, 1.2 * r, 0, 0)
    b.Spine.rotation.z = -0.07 * sway * h
  }
  return own
}
