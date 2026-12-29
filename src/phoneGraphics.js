import { firstMinute } from './counting.js'

// Choose before allocating any canvases, even if the first frame is in landscape.
// A narrow desktop window by itself doesn't imply a phone.
export function isPhone(screen, coarse, touchPoints) {
  return (coarse || touchPoints > 0) && Math.min(screen.width, screen.height) < 600
}

// An iPad says it is a Mac, but no Mac has a touch screen. An iPhone that unfolds
// can be as large as one. Laptops with a touch screen stay computers, and so do the
// larger Android tablets.
export function isIpad(navigator) {
  return navigator.maxTouchPoints > 1 && /iPad|iPhone|Macintosh/.test(navigator.userAgent)
}

// "phone" is the small city, and the watch over how it opens. An iPad closes a page
// that takes too much memory just as a phone does, so it gets both. "tablet" is
// where it differs: it is fast enough for more pictures a second, and sharper ones.
export function whichDevice(screen, coarse, navigator) {
  const small = isPhone(screen, coarse, navigator.maxTouchPoints)
  const tablet = !small && isIpad(navigator)
  return { phone: small || tablet, tablet }
}

// Paint in the original coordinate space. Keep small lettering legible while
// limiting both sides of the long shared street-sign atlas and its total area.
export function paintSize(w, h, phone, recovery, maxSide) {
  const scale = phone ? Math.max(recovery ? 0.25 : 1 / 3, 28 / Math.min(w, h)) : 1
  const side = phone ? Math.min(recovery ? 2048 : 4096, maxSide) : maxSide
  const ratio = Math.min(1, scale, side / Math.max(w, h))
  return [Math.max(1, Math.floor(w * ratio)), Math.max(1, Math.floor(h * ratio))]
}

// A killed web process can't report an exception. Leave a per-tab marker until
// the city has stood for a while. A normal exit clears it. Most phones that give
// up do so right after the opening, when the last people and pictures arrive, so
// the first minute in the city still belongs to it.
const key = 'yerevan.opening',
  // The first version of this opening was heavier. What it wrote down says nothing
  // about this one, so every phone tries it once.
  lighterKey = 'yerevan.lighter.v3',
  extrasKey = 'yerevan.extras.v2',
  week = 7 * 24 * 3600e3
// What a phone gets after the city has opened, one after another, see extras.js.
export const extraNames = ['people', 'shadows', 'reflections', 'pictures', 'animals']
// How many extras the city may still get after it gave up during this one. With
// all of them it is simply too much for this phone, so then only the people come.
const stopBefore = (begun) => (begun > extraNames.length ? 1 : begun - 1)
export function watchPhoneStart(browser, now = Date.now) {
  try {
    const storage = browser.sessionStorage
    const previous = storage.getItem(key)
    const recent = (time) => now() - time >= 0 && now() - time < week
    // The city gave up during this extra. The first time, the next visit stops
    // before that one. Browsers show an error page after two of these in a row, so
    // the second time the phone gets the lighter city at once.
    const begun = Number(/^opened (\d+)$/.exec(previous ?? '')?.[1] ?? NaN)
    let most = Infinity,
      again = false
    try {
      const kept = JSON.parse(browser.localStorage.getItem(extrasKey) || '{}')
      if (recent(kept.at)) {
        most = kept.most
        again = true
      }
      if (begun >= 1 && !again) {
        most = stopBefore(begun)
        browser.localStorage.setItem(extrasKey, JSON.stringify({ most, at: now() }))
      }
    } catch {
      if (begun >= 1) most = stopBefore(begun)
    }
    // The same phone would give up again tomorrow. It keeps the lighter city for
    // a week, and then gets another chance.
    const fell = begun === 0 || (begun >= 1 && again)
    const lately = () => {
      try {
        if (fell) browser.localStorage.setItem(lighterKey, String(now()))
        return recent(Number(browser.localStorage.getItem(lighterKey) || NaN))
      } catch {
        return false
      }
    }
    const known = lately()
    // A second interrupted attempt may be the browser repeatedly reopening
    // the same page. Stop before allocating graphics again.
    const interrupted = previous === 'recovery' || previous === 'opened lighter'
    const recovery = !interrupted && (previous === 'loading' || fell || known)
    const mark = (value) => {
      try { storage.setItem(key, value) } catch {}
    }
    const clear = () => {
      try { storage.removeItem(key) } catch {}
    }
    // A phone that only remembers last week's trouble begins like any other: when it
    // closes this page in the background, it gets one more quiet try as well. The page
    // that only says there was trouble opens no city. When the phone closes that one,
    // nothing went wrong, and whoever comes back gets the lighter city.
    storage.setItem(key, !interrupted && (previous === 'loading' || fell) ? 'recovery' : 'loading')
    browser.addEventListener('pagehide', clear, { once: true })
    // Retain the marker only for an explicit retry, never for Back or a
    // later visit in an otherwise healthy tab.
    let settle = () => {}
    const keep = () => {
      settle()
      stands = false
      mark('loading')
      browser.removeEventListener('pagehide', clear)
    }
    // A phone also closes pages that nobody looks at. That says nothing about the city.
    let extra = 0,
      watch = null,
      minute = 0,
      stands = false,
      elsewhere = false
    const page = browser.document
    const note = () => (recovery ? 'opened lighter' : 'opened ' + extra)
    const forMinute = () => {
      clearTimeout(minute)
      minute = setTimeout(() => {
        settle()
        clear()
      }, firstMinute)
    }
    const look = () => {
      watch = () => (page.hidden ? clear() : mark(note()))
      watch()
      page.addEventListener('visibilitychange', watch)
      forMinute()
      settle = () => {
        clearTimeout(minute)
        page.removeEventListener('visibilitychange', watch)
        watch = null
      }
    }
    const opened = () => {
      stands = true
      if (elsewhere) clear()
      else look()
    }
    // Written down before each extra. The minute begins anew, because the last one
    // can come late when the connection is slow.
    const begin = (number) => {
      extra = number
      if (!stands || elsewhere) return
      if (!watch) return look()
      watch()
      forMinute()
    }
    // On Mount Aragats the city is not drawn, and the mountain needs memory of its own.
    // A phone that gives up there, or on the way back, says nothing about the last extra.
    // After that only the next extra is watched again.
    const away = (yes) => {
      elsewhere = yes
      if (!yes || !stands) return
      settle()
      clear()
    }
    // The graphics were taken away and came back, and the page opens anew. When that
    // happened in front of somebody's eyes right after an extra, that extra was too
    // much, just as if the phone had closed the page.
    const dropped = (shown) => {
      const blame = shown && watch
      settle()
      stands = false
      if (!blame) return clear()
      mark(note())
      browser.removeEventListener('pagehide', clear)
    }
    browser.document.getElementById('again')?.addEventListener('click', keep, { capture: true })
    return {
      recovery,
      interrupted,
      clear,
      keep,
      opened,
      begin,
      away,
      dropped,
      most: recovery ? Math.min(most, 1) : most,
      // What it was busy with, for the count of crashes.
      extra: () => (extra > extraNames.length ? 'all' : (extraNames[extra - 1] ?? 'none')),
    }
  } catch {
    return { recovery: false, interrupted: false, clear() {}, keep() {}, opened() {}, begin() {}, away() {}, dropped() {}, extra: () => 'none', most: Infinity }
  }
}
