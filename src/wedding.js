import { receptionWalk, places } from './receptionWalk.js'
import { reception, steps } from './weddingStory.js'
import { renderer } from './engine.js'
import { saveToast } from './toastCard.js'
import { followLine } from './followLine.js'
import { restaurantSound, venueMusic, stopVenue, weddingSound, venueBeat, dancePlayhead } from './sound.js'
import './wedding.css'

const symbols = ['←', '→', '✦']
const danceKeys = [
  ['ArrowLeft', 'KeyA', 'Digit1'],
  ['ArrowRight', 'KeyD', 'Digit2'],
  ['Space', 'KeyE', 'Digit3'],
]
const acts = {
  enter: 0,
  watch: 0,
  dance: 0,
  cheer: 0,
  toast: 1,
  clink: 1,
  kenats: 1,
  cake: 2,
  slice: 2,
  finish: 3,
}
export function wedding(room, tiers, leave) {
  const root = document.createElement('section')
  root.id = 'invitation'
  root.className = 'wedding'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'Ani and Narek’s wedding')
  root.innerHTML = `<header><small>ԴՎԻՆ　 /　 YEREVAN</small><strong>A wedding at Dvin</strong>
  <div class="chapters"><span>Khorovats</span><span>Kochari</span><span>Toast</span><span>Dessert</span></div></header>
  <button class="depart">Esc　 Leave</button>
  <footer><small></small><h2 aria-live="polite"></h2><p></p><ol aria-label="Dance steps"></ol>
  <div class="beat" hidden><i></i></div><div class="answers"></div></footer>`
  document.body.append(root)
  const get = (s) => root.querySelector(s),
    options = get('.answers'),
    moves = get('ol'),
    bar = get('.beat'),
    mark = get('i')
  let walk = receptionWalk(),
    story = reception(tiers),
    best = 0,
    t = 0,
    version = -1,
    sound = 0,
    closed = false,
    act = -1
  const end = () => {
    if (closed) return
    closed = true
    stopVenue()
    root.remove()
    leave(best > 0, best)
  }
  get('.depart').onclick = end
  const follow = followLine('mission')
  follow.hidden = true
  get('footer').append(follow)
  function choose(i) {
    if (closed) return
    if (story.complete) {
      if (i === 0) return end()
      if (i === 1) {
        walk = receptionWalk()
        story = reception(tiers)
        venueMusic('yard-dance')
        t = sound = 0
        version = act = -1
        room.open(tiers)
      } else if (i === 2) {
        room.render(t, 0, story)
        saveToast(renderer.domElement, story.text, story.stars, tiers)
        return
      }
    } else story.choose(i)
    sync()
  }
  function visit(i) {
    if (!walk.enter(i)) return
    if (i === 1) story.choose(0)
    version = -1
    sync()
  }
  const chapters = [...get('.chapters').children]
  function progress(current) {
    const done = [walk.ate, walk.danced, act >= 2, story.complete]
    chapters.forEach((el, i) => {
      el.className = done[i] ? 'done' : i === current ? 'now' : ''
    })
  }
  let previousWalk = ''
  function walkPanel() {
    const selected = walk.closest()
    const tag = [walk.ate, walk.danced, walk.eating, selected].join('/')
    if (tag === previousWalk) return
    previousWalk = tag
    follow.hidden = true
    root.dataset.phase = walk.eating ? 'dining' : 'walk'
    const labels = walk.available()
    progress(walk.eating ? 0 : selected)
    bar.hidden = true
    moves.replaceChildren()
    options.replaceChildren()
    get('footer small').textContent = walk.eating
      ? 'Խորոված · Table seven'
      : 'WASD · Walk　/　Drag or ← → · Look'
    get('h2').textContent = walk.eating
      ? '“One more skewer. You’re practically family.”'
      : selected >= 0
        ? places[selected].label
        : walk.ate && walk.danced
          ? 'Ani and Narek are waiting for your toast.'
          : walk.ate
            ? 'Mane   “Come on, jan. I saved you a spot in the line!”'
            : walk.danced
              ? '“All that dancing! Come eat before it gets cold.”'
              : story.view.hint || '“Barev, jan! The band’s already started.”'
    get('p').textContent = walk.eating
      ? 'Անուշ լինի՛'
      : walk.ate && walk.danced
        ? 'Take the left aisle to the head table.'
        : walk.danced
          ? 'Khorovats at table seven, then a toast.'
          : walk.ate
            ? 'Join the kochari, then toast the couple.'
            : 'Eat and dance in either order, then toast the couple.'
    if (walk.eating) return
    places.forEach(({ label }, i) => {
      if (!labels[i]) return
      const b = document.createElement('button')
      const key = document.createElement('kbd')
      key.textContent = selected === i ? 'E' : i + 1
      b.append(key, selected === i ? label : 'Walk to ' + ['dinner', 'the dancers', 'the couple'][i])
      b.onclick = () => visit(i)
      options.append(b)
    })
  }
  let heldPointer = false
  root.addEventListener('pointerdown', (e) => {
    heldPointer = !e.target.closest('button, a')
    if (heldPointer) root.setPointerCapture(e.pointerId)
  })
  root.addEventListener('pointermove', (e) => {
    if (heldPointer) walk.turn(e.movementX)
  })
  root.addEventListener('lostpointercapture', () => {
    heldPointer = false
  })
  function sync() {
    if (walk.moving) return walkPanel()
    previousWalk = ''

    if (sound !== story.event) {
      sound = story.event
      weddingSound(story.sound)
    }
    if (version === story.version) return
    version = story.version
    best = Math.max(best, story.stars)
    const phase = (root.dataset.phase = story.phase),
      chapter = acts[phase]
    if (chapter !== act) {
      if (chapter === 1) venueMusic('ververi')
      if (chapter === 2) venueMusic('mayroke')
      act = chapter
      progress(act + 1)
    }
    const { who, line, hint, options: labels } = story.view
    follow.hidden = !story.complete
    get('footer small').textContent = who
    get('h2').textContent = line
    get('p').textContent = hint
    bar.hidden = phase !== 'clink' && phase !== 'cake'
    if (!bar.hidden) bar.style.setProperty('--radius', story.radius * 100 + '%')
    moves.replaceChildren()
    if (phase === 'watch' || phase === 'dance') {
      story.pattern.forEach((action, i) => {
        const tile = document.createElement('li')
        const demo = phase === 'watch',
          shown = demo ? i <= story.cue : i < story.index
        tile.className = (demo ? i === story.cue : i === story.index) ? 'current' : shown ? 'hit' : ''
        tile.textContent = shown ? symbols[action] + ' ' + steps[action] : '·'
        moves.append(tile)
      })
    }
    options.replaceChildren()
    function button(hot, label, click) {
      const el = document.createElement('button'),
        key = document.createElement('kbd')
      key.textContent = hot
      el.append(key, document.createTextNode(label))
      el.onclick = click
      options.append(el)
    }
    labels.forEach((label, i) => {
      const hot =
        phase === 'dance'
          ? ['←', '→', 'Space'][i]
          : story.complete
            ? ['E', 'R', 'P'][i]
            : labels.length > 1
              ? i + 1
              : 'E'
      button(hot, label, () => choose(i))
    })
    if (phase === 'dance') button('R', 'Watch again', repeat)
    if (!bar.hidden) {
      const call = document.createElement('span')
      call.textContent = 'When the marker hits gold'
      options.append(call)
    }
    if (phase !== 'dance') options.firstElementChild?.focus({ preventScroll: true })
  }
  function repeat() {
    story.repeat()
    sync()
  }
  venueMusic('yard-dance')
  sync()
  return {
    release(k) {
      walk.up(k)
    },
    blur() {
      walk.clear()
    },
    press(k) {
      if (k === 'Escape') return end()
      if (walk.moving) {
        if (walk.eating) return
        if (/^Digit[123]$/.test(k)) return visit(Number(k.at(-1)) - 1)
        if (['KeyE', 'Enter', 'Space'].includes(k))
          return visit(walk.closest() >= 0 ? walk.closest() : walk.available().findIndex(Boolean))
        return walk.down(k)
      }
      if (k === 'KeyR') return story.complete ? choose(1) : repeat()
      if (k === 'KeyP' && story.complete) return choose(2)
      if (story.phase === 'dance') {
        const i = danceKeys.findIndex((keys) => keys.includes(k))
        if (i !== -1) return choose(i)
      }
      if (story.phase === 'toast' && /^Digit[123]$/.test(k)) return choose(Number(k.at(-1)) - 1)
      const row = [...options.querySelectorAll('button')]
      const i = row.indexOf(document.activeElement)
      if (k === 'ArrowLeft' || k === 'ArrowRight')
        row[(i + (k === 'ArrowRight' ? 1 : -1) + row.length) % row.length]?.focus()
      if (['Space', 'KeyE', 'Enter'].includes(k)) (row[i] ?? row[0])?.click()
    },
    tick(dt) {
      t += dt
      const head = dancePlayhead()
      if (walk.moving) {
        story.syncMusic(dt, head)
        walk.tick(dt)
      } else {
        story.tick(dt, head)
        if (!walk.danced && story.phase === 'toast') walk.finishedDance()
      }
      sync()
      if (!bar.hidden) mark.style.left = story.marker * 100 + '%'
      if (act !== 0 || walk.moving) restaurantSound(dt)
      room.render(t, dt, story, venueBeat(), walk.moving ? walk.view : null)
    },
  }
}
