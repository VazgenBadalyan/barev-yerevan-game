// Share first shows what a friend will get: the card a chat makes out of the link,
// and the link itself. Only the link is copied or sent, so it opens wherever
// somebody puts it, in a chat or in the address bar.
import { tally } from './counting.js'
import { shareMenu } from './shareButtons.js'
import './sharePreview.css'

const button = (label, act) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = label
  b.onclick = act
  return b
}

export function sharePreview({ picture, what, back, ...first }) {
  let link
  const box = document.createElement('section')
  box.className = 'pass'
  box.innerHTML =
    '<div class="card"><img alt=""><span><b></b><small translate="no"></small></span></div><input readonly aria-label="Link to this message"><footer></footer><p class="state" role="status"></p>'
  const find = (s) => box.querySelector(s),
    address = find('input')
  find('img').onerror = () => find('img').remove()
  find('img').src = picture
  function show(q) {
    link = address.value = q.link
    find('small').textContent = new URL(link).host
    // The words are somebody's own. The line for a message that still waits is ours.
    const b = document.createElement('b')
    if (q.title.own) b.dataset.own = ''
    b.textContent = q.title.own ? `“${q.title.own}”` : q.title.ours
    find('b').replaceWith(b)
  }
  show(first)
  address.onfocus = address.onclick = () => address.select()
  // The game listens for keys on the whole page, and Ctrl+C is for the link here.
  address.onkeydown = (e) => e.key !== 'Escape' && e.stopPropagation()

  let shown
  const copy = button('Copy link', async () => {
    try {
      await navigator.clipboard.writeText(link)
      tally('shared', { what, how: 'link' })
      copy.textContent = 'Copied ✓'
      clearTimeout(shown)
      shown = setTimeout(() => (copy.textContent = 'Copy link'), 2500)
    } catch {
      address.focus()
      find('[role=status]').textContent = 'Copy the link above.'
    }
  })
  const send = button('Send', async () => {
    try {
      await navigator.share({ url: link })
      tally('shared', { what, how: 'menu' })
    } catch (e) {
      // Some browsers have the menu but refuse to open it.
      if (e.name !== 'AbortError') copy.click()
    }
  })
  const main = shareMenu() ? send : copy
  main.classList.add('primary')
  const close = button('×', back)
  close.className = 'tool'
  close.title = 'Back'
  close.setAttribute('aria-label', 'Back')
  find('footer').append(main, ...(main === send ? [copy] : []), close)
  return { box, main, show }
}
