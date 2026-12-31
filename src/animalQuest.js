// "Water for a friend": find a street dog, win its trust with some food and walk with it to
// the nearest pulpulak it can reach over pavements (animalQuestPlan.json, made by
// tools/animals/quest.mjs). It follows at its own pace, waits at the kerb until the road is
// free, and sits down when it is left behind.
import * as T from 'three'
import dogs from './animalQuestPlan.json' with { type: 'json' }
import { nearestTap, taps } from './invitations.js'
import { tapName } from './pulpulakTrail.js'
import { walkingLeg } from './driveRoute.js'
import { turnTo } from './animalLife.js'
import { follower } from './animalFollow.js'
import { nextDog, starsFor } from './animalRules.js'

const { atan2, hypot, max, min } = Math
const id = 'paws', steps = ['find', 'food', 'lead', 'drink']
// This near he walks to the dog, from further away he arrives in its street.
const walkable = 320

// game: { animals, care, camera, nav, guide, travel(place), here(): is he in the
//   streets, leaveStory(), cars(): [{ pos }], call(name): he calls it, toast(text, s),
//   changed(): the goal is another one, win(stars): → is it the first time,
//   elsewhere(): another adventure has begun, missing(): no animals will come }
export function animalQuest(game) {
  const { animals, care, camera, nav, guide } = game, world = animals.world, p = world.player
  const helped = new Set(), mark = new T.Vector3()
  let at = null // { q, name, tap, stage, me, walk: follower, left: how often left behind }

  const needsRide = q => !game.here() || hypot(q.x - p.x, q.z - p.z) > walkable
  const paused = () => !!nav.destination && !nav.destination.paws
  const find = () => {
    for (const [plan, me] of animals.awake) if (plan.name?.en === at.name) return me
    return null
  }
  // Is he at the fountain himself?
  const atWater = () => hypot(at.tap.x - p.x, at.tap.z - p.z) < (at.tap.seven ? 5 : 4.2)
  const home = () => ({ x: at.q.way[0][0], z: at.q.way[0][1] })
  // From the place where he arrives round the corner to the dog.
  function seek() {
    const walk = at.q.come.map(([x, z]) => ({ x, z }))
    nav.select({ ...home(), walk, drop: walk[0], paws: true }, at.name)
  }
  const show = () => (at.stage === 'lead' ? route() : at.stage === 'find' && seek())
  function enter(stage) {
    if (at.stage === stage) return
    at.stage = stage
    at.time = 0
    // A way the player has chosen on the map goes first, see step().
    at.waits = paused()
    if (!at.waits) show()
    if ((stage === 'food' || stage === 'drink') && !paused()) nav.select(null, '')
    game.changed()
  }
  // The gold way to the fountain, with "Hold W to follow" as on the pulpulak trail.
  function route() {
    const way = at.q.way.map(([x, z]) => ({ x, z })), { tap } = at
    // He stops a little before the water and leaves the stone to the dog.
    while (way.length > 2 && hypot(way.at(-1).x - tap.x, way.at(-1).z - tap.z) < 2.2 && hypot(way.at(-2).x - tap.x, way.at(-2).z - tap.z) < 4) way.pop()
    const a = way.at(-2), b = way.at(-1), l = hypot(b.x - a.x, b.z - a.z), back = min(l * 0.8, 1.1)
    way[way.length - 1] = { x: b.x + ((a.x - b.x) / l) * back, z: b.z + ((a.z - b.z) / l) * back }
    let walk = walkingLeg(p, way[0], way)
    if (!walk || !world.clear(walk[0].x, walk[0].z, walk[1].x, walk[1].z, 0.2, 0.2)) {
      const i = way.findLastIndex((q) => hypot(q.x - p.x, q.z - p.z) < 30 && world.clear(p.x, p.z, q.x, q.z, 0.2, 0.2))
      walk = i < 0 ? null : [{ x: p.x, z: p.z }, ...way.slice(i)]
    }
    if (!walk) return nav.select({ x: tap.x, z: tap.z, paws: true }, tapName(tap))
    const end = (walk[walk.length - 1] = { ...walk.at(-1), visit: true })
    const go = { walk, drop: walk[0], x: tap.x, z: tap.z, paws: true, yaw: atan2(tap.x - end.x, end.z - tap.z), pitch: -0.16 }
    nav.select(go, tapName(tap))
    guide.start(go)
  }
  function follow(me) {
    at.walk = follower(me, { world, player: world.player, cars: game.cars, unseen })
    me.lead = (dt) => lead(me, dt)
    me.plan.kept = true
  }
  const unseen = (x, z) => {
    const e = camera.matrixWorld.elements, dx = x - e[12], dz = z - e[14], l = hypot(dx, dz)
    return l > 60 || (dx * -e[8] + dz * -e[10]) / l < 0.35
  }
  // Every moment of the dog while it is with him, instead of its own mind.
  function lead(me, dt) {
    if (at?.me !== me) return void (me.lead = null)
    if (at.stage === 'lead') {
      const was = at.walk.state
      at.walk.step(dt)
      if (at.walk.state !== was) {
        if (at.walk.state === 'left') at.left++
        game.changed()
      }
      // Any fountain will do, not only the one on the map.
      const tap = at.walk.state === 'left' ? null : nearestTap(me)
      if (tap && hypot(tap.x - me.x, tap.z - me.z) < 8 && hypot(tap.x - p.x, tap.z - p.z) < (tap.seven ? 5 : 4.2) && !world.player.driving) {
        at.tap = tap
        at.water = null
        at.tries = 0
        enter('drink')
      }
    } else if (at.stage === 'drink') drink(me, dt)
    else if (at.stage === 'thanks') thanks(me, dt)
    else at.walk.step(dt)
  }
  // Up on the rim or down to a low basin, by itself. A stone that is too high needs his bowl.
  function drink(me, dt) {
    if (at.water) {
      if (me.doing === 'drinking') {
        // He looks on, and one sees both of them from the side.
        care.show = world.player.speed < 0.4 && hypot(me.x - p.x, me.z - p.z) < 6 ? me : null
        me.drinking(dt)
        if (me.doing === 'sniff') {
          // It does not get up there.
          at.water = null
          at.bowl = true
          me.take('stand')
          game.changed()
        } else if (me.doing !== 'drinking') win(me)
        return
      }
      if ((at.long += dt) > 9) (at.water = null), at.tries++
      else if (!me.goal && me.standing && me.speed < 0.05) {
        if (hypot(at.water.x - me.x, at.water.z - me.z) > 0.35) return me.go(at.water.x, at.water.z, me.pace)
        me.facing = at.water.yaw
        me.water = at.water
        me.time = 8.5
        me.doing = 'drinking'
        me.gaze = null
        me.wag = 0.3
      }
      return
    }
    if (at.bowl) {
      // It keeps close to him and looks at what he does.
      at.walk.step(dt)
      if (hypot(at.tap.x - p.x, at.tap.z - p.z) > 16) (at.bowl = false), enter('lead')
      return
    }
    at.walk.step(dt)
    if ((at.time += dt) < 0.5) return
    at.time = 0
    const q = world.tap(me, 11), low = q && !q.stone && q.y - world.ground(q.x, q.z) > 0.09
    if (q?.stone && !at.checked) {
      // Can this dog get up on this stone at all? Asked from the place where it would stand.
      const here = { x: me.x, z: me.z }
      me.x = q.x
      me.z = q.z
      at.checked = me.upTo(q.stone) ? 'yes' : 'no'
      Object.assign(me, here)
    }
    if (low || (q?.stone && at.checked === 'yes')) {
      at.water = q
      at.long = 0
      me.gaze = null
      if (me.name !== 'stand') me.take('stand')
      me.go(q.x, q.z, me.pace)
    } else if (++at.tries > 3 || at.checked === 'no') {
      at.bowl = true
      game.changed()
    }
  }
  function win(me) {
    if (at.stage === 'thanks') return
    const stars = starsFor(at.left), first = game.win(stars)
    helped.add(at.name)
    me.plan.known = world.time + 1500
    me.loved = true
    enter('thanks')
    game.toast('★'.repeat(stars) + '☆'.repeat(3 - stars) + '   ' + at.name + ' is not thirsty any more' + (first ? '   ·   +֏ 700' : ''), 6)
  }
  // It turns round to him once more, then it has its own things to do.
  function thanks(me, dt) {
    at.time += dt
    if (at.time > 2.5 || world.player.speed > 0.4) care.show = null
    me.gaze = { x: p.x, y: p.y + 1.6, z: p.z }
    me.wag = 1
    me.mood = 0.9
    me.ears = 0.4
    if (me.name === 'stand' && me.settled) {
      const a = atan2(p.x - me.x, p.z - me.z)
      if (Math.abs(turnTo(me.yaw, a)) > 0.3 && me.facing == null && !me.goal) me.facing = a
      if (at.time > 2.4 && me.facing == null) me.take('sit')
    }
    if (at.time > 7) end()
  }
  function end() {
    if (!at) return
    const { me } = at
    at.walk?.stop()
    at = care.show = null
    if (nav.destination?.paws) nav.select(null, '')
    if (me) {
      me.plan.kept = false
      me.lead = me.gaze = null
      me.wag = me.mood = me.ears = 0
      me.bored = 40
      if (!me.care) me.stop(), me.goHome()
    }
    game.changed()
  }

  // E and F near the dog (animalCare.js asks): this one first, whoever else sits there.
  care.quest = (mine, other, pick) => {
    const me = at?.me
    if (!me || at.stage === 'thanks') return null
    if (at.stage === 'lead') {
      if (at.walk.state === 'left' && !at.walk.called && hypot(me.x - p.x, me.z - p.z) < 48) return [mine, 'Call ' + at.name]
      return [mine, '']
    }
    if (at.stage === 'drink') return [mine, at.bowl && atWater() ? 'Fill the bowl for ' + at.name : '']
    if (pick.feed && pick.feed !== me && care.near(me)) pick.feed = me
    return pick.feed === me ? [mine, 'Feed ' + at.name] : null
  }
  care.pressed = (label) => {
    if (!at?.me) return false
    if (label === 'Call ' + at.name) {
      at.walk.call()
      game.call(at.q.name)
      game.changed()
      return true
    }
    if (label === 'Fill the bowl for ' + at.name) {
      if (!care.begin('water', at.me)) game.toast('No room for the bowl here', 2.4)
      return true
    }
    return false
  }
  care.onFed = (me) => {
    if (at?.me !== me || at.stage === 'lead') return
    follow(me)
    enter('lead')
  }
  care.onWater = (me) => {
    if (at?.me === me && at.stage === 'drink') win(me)
  }

  const quest = {
    // Something is going on, and the map does not lead somewhere else.
    get active() {
      return !!at && !paused()
    },
    get pending() {
      return !!at && at.stage !== 'thanks'
    },
    get state() {
      return at
    },
    get stars() {
      return starsFor(at?.left ?? 0)
    },
    get progress() {
      return at ? (steps.indexOf(at.stage) + 1 || 4) + ' OF 4' : ''
    },
    get place() {
      return at?.name ?? ''
    },
    // Only plan the transfer here. The owner starts the quest after the
    // destination streets and their collision data are ready.
    travelTarget(action) {
      if (action === 'leave') return
      if (quest.pending) {
        if (at.stage !== 'find' && at.me && needsRide(at.me)) return at.me
        return
      }
      if (quest.missing) return
      const [[x, z]] = nextDog(dogs, p, helped).come
      if (needsRide({x, z})) return {x, z}
    },
    start(action) {
      if (action === 'leave') {
        const { name } = at ?? {}
        end()
        return name && name + ' goes home   ·   J to help another dog'
      }
      if (quest.pending) {
        // Again on the way.
        const { stage, me } = at
        if (stage !== 'find' && me && needsRide(me)) {
          // He has gone to the other end of the town: back to where it waits.
          const q = world.findOpen(me.x + 2.4, me.z, 5, 0.4) ?? me
          game.travel({ x: q.x, z: q.z, visit: true, pitch: -0.12, yaw: atan2(me.x - q.x, q.z - me.z) })
          game.changed()
          return
        }
        if (stage === 'find') seek()
        else if (stage === 'lead' && !guide.active) route()
        else if (paused()) nav.select(null, '')
        game.changed()
        return
      }
      if (at) end()
      if (quest.missing) return 'This phone has no room for the dogs and cats'
      const q = nextDog(dogs, p, helped)
      at = { q, name: q.name.en, tap: taps.find((t) => t.id === q.tap), stage: '', me: null, walk: null, left: 0, calm: 0, time: 0, fast: 0 }
      game.leaveStory()
      if (paused()) nav.select(null, '')
      const [[x, z], [u, v]] = q.come
      if (needsRide({x, z})) game.travel({ x, z, visit: true, pitch: -0.05, yaw: atan2(u - x, z - v) })
      enter('find')
      return 'Find ' + at.name
    },
    // A phone with little memory goes without the animals, see extras.js.
    get missing() {
      return !!game.missing?.()
    },
    // Another mission begins: this one is over, the dog goes home.
    drop: end,
    // [chapter, title, goal, icon] for the panel above the prompts.
    get lines() {
      const chapter = 'WATER FOR A FRIEND   /   ' + quest.progress
      return [chapter, at.stage === 'lead' || at.stage === 'drink' ? tapName(at.tap) : at.name, quest.tip(world.player.driving) || at.q.place, 'flag']
    },
    tip(driving) {
      const { name, stage, me } = at, d = me ? hypot(me.x - p.x, me.z - p.z) : 99
      if (stage === 'find') {
        if (hypot(home().x - p.x, home().z - p.z) > 55) return ''
        return at.q.place
      }
      if (stage === 'thanks') return name + ' says thank you'
      if (driving) return stage === 'food' && d > 20 ? 'Find ' + name : 'Get out   ·   ' + name + ' goes on foot'
      if (stage === 'food') {
        if (at.fast > 0) return 'Too fast   ·   Stand still for a moment'
        if (care.task?.kind === 'feed' || me?.care) return name + ' is eating'
        return d > 5.4 ? 'Go to ' + name + ' slowly' : 'F   Feed ' + name
      }
      if (stage === 'lead') {
        const { state } = at.walk
        if (at.walk.called) return name + ' is coming'
        if (state === 'left') return d > 48 ? 'Go back to ' + name : name + ' waits for you   ·   F   Call'
        if (state === 'kerb') return name + ' waits until the road is free'
        return (guide.active ? 'Hold W to follow   ·   ' : 'Walk to the pulpulak   ·   ') + name + ' is with you'
      }
      if (at.bowl) return care.task?.kind === 'water' ? name + ' is drinking' : atWater() ? 'F   Fill the bowl for ' + name : 'Too high for ' + name + '   ·   Go to the pulpulak'
      return me?.doing === 'drinking' ? name + ' is drinking' : name + ' has found the water'
    },
    // Where the marker stands: over the dog, or nowhere of its own (then the map decides).
    get target() {
      if (!at) return null
      const { stage, me } = at, dog = stage === 'food' || (stage === 'lead' && at.walk.state === 'left') || (stage === 'find' && me && hypot(me.x - p.x, me.z - p.z) < 55)
      return dog && me && !care.busy ? mark : null
    },
    get tap() {
      return at?.stage === 'lead' ? at.tap : null
    },
    step(dt, driving) {
      if (!at) return
      // The wedding cake or Vardavar has begun, by its own key.
      if (game.elsewhere?.()) return end()
      // His own way is over, now it is this one's turn again.
      if (at.waits && !nav.destination) (at.waits = false), show()
      const me = (at.me = find())
      if (!me) {
        // Too far away, or not awake yet.
        if (at.stage !== 'find') (at.walk = null), enter('find')
        return
      }
      if (at.stage === 'thanks' && !me.lead) return end()
      mark.set(me.x, me.y + me.high - 1.75, me.z)
      const d = hypot(me.x - p.x, me.z - p.z), level = Math.abs(me.y - p.y) < 3
      if (at.stage === 'find' && d < 13 && level && !driving) {
        enter('food')
        game.toast('Here is ' + at.name, 2.5)
      } else if (at.stage === 'food') {
        if (d > 34) return enter('find')
        // It has seen him, and it stays to find out what he wants.
        if (d < 15 && !me.care) {
          if (me.doing === 'walk') me.stop(), me.take('look'), (me.doing = 'watch'), (me.then = null), (me.time = 5)
          else if (me.doing === 'rest' || me.doing === 'watch' || me.doing === 'sniff') me.time = max(me.time, 3)
        }
        // Whoever runs at it only frightens it.
        if (me.doing === 'flee') at.fast = 1.6
        else if (at.fast > 0 && world.player.speed < 1.5) at.fast -= dt
        // It has had its dinner a minute ago.
        if (!me.care && me.full > world.time && me.known && d < 6 && !care.busy) care.onFed(me)
      }
    },
    helped,
    dogs,
  }
  return quest
}
