// "Who has the ring?": what the witnesses know, who really has it, and how to get it back
// from him. No browser code.
const { max, min } = Math

// Who says what: [who, line]. It goes on by itself, one line after the other.
export const talks = {
  hello: [
    ['Narek', 'I was here last night. I remember something… there was a fire.'],
    ['Aram', 'Not a fire, khorovats. And then?'],
    ['Narek', 'I remember we played nardi too. And at the end I think I got into a taxi.'],
    ['Aram', 'You sit here and wait, I’ll go and ask around.'],
  ],
  garnik: [
    ['Garnik', 'You’re Narek’s friend? Last night he danced on this table. He wrecked it. This one is new.'],
    ['Aram', 'Sorry, Garnik jan, we’ll make it up to you. Do you remember, did he have the ring?'],
    ['Garnik', 'Yeah, he was showing it to everybody.'],
    ['Garnik', 'Then he wrapped a piece of meat in paper and said it was for best man number two. I thought that was you.'],
    ['Aram', 'I’m number one.'],
  ],
  rafik: [
    ['Rafik', 'You’re the groom’s friend? On Sunday he’s taking me to the village to eat. Last night he lost a whole lamb to me.'],
    ['Aram', 'Did he play for the ring too?'],
    ['Rafik', 'No, son. He wanted to bet it, I told him he can’t.'],
    ['Rafik', 'He put it in the paper.'],
  ],
  valod: [
    ['Valod', 'Yeah, he got into my taxi and we were about to go, but he felt sick, so I let him out.'],
    ['Aram', 'Where?'],
    ['Valod', 'Here, by the kerb. He sat down with a paper bag in his hand, gave the bag to somebody and shook his paw.'],
    ['Aram', 'His hand?'],
    ['Valod', 'No, brother, his PAW.'],
  ],
  who: [['Narek', 'So? Who has it?']],
  solved: [
    ['Aram', 'The ring was with the meat, in the bag. And you gave the bag to somebody with a paw.'],
    ['Narek', 'Kolobak.'],
    ['Aram', 'You gave your ring to a DOG?'],
    ['Narek', 'And a very good dog he is.'],
  ],
  dog: [['Aram', 'There’s the doggy, with the bag in his mouth.']],
  end: [
    ['Aram', 'Here. Your ring smells of khorovats.'],
    ['Narek', 'We found it, that’s what matters. Don’t tell Ani.'],
    ['Aram', 'Not a word.'],
    ['Narek', 'Kolobak is coming to the wedding too.'],
  ],
}
// Said while he makes friends with the dog.
export const calls = {
  come: 'Come, come, I brought khorovats.', eat: 'Eat, no hurry.', back: 'Where are you running, come back!',
  more: 'Catch! Two more pieces. Enjoy.', bag: 'Give me the bag, best man. Well done!',
}
// The three who met him last night, and what Aram keeps in mind from each.
export const witnesses = [
  { id: 'garnik', name: 'Garnik', note: 'Narek had the ring, and took meat in paper for “best man number two”.' },
  { id: 'rafik', name: 'Rafik', note: 'The ring went into the same paper.' },
  { id: 'valod', name: 'Valod', note: 'He gave the bag to somebody with a paw.' },
]
// Who has it? no: what the wrong ones say.
export const accused = [
  { id: 'garnik', name: 'Garnik, the khorovats man', no: 'Me? I gave him a discount!' },
  { id: 'rafik', name: 'Rafik, the nardi player', no: 'I’m a nardi player, not a thief.' },
  { id: 'valod', name: 'Valod, the taxi driver', no: 'If I had a gold ring, would I drive this car?' },
  { id: 'dog', name: 'Kolobak, the dog' },
]
export function inquiry() {
  const s = { met: new Set(), wrong: 0, solved: false }
  s.hear = (id) => s.met.add(id)
  // Whom to ask next: in the order of that night.
  Object.defineProperty(s, 'next', { get: () => witnesses.find((w) => !s.met.has(w.id))?.id ?? '' })
  Object.defineProperty(s, 'notes', { get: () => witnesses.filter((w) => s.met.has(w.id)).map((w) => w.note) })
  Object.defineProperty(s, 'ready', { get: () => s.met.size >= witnesses.length })
  s.accuse = (id) => {
    if (id === 'dog') s.solved = true
    else s.wrong++
    return s.solved
  }
  return s
}

// The dog: he likes meat and quiet people. Whoever runs at him sees him run too.
export const calm = 2.3, shyAt = 8.5, eats = 2.6, pieces = 6
export function befriend() {
  const d = { trust: 0, meat: pieces, phase: 'wary', time: 0, startled: 0, eating: 0, wait: 0, food: null, line: '' }
  // near: how far the player is, pace: how fast he walks. Says 'bolt', 'eat', 'eaten' or nothing.
  d.step = (dt, near, pace) => {
    if (d.phase === 'done') return null
    d.time += dt
    d.wait = max(0, d.wait - dt)
    if (d.phase === 'bolting') return null
    // The closer the friendlier he has to be already.
    const scared = pace > calm && near < shyAt + 1.5 * min(1, (pace - calm) / 2)
    // Whoever has just thrown him something may stand closer.
    const pushed = near < (d.food ? 1.5 : 2.4) - 2.2 * d.trust
    if ((scared || pushed) && d.wait <= 0) {
      d.startled++
      d.trust = max(0, d.trust - 0.22)
      d.eating = 0
      d.food = null
      d.phase = 'bolting'
      return 'bolt'
    }
    if (d.eating > 0) {
      d.eating -= dt
      if (d.eating <= 0) {
        d.trust = min(1, d.trust + (near < 4.5 ? 0.34 : 0.22))
        d.food = null
        return 'eaten'
      }
    }
    return null
  }
  // A piece of khorovats lands there.
  d.offer = (place) => {
    if (d.meat <= 0 || d.food || d.phase === 'bolting' || d.phase === 'done') return false
    d.meat--
    d.food = place
    return true
  }
  d.reached = () => { if (d.food && d.eating <= 0) d.eating = eats }
  d.settled = () => { d.phase = 'wary'; d.wait = 1.2 }
  d.ready = (near) => d.trust >= 0.95 && near < 2.2 && d.phase !== 'bolting'
  d.take = () => { d.phase = 'done' }
  return d
}
export function stars({ wrong }, { startled }) {
  const faults = wrong * 2 + max(0, startled - 1)
  return faults <= 1 ? 3 : faults <= 4 ? 2 : 1
}
