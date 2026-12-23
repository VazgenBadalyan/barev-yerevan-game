// Counts what people do on the front page and the highlight pages: do they press
// Play, watch the trailer, share. Only a site built with a counting key has this
// file, and the page works the same without it.
import { arrival, countPage, tally } from './counting.js'

const query = new URLSearchParams(location.search)
const highlight = location.pathname.match(/\/cards\/([\w-]+)\//)?.[1]
// A shared link passes through the front page on its way to the game. That is not a
// visit to this page, unless a phone stops here to read the note first.
const passing = query.has('start') && !window.phoneNote?.waiting

function button(link) {
  if (highlight) return 'highlight page'
  if (link.closest('#trailer')) return 'trailer'
  if (link.closest('#bingo')) return 'bingo'
  if (link.closest('#highlights')) return 'highlight list'
  return new URL(link.href).searchParams.get('start') === 'wish' ? 'celebrate 2027' : 'play now'
}

const seen = highlight
  ? ['highlight page opened', { highlight }]
  : ['front page opened', query.has('start') ? { arrived: arrival(location.search, '', location.origin) } : {}]

if (!passing && countPage(...seen)) {
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('a[href]')
      if (link) {
        const { pathname, hostname } = new URL(link.href)
        if (/\/play(\.html)?$/.test(pathname)) tally('play pressed', { button: button(link) })
        else if (hostname === 'github.com') tally('project page opened')
        return
      }
      const opens = e.target.closest?.('button[aria-controls]')?.getAttribute('aria-controls')
      if (opens === 'highlights' || opens === 'bingo') tally('list opened', { list: opens })
    },
    true,
  )
  addEventListener('shared', (e) => tally('shared', { what: 'game', how: e.detail }))
  addEventListener('phonenote', (e) => tally('phone note', { answer: e.detail }))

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
