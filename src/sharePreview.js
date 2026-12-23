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

export function sharePreview({ link, title, picture, what, back }) {
  const box = document.createElement('section')
  box.className = 'pass'
  box.innerHTML =
    '<div class="card"><img alt=""><span><b data-own></b><small translate="no"></small></span></div><input readonly aria-label="Link to this message"><footer></footer><p class="state" role="status"></p>'
  const find = (s) => box.querySelector(s),
    address = find('input'),
    url = new URL(link)
  find('img').onerror = () => find('img').remove()
  find('img').src = picture
  // The words are somebody's own. The line for a message that still waits is ours.
  find('b').textContent = title.own ? `“${title.own}”` : title.ours
  if (!title.own) delete find('b').dataset.own
  find('small').textContent = url.host
  address.value = link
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
  return { box, main }
}
