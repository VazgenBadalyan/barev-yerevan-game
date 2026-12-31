// The sheet below the big screen: one field for the whole message, ten lines to start with
// and one button. What you type is on the screen itself at once, for you alone, until you
// put it up.
import { begin, languageOf, plain, readText, skies, startOf, textSize, wishes } from './bigScreenWishes.js'
import { shareButtons, shareMenu } from './shareButtons.js'
import { tally } from './counting.js'
import './bigScreenCard.css'

// Every line here is translated where it appears, see words.js.
const say = (line) => line
const names = { hy: 'Հայ', ru: 'Рус', en: 'Eng' }
const cross = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
const touch = () => matchMedia('(pointer: coarse)').matches
const oneWord = (text) => /^[\p{L}\p{M}'’-]+$/u.test(text)
const tooLong = (text) => Array.from(text).length > textSize

// draft(q) shows it to the one who writes, put(q) → { id, text, up }, link(id) → address.
// guest: the message somebody came for by a link. Then it is shown first, with two ways on.
export function screenCard({ game = 'en', guest = null, draft, put, link, closed, rise }) {
  const sheet = document.createElement('section')
  sheet.id = 'screenSheet'
  sheet.setAttribute('role', 'dialog')
  const q = { text: '', sky: skies[0], lang: game },
    find = (part) => sheet.querySelector(part)
  let chosen = '',
    // Their own words, while one of the ten lines stands in their place.
    own = '',
    busy = false
  // The ten lines speak the language of the message, or the one that was chosen.
  const choose = () => {
    const now = startOf(q.text)
    q.lang = now?.lang || chosen || languageOf(q.text, game)
    if (now) q.sky = now.sky
    for (const b of sheet.querySelectorAll('.wishes button')) {
      const w = wishes.find((w) => w.key === b.dataset.wish)
      // The comma belongs to what follows.
      b.textContent = w[q.lang].replace(/,$/, '') + (w.end?.[q.lang] || '')
      b.lang = q.lang
      b.setAttribute('aria-pressed', String(w.key === now?.key))
    }
    for (const b of sheet.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === q.lang))
    find('.gold').disabled = !readText(q.text)
    const left = textSize - Array.from(q.text).length
    find('.left').textContent = left <= 20 ? left : ''
  }
  // The field grows with the message.
  function grow() {
    const field = find('textarea')
    field.style.height = 'auto'
    field.style.height = field.scrollHeight + 2 + 'px'
  }
  function fill(text) {
    const field = find('textarea')
    q.text = field.value = text
    note(say('Everyone on the square can see it.'))
    choose()
    grow()
    draft(q, true)
    // On a phone the keyboard would hide the other lines, so it waits for a touch.
    if (touch()) return
    field.focus()
    field.setSelectionRange(field.value.length, field.value.length)
  }
  // One of the ten lines goes in front of what is there: "Ani" becomes "I love you, Ani",
  // and so does "Happy New Year, Ani". More than one word makes room for it, and comes
  // back when the line is pressed again. Nothing that somebody wrote is ever cut off.
  function start(key) {
    const now = startOf(q.text),
      typed = q.text.trim()
    if (now?.key === key) {
      const back = own || now.rest
      own = ''
      return fill(back)
    }
    // Without its comma too: "Happy New Year Ani".
    const near = now || startOf(typed, true)
    let rest = now ? now.rest : near && oneWord(near.rest) ? near.rest : oneWord(typed) ? typed : ''
    const lang = near?.lang || chosen || languageOf(rest, game)
    // Somebody began to type this very line.
    if (!now && plain(begin(key, lang)).startsWith(plain(rest))) rest = ''
    const text = begin(key, lang, rest)
    if (tooLong(text)) return note(say('That would be too long. Make it a little shorter first.'), true)
    if (!now && typed !== rest) own = q.text
    fill(text)
  }
  function note(line, trouble = false) {
    const p = find('.foot p')
    p.textContent = line
    p.classList.toggle('trouble', trouble)
  }
  function write() {
    sheet.className = ''
    sheet.dataset.waits = ''
    sheet.setAttribute('aria-label', say('Write on the big screen'))
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><h2></h2>
      <form><div class="field"><textarea name="text" rows="1" maxlength="${textSize}" autocomplete="off" spellcheck="false" enterkeyhint="done"></textarea><i class="left" aria-hidden="true"></i></div><button class="gold"></button></form>
      <p class="or"></p>
      <div class="wishes" role="group" translate="no" data-own><div>${wishes.map((w) => `<button type="button" data-wish="${w.key}"></button>`).join('')}</div></div>
      <div class="foot"><p role="status"></p><div class="langs" translate="no" data-own>${Object.entries(names).map(([lang, word]) => `<button type="button" data-lang="${lang}">${word}</button>`).join('')}</div></div>`
    find('h2').textContent = say('Write on the big screen')
    find('form .gold').textContent = say('Put it up')
    find('.or').textContent = say('Or start with one of these')
    find('.wishes').setAttribute('aria-label', say('Or start with one of these'))
    const field = find('textarea')
    field.placeholder = say('Your words')
    field.setAttribute('aria-label', say('Your words'))
    field.value = q.text
    note(say('Everyone on the square can see it.'))
    field.oninput = (e) => {
      // Letters that are still being put together must not be touched.
      if (!e.isComposing && /[\r\n]/.test(field.value)) field.value = field.value.replace(/\s*[\r\n]+\s*/g, ' ')
      // Some Android keyboards send only the new line and not the key.
      if (e.inputType === 'insertLineBreak' && touch()) field.blur()
      q.text = field.value
      if (!startOf(q.text)) own = ''
      if (find('.foot .trouble')) note(say('Everyone on the square can see it.'))
      choose()
      grow()
      draft(q)
    }
    field.onfocus = () => sheet.classList.add('typing')
    field.onblur = () => sheet.classList.remove('typing')
    // On a phone the keyboard lies over the ten lines, so its button first shows those.
    field.onkeydown = (e) => {
      if (e.key !== 'Enter' || e.isComposing) return
      e.preventDefault()
      if (touch()) field.blur()
      else send()
    }
    find('form').onsubmit = (e) => {
      e.preventDefault()
      send()
    }
    for (const b of sheet.querySelectorAll('.wishes button')) b.onclick = () => start(b.dataset.wish)
    for (const b of sheet.querySelectorAll('.langs button'))
      b.onclick = () => {
        const now = startOf(q.text),
          text = now && begin(now.key, b.dataset.lang, now.rest)
        if (now && tooLong(text)) return note(say('That would be too long. Make it a little shorter first.'), true)
        chosen = b.dataset.lang
        if (now) return fill(text)
        choose()
        draft(q, true)
      }
    find('.shut').onclick = close
    choose()
    draft(q)
    if (!touch()) field.focus()
  }
  async function send() {
    const text = readText(q.text)
    if (!text || busy) return text || note(say('Write something first.'), true)
    busy = true
    find('textarea').blur()
    find('.gold').disabled = true
    note(say('Going up…'))
    try {
      const sent = await put({ ...q, text })
      // Which of the ten lines it was, or none of them. Never what it says.
      const which = startOf(text)?.key ?? 'own words'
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
  // Polished gold for a few words. Several lines and emojis stay readable in a plain one.
  function show(text) {
    const b = find('b')
    b.textContent = text
    b.classList.toggle('long', text.length > 18)
    b.classList.toggle('plain', text.length > 18 || /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(text))
  }
  function done(sent) {
    sheet.className = ''
    sheet.dataset.waits = sent.up ? '' : sent.id
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><div class="done"><small></small><b translate="no" data-own></b><p></p>
      <div class="more"><button type="button" class="gold" data-share></button><button type="button" data-link></button><button type="button" data-again></button></div><p role="status"></p></div>`
    sheet.setAttribute('aria-label', say('On the big screen now'))
    find('small').textContent = sent.up ? say('On the big screen now') : say('Almost there')
    show(sent.text)
    find('.done p').textContent = sent.up ? say('Send the link. It opens right here, with your words on the screen.') : say('Only you see it for now. We read it first, then it goes up for everyone.')
    find('[data-share]').textContent = say('Share')
    find('[data-link]').textContent = say('Copy link')
    find('[data-again]').textContent = say('Write another')
    find('[data-again]').onclick = () => {
      q.text = own = ''
      write()
    }
    find('.shut').onclick = close
    if (sent.up) {
      const url = link(sent.id)
      shareButtons(find, { menu: shareMenu() ? () => navigator.share({ url }) : null, text: () => url, copied: say('Copied. Now send it.'), what: 'screen' })
    } else find('[data-share]').hidden = find('[data-link]').hidden = true
  }
  function greet() {
    sheet.className = ''
    sheet.setAttribute('aria-label', say('For you, on the big screen'))
    sheet.innerHTML = `<button class="shut" type="button" aria-label="${say('Close')}">${cross}</button><div class="done"><small></small><b translate="no" data-own></b>
      <div class="more"><button type="button" class="gold" data-again></button><button type="button" data-walk></button></div></div>`
    find('small').textContent = say('For you, on the big screen')
    show(guest.text)
    find('[data-again]').textContent = say('Write one too')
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
  const above = () => {
    sheet.style.setProperty('--covered', Math.max(0, Math.round(innerHeight - eye.height - eye.offsetTop)) + 'px')
    // A turned phone breaks the lines elsewhere.
    if (find('textarea')) grow()
  }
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
    approved: (id) => sheet.dataset.waits === id && done({ ...q, text: find('b').textContent, id, up: true }),
    // How much of the window lies below the picture.
    covers: () => (sheet.classList.contains('away') || !sheet.isConnected ? 0 : Math.min(0.72, Math.max(0, 1 - sheet.getBoundingClientRect().top / innerHeight))),
    stop: () => eye?.removeEventListener('resize', above),
  }
}
