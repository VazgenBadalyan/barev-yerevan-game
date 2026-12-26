// Comments live inside the bubble of the message, under its words. You type in
// the same bubble, and the city stays around you.
import { commentLimit, nameLimit, wishId } from './wishLink.js'
import { city } from './cityWishes.js'
import { draftShelf, said, together } from './commentShelf.js'
import { heartButton, liked } from './hearts.js'
import { signed } from './signIn.js'
import { insideApp, signIcons, signNames } from './signWays.js'
import { sendIcon } from './sayBubble.js'
import { tally } from './counting.js'
import './commentThread.css'

// What a writer reads until their words are approved.
export const soon = 'Will be posted live for others shortly.'
export const canComment = (card) => city.on && !!wishId(card.id)

export function commentThread({ root, hud, halt, chime, myName, tie }) {
  const drafts = draftShelf()
  let box = null,
    fit = () => {},
    whoAmI = () => {}
  // Where this player can sign in.
  const identity = () => city.canSignIn ? signed.me : null
  const ways = () => (insideApp(navigator.userAgent) ? [] : city.ways)
  // A photo, or the first letter of the name in a circle.
  function face(name, address) {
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
  const myFace = (me) => face(me.name, me.face && 'data:image/jpeg;base64,' + me.face)
  const typing = () => !!box?.isConnected && box.contains(document.activeElement) && document.activeElement.matches('textarea, input')

  function open(card, { answers = false, sent, heard } = {}) {
    box = root.querySelector('.thread')
    if (!box || !canComment(card)) return
    const own = box
    own.innerHTML = `<p class="count"></p><ol aria-label="Comments"></ol>
      <div class="ask" hidden><b>Who is it from?</b><button type="button" title="Change your words" data-own></button></div>
      <form aria-label="Add a comment">
        <div><textarea rows="1" maxlength="${commentLimit}" enterkeyhint="send" aria-label="Your comment" placeholder="${answers ? 'Answer them' : 'Add a comment'}"></textarea>
        <button class="send" aria-label="Send the comment" title="Send">${sendIcon}</button></div>
        <input maxlength="${nameLimit}" autocomplete="off" enterkeyhint="send" aria-label="First name and city, optional" placeholder="Your name, city">
        <div class="me" hidden><b data-own></b><button type="button">Sign out</button></div>
      </form>
      <div class="signin" hidden><span>or sign in with</span></div>
      <button type="button" class="nameless" hidden>Send without a name</button>
      <p class="state" role="status"></p>`
    const list = own.querySelector('ol'),
      form = own.querySelector('form'),
      words = own.querySelector('textarea'),
      name = own.querySelector('input'),
      status = own.querySelector('[role=status]'),
      ask = own.querySelector('.ask'),
      badge = own.querySelector('.me'),
      signIn = own.querySelector('.signin'),
      nameless = own.querySelector('.nameless')
    const loves = new Map()
    let shown = [],
      // Somebody pressed Send without a name, so the city asks for one. Only once.
      asking = false
    const grow = () => {
      words.style.height = 'auto'
      // Nothing can be measured while the bubble shows only the words.
      if (words.scrollHeight) words.style.height = words.scrollHeight + 'px'
    }
    // The newest comment is the first one you see.
    fit = () => {
      list.scrollTop = list.scrollHeight
      grow()
    }

    function draw() {
      const all = together(shown, said.on(card.id))
      const n = all.length
      own.querySelector('.count').textContent = n ? n + (n === 1 ? ' comment' : ' comments') : ''
      list.hidden = !n
      // Under your own message there is nothing to answer yet.
      form.hidden = answers && !n
      own.classList.toggle('empty', form.hidden)
      list.replaceChildren(
        ...all.map((q) => {
          const row = document.createElement('li'),
            who = document.createElement('b'),
            line = document.createElement('span')
          if (q.signed) {
            const me = q.mine && q.waits ? identity() : null
            row.className = 'known'
            row.append(me?.name === q.name ? myFace(me) : face(q.name, q.face && city.face(q.id)))
          }
          who.textContent = q.name || (q.mine ? 'You' : 'Somebody')
          line.textContent = tie(q.words)
          line.dir = 'auto'
          // People's own words stay as they wrote them, in every language.
          line.dataset.own = ''
          if (q.name) who.dataset.own = ''
          row.append(who, line)
          if (q.mine) row.append(mine(q))
          if (!q.waits) row.append(love(q))
          return row
        }),
      )
      whoAmI()
      fit()
    }
    function love(q) {
      if (!loves.has(q.id)) {
        const heart = heartButton(q, { own: q.mine, under: card.id, chime, toast: (text) => (status.textContent = text) })
        heart.set(q.hearts)
        loves.set(q.id, heart)
      }
      return loves.get(q.id).button
    }
    // Under the words: a name to type, or who has signed in.
    whoAmI = (back) => {
      const me = identity(),
        ready = form.classList.contains('ready') && !form.hidden
      if (me) asking = false
      // Signed in just now, with the words still here: one more look, then Send.
      if (back && me && ready && own.isConnected) setTimeout(() => words.focus({ preventScroll: true }))
      own.classList.toggle('asking', asking)
      ask.hidden = nameless.hidden = !asking
      ask.querySelector('button').textContent = words.value.trim()
      name.hidden = !!me
      badge.hidden = !me
      if (me) {
        badge.querySelector('.face')?.remove()
        badge.prepend(myFace(me))
        badge.querySelector('b').textContent = me.name
      }
      const open = ways()
      signIn.hidden = !!me || !ready || !open.length
      if (signIn.dataset.ways !== open.join()) {
        signIn.dataset.ways = open.join()
        signIn.querySelectorAll('button').forEach((q) => q.remove())
        for (const way of open) {
          const button = document.createElement('button')
          button.type = 'button'
          button.translate = false
          button.innerHTML = signIcons[way]
          button.append(signNames[way])
          button.onclick = () => {
            drafts.hold(card.id)
            const failed = () => { status.textContent = 'Signing in did not work. Try again, or write your name.' }
            status.textContent = signed.start(city.address, way, failed) ? '' : 'Your browser did not open the window. Write your name instead.'
          }
          signIn.append(button)
        }
      }
    }
    function mine(q) {
      const note = document.createElement('small'),
        remove = document.createElement('button')
      if (q.waits) note.append(soon + ' ')
      remove.type = 'button'
      remove.textContent = 'Delete'
      remove.onclick = async () => {
        if (!remove.dataset.sure) {
          remove.dataset.sure = '1'
          remove.textContent = 'Delete for good?'
          return
        }
        remove.disabled = true
        try {
          await city.remove(q.id, q.lock)
          said.remove(q.id)
          shown = shown.filter((s) => s.id !== q.id)
          city.forget(card.id)
          draw()
        } catch {
          remove.disabled = false
          status.textContent = 'The city did not answer. Try again in a moment.'
        }
      }
      note.append(remove)
      return note
    }
    const type = () => {
      drafts.set(card.id, words.value)
      form.classList.toggle('ready', !!words.value.trim())
      whoAmI()
      grow()
    }
    async function send(anyway) {
      if (form.classList.contains('sending')) return
      const me = identity()
      const q = { words: words.value.trim(), name: me ? me.name : name.value.trim(), ...(me ? { signed: true } : {}) }
      if (!q.words) return words.focus()
      if (!q.name && !anyway) {
        if (asking) return name.focus()
        if (!signed.asked && ways().length) {
          asking = true
          whoAmI()
          return name.focus({ preventScroll: true })
        }
      }
      form.classList.add('sending')
      words.readOnly = name.readOnly = true
      status.textContent = ''
      try {
        const { id, lock } = await city.comment(card.id, q, liked.me, me)
        said.save({ ...q, id, lock, on: card.id })
        tally('answer written', { signed: !!me })
        if (asking) signed.ask()
        asking = false
        drafts.delete(card.id)
        chime()
        if (!own.isConnected) return
        // Hand the keys back, so the player can walk on.
        document.activeElement?.blur?.()
        words.value = ''
        type()
        draw()
        sent?.(q.words)
      } catch (error) {
        // The card is too old. Type a name, or sign in again.
        if (me && error.status === 401) signed.out()
        if (!own.isConnected) return
        whoAmI()
        status.textContent = error.told ? error.message : 'The city did not answer. Your words are still here, so try again.'
      } finally {
        form.classList.remove('sending')
        words.readOnly = name.readOnly = false
      }
    }
    words.value = drafts.get(card.id)
    name.value = said.name || myName()
    // The game listens for keys on the whole page. Keep typing in the bubble.
    for (const field of [words, name])
      field.onkeydown = (e) => {
        e.stopPropagation()
        if (e.key === 'Escape') {
          if (asking) change()
          else field.blur()
        } else if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault()
          send()
        }
      }
    // Back from the question to the words.
    const change = () => {
      asking = false
      whoAmI()
      words.focus({ preventScroll: true })
    }
    ask.querySelector('button').onclick = change
    nameless.onclick = () => send(true)
    badge.querySelector('button').onclick = () => {
      signed.out()
      whoAmI()
      name.focus({ preventScroll: true })
    }
    // A press here must not close the keyboard, or everything moves away under the finger.
    for (const part of [signIn, nameless, badge, form.querySelector('.send')]) part.onpointerdown = part.onmousedown = (e) => e.preventDefault()
    // The same for the hearts and Delete. A button that goes away with its row must not have the keys.
    list.onpointerdown = list.onmousedown = (e) => e.target.closest('button') && e.preventDefault()
    words.oninput = type
    form.onsubmit = (e) => {
      e.preventDefault()
      send()
    }
    form.addEventListener('focusin', () => {
      if (!typing()) return
      halt()
      hud.classList.add('saying')
      root.classList.add('typing')
    })
    // The buttons to sign in are outside the form. Going to the list ends the typing.
    const under = (q) => own.contains(q) && !list.contains(q)
    own.addEventListener('focusout', (e) => {
      // Another window on top, such as the one that signs in, takes the keys only for a while.
      if (under(e.relatedTarget) || under(document.activeElement)) return
      hud.classList.remove('saying')
      root.classList.remove('typing')
    })
    // Reading a long thread should not turn the camera.
    list.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true })
    draw()
    type()
    const listen = () =>
      city.talk(card.id).then(
        (q) => {
          const same = JSON.stringify(q.comments) === JSON.stringify(shown)
          shown = q.comments
          if (!own.isConnected) return
          // Only the city knows the numbers. Drawing the list again must not bring old ones back.
          for (const one of shown) loves.get(one.id)?.set(one.hearts)
          whoAmI()
          heard?.(q)
          if (!same) draw()
          again()
        },
        // The message still reads well without them.
        () => {},
      )
    // While you stand here your own comment changes as soon as it has its yes.
    let next = 0
    function again() {
      clearTimeout(next)
      next = setTimeout(() => {
        if (!own.isConnected) return
        if (document.hidden || !together(shown, said.on(card.id)).some((q) => q.waits)) return again()
        city.forget(card.id)
        listen()
      }, 20000)
    }
    listen()
  }
  signed.watch(() => whoAmI(true))
  return {
    open,
    typing,
    // The player came close enough to read the comments.
    near: () => fit(),
    focus() {
      if (root.classList.contains('far')) {
        root.classList.remove('far')
        fit()
      }
      box?.querySelector('textarea')?.focus({ preventScroll: true })
    },
  }
}
