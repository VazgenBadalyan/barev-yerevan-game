import { firstMinute } from './counting.js'

// Choose before allocating any canvases, even if the first frame is in landscape.
// A narrow desktop window by itself doesn't imply a phone.
export function isPhone(screen, coarse, touchPoints) {
  return (coarse || touchPoints > 0) && Math.min(screen.width, screen.height) < 600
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
  lighterKey = 'yerevan.lighter.v1',
  week = 7 * 24 * 3600e3
export function watchPhoneStart(browser, now = Date.now) {
  try {
    const storage = browser.sessionStorage
    const previous = storage.getItem(key)
    // The same phone would give up again tomorrow. It keeps the lighter city for
    // a week, and then gets another chance.
    const fell = previous === 'opened'
    const lately = () => {
      try {
        if (fell) browser.localStorage.setItem(lighterKey, String(now()))
        const age = now() - Number(browser.localStorage.getItem(lighterKey) || NaN)
        return age >= 0 && age < week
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
    // closes this page in the background, it gets one more quiet try as well.
    storage.setItem(key, interrupted || previous === 'loading' || fell ? 'recovery' : 'loading')
    browser.addEventListener('pagehide', clear, { once: true })
    // Retain the marker only for an explicit retry, never for Back or a
    // later visit in an otherwise healthy tab.
    let settle = () => {}
    const keep = () => {
      settle()
      mark('loading')
      browser.removeEventListener('pagehide', clear)
    }
    // A phone also closes pages that nobody looks at. That says nothing about the city.
    const opened = () => {
      const page = browser.document
      const watch = () => (page.hidden ? clear() : mark(recovery ? 'opened lighter' : 'opened'))
      watch()
      page.addEventListener('visibilitychange', watch)
      const minute = setTimeout(() => {
        settle()
        clear()
      }, firstMinute)
      settle = () => {
        clearTimeout(minute)
        page.removeEventListener('visibilitychange', watch)
      }
    }
    browser.document.getElementById('again')?.addEventListener('click', keep, { capture: true })
    return { recovery, interrupted, clear, keep, opened }
  } catch {
    return { recovery: false, interrupted: false, clear() {}, keep() {}, opened() {} }
  }
}
