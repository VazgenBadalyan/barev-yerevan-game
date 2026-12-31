// A winter day on Lake Sevan with Scream of Soul: the way there, the camp on the shore,
// skates on, first steps with the guide, a programme of your own with music, tea, and then
// the ice for as long as you like.
//
// The lake itself is made in sevanWorld.js, the rules of skating are in skating.js.
import * as T from 'three'
import { phone } from './engine.js'
import { floorPlan } from './outingPlan.js'
import { sevanWorld } from './sevanWorld.js'
import { spots } from './sevanPlan.js'
import { drawMark, forgetBrand } from './sevanBrand.js'
import { iceSpray, iceTracks } from './skateTracks.js'
import { skateSounds } from './skateSounds.js'
import { forgetBoots } from './skateBoots.js'
import { length, moves, stars, variety } from './skating.js'
import { gliding, hands, rig } from './sevanSkater.js'
import { skatingCrew } from './sevanCrew.js'
import { lacing, pulls } from './sevanLaces.js'
import { resultCard, skateHud } from './sevanHud.js'
import { sevanRide } from './sevanRide.js'
import { beanieOf, earn, earned } from './redBeanie.js'
import { winter } from './season.js'

const { sin, cos, min, max, hypot, abs } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const store = 'yerevan.sevan.v1'
const fingers = matchMedia('(pointer: coarse)').matches
const none = { push: 0, brake: 0, steer: 0, jump: false, spin: false, spiral: false, low: false }

// The guide says little, and only what is true.
const words = {
  hello: ['Բարև՛, բարի գալուստ։', 'Hello and welcome!'],
  chair: ['Նստի՛ր, չմուշկներդ կապենք։', 'Sit down, let us lace your skates.'],
  camp: [
    ['Սառույցը մենք ստուգում ենք ամեն անգամ, մի քանի տեղում։', 'We check the ice every time, in several places.'],
    ['Մինչև նարնջագույն նշանները կարելի է սահել։ Հետո՝ ոչ։', 'You can skate up to the orange markers. Not beyond.'],
    ['Սառույցը երբեմն երգում է։', 'The ice sings now and then.'],
  ],
  up: ['Դանդա՛ղ։ Ծնկներդ՝ մի քիչ ծալած։', 'Slowly. Knees a little bent.'],
  push: ['Մի ոտքով հրի՛ր, մյուսով սահի՛ր։', 'Push with one foot, glide on the other.'],
  turn: ['Թեքվի՛ր, և սառույցն ինքը կտանի։', 'Lean, and the ice carries you round.'],
  stop: ['Հիմա կանգնի՛ր՝ չմուշկները կողքի։', 'Now stop: blades across.'],
  ready: ['Դու արդեն սահում ես։ Սառույցը քոնն է։', 'You are skating. The ice is yours.'],
  fell: [['Ոչի՛նչ, բոլորս էլ ընկնում ենք։', 'Never mind, we all fall.'], ['Սառույցն ամուր է։ Դու էլ։', 'The ice is strong. So are you.'], ['Գեղեցի՛կ ընկար։', 'That was a beautiful fall.']],
  markers: ['Հետ արի՛, այնտեղ սառույցը ստուգված չէ։', 'Come back, the ice out there is not tested.'],
  bubbles: ['Գազ է հատակից՝ սառած շերտ առ շերտ։', 'Gas from the lake bed, frozen layer by layer.'],
}

