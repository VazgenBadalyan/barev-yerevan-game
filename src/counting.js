// Counts visits: how many people come and from where, how long they stay, which
// missions, highlights and messages they open. It is off unless the site was built
// with a PostHog project key (see tools/counting.mjs). It never sends anything
// a player wrote, and it stays out of the way until the city is open. The front
// page uses this same file, see web/visits.js. It is published there as it is, so
// it cannot import anything.

export const counting = import.meta.env?.COUNTING || null
const idKey = 'yerevan.visitor.v1',
  sittingKey = 'yerevan.sitting.v1',
  halfHour = 30 * 60e3,
  day = 24 * 3600e3
// How long the city has to stand before an opening counts as a good one.
export const firstMinute = 60e3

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
  const first = (names) => names.find((q) => q[1].test(agent))?.[0] ?? 'Other'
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
// Which kind of phone it is, as far as its browser says. Phones of one size and age
// close a page at the same point, so this shows whether only some of them do.
export function phoneKind(agent = '', screen, ratio = 1) {
  const number = (pattern) => pattern.exec(agent)?.slice(1).join('.')
  const ios = /iPhone|iPad/.test(agent) && number(/ OS (\d+)[_.](\d+)/),
    safari = number(/Version\/(\d+)\.(\d+)/)
  const sides = screen ? [screen.width, screen.height].sort((a, b) => a - b).join('x') + '@' + ratio : ''
  return { ...(ios ? { ios } : {}), ...(safari ? { safari } : {}), ...(sides ? { screen: sides } : {}) }
}
// What went wrong, without anything in quotes or after a # or ?: those parts of an
// error can repeat words from a page or a link. A picture or script that did not
// load gives only an event, which says what kind of thing it was.
export const trouble = (error) =>
  String(
    error?.message
      ? (error.name || 'Error') + ': ' + error.message
      : error?.type
        ? [error.type, error.target?.tagName].filter(Boolean).join(' ')
        : error || 'unknown',
  )
    .replace(/(["'`“‘])[^]*?["'`”’]/g, '…')
    .replace(/[?#]\S*/g, '')
    .slice(0, 120)

// Browsers can say "do not follow me". Then nothing is counted.
export const declined = (nav) => nav?.globalPrivacyControl === true || nav?.doNotTrack === '1'

// Written without unpacking its arguments: the small script on the page has to be
// readable for old phones too, if only to tell them to use a computer.
export function counter(place, how) {
  const post = how.post,
    keep = how.keep,
    sitting = how.sitting,
    now = how.now || Date.now,
    id = how.id || timedId,
    always = how.always || {},
    state = how.state || (() => null)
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
    last = null,
    asked = null,
    waits = [],
    seat = read(sitting, sittingKey)
  function seated(at) {
    if (!(seat?.id && at - seat.last < halfHour && at - seat.start < day - halfHour)) seat = { id: id(at), start: at }
    seat.last = at
    write(sitting, sittingKey, seat)
    return seat.id
  }
  function add(event, details = {}) {
    const at = now()
    last = { what: details.activity || event, at }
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
    return post(place.host + '/batch/', JSON.stringify({ api_key: place.key, batch }), leaving)
  }
  // Only the time the game is really on screen counts.
  function clock() {
    const seconds = Math.round((now() - from) / 1000)
    // A sleeping computer can hold one stretch open for a night.
    if (seconds > 0) {
      const smooth = pace.time > 2000 ? { fps: Math.round((1000 * pace.frames) / pace.time), freezes: pace.freezes } : {}
      add('time in the city', { seconds: Math.min(seconds, 4 * 3600), ...smooth, ...state() })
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
    // Asked once a second: what happened last, and by how much the page was late, at
    // most, in the last ten times. This also runs while the picture rests.
    recent() {
      const at = now()
      if (asked !== null) waits = [Math.max(0, at - asked - 1000), ...waits.slice(0, 9)]
      asked = at
      return { pause: Math.max(0, ...waits), ...(last ? { last: last.what, ago: Math.round((at - last.at) / 1000) } : {}) }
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

// An iPad with a trackpad points like a computer, and it calls itself a Mac.
export const touchFirst = (navigator, coarse = matchMedia('(pointer: coarse)').matches) =>
  coarse || (navigator.maxTouchPoints > 1 && /iPad|Macintosh/.test(navigator.userAgent))

// What the game itself knows about its state, see phoneLog.js.
function cityState() {
  try {
    return globalThis.window?.cityState?.() ?? null
  } catch {
    return null
  }
}
const build = () => (globalThis.window?.cityBuild ? { build: window.cityBuild } : {})
function connect() {
  // The page started to count before the game was here.
  if (globalThis.window?.cityCounts) return window.cityCounts
  if (!counting || declined(navigator) || !/^https:$/.test(location.protocol)) return null
  const store = (name) => {
    try {
      return globalThis[name]
    } catch {}
  }
  return counter(counting, {
    keep: store('localStorage'),
    sitting: store('sessionStorage'),
    always: {
      ...system(navigator.userAgent),
      phone: touchFirst(navigator),
      ...(touchFirst(navigator) ? phoneKind(navigator.userAgent, globalThis.screen, globalThis.devicePixelRatio) : {}),
    },
    state: cityState,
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
const came = () => globalThis.window?.cityCame ?? { arrived: arrival(location.search, document.referrer, location.origin), ...origin() }
// Follows the opening from its first second, in the small script that comes with
// the page (web/load.js). The game itself is still megabytes away then, and somebody
// who leaves, or whose phone gives up, would otherwise look like somebody who never
// came. "again" says why the page started over by itself.
const loadingKey = 'yerevan.loading.v1',
  cameKey = 'yerevan.came.v1'
// Treat the session marker as untrusted even when restoring a previous
// version. Only the twelve municipal names are valid event dimensions.
const districts = new Set(['Arabkir', 'Kentron', 'Kanaker-Zeytun', 'Davtashen',
  'Nork-Marash', 'Nor Nork', 'Avan', 'Ajapnyak', 'Malatia-Sebastia',
  'Erebuni', 'Shengavit', 'Nubarashen'])
const districtField = name => districts.has(name) ? { district:name } : {}

export function watchOpening(again) {
  const counts = connect()
  if (!counts) return null
  window.cityCounts = counts
  // A page that loads anew seems to come from itself. What brought the visitor
  // here is what it was the first time.
  let how = came()
  try {
    const first = performance.getEntriesByType('navigation')[0]?.type === 'reload' && JSON.parse(sessionStorage.getItem(cameKey))
    if (first) how = first
    else sessionStorage.setItem(cameKey, JSON.stringify(how))
  } catch {}
  window.cityCame = how
  let step = 'page',
    away = document.hidden,
    over = false
  // A page that is killed cannot say so. What it wrote down here is still there
  // when the browser opens the same tab again.
  const note = (value) => {
    try {
      if (value) sessionStorage.setItem(loadingKey, JSON.stringify(value))
      else sessionStorage.removeItem(loadingKey)
    } catch {}
  }
  // Which half of a trial, once the game knows it, see drawTrial.js.
  const half = () => window.cityHalf || undefined
  const write = () => note({ step, away, seconds: waited(), half: half() })
  let before = null
  try {
    before = JSON.parse(sessionStorage.getItem(loadingKey))
  } catch {}
  const send = (event, details) => {
    counts.add(event, details)
    return counts.flush(true)
  }
  if (before?.city >= 0) {
    counts.add('city crashed', {
      // Not unpacked, see counter(). What is undefined is not sent.
      ...before,
      district: districtField(before.district).district,
      city: undefined,
      at: undefined,
      seconds: before.city,
      // Until 28 December 2026 only the first minute was watched. Leave these out to compare.
      late: before.city * 1000 >= firstMinute,
      lighter: !!before.lighter,
      ...(before.extra ? { extra: String(before.extra) } : {}),
      // From the last sign of life to this new page. A page that hung first is silent for long.
      ...(before.at ? { silent: Math.max(0, Math.round((Date.now() - before.at) / 1000)) } : {}),
      ...came(),
    })
  }
  else if (before?.step)
    counts.add('city did not open', {
      why: before.error ? 'error' : before.away ? 'closed while away' : 'crashed',
      step: String(before.step),
      seconds: Number(before.seconds) || 0,
      ...(before.error ? { error: trouble(before.error) } : {}),
      ...(before.half ? { half: String(before.half) } : {}),
      ...came(),
    })
  send('loading step', { step, seconds: waited(), ...(again ? { again } : {}), ...came() })
  write()
  const writing = setInterval(write, 2000)
  function end() {
    over = true
    clearInterval(writing)
    note(null)
  }
  const failed = (why, error) => {
    if (over) return
    end()
    const what = { step, seconds: waited(), ...(half() ? { half: half() } : {}), ...(error ? { error: trouble(error) } : {}) }
    const sent = send('city did not open', { why, ...what, ...came() })
    if (!error) return
    // Without a connection this cannot be told now. The next try tells it.
    note(what)
    Promise.resolve(sent).then((arrived) => arrived && note(null))
  }
  addEventListener('pagehide', () => failed('left'))
  document.addEventListener('visibilitychange', () => {
    if (over) return
    away = document.hidden
    write()
    if (away) send('loading step', { step: 'went away', from: step, seconds: waited() })
  })
  // A site can put links to its makers on the loading screen.
  document.addEventListener('click', (e) => {
    const link = !over && e.target.closest?.('.byline a[href]')
    if (link) send(about(link), { from: 'loading screen' })
  })
  return {
    reached(name) {
      if (over) return
      step = name
      write()
      send('loading step', { step, seconds: waited() })
    },
    failed: (error) => failed('error', error),
    lost: (error) => over || send('loading step', { step: 'game lost', from: step, error: trouble(error), seconds: waited() }),
    startOver(reason, error) {
      if (over) return
      end()
      send('loading step', { step: 'starts over', from: step, reason, error: trouble(error), seconds: waited() })
    },
    // A phone can give up at any moment of a visit. As long as somebody looks at the
    // city, the page writes down that it is alive and what it is doing.
    opened(lighter, extra, district) {
      if (over) return
      end()
      const begun = Date.now()
      const stay = () =>
        note(
          document.hidden
            ? null
            : { ...cityState(), ...counts.recent(), ...build(), ...districtField(district?.()), at: Date.now(), city: Math.round((Date.now() - begun) / 1000), lighter: !!lighter, extra: extra?.() },
        )
      stay()
      const staying = setInterval(stay, 1000)
      const settled = () => {
        clearInterval(staying)
        document.removeEventListener('visibilitychange', stay)
        note(null)
      }
      document.addEventListener('visibilitychange', stay)
      addEventListener('pagehide', settled, { once: true })
    },
  }
}

export function startCounting(details) {
  if (one) return
  one = connect()
  if (!one) return
  one.open({ loading: waited(), ...build(), ...came(), ...details })
  for (const q of early.splice(0)) one.add(...q)
  // At once: a phone that gives up a moment later did open the city.
  one.flush(true)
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
