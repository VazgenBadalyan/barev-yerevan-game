// Narek's wedding day, from the tow truck to the khash of the next morning. One chapter opens
// the next. What is remembered between visits: which were skipped, how often one went wrong,
// and the marks a chapter leaves on the rest of the day (the suit he wears, the dents).
// Rules only, no browser code.
export const chapters = [
  { id: 'narek', time: '10:00', title: 'Where is Narek?', hy: 'Ո՞ւր է Նարեկը', tease: 'The groom is missing. So is his car.' },
  { id: 'suit', time: '11:30', title: 'The suit', hy: 'Կոստյումը', tease: 'He lost it at nardi. You get it back. Quietly.' },
  { id: 'ring', time: '13:00', title: 'Who has the ring?', hy: 'Ո՞ւմ մոտ է մատանին', tease: 'Three witnesses. One of them has four legs.' },
  { id: 'door', time: '14:30', title: 'The door', hy: 'Դուռը', tease: 'Her brothers are waiting. They want money.' },
  { id: 'convoy', time: '16:00', title: 'The convoy', hy: 'Շարասյունը', tease: 'Four cars, one drum, no patience.' },
  { id: 'cake', time: '17:00', title: 'Wedding Express', hy: 'Հարսանեկան տորթը', tease: 'Everyone is at Dvin. The cake is not.' },
  { id: 'wedding', time: '18:00', title: 'A wedding at Dvin', hy: 'Հարսանիք Դվինում', tease: 'Eat, dance, and say something nice.' },
  { id: 'shoe', time: '23:00', title: 'The stolen shoe', hy: 'Գողացված կոշիկը', tease: 'The bride has one shoe. Somebody has the other.' },
  { id: 'khash', time: '07:00', title: 'Khash at seven', hy: 'Խաշ՝ առավոտյան յոթին', tease: 'Four passengers. Please, no sudden braking.' },
  { id: 'album', time: '12:00', title: 'The album', hy: 'Ալբոմը', tease: 'What really happened.' },
]
export const order = chapters.map((q) => q.id)
// So many chapters can be played for now. The others are built but not shown anywhere.
export const ready = 2
export const shown = chapters.slice(0, ready)
// So many tries before somebody else may do it for him.
export const patience = 3
const key = 'yerevan.weddingDay.v1'
const numbers = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([k, v]) => order.includes(k) && Number.isInteger(v) && v > 0))

export function dayBook(scores, store, count = ready) {
  const there = (id) => order.indexOf(id) >= 0 && order.indexOf(id) < count
  const own = { skipped: new Set(), fails: {}, marks: {} }
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(key) || '{}')
    for (const id of saved.skipped ?? []) if (order.includes(id)) own.skipped.add(id)
    own.fails = numbers(saved.fails)
    if (saved.marks && typeof saved.marks === 'object' && !Array.isArray(saved.marks)) own.marks = saved.marks
  } catch {}
  function keep() {
    try {
      store?.setItem(key, JSON.stringify({ skipped: [...own.skipped], fails: own.fails, marks: own.marks }))
    } catch {}
  }
  const book = {
    marks: own.marks,
    mark(change) {
      Object.assign(own.marks, change)
      keep()
    },
    won: (id) => (scores()[id] ?? 0) > 0 || (id === 'album' && !!own.marks.album),
    skipped: (id) => own.skipped.has(id) && !book.won(id),
    passed: (id) => book.won(id) || own.skipped.has(id),
    // Whoever has played one before the story began may always play it again.
    open(id) {
      const i = order.indexOf(id)
      if (!there(id)) return false
      return i === 0 || book.won(id) || own.skipped.has(id) || (i > 0 && book.passed(order[i - 1]))
    },
    before: (id) => chapters[order.indexOf(id) - 1] ?? null,
    ready: there,
    after: (id) => (there(chapters[order.indexOf(id) + 1]?.id) ? chapters[order.indexOf(id) + 1] : null),
    // The last one for now, and not the last of the day.
    get more() { return count < chapters.length },
    // The first one that is still to do.
    get next() {
      return chapters.find((q) => there(q.id) && !book.passed(q.id)) ?? null
    },
    get done() {
      return order.filter((id) => there(id) && book.passed(id)).length
    },
    failed(id) {
      own.fails[id] = (own.fails[id] ?? 0) + 1
      keep()
      return own.fails[id]
    },
    canSkip: (id) => (own.fails[id] ?? 0) >= patience && !book.passed(id),
    skip(id) {
      if (!order.includes(id)) return
      own.skipped.add(id)
      keep()
    },
  }
  return book
}
// What everybody says happened, when the player let somebody else do it.
export const hearsay = {
  narek: 'The tow truck driver heard the snoring himself, pulled over and drove Narek back for a coffee.',
  suit: 'Uncle Vahan talked to the lady for two hours. She gave him the suit, a jar of jam and her opinion.',
  ring: 'The dog came back by himself. He put the ring on Narek’s shoe and went to sleep.',
  door: 'The brothers got hungry. Somebody opened a jar of pickles in the yard and the door was free.',
  convoy: 'Everybody found their own way to Dvin. Uncle Vahan went by way of Gyumri.',
  cake: 'Arsen carried the cake to Dvin himself, on foot. Nobody knows how.',
  wedding: 'You fell asleep at table seven. They say it was beautiful.',
  shoe: 'The thief got hungry and swapped the shoe for a plate of dolma.',
  khash: 'Nobody could move. So the khash came to them, in a pot, in a taxi.',
}
