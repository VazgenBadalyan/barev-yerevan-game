// Writing and reading messages without leaving the city. Yours is typed in the
// bubble over your head. Somebody else's opens over the spot where they left it.
import { nameLimit, packSpot, tidyWish, wishLimit, wishLink, wrap } from './wishLink.js'
import { drawSay, sayBubble, sendIcon } from './sayBubble.js'
import { local, online, shareButtons, shareMenu } from './shareButtons.js'
import { storyYear } from './cityCards.js'
import { shelf } from './wishShelf.js'
import { city } from './cityWishes.js'
import { canComment, commentThread, soon } from './commentThread.js'
import { heartButton } from './hearts.js'
import { answers } from './answers.js'
import { bigPhoto } from './bigPhoto.js'
import { tally } from './counting.js'

// One tap puts a first line in the bubble: a memory, a feeling, a wish.
const starters = {
  en: ['We first met here', `See you here in ${storyYear + 1}`],
  hy: ['Էստեղ ենք ծանոթացել', 'Կարոտել եմ'],
  ru: ['Мы здесь познакомились', 'Очень скучаю'],
}
// The language of the game comes first, then the visitor's own. The others stay beside it.
function firstLines(spoken = navigator.languages || []) {
  const chosen = document.documentElement.lang
  const own = chosen !== 'en' && starters[chosen] ? chosen : spoken.map((q) => q.slice(0, 2)).find((q) => starters[q])
  return [...new Set([own || 'en', ...Object.keys(starters)])].flatMap((lang) => starters[lang].map((line) => [lang, line]))
}
const photoIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.500a2 2 0 0 1 2-2h2.300L9 4h6l1.700 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.700"/></svg>'
const line = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`
const icons = {
  save: line('M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 19.500h14'),
  remove: line('M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 13h9.400l.8-13M10.200 11v5.500m3.600-5.500v5.500'),
  report: line('M6 21V4c4-2.500 8 2 12.500 0v9.500c-4.500 2-8.500-2.500-12.500 0'),
}
const about = 'It stays on this spot for whoever comes next. We read every message first, so leave out surnames and phone numbers.'
const aboutPhoto = 'Only photos you may share, please. We look at each one first. The place and time hidden in the file stay on your device.'
const everyone = 'Everyone can find it now.'
const overHead = 2.15,
  reach = 5.5
// Keep a last “)))” or emoji on the line of the word before it.
const tie = (line) => line.replace(/ (?=\S{1,4}$)/u, '\u00a0')

export function cityTalk({ hud, camera, markers, book, blocker, here, travel, halt, toast, chime, snap, siteAddress, touched }) {
  const bubble = sayBubble(camera, document.getElementById('wishMarkers'))
  const { root, find } = bubble
  const help = document.createElement('div')
  help.id = 'sayHelp'
  help.hidden = true
  help.innerHTML = '<div translate="no"></div><p></p>'
  root.after(help)

  const myName = () => shelf.all().findLast((q) => q.from === 'mine')?.name || ''
  const thread = commentThread({ root, hud, halt, chime, tie, myName })

  // What the player has typed survives closing the bubble.
  let draft = null,
    mode = '',
    now = null,
    held = '',
    heart = null,
    // The message that was sent a moment ago.
    fresh = null
  const hushed = new Set(),
    counted = new Set(),
    // Photos sent from here need no download.
    pictures = new Map()

  function finish(quietly) {
    if (mode === 'writing') {
      help.hidden = true
      if (!quietly && draft?.wish.trim()) toast('Your words are kept. Tap “Leave a message” to go on.', 4)
    }
    heart = null
    hud.classList.remove('saying')
    mode = ''
    now = null
    held = ''
    bubble.close()
  }

  function write(reply) {
    const reason = blocker()
    if (reason) return toast(reason, 3)
    if (shelf.full) return toast('That’s enough messages for one day. Come back tomorrow.', 4)
    finish(true)
    halt()
    draft ??= { wish: '', name: myName() }
    draft.reply = !!reply
    tally('message started', { answer: !!reply })
    mode = 'writing'
    hud.classList.add('saying')
    bubble.open(
      'mine',
      `<form aria-label="Leave a message">
        <figure class="added" hidden><img alt="Your photo"><button type="button" aria-label="Remove the photo">×</button></figure>
        <textarea id="wishText" rows="1" maxlength="${wishLimit}" enterkeyhint="send" aria-label="Your message" placeholder="What do you remember here?"></textarea>
        <footer>
          <button type="button" class="addPhoto" aria-label="Add a photo" title="Add a photo">${photoIcon}</button><input type="file" accept="image/*" tabindex="-1" aria-hidden="true">
          <input id="wishName" maxlength="${nameLimit}" autocomplete="off" enterkeyhint="send" aria-label="First name and city, optional" placeholder="Your name, city">
          <output></output>
          <button class="send" aria-label="Leave it here" title="Leave it here">${sendIcon}</button>
        </footer>
        <p class="state" role="status"></p>
      </form>`,
      'writing',
    )
    const words = find('textarea'),
      name = find('#wishName'),
      picker = find('[type=file]')
    const type = () => {
      draft.wish = words.value
      draft.name = name.value
      const left = wishLimit - Array.from(words.value).length
      find('output').textContent = left < 40 ? left : ''
      root.classList.toggle('ready', !!words.value.trim())
      help.classList.toggle('typed', !!words.value.trim())
      words.style.height = 'auto'
      words.style.height = words.scrollHeight + 'px'
    }
    const mine = draft
    function showPhoto() {
      const box = find('.added')
      box.hidden = !mine.photo
      if (mine.photo) box.querySelector('img').src = mine.photo.url
      help.querySelector('p').textContent = mine.photo ? aboutPhoto : about
    }
    find('.addPhoto').onclick = () => picker.click()
    find('.added button').onclick = () => {
      URL.revokeObjectURL(mine.photo?.url)
      mine.photo = null
      showPhoto()
      words.focus()
    }
    picker.onchange = async () => {
      const file = picker.files[0],
        status = find('[role=status]')
      picker.value = ''
      if (!file) return
      status.textContent = 'Getting your photo ready…'
      try {
        const { preparePhoto } = await import('./photoPrep.js')
        mine.photo = await preparePhoto(file)
        status.textContent = ''
      } catch {
        status.textContent = 'This photo does not open here. Try a JPG or a screenshot of it.'
      }
      if (draft !== mine || mode !== 'writing' || !words.isConnected) return
      showPhoto()
      words.focus({ preventScroll: true })
    }
    showPhoto()
    words.value = draft.wish
    name.value = draft.name
    // The game listens for keys on the whole page. Keep typing in the bubble.
    for (const field of [words, name]) {
      field.oninput = type
      field.onkeydown = (e) => {
        e.stopPropagation()
        if (e.key === 'Escape') finish()
        else if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault()
          leave(words, name)
        }
      }
    }
    find('form').onsubmit = (e) => {
      e.preventDefault()
      leave(words, name)
    }
    help.querySelector('div').replaceChildren(
      ...firstLines().map(([lang, line]) => {
        const b = document.createElement('button')
        b.lang = lang
        b.textContent = line
        b.onclick = () => {
          words.value = line
          type()
          words.focus()
          words.setSelectionRange(line.length, line.length)
        }
        return b
      }),
    )
    help.hidden = false
    help.querySelector('div').scrollLeft = 0
    type()
    words.focus({ preventScroll: true })
  }

  async function leave(words, name) {
    if (root.classList.contains('sending')) return
    const status = find('[role=status]')
    if (!tidyWish(draft).wish) {
      status.textContent = 'Write something first.'
      return words.focus()
    }
    const mine = draft,
      { place, ...spot } = here()
    mine.place = place
    words.disabled = name.disabled = true
    root.classList.add('sending')
    status.textContent = ''
    try {
      const { id, lock } = await city.send(mine, packSpot(spot), mine.photo?.data)
      tally('message written', { photo: !!mine.photo, answer: !!mine.reply })
      const saved = shelf.save({ ...tidyWish(mine), spot, id, lock, ...(mine.photo ? { photo: [mine.photo.wide, mine.photo.tall] } : {}) })
      draft = null
      if (mode !== 'writing') return toast('Your message is on its spot. Look for the yellow bubble.', 4)
      if (mine.photo) pictures.set(id, mine.photo.url)
      // Your words stay in the air where you left them, ready to share. The bubble
      // stays open until the next frame fills it, so it does not blink.
      help.hidden = true
      hud.classList.remove('saying')
      mode = ''
      now = heart = null
      held = id
      fresh = { id, reply: mine.reply }
      chime()
      if (!saved.stored) toast('This browser can’t remember your message, so copy its link.', 5)
    } catch (error) {
      if (mode !== 'writing') return
      words.disabled = name.disabled = false
      root.classList.remove('sending')
      status.textContent = error.told ? error.message : 'The city did not answer. Your words are still here, so try again.'
      words.focus()
    }
  }

  const link = (card) => wishLink(location.href, card)
  // Your own words go out as a note to somebody, in the language you wrote.
  function letter(card, reply, words = card.wish) {
    const says = /[\u0531-\u0587]/.test(words)
      ? ['Քեզ համար եմ թողել Երևանում, հենց էդ տեղում, արի տես', 'Պատասխանս էլ նույն տեղում ա, Երևանում']
      : /[\u0400-\u045f]/.test(words)
        ? ['Это тебе, прямо на этом месте в Ереване, приходи посмотреть', 'Мой ответ на том же месте, в Ереване']
        : ['I left this for you in Yerevan, right on the spot, come see', 'I wrote you back on the same spot in Yerevan']
    const invite = says[reply ? 1 : 0]
    return `${words}\n\n${invite} 👇\n${link(card)}`
  }
  const tool = (name, says) => `<button class="tool" data-${name} title="${says}" aria-label="${says}">${icons[name]}</button>`
  // A question takes the place of the buttons before anything is deleted or reported.
  function ask(button, question, yes, act) {
    button.onclick = () => {
      const row = button.closest('footer'),
        sure = document.createElement('footer')
      sure.className = 'sure'
      sure.innerHTML = '<b></b><button data-yes class="primary"></button><button data-no>Cancel</button>'
      sure.querySelector('b').textContent = question
      row.hidden = true
      row.after(sure)
      const go = sure.querySelector('[data-yes]'),
        back = sure.querySelector('[data-no]')
      go.textContent = yes
      back.onclick = () => {
        sure.remove()
        row.hidden = false
        button.focus()
      }
      go.onclick = async () => {
        go.disabled = true
        try {
          await act()
          finish(true)
        } catch {
          find('[role=status]').textContent = 'The city did not answer. Try again in a moment.'
          go.disabled = false
        }
      }
      back.focus()
    }
  }

  const month = () => new Date().toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const drawSheet = (card, frame, photo) =>
    drawSay(document.createElement('canvas'), frame.view, { ...card, wish: tie(card.wish), address: siteAddress(), when: month(), photo }, frame.at, wrap)
  // Send the picture with a note, copy the note, or save the picture.
  function pass(find, card, sheet, taken, reply) {
    const filename = 'My-Yerevan.jpg'
    const data = () => sheet().toDataURL('image/jpeg', 0.93)
    function file() {
      const raw = atob(data().split(',')[1])
      return new File([Uint8Array.from(raw, (b) => b.charCodeAt(0))], filename, { type: 'image/jpeg' })
    }
    find('[data-save]').onclick = async () => {
      await taken
      if (!sheet()) return toast('The picture is not ready. Try again in a moment.', 3)
      const a = document.createElement('a')
      a.href = data()
      a.download = filename
      a.click()
      toast('Picture saved', 2.5)
    }
    const menu = shareMenu() && navigator.canShare?.({ files: [new File([''], filename, { type: 'image/jpeg' })] })
    shareButtons(find, {
      menu: menu && (() => navigator.share({ ...(sheet() ? { files: [file()] } : {}), title: 'My Yerevan', text: !online() || local() ? card.wish : letter(card, reply) })),
      what: 'my message',
      text: () => letter(card, reply),
      copied: 'Copied. Paste it in your chat.',
    })
  }
  // The photo sits above the words. It keeps its place while it loads.
  function putPhoto(card, shape, url) {
    const box = document.createElement('button'),
      img = document.createElement('img')
    box.className = 'photo'
    box.type = 'button'
    box.setAttribute('aria-label', 'Look at the photo')
    img.alt = 'Photo with this message'
    ;[img.width, img.height] = shape
    img.onerror = () => box.remove()
    box.append(img)
    find('header').after(box)
    url.then(
      (src) => {
        img.src = src
        box.onclick = (e) => {
          e.stopPropagation()
          bigPhoto(src, card.wish)
        }
      },
      () => box.remove(),
    )
    return img
  }

  function mineSays(card) {
    const spoken = now,
      just = fresh?.id === card.id && fresh
    fresh = null
    if (just) {
      held = ''
      now.asked = true
    }
    bubble.open(
      'mine',
      `${bubble.header(card.name || 'You')}
      <p></p><p class="state" role="status"></p><section class="thread"></section>
      <footer><button data-share>Share</button>${tool('save', 'Save picture')}${tool('remove', 'Delete message')}</footer>`,
    )
    if (just) bubble.pop(0.72)
    find('header b').textContent = card.name || 'You'
    find('p').textContent = tie(card.wish)
    asWritten(card)
    const status = find('[role=status]')
    if (just) status.textContent = soon
    else if (card.lock && city.on)
      city.shown(card.id).then(
        (shown) => spoken === now && !status.textContent && (status.textContent = shown ? everyone : soon),
        () => {},
      )
    const love = canComment(card) && heartButton(card, { own: true })
    if (love) find('header').append(love.button)
    const photo = card.photo && city.on && putPhoto(card, card.photo, pictures.has(card.id) ? Promise.resolve(pictures.get(card.id)) : city.photo(card.id, card.lock))
    answers.opened(card.id)
    thread.open(card, {
      answers: true,
      heard(q) {
        love?.set?.(q.hearts)
        answers.opened(card.id, q)
      },
    })
    // Taken once the bubble is open, so the share menu can open right away.
    let frame = null
    const taken = snap(now.pos).then((q) => (frame = q))
    pass(find, card, () => frame && drawSheet(card, frame, photo && photo.complete && photo.naturalWidth ? photo : null), taken, just?.reply)
    ask(find('[data-remove]'), 'Delete it for good?', 'Delete', async () => {
      if (card.lock && city.on) await city.remove(card.id, card.lock)
      shelf.remove(card.id)
      answers.drop(card.id)
      toast('Message deleted', 2.5)
    })
  }

  // People's own words stay as they wrote them, whatever language the game speaks.
  function asWritten(card) {
    find('p').dataset.own = ''
    if (card.name) find('header b').dataset.own = ''
    if (find('.also')) find('.also').dataset.own = ''
  }

  function theySay(card) {
    const friend = card.from === 'friend',
      open = canComment(card)
    // After you answer a friend, Share sends them your words.
    let answer = ''
    bubble.open(
      'theirs',
      `${bubble.header(card.name || 'Somebody')}
      <p></p><p class="also"></p><p class="state" role="status"></p><section class="thread"></section>
      <footer>${city.on && !open ? '<button class="primary" data-back>Write back</button>' : ''}<button data-share>Share</button>${friend ? tool('remove', 'Delete message') : tool('report', 'Report this message')}</footer>`,
      'far',
    )
    find('header b').textContent = card.name || 'Somebody'
    find('p').textContent = tie(card.wish)
    asWritten(card)
    heart = open ? heartButton(card, { toast, chime }) : null
    if (heart) find('header').append(heart.button)
    if (card.photo) putPhoto(card, card.photo, city.photo(card.id))
    // A link holds only words. The photo comes once the message has its yes.
    else if (friend && open) {
      const own = now
      city.read(card.id).then(
        (q) => q.photo && own === now && putPhoto(card, q.photo, city.photo(card.id)),
        () => {},
      )
    }
    const also = find('.also')
    also.textContent = card.also || ''
    also.hidden = !card.also
    if (find('[data-back]')) find('[data-back]').onclick = () => write(friend)
    const words = () => (answer ? letter(card, true, answer) : card.wish + '\n' + link(card))
    shareButtons(find, {
      menu: shareMenu() && (() => navigator.share({ title: 'My Yerevan', text: !online() || local() ? answer || card.wish : words() })),
      what: 'message',
      text: () => (answer ? words() : link(card)),
      copied: 'Link copied. Anyone who has it can read the message.',
    })
    find('[data-share]').classList.remove('primary')
    // Walking past a bubble is not reading it, and coming back is not a second message.
    const passing = now
    setTimeout(() => {
      if (now !== passing || counted.has(card.id)) return
      counted.add(card.id)
      tally('message read')
    }, 2500)
    const love = heart
    thread.open(card, {
      heard: (q) => love?.set(q.hearts),
      sent(said) {
        if (!friend) return
        answer = said
        const share = find('[data-share]')
        share.classList.add('primary')
        share.textContent = 'Send it to them'
      },
    })
    const report = find('[data-report]')
    if (report) {
      report.hidden = !!card.first
      ask(report, 'Is something wrong with it?', 'Report', async () => {
        await city.report(card.id)
        toast('Thank you. We will check it.', 3)
      })
    } else
      ask(find('[data-remove]'), 'Delete it for good?', 'Delete', async () => {
        shelf.remove(card.id)
        toast('Message deleted', 2.5)
      })
  }

  // Somebody's bubble comes into earshot.
  function listen(item) {
    mode = 'reading'
    const own = (now = { card: item.card, pos: item.pos, since: performance.now() })
    const say = (card) => {
      if (now !== own) return
      own.card = card
      own.ready = true
      if (card.from === 'mine') mineSays(card)
      else {
        theySay(card)
        if (card.from === 'city') book.add(card.id)
      }
    }
    if (item.card.wish) return say(item.card)
    bubble.open('theirs', '<div class="dots" role="status" aria-label="Loading"><i></i><i></i><i></i></div>')
    city.read(item.card.id).then(say, () => {
      if (now !== own) return
      hushed.add(item.card.id)
      finish(true)
      toast('This message did not load. Check your connection and try again.', 4)
    })
  }

  // A tap beside the bubble goes back to the city. Dragging only looks around.
  let tap = null
  addEventListener('pointerdown', (e) => {
    tap = mode && e.target instanceof HTMLCanvasElement ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null
  })
  addEventListener('pointerup', (e) => {
    if (!tap || !mode) return
    const still = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 7 && e.timeStamp - tap.t < 500
    tap = null
    if (!still) return mode === 'writing' && find('textarea')?.focus({ preventScroll: true })
    if (now) hushed.add(now.card.id)
    finish()
  })
  root.addEventListener('click', () => {
    if (mode === 'reading') now.asked = true
  })
  // Buttons in the bubble work with the keyboard and do not move the player.
  for (const box of [root, help])
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') finish()
      if (['Escape', 'Enter', ' ', 'Tab'].includes(e.key)) e.stopPropagation()
    })

  return {
    write,
    finish,
    get mode() {
      return mode
    },
    // Keep a bubble open that the player asked for by name.
    hold(card) {
      finish(true)
      hushed.delete(card.id)
      held = card.id
    },
    get prompt() {
      if (mode !== 'reading' || !now.ready || now.walk >= reach || now.card.from === 'mine' || !city.on || thread.typing()) return ''
      return canComment(now.card) ? 'Comment' : 'Write back'
    },
    answer() {
      if (!canComment(now.card)) return write(true)
      now.asked = true
      thread.focus()
    },
    // A message of yours got its yes. True when its open bubble says so itself.
    approved(id) {
      if (mode !== 'reading' || now.card.id !== id || now.card.from !== 'mine') return false
      const status = find('.state')
      if (!status) return false
      status.textContent = everyone
      bubble.pop(0.85)
      return true
    },
    // F waves at somebody, and gives their message a heart.
    love() {
      if (mode === 'reading' && now.ready && now.walk < reach && heart?.button.getAttribute('aria-pressed') === 'false') heart.press()
    },
    // Writing and sending come first. Otherwise the nearest message speaks.
    update(off, p) {
      markers.update(off || mode === 'writing', p, now?.pos && mode === 'reading' ? now.card.id : '')
      if (off) {
        if (mode || bubble.isOpen) finish(true)
        return
      }
      if (mode === 'writing') return bubble.place(p.x, p.y + overHead, p.z)
      // Nobody else interrupts while you type a comment.
      if (now?.pos && thread.typing()) return bubble.place(now.pos.x, now.pos.y, now.pos.z)
      const next = markers.talking(p, now?.card.id || '', held, hushed)
      if (!next) {
        if (mode || bubble.isOpen) finish(true)
        return
      }
      if (next.card.id !== now?.card.id) listen(next)
      if (!now) return
      now.pos = next.pos
      now.walk = next.walk
      // On a phone the words come alone, and a tap on them brings the buttons.
      const far = !now.asked && (next.walk >= reach || touched())
      if (root.classList.contains('far') !== far) {
        root.classList.toggle('far', far)
        if (!far) thread.near()
      }
      bubble.place(next.pos.x, next.pos.y, next.pos.z, innerWidth < 961 ? 150 : 76)
    },
  }
}
