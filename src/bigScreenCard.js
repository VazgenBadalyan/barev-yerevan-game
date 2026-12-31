// The sheet below the big screen: a first name, ten wishes, one button. What you type is
// on the screen itself at once, for you alone, until you put it up.
import { languageOf, readName, tidyName, wishes } from './bigScreenWishes.js'
import { shareButtons, shareMenu } from './shareButtons.js'
import { tally } from './counting.js'
import './bigScreenCard.css'

// Every line here is translated where it appears, see words.js.
const say = (line) => line
const names = { hy: 'Հայ', ru: 'Рус', en: 'Eng' }
const cross = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'

// draft(q) shows it to the one who writes, put(q) → { id, name, up }, link(id) → address.
// guest: the name somebody came for by a link. Then it is shown first, with two ways on.
export function screenCard({ game = 'en', first = 'newyear', guest = null, draft, put, link, closed, rise }) {
  const sheet = document.createElement('section')
  sheet.id = 'screenSheet'
  sheet.setAttribute('role', 'dialog')
  const q = { name: '', wish: first, lang: game },
    find = (part) => sheet.querySelector(part)
  let chosen = '',
    busy = false
  const choose = () => {
    q.lang = chosen || languageOf(q.name, game)
    for (const b of sheet.querySelectorAll('.wishes button')) {
      const w = wishes.find((w) => w.key === b.dataset.wish)
      // The comma belongs to the name that follows.
      b.textContent = w[q.lang].replace(/,$/, '') + (w.end?.[q.lang] || '')
      b.lang = q.lang
      b.setAttribute('aria-checked', String(w.key === q.wish))
    }
    for (const b of sheet.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === q.lang))
    find('.gold').disabled = !readName(q.name)
  }
  function note(line, trouble = false) {
    const p = find('.foot p')
    p.textContent = line
    p.classList.toggle('trouble', trouble)
  }
  function write() {
    sheet.className = ''
    sheet.dataset.waits = ''
    sheet.setAttribute('aria-label', say('Whose name goes up?'))
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><h2></h2>
      <form><input name="name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="gold"></button></form>
      <div class="wishes" role="radiogroup" translate="no" data-own>${wishes.map((w) => `<button type="button" role="radio" data-wish="${w.key}"></button>`).join('')}</div>
      <div class="foot"><p role="status"></p><div class="langs" translate="no" data-own>${Object.entries(names).map(([lang, word]) => `<button type="button" data-lang="${lang}">${word}</button>`).join('')}</div></div>`
    find('h2').textContent = say('Whose name goes up?')
    find('form .gold').textContent = say('Put it up')
    find('.wishes').setAttribute('aria-label', say('Choose the words'))
    const input = find('input')
    input.placeholder = say('First name')
    input.setAttribute('aria-label', say('First name'))
    input.value = q.name
    note(say('Only a first name. Everyone on the square can see it.'))
    input.oninput = (e) => {
      // Letters that are still being put together must not be touched.
      if (e.isComposing) return
      const tidy = tidyName(input.value)
      if (tidy !== input.value) input.value = tidy
      q.name = tidy
      choose()
      draft(q)
    }
    input.onfocus = () => sheet.classList.add('typing')
    input.onblur = () => sheet.classList.remove('typing')
    // On a phone the keyboard lay over the ten wishes, so its button first shows those.
    input.onkeydown = (e) => {
      if (e.key !== 'Enter' || e.isComposing || !matchMedia('(pointer: coarse)').matches) return
      e.preventDefault()
      input.blur()
    }
    find('form').onsubmit = (e) => {
      e.preventDefault()
      send()
    }
    for (const b of sheet.querySelectorAll('.wishes button'))
      b.onclick = () => {
        q.wish = b.dataset.wish
        choose()
        draft(q, true)
      }
    for (const b of sheet.querySelectorAll('.langs button'))
      b.onclick = () => {
        chosen = b.dataset.lang
        choose()
        draft(q, true)
      }
    find('.shut').onclick = close
    choose()
    draft(q)
    if (!matchMedia('(pointer: coarse)').matches) input.focus()
  }
  async function send() {
    const name = readName(q.name)
    if (!name || busy) return name || note(say('Write a first name first.'), true)
    busy = true
    find('input').blur()
    find('.gold').disabled = true
    note(say('Going up…'))
    try {
      const sent = await put({ ...q, name })
      // Which of the ten it was, never whose name.
      const which = q.wish
      tally('put on the big screen', { which, lang: q.lang, waits: !sent.up })
      sheet.classList.add('away')
      await rise({ ...q, ...sent })
      done({ ...q, ...sent })
    } catch (error) {
      find('.gold').disabled = false
      note(error.told ? error.message : say('It did not go through. Try again.'), true)
    } finally {
      busy = false
    }
  }
  function done(sent) {
    sheet.className = ''
    sheet.dataset.waits = sent.up ? '' : sent.id
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><div class="done"><small></small><b translate="no" data-own></b><p></p>
      <div class="more"><button type="button" class="gold" data-share></button><button type="button" data-link></button><button type="button" data-again></button></div><p role="status"></p></div>`
    sheet.setAttribute('aria-label', say('On the big screen now'))
    find('small').textContent = sent.up ? say('On the big screen now') : say('Almost there')
    find('b').textContent = sent.name
    find('.done p').textContent = sent.up ? say('Send the link. It opens right here, with this name on the screen.') : say('Only you see it for now. We read unusual names first, it takes a few minutes.')
    find('[data-share]').textContent = say('Share')
    find('[data-link]').textContent = say('Copy link')
    find('[data-again]').textContent = say('Another name')
    find('[data-again]').onclick = () => {
      q.name = ''
      write()
    }
    find('.shut').onclick = close
    if (sent.up) {
      const url = link(sent.id)
      shareButtons(find, { menu: shareMenu() ? () => navigator.share({ url }) : null, text: () => url, copied: say('Copied. Send it to the one whose name it is.'), what: 'screen' })
    } else find('[data-share]').hidden = find('[data-link]').hidden = true
  }
  function greet() {
    sheet.className = ''
    sheet.setAttribute('aria-label', say('For you, on the big screen'))
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><div class="done"><small></small><b translate="no" data-own></b>
      <div class="more"><button type="button" class="gold" data-again></button><button type="button" data-walk></button></div></div>`
    find('small').textContent = say('For you, on the big screen')
    find('b').textContent = guest.name
    find('[data-again]').textContent = say('Put up a name too')
    find('[data-walk]').textContent = say('Walk around Yerevan')
    find('[data-again]').onclick = write
    find('[data-walk]').onclick = find('.shut').onclick = close
  }
  function close() {
    sheet.remove()
    closed()
  }
  // The keyboard of a phone lies over the page. The sheet stays above it.
  const eye = window.visualViewport
  const above = () => sheet.style.setProperty('--covered', Math.max(0, Math.round(innerHeight - eye.height - eye.offsetTop)) + 'px')
  eye?.addEventListener('resize', above)
  // Nothing typed or pressed here is for the game.
  for (const kind of ['keydown', 'keyup', 'pointerdown', 'touchstart', 'wheel'])
    sheet.addEventListener(kind, (e) => {
      if (e.key === 'Escape') close()
      e.stopPropagation()
    })
  document.body.append(sheet)
  if (guest) greet()
  else write()
  return {
    sheet,
    close,
    // Its yes came while the sheet still says that it waits.
    approved: (id) => sheet.dataset.waits === id && done({ ...q, name: readName(find('b').textContent), id, up: true }),
    // How much of the window lies below the picture.
    covers: () => (sheet.classList.contains('away') || !sheet.isConnected ? 0 : Math.min(0.72, Math.max(0, 1 - sheet.getBoundingClientRect().top / innerHeight))),
    stop: () => eye?.removeEventListener('resize', above),
  }
}
