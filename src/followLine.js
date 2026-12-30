// A quiet way to the game's Instagram page: at the end of the menu, under a message you
// have just left and on the card of a finished mission. Never over the city while you play.
import { tally } from './counting.js'
import './followLine.css'

const page = 'https://www.instagram.com/yerevanbarev/'
export const why = {
  menu: 'Videos from Yerevan and your messages',
  message: 'Share the whole story with us.',
  mission: 'See Yerevan in our videos.',
}
export const follow = 'Follow @yerevanbarev'
const line = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${path}</svg>`
const camera = line('<rect x="3" y="3" width="18" height="18" rx="5.4"/><circle cx="12" cy="12" r="4.1"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>')
const away = line('<path d="M7 17 17 7M8 7h9v9"/>')

export function followLine(from) {
  const link = document.createElement('a')
  link.className = 'followLine'
  link.dataset.from = from
  link.href = page
  link.target = '_blank'
  link.rel = 'noopener'
  link.title = 'Instagram'
  const [name, reason] = [`<b>${follow}</b>`, `<span>${why[from]}</span>`]
  link.innerHTML = camera + '<div>' + (from === 'menu' ? name + reason : reason + name) + '</div>' + (from === 'menu' ? away : '')
  link.addEventListener('click', () => {
    tally('instagram opened', { from })
    // Enter goes back to the game's own buttons when you return.
    link.blur()
  })
  // On the page, Enter also presses the main button of the card.
  link.addEventListener('keydown', (e) => e.key === 'Enter' && e.stopPropagation())
  return link
}
