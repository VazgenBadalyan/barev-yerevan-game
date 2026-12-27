// What the forms for a message and for a comment share: who has signed in, the photo beside
// the name, and the buttons of Google and Telegram.
import { city } from './cityWishes.js'
import { signed } from './signIn.js'
import { insideApp, signIcons, signNames } from './signWays.js'

export const identity = () => (city.canSignIn ? signed.me : null)
// Where this player can sign in.
export const ways = () => (insideApp(navigator.userAgent) ? [] : city.ways)

// A photo, or the first letter of the name in a circle.
export function face(name, address) {
  const letter = document.createElement('i')
  letter.className = 'face'
  letter.dataset.own = ''
  letter.ariaHidden = 'true'
  letter.textContent = Array.from(name)[0]
  if (!address) return letter
  const photo = new Image(32, 32)
  photo.className = 'face'
  photo.alt = ''
  photo.onerror = () => photo.replaceWith(letter)
  photo.src = address
  return photo
}
export const myFace = (me) => face(me.name, me.face && 'data:image/jpeg;base64,' + me.face)

export const badgeHtml = '<div class="me" hidden><b data-own></b><button type="button">Sign out</button></div>'
export const signInHtml = '<div class="signin" hidden><span>or sign in with</span></div>'

export function showBadge(badge, me) {
  badge.hidden = !me
  if (!me) return
  badge.querySelector('.face')?.remove()
  badge.prepend(myFace(me))
  badge.querySelector('b').textContent = me.name
}
// The buttons for the ways the city has now. `before` runs before the window opens.
export function showWays(row, status, before) {
  const open = ways()
  if (row.dataset.ways === open.join()) return open
  row.dataset.ways = open.join()
  row.querySelectorAll('button').forEach((q) => q.remove())
  for (const way of open) {
    const button = document.createElement('button')
    button.type = 'button'
    button.translate = false
    button.innerHTML = signIcons[way]
    button.append(signNames[way])
    button.onclick = () => {
      before()
      const failed = () => (status.textContent = 'Signing in did not work. Try again, or write your name.')
      status.textContent = signed.start(city.address, way, failed) ? '' : 'Your browser did not open the window. Write your name instead.'
    }
    row.append(button)
  }
  return open
}
// A press here must not close the keyboard, or everything moves away under the finger.
export const keepKeys = (...parts) => {
  for (const part of parts) part.onpointerdown = part.onmousedown = (e) => e.preventDefault()
}
