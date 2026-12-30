// Writing and reading messages without leaving the city. Yours is typed in the
// bubble over your head. Somebody else's opens over the spot where they left it.
import { messageLink, nameLimit, packSpot, tidyWish, wishId, wishLimit, wishLink, wrap } from './wishLink.js'
import { drawSay, sayBubble, sendIcon } from './sayBubble.js'
import { online } from './shareButtons.js'
import { sharePreview } from './sharePreview.js'
import { shelf } from './wishShelf.js'
import { city } from './cityWishes.js'
import { canComment, commentThread, soon } from './commentThread.js'
import { heartButton, liked } from './hearts.js'
import { answers } from './answers.js'
import { tellMe } from './tellMe.js'
import { followLine } from './followLine.js'
import { draftShelf, fresh as unsent } from './commentShelf.js'
import { signed } from './signIn.js'
import { badgeHtml, face, identity, keepKeys, myFace, showBadge, showWays, signInHtml } from './signHere.js'
import { bigPhoto } from './bigPhoto.js'
import { tally } from './counting.js'
import { openOverPlayer, reach, tail } from './earshot.js'
import { onAragats } from './aragatsSpot.js'

// One tap puts a first line in the bubble, said to one person like in a chat:
// a wish or a memory. The shorter one comes first, so on a phone the next one peeks in.
const starters = {
  en: ['Really want to come here this summer!', 'Darling, our first date was right here'],
  hy: ['Ոնց եմ ուզում էս ամառ գալ էստեղ', 'Սիրելիս, մեր առաջին ժամադրությունն էստեղ էր'],
  ru: ['Очень хочу сюда этим летом!', 'Помнишь? Здесь было наше первое свидание'],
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
const overHead = 2.15
// Keep a last “)))” or emoji on the line of the word before it.
const tie = (line) => line.replace(/ (?=\S{1,4}$)/u, '\u00a0')

export function cityTalk({ hud, camera, markers, book, blocker, here, halt, toast, chime, snap, siteAddress, touched }) {
  const bubble = sayBubble(camera, document.getElementById('wishMarkers'))
  const { root, find } = bubble
  const help = document.createElement('div')
  help.id = 'sayHelp'
  help.hidden = true
  help.innerHTML = '<div translate="no"></div><p></p>'
  root.after(help)

  // A name that came from Google or Telegram is not one to type again.
  const myName = () => {
    const last = shelf.all().findLast((q) => q.from === 'mine')
    return last?.signed ? '' : last?.name || ''
  }
  // A phone may close the game while the window that signs in is in front. The words wait.
  const kept = draftShelf()
  const thread = commentThread({ root, hud, halt, chime, tie, myName })
  const tell = tellMe({ root, hud, halt })

  // What the player has typed survives closing the bubble.
  let draft = null,
    mode = '',
    now = null,
    held = '',
    // Where the player stood when a message opened over their head.
    aloft = null,
    heart = null,
    // The message that was sent a moment ago.
    fresh = null,
    whoAmI = () => {}
  const hushed = new Set(),
    counted = new Set(),
    // Photos sent from here need no download.
    pictures = new Map(),
    // Messages the city says are out, so their links can stay short.
    out = new Set()

  function finish(quietly) {
    if (mode === 'writing') {
      help.hidden = true
      if (!quietly && draft?.wish.trim()) toast('Your words are kept. Tap “Drop a message here” to go on.', 4)
    }
    heart = null
    hud.classList.remove('saying')
    mode = ''
    now = null
    held = ''
    aloft = null
    bubble.close()
  }

  // false: not here or not now.
  function write(reply) {
    const reason = blocker()
    if (reason) {
      toast(reason, 3)
      return false
    }
    finish(true)
    halt()
    draft ??= { wish: kept.get(unsent), name: myName() }
    draft.reply = !!reply
    tally('message started', { answer: !!reply })
    mode = 'writing'
    hud.classList.add('saying')
    bubble.open(
      'mine',
      `<form class="leave" aria-label="Drop a message here">
        <figure class="added" hidden><img alt="Your photo"><button type="button" aria-label="Remove the photo">×</button></figure>
        <textarea id="wishText" rows="1" maxlength="${wishLimit}" enterkeyhint="send" aria-label="Your message" placeholder="What do you remember here?"></textarea>
        <footer>
          <button type="button" class="addPhoto" aria-label="Add a photo" title="Add a photo">${photoIcon}</button><input type="file" accept="image/*" tabindex="-1" aria-hidden="true">
          <input id="wishName" maxlength="${nameLimit}" autocomplete="off" enterkeyhint="send" aria-label="First name and city, optional" placeholder="Your name, city">
          ${badgeHtml}
          <output></output>
          <button class="send" aria-label="Leave it here" title="Leave it here">${sendIcon}</button>
        </footer>
        ${signInHtml}
        <p class="state" role="status"></p>
      </form>`,
      'writing',
    )
    const words = find('textarea'),
      name = find('#wishName'),
      picker = find('[type=file]'),
      badge = find('.me'),
      signIn = find('.signin')
    const type = () => {
      draft.wish = words.value
      draft.name = name.value
      kept.set(unsent, words.value)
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
    // A name to type, or who has signed in.
    whoAmI = (back) => {
      if (mode !== 'writing' || !words.isConnected) return
      const me = identity()
      name.hidden = !!me
      showBadge(badge, me)
      const open = showWays(signIn, find('[role=status]'), () => kept.hold(unsent))
      signIn.hidden = !!me || !open.length
      if (back && me) setTimeout(() => words.focus({ preventScroll: true }))
    }
    badge.querySelector('button').onclick = () => {
      signed.out()
      whoAmI()
      name.focus({ preventScroll: true })
    }
    keepKeys(signIn, badge)
    whoAmI()
    if (!identity()) city.findWays().then(() => whoAmI(), () => {})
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
      me = identity(),
      { place, ...spot } = here()
    mine.place = place
    // Somebody who signed in has the name from there.
    const said = { ...mine, name: me ? me.name : mine.name }
    words.disabled = name.disabled = true
    root.classList.add('sending')
    status.textContent = ''
    try {
      const { id, lock } = await city.send(said, packSpot(spot), mine.photo?.data, liked.me, me)
      tally('message written', { photo: !!mine.photo, answer: !!mine.reply, signed: !!me })
      const saved = shelf.save({ ...tidyWish(said), spot, id, lock, ...(me ? { signed: true } : {}), ...(mine.photo ? { photo: [mine.photo.wide, mine.photo.tall] } : {}) })
      draft = null
      kept.delete(unsent)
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
      // The card is too old. Type a name, or sign in again.
      if (me && error.status === 401) signed.out()
      if (mode !== 'writing') return
      whoAmI()
      words.disabled = name.disabled = false
      root.classList.remove('sending')
      status.textContent = error.told ? error.message : 'The city did not answer. Your words are still here, so try again.'
      words.focus()
    }
  }

  // A message has its own page. A copy of the game without a server opens the spot.
  const paged = (card) => city.on && !!wishId(card.id)
  const isOut = (card) => !!card.live || out.has(card.id) || (card.from === 'city' && !card.first)
  const link = (card) => (paged(card) ? messageLink(city.home, card, isOut(card)) : wishLink(location.href, card))
  // Share takes the place of the buttons, like a question does.
  function sharing(card, what) {
    const button = find('[data-share]')
    button.hidden = !online()
    button.onclick = () => {
      const row = button.closest('footer')
      const facts = () => ({
        link: link(card),
        title: !paged(card) || isOut(card) ? { own: card.wish } : { ours: onAragats(card.spot) ? 'Somebody left you a message on Mount Aragats' : 'Somebody left you a message in Yerevan' },
      })
      const { box, main, show } = sharePreview({
        ...facts(),
        picture: new URL('/cover.jpg', city.home).href,
        what,
        back() {
          box.remove()
          row.hidden = false
          button.focus()
        },
      })
      row.hidden = true
      row.after(box)
      main.focus({ preventScroll: true })
      // It may have got its yes since this bubble or this link was made.
      if (paged(card) && !isOut(card) && !card.first)
        city.shown(card.id).then(
          (yes) => {
            if (!yes) return
            out.add(card.id)
            show(facts())
          },
          () => {},
        )
    }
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
  function savePicture(sheet, taken) {
    find('[data-save]').onclick = async () => {
      await taken
      if (!sheet()) return toast('The picture is not ready. Try again in a moment.', 3)
      const a = document.createElement('a')
      a.href = sheet().toDataURL('image/jpeg', 0.93)
      a.download = 'My-Yerevan.jpg'
      a.click()
      toast('Picture saved', 2.5)
    }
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

  // Somebody who signed in has a face beside the name.
  function putFace(card, address) {
    if (!card.signed || !card.name) return
    const me = card.from === 'mine' ? identity() : null
    find('header i, header .face').replaceWith(me?.name === card.name ? myFace(me) : face(card.name, address))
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
      <p></p><p class="state" role="status"></p><section class="thread"></section><section class="tell"></section>
      <footer><button data-share class="primary">Share</button>${tool('save', 'Save picture')}${tool('remove', 'Delete message')}</footer>`,
    )
    // Only now, not each time you come back to it.
    if (just) {
      find('footer').after(followLine('message'))
      bubble.pop(0.72)
    }
    find('header b').textContent = card.name || 'You'
    find('p').textContent = tie(card.wish)
    asWritten(card)
    putFace(card, isOut(card) && city.on && city.face(card.id))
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
    tell.open(card)
    sharing(card, 'my message')
    // Only capture the scene if the message's spot is in view.
    if (aloft) find('[data-save]').hidden = true
    else {
      let frame = null
      const taken = snap(now.pos).then((q) => (frame = q))
      savePicture(() => frame && drawSheet(card, frame, photo && photo.complete && photo.naturalWidth ? photo : null), taken)
    }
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
    putFace(card, card.face && city.face(card.id))
    heart = open ? heartButton(card, { toast, chime }) : null
    if (heart) find('header').append(heart.button)
    if (card.photo) putPhoto(card, card.photo, city.photo(card.id))
    // A link holds only words. The photo comes once the message has its yes.
    else if (friend && open) {
      const own = now
      city.read(card.id).then(
        (q) => {
          if (own !== now) return
          if (q.photo) putPhoto(card, q.photo, city.photo(card.id))
          putFace({ ...q, from: 'friend' }, q.face && city.face(card.id))
        },
        () => {},
      )
    }
    const also = find('.also')
    also.textContent = card.also || ''
    also.hidden = !card.also
    if (find('[data-back]')) find('[data-back]').onclick = () => write(friend)
    sharing(card, 'message')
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
      // After you answer a friend, Share takes them back to the same message.
      sent() {
        if (!friend) return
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
    const own = (now = { card: item.card, pos: item.pos, since: performance.now(), asked: item.card.id === held && !touched() })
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

  // A click anywhere beside the bubble goes back to the city. Dragging only looks
  // around, the buttons for walking only walk, and Comment opens the field.
  let tap = null,
    closed = -Infinity
  const beside = (q) => q instanceof HTMLCanvasElement || (mode === 'reading' && hud.contains(q) && !q.closest('#sayBubble, #touch, #prompt'))
  addEventListener('pointerdown', (e) => {
    tap = mode && beside(e.target) ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null
  })
  addEventListener('pointerup', (e) => {
    if (!tap || !mode) return (tap = null)
    const still = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 7 && (e.pointerType === 'mouse' || e.timeStamp - tap.t < 500)
    tap = null
    if (!still) return mode === 'writing' && find('textarea')?.focus({ preventScroll: true })
    if (now) hushed.add(now.card.id)
    closed = performance.now()
    finish()
  })
  // Comment goes away once the field is open. The click that follows a touch would
  // land on the city behind it and take the field away again. The touch ends on the
  // word that was touched, even when that has left the page by then.
  addEventListener('touchstart', ({ target }) => {
    if (target.closest?.('#prompt'))
      target.addEventListener('touchend', (e) => e.cancelable && thread.typing() && e.preventDefault(), { once: true })
  }, { passive: true })
  root.addEventListener('click', () => {
    if (mode === 'reading') now.asked = true
  })
  // Buttons in the bubble work with the keyboard and do not move the player.
  for (const box of [root, help])
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') finish()
      if (['Escape', 'Enter', ' ', 'Tab'].includes(e.key)) e.stopPropagation()
    })

  signed.watch(() => whoAmI(true))
  return {
    write,
    finish,
    get mode() {
      return mode
    },
    // This click is only for the bubble.
    get closing() {
      return !!tap || performance.now() - closed < 200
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
    // Gives back whether there was a message to give it to.
    love() {
      const may = mode === 'reading' && now.ready && now.walk < reach && heart?.button.getAttribute('aria-pressed') === 'false'
      if (may) heart.press()
      return may
    },
    // Writing and sending come first. Otherwise the nearest message speaks.
    update(off, p) {
      markers.update(off || mode === 'writing', p, now?.pos && mode === 'reading' ? now.card.id : '')
      if (off) {
        if (mode || bubble.isOpen) finish(true)
        return
      }
      if (mode === 'writing') return bubble.place(p.x, p.y + overHead, p.z)
      // Nobody else interrupts while you type a comment or your email.
      const above = { x: p.x, y: p.y + overHead, z: p.z },
        put = (at, top) => bubble.place(at.x, at.y, at.z, top)
      if (now?.pos && (thread.typing() || tell.typing())) return put(aloft ? above : now.pos)
      let next = markers.talking(p, now?.card.id || '', held, hushed)
      if (next && next.card.id === held) {
        // Out of sight from here, picked from the list: it opens over your own head.
        // One that was open in its place closes when the player turns away from it.
        if (!now && openOverPlayer(next, camera)) aloft = { x: p.x, z: p.z }
        if (aloft ? Math.hypot(p.x - aloft.x, p.z - aloft.z) > tail : !next.here) next = null
      }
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
      // On a landscape phone the centre above the hero is free below the first row.
      const top = aloft && innerHeight <= 520 && touched() ? 56 : innerWidth < 961 ? 150 : 76
      put(aloft ? above : next.pos, top)
    },
  }
}
