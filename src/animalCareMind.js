// What a dog or a cat does while somebody is kind to it: it smells the hand, leans into it,
// sits down, or has had enough; it comes to food, eats and says thanks. While one of these
// runs (animal.care), its own mind (dogMind.js, catMind.js) waits.
import { fit, turnTo } from './animalLife.js'
import { at, clamp } from './animalPose.js'
import { mouthOf } from './animalBack.js'
import { wayRound } from './animalWay.js'

const { sin, cos, atan2, hypot, random, min, max, PI, exp } = Math
const some = (a, b) => a + (b - a) * random()
const near = (a, b, speed, dt) => a + (b - a) * (1 - exp(-speed * dt))
const down = (me) => me.name !== 'stand' && me.name !== 'look' && me.name !== 'sniff'
const calm = (me) => {
  me.stop()
  me.facing = null
  me.extra = me.water = me.own = null
  me.pushed = 0
  me.watching = false
}

// c: { man: { x, y, z } his face, hand: { x, y, z }, phase: 'come'|'offer'|'stroke'|'end',
//   k: where the hand is, 0 head to 4 rump, touch: 0 to 1, no(): it does not want to }
export function petted(me, c, { shy = false, choosy = 0 } = {}) {
  const cat = !!me.facts.cat
  let t = 0, since = 0, change = cat ? some(5, 9) : some(3.2, 5.5), lean = 0, back = 0, look = 0, said = false, steps = 0
  calm(me)
  if (me.name === 'sniff' || me.name === 'drink' || me.name === 'over' || me.name === 'rise') me.take('stand')
  if (cat && me.name === 'sit') change = some(1.5, 3)
  me.extra = (p, dt) => {
    const side = c.side, head = c.touch * clamp(1.7 - c.k, 0, 1), rear = c.touch * clamp(1 - Math.abs(c.k - 3.1) * 0.8, 0, 1)
    lean = near(lean, head, 5, dt)
    back = near(back, rear, 6, dt)
    // The head comes up into the hand and over to him.
    p[at.headRoll] -= side * 0.2 * lean
    p[at.headYaw] += side * 0.16 * lean
    p[at.neckYaw] += side * 0.12 * lean
    p[at.neck] -= 0.12 * lean
    p[at.head] -= (cat ? 0.24 : 0.12) * lean
    if (cat && me.name === 'stand') {
      // A cat lifts its back behind the hand.
      p[at.y] += 0.07 * back
      p[at.pitch] += 0.1 * back
      p[at.arch] -= 0.1 * lean
    }
  }
  return (dt) => {
    t += dt
    since += dt
    me.stop()
    me.ears = c.phase === 'stroke' ? -0.32 : 0.35
    if (c.phase === 'come' || c.phase === 'offer') {
      me.gaze = c.phase === 'offer' ? c.hand : c.man
      me.mood = cat ? 0.5 : shy ? -0.3 : 0.4
      me.wag = cat ? 0 : shy ? 0.25 : me.temper === 'friendly' ? 0.9 : 0.5
      me.bliss = 0
      // Asleep it wakes first, on its feet it turns its side to him.
      if ((me.name === 'side' || me.name === 'curl') && me.settled) me.take('lie')
      if (c.phase === 'offer' && choosy && !said && c.time > 0.75) {
        said = true
        if (random() < choosy) c.no()
      }
      return
    }
    // Being stroked.
    me.gaze = null
    me.mood = cat ? 1 : 0.35
    me.wag = cat ? 0 : c.touch * (down(me) ? 0.35 : 0.65)
    me.bliss = near(me.bliss ?? 0, c.touch * (c.k < 1.6 ? 0.75 : 0.45), 3, dt)
    me.pant = cat ? 0 : near(me.pant, t > 4 && me.name !== 'rest' && me.name !== 'side' ? 0.55 : 0, 1.5, dt)
    look -= dt
    if (look < -4.5) look = 1.6
    if (look > 0 && me.name !== 'side') me.gaze = c.man
    if (since > change && me.settled && c.phase === 'stroke') {
      since = 0
      steps++
      change = some(5, 9)
      if (cat) {
        // On its feet it gets most of it; an old friend lies down.
        if (me.name !== 'stand' && steps === 1) me.take('stand', 0.8)
        else if (steps > 1 && random() < 0.5) me.take(random() < 0.5 ? 'sit' : 'loaf')
      } else if (me.name === 'stand') me.take('sit')
      else if (me.name === 'sit') random() < 0.55 ? me.take('lie', 0.8) : 0
      else if (me.name === 'lie' && me.room('side') && random() < 0.6) me.take('side', 0.75)
      else if (me.name === 'lie') me.take('rest', 0.7)
    }
  }
}

