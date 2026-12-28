// Every ten distinct splashes get nine friendly replies and one protest.
// A held stream counts once until that person's reaction has finished.
const smiles = [
  ['laugh', 'Վարդավա՜ռ։', 'Happy Vardavar!'],
  ['nod', 'Ապրե՜ս, ջան։', 'I needed that!'],
  ['flick', 'Հիմա իմ հերթն ա։', 'My turn!'],
  ['laugh', 'Վա՜յ, մամա ջան։', 'That’s cold!'],
  ['tease', 'Էլի՜։', 'You missed a spot!'],
  ['flick', 'Բռնի՜։', 'Catch!'],
  ['laugh', 'Արա՜, մազերս։', 'There goes my hair!'],
  ['tease', 'Մի քիչ էլ։', 'This side too!'],
  ['nod', 'Հալա՛լ ա։', 'Good aim!'],
  ['laugh', 'Վա՜յ, հեռախոսս։', 'Good thing it’s waterproof!'],
  ['tease', 'Էսքա՞նը։', 'Is that all you’ve got?'],
  ['flick', 'Դե փախի՜։', 'Better run!'],
  ['laugh', 'Լավ թրջվեցի։', 'Right down my collar!'],
  ['nod', 'Ա՜խ, ինչ լավ ա։', 'Perfect in this heat!'],
  ['tease', 'Մի հատ էլ։', 'One more for luck!'],
  ['laugh', 'Բարե՜վ։', 'Well, hello to you too!'],
  ['nod', 'Շնորհակա՜լ եմ։', 'Saved me a trip to Sevan!'],
  ['flick', 'Պատրա՞ստ ես։', 'Ready for yours?'],
]
const protests = [
  ['mad', 'Կանգնի՛։', 'I just dried off!'],
  ['mad', 'Է՜յ, դու։', 'These shoes are new!'],
  ['mad', 'Դե սպասի՛։', 'I have a wedding tonight!'],
  ['mad', 'Ախր ինչի՞։', 'This was my last dry shirt!'],
]
// In winter it is a snowball.
const frosty = [
  ['laugh', 'Վա՜յ, սառն ա։', 'That’s cold!'],
  ['flick', 'Հիմա իմ հերթն ա։', 'My turn!'],
  ['nod', 'Շնորհավո՜ր Նոր տարի։', 'Happy New Year!'],
  ['tease', 'Էլի՜։', 'You missed a spot!'],
  ['flick', 'Բռնի՜։', 'Catch!'],
  ['nod', 'Հալա՛լ ա։', 'Good aim!'],
  ['laugh', 'Գլխարկս ո՞ւր ա։', 'Where did my hat go?'],
  ['tease', 'Էսքա՞նը։', 'Is that all you’ve got?'],
  ['flick', 'Դե փախի՜։', 'Better run!'],
  ['laugh', 'Լրիվ վզիս մեջ։', 'Right down my collar!'],
  ['nod', 'Վերջապես ձյո՜ւն։', 'Snow in Yerevan, at last!'],
  ['tease', 'Մի հատ էլ։', 'One more for luck!'],
  ['laugh', 'Բարե՜վ։', 'Well, hello to you too!'],
  ['flick', 'Պատրա՞ստ ես։', 'Ready for yours?'],
  ['nod', 'Ձմեռ Պապի՞կն ա ուղարկել։', 'Did Dzmer Papik send you?'],
]
const chills = [
  ['mad', 'Կանգնի՛։', 'I just warmed up!'],
  ['mad', 'Է՜յ, դու։', 'This coat is new!'],
  ['mad', 'Դե սպասի՛։', 'My coffee! Come here!'],
]
const greetings = [
  ['nod', 'Բարև, ջան։', 'Good to see you!'],
  ['nod', 'Ո՞նց ես։', 'How’ve you been?'],
  ['nod', 'Բարի գալի՛ստ։', 'Welcome to Yerevan!'],
  ['nod', 'Վա՜յ, դո՞ւ ես։', 'It’s been ages!'],
  ['nod', 'Է՜, բարև։', 'Come walk with us!'],
]
function shuffleBag(entries, random) {
  let bag = [], last
  return () => {
    if (!bag.length) {
      bag = entries.slice()
      for (let i = bag.length - 1; i; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[bag[i], bag[j]] = [bag[j], bag[i]]
      }
      if (bag.at(-1) === last) [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]]
    }
    const [mood, hy, en] = (last = bag.pop())
    return { mood, hy, en }
  }
}
export function splashReplies(random = Math.random, cold = () => false) {
  const smile = shuffleBag(smiles, random)
  const protest = shuffleBag(protests, random)
  const snow = shuffleBag(frosty, random), chill = shuffleBag(chills, random)
  let slot = 0, angryAt = -1
  return {
    greet: shuffleBag(greetings, random),
    next() {
      // Leave at least one friendly reply between two protests.
      if (!slot) {
        const gap = angryAt === 9 ? 1 : 0
        angryAt = gap + Math.floor(random() * (10 - gap))
      }
      const [angry, happy] = cold() ? [chill, snow] : [protest, smile]
      const response = slot === angryAt ? angry() : happy()
      slot = (slot + 1) % 10
      return response
    },
  }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function beginChase(pos, angle) {
  return { angle, time: 0, speed: 0, blocked: 0, trail: [{ x: pos.x, y: pos.y, z: pos.z }], phase: 'start' }
}

// Retrace the actual route to the interrupted walk. Never cut straight back
// through the inside corner of a courtyard or warp in sight of the player.
export function chaseStep(s, pos, player, dt, floorAt, interrupt = false) {
  s.time += dt
  const home = s.trail[0], d = distance(player, pos)
  if (d > 48) {
    Object.assign(pos, home)
    s.phase = 'done'
    return
  }
  if (interrupt || d > 16 || Math.abs(player.y - pos.y) > 2.2) s.phase = 'return'
  if (s.phase === 'start' && s.time > 0.5) s.phase = 'run'
  if (s.phase === 'run' && (d < 1.94 || s.time > 3.7 || distance(home, pos) > 10 || s.blocked > 0.31)) {
    s.phase = 'throw'
    s.speed = 0
    s.wind = 0
    s.blocked = 0
  }
  if (s.phase === 'throw') {
    s.wind += dt
    if (s.wind > 0.84) s.phase = 'return'
    else if (!s.released && s.wind >= 0.39) {
      s.released = true
      return d < 6.3
    }
  }
  if (s.phase !== 'run' && s.phase !== 'return') return
  const back = s.phase === 'return'
  if (back && s.trail.length > 1 && distance(pos, s.trail.at(-1)) < 0.045) s.trail.pop()
  const target = back ? s.trail.at(-1) : player
  const len = distance(pos, target)
  if (back && s.trail.length === 1 && len < 0.045) {
    Object.assign(pos, home)
    s.phase = 'done'
    return
  }
  s.speed = Math.min(s.speed + dt * 8.5, back ? 2.2 : Math.min(4.65, 1.9 * (len - 0.76)))
  const stride = Math.min(s.speed * dt, len) / (len || 1)
  const x = pos.x + (target.x - pos.x) * stride, z = pos.z + (target.z - pos.z) * stride
  const y = floorAt(x, z, pos.y, back)
  if (!Number.isFinite(y) || Math.abs(y - pos.y) > 0.32) {
    s.blocked += dt
    // A car can park across the return path. Resume the usual walk
    // from the last reachable point rather than teleporting past it.
    if (back && s.blocked > 1.2) s.phase = 'done'
    s.speed = 0
    return
  }
  s.blocked = 0
  pos.x = x
  pos.y = y
  pos.z = z
  if (!back && distance(pos, s.trail.at(-1)) > 0.19) s.trail.push({ x, y, z })
}

