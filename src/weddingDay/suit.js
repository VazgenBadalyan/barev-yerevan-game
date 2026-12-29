// "The suit": the courtyard with its garages, the washing on the roofs and the lady below.
import * as T from 'three'
import { label as sign, scene, std, V } from '../engine.js'
import { ground } from '../terrain.js'
import { actionSound, chime, impact, spoken } from '../sound.js'
import { file, parts, scoldNames, voice } from './suitVoices.js'
import { courtyard, placeOf } from './places.js'
import { cast, clock, dressUp, model, person, poses, set, snowy, soft } from './stage.js'
import { blocks, climb, flying, limit, narek as groom, porch, solidAt, start, suits, topAt } from './suitPlan.js'

const { world, local } = placeOf(courtyard)
const box = (w, h, d) => new T.BoxGeometry(w, h, d)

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
    const roof = (b, over = 0.12) => cold && at(box(b.w + over, 0.09, b.d + over), white, b.u, b.top + 0.01, b.v)
    for (const b of blocks) {
      if (b.kind === 'crates') {
        for (const [du, y, dv, s] of [[-0.42, 0.26, 0, 0.52], [0.42, 0.26, 0.05, 0.52], [0, 0.78, 0, 0.5], [-0.42, 0.26, -0.45, 0.5], [0.42, 0.26, -0.45, 0.5], [-0.42, 0.78, -0.3, 0.5], [0.45, 0.78, 0.3, 0.5]]) {
          at(box(s * 1.55, s, s * 1.3), wood, b.u + du, y, b.v + dv)
          for (const k of [-1, 0, 1]) at(box(s * 1.57, 0.03, s * 1.32), 0x6d4f34, b.u + du, y + k * s * 0.32, b.v + dv)
        }
        roof(b)
      } else if (b.kind === 'garage') {
        at(box(b.w, b.top - 0.12, b.d), 0xa9a08f, b.u, (b.top - 0.12) / 2, b.v)
        at(box(b.w + 0.16, 0.14, b.d + 0.2), 0x6f7478, b.u, b.top - 0.07, b.v)
        for (const s of [-1, 1]) {
          const u = b.u + s * 1.47, f = b.v - b.d / 2 - 0.03
          at(box(2.7, 2.06, 0.07), b.paint, u, 1.05, f)
          at(box(0.05, 2.06, 0.09), 0x20262a, u, 1.05, f - 0.01)
          for (const y of [0.35, 1.05, 1.75]) at(box(2.62, 0.05, 0.1), new T.Color(b.paint).multiplyScalar(0.75), u, y, f - 0.01)
          at(new T.CylinderGeometry(0.05, 0.05, 0.06, 10), 0xc9a24a, u + 0.16, 1.02, f - 0.06, Math.PI / 2)
        }
        roof(b)
      } else if (b.kind === 'shed') {
        // Corrugated iron on a wooden frame, patched more than once.
        at(box(b.w - 0.1, b.top - 0.1, b.d - 0.1), 0x7d8a8f, b.u, (b.top - 0.1) / 2, b.v)
        for (let i = 0; i < 15; i++) at(box(0.07, b.top - 0.2, 0.05), i % 4 ? 0x6c787d : 0x9a5b3c, b.u - b.w / 2 + 0.2 + i * 0.287, b.top / 2, b.v - b.d / 2 - 0.0)
        at(box(b.w + 0.1, 0.12, b.d + 0.1), iron, b.u, b.top - 0.06, b.v)
        at(box(1, 1.9, 0.08), 0x49616b, b.u - 0.9, 0.95, b.v - b.d / 2 - 0.05)
        roof(b)
      } else {
        // The pigeon house: blue boards, round doors, a perch.
        at(box(b.w - 0.1, b.top - 4.7, b.d - 0.1), 0x3f7fa8, b.u, (b.top + 4.7) / 2 - 0.05, b.v)
        for (let i = 0; i < 7; i++) at(box(0.05, b.top - 4.75, 0.04), 0x2f6386, b.u - b.w / 2 + 0.15 + i * 0.33, (b.top + 4.7) / 2, b.v - b.d / 2 + 0.03)
        for (const [du, y] of [[-0.6, 5.5], [0, 5.5], [0.6, 5.5], [-0.3, 6.15], [0.3, 6.15]]) at(new T.CylinderGeometry(0.13, 0.13, 0.05, 16), 0x16222a, b.u + du, y, b.v - b.d / 2 + 0.02, Math.PI / 2)
        at(box(b.w - 0.3, 0.05, 0.26), wood, b.u, 5.28, b.v - b.d / 2 - 0.1)
        at(box(b.w + 0.1, 0.1, b.d + 0.1), 0x9a4b36, b.u, b.top - 0.05, b.v)
        roof(b, 0.06)
        for (const [du, dv] of [[-0.8, 0.8], [0.85, 0.7]]) {
          at(new T.SphereGeometry(0.1, 8, 6), 0xe7e9ec, b.u + du, b.top + 0.14, b.v + dv)
          at(new T.SphereGeometry(0.055, 8, 6), 0x9fa6ae, b.u + du + 0.08, b.top + 0.25, b.v + dv)
        }
      }
    }
    // The lines and what else hangs on them.
    const pole = (u, v, y, h) => at(new T.CylinderGeometry(0.035, 0.045, h, 8), iron, u, y + h / 2, v)
    const rope = (u, v, y, l) => at(new T.CylinderGeometry(0.008, 0.008, l, 4), 0xe9e4d6, u, y, v, 0, 0, Math.PI / 2)
    for (const [u, v, y, l] of [[-5.1, 2.9, 2.5, 4.6], [2.9, 2.9, 2.5, 4.6], [8.9, 5.2, 6.8, 1.9]]) {
      pole(u - l / 2, v, y, 1.95), pole(u + l / 2, v, y, 1.95)
      rope(u, v, y + 1.86, l)
    }
    for (const [u, y, v, w, h, c] of [[-7, 2.5, 2.9, 0.9, 1.15, 0xf4f1ea], [-3.9, 2.5, 2.9, 0.62, 0.7, 0xd05a4c], [1.35, 2.5, 2.9, 0.85, 1.2, 0xbfd6e4], [4.6, 2.5, 2.9, 0.7, 0.8, 0xf4f1ea]])
      at(box(w, h, 0.02), c, u, y + 1.84 - h / 2, v)
    // Her step, a stool, two buckets, and more slippers than anybody needs.
    at(box(porch.w, porch.top, porch.d), 0xb9ab96, porch.u, porch.top / 2, porch.v)
    if (cold) at(box(porch.w, 0.03, 0.4), white, porch.u, porch.top + 0.015, porch.v + 0.5)
    at(box(0.4, 0.05, 0.36), 0x8d4a36, porch.u + 2.4, porch.top + 0.45, porch.v)
    for (const a of [-0.15, 0.15]) for (const b of [-0.13, 0.13]) at(box(0.035, 0.45, 0.035), 0x6d3726, porch.u + 2.4 + a, porch.top + 0.22, porch.v + b)
    at(new T.CylinderGeometry(0.19, 0.14, 0.32, 14), 0x4c7f9d, porch.u - 2.35, porch.top + 0.16, porch.v + 0.2)
    at(new T.SphereGeometry(0.16, 10, 6, 0, 7, 0, 1.6), 0xb58a55, porch.u - 2.35, porch.top + 0.28, porch.v + 0.2)
    for (let i = 0; i < 9; i++) at(box(0.1, 0.05, 0.25), [0xc2456a, 0x3b6fa5, 0x7a9b4a][i % 3], porch.u - 1.75 + (i % 3) * 0.14, porch.top + 0.03 + Math.floor(i / 3) * 0.055, porch.v + 0.35, 0, 0.2 * (i % 2))
  })
}
const projectile = (kind) => model((put) => {
  if (kind === 'slipper') (put(box(0.11, 0.03, 0.27), 0xc2456a), put(new T.TorusGeometry(0.055, 0.02, 6, 10, Math.PI), 0x8f2347, 0, 0.02, 0.05))
  else if (kind === 'potato') put(new T.IcosahedronGeometry(0.075, 1), 0xa67c4e)
  else if (kind === 'pan') (put(new T.CylinderGeometry(0.16, 0.13, 0.05, 16), 0x2b2e31), put(box(0.035, 0.02, 0.26), 0x5b3a28, 0, 0.01, 0.27))
  else put(new T.IcosahedronGeometry(0.09, 1), 0xffffff)
})

