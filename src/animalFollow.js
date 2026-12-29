// How a dog walks with somebody: beside him where there is room, else in his steps; across a
// street only when no car comes; and when it is left behind it sits down and waits until he
// comes back or calls.
import { turnTo } from './animalLife.js'
import { onZebras } from './trafficFlow.js'
import { wayRound } from './animalWay.js'
import { gapFor } from './animalRules.js'

const { sin, atan2, cos, hypot, max, min, abs } = Math
const clamp = (v, a, b) => max(a, min(b, v))
// When he counts as gone (m; more while it waits for the cars or somebody stands in its way),
// when as back, and how far apart his steps are.
export const follows = { left: 15, held: 27, kerb: 45, back: 8, steps: 0.7 }

// world: what animalCity knows about the street, player: { x, z, vx, vz, speed, driving },
// cars(): those nearby, unseen(x, z): nobody looks there.
export function follower(me, { world: w, player: p, cars, unseen }) {
  const steps = [], seen = new Map(), eyes = { x: 0, y: 0, z: 0 }
  let hand = me.plan.left ? 1 : -1, state = 'with', think = 0, calm = 0, stuck = 0, across = null, detour = null, kerb = 0, look = 0, called = false, heard = 0
  // The drivers see it like somebody at a zebra: they stop where they can brake in comfort.
  const crosser = { body: { pos: me }, route: null, end: null }
  function shown(q, waits) {
    crosser.end = q
    crosser.route = q && { cross: { waits, to: q, since: 100, way: { arms: [] } } }
    q ? onZebras.add(crosser) : onZebras.delete(crosser)
  }
  const to = (q, pace) => {
    // The same way again would make it start anew.
    if (me.goal && hypot(me.goal.x - q.x, me.goal.z - q.z) < 0.12) me.goal.pace = pace
    else me.go(q.x, q.z, pace)
  }
  // His steps, also those over a street.
  function track() {
    const last = steps.at(-1)
    if (p.driving || (last && hypot(last.x - p.x, last.z - p.z) < follows.steps)) return
    if (last && hypot(last.x - p.x, last.z - p.z) > 9) steps.length = 0
    steps.push({ x: p.x, z: p.z, free: w.open(p.x, p.z, 0.22), road: w.road(p.x, p.z) })
    if (steps.length > 90) steps.shift()
  }
  // Cars around here with their speed, from where they were a moment ago.
  function traffic(dt) {
    const list = []
    for (const c of cars()) {
      const q = c.pos
      if (abs(q.x - me.x) > 70 || abs(q.z - me.z) > 70) continue
      const was = seen.get(c)
      seen.set(c, { x: q.x, z: q.z })
      list.push({ x: q.x, z: q.z, vx: was ? clamp((q.x - was.x) / dt, -30, 30) : 0, vz: was ? clamp((q.z - was.z) / dt, -30, 30) : 0 })
    }
    return list
  }
  const line = (a, b) => {
    const l = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / 0.4)
    for (let i = 1; i <= n; i++) if (!w.bare(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, 0.2)) return false
    return true
  }
  // Which of his steps is the one next to it, the newest where he went to and fro.
  function beside() {
    let near = -1, least = 7
    steps.forEach((q, i) => {
      const d = hypot(q.x - me.x, q.z - me.z)
      if (d <= least + 0.3) (least = min(d, least)), (near = i)
    })
    return near
  }
  // Where his way comes off the street again; undefined while he is still on it.
  function overThere(near) {
    if (near < 0) return null
    let road = false
    for (let i = near; i < steps.length; i++) {
      if (steps[i].road) road = true
      else if (road && steps[i].free) {
        // One step more, away from the kerb.
        const q = steps[i + 1]?.free ? steps[i + 1] : steps[i]
        return hypot(q.x - me.x, q.z - me.z) < 36 ? q : null
      }
    }
    return road ? undefined : null
  }
  function around(goal) {
    for (const r of [1.6, 3, 4.6])
      for (let i = 0; i < 12; i++) {
        const a = atan2(goal.x - me.x, goal.z - me.z) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5, q = { x: me.x + sin(a) * r, z: me.z + cos(a) * r }
        if (!w.open(q.x, q.z, 0.25) || !w.clear(me.x, me.z, q.x, q.z)) continue
        if (w.clear(q.x, q.z, goal.x, goal.z, 0.3) || steps.some((s) => s.free && hypot(s.x - q.x, s.z - q.z) < 12 && w.clear(q.x, q.z, s.x, s.z, 0.2))) return q
      }
    return null
  }
  function settle(dt) {
    me.stop()
    calm += dt
    const a = atan2(p.x - me.x, p.z - me.z)
    if (me.name === 'stand' && me.speed < 0.05) {
      if (abs(turnTo(me.yaw, a)) > 0.5 && me.facing == null) me.facing = a
      else if (calm > 2.2 && me.settled) me.take('sit')
    }
  }
  function decide(dt) {
    const d = hypot(p.x - me.x, p.z - me.z), walks = p.speed > 0.45, near = 0.95 + me.high * 0.75
    if (across) {
      // On the street there is no turning back, only a little faster.
      const list = traffic(dt)
      if (!me.goal || me.left < 0.5) {
        across = null
        me.bold = false
        shown(null)
      } else me.goal.pace = gapFor(list, me, across, 3) ? 3 : 4.4
      return
    }
    if (!walks && d < near + 0.75) {
      stuck = 0
      state = 'with'
      return settle(dt)
    }
    calm = 0
    const slow = me.pace, pace = called ? clamp(d * 0.4, 2, 4.6) : walks ? clamp(p.speed * (0.8 + d * 0.09), slow, 5.4) : d > 4 ? 2.1 : slow * 1.1
    const slots = []
    if (walks) {
      // Beside him, where he sees it, on its own side first; in a narrow place behind him.
      const s = p.vx / p.speed, c = p.vz / p.speed, on = (me.x - p.x) * c - (me.z - p.z) * s
      if (d < 7) hand = on > 0.5 ? 1 : on < -0.5 ? -1 : hand
      for (const [side, ahead] of [[hand, 0.6], [-hand, 0.6], [0, -1.2 - me.high]]) {
        const x = p.x + c * side * 1.05 + s * ahead, z = p.z - s * side * 1.05 + c * ahead
        // How far it is behind that place, and a point further on to run to.
        const behind = (x - me.x) * s + (z - me.z) * c
        slots.push({ x: x + s * 0.8, z: z + c * 0.8, on: { x: x + s * 4, z: z + c * 4 }, pace: clamp(p.speed + behind * 0.9, 0.35, 5.4) })
      }
    } else slots.push({ x: p.x + ((me.x - p.x) / d) * near, z: p.z + ((me.z - p.z) / d) * near, pace })
    for (const q of slots)
      if (w.clear(me.x, me.z, q.x, q.z, 0, 0.2)) {
        ;(state = 'with'), (stuck = 0), (detour = null)
        // What lies behind them now is of no use any more.
        while (steps.length > 14) steps.shift()
        return to(q.on ?? q, called ? pace : q.pace)
      }
    const slot = slots.at(-1)
    if (detour) {
      if (me.goal && me.left > 0.3 && (detour.time += dt) < 5) return
      detour.time = 0
      detour.way.shift()
      if (detour.way.length) return to(detour.way[0], max(pace, 1.4))
      detour = null
    }
    // In his steps, the furthest that can be reached in a straight line.
    const nearest = beside()
    for (let i = steps.length - 1; i > nearest; i--) {
      const q = steps[i], far = hypot(q.x - me.x, q.z - me.z)
      if (!q.free || far > 20 || far < 0.5 || !w.clear(me.x, me.z, q.x, q.z, 0, 0.2)) continue
      steps.splice(0, i)
      ;(state = 'with'), (stuck = 0)
      return to(q, pace)
    }
    // Over the street, when it is free.
    const q = overThere(nearest), list = traffic(dt)
    if (q !== null) {
      if (state !== 'kerb') (state = 'kerb'), (kerb = 0), (detour = null)
      kerb += dt
      stuck = 0
      if (q) shown(q, kerb > 1)
      if (q && kerb > 0.7 && gapFor(list, me, q, 3) && line(me, q)) {
        across = q
        me.bold = true
        shown(q, false)
        state = 'with'
        steps.splice(0, max(0, steps.indexOf(q)))
        return me.go(q.x, q.z, 3)
      }
      me.stop()
      // It watches the cars.
      let car = null, least = 26
      for (const c of list) if (hypot(c.vx, c.vz) > 1 && hypot(c.x - me.x, c.z - me.z) < least) (least = hypot(c.x - me.x, c.z - me.z)), (car = c)
      me.gaze = car ? { x: car.x, y: me.y + 0.8, z: car.z } : null
      if (kerb > 2.5 && me.name === 'stand' && me.settled) me.take('sit')
      return
    }
    stuck += dt
    if (stuck > 0.6 && (look -= dt) < 0) {
      look = 1.6
      const way = wayRound(w, me, slot, 0.22) ?? (nearest < steps.length - 1 && wayRound(w, me, steps.findLast((s, i) => i > nearest && s.free && hypot(s.x - me.x, s.z - me.z) < 14) ?? me, 0.22))
      const side = way ? null : around(slot)
      detour = way || side ? { way: way || [side], time: 0 } : null
      if (detour) return to(detour.way[0], max(pace, 1.4))
    }
    if (stuck > 6) {
      // Where nobody looks it has found its own way.
      const last = steps.findLast((s) => s.free && hypot(s.x - p.x, s.z - p.z) > 3 && unseen(s.x, s.z))
      if (last && unseen(me.x, me.z)) {
        me.put(last.x, last.z, atan2(p.x - last.x, p.z - last.z))
        stuck = 0
        return
      }
    }
    settle(dt)
  }
  return {
    get state() {
      return state
    },
    get called() {
      return called
    },
    call() {
      called = true
      heard = 0
    },
    stop: () => shown(null),
    step(dt) {
      track()
      const d = hypot(p.x - me.x, p.z - me.z)
      eyes.x = p.x
      eyes.y = p.y + 1.6
      eyes.z = p.z
      // One call lasts a while. If it could not come, he may call again.
      if (called && (d < 5 || (heard += dt) > 20)) called = false
      if (state === 'left') {
        me.gaze = eyes
        me.ears = 1
        me.wag = d < 14 ? 0.5 : 0.12
        me.mood = 0
        if (p.driving || !(called || d < follows.back)) {
          me.stop()
          if (me.name === 'stand' && me.settled && me.speed < 0.05) (calm += dt) > 0.8 && me.take('sit')
          return
        }
        state = 'with'
        calm = stuck = 0
      } else if (!across && !called && (p.driving ? d > 5 : d > (state === 'kerb' ? follows.kerb : stuck > 0.4 || detour ? follows.held : follows.left))) {
        state = 'left'
        shown(null)
        calm = 0
        detour = null
        me.stop()
        return
      }
      if (state !== 'kerb') me.gaze = d < 6 ? eyes : null
      me.ears = 0.5
      me.wag = d < 4 ? 0.75 : 0.35
      me.mood = 0.65
      think += dt
      if (think < 0.22) return
      const past = think
      think = 0
      decide(past)
    },
  }
}
