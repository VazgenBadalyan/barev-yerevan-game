// Runs inline before fetching the game, including on direct /play links from chat.
import { watchPhoneStart, whichDevice } from '../src/phoneGraphics.js'
import { firstFiles } from '../src/firstFiles.js'
import { dropped, gone, missing, pauses, steady } from '../src/steady.js'
import { watchOpening } from '../src/counting.js'
import { waitingRoom } from './waiting.js'

const loader = document.getElementById('loading')
const bar = document.getElementById('bar')
const progress = document.getElementById('progress')
const again = document.getElementById('again')
const send = document.getElementById('desktopLink')
const canvas = document.getElementById('game')
const device = whichDevice(screen, matchMedia('(pointer: coarse)').matches, navigator)
const phone = device.phone
const tablet = device.tablet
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

// Starting over fetches the page itself anew. That helps when the site was renewed
// after this page was opened, and its files are no more. It happens once: this is
// remembered until the city opens. Without a memory it never happens.
const startedOver = 'yerevan.startOver'
const fromAragats = 'back from Aragats'
// The page before this one held a whole mountain. A browser needs about this long to
// clear it up. Until then the city would come on top of it, and that can be too much.
const clearing = 2500
const remembered = () => {
  try {
    return sessionStorage.getItem(startedOver)
  } catch {
    return 'unknown'
  }
}
let opening = null
// Counting may never stand in the way of the city.
try {
  const again = remembered()
  opening = watchOpening(again === 'unknown' ? '' : again)
} catch {}
let here = false
window.cityStep = (step) => {
  here = true
  opening?.reached(step)
}
window.cityOpened = (district) => {
  opening?.opened(window.phoneStart?.recovery, window.phoneStart?.extra, district)
  try {
    sessionStorage.removeItem(startedOver)
  } catch {}
  // The picture of the first view is not needed any more, so its memory is free again.
  setTimeout(() => {
    loader.classList.add('gone')
    ;['doing', 'firstView'].forEach((id) => document.getElementById(id)?.remove())
  }, 1000)
}
// The game itself wants a new page: a phone comes back from Mount Aragats, for which
// it let go of the city.
window.cityAgain = (reason) => {
  try {
    sessionStorage.setItem(startedOver, reason)
  } catch {}
  if (window.phoneStart?.recovery) window.phoneStart.keep()
  location.reload()
}
function startOver(error) {
  const reason = 'new version'
  const before = remembered()
  if (before === 'unknown' || before === reason) return false
  try {
    sessionStorage.setItem(startedOver, reason)
  } catch {}
  if (remembered() !== reason) return false
  opening?.startOver(reason, error)
  // A phone that needed the lighter opening gets it again.
  if (window.phoneStart?.recovery) window.phoneStart.keep()
  location.reload()
  return true
}
// While a file is asked for again. The next percentage takes its place.
window.cityDropped = () => {
  if (!loader.hidden && !bar.hidden) progress.textContent = 'The connection dropped. Trying again…'
}
// The game shows percentages. Until it is here, take the words back.
const resumed = () => {
  if (!here && !loader.hidden && !bar.hidden) progress.textContent = 'Loading Yerevan…'
}

let leaving = false
window.cityLoadFailed = (error) => {
  if (leaving || loader.hidden || bar.hidden) return
  if (gone(error) && (leaving = startOver(error))) return
  opening?.failed(error)
  bar.hidden = true
  const unavailable = error?.type === 'webglcontextcreationerror'
  const interrupted = error?.type === 'interrupted'
  const graphics = error?.type === 'webglcontextlost' || error?.message === 'City canvas unavailable'
  const download = !navigator.onLine || gone(error) || dropped(error)
  let message = 'The city couldn’t open.'
  if (unavailable) message = phone ? `3D graphics aren’t available on this ${tablet ? 'tablet' : 'phone'}.` : 'This browser has 3D graphics switched off. Turn on graphics acceleration in its settings, or open this page in another browser.'
  else if (interrupted) message = `This ${tablet ? 'tablet' : 'phone'} had trouble opening the 3D city.`
  else if (graphics) message = 'Your browser couldn’t draw the city.'
  else if (download) message = 'The city didn’t finish downloading. Check your connection and try again.'
  progress.textContent = phone ? message + ' ' + desktop : message
  send.hidden = !phone
  again.hidden = phone && unavailable
}
again.onclick = () => location.reload()
// The graphics were taken away during the game and did not come back. The page
// opens anew by itself, but not over and over.
const stoppedAt = 'yerevan.stopped'
window.cityStopped = (healthy = false, shown = false) => {
  let last = Infinity
  try {
    last = Date.now() - Number(sessionStorage.getItem(stoppedAt) || 0)
    if (!healthy) sessionStorage.setItem(stoppedAt, String(Date.now()))
  } catch {}
  // The graphics came back. If this happens again and again right after the opening,
  // each city is lighter than the one before, and after that the page stops.
  if (healthy) window.phoneStart?.dropped(shown)
  else window.phoneStart?.keep()
  if (last < Infinity && (healthy || last > 120e3)) return location.reload()
  loader.hidden = false
  bar.hidden = true
  progress.textContent = 'Your browser stopped drawing the city.'
  send.hidden = !phone
  again.hidden = false
}
canvas.addEventListener('webglcontextcreationerror', window.cityLoadFailed)
canvas.addEventListener('webglcontextlost', window.cityLoadFailed)

