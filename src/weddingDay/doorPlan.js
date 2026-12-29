// "The door": Ani's brothers want money, answers and a dance before the groom comes in.
// Three rounds and three hearts, without a picture.
const { max, min, abs } = Math

// ---------------------------------------------------------------- 1. the price
// What a brother says shows what he wants to hear. Each has one good answer.
export const tells = [
  { mood: 'proud', who: 1, line: 'You think our sister is cheap? Look at this gate. My grandfather made this gate.', best: 'praise' },
  { mood: 'hungry', who: 0, line: 'We’ve been standing here since breakfast. There was no breakfast.', best: 'food' },
  { mood: 'greedy', who: 1, line: 'I have rent. He has a car loan. Love is beautiful, but let’s talk numbers.', best: 'cash' },
  { mood: 'soft', who: 0, line: 'She used to follow me to school, you know. With one plait. I’m fine. It’s the wind.', best: 'heart' },
  { mood: 'proud', who: 0, line: 'I carried this gate here myself. Alone. Nobody ever mentions it.', best: 'praise' },
  { mood: 'greedy', who: 0, line: 'Is that a watch? No? Then what is in the other pocket?', best: 'cash' },
  { mood: 'hungry', who: 1, line: 'I can smell the khorovats at Dvin from here. That is torture. Do you know the price of torture?', best: 'food' },
  { mood: 'soft', who: 1, line: 'If he makes her cry, I know a man with a tow truck.', best: 'heart' },
]
export const tactics = {
  praise: { label: 'Admire the gate', good: '“…It IS a good gate, isn’t it.”', bad: '“Don’t talk to me about gates now.”' },
  food: { label: 'Offer warm gata', good: '“Is that… gata? Is it WARM?”', bad: '“You think you can buy my sister with a bun?”' },
  cash: { label: 'Show an envelope', good: '“Now we are speaking Armenian.”', bad: '“Money! Is that all you people think about?”' },
  heart: { label: 'Say he loves her', good: '“Stop it. Stop. Does anybody have a tissue?”', bad: '“Yes yes, love. My cousin also had love.”' },
}
export const first = 100000, purse = 30000, turns = 5
export function haggle(random = Math.random) {
  const s = { price: first, turn: 0, done: false, reply: '', good: null, right: 0 }
  const from = Math.floor(random() * tells.length)
  // Never the same mood twice in a row.
  const list = []
  for (let i = 0; list.length < turns; i++) {
    const q = tells[(from + i * 3) % tells.length]
    if (list.at(-1)?.mood !== q.mood) list.push(q)
  }
  s.list = list
  Object.defineProperty(s, 'tell', { get: () => list[min(s.turn, turns - 1)] })
  // Three offers each time, the good one among them.
  s.offers = () => {
    const { best } = s.tell, rest = Object.keys(tactics).filter((k) => k !== best), out = rest[s.turn % 3]
    const three = [best, ...rest.filter((k) => k !== out)]
    const by = (s.turn * 2 + from) % 3
    return [...three.slice(by), ...three.slice(0, by)]
  }
  s.say = (k) => {
    if (s.done) return null
    s.good = k === s.tell.best
    s.reply = s.good ? tactics[k].good : tactics[k].bad
    s.right += s.good ? 1 : 0
    s.price = max(10000, s.price - (s.good ? 21000 : 4000))
    s.turn++
    s.done = s.turn >= turns
    return s.good
  }
  // Uncle Vahan gave you thirty thousand. Everything above costs a heart.
  s.cost = () => (s.price <= purse ? 0 : 1)
  return s
}
// ---------------------------------------------------------------- 2. the questions
// Narek has a headache and no idea. You stand behind him and whisper.
export const questions = [
  { q: 'Where did you two meet?', a: ['In the line for gata', 'At the gym', 'On the metro'], right: 0, says: ['“In the line for gata! She let me cut in front!”', '“At the… gym?” The whole yard laughs for a full minute.', '“On the metro.” “She hates the metro.”'] },
  { q: 'What does she never leave home without?', a: ['A roll of film', 'An umbrella', 'You'], right: 0, says: ['“Film! For her camera! There is one in my shoe right now!”', '“An umbrella.” “In Yerevan?”', '“Me!” “Then where were you this morning?”'] },
  { q: 'Whose cooking is better, hers or our mother’s?', a: ['Your mother’s', 'Hers', 'The restaurant’s'], right: 0, says: ['“Your mother’s!” A curtain moves upstairs. Good answer.', '“Hers!” A curtain moves upstairs. Bad answer.', '“The restaurant.” Somebody drops a plate inside.'] },
  { q: 'What did she want to be when she was little?', a: ['The person who opens the fountains', 'A dentist', 'Older than us'], right: 0, says: ['“The one who turns on the fountains!” “…She told you THAT?”', '“A dentist.” Gagik covers his mouth.', '“Older than you.” “She still does.”'] },
  { q: 'What is her favourite place in Yerevan?', a: ['The bronze cat at the Cascade', 'The bus station', 'Wherever Hrach is not'], right: 0, says: ['“The cat! She says hello to it!”', '“The bus station.” Silence.', '“Wherever Hrach is not.” Gagik laughs. Hrach does not.'] },
]
export function pickQuestions(random = Math.random, n = 3) {
  const left = questions.map((q, i) => i), out = []
  while (out.length < n) out.push(left.splice(Math.floor(random() * left.length), 1)[0])
  // The right one is not always the first.
  return out.map((i, k) => {
    const turn = (i + k + Math.floor(random() * 3)) % 3
    return { ...questions[i], order: [0, 1, 2].map((j) => (j + turn) % 3) }
  })
}
// Whispering: hold while they look away. warn: they are about to look.
export const loud = 3.1
export function whisper(random = Math.random, level = 0) {
  const s = { said: 0, look: 'away', left: 1.6 + random(), caught: 0, done: false }
  s.step = (dt, held) => {
    if (s.done) return null
    s.left -= dt
    let event = null
    if (s.left <= 0) {
      s.look = { away: 'warn', warn: 'here', here: 'away' }[s.look]
      s.left = s.look === 'warn' ? 0.62 - level * 0.08 : s.look === 'here' ? 0.9 + random() * 0.9 : 1 + random() * 1.7
      event = s.look
    }
    if (held && s.look === 'here') {
      s.caught++
      s.said = max(0, s.said - 0.45)
      s.look = 'here'
      s.left = 1.2
      return 'caught'
    }
    if (held) s.said = min(1, s.said + dt / loud)
    if (s.said >= 1) {
      s.done = true
      return 'said'
    }
    return event
  }
  return s
}
// ---------------------------------------------------------------- 3. the dance
// Kochari to a drum: left, right and stamp, on the beat.
export const beat = 60 / 104, window = 0.2
const bars = [
  [0, 1, 0, 2], [0, 0, 1, 2], [1, 1, 0, 2], [0, 1, 2, 2],
]
export function dance(random = Math.random) {
  const notes = []
  let t = beat * 5
  for (let b = 0; b < 6; b++) {
    const bar = bars[b < 2 ? 0 : Math.floor(random() * bars.length)]
    for (const [i, step] of bar.entries()) notes.push({ at: t + i * beat, step, hit: null })
    // The last bars come without a rest.
    t += beat * (b < 3 ? 6 : 4)
  }
  const s = { time: 0, notes, hits: 0, streak: 0, best: 0, done: false, last: null }
  s.length = notes.at(-1).at + beat * 2
  s.press = (step) => {
    const q = notes.find((n) => n.hit === null && abs(n.at - s.time) < window)
    if (!q) return 'early'
    q.hit = q.step === step
    if (q.hit) (s.hits++, s.streak++, (s.best = max(s.best, s.streak)))
    else s.streak = 0
    s.last = q
    return q.hit ? (abs(q.at - s.time) < 0.08 ? 'perfect' : 'good') : 'wrong'
  }
  s.step = (dt) => {
    s.time += dt
    let missed = 0
    for (const q of notes) if (q.hit === null && s.time > q.at + window) (q.hit = false), (s.streak = 0), missed++
    if (s.time > s.length) s.done = true
    return missed
  }
  Object.defineProperty(s, 'share', { get: () => s.hits / notes.length })
  s.good = () => s.share >= 0.6
  return s
}
export const hearts = 3
export const stars = (left, share) => (left >= 3 && share >= 0.8 ? 3 : left >= 2 ? 2 : 1)
