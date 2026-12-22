import { counterAt, market } from './vernissagePlan.js'

// The first line follows the light. On a return visit the seller tells
// a second story without referring to a different time of day.
const voices = {
  cameras: [
    'Բարի լույս։ First frame of the roll? Get the arch before the crowd comes.',
    'Hear that click? My father took every family photo with this one.',
    'Հիմա՛։ See that light on the stone? You’ve got five minutes.',
    'One frame left. Would you use it on the city or the person beside you?',
    'Last time my son borrowed this, I got 36 photos of our dog.',
  ],
  ceramics: [
    'My daughter painted the little pomegranates. I only did the crowns.',
    'Զգո՜ւյշ։ That blue jug survived the kiln. Now it has to survive the ride home.',
    'The red one? Hold it up to the sun. There’s a little gold in the glaze.',
    'I’ll wrap your pomegranate twice. Once for the road, once for the suitcase.',
    'The crooked one is my favourite. My son made it for me.',
  ],
  rugs: [
    'Բարև։ Look at the back first. You can see every knot.',
    'My sister wove this runner. Our cat was convinced it was for him.',
    'See how the red changes when you walk past? Try it from the other end.',
    'Last one to roll up. Can you take that end?',
    'Pick a colour. I bet I can find it in this carpet.',
  ],
  art: [
    'I started painting this view before the cafés even opened.',
    'See that little balcony? The woman up there kept asking me to paint her cat.',
    'The pink lasts ten minutes. I spent three evenings getting it right.',
    'That one lit window? That’s my kitchen.',
    'I had a buyer for this one. Then my mother saw it.',
  ],
  coffee: [
    'Բարի լույս։ How sweet do you take your coffee?',
    'My neighbour buys the smallest jazzve and still invites the whole street.',
    'Wait for the foam. That’s the part worth arguing over.',
    'One last cup? My mother will read your fortune in the grounds.',
    'Սուրճ կխմե՞ս։ Try the little pot. It makes just enough for two.',
  ],
  chess: [
    'White moves first. My grandson worked that out before he learned to count.',
    'Շախ։ Move the knight and you’ll see why I’m smiling.',
    'My neighbour wanted a quick game. That was two hours ago.',
    'We’re still looking for a pawn. Check your pockets, հա՞',
    'I let my grandson win once. Now he lets me win.',
  ],
  bags: [
    'Try the clasp. I stitched that strap this morning.',
    'There’s a pocket inside for the money you promised you wouldn’t spend.',
    'Try it over your shoulder. The mirror is my shop window across the aisle.',
    'You came for one bag. Where are we putting all the other bags?',
    'You keep coming back to that colour. I think you’ve chosen.',
  ],
  antiques: [
    'This little pot was the first thing I unpacked.',
    'My uncle calls it an antique. My aunt says it’s still hers.',
    'See that shine? My father made me polish every one of these.',
    'If my aunt asks, you haven’t seen this pot.',
    'The dent stays. That’s how we know it’s ours.',
  ],
}

export function atCounter(person, number) {
  const { body, facing } = person
  const { x, z } = market.local(body.pos.x, body.pos.z)
  const bay = counterAt(x, z)
  const type = bay?.type || 'antiques'
  // Keep the signed stalls and the camera shop open for late visitors.
  const late = bay?.key || type === 'cameras'
  const shift = late ? 0b1111 : number % 4 === 1 ? 0b0110 : number % 4 === 0 ? 0b0011 : 0b0111
  body.counter = {
    type, shift, phase: -1, returning: false, talking: false,
    x: Math.sin(facing), z: Math.cos(facing),
  }
}

export function counterClosed(body, period) {
  const c = body.counter, data = body.group.userData
  if (data.talking) {
    c.talking = true
    return false
  }
  if (c.talking || c.phase !== period) {
    c.returning = c.phase === period && !c.returning
    c.talking = false
    c.phase = period
    data.marketLine = voices[c.type][c.returning ? 4 : period]
  }
  return !(c.shift & (1 << period))
}

// At the counter edge the seller should take precedence over the shopper
// beside the player. Outside that small strip, normal talk distance wins.
export function counterDistance(body, p) {
  const { x, z } = body.counter
  const dx = p.x - body.pos.x, dz = p.z - body.pos.z
  const along = Math.abs(dx * z - dz * x)
  const out = dx * x + dz * z
  if (out < 1.28 || out > 2.42 || along > 1.05) return Infinity
  return along < .71 && out < 2.22 ? .41 + along : Math.hypot(out, along)
}

// Frame the wares too. A standard portrait lens would land in the countertop.
export function counterView(camera, body, blocked) {
  if (!body.counter) return false
  const { x, z } = body.counter, p = body.pos
  const d = Math.min(2.52, Math.max(2.12, 1.4 / camera.aspect))
  const y = p.y + body.eyes
  const cx = p.x + d * x, cz = p.z + d * z
  if (blocked(cx, cz, .09, y + .11)) return false
  camera.position.set(cx, y + .11, cz)
  camera.lookAt(p.x, y - .305, p.z)
  camera.fov = 45
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return true
}

// Keep the shoulders behind the counter and gesture from the elbow. The
// shorter reach is for café bars, which have a higher serving ledge.
export function serve(body, t, attention, atBar = false) {
  const { Head, Spine, Chest, UpperArm_R, LowerArm_R } = body.bones
  const rhythm = t * 1.04 + .57 * Math.sin(t * .67)
  const present = Math.max(0, Math.sin(rhythm)) ** 2
  const nod = Math.sin(4.7 * t)
  Head.rotation.x += (1 - attention) * (.13 + .12 * present) + attention * .048 * nod
  Head.rotation.y += (1 - attention) * .19 * Math.sin(t * .83)
  Head.rotation.z += .053 * attention * Math.sin(t * 2.2)
  Chest.rotation.y += .045 * Math.sin(t * 1.23)
  Spine.rotation.x += .028 * present
  body.expression.w = Math.max(body.expression.w, attention * (.54 + .12 * nod))
  if (!body.canLift) return
  const offer = .42 * attention + present * (.68 - .1 * attention)
  UpperArm_R.rotation.x -= .07 + (atBar ? .19 : .32) * offer
  LowerArm_R.rotation.x -= .21 + (atBar ? 1.1 : .85) * offer
  UpperArm_R.rotation.z -= .08 * offer
}