function boot() {
  const file = document.currentScript.dataset.game
  let map = document.currentScript.dataset.city || './map/city/index.json'
  // iPhones before iOS 16.4 cannot unpack it, so they get the same list as it is.
  if (typeof DecompressionStream === 'undefined') map = map.replace('/index.bin', '/index.json')
  window.cityBuild = /-([\w-]+)\.js$/.exec(file)?.[1] || ''
  if (!phone) return start(file, map)
  window.phoneStart = watchPhoneStart(window)
  if (window.phoneStart.interrupted) return window.cityLoadFailed({ type: 'interrupted' })
  if (remembered() === fromAragats) setTimeout(() => start(file, map), clearing)
  else start(file, map)
}
function start(file, map) {
  if (phone) {
    // Use the actual game canvas. Three.js reuses this context, so the
    // capability check never creates a second GPU surface or a second city.
    let context
    try {
      context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
    } catch {}
    if (!context) return window.cityLoadFailed({ type: 'webglcontextcreationerror' })
  }
  // The game waits for the same file. It asks again for a lost one, and tells the
  // visitor if that does not help.
  const early = (file) => {
    file.catch(() => {})
    return file
  }
  const ask = (url) => early(fetch(url).then(async (reply) => (reply.ok ? new Response(await reply.blob()) : reply)))
  // The map comes along with the game.
  window.cityMap = early(
    steady(async () => {
      const reply = await fetch(map)
      if (!reply.ok) throw missing(map, reply.status)
      // The packaged site can start inflating its index during script download.
      // Read the complete stream within steady so a truncated transfer retries.
      const index = map.endsWith('/index.bin')
        ? new Response(reply.body.pipeThrough(new DecompressionStream('gzip')))
        : reply
      const body = await index.blob()
      resumed()
      return new Response(body)
    }),
  )
  let game,
    times = 0
  function play(url) {
    game = document.createElement('script')
    game.type = 'module'
    game.crossOrigin = 'anonymous'
    game.src = url
    // The host may inject optional analytics. A blocked beacon must never
    // cancel startup, even if its error arrives before the first game frame.
    game.onerror = lost
    document.head.append(game)
  }
  // A browser does not ask twice for the same script. Safari does not even after
  // the page was loaded anew. So wait until the site answers, and then ask for the
  // game under an address that is new to the browser.
  async function lost(event) {
    window.cityDropped()
    let answer
    try {
      answer = await steady(() => fetch(file, { method: 'HEAD', cache: 'no-store' }))
    } catch {}
    // Something else went wrong meanwhile, and the visitor already knows.
    if (leaving || bar.hidden) return
    if (gone(answer)) return window.cityLoadFailed(missing(file, answer.status))
    if (!answer?.ok || ++times > 3) return window.cityLoadFailed(event)
    opening?.lost(event)
    // The site can answer while a file this large keeps breaking off, so give the
    // connection a moment, and longer each time.
    await new Promise((ok) => setTimeout(ok, pauses[times - 1]))
    if (leaving || bar.hidden) return
    resumed()
    play(file + '?again=' + times)
  }
  window.addEventListener('error', (event) => {
    if (event.filename === game?.src) window.cityLoadFailed(event.error || event)
  })
  const link = document.createElement('link')
  if (!phone || window.phoneStart.recovery || !link.relList?.supports?.('modulepreload')) return play(file)
  // A phone needs a second or more to read the game. The files for the first
  // view travel in that time. Any sooner, and they would only slow the game down.
  link.rel = 'modulepreload'
  link.crossOrigin = 'anonymous'
  link.onload = link.onerror = () => {
    window.firstFiles = {}
    for (const path of firstFiles) {
      const url = window.phoneTextures[path] || window.webTextures[path] || './' + path
      window.firstFiles[url] = ask(url)
    }
    play(file)
  }
  link.href = file
  document.head.append(link)
}
waitingRoom(document, import.meta.env.WISHES)
boot()
