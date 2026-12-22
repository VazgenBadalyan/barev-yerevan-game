// Two conversations outside each venue, one on either side of the door.
// Either neighbour can set up the story. The other gets the last word.
const exchanges = {
  sherep: [
    ['Բարև ջան։ We ordered enough khorovats for six.', 'There were six of us. Four are still parking.'],
    ['We came for a mint lemonade before the fountain show.', 'Three lemonades later, we can sing the whole thing.'],
  ],
  tavern: [
    ['My mother says nobody makes spas like hers.', 'She’s inside asking for the recipe.'],
    ['We said we’d split one khashlama.', 'Then my uncle heard we were here. He brought the street.'],
  ],
  vino: [
    ['Guess who I ran into on Saryan. My first piano teacher!', 'She still wants to know why I missed Thursday.'],
    ['We saved you some of the cheese board.', 'Well, we saved you a seat.'],
  ],
  tapas: [
    ['One last eggplant roll. Shall we cut it in half?', 'Ask for another plate. That’s how we settled it last time.'],
    ['My cousin landed at Zvartnots an hour ago.', 'Straight here for basturma. His suitcase is under the table.'],
  ],
  vosk: [
    ['Our friends said to meet under the vines.', 'On Saryan. Very helpful.'],
    ['My dad swears he caught a bigger trout at Sevan.', 'Every summer that fish grows another hand.'],
  ],
  dolma: [
    ['We had a bet about who rolls the smallest tolma.', 'Grandma won. She always wins.'],
    ['See that camera on Pushkin? They asked about my jacket.', 'They should ask my sister. It’s hers.'],
  ],
  angelo: [
    ['We were just going to have a quick coffee.', 'That was before they brought out the chocolate cake.'],
    ['I bumped into an old classmate at the Opera.', 'Now we need a table for the whole class.'],
  ],
  dargett: [
    ['You know the shortcut through the yards off Aram?', 'Last time we took it we ended up at a birthday party.'],
    ['We ordered one plate of potatoes to share.', 'I see you’ve already met my half.'],
  ],
  zero: [
    ['I told them I’d be back before my espresso got cold.', 'That’s the third espresso.'],
    ['I recognised you from across Aram!', 'The red jacket gave you away.'],
  ],
  lavash: [
    ['Armen’s at the back. He’s saving you a khinkali.', 'Hurry. He was saving me one too.'],
    ['The trick is to sip the broth before the second bite.', 'Tell that to the sleeve I’ve been hiding all evening.'],
  ],
  collective: [
    ['We agreed to meet at the coffee window.', 'I waited at Minas. We’ve been texting through the wall.'],
    ['Did that blogger ask what you’re wearing?', 'I said “my brother’s shirt.” Now he wants it back.'],
  ],
}

// Positions are metres along and out from the frontage. Use the existing
// chair centres on Aram, the narrow stone strip on Pushkin, and leave
// the awning poles, barrels, planters and central doorways clear.
const places = {
  sherep: [[1.94, 1.66], [3.01, 2.05]],
  tavern: [[2.13, 2.64], [3.28, 2.89]],
  vino: [[2.38, 3.16], [3.54, 3.42]],
  tapas: [[1.99, 3.11], [3.17, 3.43]],
  vosk: [[1.86, 3.17], [2.98, 3.49]],
  dolma: [[2.69, 0.61], [3.84, 0.61]],
  angelo: [[1.68, 2.77], [2.76, 3.16]],
  dargett: [[1.96 + 0.31, 1.823], [3.532 - 0.31, 1.823]],
  zero: [[2.15, 2.49], [3.28, 2.71]],
  lavash: [[3.96, 4.96], [5.15, 5.17]],
  collective: [[6.48, 4.27], [7.62, 4.51]],
}
const women = ['Areni', 'Mane', 'Anahit', 'Sona', 'Lusine', 'Hasmik', 'Lilit', 'Shushan', 'Gohar', 'Tatev', 'Nune']
const men = ['Vahe', 'Vahan', 'Narek', 'Levon', 'Tigran', 'Areg', 'Karen', 'Aram', 'Gor', 'Hayk', 'Davit']
export function terracePair({ site, key }, n, side) {
  const offset = side > 0 ? 2 : 0
  return places[key].map(([x, z], j) => {
    const index = (n * 5 + offset + j) % 7
    const names = [0, 2, 5].includes(index) ? women : men
    const name = names[(n * 4 + offset + j) % names.length]
    const seat = key === 'dargett'
    const style = seat ? [5, 6, 2, 3][offset + j] : undefined
    // The Minas side shares its pavement with a low, spreading tree.
    const shift = key === 'collective' && side < 0 ? 1.69 : 0
    return {
      index, name, style, seat, ...site.world(side * x + shift, z),
      facing: -site.angle + (j ? -side : side) * (seat ? 0.96 : 1.18),
      front: -site.angle, lines: exchanges[key][offset / 2], phase: n * 1.37 + offset * 1.61,
      dusk: (side > 0 ? 0.56 : 0.18) + 0.035 * (n % 5),
    }
  })
}

