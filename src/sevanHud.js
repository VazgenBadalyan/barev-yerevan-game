// What stands on the screen while you skate: the move that goes on, what it brought, the
// combination, and four round buttons for a phone. Names and numbers are separate pieces,
// so that the names can be translated.
import './sevan.css'

// Little pictures of the moves: a head, a body, a blade.
const drawings = {
  jump: '<circle cx="17" cy="5" r="2.6"/><path d="M15 9l-3 6 5 3-2 6M12 15l-6 3M8 9l6 1 6-3M7 29h16"/>',
  spin: '<circle cx="15" cy="5" r="2.6"/><path d="M15 9v9M15 18v8M11 12h8M7 27c5 3 12 3 16 0M23 27l-1-4M7 22c-1-1 0-3 2-4"/>',
  spiral: '<circle cx="5" cy="12" r="2.6"/><path d="M8 14l8 1 11-5M16 15l-2 11M10 14l-2-6M10 28h9"/>',
  low: '<circle cx="8" cy="13" r="2.6"/><path d="M10 15l7 4-4 6M17 19l10 6M9 17l-3 8M9 28h10"/>',
}
export const buttons = [['spiral', 'KeyQ', 'Spiral'], ['spin', 'KeyE', 'Spin'], ['low', 'KeyF', 'Low'], ['jump', 'Space', 'Jump']]

export function skateHud(stage) {
  const layer = document.createElement('div')
  layer.innerHTML = `
    <div class="skateSays"><div class="doing"><span></span><b></b></div><div class="done" role="status"></div><div class="chain"></div></div>
    <div class="ride"><p class="hy" lang="hy"></p><p class="en"></p></div>
    <div class="laces" hidden>${'<i></i>'.repeat(6)}</div>
    <div class="skateButtons" hidden>${buttons.map(([id, , name]) => `<button data-hold="${id}" aria-label="${name}"><svg viewBox="0 0 32 32" aria-hidden="true">${drawings[id]}</svg><span>${name}</span></button>`).join('')}</div>`
  layer.style.cssText = 'position:absolute;inset:0'
  stage.layer.append(layer)
  const $ = (s) => layer.querySelector(s), doing = $('.doing'), done = $('.done'), chain = $('.chain'), round = $('.skateButtons'), ride = $('.ride')
  const down = new Map() // which finger holds which button
  // A finger can go without a word, for example when the page is covered.
  const gone = () => {
    for (const id of down.keys()) if (![...round.children].some((b) => b.hasPointerCapture?.(id))) down.delete(id)
  }
  const mark = () => {
    for (const b of round.children) b.classList.toggle('down', [...down.values()].includes(b.dataset.hold))
  }
  round.onpointerdown = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    e.preventDefault()
    b.setPointerCapture?.(e.pointerId)
    down.set(e.pointerId, b.dataset.hold)
    mark()
  }
  round.onpointerup = round.onpointercancel = round.onlostpointercapture = (e) => {
    down.delete(e.pointerId)
    mark()
  }
  round.oncontextmenu = (e) => e.preventDefault()
  let was = '', chained = '', loose = 0, saying = 0
  const put = (el, text) => el.textContent !== text && (el.textContent = text)
  return {
    held(id) {
      if (!down.size) return false
      const before = down.size
      gone()
      if (down.size < before) mark()
      return [...down.values()].includes(id)
    },
    // Which buttons are there: 'all', a list, or none.
    buttons(on) {
      round.hidden = !on
      for (const b of round.children) b.style.visibility = on === true || on?.includes?.(b.dataset.hold) ? '' : 'hidden'
      if (!on) {
        down.clear()
        mark()
      }
    },
    // The move that goes on: its name, how full it is, what it would bring now.
    doing(q, names) {
      doing.classList.toggle('on', !!q)
      if (!q) return
      doing.style.setProperty('--share', Math.round(q.share * 40) / 40)
      const text = names[q.id].name + q.points
      if (text === was) return
      was = text
      put(doing.children[0], names[q.id].name)
      put(doing.children[1], '+' + q.points)
    },
    done(name, points, soft = false) {
      const line = document.createElement('p')
      line.className = soft ? 'soft' : ''
      line.append(Object.assign(document.createElement('span'), { textContent: name }))
      if (points) line.append(Object.assign(document.createElement('i'), { textContent: '+' + points }))
      done.replaceChildren(line)
    },
    chain(list, factor) {
      const key = list.join() + factor
      if (key === chained) return
      chained = key
      // The words stay for a moment when the combination is over.
      chain.classList.toggle('on', list.length > 1)
      if (list.length < 2) return
      chain.replaceChildren(...list.slice(-5).map((text) => Object.assign(document.createElement('span'), { textContent: text })), Object.assign(document.createElement('b'), { textContent: '×' + factor }))
    },
    // Words on the way there, under the picture.
    ride(line, seconds = 5) {
      ride.classList.toggle('on', !!line)
      if (!line) return
      saying = seconds
      put(ride.children[0], line[0])
      put(ride.children[1], line[1])
    },
    laces(at) {
      const box = $('.laces')
      box.hidden = at === null
      if (at === null) return
      ;[...box.children].forEach((el, i) => (el.className = i < at ? 'on' : i === at ? 'next' : ''))
    },
    update(dt) {
      if (saying > 0 && (saying -= dt) <= 0) ride.classList.remove('on')
    },
    remove() {
      layer.remove()
    },
  }
}

const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z"/></svg>'
// The card. end: what skating.js counted. words: { title, note }.
export function resultCard({ end, name, words, picture }) {
  const cell = (what, value) => `<div><dt>${what}</dt><dd>${value}</dd></div>`
  return `<article class="skateCard" aria-label="${end.stars} of 3 stars"><canvas class="mark" width="116" height="116" aria-hidden="true"></canvas>
    <small>ՎԱՅՐԻ ՍԱՌՈՒՅՑ &nbsp;/&nbsp; ՍԵՎԱՆ</small><h1>${words.title}</h1>
    <div class="stars">${[0, 1, 2].map((i) => star.replace('<svg', `<svg style="--at:${i}"${i < end.stars ? ' class="on"' : ''}`)).join('')}</div>
    ${picture ? `<img src="${picture}" alt="You on the ice of Lake Sevan">` : ''}
    <dl>${cell('Points', `<span>${end.points}</span>`)}${cell('Best move', name)}${cell('Longest combination', `<span>×${Math.max(1, end.longest)}</span>`)}</dl>
    <p>${words.note}</p>
    <div class="actions"><button class="primary" data-key="KeyE">Skate freely</button><button data-key="KeyR">Another programme</button><button data-key="Leave">Back to Yerevan</button></div></article>`
}
