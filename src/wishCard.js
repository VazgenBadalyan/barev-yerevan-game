import { Vector3 } from 'three'
import { readWish } from './wishLink.js'
import { liveIcon } from './liveIcon.js'
import { wishMarkers } from './wishMarkers.js'
import { shelf } from './wishShelf.js'
import { city } from './cityWishes.js'
import { book, loadStory, nearestHidden, readStory, stories, storyYear } from './cityCards.js'
import { drawCover } from './storyPicture.js'
import { showAlbum, showStory } from './storyCard.js'
import { local, online } from './shareButtons.js'
import { cityTalk } from './cityTalk.js'
import { answers, tellNews } from './answers.js'
import { said } from './commentShelf.js'
import { tally } from './counting.js'
import { daylight } from './squareShow.js'
import { opening } from './engine.js'
import './wishCard.css'

// One name everywhere for the button that opens the writing card.
export const leaveWish = 'Drop a message here'

function grab(canvas) {
  const frame = document.createElement('canvas')
  frame.width = Math.min(canvas.width, 1920)
  frame.height = Math.round((frame.width * canvas.height) / canvas.width)
  frame.getContext('2d').drawImage(canvas, 0, 0, frame.width, frame.height)
  return frame
}

export function wishCard({ hud, camera, streets, blocker, here, travel, route, square, halt, softly, toast, chime, open }) {
  const loading = document.getElementById('loading'),
    tip = document.getElementById('toast')
  let viewing = null,
    waiting = 0,
    note = null,
    listing = false,
    news = [],
    asking = 0,
    renewing = 180000,
    shelved = shelf.changes,
    shot = null,
    pose = null,
    hinted = book.changes > 0
  const found = () => book.count(stories)
  // A saved copy of the game opened from a file has no server to talk to.
  city.open(online() ? import.meta.env.WISHES : '')

  const launch = document.createElement('button')
  launch.id = 'wish'
  launch.title = `What happened in Yerevan in ${storyYear}`
  launch.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.6 6.9L22 9.3l-5.7 4.6 1.9 7.1L12 17l-6.2 4 1.9-7.1L2 9.3l7.4-.4z"/></svg>'
  const label = document.createElement('i')
  label.textContent = storyYear + ' highlights'
  launch.append(label)
  const score = document.createElement('span')
  launch.append(score)
  const leave = document.createElement('button')
  leave.id = 'leaveMessage'
  leave.title = 'Celebrate, make a wish or share a memory, right where you stand'
  leave.append(leaveWish)
  const panel = document.getElementById('panel')
  liveIcon(leave, () => hud.hidden || !panel.hidden)
  leave.hidden = !city.on
  const finds = document.createElement('div')
  finds.id = 'finds'
  finds.append(leave, launch)
  document.getElementById('travel').after(finds)
  function count() {
    score.textContent = found() + '/' + stories.length
    launch.setAttribute('aria-label', `${storyYear} highlights, ${found()} of ${stories.length} found`)
  }
  count()

  const banner = document.createElement('section')
  banner.id = 'wishNote'
  banner.hidden = true
  banner.innerHTML =
    '<small></small><blockquote></blockquote><p></p><div><button data-look>Look around</button><button data-make></button></div>'
  hud.append(banner)
  function announce({ label, line, detail, action, act, later = 'Look around' }) {
    banner.querySelector('[data-look]').textContent = later
    // The visitor may have been moved out of a building to the street.
    note = here()
    banner.setAttribute('aria-label', label)
    banner.querySelector('small').textContent = label.toUpperCase()
    banner.querySelector('blockquote').textContent = line
    banner.querySelector('p').textContent = detail
    const button = banner.querySelector('[data-make]')
    button.textContent = action
    press(button, act)
    banner.hidden = false
    hud.classList.add('wishing')
  }

  function dismiss() {
    if (!note) return
    note = null
    banner.hidden = true
    hud.classList.remove('wishing')
  }
  // Your own messages: ask now and then whether they are out and somebody
  // answered. One you have just written gets a closer look for half an hour.
  const mine = () => shelf.all().filter((q) => q.from === 'mine' && q.lock)
  const soonAgain = () => (mine().some((q) => !q.live && Date.now() - q.made < 1800000) ? 20000 : 300000)
  async function listenIn() {
    const ids = mine().map((q) => q.id)
    if (!ids.length) return
    const told = await city.news(ids)
    news = answers.fresh(told, (id) => said.on(id).map((q) => q.id))
    const out = told.map(([id]) => id).filter((id) => shelf.approve(id))
    if (!out.length) return
    chime()
    if (!out.filter((id) => talk.approved(id)).length) toast('Your message is out. Everyone can find it now.', 5)
  }
  function tell() {
    // A message may have been removed since the city was asked.
    const all = news.filter((q) => shelf.has(q.id)),
      item = all[0]
    news = []
    if (!item) return
    const card = shelf.all().find((q) => q.id === item.id)
    answers.told(all)
    chime()
    announce({
      ...tellNews(item, card, all.length - 1),
      later: 'Later',
      action: 'Show me the way',
      act() {
        dismiss()
        const p = here(),
          away = Math.hypot(p.x - card.spot.x, p.z - card.spot.z)
        if (away < 14) return talk.hold(card)
        if (route(card.spot, 'Your message')) toast(`Follow the gold line to your yellow bubble, ${metres({ distance: away })} m.`, 5)
        else toast('Finish here first, then go to your message.', 3)
      },
    })
  }
  function start(reply) {
    dismiss()
    talk.write(reply)
  }
  // Stand where the card was made. A highlight's picture is taken again from
  // there. A message opens in its bubble.
  function read(card) {
    const reason = blocker()
    if (reason) return toast(reason, 3)
    dismiss()
    const p = here()
    const away = Math.hypot(p.x - card.spot.x, p.z - card.spot.z)
    if (away > 40) softly(() => arriveAt(card, away))
    else arriveAt(card, away)
  }
  function arriveAt(card, away) {
    if ((card.from === 'story' || away > 11) && !travel(card.spot)) return toast('This spot has moved', 3)
    if (card.from !== 'story') return talk.hold(card)
    talk.finish(true)
    listing = false
    const now = (viewing = { card })
    // The words arrive while the player gets there.
    now.words = loadStory(card.id).catch((error) => {
      now.why = error.told ? error.message : ''
    })
    waiting = away > 120 ? 1.3 : 0.35
    hud.hidden = true
  }
  const metres = (q) => Math.max(10, Math.round(q.distance / 10) * 10)
  // Lead the player to the nearest card that is still hidden.
  function hunt() {
    const next = nearestHidden(stories, book, here())
    if (!next) return toast('You found every highlight. Շնորհակալություն!', 4)
    dismiss()
    if (route(next.card.spot, 'Hidden highlight')) toast(`A ${storyYear} highlight is ${metres(next)} m away. Follow the gold line.`, 4)
    else toast('Finish here first, then look for the next highlight.', 3)
  }
  // The same for the nearest message this player has not read.
  const unread = () => nearestHidden(city.all().filter((q) => !shelf.has(q.id)), book, here())
  function seek() {
    const next = unread()
    if (!next) return toast('You read every message. Շնորհակալություն!', 4)
    dismiss()
    if (route(next.card.spot, 'Message')) toast(`Somebody left a message ${metres(next)} m away. Follow the gold line to the violet bubble.`, 5)
    else toast('Finish here first, then look for the message.', 3)
  }
  const more = () => (nearestHidden(stories, book, here()) ? hunt : undefined)
  const markers = wishMarkers(camera, streets, shelf, stories, city, book, read)
  const spoken = new Vector3()
  const talk = cityTalk({
    hud,
    camera,
    markers,
    book,
    blocker,
    here,
    travel,
    halt,
    toast,
    chime,
    siteAddress: () => siteAddress(),
    touched: () => matchMedia('(pointer: coarse)').matches,
    // A picture of the place without the player, and where the message is in it.
    snap: (pos) => new Promise((done) => (pose = { done, pos })),
  })
  const press = (button, act) => {
    button.onclick = () => {
      button.blur()
      act()
    }
  }
  press(launch, () => {
    viewing = null
    listing = true
    open()
  })
  press(banner.querySelector('[data-look]'), dismiss)
  press(leave, () => start())

  const siteAddress = () =>
    online() && !local() ? location.host + location.pathname.replace(/[^/]*$/, '').replace(/\/$/, '') : ''

  function show(panel, close) {
    if (listing || !viewing) album(panel, close)
    else openStory(panel, close)
  }
  function album(panel, close) {
    showAlbum(panel, close, {
      cards: stories.filter((q) => book.has(q.id)),
      wishes: shelf.all(),
      book,
      found: found(),
      total: stories.length,
      next: more(),
      nearest: unread() && seek,
      wish: city.on && start,
      leaveWish,
      read,
    })
  }
  function openStory(panel, close) {
    const { card: story, frame } = viewing
    const fresh = book.add(story.id, story.title, story.place) || !!viewing.fresh
    viewing.fresh = fresh
    count()
    if (fresh) chime()
    tally('highlight opened', { highlight: story.id, first: fresh, found: found() })
    showStory(panel, close, {
      story,
      frame,
      fresh,
      found: found(),
      total: stories.length,
      address: siteAddress(),
      next: more(),
      nearest: unread() && seek,
    })
  }

  // A shared story: stand on its spot, read it, then look for the others.
  async function visitStory(pin) {
    if (!pin || !travel(pin.spot)) {
      square()
      // The front page also sends people here to look for highlights themselves.
      if (!new URLSearchParams(location.search).has('card')) return hunt()
      return toast('This highlight has moved. Welcome to Republic Square.', 4)
    }
    hinted = true
    const story = await loadStory(pin.id).catch(() => null)
    if (!story) return toast('This card did not load. Check your connection.', 4)
    const fresh = book.add(story.id, story.title, story.place)
    count()
    tally('highlight opened', { highlight: story.id, first: fresh, found: found(), link: true })
    announce({
      label: `${storyYear} highlight · ${found()} of ${stories.length}`,
      line: story.title,
      detail: story.text,
      action: 'Find another highlight',
      act: hunt,
    })
  }

  const studio = import.meta.env.DEV && {
    // Contributors run `await test.wishes.covers()` once after adding a card.
    async covers(ids = stories.map((q) => q.id)) {
      const pause = (ms) => new Promise((done) => setTimeout(done, ms))
      for (const id of ids) {
        const story = await loadStory(id)
        travel(story.spot)
        // Every picture is taken at golden hour.
        do daylight.skip()
        while (daylight.index !== 2)
        await pause(1200)
        const frame = await new Promise((done) => (shot = done))
        const sheet = drawCover(document.createElement('canvas'), frame, story)
        const body = await new Promise((done) => sheet.toBlob(done, 'image/jpeg', 0.84))
        const saved = await fetch('/card-cover/' + id, { method: 'POST', body })
        if (!saved.ok) throw new Error(id + ' was not saved')
      }
      return ids.length + ' covers saved in web/cards'
    },
  }

  return {
    ...studio,
    show,
    start,
    // Hide the ways in when this copy of the game has no wish server.
    get open() {
      return city.on
    },
    // Opens the closest message this player has not read, or null.
    get nearest() {
      const next = city.on && unread()
      return next ? () => read(next.card) : null
    },
    update(off, p) {
      talk.update(off, p)
      const free = !off && !note && !talk.mode && loading.hidden && panel.hidden && !hud.hidden && !hud.classList.contains('welcoming')
      if (free && news.length) tell()
      if (city.on && loading.hidden && !document.hidden) {
        const time = performance.now()
        // A message was just written or removed.
        if (shelved !== shelf.changes) {
          shelved = shelf.changes
          asking = Math.min(asking, time + soonAgain())
        }
        if (time > asking) {
          asking = time + soonAgain()
          listenIn().catch(() => {})
        }
        if (time > renewing) {
          renewing = time + 180000
          city.renew()
        }
      }
      // Let a message, the welcome or any other tip be read first.
      if (!hinted && !note && !tip.textContent && loading.hidden && !hud.classList.contains('welcoming') && markers.close?.from === 'story') {
        hinted = true
        toast(`A ${storyYear} highlight! Click the star or walk up to it.`, 4)
      }
    },
    // The E key opens a card within reach.
    get prompt() {
      return note || talk.mode === 'writing' ? '' : markers.prompt || talk.prompt
    },
    read: () => (markers.prompt ? read(markers.close) : talk.prompt && talk.answer()),
    heart: () => talk.love(),
    get active() {
      return !!note || waiting > 0 || !!talk.mode
    },
    // Opening another panel cancels a picture that has not been taken yet.
    cancel() {
      if (waiting > 0) hud.hidden = false
      talk.finish(true)
      waiting = 0
      viewing = null
      listing = false
    },
    arrive(search = location.search, hash = location.hash) {
      const pin = readStory(search)
      if (pin || new URLSearchParams(search).get('start') === 'card') return visitStory(pin)
      const link = readWish(search, hash)
      // From the front page: write something on Republic Square, once it is there to picture.
      if (!new URLSearchParams(search).has('at') && !hash) {
        square()
        const ready = () => (opening.open ? start() : setTimeout(ready, 250))
        return city.on ? ready() : hunt()
      }
      if (!link?.spot || !travel(link.spot)) {
        square()
        return toast('This spot has moved. Welcome to Republic Square.', 4)
      }
      if (!link.wish) return
      // It waits over the spot and opens as soon as the player can see it.
      const kept = shelf.save(link, 'friend')
      if (kept) talk.hold(kept.card)
    },
    // The next frame becomes a picture, so the player steps out of it.
    still: (dt) => !!shot || (waiting > 0 && waiting <= dt),
    // A message wants a picture of its place. The game draws that frame without
    // the player just before the one people see, so nothing blinks.
    get wantsPlace() {
      return !!pose
    },
    takePlace(canvas) {
      const { done, pos } = pose
      pose = null
      spoken.set(pos.x, pos.y - 0.7, pos.z).project(camera)
      done({ view: grab(canvas), at: { x: (spoken.x + 1) / 2, y: (1 - spoken.y) / 2 } })
    },
    // Runs right after the frame is drawn, while its pixels can still be read.
    tick(dt, canvas, p, busy) {
      if (note && (busy || Math.hypot(p.x - note.x, p.z - note.z) > 45)) dismiss()
      if (shot) {
        shot(grab(canvas))
        shot = null
      }
      if (waiting <= 0) return
      waiting -= dt
      if (waiting > 0) return
      hud.hidden = false
      const now = viewing
      if (!now) return
      now.frame = grab(canvas)
      now.words.then((card) => {
        if (viewing !== now) return
        if (card) {
          now.card = card
          return open()
        }
        viewing = null
        toast(now.why || 'This card did not load. Check your connection and try again.', 4)
      })
    },
  }
}