export default async function sevanVisit(stage, how, step) {
  const scene = (stage.building = new T.Scene()), plan = floorPlan(), { p, player } = stage
  const world = await sevanWorld({ stage, scene, plan, step, phone })
  const tracks = iceTracks(scene, { phone }), spray = iceSpray(scene, { phone }), sounds = skateSounds(), hud = skateHud(stage)
  // Who has skated here once wears the red hat.
  const beanie = beanieOf(player)
  beanie.wear(earned())
  const hatOff = () => beanie.wear(earned() && !!winter.value)
  stage.undo.push(() => world.dispose(), () => sounds.dispose(), () => hud.remove(), hatOff)
  world.mirrored(player.group)
  const crew = skatingCrew({ world, tracks, spray })
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(store)) ?? {}
  } catch {}
  const keep = (more) => {
    Object.assign(saved, more)
    try {
      localStorage.setItem(store, JSON.stringify(saved))
    } catch {}
  }

  // ride, camp, laces, first, programme, ending, result, free
  let phase = 'camp', me = null, cam = null, laces = null, ride = null, clock = 0
  let left = 0, lesson = 0, share = 0, stopped = false, fallen = 0, teas = 0, said = 0, end = null, ending = 0, warned = -99, clapped = 0, stepped = 0, crossed = 0
  let shot = null, best = 0, wanted = 0, tip = 0
  const found = new Set(), told = new Set()
  const skating = () => !!me && ['first', 'programme', 'ending', 'result', 'free'].includes(phase)

  // ---------------------------------------------------------------- the others
  for (const q of world.skaters) {
    q.person.posed = null
    crew.take(q.person, { kind: q.kind, x: q.x, z: q.z, r: 22 })
  }
  const { guide } = world
  // On a phone the first steps leave no room for a bubble over the picture: there the words
  // of the guide stand below, as on the way here.
  const speak = (line, seconds = 4) => {
    if (!guide) return
    if (!fingers || phase !== 'first') return stage.speak(guide, line, seconds)
    guide.talk = seconds - 0.4
    hud.ride(line, seconds)
  }
  // The guide stands in the camp in shoes, and on the ice in skates.
  function guideOnIce(x, z, yaw) {
    if (!guide) return
    if (!crew.guide) {
      guide.posed = null
      guide.pose = 'stand'
      crew.guide = crew.take(guide, { kind: 'hockey', x, z, r: 6 })
      for (const mesh of crew.guide.boots.meshes) world.mirrored(mesh)
    }
    crew.guide.k.put(x, z, yaw, 0)
    crew.lead({ at: { x, z, yaw }, look: true })
  }

  // ---------------------------------------------------------------- skates on, skates off
  function wear() {
    if (me) return
    const { chair } = spots
    me = rig({ world, body: player, who: 'me', tracks, spray, keep: (x, z) => phase === 'programme' || hypot(x - chair.x, z - chair.z) > 30 })
    cam = gliding({ stage, world, skater: me })
    for (const mesh of me.boots.meshes) world.mirrored(mesh)
  }
  function sitDown() {
    stage.fade(() => {
      wear()
      world.camp?.take?.()
      laces = lacing({ stage, world, skater: me, sounds })
      phase = 'laces'
      hud.laces(0)
      const { firstIce } = spots
      guideOnIce(firstIce.x + 2.6, firstIce.z + 2.2, firstIce.yaw + 3)
    })
  }
  function standUp() {
    const { x, z } = me.group.position, { yaw } = spots.chair
    hud.laces(null)
    laces = null
    me.k.put(x, z, yaw, 0)
    cam.face(yaw, 2.2)
    phase = saved.stars ? 'free' : 'first'
    lesson = share = 0
    hud.buttons(phase === 'free')
    speak(words.up, 4)
  }
  function takeOff() {
    stage.fade(() => {
      me.off()
      me = cam = null
      const { chair } = spots
      phase = 'camp'
      hud.buttons(false)
      hud.chain([], 1)
      stage.put(chair.x + sin(chair.yaw) * 0.9, chair.z - cos(chair.yaw) * 0.9, chair.yaw)
    })
  }

  // ---------------------------------------------------------------- your programme
  function programme() {
    stage.fade(() => {
      wear()
      const { middle } = spots, fx = sin(middle.yaw), fz = -cos(middle.yaw), x = middle.x - fx * 34, z = middle.z - fz * 34
      me.k.put(x, z, middle.yaw, 1.4)
      cam.face(middle.yaw)
      tracks.clear()
      me.k.begin()
      me.k.take()
      found.clear()
      phase = 'programme'
      left = length
      shot = end = null
      best = wanted = 0
      hud.buttons(true)
      hud.chain([], 1)
      guideOnIce(x - 4, z - 6, middle.yaw)
      crew.lead({ at: { x: middle.x + fx * 6 + fz * 16, z: middle.z + fz * 6 - fx * 16, yaw: middle.yaw + 2 }, look: true, speed: 3.5 })
      stage.begun('sevan')
      sounds.music(null)
    })
  }
  function finish() {
    phase = 'ending'
    ending = 0
    end = me.k.end()
    hud.doing(null)
    hud.buttons(false)
    me.does('end', 5.2)
    cam.cam.finale = true
    hud.chain([], 1)
    crew.cheer(me, { far: 60, seconds: 4 })
    sounds.clap(6, 4)
  }
  // What you have skated counts, also when you leave before the card is there. Once.
  function count() {
    if (!end || end.counted) return
    const first = !saved.stars
    Object.assign(end, { counted: true, first, record: !first && end.points > (saved.best ?? 0) })
    keep({ stars: max(end.stars, saved.stars ?? 0), best: max(end.points, saved.best ?? 0) })
    earn()
    stage.record('sevan', end.stars)
  }
  // Closing the page before the card is there loses nothing. A phone may only say that the
  // page is hidden. This comes before the counting, which sends what it has at the same moment.
  const closing = new AbortController(), early = { capture: true, signal: closing.signal }
  addEventListener('pagehide', count, early)
  addEventListener('visibilitychange', () => document.hidden && count(), early)
  stage.undo.push(() => closing.abort())
  function result() {
    phase = 'result'
    count()
    const { first, record } = end
    beanie.wear(true)
    stage.chime(true)
    for (let i = 0; i < end.stars; i++) setTimeout(() => stage.open && sounds.star(i), 400 + i * 400)
    const title = end.stars === 3 ? 'The ice will remember this' : end.stars === 2 ? 'A beautiful programme' : 'You skated on Lake Sevan'
    const note = first ? 'The red hat is yours now. Tea is ready.'
      : record ? 'Your best programme so far. Tea is ready.'
      : end.stars === 3 ? 'Many different moves in one long line. Tea is ready.'
      : end.points >= stars[2] ? `Three stars ask for ${variety} different moves. Tea is ready.`
      : end.stars === 2 ? 'Different moves one after the other bring the most. Tea is ready.'
      : 'Try a spiral, a spin and a jump, one after the other. Tea is ready.'
    const sheet = stage.card(resultCard({ end, name: end.best?.name ?? '–', words: { title, note }, picture: shot && picture.toDataURL('image/jpeg', 0.88) }), (k) => {
      if (['KeyE', 'Escape', 'Enter'].includes(k)) stage.closeCard()
      if (k === 'KeyR') {
        phase = 'free'
        stage.closeCard()
        programme()
      }
    }, () => {
      if (phase === 'result') free()
    })
    const mark = sheet.querySelector('.mark')
    if (mark) drawMark(mark.getContext('2d'), 58, 58, 55, 'green')
  }
  function free() {
    phase = 'free'
    hud.buttons(true)
    cam.cam.finale = false
    crew.lead({ beside: true, side: 1 })
    stage.say('The ice is yours. No clock.', 4)
  }

  // ---------------------------------------------------------------- first steps
  const lessons = [
    { title: 'Onto the ice', goal: 'Small steps down to the ice', done: () => me.k.s.on && world.ice(me.k.s.x, me.k.s.z).shore > 1.5 },
    { title: 'Push and glide', goal: 'Push a few times, then let it run', say: words.push, on: () => crew.lead({ beside: true, side: 1 }), done: (dt) => (share = clamp(share + (me.k.s.speed > 2.4 ? dt / (me.k.input.push ? 5 : 2) : 0))) >= 1 },
    { title: 'Draw a curve', goal: 'Lean to the left, lean to the right', say: words.turn, done: (dt) => (share = clamp(share + (abs(me.k.s.lean) > 0.13 && me.k.s.speed > 1.4 ? dt / 3 : 0))) >= 1 },
    { title: 'Stop', goal: fingers ? 'Glide, then pull the stick back and hold' : 'Hold the brake while you glide', say: words.stop, on: () => (stopped = false), done: () => stopped },
  ]
  function teach(dt) {
    if (!lessons[lesson].done(dt)) return
    lesson++
    share = 0
    stage.chime()
    const next = lessons[lesson]
    if (next) {
      next.on?.()
      return void speak(next.say, 5)
    }
    phase = 'free'
    hud.ride(null)
    speak(words.ready, 5)
    tip = 7
    crew.guide?.does('show', 2)
    hud.buttons(true)
    crew.lead({ beside: true, side: 1 })
  }

  // ---------------------------------------------------------------- what happens on the ice
  const heard = { push: (e) => sounds.push(e.power), jump: (e) => sounds.leap(e.power), land: (e) => sounds.land(e.power), turn: () => sounds.turn(), spin: () => sounds.turn(), bump: () => sounds.snowStep(), fall: () => sounds.fall(), markers: () => sounds.whistle() }
  function happened(e) {
    const { score } = me.k, open = phase === 'programme'
    me.dust(e)
    heard[e.type]?.(e)
    if (e.type === 'stopped') stopped = true
    else if (e.type === 'fall') {
      fallen++
      player.expression.w = 0.2
      hud.done('Oops!', 0, true)
    } else if (e.type === 'up') {
      if (crew.cheer(me)) sounds.clap(3, 1.8)
      speak(words.fell[(fallen - 1) % words.fell.length], 3)
    } else if (e.type === 'markers') {
      if (clock - warned > 20) {
        stage.say('The ice is tested up to the orange markers.', 3)
        speak(words.markers, 4)
      }
      warned = clock
    } else if (e.type === 'move') {
      if (!open && phase !== 'free') return
      hud.done(e.name, open ? e.points : 0, !open)
      if (e.line) tracks.shine(e.line)
      if (open) sounds.point(e.factor)
      player.expression.w = 0.9
      if ((['double', 'axel', 'eight'].includes(e.id) || e.factor >= 4) && clock - clapped > 14 && crew.cheer(me, { far: 40 })) {
        clapped = clock
        sounds.clap(4, 2.2)
      }
    }
    if (open || phase === 'free') hud.chain(score.chain.map((id) => moves[id].name), score.factor)
  }
  // Places worth a visit. In a programme they bring points, once each.
  function places() {
    const { x, z, y } = me.k.s, { bubbles, reeds, crack } = spots
    const see = (id, name, line) => {
      if (phase === 'programme' && !found.has(id)) {
        found.add(id)
        me.k.spot(name)
      }
      if (phase === 'free' && line && !told.has(id)) {
        told.add(id)
        speak(line, 5)
      }
    }
    if (hypot(x - bubbles.x, z - bubbles.z) < bubbles.r) see('bubbles', 'Frozen bubbles', words.bubbles)
    if (hypot(x - reeds.x, z - reeds.z) < reeds.r + 9) see('reeds', 'Round the reeds')
    // On which side of the crack: when that changes, a blade has gone over it.
    for (let i = 1; i < crack.length; i++) {
      const a = crack[i - 1], b = crack[i], dx = b.x - a.x, dz = b.z - a.z, t = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), off = ((x - a.x) * dz - (z - a.z) * dx) / hypot(dx, dz)
      if (t < 0 || t > 1 || abs(off) > 6) continue
      const now = off > 0 ? i : -i
      if (abs(crossed) === i && now !== crossed && y < 0.05) {
        sounds.ring(1)
        world.ring?.()
        see('crack', 'The ringing crack')
      }
      crossed = now
    }
  }
  // The most beautiful moment goes on the card.
  const picture = document.createElement('canvas')
  function beautiful() {
    const { s, flight } = me.k
    const worth = s.mode === 'air' ? (s.y > 0.3 && flight?.t > 0.2 ? 1.2 : 0) : s.mode === 'spin' ? (s.foot > 0.8 && s.arms > 0.8 ? 1.4 : 0) : s.spiral > 0.97 ? 2 + s.speed * 0.05 : s.low > 0.97 ? 1.7 + abs(s.lean) * 0.4 : abs(s.lean) > 0.3 ? 0.5 + abs(s.lean) : 0
    if (worth > best * 1.12 + 0.02) wanted = worth
  }
  function drawn() {
    if (!wanted) return
    best = wanted
    wanted = 0
    const from = stage.renderer.domElement, w = 960, h = 516, k = min(from.width / w, from.height / h)
    ;[picture.width, picture.height] = [w, h]
    picture.getContext('2d').drawImage(from, (from.width - w * k) / 2, (from.height - h * k) * 0.55, w * k, h * k, 0, 0, w, h)
    shot = true
  }

  function skate(dt) {
    const { k } = me, { s } = k
    if (phase === 'ending' || phase === 'result') {
      Object.assign(k.input, none)
      s.speed = max(0, s.speed - 1.6 * dt)
    } else {
      hands(stage, hud, k.input)
      // The first steps are only pushing, leaning and stopping.
      k.input.plain = phase === 'first'
      if (phase === 'first') Object.assign(k.input, { jump: false, spin: false, spiral: false, low: false })
      else if (k.input.spin && onSkates()) k.input.spin = false
    }
    if (!s.on) {
      // On the snow one waddles, arms out.
      s.wobble = max(s.wobble, 0.2 + 0.12 * min(1, s.speed))
      if (s.speed > 0.3 && (stepped -= dt) < 0) {
        stepped = 0.42
        sounds.snowStep()
      }
    }
    const { x, z } = s
    player.move(dt, 0)
    k.step(dt)
    me.collide(world.solid)
    if (!s.on && !plan.open(s.x, s.z, 0)) {
      ;[s.x, s.z] = [x, z]
      s.speed = 0
      Object.assign(k.show, { x, z })
    }
    if (phase === 'programme') beautiful()
    if (phase === 'programme' || phase === 'free') places()
    for (const e of k.take()) happened(e)
    me.show(dt, s.on ? 0 : world.ground(k.show.x, k.show.z))
    player.expression.w += (0.55 - player.expression.w) * min(1, dt * 0.4)
    sounds.glide(dt, { speed: s.speed, lean: clamp(abs(s.lean) / 0.47), snow: s.snow, on: s.on && s.mode !== 'fall' && s.mode !== 'air', scrape: s.mode === 'stop' ? s.spray : s.mode === 'fall' ? clamp(s.speed / 6) * 0.4 : 0 })
    hud.doing(phase === 'programme' ? s.doing : null, moves)
  }

  // ---------------------------------------------------------------- E
  const near = (q, r) => hypot(p.x - q.x, p.z - q.z) < r
  function tea() {
    teas++
    sounds.snowStep()
    stage.say(teas > 1 ? 'Another cup. Nobody is in a hurry.' : 'Hot tea, and mountains all around.', 4)
    player.expression.w = 1
  }
  const here = () => [
    near(spots.car, 4.4) && { text: 'Drive back to Yerevan', d: 1, press: () => stage.leave() },
    near(spots.table, 2.6) && { text: 'Drink hot tea', d: 0.8, press: tea },
  ].filter(Boolean)
  // Slow on skates E is for things, fast it is a spin.
  function onSkates() {
    if (phase !== 'free' || me.k.s.speed > 1.3 || me.k.s.mode !== 'skate') return null
    if (near(spots.chair, 3.2)) return { text: 'Take off the skates', press: takeOff }
    return here()[0] ?? null
  }

  const keys = [[null, 'Space', 'Hold, let go: jump'], [null, 'E', 'Spin'], [null, 'Q', 'Spiral'], [null, 'F', 'Low'], [null, 'S', 'Tap: turn round']]
  const start = ['KeyR', 'R', 'Start your programme']
  const job = {
    get active() {
      return phase !== 'camp'
    },
    frozen: true, poses: true,
    view(camera, dt) {
      const how = phase === 'ride' ? ride : phase === 'laces' ? laces : cam
      return how.view(camera, dt) && (how === cam ? 'behind' : true)
    },
    turn(dx, dy) {
      if (phase === 'ride') ride.turn?.(dx, dy)
      else if (phase !== 'laces') cam.turn(dx, dy)
    },
    press(key) {
      const go = key === 'KeyE' || key === 'Space' || key === 'Enter'
      if (phase === 'ride') return go ? ride.skip() : undefined
      if (phase === 'laces') return go && laces.press() ? hud.laces(laces.done) : undefined
      if (phase !== 'free') return
      if (key === 'KeyR' || key === 'Enter') return programme()
      if (key === 'KeyE') onSkates()?.press()
    },
    hints() {
      if (phase === 'ride') return ride.over ? [] : [['KeyE', 'E', 'Skip the way']]
      if (phase === 'laces') return laces.phase === 'pull' ? [['KeyE', 'E', laces.side > 0 ? 'Pull tight: left' : 'Pull tight: right']] : []
      if (phase === 'first') return [[null, 'W', 'Push'], [null, 'A D', 'Lean'], [null, 'S', 'Brake']]
      if (phase === 'programme') return keys
      if (phase !== 'free') return []
      const q = onSkates()
      return q ? [['KeyE', 'E', q.text], start] : [...keys, start]
    },
    task() {
      const card = { small: 'SEVAN', steps: 5 }
      if (phase === 'laces') return { ...card, title: 'Skates on', goal: 'Pull the laces tight, left and right', step: 2, share: laces.done / pulls }
      if (phase === 'first') return { ...card, title: lessons[lesson].title, goal: lessons[lesson].goal, step: 3, share }
      if (phase === 'free' && !saved.stars) return { ...card, title: 'Your programme', goal: 'Try the moves, then start your music', step: 4 }
      if (phase === 'programme') return { ...card, title: 'Your programme', goal: 'Long lines, different moves', step: 4, share: left / length, value: me.k.score.points }
      return null
    },
  }

  // ---------------------------------------------------------------- the way there
  if (how.mission === 'sevan' || how.ride) {
    ride = sevanRide({ stage, world, scene, sounds, hud, spray, phone })
    phase = 'ride'
  }
  function arrived() {
    stage.fade(() => {
      ride.end()
      ride = null
      phase = 'camp'
      const { arrive } = spots
      stage.put(arrive.x, arrive.z, arrive.yaw)
    }, 0.5)
  }

  const chairAt = { x: spots.chair.x, y: world.ground(spots.chair.x, spots.chair.z) + 0.6, z: spots.chair.z }
  return {
    scene, plan, steps: 'snow', start: { ...spots.arrive, y: 0 }, lens: { near: 0.12, ...world.lens },
    job,
    task: () => (phase === 'camp' && !saved.stars ? { small: 'SEVAN', title: 'The camp', goal: 'Sit down in the green chair', step: 1, steps: 5 } : null),
    goal: () => (phase === 'camp' ? chairAt : null),
    begin: () => ride?.begin(),
    update(dt, t) {
      clock += dt
      hud.update(dt)
      if (phase === 'ride') {
        ride.update(dt)
        if (ride.over && !told.has('arrived')) {
          told.add('arrived')
          arrived()
        }
      }
      // First everybody stands as in the camp, then the skaters move.
      world.update(dt, t, p, stage.camera)
      if (phase === 'laces') {
        player.move(dt, 0)
        laces.update(dt)
        if (laces.phase === 'done') standUp()
      } else if (skating()) skate(dt)
      crew.update(dt, skating() ? me : null)
      if (phase === 'first') teach(dt)
      // The keys at the bottom say it on a computer, a phone has no room for them.
      if (fingers && phase === 'free' && tip > 0 && (tip -= dt) <= 0) stage.say('A short pull back turns you round.', 4)
      if (phase === 'programme') {
        left -= dt
        sounds.music(length - left, length)
        if (left <= 0 && me.k.s.mode === 'skate') finish()
      }
      if (phase === 'ending' && (ending += dt) > 5) result()
      if (phase === 'camp' && !told.has('hello') && guide && !crew.guide && near(guide.body.pos, 9)) {
        told.add('hello')
        guide.wave = 2
        speak(words.hello, 4)
      }
      if (phase !== 'ride') {
        sounds.lake(dt)
        // People are heard near the camp, and out on the ice only just.
        sounds.voices(dt, phase === 'programme' ? 0.12 : clamp(1.1 - hypot(p.x - spots.table.x, p.z - spots.table.z) / 110, 0.12))
        if (!skating()) sounds.glide(dt, { on: false })
      }
      const { height } = stage.renderer.domElement
      tracks.update(dt, stage.camera, height)
      spray.update(dt, height)
    },
    drawn,
    solid: world.solid,
    offers() {
      if (phase !== 'camp') return []
      const list = here(), who = world.crowd.near(p)
      if (near(spots.chair, 1.9)) list.push({ text: 'Sit down and lace the skates', d: 0, press: sitDown })
      if (who && who === guide) list.push({ text: 'Talk to the guide', d: 0.6, press: () => speak(told.has('chair') ? words.camp[said++ % words.camp.length] : (told.add('chair'), words.chair), 5) })
      else if (who?.lines) list.push({ text: 'Say hello', d: 1.2, press: () => world.crowd.talk(who, stage.speak) })
      return list
    },
    greet: (q) => world.crowd.greet(q),
    // Chosen from the list of missions while you are here.
    again() {
      if (['ride', 'laces', 'ending'].includes(phase)) return true
      stage.closeCard()
      if (me) programme()
      else sitDown()
      return true
    },
    where: () => ['Սևանա լիճ', 'Lake Sevan', ''],
    get state() {
      return { part: phase, lesson, points: me?.k.score.points, left, stars: end?.stars, kinds: end?.kinds, skate: me && { x: me.k.s.x, z: me.k.s.z, speed: me.k.s.speed, mode: me.k.s.mode, course: me.k.s.course } }
    },
    // For tests in the browser.
    get parts() {
      return { me, cam, crew, world, programme, sitDown, wear, free, guideOnIce, sounds, tracks, spray, hud, ride, set: (name) => (phase = name), end: () => (left = 0) }
    },
    gone() {
      count()
      closing.abort()
      sounds.dispose()
      hud.remove()
      ride?.end()
      me?.off()
      me = null
      hatOff()
      player.expression.w = 0
    },
    dispose() {
      world.dispose()
      forgetBoots()
      forgetBrand()
    },
  }
}
