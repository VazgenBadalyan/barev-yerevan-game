// "Khash at seven": the city at sunrise, and four people who should not be shaken.
import { lavashDoor } from '../sites.js'
import { streets } from '../streets.js'
import { crowd } from '../carTraffic.js'
import { carHorn, impact } from '../sound.js'
import { stops } from '../cakePlan.js'
import { weddingDecor } from '../weddingDecor.js'
import { clock } from './stage.js'
import { guide, lineUp } from './drives.js'
import { cold, ride } from './khashPlan.js'

const { sin, cos, min, PI, abs } = Math
const dvin = stops[1]

export function khash(ctx) {
  const { ui, game } = ctx
  let run = null, car = null, target = null, last = null, bump = 0, t = 0, stay = 0, decor = null, home = null
  const own = {
    drives: true,
    action: 'Open the windows',
    light: 7.1 * 60,
    intro: {
      small: 'Նարեկ　/　Narek, married', title: 'Khash at seven',
      words: '“Aram. Khash. Please. Everybody is in the car. Gagik danced until five. Uncle Vahan fought a chair. Drive like there is a sleeping baby in the car. There are four.”',
      go: 'Drive. Gently.',
    },
    pause: 'Follow the gold route to Lavash. Hard braking, hard corners and bumps make them sick. E opens the windows for a few seconds. The khash gets cold after seven minutes.',
    get prompt() { return '' },
    get state() { return { ...run, riders: run?.riders.map((q) => ({ ...q })) } },
    start() {
      run = ride()
      last = null
      bump = t = stay = 0
      const road = streets.nearest(lavashDoor.x, lavashDoor.z, true)
      target = { x: road.x, z: road.z }
      const { start } = lineUp(dvin, target, 6, 1.7)
      car = game.pink
      home ??= { pos: car.pos.clone(), rot: car.group.rotation.clone() }
      game.drive(car, start)
      // Nobody has taken the ribbons off yet.
      car.obj.add((decor ??= weddingDecor()))
      crowd.share = 0.45
      game.nav.select(target, 'Lavash')
    },
    begin() {
      ui.talk('Uncle Vahan', 'Drive, drive! In the army we ate khash in a tank!', 3.6)
    },
    stop() {
      crowd.share = 1
      const p = car.pos, a = car.group.rotation.y
      game.place({ x: p.x + cos(a) * 2, z: p.z - sin(a) * 2, y: p.y, yaw: PI - a })
      decor?.removeFromParent()
      if (home) (car.pos.copy(home.pos), car.group.rotation.copy(home.rot))
      home = null
    },
    impact(hard) {
      bump = Math.max(bump, hard)
    },
    press(k) {
      if (k === 'KeyE') {
        if (run.open()) ui.talk('Aram', 'Windows! Breathe in, breathe out. Think of bread.', 2.6)
        else ui.talk('Uncle Vahan', 'We are already freezing, boy!', 1.8)
      } else if (k === 'KeyH') carHorn(car.name)
      else if (k === 'KeyR') {
        const { harm } = car
        last = null
        game.recover()
        car.harm = harm
      }
      return true
    },
    play(dt, p, speed) {
      t += dt
      // What they feel: the change of the speed along the car and across it.
      const a = car.group.rotation.y, v = game.speed(), now = { along: v.x * sin(a) + v.z * cos(a), side: v.x * cos(a) - v.z * sin(a), a }
      let along = 0, side = 0
      if (last && dt > 0.001) {
        const spin = Math.atan2(sin(a - last.a), cos(a - last.a)) / dt
        along = Math.max(-11, min(11, (now.along - last.along) / dt)) * min(1, abs(now.along) / 2.5)
        side = Math.max(-11, min(11, spin * now.along))
      }
      last = now
      const event = run.step(dt, along, side, bump)
      bump = 0
      if (event?.kind === 'sick') impact()
      if (run.line && run.said < dt * 1.5) ui.talk(run.who, run.line, 3)
      const d = guide(ui, game.nav, car.pos, target, 'ԽԱՇ　/　Khash at seven', 'Lavash')
      ui.bars(run.riders.map((q) => ({ name: q.who, value: q.out ? 0 : q.bad, bad: true, out: q.out })))
      ui.facts(`${clock(run.time)}　·　E  ${run.window > 0 ? 'windows are open' : run.ready > 0 ? `windows in ${Math.ceil(run.ready)} s` : 'open the windows'}`)
      if (run.phase === 'mess') return ctx.fail('Նարեկ　/　Narek', 'Nobody wants khash now', '“Three of them, Aram. THREE. And the car is rented.”')
      if (run.phase === 'cold') return ctx.fail('Մատուցող　/　The waiter', 'The khash is cold', `“${clock(cold)}! Cold khash is jelly. I can cut you a slice.”`)
      stay = d < 26 && abs(speed) < 1.6 ? stay + dt : 0
      if (stay > 0.4) {
        const n = run.arrive()
        ctx.mark({ sick: run.sick })
        ctx.win(n, 'Khash!', `${run.sick ? '“We don’t talk about the drive. We never talk about the drive.”' : '“Aram. You are the best man. I mean it. You ARE the best man.”'}　·　${clock(run.time)}　·　${run.sick} sick`)
      }
    },
    view(dt, age) {
      const a = car.group.rotation.y, b = a + 0.65 + age * 0.05
      ctx.film.look(dt, { x: car.pos.x + sin(b) * 7.4, y: car.pos.y + 2.1, z: car.pos.z + cos(b) * 7.4 }, { x: car.pos.x, y: car.pos.y + 0.1, z: car.pos.z }, 46, 2)
      game.player.group.visible = false
    },
  }
  return own
}
