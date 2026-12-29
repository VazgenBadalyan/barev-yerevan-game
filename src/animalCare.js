// Petting and feeding the dogs and cats of the street. Near one of them the prompt offers
// it (E strokes, F feeds, on a phone two buttons). Aram walks up, goes down on one knee and
// lets it smell his hand first. An animal that got food knows him for a while.
import './animalCare.css'
import * as T from 'three'
import { clamp, damp, PI } from './engine.js'
import { el, key, toast } from './hud.js'
import { along, backOf, headOf, mouthOf } from './animalBack.js'
import { fed, petted } from './animalCareMind.js'
import { carePose } from './animalCarePose.js'
import { careThings } from './animalCareThings.js'
import { careSound } from './animalCareSound.js'
import { turnTo } from './animalLife.js'
import { callIt, mayFeed, mayPet, reach } from './animalRules.js'

const { sin, cos, atan2, hypot, max, min, abs, random } = Math
const smooth = (t) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t))
// blocked(x, z, r, y): walls and things, walls(x, z): the same for his own body
export function animalCare({ animals, player, camera, pos: p, blocked, walls }) {
  const world = animals.world, pose = carePose(player), things = careThings(), sound = careSound()
  const more = document.createElement('div')
  more.id = 'careMore'
  more.role = 'button'
  more.dataset.code = 'KeyF'
  el('prompt').after(more)
  more.onpointerdown = () => care.feed()
  more.onclick = (e) => e.detail === 0 && care.feed()
  // task: null, or { kind: 'pet'|'feed', me, step, t, ... }
  let task = null, weight = 0, time = 0, check = 0, pick = null, plate = null, label = '', still = 0, yaw0 = null, view = 0
  const line = [], hand = { at: new T.Vector3(), normal: new T.Vector3(0, 1, 0), along: new T.Vector3(), weight: 0, curl: 0.12 }
  const rest = { at: new T.Vector3(), normal: new T.Vector3(0, 1, 0), along: null, weight: 0, curl: 0.35 }
  const shoulder = new T.Vector3(), face = new T.Vector3(), head = new T.Vector3(), spotFace = { x: 0, y: 0, z: 0 }
  const food = { x: 0, y: 0, z: 0, left: 0 }
  let pouring = 0, deep = 0.3, lean = 0.5
  const contact = { man: spotFace, hand: hand.at, phase: 'come', k: 0, touch: 0, side: 1, time: 0, no: () => refuse() }

  function nearest() {
    let pet = null, feed = null, a0 = reach.pet, b0 = reach.feed
    const s = sin(player.group.rotation.y), c = cos(player.group.rotation.y)
    for (const a of animals.awake.values()) {
      if (!a.beast.seen) continue
      const dx = a.x - p.x, dz = a.z - p.z, d = hypot(dx, dz)
      if (d > reach.feed || abs(a.y - p.y) > 0.8) continue
      // What is before him counts as nearer.
      const seems = d - (d > 0.3 ? ((dx * s + dz * c) / d) * 0.35 : 0) + 0.2
      if (d < reach.pet && seems < a0 && mayPet(a, time)) (pet = a), (a0 = seems)
      if (seems < b0 && mayFeed(a)) (feed = a), (b0 = seems)
    }
    // Both buttons speak of the same animal where that is possible.
    if (pet && mayFeed(pet)) feed = pet
    return { pet, feed }
  }
  const mayStand = (x, z) => !walls(x, z) && !blocked(x, z, 0.26, p.y + 0.4) && abs(world.ground(x, z) - p.y) < 0.35
  // Beside its shoulder, on the side where he already is, or before its head.
  function spotBeside(a) {
    const s = sin(a.yaw), c = cos(a.yaw), wide = 0.41 + 0.3 * a.high + (a.name === 'side' ? 0.16 : 0), list = []
    for (const side of [1, -1])
      for (const ahead of [0.35, 0.1, 0.65, -0.2]) {
        const f = ahead * a.high
        list.push({ x: a.x + s * f + c * side * wide, z: a.z + c * f - s * side * wide, side })
      }
    const front = mouthOf(a, a.beast.numbers).ahead + 0.42
    for (const turn of [0, 0.5, -0.5]) list.push({ x: a.x + sin(a.yaw + turn) * front, z: a.z + cos(a.yaw + turn) * front, side: 0 })
    let best = null, least = 3.6
    for (const [i, q] of list.entries()) {
      const d = hypot(q.x - p.x, q.z - p.z)
      // Not across its back.
      let through = 0
      for (let k = 1; k < 8; k++) {
        const x = p.x + ((q.x - p.x) * k) / 8, z = p.z + ((q.z - p.z) * k) / 8
        const u = clamp((x - a.x) * s + (z - a.z) * c, -a.high, a.high * 1.1)
        if (hypot(x - a.x - s * u, z - a.z - c * u) < min(0.3, wide * 0.7)) through = 2
      }
      const cost = d + through + (q.side ? 0 : 0.45) + (i % 4) * 0.05
      if (cost < least && mayStand(q.x, q.z)) (least = cost), (best = q)
    }
    return best
  }
  function begin(kind, me) {
    // held: he was still walking when he began. That is no wish to leave again.
    const next = { kind, me, step: 'go', t: 0, long: 0, k: 0, strokes: 0, set: 0, held: true }
    if (kind === 'pet') {
      next.spot = spotBeside(me)
      if (!next.spot) return false
      contact.phase = 'come'
      contact.touch = contact.time = 0
      contact.k = 0
      const cat = me.facts.cat
      me.care = petted(me, contact, { shy: me.temper === 'shy' || me.temper === 'wary', choosy: cat && !me.loved ? (me.temper === 'tame' ? 0.25 : 0.4) : 0 })
    } else {
      // The heap comes between the two, an arm's length before him.
      const d = hypot(me.x - p.x, me.z - p.z), a = atan2(me.x - p.x, me.z - p.z), far = 0.62
      let place = null
      for (const turn of d < 1.35 + me.high * 0.6 ? [0.95, -0.95, 1.4, -1.4, 0.5, -0.5, 0] : [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]) {
        const q = { x: p.x + sin(a + turn) * far, z: p.z + cos(a + turn) * far, turn }
        if (!world.open(q.x, q.z, 0.12) || abs(world.ground(q.x, q.z) - p.y) > 0.2) continue
        // Not onto its paws.
        const u = clamp((q.x - me.x) * sin(me.yaw) + (q.z - me.z) * cos(me.yaw), -me.high, me.high)
        if (hypot(q.x - me.x - sin(me.yaw) * u, q.z - me.z - cos(me.yaw) * u) < 0.2 + me.high * 0.35) continue
        place = q
        break
      }
      if (!place) return false
      next.yaw = a + place.turn
      next.spot = { x: p.x, z: p.z }
      food.x = place.x
      food.z = place.z
      food.y = world.ground(place.x, place.z)
      food.left = 1
      pouring = 0
      const shy = me.temper === 'shy' || me.temper === 'wary'
      me.care = fed(me, food, { man: spotFace, ready: () => pouring >= 1 }, {
        shy: shy && !me.known,
        water: kind === 'water',
        done: () => thanks(me),
        no: () => {
          toast(kind === 'water' ? 'No way to the bowl from there. Try more open ground.' : 'No way to the food from there. Try more open ground.', 3)
          free(me)
          if (task?.me === me) task.step = 'up'
        },
      })
    }
    task = next
    still = 0
    yaw0 = null
    return true
  }
  function free(me) {
    if (!me?.care) return
    me.care = me.extra = me.own = null
    me.bliss = me.pant = 0
    me.gaze = null
    if (me.name === 'drink' || me.name === 'look') me.take('stand')
    me.doing = me.facts.cat ? 'rest' : 'watch'
    me.time = 1.5 + random() * 2
    me.bored = 0
    me.close = 9
  }
  function thanks(me) {
    me.plan.known = world.time + reach.known
    const water = (task?.me === me ? task : plate)?.kind === 'water'
    if (!water) me.full = world.time + 60
    me.loved = true
    free(me)
    if (task?.me === me && task.kind !== 'pet') task.fed = true
    water ? care.onWater?.(me) : care.onFed?.(me)
  }
  // Cats choose their friends.
  function refuse() {
    if (!task || task.kind !== 'pet') return
    const me = task.me
    free(me)
    me.sulks = time + 70
    me.leave?.(p.x, p.z)
    toast('Not now. Cats choose their friends.', 2.6)
    task.step = 'up'
  }
  function finish() {
    if (!task) return
    const { me, kind } = task
    if (kind === 'pet' && me.care) {
      free(me)
      me.loved = true
      me.plan.known = max(me.plan.known ?? 0, world.time + 150)
      care.onPet?.(me)
    }
    if (kind === 'pet') contact.phase = 'end'
    if (task.step !== 'up') (task.step = 'up'), (task.t = 0)
  }
  const eyes = () => {
    player.named.Head.updateWorldMatrix(true, false)
    face.setFromMatrixPosition(player.named.Head.matrixWorld)
    spotFace.x = face.x
    spotFace.y = face.y + 0.1
    spotFace.z = face.z
  }

  const care = {
    onFed: null,
    onWater: null,
    onPet: null,
    // An animal worth watching: one sees it and him from the side while he stands still.
    show: null,
    // Would this one take food from him now?
    near: (me) => me.beast.seen && mayFeed(me) && hypot(me.x - p.x, me.z - p.z) < reach.feed && abs(me.y - p.y) < 0.8,
    get busy() {
      return !!task || weight > 0
    },
    get task() {
      return task
    },
    get weight() {
      return weight
    },
    state: { hand, contact, food },
    things,
    // Before he walks: where to, or nothing. u, v: what the player presses.
    step(dt, u, v, yaw, clear = true) {
      time += dt
      check -= dt
      world.tending = task?.me ?? null
      if (!task) {
        if (weight > 0) weight = max(0, weight - dt / 0.6)
        if (plate) eaten(dt)
        return weight > 0.3 ? { u: 0, v: 0 } : null
      }
      const me = task.me, pressed = hypot(u, v) > 0.25
      task.t += dt
      task.long += dt
      if (!animals.awake.has(me.plan) || !clear) return stop()
      if (!pressed || task.long > 0.9) task.held = false
      if (pressed && !task.held) {
        still += dt
        if (still > 0.12) finish()
      }
      if (task.step === 'go') {
        const dx = task.spot.x - p.x, dz = task.spot.z - p.z, d = hypot(dx, dz)
        const aim = task.kind !== 'pet' ? task.yaw : atan2(me.x + sin(me.yaw) * me.high * 0.5 - p.x, me.z + cos(me.yaw) * me.high * 0.5 - p.z)
        if (d > 0.05 && task.t < 4.2) {
          weight = max(0, weight - dt / 0.5)
          const go = min(1.35, 0.35 + d * 2.2) / 3.86, x = (dx / d) * go, z = (dz / d) * go
          return weight > 0.4 ? { u: 0, v: 0 } : { u: x * cos(yaw) + z * sin(yaw), v: x * sin(yaw) - z * cos(yaw) }
        }
        if (d > 0.3 && task.kind === 'pet') return stop()
        const off = turnTo(player.group.rotation.y, aim)
        player.group.rotation.y += clamp(off * (1 - Math.exp(-dt * 7)), -dt * 4, dt * 4)
        if (abs(off) < 0.12) (task.step = 'down'), (task.t = 0)
      } else if (task.step === 'down') {
        weight = min(1, weight + dt / 0.85)
        if (weight >= 1) (task.step = 'do'), (task.t = 0)
      } else if (task.step === 'up') {
        weight = max(0, weight - dt / 0.75)
        if (task.kind === 'pet') free(me)
        if (weight <= 0) {
          // What he has begun to pour lies there and is eaten without him. Otherwise there
          // is no food, and nothing to wait for.
          if (task.kind !== 'pet' && me.care && pouring > 0) (plate = { me, t: 0, kind: task.kind }), (pouring = 1)
          else if (task.kind !== 'pet' && me.care) free(me), things.clear(), (food.left = 0)
          else if (task.kind === 'water') things.bowl(null)
          task = null
          hand.weight = rest.weight = 0
          things.hold(null, false)
        }
      } else if (task.kind === 'pet') {
        if (task.long > 26) finish()
      } else if ((task.fed && task.t > 3.4) || task.long > 45) finish()
      if (task?.fed && !task.told) (task.told = true), (task.t = 0)
      return { u: 0, v: 0 }
    },
    // One line for the prompt: E. The other one, F, is a button of its own.
    offer(prompt, free) {
      if (check <= 0) {
        check = 0.12
        pick = nearest()
      }
      let mine = '', other = ''
      if (task) {
        const me = task.me
        prompt = ''
        if (task.kind !== 'pet' && task.fed && mayPet(me, time)) mine = 'Pet ' + callIt(me)
        else if (task.step === 'do') mine = 'Stand up'
      } else if (free && weight <= 0) {
        const slow = hypot(world.player.vx, world.player.vz) < 5
        if (slow && pick.pet) mine = 'Pet ' + callIt(pick.pet)
        if (slow && pick.feed && !plate) other = 'Feed ' + callIt(pick.feed)
        if (care.quest) [mine, other] = care.quest(mine, other, pick) ?? [mine, other]
      }
      const said = prompt || mine
      label = prompt ? '' : mine
      if (more.dataset.text !== other) {
        more.dataset.text = other
        more.innerHTML = other ? key('F', other) : ''
      }
      more.classList.toggle('alone', !said)
      return said
    },
    // Is what the prompt says ours? Then E does it.
    takes: (text) => !!label && text === label,
    press() {
      if (care.pressed?.(label)) return
      if (label === 'Stand up') return finish()
      if (!label.startsWith('Pet ')) return
      const me = task?.fed ? task.me : pick?.pet
      if (!me) return
      if (task) (task = null), things.hold(null, false), things.bowl(null)
      if (!begin('pet', me)) toast('No room to kneel down here', 2.2)
    },
    // F. Returns whether it was for an animal.
    feed() {
      const other = more.dataset.text
      if (!other || el('hud').classList.contains('focused')) return false
      if (care.pressed?.(other)) return true
      if (!other.startsWith('Feed ') || !pick?.feed) return false
      if (!begin('feed', pick.feed)) toast('Not enough room for food here', 2.2)
      return true
    },
    begin,
    free,
    stop,
    // After his own pose of this picture is there.
    pose(dt, lens = null, yaw = 0) {
      if (weight <= 0 && !task) {
        pose.rest()
        if (view > 0 || care.show) look(dt, lens, yaw)
        return
      }
      eyes()
      const me = task?.me ?? null, w = smooth(weight)
      let gaze = me ? headOf(me, head) : null
      if (task?.kind === 'pet') stroke(dt, me)
      else if (task?.kind === 'feed') pourOut(dt)
      else if (task) serve(dt)
      else hand.weight = damp(hand.weight, 0, 9, dt)
      // The other hand goes to his knee.
      rest.weight = smooth((weight - 0.45) / 0.55)
      if (task && task.kind !== 'pet' && pouring > 0 && food.left > 0 && !task.fed) gaze = me.name === 'drink' ? head : task.t < 2.2 ? food : head
      // Bend until the hand gets there without a stretched arm.
      if (hand.weight > 0.05 && weight > 0.5) {
        pose.shoulder(-1, shoulder)
        const d = shoulder.distanceTo(hand.at), want = pose.reach() * 0.86
        lean = clamp(lean + clamp(d - want, -0.25, 0.25) * dt * 6, 0.12, 1.15)
        deep = damp(deep, clamp((0.52 - (hand.at.y - p.y)) / 0.4, 0, 1), 3, dt)
      } else lean = damp(lean, 0.42, 3, dt)
      pose.apply({ weight, deep, lean, onKnee: rest, right: hand, face: gaze, smile: 0.62 * w, dt })
      sound.breath(dt, task?.kind === 'pet' && contact.phase === 'stroke' ? me : null, contact.touch, camera)
      look(dt, lens, yaw)
    },
  }
  function stop() {
    if (task?.kind === 'pet') free(task.me)
    if (task && task.kind !== 'pet' && task.me.care) free(task.me)
    if (task) things.clear()
    task = plate = null
    food.left = 0
    hand.weight = rest.weight = 0
    return null
  }
  // He is up again while it still eats.
  function eaten(dt) {
    plate.t += dt
    if (plate.kind !== 'water') things.pour(food, null, 1, food.left)
    eyes()
    if (!plate.me.care || plate.t > 40 || hypot(plate.me.x - p.x, plate.me.z - p.z) > 45) {
      if (plate.me.care) free(plate.me)
      things.clear()
      plate = null
    }
  }
  const nose = { x: 0, y: 0, z: 0 }, goal = new T.Vector3(), goalN = new T.Vector3(), way = { x: 0, y: 0, z: 0 }, wayN = { x: 0, y: 1, z: 0 }
  function stroke(dt, me) {
    backOf(me, p, line)
    const s = sin(me.yaw), c = cos(me.yaw)
    contact.side = (p.x - me.x) * c - (p.z - me.z) * s > 0 ? 1 : -1
    const up = task.step === 'do'
    if (up && contact.phase === 'come') (contact.phase = 'offer'), (contact.time = 0)
    if (contact.phase === 'offer' || contact.phase === 'come') {
      // Low and open before its nose: let it smell first.
      const m = mouthOf(me, me.beast.numbers)
      nose.x = me.x + s * m.ahead + c * m.x
      nose.z = me.z + c * m.ahead - s * m.x
      nose.y = me.y + m.y
      const d = hypot(p.x - nose.x, p.z - nose.z) || 1, back = 0.1 + 0.05 * me.high
      goal.set(nose.x + ((p.x - nose.x) / d) * back, max(p.y + 0.12, nose.y - 0.03), nose.z + ((p.z - nose.z) / d) * back)
      goalN.set(0, 1, 0)
      hand.weight = damp(hand.weight, up || weight > 0.6 ? 1 : 0, 5, dt)
      if (up) contact.time += dt
      if (contact.phase === 'offer' && contact.time > (me.known || me.loved ? 0.9 : 1.5) && me.settled) {
        contact.phase = 'stroke'
        contact.time = 0
        task.k = 0
      }
      contact.touch = 0
    } else if (contact.phase === 'stroke') {
      contact.time += dt
      const cat = me.facts.cat, flat = me.name === 'side'
      // Down along the back, up in the air, forward again. Every third time he stays at the ears.
      const n = task.strokes % 3, ears = n === 1 && !flat, from = flat ? 1.5 : 0.05, to = flat ? 3 : cat ? 3.9 : n === 0 ? 2.1 : 3.3
      const long = ears ? 2.3 : 0.75 + (to - from) * 0.42, air = 0.62
      task.k += dt
      let k, high
      if (task.k < long) {
        const t = task.k / long
        k = ears ? 0.14 + 0.16 * sin(task.k * 7.5) * smooth(t * 5) * smooth((1 - t) * 5) : from + (to - from) * smooth(t)
        high = 0
      } else {
        const t = (task.k - long) / air
        k = (ears ? 0.14 : to) + (0.05 - (ears ? 0.14 : to)) * smooth(t)
        high = sin(min(1, t) * PI) * 0.07
        if (t >= 1) (task.k = 0), task.strokes++
      }
      // No further than his arm goes.
      pose.shoulder(-1, shoulder)
      const far = pose.reach() + 0.1
      for (let i = 0; i < 12; i++) {
        along(line, k, way, wayN)
        if (hypot(way.x - shoulder.x, way.y - shoulder.y, way.z - shoulder.z) < far || k < 0.4) break
        k -= 0.22
      }
      if (!me.settled) high = max(high, 0.05)
      contact.k = k
      contact.touch = damp(contact.touch, high < 0.012 ? 1 : 0, 9, dt)
      goal.set(way.x + wayN.x * high, way.y + wayN.y * high, way.z + wayN.z * high)
      goalN.set(wayN.x, wayN.y, wayN.z)
      hand.along.set(-s, 0, -c)
      hand.weight = damp(hand.weight, 1, 6, dt)
    } else {
      hand.weight = damp(hand.weight, 0, 7, dt)
      contact.touch = damp(contact.touch, 0, 9, dt)
      return
    }
    // The hand moves like a hand, but on the fur it stays on the fur.
    const fast = contact.phase === 'stroke' && contact.time > 0.5 ? 26 : 7
    if (hand.weight < 0.06) (hand.at.copy(goal), hand.normal.copy(goalN))
    hand.at.lerp(goal, 1 - Math.exp(-dt * fast))
    hand.normal.lerp(goalN, 1 - Math.exp(-dt * min(fast, 12))).normalize()
    hand.curl = contact.phase === 'stroke' ? (contact.k < 0.5 ? 0.3 + 0.12 * sin(time * 9) : 0.13) : 0.08
  }
  const tipAt = new T.Vector3()
  function pourOut(dt) {
    const s = sin(player.group.rotation.y), c = cos(player.group.rotation.y), t = task.step === 'do' ? task.t : 0
    const holding = !task.fed && pouring < 1 && weight > 0.02
    things.hold(player.named.Hand_R, holding && task.step !== 'up', -0.25 - 1.9 * smooth((t - 0.15) / 0.5))
    if (task.step === 'do' && pouring < 1) pouring = min(1, max(0, (t - 0.55) / 1.5))
    const out = task.step === 'up' || (pouring >= 1 && t > 2.4)
    goal.set(food.x - s * 0.07, food.y + 0.3 - 0.05 * smooth(t / 0.6), food.z - c * 0.07)
    if (!out) {
      hand.weight = damp(hand.weight, weight > 0.35 ? 1 : 0, 6, dt)
      if (hand.weight < 0.06) hand.at.copy(goal)
      hand.at.lerp(goal, 1 - Math.exp(-dt * 7))
      hand.at.y += 0.004 * sin(time * 21) * (pouring > 0 && pouring < 1 ? 1 : 0)
      // The bag in his fist: the palm looks to the side.
      hand.normal.set(-c, 0.15, s).normalize()
      hand.along.set(s, 0, c)
      hand.curl = 0.62
    } else hand.weight = damp(hand.weight, 0, 4, dt)
    things.pour(food, holding ? things.mouthOfBag(tipAt) : null, pouring, food.left)
    if (pouring > 0 && pouring < 1) sound.pour(dt)
  }

  // The bowl with water: he sets it down, and takes it back when the animal has had enough.
  function serve(dt) {
    const s = sin(player.group.rotation.y), c = cos(player.group.rotation.y), take = task.fed && (task.t > 1.5 || task.step === 'up')
    if (!take && weight > 0.45 && task.step !== 'up') task.set = min(1, task.set + dt / 1.1)
    else if (take && hand.weight > 0.8) task.set = max(0, task.set - dt / 0.9)
    pouring = task.set
    const lift = 0.34 * (1 - smooth(task.set)), hold = take || (task.set < 1 && task.step !== 'up')
    goal.set(food.x - s * 0.095, food.y + 0.055 + lift, food.z - c * 0.095)
    if (hand.weight < 0.06) hand.at.copy(goal)
    hand.at.lerp(goal, 1 - Math.exp(-dt * 12))
    hand.weight = damp(hand.weight, hold ? 1 : 0, hold ? 7 : 4, dt)
    // Four fingers under the rim, the thumb on it.
    hand.normal.set(s * 0.75, 0.35, c * 0.75).normalize()
    hand.along.set(s, 0, c)
    hand.curl = 0.5
    const there = task.set >= 1 || !hold
    things.bowl(weight > 0.4 || there ? { x: there ? food.x : hand.at.x + s * 0.095, y: there ? food.y : hand.at.y - 0.055, z: there ? food.z : hand.at.z + c * 0.095 } : null)
    if (task.step === 'up' && task.fed && weight < 0.45) things.bowl(null)
  }

  // From the side, near enough to see the hand on the fur. Dragging still turns the view.
  const spot = new T.Vector3(), mid = new T.Vector3(), aimAt = new T.Vector3(), turn = new T.Quaternion(), keep = new T.Vector3()
  let stood = null
  const free3 = (x, y, z) => !blocked(x, z, 0.16, y) && y > world.ground(x, z) + 0.25
  // Nothing solid between the lens and what one wants to see. The last hand's breadth does not
  // count: a mouth at the water is always close to the stone.
  function sees(x, y, z, t, posts = false) {
    const dx = t.x - x, dy = t.y - y, dz = t.z - z, l = hypot(dx, dy, dz)
    for (let q = 0.3; q < l - 0.26; q += 0.14) {
      const u = x + (dx * q) / l, v = z + (dz * q) / l
      if (blocked(u, v, 0.05, y + (dy * q) / l) || (posts && walls(u, v))) return false
    }
    return true
  }
  // What the picture is about: the mouth (at the water, the food or the hand), the animal, he,
  // and the middle, or a tree stands there.
  const goals = [{ x: 0, y: 0, z: 0, much: 4 }, { x: 0, y: 0, z: 0, much: 1.5 }, { x: 0, y: 0, z: 0, much: 1.5 }, { x: 0, y: 0, z: 0, much: 2.5 }]
  function aim(me, seen) {
    const [mouth, body, man, middle] = goals, put = (q, x, y, z) => ((q.x = x), (q.y = y), (q.z = z))
    put(man, p.x, p.y + (seen ? 1.5 : 0.95), p.z)
    put(middle, mid.x, mid.y, mid.z)
    if (seen && me.water) {
      put(mouth, me.water.x + sin(me.water.yaw) * me.high * 0.9, me.water.y + 0.1, me.water.z + cos(me.water.yaw) * me.high * 0.9)
      put(body, me.water.x, me.y + me.high * 0.8, me.water.z)
      return me.water.yaw
    }
    if (seen || task.kind === 'pet') {
      put(mouth, me.x + sin(me.yaw) * me.high * 0.8, me.y + me.high, me.z + cos(me.yaw) * me.high * 0.8)
      put(body, me.x, me.y + me.high * 0.6, me.z)
      return me.yaw
    }
    // It will stand on the other side of the food.
    const a = atan2(food.x - p.x, food.z - p.z)
    put(mouth, food.x, food.y + 0.14, food.z)
    put(body, food.x + sin(a) * 0.55, food.y + me.high * 0.8, food.z + cos(a) * 0.55)
    return a + PI
  }
  // Does q (so wide) stand between the lens and t, seen from above?
  const before = (q, t, x, z, wide) => {
    const dx = t.x - x, dz = t.z - z, l = hypot(dx, dz) || 1, u = ((q.x - x) * dx + (q.z - z) * dz) / l
    return u > 0 && u < l - 0.08 && abs((q.x - x) * dz - (q.z - z) * dx) / l < wide
  }
  let checked = 0, hidden = 0
  const far = (me, seen) => (seen ? 2.1 + 0.5 * hypot(seen.x - p.x, seen.z - p.z) : me && me.high < 0.3 ? 1.75 : 2.1)
  function look(dt, lens, yaw) {
    if (!lens) return
    const seen = !task && care.show, on = task ? task.step !== 'up' && task.step !== 'go' : !!seen
    if (seen) {
      // He turns to it.
      const off = turnTo(player.group.rotation.y, atan2(seen.x - p.x, seen.z - p.z))
      if (abs(off) > 0.12) player.group.rotation.y += clamp(off * (1 - Math.exp(-dt * 5)), -dt * 3, dt * 3)
    }
    view = clamp(view + (on ? dt / 1.1 : -dt / 0.8), 0, 1)
    if (view <= 0) return void (stood = null)
    const me = task?.me ?? seen
    if (me) {
      const a = task && task.kind !== 'pet' ? food : me
      mid.set((p.x + a.x) / 2, p.y + (seen ? 0.92 : 0.3 + 0.16 * (me.high > 0.35 ? 1 : 0)), (p.z + a.z) / 2)
      // Something came between: another side.
      if (stood && on && stood.on && (checked += dt) > 0.4) {
        checked = 0
        aim(me, seen)
        const { x, y, z } = lens.position
        hidden = view > 0.95 && !sees(x, y, z, goals[0]) ? hidden + 1 : 0
      }
      if (!stood || on && !stood.on || hidden > 2) {
        // Which side is free, and shows both faces.
        const faces = aim(me, seen), was = hidden > 2 ? stood : null
        hidden = 0
        const to = atan2(a.x - p.x, a.z - p.z), here = atan2(lens.position.x - mid.x, lens.position.z - mid.z)
        let best = null, most = -9
        for (const rise of [0.16, 0.36])
          for (let i = 0; i < 20; i++) {
            const w = (i * PI) / 10
            // The stone of a fountain may stand in the middle: what counts is the room at the end.
            let room = 0
            for (const d of seen ? [1.4, 2, 2.6, 3.2, 3.8] : [1.1, 1.5, 1.9, 2.3, 2.7]) {
              if (!free3(mid.x + sin(w) * d, mid.y + 0.25 + d * rise, mid.z + cos(w) * d)) { if (room) break; else continue }
              room = d
            }
            if (!room) continue
            const d = min(room, far(me, seen)), x = mid.x + sin(w) * d, y = mid.y + 0.25 + d * rise, z = mid.z + cos(w) * d
            let score = min(room, seen ? 3 : 2.3) * 0.9 + abs(sin(w - to)) * 1.8 + 0.25 * cos(w - to) + 0.35 * cos(w - here) - (rise > 0.2 ? 0.5 : 0)
            // One sees a face from the side or from before, not over its back.
            score += seen?.water ? abs(sin(w - faces)) * 0.9 : 0.4 * cos(w - faces)
            if (score + 9.5 <= most) continue
            for (const g of goals) if (sees(x, y, z, g, g === goals[3])) score += g.much
            // He must not stand before the animal, and it must not hide its own mouth.
            if (before(p, goals[0], x, z, 0.36)) score -= 4
            if (before(p, goals[1], x, z, 0.34)) score -= 2.5
            if (before(goals[1], goals[0], x, z, 0.2)) score -= 3
            if (score > most) (most = score), (best = { w, room, rise })
          }
        stood = best ? { ...best, on, a: was?.a ?? best.w, up: was?.up ?? best.rise } : null
        if (!was) (yaw0 = yaw), aimAt.copy(mid)
      }
    }
    if (!stood) return void (view = max(0, view - dt * 3))
    const swing = 1 - Math.exp(-dt * 2.2)
    stood.a += turnTo(stood.a, stood.w) * swing
    stood.up += (stood.rise - stood.up) * swing
    const w = stood.a - (yaw - (yaw0 ?? yaw)), rise = stood.up
    let d = min(stood.room, far(me, seen))
    for (let i = 0; i < 7 && !free3(mid.x + sin(w) * d, mid.y + 0.25 + d * rise, mid.z + cos(w) * d); i++) d -= 0.32
    aimAt.lerp(mid, 1 - Math.exp(-dt * 4))
    spot.set(aimAt.x + sin(w) * d, aimAt.y + 0.25 + d * rise, aimAt.z + cos(w) * d)
    const k = smooth(view)
    keep.copy(lens.position)
    turn.copy(lens.quaternion)
    lens.position.lerp(spot, k)
    const own = lens.position.clone()
    lens.position.copy(spot)
    lens.lookAt(aimAt)
    lens.quaternion.slerpQuaternions(turn, lens.quaternion.clone(), k)
    lens.position.copy(own)
    lens.updateMatrixWorld()
    if (k > 0.25) player.obj.visible = true
  }
  return care
}
