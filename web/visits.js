// Counts what people do on the pages around the game: how far down they read, what
// they press, how much of the trailer they watch. Only a site built with a counting
// key has this file, and the pages work the same without it.
import { about, arrival, countPage, tally } from './counting.js'

const query = new URLSearchParams(location.search)
const highlight = location.pathname.match(/\/cards\/([\w-]+)\//)?.[1]
// The page of one shared message.
const message = /^\/m\/[\w-]+$/.test(location.pathname)
const contribute = /\/contribute(\.html)?$/.test(location.pathname)
// The list of all highlights, and the page that says what the game is.
const list = /\/cards\/$/.test(location.pathname)
const facts = /\/(about(\.html)?|hy\/|ru\/)$/.test(location.pathname)
// A shared link passes through the front page on its way to the game. That is not a
// visit to this page, unless a phone stops here to read the note first.
const passing = query.has('start') && !window.phoneNote?.waiting

// The parts of the page, from top to bottom, as the charts name them.
const parts = [
  ['#trailer', 'trailer'],
  ['#bingo', 'bingo'],
  ['#kentron', 'drive through yerevan'],
  ['#highlights', 'highlight list'],
  ['#celebrate', 'celebrate 2027'],
  ['.missions', 'missions'],
  ['.contribute', 'add your street'],
  ['.ways', 'three cards'],
  ['footer', 'bottom'],
]
const part = (spot) =>
  highlight ? 'highlight page' : message ? 'message page' : contribute ? 'contribute page' : list ? 'highlight list page' : facts ? 'about page' : (parts.find(([is]) => spot.closest(is))?.[1] ?? 'top')

function pressed(link) {
  const { pathname, hostname, searchParams } = new URL(link.href)
  const from = part(link)
  if (/\/play(\.html)?$/.test(pathname)) {
    const start = searchParams.get('start'),
      card = searchParams.get('card')
    tally('play pressed', {
      button: start === 'wish' ? 'celebrate 2027' : from === 'top' ? 'play now' : from,
      seconds: Math.round(performance.now() / 1000),
      ...(card ? { highlight: card } : start && !/^(wish|card)$/.test(start) ? { mission: start } : {}),
    })
  } else if (message) {
    const to = !searchParams.has('start') ? (pathname === '/' ? 'explore yerevan' : 'another message') : searchParams.has('at') ? 'see it on the spot' : 'leave your own'
    tally('message page pressed', { to })
  } else if (hostname === 'github.com' || link.closest('.byline')) tally(about(link), { from })
  else if (link.getAttribute('href')[0] === '#') tally('shortcut pressed', { to: link.getAttribute('href').slice(1), from })
}

const seen = highlight
  ? ['highlight page opened', { highlight }]
  : message
    ? ['message page opened', {}]
    : contribute
      ? ['contribute page opened', {}]
      : list
        ? ['highlight list page opened', {}]
        : facts
          ? ['about page opened', { language: document.documentElement.lang }]
          : [
              'front page opened',
              { loading: Math.round(performance.now() / 100) / 10, ...(query.has('start') ? { arrived: arrival(location.search, '', location.origin) } : {}) },
            ]

if (!passing && countPage(...seen)) {
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('a[href]')
      if (link) return pressed(link)
      const square = e.target.closest?.('#bingo [data-start]')
      if (square) return tally('bingo square picked', { mission: square.dataset.start })
      const opens = e.target.closest?.('button[aria-controls]')?.getAttribute('aria-controls')
      if (opens === 'highlights' || opens === 'bingo') tally('list opened', { list: opens })
    },
    true,
  )
  addEventListener('shared', (e) => tally('shared', { what: 'game', how: e.detail }))
  // A heart or an answer from the page of a message, or an email left for updates. Never
  // the words or the address.
  addEventListener('said', (e) => tally(e.detail, { from: message ? 'message page' : facts ? 'about page' : 'front page' }))
  addEventListener('phonenote', (e) => tally('phone note', { answer: e.detail }))
  document.addEventListener('toggle', (e) => e.target.matches?.('details[open]') && tally('more stories opened'), true)
  if (!highlight && !message && !contribute && !list && !facts) {
    readingTime()
    howFar()
  }

  const trailer = document.getElementById('trailer'),
    film = trailer?.querySelector('video')
  if (film) {
    let furthest = 0,
      playing = false
    film.addEventListener('playing', () => {
      if (!playing) tally('trailer started')
      playing = true
    })
    film.addEventListener('timeupdate', () => {
      if (playing && film.duration) furthest = Math.max(furthest, film.currentTime / film.duration)
    })
    const stopped = () => {
      if (!playing) return
      // The last frames often go by without a report.
      const percent = film.ended || furthest > 0.97 ? 100 : Math.round(furthest * 100)
      tally('trailer watched', { percent, finished: percent === 100 })
      playing = false
      furthest = 0
    }
    trailer.addEventListener('close', stopped)
    addEventListener('pagehide', stopped, true)
  }
}

// Only the time the page is really on screen counts. Asking the window first puts
// this in the queue before the page sends what it has.
function readingTime() {
  let from = document.hidden ? null : performance.now()
  const rest = () => {
    const seconds = from === null ? 0 : Math.round((performance.now() - from) / 1000)
    from = null
    if (seconds > 0) tally('time on the front page', { seconds: Math.min(seconds, 4 * 3600) })
  }
  addEventListener('visibilitychange', () => (document.hidden ? rest() : (from ??= performance.now())), true)
  addEventListener('pagehide', rest, true)
}
// A part counts once, after a second in the middle of the screen, so a jump down
// the page does not count what it flies past. The browser does the watching.
function howFar() {
  if (!window.IntersectionObserver) return
  const waits = new Map()
  const watch = new IntersectionObserver(
    (all) => {
      for (const { target, isIntersecting } of all) {
        clearTimeout(waits.get(target))
        if (!isIntersecting) continue
        waits.set(
          target,
          setTimeout(() => {
            watch.unobserve(target)
            tally('part of the page seen', { part: part(target) })
          }, 1000),
        )
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  )
  for (const section of document.querySelectorAll('.city-story > section')) watch.observe(section)
}
