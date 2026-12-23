// Counts visits: how many people come, how long they stay, which missions,
// highlights and messages they open. It is off unless the site was built with a
// PostHog project key (see tools/counting.mjs). It never sends anything
// a player wrote, and it never runs before the city is open.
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

// Browsers can say "do not follow me". Then nothing is counted.
export const declined = (nav) => nav?.globalPrivacyControl === true || nav?.doNotTrack === '1'

export function counter(place, { post, keep, sitting, now = Date.now, id = timedId }) {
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
  let queue = [],
    from = null,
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
      properties: { distinct_id: me, $session_id: seated(at), $process_person_profile: false, $lib: 'barev-yerevan', ...details },
    })
    if (queue.length > 60) queue = queue.slice(-60)
  }
  function flush(leaving = false) {
    if (!queue.length) return
    const batch = queue
    queue = []
    post(place.host + '/batch/', JSON.stringify({ api_key: place.key, batch }), leaving)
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
    // Only the time the game is really on screen counts.
    show(on) {
      if (on) return (from ??= now())
      if (from === null) return
      const seconds = Math.round((now() - from) / 1000)
      from = null
      // A sleeping computer can hold one stretch open for a night.
      if (seconds > 0) add('time in the city', { seconds: Math.min(seconds, 4 * 3600) })
      flush(true)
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

export function startCounting(details) {
  if (!counting || one || declined(navigator) || !/^https:$/.test(location.protocol)) return
  const store = (name) => {
    try {
      return globalThis[name]
    } catch {}
  }
  one = counter(counting, {
    keep: store('localStorage'),
    sitting: store('sessionStorage'),
    // A lost count is not worth a second try or an error on the screen.
    post: (url, body, leaving) =>
      fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: leaving, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {}),
  })
  let site = ''
  try {
    site = new URL(document.referrer).hostname
  } catch {}
  one.open({ phone: matchMedia('(pointer: coarse)').matches, ...(site && site !== location.hostname ? { site } : {}), ...details })
  for (const q of early.splice(0)) one.add(...q)
  document.addEventListener('visibilitychange', () => one.show(!document.hidden))
  addEventListener('pagehide', () => one.show(false))
  // Send now and then, when the browser has nothing better to do.
  setInterval(() => (globalThis.requestIdleCallback ?? setTimeout)(() => one.flush()), 25e3)
}
