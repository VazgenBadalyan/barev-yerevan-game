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
// the first scene renders. A normal exit while loading clears it as well.
const key = 'yerevan.opening'
export function watchPhoneStart(browser) {
  try {
    const storage = browser.sessionStorage
    const previous = storage.getItem(key)
    const recovery = previous === 'loading'
    // A second interrupted attempt may be the browser repeatedly reopening
    // the same page. Stop before allocating graphics again.
    const interrupted = previous === 'recovery'
    storage.setItem(key, recovery || interrupted ? 'recovery' : 'loading')
    const clear = () => {
      try { storage.removeItem(key) } catch {}
    }
    browser.addEventListener('pagehide', clear, { once: true })
    // Retain the marker only for an explicit retry, never for Back or a
    // later visit in an otherwise healthy tab.
    const keep = () => {
      try { storage.setItem(key, 'loading') } catch {}
      browser.removeEventListener('pagehide', clear)
    }
    browser.document.getElementById('again')?.addEventListener('click', keep, { capture: true })
    return { recovery, interrupted, clear, keep }
  } catch {
    return { recovery: false, interrupted: false, clear() {}, keep() {} }
  }
}
