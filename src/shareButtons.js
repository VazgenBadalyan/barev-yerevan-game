// Share, and what it does on each device. A phone opens its own share menu. A
// computer copies the words and the link: a Mac puts the address of the picture
// file in front of the words, and then the link no longer opens.
import { tally } from './counting.js'
export const online = () => /^https?:$/.test(location.protocol)
export const shareMenu = () => !!navigator.share && matchMedia('(pointer: coarse)').matches
export const local = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)

export function shareButtons(find, { menu, text, copied, what }) {
  const share = find('[data-share]'),
    copy = find('[data-link]'),
    message = find('[role=status]')
  const copies = online() && !!navigator.clipboard?.writeText
  const label = share.textContent
  const puts = (button, label = button.textContent) => {
    return async () => {
      const words = text()
      try {
        await navigator.clipboard.writeText(words)
        tally('shared', { what, how: 'link' })
        message.textContent = local() ? 'Copied. The link opens on this computer until the game is online.' : copied
        button.textContent = 'Copied ✓'
        setTimeout(() => (button.textContent = label), 2500)
      } catch {
        message.textContent = words
      }
    }
  }
  share.hidden = !menu && !copies
  share.onclick = menu
    ? async () => {
        try {
          await menu()
          tally('shared', { what, how: 'menu' })
        } catch (e) {
          // Some browsers have the menu but refuse to open it.
          if (e.name === 'AbortError') return
          return puts(share, label)()
        }
      }
    : puts(share)
  if (copy) {
    copy.hidden = !menu || !copies
    copy.onclick = puts(copy)
  }
  if (share.hidden) return null
  share.classList.add('primary')
  return share
}
