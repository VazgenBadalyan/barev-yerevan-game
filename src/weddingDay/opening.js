// The morning of the wedding day: Aram stands at the Cascade, Ani calls, and a tow truck
// drives by with something pink on it. From the wheel on it is "Where is Narek?" (narekChase.js).
import { ringing } from '../sound.js'
import { recorded } from '../narekVoices.js'
import { stand } from './places.js'

const { atan2, hypot, sin, cos, max } = Math
// What she says, what he answers. look: what he sees meanwhile.
const call = [
  ['Aram, is Narek with you? He’s not picking up.', 'No, he’s not. He’s probably asleep at home, Ani jan'],
  ['He’s not at home. The wedding is today, and there’s no Narek.', 'Okay, Ani jan, don’t worry. I’ll go find him and bring him… Hold on a second. What’s that pink car they’re towing?', 'truck'],
  ['', 'Ani jan, I’ll call you a bit later', 'truck'],
]
const read = (text) => 1.3 + text.length * 0.055

export function opening(ctx) {
  const { ui, game } = ctx, p = game.player.pos
  let stage = '', scene = null, next = null, rings = null, look = '', turn = null, prompt = '', kept = false, t = 0
  const far = () => hypot(scene.car.pos.x - p.x, scene.car.pos.z - p.z)
  function wait(left, go) { next = { left, go } }
  function say(i) {
    const [text, reply, sight = ''] = call[i]
    const answer = () => {
      const long = scene.voices.say(recorded[reply]) || read(reply)
      // He sees it in the middle of the sentence.
      turn = sight && !look ? { left: long * 0.58, to: sight } : null
      ui.talk('Aram', reply, long + 0.2)
      wait(long + 0.2, () => (ui.talk(''), call[i + 1] ? say(i + 1) : run()))
    }
    if (!text) return answer()
    look = ''
    ui.ask({ who: 'Ani　·　☎', text }, [{ label: reply }], () => ((next = null), answer()))
    wait((scene.voices.say(recorded[text]) || read(text)) + 0.35, () => ui.answer('Digit1'))
  }
  function run() {
    stage = 'run'
    t = 0
    look = ''
    turn = null
    ctx.turned()
  }
  const own = {
    light: 10 * 60,
    intro: { title: 'Where is Narek?' },
    pause: 'Run to the car, catch the tow truck and honk until Narek wakes up. Stay close, but don’t ram the truck, or he falls off.',
    // The hand at the ear.
    get calls() { return stage === 'call' && rings === null },
    get holds() { return !!look },
    get prompt() { return prompt },
    get state() { return { stage, car: scene?.car.pos, truck: scene?.truck } },
    // again: he was too slow. The call is over, and the truck pulls out.
    start(again) {
      scene = game.tow.stage()
      if (!scene) return false
      const { car, yaw } = scene, c = cos(yaw), s = sin(yaw)
      // At the corner of the garden: from here the way to the car is open.
      const spots = [stand, ...[17, 15, 19, 21, 13].flatMap((out) => [-9, -6, -12, -3, 2].map((on) => ({ x: car.pos.x - c * out + s * on, z: car.pos.z - s * out - c * on })))]
      const q = spots.find((o) => !game.blocked(o.x, o.z)) ?? spots[0], to = scene.truck
      stage = again ? 'run' : 'call'
      t = 0
      look = prompt = ''
      next = turn = null
      kept = false
      game.place({ ...q, yaw: atan2(to.x - q.x, q.z - to.z) })
      return true
    },
    begin() {
      if (stage === 'run') return
      ringing()
      rings = 0
    },
    stop() {
      stage = look = prompt = ''
      next = rings = turn = null
      if (!kept) (scene?.voices.stop(), game.tow.leave())
    },
    press(k) {
      if (next && ['KeyE', 'Enter', 'Space', 'Digit1'].includes(k)) return (next.left = 0), true
      if (k !== 'KeyE' || !prompt) return false
      kept = true
      ctx.goTo('narek')
      return true
    },
    play(dt) {
      if (rings !== null) {
        // It rings until her voice has arrived, but not for ever.
        const before = rings, { voices } = scene
        rings += dt
        voices.ready()
        if (rings > 1.7 && (voices.here || !voices.awake || rings > 8)) (rings = null), say(0)
        else if (Math.floor(rings / 2.6) > Math.floor(before / 2.6)) ringing()
      }
      if (turn && (turn.left -= dt) <= 0) (look = turn.to), (turn = null), ctx.film.cut(), scene.roll(0.7)
      if (next && (next.left -= dt) <= 0) {
        const { go } = next
        next = null
        go()
      }
      const small = 'ՈՒ՞Ր Է ՆԱՐԵԿԸ　/　Where is Narek?'
      if (stage === 'call') return ui.head(small, rings === null ? 'Ani is calling' : 'The phone is ringing')
      // Slowly out into the street, and then not so slowly.
      t += dt
      scene.roll(1.6 + t * 0.22)
      const d = far(), gone = hypot(scene.truck.x - scene.car.pos.x, scene.truck.z - scene.car.pos.z)
      if (gone > scene.leash) return ctx.fail('Անի　/　Ani', 'They got away', '“You lost a truck with a pink car on it. With my groom on the car!”')
      prompt = d < 3.6 ? 'Get in' : ''
      ui.head(small, 'Run to the car!')
      ui.bars([{ name: 'Distance', value: gone / scene.leash, bad: true }])
      ui.facts('They are towing Narek. After them!')
      ui.where(scene.car.pos, 2.4, Math.round(d) + ' m')
    },
    // Across the street, onto the pink car and whoever sleeps on it.
    look(dt) {
      if (!look) return
      const t = scene.truck, dx = p.x - t.x, dz = p.z - t.z, l = max(1, hypot(dx, dz)), x = dx / l, z = dz / l
      ctx.film.look(dt, { x: t.x + x * 9.5 - z * 3, y: t.y + 4.3, z: t.z + z * 9.5 + x * 3 }, { x: t.x, y: t.y + 1.7, z: t.z }, 44, 3)
    },
  }
  return own
}