// food: { x, y, z, left }: a little heap on the ground. man: his face.
// done(): it has eaten and said thanks. no(): it cannot get there.
// water: a bowl with water stands there instead of the food.
export function fed(me, food, c, { shy = false, water = false, done = () => {}, no = () => {} } = {}) {
  const cat = !!me.facts.cat, posture = cat ? 'drink' : 'sniff'
  let phase = 'notice', t = 0, bite = 0, up = 0, tries = 0, best = 1e9, stuck = 0
  calm(me)
  // The head goes down until the mouth is at the food.
  const low = Float32Array.from(fit(me.body, posture, me.postures))
  let mouth = mouthOf(me, low)
  if (!cat) {
    // Long legs: the chest comes down, the forelegs go forward, the nose stays before the
    // paws, and the neck does the rest.
    for (const [k, v] of [['y', -0.075], ['pitch', 0.3], ['front', 0.2], ['head', -0.42], ['zFL', 0.02], ['zFR', -0.06], ['tail', 0.15]]) low[at[k]] = v
    let a = 0.7, b = 2
    for (let i = 0; i < 12; i++) {
      low[at.neck] = (a + b) / 2
      mouth = mouthOf(me, low)
      mouth.y > (water ? 0.045 : 0.028 * me.high + 0.008) ? (a = low[at.neck]) : (b = low[at.neck])
    }
  }
  let spot = null, way = []
  function choose() {
    const w = me.world, here = atan2(me.x - food.x, me.z - food.z), him = atan2(c.man.x - food.x, c.man.z - food.z)
    for (const turn of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.5, -1.5, 2.1, -2.1, 2.7]) {
      const a = here + turn
      // Never between his knees.
      if (Math.abs(turnTo(him, a)) < (shy ? 1.5 : 1.05)) continue
      const q = { x: food.x + sin(a) * mouth.ahead, z: food.z + cos(a) * mouth.ahead, yaw: a + PI }
      if (w.open(q.x, q.z, 0.12) && w.clear(me.x, me.z, q.x, q.z, 0.1, 0.16)) return (way = [q]), q
    }
    // Something stands between them, a bench say: round it.
    for (const turn of [him - here + PI, him - here + 2, him - here - 2, him - here + 1.3, him - here - 1.3]) {
      const a = here + turn, q = { x: food.x + sin(a) * mouth.ahead, z: food.z + cos(a) * mouth.ahead, yaw: a + PI }
      if (!w.open(q.x, q.z, 0.12)) continue
      const round = wayRound(w, me, q, 0.18)
      if (round) return (way = round), q
    }
    return null
  }
  const walk = (pace) => me.go(way[0].x, way[0].z, pace)
  const chew = (p, dt) => {
    const head = me.weight * (phase === 'eat' ? 1 : 0.4)
    bite += dt * (water ? 17 : cat ? 9 : 11)
    p[at.jaw] += head * ((water ? 0.14 : 0.1) + 0.1 * sin(bite))
    if (!water) p[at.neckYaw] += head * 0.07 * sin(bite * 0.13)
    p[at.head] += head * (water ? 0.02 * sin(bite) : 0.035 * sin(bite * 0.5))
  }
  return (dt) => {
    t += dt
    if (phase === 'notice') {
      me.gaze = food
      me.ears = 1
      me.wag = cat ? 0 : 0.5
      me.mood = 0.4
      if ((me.name === 'side' || me.name === 'curl') && me.settled) me.take('lie')
      if (t < (shy ? 1.7 : 0.8) || !c.ready()) return
      spot = choose()
      if (!spot) {
        if (++tries > 3) return no()
        t = 0
        return
      }
      phase = 'come'
      t = 0
      walk((shy ? 0.6 : 1.15) * me.pace)
    } else if (phase === 'come') {
      me.gaze = food
      me.wag = cat ? 0 : shy ? 0.2 : 0.7
      me.mood = shy ? -0.3 : 0.5
      me.ears = shy ? 0.1 : 0.7
      const d = hypot(spot.x - me.x, spot.z - me.z)
      if (d < best - 0.05) (best = d), (stuck = 0)
      else stuck += dt
      if (!me.goal && me.standing) {
        if (way.length > 1 && hypot(way[0].x - me.x, way[0].z - me.z) < 0.5) return way.shift(), (best = 1e9), walk((shy ? 0.6 : 1.15) * me.pace)
        if (d > 0.22 && tries < 4) {
          tries++
          return walk(0.5)
        }
        me.facing = spot.yaw
        phase = 'turn'
        t = 0
      } else if (stuck > 5) {
        spot = choose()
        if (!spot || ++tries > 3) return no()
        best = 1e9
        stuck = 0
        walk(me.pace)
      }
    } else if (phase === 'turn') {
      // The last centimetres, so that the mouth is over the heap.
      const k = min(1, dt * 3)
      me.x += (spot.x - me.x) * k
      me.z += (spot.z - me.z) * k
      if ((me.facing == null && t > 0.3) || t > 2) {
        phase = 'eat'
        t = 0
        me.gaze = null
        me.own = { [posture]: low }
        me.take(posture)
        me.extra = chew
      }
    } else if (phase === 'eat') {
      me.gaze = null
      me.ears = 0
      me.wag = cat ? 0 : me.name === posture && me.settled ? 0.35 : 0.9
      me.mood = cat ? 0.2 : 0.3
      if (me.name === posture && me.settled) {
        food.left = max(0, food.left - dt / (water ? 9 : cat ? 8.5 : 6.5))
        if (food.left <= 0) {
          phase = 'thanks'
          t = 0
          me.take('stand')
        } else if (up < 1 && food.left < 0.55) {
          // Once it looks up at him, still chewing.
          up = 1
          me.take('look')
          t = 0
        }
      } else if (me.name === 'look') {
        me.gaze = c.man
        if (t > 1.9) me.take(posture)
      }
    } else if (phase === 'thanks') {
      me.gaze = c.man
      me.wag = cat ? 0 : 1
      me.mood = 1
      me.ears = 0.4
      if (t > 2.2) {
        me.own = me.extra = null
        phase = 'done'
        done()
      }
    }
  }
}
