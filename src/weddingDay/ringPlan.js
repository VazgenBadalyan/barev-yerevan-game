// "Who has the ring?": what the witnesses know, who really has it, and how to get it back
// from him. No browser code.
const { hypot, max, min } = Math

// Each of them answers one question for free. A second one costs two minutes of the day.
export const witnesses = [
  {
    id: 'grill', who: 'Garnik, khorovats', hello: 'Narek! My king! You sang on this table last night. I had to buy a new table.',
    ask: [
      ['Did he have the ring here?', 'He showed it to everyone. He showed it to the meat. Then he put it back in his pocket, next to a pork rib.', 'He had the ring at the khorovats place, in a pocket with a pork rib.'],
      ['When did he leave?', 'At half past twelve. He took leftovers in paper, “for my best man number two”. I thought that was you, Aram.', 'He left with leftover meat for “best man number two”. That was not Aram.'],
    ],
  },
  {
    id: 'nardi', who: 'Rafik, nardi', hello: 'Ah, the groom. He owes me nothing. I want that written down.',
    ask: [
      ['Did he bet the ring?', 'He tried! I said no, son, a ring is not a checker. He wrapped it in the paper with his meat so he would not bet it again.', 'He wrapped the ring in the paper, together with the meat.'],
      ['Who won?', 'Me. Eleven times. He bet his shoes, his watch and Sunday lunch. I am coming on Sunday.', 'Rafik won eleven games. The ring was never on the table.'],
    ],
  },
  {
    id: 'taxi', who: 'Valod, taxi', hello: 'You again. He was sick in my car. Only a little. I tell everyone.',
    ask: [
      ['Where did you drop him?', 'Here, at the market. He sat on the kerb and gave his whole paper bag to somebody. Very polite. He shook his paw.', 'At the market he gave the whole paper bag to somebody and shook his paw.'],
      ['Did you see a ring?', 'I saw a pink car, a tow truck and the future. No ring.', 'Valod saw no ring in his taxi.'],
    ],
  },
]
export const accused = [
  { id: 'grill', name: 'Garnik, the khorovats man', no: 'Me? I gave him a discount! Out of my smoke!' },
  { id: 'nardi', name: 'Rafik, the nardi player', no: 'I am a nardi player, not a thief. A nardi player waits until you give it to him.' },
  { id: 'taxi', name: 'Valod, the taxi driver', no: 'If I had a gold ring, would I drive this car?' },
  { id: 'dog', name: '“Best man number two”', yes: 'The paper bag. The paw. Oh no. The dog has the ring.' },
]
export function inquiry() {
  const s = { asked: new Set(), met: new Set(), notes: [], extra: 0, wrong: 0, solved: false }
  const answers = (id) => [...s.asked].filter((k) => k.startsWith(id + '/')).length
  s.ask = (id, i) => {
    const w = witnesses.find((q) => q.id === id), k = id + '/' + i
    if (!w?.ask[i]) return ''
    if (!s.asked.has(k)) {
      if (answers(id)) s.extra++
      s.asked.add(k)
      s.notes.push(w.ask[i][2])
    }
    s.met.add(id)
    return w.ask[i][1]
  }
  s.knows = (id, i) => s.asked.has(id + '/' + i)
  s.free = (id) => !answers(id)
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
    const pushed = near < 2.6 - 2.2 * d.trust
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
export function stars({ extra, wrong }, { startled }) {
  const faults = extra + wrong * 2 + max(0, startled - 1)
  return faults <= 1 ? 3 : faults <= 4 ? 2 : 1
}