export function suit(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  let run = null, made = null, me = { u: 0, v: 0, y: 0, vu: 0, vv: 0 }, last = null, carried = null, prompt = '', t = 0, pant = 0
  // heard: he has asked for his suit. later: until he explains the way. takes: which recording.
  let heard = false, later = 0, takes = 0
  const voices = spoken(file, parts)
  const at = V()
  const floor = ground(courtyard.x, courtyard.z)
  function make() {
    const place = new T.Group(), q = world(0, 0)
    place.position.set(q.x, floor, q.z)
    place.add(yard(snowy()))
    for (const b of blocks.filter((q) => q.number)) {
      const o = new T.Mesh(new T.PlaneGeometry(0.5, 0.36), sign('№ ' + b.number, '#e9e2cf', '#2a2a2a', 1.4))
      o.position.set(b.u, 2.18, -(b.v - b.d / 2 - 0.09))
      place.add(o)
    }
    const hung = Object.fromEntries(Object.entries(suits).map(([k, s]) => {
      const o = garment(s.color)
      o.position.set(s.u, s.y + 1.84, -(s.v + (k === 'black' ? 0.5 : 0.5)))
      place.add(o)
      return [k, o]
    }))
    scene.add(place)
    const ringed = new T.Mesh(new T.RingGeometry(0.62, 0.78, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff4a2f, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
    const rings = [0, 1, 2].map(() => { const o = ringed.clone(); o.material = ringed.material.clone(); o.visible = false; scene.add(o); return o })
    const flying = Object.fromEntries(['slipper', 'potato', 'snow', 'pan'].map((k) => [k, [0, 1].map(() => { const o = projectile(k); o.visible = false; scene.add(o); return o })]))
    made = { place, hung, rings, flying, narek: person(cast.narek), tatik: person(cast.tatik) }
    made.narek.pose(poses.head)
    made.tatik.pose((b) => {
      // Hands on her hips, or the arm that throws.
      const k = Math.max(0, 1 - pant * 2.6)
      set(b.UpperArm_L, 0.15, 0, 0.75); set(b.LowerArm_L, -0.6, 0, -1.5)
      set(b.UpperArm_R, 0.15 - 2.6 * k, 0, -0.75 * (1 - k)); set(b.LowerArm_R, -0.6 * (1 - k) - 0.4 * k, 0, 1.5 * (1 - k))
    })
  }
  function carry(k) {
    carried?.removeFromParent()
    carried = null
    for (const [n, o] of Object.entries(made.hung)) o.visible = n !== k
    if (!k) return
    carried = garment(suits[k].color)
    // Over his shoulder.
    carried.position.set(-0.13, 0.27, -0.2)
    carried.rotation.set(0.12, Math.PI, 0.1)
    game.player.bones[2].add(carried)
  }
  const own = {
    light: 10.6 * 60,
    intro: {
      small: 'Նարեկ　/　Narek, awake', title: 'The suit',
      words: '“My suit is up there, on the roof of the garage. The black one, with a red flower. The others aren’t mine. And watch out for Auntie, she doesn’t know you.”',
      go: 'Go and get it',
    },
    pause: 'Climb: jump at a wall with Space, or walk against it. Red rings on the ground show where the next slipper lands. The black suit hangs on the blue pigeon house, on the highest roof.',
    get prompt() { return prompt },
    get state() { return { ...run, me } },
    start() {
      if (!made) make()
      made.place.visible = true
      run = climb()
      carry('')
      t = 0
      last = null
      const s = world(start.u, start.v), n = world(groom.u, groom.v), h = world(porch.u, porch.v)
      game.place({ x: s.x, z: s.z, yaw: 0.35 })
      made.narek.put(n.x, n.z, Math.PI)
      made.narek.look(p)
      made.tatik.put(h.x, h.z, 0, floor + porch.top)
      made.tatik.look(p)
      made.vest?.removeFromParent()
      made.vest = null
      heard = false
      later = 0
      takes = 0
      voices.stop()
      voices.ready()
    },
    begin() {
      // The browser gives no sound before the first key: then he says it now.
      if (heard) return crates()
      const long = voices.say('narek-roof')
      ui.talk('Narek', own.intro.words.slice(1, -1), Math.max(5, long))
      made.narek.talks(long)
      later = long || 5
    },
    stop() {
      voices.stop()
      carry('')
      made.place.visible = false
      made.narek.hide()
      made.tatik.hide()
      for (const o of [...made.rings, ...Object.values(made.flying).flat()]) o.visible = false
    },
    hit(x, z, r, y) {
      if (!made?.place.visible || Math.abs(x - courtyard.x) > 16 || Math.abs(z - courtyard.z) > 16) return false
      const q = local(x, z)
      return solidAt(q.u, q.v, r, y - floor)
    },
    top(x, z, y) {
      if (!made?.place.visible || Math.abs(x - courtyard.x) > 16 || Math.abs(z - courtyard.z) > 16) return -Infinity
      const q = local(x, z)
      return floor + topAt(q.u, q.v, y - floor)
    },
    press(k) {
      if (k !== 'KeyE' || !prompt) return false
      const near = run.near(me)
      if (near) {
        const before = run.carrying
        run.take(near)
        carry(near)
        chime()
        const [name, line] = near === 'black' ? ['aram-black', 'Black. Red flower. Now down, quick, before she gets another slipper.'] : before ? ['aram-switch', 'Alright, this one then.'] : ['aram-suit', 'Well, a suit’s a suit.']
        aram(name, line, 4)
      } else if (run.carrying && run.home(me)) give()
      return true
    },
    play(dt) {
      t += dt
      const q = local(p.x, p.z), y = p.y - floor
      const vu = last ? (q.u - last.u) / dt : 0, vv = last ? (q.v - last.v) / dt : 0
      last = q
      me = { u: q.u, v: q.v, y, vu: Math.max(-7, Math.min(7, vu)), vv: Math.max(-7, Math.min(7, vv)) }
      if (later > 0 && (later -= dt) <= 0) crates()
      run.hush = voices.busy
      const event = run.step(dt, me)
      pant += dt
      if (event?.kind === 'throw') (actionSound('splash', 0.5), (pant = 0))
      if (event?.kind === 'miss') actionSound('splash', 0.35)
      if (event?.kind === 'hit') {
        impact()
        const a = world(event.u, event.v), o = world(0, 0)
        game.knock((a.x - o.x) * 3.4, (a.z - o.z) * 3.4)
        aram('aram-' + event.with, { slipper: 'Auntie, jan, don’t hit me!', potato: 'Why potatoes, Auntie?!', pan: 'Now a pan, too?!', snow: 'Ooh, that’s cold!' }[event.with], 1.8)
      } else if (run.line && run.said < dt * 1.5) {
        const long = voices.say(scoldNames[run.told.at(-1)], ears(made.tatik.pos))
        ui.talk('Auntie', run.line, Math.max(2.6, long))
        made.tatik.talks(long || 1.6)
      }
      const h = world(run.her.u, run.her.v)
      made.tatik.pos.x = h.x
      made.tatik.pos.z = h.z
      draw(dt)
      made.narek.tick(dt)
      made.tatik.tick(dt)
      if (run.phase === 'caught') made.tatik.talks(voices.say('auntie-eat', { wait: 0.5 }))
      if (run.phase === 'late') made.narek.talks(voices.say('narek-tracksuit', { wait: 0.5 }))
      if (run.phase === 'caught') return ctx.fail('Մորքուր　/　Auntie', 'She has your jacket now', `“Sit. Eat. Then you explain.” ${limit} hits. She also has your mother’s phone number.`)
      if (run.phase === 'late') return ctx.fail('Նարեկ　/　Narek', 'Too late for a suit', '“Maybe I’ll just go in a tracksuit. Give the priest a surprise.”')
      show()
    },
    rest(dt) {
      t += dt
      made.narek.tick(dt)
      made.tatik.tick(dt)
      draw(0)
    },
    view(dt, age, phase) {
      if (phase === 'intro' && !heard && age > 0.6 && voices.awake) (made.narek.talks(voices.say('narek-roof')), (heard = true))
      const n = made.narek.pos
      if (phase === 'intro') {
        // From Narek up over the roofs to the black one, and back.
        const k = Math.min(1, Math.max(0, (age - 2.2) / 2.6)), a = world(-11.5 + k * 9, -10.5 + k * 4), b = world(groom.u + (suits.black.u - groom.u) * k, groom.v + (suits.black.v - groom.v) * k)
        ctx.film.look(dt, { x: a.x, y: floor + 1.9 + k * 4.2, z: a.z }, { x: b.x, y: floor + 0.75 + k * 5.4, z: b.z }, 52 - k * 14, 2.2)
      } else {
        // In front of him, past Aram's shoulder.
        const a = made.narek.body.group.rotation.y + 0.62 + Math.sin(age * 0.2) * 0.12
        ctx.film.look(dt, { x: n.x + Math.sin(a) * 2.7, y: floor + 1.55, z: n.z + Math.cos(a) * 2.7 }, { x: n.x, y: floor + 0.88, z: n.z }, 42)
      }
    },
  }
  // Where a voice comes from: quieter from far, and from its side of the picture.
  function ears(from) {
    const dx = from.x - p.x, dz = from.z - p.z, d = Math.hypot(dx, dz) || 1
    const e = game.camera.matrixWorld.elements
    return { near: Math.max(0.5, Math.min(1, 1.12 - d * 0.035)), side: Math.max(-0.6, Math.min(0.6, ((dx * e[0] + dz * e[2]) / d) * Math.min(1, d / 5) * 0.6)) }
  }
  // Aram has two recordings of everything he says.
  function aram(name, line, seconds) {
    later = 0
    const long = voices.say(voice(name, takes++))
    ui.talk('Aram', line, Math.max(seconds, long))
  }
  function crates() {
    later = 0
    const long = voices.say('narek-crates', ears(made.narek.pos))
    ui.talk('Narek', 'Go up by the crates on the left. Slowly, and not a sound.', Math.max(5, long))
    made.narek.talks(long)
  }
  function give() {
    const n = run.give(), k = run.carrying
    run.thrown.length = 0
    ctx.mark({ suit: k })
    carry('')
    made.vest?.removeFromParent()
    made.vest = dressUp(made.narek.body, suits[k].color)
    made.narek.pose(k === 'black' ? poses.wave(() => t) : poses.crossed)
    made.narek.talks(voices.say('narek-' + k, { wait: 0.7 }))
    ctx.win(n, k === 'black' ? 'A groom!' : 'It is a suit', `“${suits[k].says}”　·　${clock(run.time)}　·　${run.hits} ${run.hits === 1 ? 'hit' : 'hits'}`)
  }
  function draw(dt) {
    const used = {}
    for (const o of [...made.rings, ...Object.values(made.flying).flat()]) o.visible = false
    let ring = 0
    for (const o of run.thrown) {
      const q = flying(o), w = world(q.u, q.v), i = (used[o.kind] = (used[o.kind] ?? -1) + 1), view = made.flying[o.kind][i]
      if (view && !(q.down && o.hit)) {
        view.visible = true
        view.position.set(w.x, floor + (q.down ? o.to.y + 0.04 : q.y), w.z)
        const a = q.down ? o.flight : o.age
        view.rotation.set(q.down ? 0 : o.spin + a * 9, o.spin + a * 5, 0)
      }
      if (!q.down && made.rings[ring]) {
        const r = made.rings[ring++], e = world(o.to.u, o.to.v), k = o.age / o.flight
        r.visible = true
        r.position.set(e.x, floor + o.to.y + (snowy() && o.to.y > 1 ? 0.09 : 0.05), e.z)
        r.scale.setScalar(1.7 - 0.7 * k)
        r.material.opacity = 0.35 + 0.6 * k
      }
    }
  }
  function show() {
    const near = run.near(me), k = run.carrying
    prompt = near ? (k ? 'Swap for ' : 'Take ') + suits[near].name.toLowerCase() : k && run.home(me) ? 'Give him the suit' : ''
    ui.head('ԿՈՍՏՅՈՒՄԸ　/　The suit', k === 'black' ? 'Back to Narek!' : k ? 'This one? Or higher up?' : 'Get the black suit')
    ui.bars([{ name: 'Her mood', value: run.hits / limit, bad: true }])
    ui.facts(`${clock(run.time)}　·　${run.hits} ${run.hits === 1 ? 'hit' : 'hits'}`)
    const goal = k ? groom : suits.black, w = world(goal.u, goal.v)
    at.set(w.x, floor + (k ? 0 : suits.black.y), w.z)
    ui.where(at, 2.25, Math.round(Math.hypot(w.x - p.x, w.z - p.z)) + ' m')
  }
  return own
}
