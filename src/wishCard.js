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
import { onAragats } from './aragatsSpot.js'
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

// camera is a messageView: Yerevan, or Mount Aragats while the player is there.
export function wishCard({ hud, camera, blocker, here, travel, route, idle, unroute, square, halt, toast, chime, open }) {
  const loading = document.getElementById('loading'),
    tip = document.getElementById('toast')
  let viewing = null,
    note = null,
    listing = false,
    news = [],
    asking = 0,
    renewing = 180000,
    shelved = shelf.changes,
    shot = null,
    away = false,
    pose = null,
    hinted = book.changes > 0,
    // A highlight that was just found, until its card is closed. Null once the player
    // said not now, until they ask for the next one themselves.
    after = false,
    leading = false,
    // The gold line nobody asked for: where it leads, how far that was, and how long
    // its note has been open.
    way = null
  const found = () => book.count(stories)
  // Nothing else is on the screen, so a note can be read.
  const quiet = () => !away && !note && !talk.mode && loading.hidden && panel.hidden && !hud.hidden && !hud.classList.contains('welcoming')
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
  document.getElementById('finds').append(leave, launch)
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
  function announce({ label, line, detail, action, act, later = 'Look around', skip = dismiss }) {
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
    press(banner.querySelector('[data-look]'), skip)
    banner.hidden = false
    hud.classList.add('wishing')
  }

  function dismiss() {
    if (!note) return
    note = null
    leading = false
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
    const card = shelf.all().find((q) => q.id === item.id),
      high = onAragats(card.spot)
    answers.told(all)
    chime()
    announce({
      ...tellNews(item, card, all.length - 1),
      later: 'Later',
      action: high ? 'Open my message' : 'Show me the way',
      act() {
        dismiss()
        // No street leads up to Aragats, so the message comes down.
        if (high) return talk.hold(card)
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
    return talk.write(reply)
  }
  // A message opens in its bubble, and nobody is moved to it.
  function hear(card) {
    dismiss()
    talk.hold(card)
  }
  // A highlight opens over the view the player has now.
  async function look(card) {
    dismiss()
    talk.finish(true)
    listing = false
    const now = (viewing = { card })
    const frame = linked() ? null : snap(new Vector3(card.spot.x, 0, card.spot.z)).then((q) => q.view)
    try {
      now.card = await loadStory(card.id)
      // A saved copy of the game shares a picture, because it has no page to link to.
      now.frame = await frame
      if (viewing === now) open()
    } catch (error) {
      if (viewing !== now) return
      viewing = null
      toast((error.told && error.message) || 'This card did not load. Check your connection and try again.', 4)
    }
  }
  function read(card) {
    if (card.from === 'story') return look(card)
    const reason = blocker()
    if (reason) return toast(reason, 3)
    hear(card)
  }
  // A shared message waits over its spot and opens as soon as the player can see it. The
  // link can say anything, so its words need the city to know them.
  async function receive(link) {
    const here = shelf.find(link)
    if (here) return talk.hold(here)
    try {
      if (!(await city.same(link))) return toast('This message is not in the city any more.', 4)
    } catch {
      return toast('This message did not load. Check your connection and try again.', 4)
    }
    const kept = shelf.save(link, 'friend')
    if (kept) talk.hold(kept.card)
  }
  const metres = (q) => Math.max(10, Math.round(q.distance / 10) * 10)
  // Lead the player to the nearest card that is still hidden.
  function hunt(from) {
    tally('next highlight pressed', { from })
    after = false
    way = null
    const next = nearestHidden(stories, book, here())
    if (!next) return toast('You found every highlight. Շնորհակալություն!', 4)
    dismiss()
    if (route(next.card.spot, 'Hidden highlight')) toast(`A ${storyYear} highlight is ${metres(next)} m away. Follow the gold line.`, 4)
    else toast('Finish here first, then look for the next highlight.', 3)
  }
  // The same for the nearest message in Yerevan this player has not read.
  const unread = () => nearestHidden(city.all().filter((q) => !shelf.has(q.id) && !onAragats(q.spot)), book, here())
  function seek() {
    const next = unread()
    if (!next) return toast('You read every message. Շնորհակալություն!', 4)
    dismiss()
    if (route(next.card.spot, 'Message')) toast(`Somebody left a message ${metres(next)} m away. Follow the gold line to the violet bubble.`, 5)
    else toast('Finish here first, then look for the message.', 3)
  }
  const more = (from) => (nearestHidden(stories, book, here()) ? () => hunt(from) : undefined)
  // Takes the line away again, unless the player chose to follow it.
  function drop() {
    if (!way) return
    unroute(way.spot)
    way = null
  }
  // One found and closed: say what the next one is and draw the way there. A player who
  // is on the way to something else keeps that.
  async function lead(from) {
    // A line from before that nobody asked for gives way to the nearest one from here.
    drop()
    const { card, distance } = nearestHidden(stories, book, here()) ?? {}
    if (!card || !idle(from.spot)) return
    // Its name comes from its file. Without a connection there is nothing to say.
    const next = await loadStory(card.id).catch(() => null)
    if (!next || !quiet() || book.has(card.id) || !idle(from.spot) || !route(card.spot, 'Hidden highlight')) return
    // “A highlight! Walk up to it” is old news by now.
    toast('', 0)
    announce({
      label: 'Next highlight',
      line: next.title,
      detail: [next.place, `${metres({ distance })} m away`, 'Follow the gold line'].filter(Boolean).join('  ·  '),
      action: 'Let’s go',
      act() {
        tally('highlight lead answered', { answer: 'go' })
        way = null
        dismiss()
      },
      later: 'Not now',
      skip() {
        tally('highlight lead answered', { answer: 'not now' })
        after = null
        dismiss()
        drop()
      },
    })
    leading = true
    way = { spot: card.spot, distance, open: 0, seen: performance.now() }
    tally('highlight lead shown', { highlight: next.id })
  }
  const markers = wishMarkers(camera, shelf, stories, city, book, (card) => (card.from === 'story' ? look(card) : hear(card)))
  const spoken = new Vector3()
  // A picture of the place without the player, and where the message is in it.
  function snap(pos) {
    return new Promise((done) => (pose = { done, pos }))
  }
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
    snap,
  })
  const press = (button, act) => {
    button.onclick = () => {
      button.blur()
      act()
    }
  }
  press(launch, () => {
    tally('highlight list opened', { found: found() })
    viewing = null
    listing = true
    open()
  })
  press(leave, () => start())

  const linked = () => online() && !local()
  const siteAddress = () =>
    linked() ? location.host + location.pathname.replace(/[^/]*$/, '').replace(/\/$/, '') : ''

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
      next: more('list'),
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
    // It can be opened from a few steps away, and then the line has done its work.
    if (fresh) unroute(story.spot)
    if (way?.spot === story.spot) way = null
    if (fresh && after !== null) after = story
    tally('highlight opened', { highlight: story.id, first: fresh, found: found() })
    showStory(panel, close, {
      story,
      frame,
      fresh,
      found: found(),
      total: stories.length,
      address: siteAddress(),
      next: more('card'),
    })
  }

  // A shared story: stand on its spot, read it, then look for the others.
  async function visitStory(pin) {
    if (!pin || !travel(pin.spot)) {
      square()
      // The front page also sends people here to look for highlights themselves.
      if (!new URLSearchParams(location.search).has('card')) return hunt('front page')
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
      act: () => hunt('link'),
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
    // Opens the empty bubble over the player's head, or null.
    get write() {
      return city.on ? () => start() : null
    },
    update(off, p) {
      talk.update(off, p)
      away = off
      const free = quiet()
      // News from Yerevan waits until you are back there.
      if (free && news.length && !camera.onMountain) tell()
      else if (free && after) {
        const from = after
        after = false
        lead(from)
      }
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
      if (!hinted && !note && !tip.textContent && loading.hidden && !hud.classList.contains('welcoming') && !hud.classList.contains('fresh') && markers.close?.from === 'story') {
        hinted = true
        toast(`A ${storyYear} highlight! Click the star or walk up to it.`, 4)
      }
    },
    // The E key opens a card within reach.
    get prompt() {
      // The next highlight can be a few steps away, so its note does not hide this.
      return (note && !leading) || talk.mode === 'writing' ? '' : markers.prompt || talk.prompt
    },
    read: () => (markers.prompt ? read(markers.close) : talk.prompt && talk.answer()),
    heart: () => talk.love(),
    get active() {
      return !!note || !!talk.mode
    },
    // Opening another panel cancels a card that is still on its way.
    cancel() {
      talk.finish(true)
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
        return city.on ? ready() : hunt('front page')
      }
      if (!link?.spot || !travel(link.spot)) {
        square()
        return toast('This spot has moved. Welcome to Republic Square.', 4)
      }
      if (link.wish) receive(link)
    },
    get closing() {
      return talk.closing
    },
    // The next frame becomes a picture, so the player steps out of it.
    still: () => !!shot,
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
      if (note && (busy || Math.hypot(p.x - note.x, p.z - note.z) > (leading ? 15 : 45))) dismiss()
      if (way) {
        // A minute without an answer is an answer, and so is walking well away.
        // Real seconds, because dt runs late on a slow phone. Pauses hardly count.
        const time = performance.now()
        way.open += Math.min(1000, time - way.seen)
        way.seen = time
        if (leading && way.open > 60000) {
          tally('highlight lead answered', { answer: 'none' })
          dismiss()
          drop()
        } else if (Math.hypot(p.x - way.spot.x, p.z - way.spot.z) > way.distance + 60) drop()
      }
      if (shot) {
        shot(grab(canvas))
        shot = null
      }
    },
  }
}
