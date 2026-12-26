// Comments live inside the bubble of the message, under its words. You type in
// the same bubble, and the city stays around you.
import { commentLimit, nameLimit, wishId } from './wishLink.js'
import { city } from './cityWishes.js'
import { said, together } from './commentShelf.js'
import { liked } from './hearts.js'
import { sendIcon } from './sayBubble.js'
import { tally } from './counting.js'
import './commentThread.css'

// What a writer reads until their words are approved.
export const soon = 'Will be posted live for others shortly.'
export const canComment = (card) => city.on && !!wishId(card.id)

export function commentThread({ root, hud, halt, chime, myName, tie }) {
  // Words that were not sent yet survive walking away.
  const drafts = new Map()
  let box = null,
    fit = () => {}
  const typing = () => !!box?.isConnected && box.contains(document.activeElement) && document.activeElement.matches('textarea, input')

  function open(card, { answers = false, sent, heard } = {}) {
    box = root.querySelector('.thread')
    if (!box || !canComment(card)) return
    const own = box
    own.innerHTML = `<p class="count"></p><ol aria-label="Comments"></ol>
      <form aria-label="Add a comment">
        <div><textarea rows="1" maxlength="${commentLimit}" enterkeyhint="send" aria-label="Your comment" placeholder="${answers ? 'Answer them' : 'Add a comment'}"></textarea>
        <button class="send" aria-label="Send the comment" title="Send">${sendIcon}</button></div>
        <input maxlength="${nameLimit}" autocomplete="off" enterkeyhint="send" aria-label="First name and city, optional" placeholder="Your name, city">
      </form>
      <p class="state" role="status"></p>`
    const list = own.querySelector('ol'),
      form = own.querySelector('form'),
      words = own.querySelector('textarea'),
      name = own.querySelector('input'),
      status = own.querySelector('[role=status]')
    let shown = []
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
          who.textContent = q.name || (q.mine ? 'You' : 'Somebody')
          line.textContent = tie(q.words)
          line.dir = 'auto'
          // People's own words stay as they wrote them, in every language.
          line.dataset.own = ''
          if (q.name) who.dataset.own = ''
          row.append(who, line)
          if (q.mine) row.append(mine(q))
          return row
        }),
      )
      fit()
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
      grow()
    }
    async function send() {
      if (form.classList.contains('sending')) return
      const q = { words: words.value.trim(), name: name.value.trim() }
      if (!q.words) return words.focus()
      form.classList.add('sending')
      words.readOnly = name.readOnly = true
      status.textContent = ''
      try {
        const { id, lock } = await city.comment(card.id, q, liked.me)
        said.save({ ...q, id, lock, on: card.id })
        tally('answer written')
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
        if (!own.isConnected) return
        status.textContent = error.told ? error.message : 'The city did not answer. Your words are still here, so try again.'
      } finally {
        form.classList.remove('sending')
        words.readOnly = name.readOnly = false
      }
    }
    words.value = drafts.get(card.id) || ''
    name.value = said.name || myName()
    // The game listens for keys on the whole page. Keep typing in the bubble.
    for (const field of [words, name])
      field.onkeydown = (e) => {
        e.stopPropagation()
        if (e.key === 'Escape') field.blur()
        else if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault()
          send()
        }
      }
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
    form.addEventListener('focusout', (e) => {
      if (form.contains(e.relatedTarget)) return
      hud.classList.remove('saying')
      root.classList.remove('typing')
    })
    // Reading a long thread should not turn the camera.
    list.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true })
    draw()
    type()
    const ask = () =>
      city.talk(card.id).then(
        (q) => {
          const same = JSON.stringify(q.comments) === JSON.stringify(shown)
          shown = q.comments
          if (!own.isConnected) return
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
        ask()
      }, 20000)
    }
    ask()
  }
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
