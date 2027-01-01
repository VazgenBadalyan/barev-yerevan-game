// Runs the chapters of Narek's wedding day: what is open, the card before and after each one,
// the way to the next, and the pictures for the album. The tow truck, the cake and the party
// at Dvin are missions of their own; here they only get their place in the day.
import { chime } from '../sound.js'
import { tally } from '../counting.js'
import { crane, screen } from './stage.js'
import { chapters, dayBook, hearsay, order } from './chapters.js'
import { album, keepPicture } from './album.js'
import { suit } from './suit.js'
import { opening } from './opening.js'
import { phone } from './phone.js'
import { ring } from './ring.js'
import { door } from './door.js'
import { convoy } from './convoy.js'
import { shoe } from './shoe.js'
import { khash } from './khash.js'
import { barber, gate, morning } from './places.js'
import { stops } from '../cakePlan.js'
import { market } from '../vernissagePlan.js'

const makers = { narek: opening, suit, ring, door, convoy, shoe, khash }
// Where each one begins: its streets have to be there before anything is built on them.
const places = { narek: morning, suit: barber, ring: market.world(0, 13), door: gate, convoy: gate, shoe: stops[1], khash: stops[1] }
const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)

// game: { player, records, money(amount), on: { missions of their own by id }, enter(), exit(),
//   clear(), place(spot), drive(car, spot), daylight(minutes), and what each chapter asks for }
export function weddingDay(game) {
  const { records } = game
  const book = dayBook(() => records.scores)
  const ui = screen(press), film = crane(), handset = phone(game.player), made = {}
  let id = '', phase = '', now = null, age = 0, after = '', snap = false, light = null, own = ''
  const card = (...how) => {
    ui.playing(false)
    game.clear()
    game.stopped(true)
    return ui.card(...how)
  }
  const ctx = {
    ui, game, film, book,
    get marks() { return book.marks },
    mark: book.mark,
    // The chapter went from talking to driving, or to walking.
    turned() {
      film.cut()
      game.clear()
      ui.act(now.action)
      document.body.classList.toggle('dayHolds', !!now.holds)
      game.stopped(false)
    },
    // From the first part of a chapter to the mission that it opens.
    goTo(which) {
      leave(true)
      game.on[which]()
    },
    // The same picture as a moment ago goes into the album.
    picture: () => (snap = true),
    win(n, title, words) {
      if (phase !== 'play') return
      const best = records.scores[id] ?? 0
      records.record(id, n)
      if (n > best) game.money(500 * (n - best))
      chime(true)
      snap = true
      to('won')
      const next = book.after(id)
      card(`ԱՊՐԵՍ　/　${stars(n)}`, title, words + (!next && book.more ? '　·　More coming soon' : ''), [next ? ['KeyE', `${next.time}　${next.title}　→`] : ['KeyE', 'Done'], ['KeyR', 'Again'], ['Escape', 'Later']])
    },
    fail(small, title, words) {
      if (phase !== 'play') return
      book.failed(id)
      snap = true
      to('lost')
      card(small, title, words, [['KeyR', 'Try again'], ...(book.canSkip(id) ? [['KeyF', 'Let somebody else do it']] : []), ['Escape', 'Leave']])
    },
  }
  function to(what) {
    phase = what
    age = 0
    film.cut()
    document.body.classList.toggle('dayCard', what !== 'play')
    document.body.classList.toggle('dayHolds', !!now?.holds)
  }
  // again: after a failure. A chapter of several parts goes on where it went wrong.
  function start(which, again = false) {
    if (!book.ready(which)) return
    leave(true)
    if (!makers[which]) {
      if (which === 'album') return open()
      if (light === null) light = game.daylight()
      game.daylight({ cake: 17, wedding: 18 }[which] * 60)
      return game.on[which]?.()
    }
    if (game.request(places[which], chapters[order.indexOf(which)].title, () => start(which, again))) return
    id = which
    now = made[id] ??= makers[id](ctx)
    tally('mission started', { mission: id })
    if (light === null) light = game.daylight()
    game.enter()
    ui.show(true)
    ui.clear()
    const on = now.start(again)
    if (now.light) game.daylight(now.light)
    if (on) return begin()
    to('intro')
    const { small, title, words, go } = now.intro
    card(small, title, words, [['KeyE', go], ['Escape', 'Not today']])
  }
  function open() {
    album(book, () => game.back())
  }
  function leave(quiet = false) {
    if (!id) return
    now.stop()
    now = null
    id = phase = after = ''
    ui.show(false)
    document.body.classList.remove('dayCard', 'dayHolds')
    game.clear()
    if (quiet) return
    over()
    game.exit()
  }
  // After a mission of its own: the same card with the way on.
  function offer(done, line = '') {
    const next = book.after(done)
    if (!next || !book.open(next.id)) return false
    id = 'offer'
    now = { stop() {} }
    after = next.id
    ui.show(true)
    ui.clear()
    to('offer')
    card(`ՆԱՐԵԿԻ ՕՐԸ　/　${next.time}`, next.title, line || next.tease, [['KeyE', 'Go on　→'], ['Escape', 'Later']])
    return true
  }
  // Somebody gave up on a mission of its own, not for the first time.
  function instead(which) {
    if (!book.canSkip(which)) return over()
    id = which
    now = { stop() {} }
    ui.show(true)
    ui.clear()
    to('lost')
    card('ՆԱՐԵԿԻ ՕՐԸ　/　Narek’s day', 'Let somebody else do it?', 'The day has to go on. You can come back to this one whenever you like.', [['KeyF', 'Yes, somebody else'], ['Escape', 'I’ll try again later']])
  }
  // Back to the time it was before the wedding day.
  function over() {
    if (light !== null) game.daylight(light)
    light = null
  }
  function skip() {
    const was = id, next = book.after(was)
    book.skip(was)
    to('told')
    card('ԱՍՈՒՄ ԵՆ　/　They say', 'Somebody else did it', hearsay[was], [...(next ? [['KeyE', `${next.time}　${next.title}　→`]] : []), ['Escape', 'Later']])
  }
  function press(k) {
    if (!phase) return false
    if (k === 'Enter') k = 'KeyE'
    if (phase === 'play') {
      if (k === 'Escape' || k === 'KeyM' || k === 'KeyJ') {
        to('pause')
        card(chapters[order.indexOf(id)].hy, now.intro.title, now.pause, [['KeyE', 'Resume'], ['KeyR', 'Start again'], ['KeyF', 'Leave']])
        return true
      }
      if (ui.asking) return ui.answer(k) || !/^(Space|Key[QP])$/.test(k)
      return now.press?.(k) ?? false
    }
    if (phase === 'intro') {
      if (k === 'KeyE') begin()
      if (k === 'Escape') leave()
    } else if (phase === 'pause') {
      if (k === 'KeyE' || k === 'Escape') resume()
      if (k === 'KeyR') start(id, true)
      if (k === 'KeyF') leave()
    } else if (phase === 'won') {
      const next = book.after(id)?.id
      if (k === 'KeyE') next ? start(next) : leave()
      if (k === 'KeyR') start(id)
      if (k === 'Escape') leave()
    } else if (phase === 'lost') {
      if (k === 'KeyR' && makers[id]) start(id, true)
      if (k === 'KeyF' && book.canSkip(id)) skip()
      if (k === 'Escape') leave()
    } else if (phase === 'told') {
      const next = book.after(id)?.id
      if (k === 'KeyE' && next) start(next)
      if (k === 'Escape') leave()
    } else if (phase === 'offer') {
      const next = after
      if (k === 'KeyE') start(next)
      if (k === 'Escape') leave()
    }
    return true
  }
  function begin() {
    to('play')
    ui.playing(true)
    game.clear()
    game.stopped(false)
    ui.act(now.action)
    now.begin?.()
  }
  function resume() {
    phase = 'play'
    document.body.classList.remove('dayCard')
    film.cut()
    ui.playing(true)
    game.clear()
    game.stopped(false)
  }
  return {
    start, press, offer, instead, book,
    // Every frame, after he has been put into his pose.
    posture: (dt) => handset(dt, phase === 'play' && !!now?.calls),
    // The next picture belongs to this chapter.
    photo: (which) => (own = which),
    leave: () => leave(),
    get active() { return !!phase },
    get id() { return id },
    get phase() { return phase },
    get chapter() { return now },
    get paused() { return phase === 'pause' },
    // Nobody walks or drives while a card is open, or in a scene that is played on the spot.
    get frozen() { return !!phase && (phase !== 'play' || !!now?.holds || ui.asking) },
    get indoors() { return !!phase && !!now?.indoors },
    get driving() { return phase === 'play' && !!now?.drives },
    get prompt() { return phase === 'play' && !ui.asking ? (now?.prompt ?? '') : '' },
    impact: (hard) => now?.impact?.(hard),
    hit: (x, z, r, y) => !!now?.hit?.(x, z, r, y),
    top: (x, z, y) => now?.top?.(x, z, y) ?? -Infinity,
    open: (which) => book.open(which),
    // After the camera of the city has been put where it belongs.
    tick(dt, p, speed) {
      if (!phase || phase === 'pause' || phase === 'offer') return
      age += dt
      if (phase === 'play') now.play(dt, p, speed)
      else now.rest?.(dt, p)
      ui.tick(dt)
      if (ui.asking) ui.where(null)
      if (!phase) return
      if (phase !== 'play') now.view?.(dt, age, phase)
      else now.look?.(dt, age)
    },
    // Right after the picture was drawn.
    drawn(canvas) {
      if (own) (keepPicture(own, canvas), (own = ''))
      if (!snap || !id) return
      snap = false
      keepPicture(id, canvas)
    },
  }
}
