// "The convoy": the pink car in front, three cars in its tracks, one drum on a roof.
import * as T from 'three'
import { V, camera } from '../engine.js'
import { alignToRoad, streetFloor } from '../elevation.js'
import { streets } from '../streets.js'
import { crowd } from '../carTraffic.js'
import { carHorn, chime, dhol, readyHorn } from '../sound.js'
import { weddingDecor } from '../weddingDecor.js'
import { stops } from '../cakePlan.js'
import { gate } from './places.js'
import { cast, clock, model, person, set } from './stage.js'
import { guide, lineUp } from './drives.js'
import { convoy as rules, crew, gap, late, tracks } from './convoyPlan.js'

const { hypot, sin, cos, atan2, max, min, PI } = Math
const dvin = stops[1]

export function convoy(ctx) {
  const { ui, game } = ctx
  let made = null, run = null, way = null, home = null, car = null, dents = 0, t = 0, beats = 0, waits = 0, stuck = [0, 0, 0], ended = false, tick = 0
  const spot = V(), near = {}, ahead = {}
  function make() {
    const cars = crew.map((q, i) => {
      const view = game.vehicle(q.car, gate.x + i * 3, gate.z, 0, q.color)
      view.group.visible = false
      return { view, entry: { car: view, own: true, order: -1, speed: 0, rolling: 0, edge: null, dir: 1, along: 0 }, look: 0 }
    })
    made = { cars, decor: weddingDecor(), vahan: person(cast.vahan) }
    const drumOf = model((put) => {
      put(new T.CylinderGeometry(0.17, 0.17, 0.34, 18), 0x8d3b24, 0, 0, 0, 0, 0, PI / 2)
      for (const s of [-1, 1]) (put(new T.CylinderGeometry(0.165, 0.165, 0.012, 18), 0xf0e3c8, s * 0.175, 0, 0, 0, 0, PI / 2), put(new T.TorusGeometry(0.17, 0.014, 6, 18), 0xd9b25c, s * 0.165, 0, 0, 0, PI / 2))
      for (let i = 0; i < 8; i++) put(new T.BoxGeometry(0.32, 0.008, 0.008), 0xefe6d2, 0, 0.172 * cos(i * PI / 4), 0.172 * sin(i * PI / 4), 0, 0.12 * (i % 2 ? 1 : -1))
    })
    drumOf.position.set(0, -0.1, 0.36)
    made.vahan.body.bones.Chest.add(drumOf)
    made.vahan.pose((b) => {
      const k = t * (104 / 60) * PI
      set(b.UpperArm_L, -0.85, 0, 0.35), set(b.LowerArm_L, -0.9 - 0.45 * max(0, sin(k)), 0, -0.4)
      set(b.UpperArm_R, -0.85, 0, -0.35), set(b.LowerArm_R, -0.9 - 0.45 * max(0, -sin(k)), 0, 0.4)
      b.Head.rotation.z = 0.12 * sin(k)
    })
  }
  const own = {
    drives: true,
    action: 'Honk!',
    light: 16 * 60,
    intro: {
      small: 'Քեռի Վահան　/　Uncle Vahan, with a drum', title: 'The convoy',
      words: '“Everybody in the cars! Aram, you drive first, with the couple. And honk! If the street doesn’t know, it’s not a wedding. We’ll be right behind you. Don’t lose us. Last time I ended up in Artashat.”',
      go: 'Lead the way',
    },
    pause: 'Follow the gold route to Dvin. E is the horn: the more people on the pavement, the louder the party. The others drive in your tracks. If one gets lost, go back near him and honk.',
    get prompt() { return '' },
    get state() { return { ...run, cars: run?.cars.map((q) => ({ ...q })), head: way?.length, dents, pos: made?.cars.map((q) => q.view.pos.toArray()) } },
    start() {
      if (!made) make()
      run = rules()
      way = tracks()
      dents = t = beats = waits = 0
      stuck = [0, 0, 0]
      ended = false
      const { behind, start } = lineUp(gate, dvin, 48, 1.7)
      car = game.pink
      home ??= { pos: car.pos.clone(), rot: car.group.rotation.clone() }
      car.obj.add(made.decor)
      game.drive(car, start)
      // Only the way up to him: the game may have moved him a little.
      for (const q of behind) if (hypot(q.x - car.pos.x, q.z - car.pos.z) > 1.4) way.add(q.x, q.z)
      way.add(car.pos.x, car.pos.z)
      run.set(way.length)
      for (const q of made.cars) {
        q.view.group.visible = true
        q.view.hit = null
        game.fleet.includes(q.entry) || game.fleet.push(q.entry)
        game.contacts.cars.includes(q.view) || game.contacts.cars.push(q.view)
      }
      made.vahan.body.group.visible = true
      crowd.share = 0.4
      readyHorn()
      put(0)
      game.nav.select(dvin, 'Dvin')
    },
    begin() {
      ui.talk('Uncle Vahan', 'I have the dhol! Drive, drive! And honk!', 4)
    },
    stop() {
      crowd.share = 1
      made.decor.removeFromParent()
      for (const q of made.cars) {
        for (const [list, o] of [[game.fleet, q.entry], [game.contacts.cars, q.view]]) {
          const i = list.indexOf(o)
          if (i >= 0) list.splice(i, 1)
        }
        q.view.group.visible = false
      }
      made.vahan.hide()
      // Out of the rented car, and the car back to its place at the Cascade.
      const p = car.pos, a = car.group.rotation.y
      game.place({ x: p.x + cos(a) * 2, z: p.z - sin(a) * 2, y: p.y, yaw: PI - a })
      if (home) (car.pos.copy(home.pos), car.group.rotation.copy(home.rot))
      home = null
    },
    impact(hard) {
      if (hard > 2) dents++
    },
    press(k) {
      if (k === 'KeyE' || k === 'KeyH' || k === 'Enter') {
        carHorn(car.name)
        const people = game.people.crowd.filter(({ body, inactive }) => !inactive && body.group.visible && hypot(body.pos.x - car.pos.x, body.pos.z - car.pos.z) < 24).length
        const what = run.honk(people, (q) => hypot(made.cars[q.i].view.pos.x - car.pos.x, made.cars[q.i].view.pos.z - car.pos.z))
        if (what === 'found') {
          chime()
          ui.talk(run.who, run.line, 3.4)
          // Straight to your tracks, and on in them.
          const q = run.cars.find((q) => q.who === run.who), v = made.cars[q.i].view.pos
          q.s = max(way.near(v.x, v.z).s, way.length - 60)
        } else if (what === 'wave' && run.honks % 5 === 1) ui.talk(['A lady', 'A man with bread', 'Two students', 'A policeman'][Math.floor(run.honks / 5) % 4], ['Շնորհավո՜ր!', 'May they grow old on one pillow!', 'Honk again!', 'Happy wedding! …Slower, please.'][Math.floor(run.honks / 5) % 4], 2.4)
        return true
      }
      if (k === 'KeyR') {
        const { harm } = car
        game.recover()
        car.harm = harm
        return true
      }
      return true
    },
    play(dt, p, speed) {
      t += dt
      tick = dt
      way.add(car.pos.x, car.pos.z)
      const event = run.step(dt, way.length, room, (i) => hypot(made.cars[i].view.pos.x - car.pos.x, made.cars[i].view.pos.z - car.pos.z))
      // The other two also have something to say, once.
      for (const q of crew.slice(1)) if (run.time - dt < 9 * (crew.indexOf(q) + 0.2) && run.time >= 9 * (crew.indexOf(q) + 0.2)) ui.talk(q.who, q.line, 3.6)
      if (event?.kind === 'lost') ui.talk(run.who, run.line, 4)
      put(dt)
      drum(dt)
      const d = guide(ui, game.nav, car.pos, dvin, 'ՇԱՐԱՍՅՈՒՆԸ　/　The convoy', 'Dvin')
      const lost = run.cars.find((q) => q.lost)
      ui.bars([{ name: 'Party', value: run.joy }, ...run.cars.map((q) => {
        const v = made.cars[q.i].view.pos
        return { name: q.who, value: q.lost ? 0 : 1 - hypot(v.x - car.pos.x, v.z - car.pos.z) / 110, out: q.lost }
      })])
      ui.facts(`${clock(run.time)}　·　${dents} ${dents === 1 ? 'dent' : 'dents'}${lost ? '　·　Go back and honk!' : ''}`)
      if (run.phase === 'late') return ctx.fail('Անի　/　Ani', 'The hall is waiting', `“${clock(late)}! The musicians have already eaten, Aram. Do you know what happens when musicians have eaten?”`)
      if (d < 24 && Math.abs(speed) < 2.2) {
        // The last ones get a moment to come round the corner.
        waits += dt
        const all = run.cars.every((q) => q.lost || hypot(made.cars[q.i].view.pos.x - car.pos.x, made.cars[q.i].view.pos.z - car.pos.z) < 24 + q.i * gap)
        if (all || waits > 9) arrive()
      } else waits = 0
    },
    rest(dt) {
      t += dt
      put(dt)
      drum(dt)
    },
    view(dt, age, phase) {
      const a = car.group.rotation.y, s = sin(a), c = cos(a), v = made.cars[0].view.pos
      if (phase === 'intro') {
        // Along the row, from the last car to the first.
        const k = min(1, age / 7), b = -26 + 30 * k
        ctx.film.look(dt, { x: car.pos.x + s * b + c * 6.4, y: car.pos.y + 2.5, z: car.pos.z + c * b - s * 6.4 }, { x: car.pos.x + s * (b - 5 + 4 * k), y: car.pos.y + 0.1, z: car.pos.z + c * (b - 5 + 4 * k) }, 52, 2)
      } else ctx.film.look(dt, { x: car.pos.x + s * 7.5 + c * 5.2, y: car.pos.y + 2.9, z: car.pos.z + c * 7.5 - s * 5.2 }, { x: (car.pos.x + v.x) / 2, y: car.pos.y - 0.3, z: (car.pos.z + v.z) / 2 }, 50, 2)
      game.player.group.visible = false
      camera.updateMatrixWorld()
    },
  }
  function arrive() {
    if (ended) return
    ended = true
    const n = run.arrive(dents), gone = crew.length - run.together
    ctx.mark({ lost: gone })
    if (!n) return ctx.fail('Անի　/　Ani', 'You came alone', '“Where is my family? Aram. You had ONE family to bring.”')
    ctx.win(n, gone ? 'Most of us are here' : 'Everybody is here!', `${gone ? '“They will find us. Our family always finds the food.”' : '“Six salads, not a drop spilled! Aram, jan, you drive like a real uncle.”'}　·　${clock(run.time)}　·　${dents} ${dents === 1 ? 'dent' : 'dents'}`)
  }
  // The free road before car i, along the tracks.
  function room(i) {
    const q = run.cars[i]
    let best = 30
    for (let d = 3; d <= 17; d += 2) {
      way.at(q.s + d, near)
      for (const v of game.fleet) {
        const pos = v.car.pos
        if (Math.abs(pos.x - near.x) > 3 || Math.abs(pos.z - near.z) > 3 || made.cars.some((m) => m.entry === v) || !v.car.group.visible) continue
        if (hypot(pos.x - near.x, pos.z - near.z) < 1.9) best = min(best, max(0, d - 5.4))
      }
      if (best < 30) break
    }
    // Nobody waits for ever behind somebody who is parked there.
    stuck[i] = best < 2 && q.v < 3 ? stuck[i] + tick : max(0, stuck[i] - tick * 1.5)
    return stuck[i] > 0.7 ? 10 : best
  }
  function put(dt) {
    for (const q of run.cars) {
      const { view, entry } = made.cars[q.i]
      way.at(q.s + 1.25, ahead), way.at(q.s - 1.25, near)
      const yaw = atan2(ahead.x - near.x, ahead.z - near.z), x = (ahead.x + near.x) / 2, z = (ahead.z + near.z) / 2
      const before = view.group.rotation.y
      view.pos.set(x, streetFloor(x, z) + 0.008, z)
      view.group.rotation.set(0, yaw, 0, 'YXZ')
      alignToRoad(view)
      if (dt) view.update(dt, q.v, max(-1, min(1, atan2(sin(yaw - before), cos(yaw - before)) / max(dt, 0.01) / max(3, q.v) * 2.6)), q.v < 1)
      entry.speed = entry.rolling = q.v
      if ((made.cars[q.i].look -= dt) <= 0) {
        made.cars[q.i].look = 0.25 + q.i * 0.05
        const { edge } = streets.nearest(x, z, true)
        entry.edge = edge
        entry.dir = edge.nx * sin(yaw) + edge.nz * cos(yaw) < 0 ? -1 : 1
        const on = (x - edge.a.x) * edge.nx + (z - edge.a.z) * edge.nz
        entry.along = max(0, min(edge.length, entry.dir > 0 ? on : edge.length - on))
      }
      if (stuck[q.i] > 0.4 && dt) game.contacts.plough(view, sin(yaw) * max(4, q.v), cos(yaw) * max(4, q.v), car)
    }
    // Uncle Vahan does not sit. He stands in the roof.
    const v = made.cars[0].view
    v.group.updateMatrixWorld()
    v.group.localToWorld(spot.set(0, (v.roof ?? 1.6) - 0.86, -0.15))
    made.vahan.body.pos.copy(spot)
    made.vahan.body.group.rotation.set(0, v.group.rotation.y, 0)
    made.vahan.tick(dt)
  }
  function drum() {
    const b = Math.floor(t * (104 / 60) * 2)
    if (b === beats) return
    beats = b
    const v = made.cars[0].view.pos, loud = 0.6 * max(0, 1 - hypot(v.x - car.pos.x, v.z - car.pos.z) / 60)
    if (loud > 0.04 && [0, 3, 4, 6].includes(b % 8)) dhol(b % 8 === 0 || b % 8 === 4, loud)
  }
  return own
}
