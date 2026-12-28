import { challenges, encounters } from './missionBook.js'
import { inviteIcon } from './inviteIcons.js'
import { tapName } from './pulpulakTrail.js'
import './missionBoard.css'

const src = (id) => {
  const path = 'textures/mission-' + id + '.jpg'
  return window.bundleFiles?.[path] || './' + path
}
const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n)
export function missionBoard(panel, { scores, book, last, choose, close, trail, quest, near }) {
  const count = Object.values(scores).reduce((a, b) => a + b, 0)
  const pending = trail.pending
  // Nobody can help a dog where there are none.
  const here = ([id]) => id !== 'paws' || !quest?.missing
  const invited = encounters.filter(here), offered = [...challenges, ...invited]
  const start = near && !book.done.has('water') ? tapName(near) : 'Seven Springs'
  const progress = book.drank.size + '/3 · ' + (trail.active ? 'In progress' : 'Paused')
  function column(title, items) {
    return (
      '<section><h3>' +
      title +
      '</h3>' +
      items
        .map(([id, title, area, , , shortcut]) => {
          const data = shortcut
            ? 'data-travel="Digit' + shortcut + '"'
            : 'data-invite="' + id + '"'
          const status = id === 'water' ? (pending ? progress : start) : id === 'paws' && quest?.pending ? quest.progress : area
          return (
            '<button ' +
            data +
            ' data-job="' +
            id +
            '">' +
            (shortcut ? '<kbd>' + shortcut + '</kbd>' : inviteIcon(id, book.done.has(id))) +
            '<span><b>' +
            title +
            '</b><small>' +
            (scores[id] && !(id === 'water' && pending)
              ? '<em>' + stars(scores[id]) + '</em>'
              : status) +
            '</small></span></button>'
          )
        })
        .join('') +
      '</section>'
    )
  }
  panel.scrollTop = 0
  panel.innerHTML = `<article class="missionList" role="dialog" aria-modal="true" aria-label="Missions">
 <header><h1>Missions</h1><div><small>ԵՐԵՎԱՆ　/　YEREVAN</small><strong>★　${count} / ${offered.length * 3}</strong></div>
 <button data-resume aria-label="Back to the city">Esc　✕</button></header>
 <div class="missionBody">
 <div class="feature"><div class="scene"><img alt=""><span></span></div>
 <div class="brief"><small></small><h2></h2><p></p><div class="target"></div>
 <button data-play></button>
 <div class="trailActions" hidden><button data-jump>Fast travel　−1 ★</button><button data-leave></button></div></div></div>
 <div class="browseJobs">${column('City challenges', challenges)}${column('Invitations', invited)}</div>
 </div><footer><span>↑ ↓ ← →　Choose　　 Enter　Play</span><span>Find the table and invitations on foot　·　֏700 for each first win</span></footer></article>`
  const list = panel.firstElementChild,
    find = (s) => list.querySelector(s),
    buttons = [...list.querySelectorAll('[data-job]')]
  const back = find('[data-resume]'),
    play = find('[data-play]')
  const options = find('.trailActions'), jump = find('[data-jump]'), leave = find('[data-leave]')
  jump.hidden = !trail.canJump(near)
  jump.onclick = () => choose('water', 'jump')
  leave.onclick = () => (current.dataset.job === 'paws' ? choose('paws', 'leave') : choose('water', trail.active ? 'leave' : 'restart'))
  let current
  function preview(btn) {
    if (current === btn) return
    current?.removeAttribute('aria-current')
    current = btn
    btn.setAttribute('aria-current', 'true')
    const [id, name, location, story, target] = offered[buttons.indexOf(btn)]
    const img = find('img')
    img.src = src(id)
    const water = id === 'water'
    const continuing = water && pending
    // The dog that waits for him.
    const friend = id === 'paws' && quest?.pending
    options.hidden = !continuing && !friend
    jump.hidden = !continuing || !trail.canJump(near)
    leave.textContent = friend ? 'Say goodbye' : trail.active ? 'Leave trail' : 'Start over'
    find('.scene span').textContent = water ? (continuing ? trail.target : start) : friend ? quest.place : location
    find('.brief small').textContent = scores[id]
      ? 'BEST　' + stars(scores[id])
      : id === 'cake'
        ? 'NEW　/　DELIVERY'
        : btn.dataset.invite
          ? 'INVITATION'
          : 'CHALLENGE'
    find('.brief h2').textContent = name
    find('.brief p').textContent = continuing
      ? progress + ' · Drink at any new fountain. Your stops stay saved until you reload.'
      : story
    find('.target').innerHTML = continuing
      ? '<strong>' + stars(trail.stars) + '</strong> ' + (jump.hidden ? 'Follow the gold route.' : 'Fast travel costs one star.')
      : '<strong>★★★</strong> ' + target
    play.textContent =
      (friend || continuing ? (friend || trail.active ? 'Continue' : 'Resume trail')
        : water && near && !book.done.has('water') ? 'Start here'
          : scores[id] ? 'Replay' : 'Start mission') + '　→'
  }
  for (const btn of buttons) {
    btn.onfocus = () => preview(btn)
    btn.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') preview(btn)
    }
    btn.onclick = () => choose(btn.dataset.job)
  }
  play.onclick = () => current.click()
  back.onclick = close
  list.onkeydown = (e) => {
    const i = buttons.indexOf(current),
      n = buttons.length,
      left = challenges.length
    let next = i
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const right = i >= left
      if ((e.key === 'ArrowRight') !== right) next = right ? Math.min(i - left, left - 1) : i + left
    } else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') next = (i + n + (e.key === 'ArrowUp' ? -1 : 1)) % n
    else if (e.key === 'Tab') {
      const all = [...buttons, play, ...[jump, leave].filter(b => !options.hidden && !b.hidden), back]
      all[(all.indexOf(document.activeElement) + all.length + (e.shiftKey ? -1 : 1)) % all.length].focus()
      next = -1
    } else if (e.key === 'Enter' || e.key === ' ') {
      const focused = document.activeElement
      if (!e.repeat) ([back, jump, leave].includes(focused) ? focused : current).click()
      next = -1
    } else return
    if (next !== -1) {
      preview(buttons[next])
      buttons[next].focus()
    }
    e.preventDefault()
    e.stopPropagation()
  }
  ;(buttons.find((btn) => btn.dataset.job === last) || buttons[0]).focus({ preventScroll: true })
}