export function setNeighbours(pair, seats) {
  const table = { current: null, first: null }
  for (const [i, guest] of pair.entries()) {
    const seat = seats[i]
    guest.dinner = seat.dusk
    guest.facing = seat.facing
    guest.role = 'chat'
    guest.phase = seat.phase
    guest.body.terrace = { ...seat, guest, other: pair[1 - i], i, table }
    guest.body.group.userData.localName = seat.name
    guest.body.group.userData.marketLine = seat.lines[0]
  }
}

const lineDuration = line => Math.max(2.65, 0.052 * line.length + 0.55)
function ready({ guest, other }) {
  const a = guest.body.pos, b = other.body.pos
  return !guest.hit && !guest.wet && !guest.chase &&
    !other.inactive && !other.hit && !other.wet && !other.chase &&
    Math.hypot(a.x - b.x, a.z - b.z) < 1.7
}
export function supperConversation() {
  let turn = null
  function close() {
    if (!turn) return
    const { table, other } = turn
    table.current = table.first = null
    other.body.portrait?.(false)
    turn = null
  }
  function start(body, time) {
    const a = body.terrace
    if (!a || !ready(a)) return
    const first = lineDuration(a.lines[0]), second = lineDuration(a.lines[1])
    a.table.first = a.table.current = a.guest
    a.other.body.portrait?.(true)
    turn = { ...a, swap: time + first, second }
    // The ordinary interaction already displays marketLine, including for solo guests.
    return first + second
  }
  function update(time, say) {
    if (!turn) return
    const { other, table, swap, lines, second } = turn
    if (!ready(turn)) return false
    if (time >= swap && table.current === table.first) {
      table.current = other
      say(other.body.terrace.name, lines[1], second)
    }
    return true
  }
  // Frame both people from the street. Aim a little lower for seated guests.
  function view(camera, blocked) {
    if (!turn) return false
    const { front, guest, other, seat } = turn
    const a = guest.body, b = other.body
    const x = (a.pos.x + b.pos.x) / 2, z = (a.pos.z + b.pos.z) / 2
    const y = (a.pos.y + b.pos.y + a.eyes + b.eyes) / 2 - (seat ? 0.39 : 0)
    const range = Math.max(seat ? 1.92 : 1.66, 2.62 / camera.aspect)
    const cx = x + Math.sin(front) * range, cz = z + Math.cos(front) * range
    if (blocked(cx, cz, .12, y + .07)) return false
    camera.position.set(cx, y + .07, cz)
    camera.lookAt(x, y - .17, z)
    camera.fov = 39
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return true
  }
  return { start, close, update, view }
}

// The listener keeps watching their friend. When the player joins, both
// turn into the same shot and take turns looking at the player.
export function terracePose(person, dt, reacting) {
  const { body, phase } = person
  const { table, i, front, facing, seat } = body.terrace
  const { Head, Chest, Spine } = body.bones
  if (seat) {
    // Keep the pelvis on the orange seat and the heels under the knees.
    body.root.position.y = .065 + .553 / body.group.scale.y
    for (const side of ['L', 'R']) {
      body.bones['UpperLeg_' + side].rotation.set(-1.397, 0, side === 'L' ? .089 : -.089)
      body.bones['LowerLeg_' + side].rotation.x = 1.55
      body.bones['Foot_' + side].rotation.x = -.153
    }
    Spine.rotation.x += .088
  }
  if (reacting) return
  const sign = Math.sign(facing - front)
  const rhythm = Math.sin(phase * 1.08 + Math.sin(phase * .44))
  const speaking = table.current ? +(table.current === person) : Math.max(0, (i ? -1 : 1) * rhythm)
  const blend = 1 - Math.exp(-dt * 7)
  person.voice = (person.voice || 0) + (speaking - (person.voice || 0)) * blend
  person.listening = (person.listening || 0) + (+!!table.current - (person.listening || 0)) * blend
  const say = person.voice, turn = person.listening
  const beat = Math.sin(phase * 6.7 + .5 * rhythm)
  // Expression channels drive the skin shader and the articulated heads.
  body.expression.y = say * Math.max(0, .38 + .28 * Math.sin(phase * 17.1) + .26 * Math.sin(phase * 23))
  body.expression.w = .32 + .35 * say + (1 - say) * (.25 + .23 * beat)
  body.expression.z = sign * (.23 - .45 * say * turn)
  const target = sign * (1.39 - turn * (.29 + say * .74) + .035 * rhythm)
  const swivel = target - (facing - front)
  Chest.rotation.y = .39 * swivel
  Head.rotation.y = .61 * swivel
  Head.rotation.x = (.041 + .034 * (1 - say)) * beat - .068 * turn
  Head.rotation.z = sign * (.036 + .038 * rhythm) * (1 - say)
  Spine.rotation.x += .025 * say * (1 + beat)
  if (!body.canLift) return
  const hand = say * (.61 + .39 * Math.sin(phase * 3.82))
  const side = sign > 0 ? 'L' : 'R'
  body.bones['UpperArm_' + side].rotation.x -= .35 * hand + (seat ? .1 : 0)
  body.bones['LowerArm_' + side].rotation.x -= .99 * hand + (seat ? .47 : 0)
  body.bones['UpperArm_' + side].rotation.z += sign * .135 * hand
  if (seat) body.bones['LowerArm_' + (side === 'L' ? 'R' : 'L')].rotation.x -= 1.03
}
