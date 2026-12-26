// One tap says "me too". A heart has no words, so it shows at once.
import { commentId, wishId } from './wishLink.js'
import { city } from './cityWishes.js'
import { tally } from './counting.js'

const storageKey = 'yerevan.hearts.v1'
export const heartIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5.500 16 2.800 12.600 2.800 8.900 2.800 6.100 5 4 7.600 4 9.400 4 11 4.900 12 6.500 13 4.900 14.600 4 16.400 4 19 4 21.200 6.100 21.200 8.900 21.200 12.600 18.500 16 12 20.500Z"/></svg>'

// Which messages and comments got a heart from this browser, and a random name for it that
// says nothing about the player.
export function heartShelf(store) {
  let me = '',
    ids = []
  try {
    store ??= globalThis.localStorage
    const saved = JSON.parse(store?.getItem(storageKey) || '{}')
    if (/^[0-9a-z]{16,40}$/.test(saved?.me)) me = saved.me
    if (Array.isArray(saved?.ids)) ids = saved.ids.filter((id) => wishId(id) || commentId(id)).slice(-500)
  } catch {}
  function write() {
    try {
      store?.setItem(storageKey, JSON.stringify({ me, ids }))
    } catch {}
  }
  function name() {
    if (me) return me
    me = Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => (n % 36).toString(36)).join('')
    write()
    return me
  }
  return {
    get me() {
      return name()
    },
    has: (id) => ids.includes(id),
    set(id, on) {
      ids = ids.filter((q) => q !== id)
      if (on) ids = [...ids, id].slice(-500)
      name()
      write()
    },
  }
}
export const liked = heartShelf()

// Small hearts fly up from the button.
function fly(button) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < 7; i++) {
    const one = document.createElement('i')
    one.className = 'flying'
    one.innerHTML = heartIcon
    button.append(one)
    const side = (i - 3) * 13 + Math.random() * 10 - 5,
      size = 0.55 + Math.random() * 0.6
    one
      .animate(
        [
          { transform: `translate(0,0) scale(${size * 0.4})`, opacity: 1 },
          { transform: `translate(${side * 0.7}px,-46px) scale(${size})`, opacity: 1, offset: 0.5 },
          { transform: `translate(${side}px,${-84 - Math.random() * 34}px) rotate(${side}deg) scale(${size * 0.8})`, opacity: 0 },
        ],
        { duration: 850 + i * 60, delay: i * 35, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' },
      )
      .finished.then(
        () => one.remove(),
        () => one.remove(),
      )
  }
}

// The heart in the corner of a bubble, and beside a comment. On your own words it only
// counts. `under` is the message a comment belongs to.
export function heartButton(card, { own, toast, chime, under }) {
  const button = document.createElement(own ? 'span' : 'button')
  button.className = 'heart'
  button.innerHTML = heartIcon + '<b></b>'
  let count = 0,
    busy = false
  function draw() {
    const on = !own && liked.has(card.id)
    button.classList.toggle('on', on || (!!own && count > 0))
    button.querySelector('b').textContent = count || ''
    const many = count === 1 ? '1 heart' : count + ' hearts'
    if (own) {
      button.hidden = !count
      button.title = many
    } else {
      button.setAttribute('aria-pressed', on)
      button.setAttribute('aria-label', 'Give a heart' + (count ? ', ' + many : ''))
      button.title = on ? 'Take your heart back' : under ? 'Give a heart' : 'Give a heart · F'
    }
  }
  async function press() {
    if (busy || own) return
    const on = !liked.has(card.id),
      before = count
    busy = true
    // The heart fills at once. It empties again if the city never heard it.
    liked.set(card.id, on)
    count = Math.max(0, count + (on ? 1 : -1))
    draw()
    if (on) {
      // The list of comments would cut the flying ones off.
      if (!under) fly(button)
      chime()
    }
    try {
      count = (await city.heart(card.id, liked.me, on, under)).hearts
      if (on) tally('heart given', { on: under ? 'comment' : 'message' })
    } catch (error) {
      liked.set(card.id, !on)
      count = before
      toast(error.told ? error.message : 'The city did not answer. Try your heart again in a moment.', 3)
    }
    busy = false
    draw()
  }
  if (!own)
    button.onclick = (e) => {
      // On a phone the first tap on a bubble opens it. A heart is just a heart.
      e.stopPropagation()
      press()
    }
  draw()
  return {
    button,
    press,
    set(n) {
      if (busy) return
      // The city may have answered before your heart arrived there.
      count = Math.max(n, !own && liked.has(card.id) ? 1 : 0)
      draw()
    },
  }
}
