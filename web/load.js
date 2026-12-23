// Runs inline before fetching the game, including on direct /play links from chat.
import { isPhone, watchPhoneStart } from '../src/phoneGraphics.js'

const loader = document.getElementById('loading')
const bar = document.getElementById('bar')
const progress = document.getElementById('progress')
const again = document.getElementById('again')
const send = document.getElementById('desktopLink')
const canvas = document.getElementById('game')
const phone = isPhone(screen, matchMedia('(pointer: coarse)').matches, navigator.maxTouchPoints)
const desktop = 'Open this link on a desktop or laptop to play.'

// Keep the exact destination, including story and message links. Sharing is
// always initiated by the visitor and the link stays out of visit counts.
send.textContent = navigator.share ? 'Share game link' : 'Copy game link'
send.onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href })
    else {
      await navigator.clipboard.writeText(location.href)
      send.textContent = 'Link copied'
    }
  } catch (error) {
    if (error.name !== 'AbortError') progress.textContent = 'Copy the link from the address bar. ' + desktop
  }
}

window.cityLoadFailed = (error) => {
  if (loader.hidden || bar.hidden) return
  bar.hidden = true
  const unavailable = error?.type === 'webglcontextcreationerror'
  const interrupted = error?.type === 'interrupted'
  const graphics = error?.type === 'webglcontextlost' || error?.message === 'City canvas unavailable'
  const download = !navigator.onLine || error?.target?.tagName === 'SCRIPT' || /fetch|network/i.test(error?.message)
  let message = 'The city couldn’t open.'
  if (unavailable) message = phone ? '3D graphics aren’t available on this phone.' : 'This browser couldn’t start WebGL 2.'
  else if (interrupted) message = 'This phone had trouble opening the 3D city.'
  else if (graphics) message = 'Your browser couldn’t draw the city.'
  else if (download) message = 'The city didn’t finish downloading. Check your connection and try again.'
  progress.textContent = phone ? message + ' ' + desktop : message
  send.hidden = !phone
  again.hidden = phone && unavailable
}
again.onclick = () => location.reload()
canvas.addEventListener('webglcontextcreationerror', window.cityLoadFailed)
canvas.addEventListener('webglcontextlost', window.cityLoadFailed)

function boot() {
  if (phone) {
    window.phoneStart = watchPhoneStart(window)
    if (window.phoneStart.interrupted) return window.cityLoadFailed({ type: 'interrupted' })
    // Use the actual game canvas. Three.js reuses this context, so the
    // capability check never creates a second GPU surface or a second city.
    let context
    try {
      context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
    } catch {}
    if (!context) return window.cityLoadFailed({ type: 'webglcontextcreationerror' })
  }
  const game = document.createElement('script')
  game.type = 'module'
  game.crossOrigin = 'anonymous'
  game.src = document.currentScript.dataset.game
  // The host may inject optional analytics. A blocked beacon must never
  // cancel startup, even if its error arrives before the first game frame.
  game.onerror = window.cityLoadFailed
  window.addEventListener('error', (event) => {
    if (event.filename === game.src) window.cityLoadFailed(event.error || event)
  })
  document.head.append(game)
  // Only after the capability check. The phone can start fetching the map
  // and first models while the game module is still downloading.
  if (phone && window.phoneTextures && !window.phoneStart.recovery) {
    for (const path of ['map/kentron.json', 'models/aram.glb', 'models/reindeer.glb', 'models/roe-deer.glb']) {
      const hint = document.createElement('link')
      hint.rel = 'preload'
      hint.as = 'fetch'
      hint.crossOrigin = 'anonymous'
      hint.href = window.phoneTextures[path] || './' + path
      document.head.append(hint)
    }
  }
}
boot()
