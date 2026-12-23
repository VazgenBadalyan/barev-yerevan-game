// Counts visits: how many people come and from where, how long they stay, which
// missions, highlights and messages they open. It is off unless the site was built
// with a PostHog project key (see tools/counting.mjs). It never sends anything
// a player wrote, and it stays out of the way until the city is open. The front
// page uses this same file, see web/visits.js.
export const counting = import.meta.env?.COUNTING || null
const idKey = 'yerevan.visitor.v1',
  sittingKey = 'yerevan.sitting.v1',
  halfHour = 30 * 60e3,
  day = 24 * 3600e3

// PostHog joins events into one sitting by an id that starts with its time.
export function timedId(now, bytes = crypto.getRandomValues(new Uint8Array(16))) {
  const b = Uint8Array.from(bytes)
  for (let i = 0; i < 6; i++) b[i] = Math.floor(now / 2 ** (8 * (5 - i))) & 255
  b[6] = (b[6] & 15) | 112
  b[8] = (b[8] & 63) | 128
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

// How somebody got here. The front page and the highlight pages stand between
// a shared link and the game, so the page before this one is part of the answer.
export function arrival(search, before, here) {
  const query = new URLSearchParams(search),
    start = query.get('start')
  let page = null
  try {
    page = new URL(before)
    if (page.origin !== here) page = null
  } catch {}
  const home = page && !page.searchParams.has('start') && !/\/cards\//.test(page.pathname)
  if (start === 'wish') return query.has('at') ? 'message link' : 'celebrate 2027'
  if (start === 'card') return !query.has('card') ? 'highlight search' : home ? 'highlight list' : 'highlight link'
  if (start) return home ? 'bingo' : 'place link'
  return page ? 'play now' : 'game link'
}
// Enough to see that one kind of browser has trouble, and no more.
export function system(agent = '') {
  const first = (names) => names.find(([, sign]) => sign.test(agent))?.[0] ?? 'Other'
  return {
    $browser: first([
      ['Facebook Mobile', /FBAN|FBAV/],
      ['Instagram', /Instagram/],
      ['Microsoft Edge', /Edg/],
      ['Opera', /OPR|Opera/],
      ['Samsung Internet', /SamsungBrowser/],
      ['Yandex', /YaBrowser/],
      ['Firefox', /Firefox|FxiOS/],
      ['Chrome', /Chrome|CriOS/],
      ['Safari', /Safari/],
    ]),
    $os: first([
      ['iOS', /iPhone|iPad/],
      ['Android', /Android/],
      ['Windows', /Windows/],
      ['Mac OS X', /Mac OS X/],
      ['Chrome OS', /CrOS/],
      ['Linux', /Linux/],
    ]),
  }
}
// What went wrong, without anything in quotes or after a # or ?: those parts of an
// error can repeat words from a page or a link.
export const trouble = (error) =>
  String(error?.message ? (error.name || 'Error') + ': ' + error.message : error || 'unknown')
    .replace(/(["'`“‘])[^]*?["'`”’]/g, '…')
    .replace(/[?#]\S*/g, '')
    .slice(0, 120)

// Browsers can say "do not follow me". Then nothing is counted.
export const declined = (nav) => nav?.globalPrivacyControl === true || nav?.doNotTrack === '1'

export function counter(place, { post, keep, sitting, now = Date.now, id = timedId, always = {} }) {
  const read = (store, key) => {
    try {
      return JSON.parse(store?.getItem(key) || 'null')
    } catch {
      return null
    }
  }
  const write = (store, key, value) => {
    try {
      store?.setItem(key, JSON.stringify(value))
    } catch {}
  }
  const known = read(keep, idKey)
  // A random name for this browser. It says nothing about the player.
  const me = typeof known?.id === 'string' && /^[0-9a-f-]{36}$/.test(known.id) ? known.id : id(now())
  const visits = (known?.id === me && known.visits) || 0
  // The front page may be all somebody sees, and they are still the same person later.
  if (known?.id !== me) write(keep, idKey, { id: me, visits })
  let queue = [],
    from = null,
    pace = { frames: 0, time: 0, freezes: 0 },
    resumed = true,
    seat = read(sitting, sittingKey)
  function seated(at) {
    if (!(seat?.id && at - seat.last < halfHour && at - seat.start < day - halfHour)) seat = { id: id(at), start: at }
    seat.last = at
    write(sitting, sittingKey, seat)
    return seat.id
  }
  function add(event, details = {}) {
    const at = now()
    queue.push({
      event,
      timestamp: new Date(at).toISOString(),
      properties: { distinct_id: me, $session_id: seated(at), $process_person_profile: false, $lib: 'barev-yerevan', ...always, ...details },
    })
    if (queue.length > 60) queue = queue.slice(-60)
  }
  function flush(leaving = false) {
    if (!queue.length) return
    const batch = queue
    queue = []
    post(place.host + '/batch/', JSON.stringify({ api_key: place.key, batch }), leaving)
  }
  // Only the time the game is really on screen counts.
  function clock() {
    const seconds = Math.round((now() - from) / 1000)
    // A sleeping computer can hold one stretch open for a night.
    if (seconds > 0) {
      const smooth = pace.time > 2000 ? { fps: Math.round((1000 * pace.frames) / pace.time), freezes: pace.freezes } : {}
      add('time in the city', { seconds: Math.min(seconds, 4 * 3600), ...smooth })
    }
    pace = { frames: 0, time: 0, freezes: 0 }
  }
  return {
    visits,
    add,
    flush,
    open(details) {
      write(keep, idKey, { id: me, visits: visits + 1 })
      add('city opened', { visit: Math.min(visits + 1, 1000), ...details })
      from = now()
    },
    // One drawn frame. A long pause between two is a freeze the player felt.
    frame(ms) {
      // The first frame after a rest or another tab carries that whole time.
      const back = resumed
      resumed = false
      if (back || ms <= 0 || ms > 5000) return
      pace.frames++
      pace.time += ms
      if (ms > 250) pace.freezes++
    },
    show(on) {
      resumed = true
      if (on) return (from ??= now())
      if (from === null) return flush(true)
      clock()
      from = null
      flush(true)
    },
    // Long visits report as they go, so a crash loses minutes and not the evening.
    tick() {
      if (from !== null && now() - from > 5 * 60e3) {
        clock()
        from = now()
      }
      flush()
    },
  }
}

let one = null
// A link can start a mission before the city is open. Those few wait here.
const early = []
export function tally(event, details) {
  if (one) one.add(event, details)
  else if (counting && early.length < 10) early.push([event, details])
}
// Called for every drawn frame, so it only adds up numbers.
export const beat = (ms) => one?.frame(ms)
// Things to do that are not missions. Each one counts once in a visit.
const tried = new Set()
export function doing(activity) {
  if (!activity || !one || tried.has(activity)) return
  tried.add(activity)
  tally('activity started', { activity })
}

function connect() {
  if (!counting || declined(navigator) || !/^https:$/.test(location.protocol)) return null
  const store = (name) => {
    try {
      return globalThis[name]
    } catch {}
  }
  return counter(counting, {
    keep: store('localStorage'),
    sitting: store('sessionStorage'),
    always: { ...system(navigator.userAgent), phone: matchMedia('(pointer: coarse)').matches },
    // Plain text needs no permission round first, so it still gets out while a
    // page closes. A lost count is not worth a second try or an error on the screen.
    post: (url, body, leaving) =>
      fetch(url, { method: 'POST', headers: { 'content-type': 'text/plain' }, body, keepalive: leaving, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {}),
  })
}
// The links to the people behind the game: its code, and whoever made it.
export const about = (link) => (new URL(link.href).hostname === 'github.com' ? 'project page opened' : 'creator page opened')
// Where people came from: another site, or a link we marked ourselves with ?utm_source=reels.
export function origin() {
  let site = ''
  try {
    site = new URL(document.referrer).hostname
  } catch {}
  const mark = new URLSearchParams(location.search).get('utm_source') || ''
  return { ...(site && site !== location.hostname ? { site } : {}), ...(/^[\w.-]{1,40}$/.test(mark) ? { campaign: mark } : {}) }
}

// The front page and the highlight pages. They have no clock.
export function countPage(event, details) {
  one ??= connect()
  if (!one) return false
  one.add(event, { ...origin(), played: one.visits > 0, ...details })
  for (const q of early.splice(0)) one.add(...q)
  one.flush()
  addEventListener('pagehide', () => one.flush(true))
  document.addEventListener('visibilitychange', () => document.hidden && one.flush(true))
  return true
}

const waited = () => Math.round(performance.now() / 1000)
let opened = false
// Somebody who leaves before the city opens, or whose browser cannot open it,
// would otherwise look like somebody who never came.
export function notOpened(why, error) {
  if (opened) return
  opened = true
  const counts = connect()
  if (!counts) return
  for (const q of early.splice(0)) counts.add(...q)
  counts.add('city did not open', { why, seconds: waited(), ...(error ? { error: trouble(error) } : {}), arrived: arrival(location.search, document.referrer, location.origin), ...origin() })
  counts.flush(true)
}
export function watchOpening() {
  if (!counting) return
  addEventListener('pagehide', () => notOpened('left'))
  // A site can put links to its makers on the loading screen.
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('.byline a[href]')
    if (link) tally(about(link), { from: 'loading screen' })
  })
}

export function startCounting(details) {
  if (one) return
  opened = true
  one = connect()
  if (!one) return
  one.open({ loading: waited(), arrived: arrival(location.search, document.referrer, location.origin), ...origin(), ...details })
  for (const q of early.splice(0)) one.add(...q)
  document.addEventListener('visibilitychange', () => one.show(!document.hidden))
  addEventListener('pagehide', () => one.show(false))
  // A few are enough to know that something is broken.
  let errors = 0
  const wrong = (error, where) => ++errors <= 3 && one.add('game error', { error: trouble(error), ...(where ? { where } : {}) })
  addEventListener('error', (e) => e.error && wrong(e.error, String(e.filename || '').split(/[?#]/)[0].split('/').pop().slice(0, 60) + ':' + e.lineno + ':' + e.colno))
  addEventListener('unhandledrejection', (e) => wrong(e.reason))
  // Send now and then, when the browser has nothing better to do.
  setInterval(() => (globalThis.requestIdleCallback ?? setTimeout)(() => one.tick()), 25e3)
}
