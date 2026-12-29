// Under your own message: hear about answers in Telegram or by email, if you ask for it.
// Without this you would have to open the game again to find out that somebody answered.
import { city } from './cityWishes.js'
import { liked } from './hearts.js'
import { sendIcon } from './sayBubble.js'
import { signIcons } from './signWays.js'
import { tally } from './counting.js'
import './tellMe.css'

const line = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`
const bell = line('M6 16V10.500a6 6 0 0 1 12 0V16l1.500 2h-15ZM10 20.500h4')
const letter = line('M3.500 6.500h17v11h-17ZM4 7l8 6.500L20 7')
const on = { telegram: 'Telegram will tell you when somebody answers.', email: 'You’ll get an email when somebody answers.' }
const failed = 'The city did not answer. Try again in a moment.'
// How often the game looks whether you pressed Start or the button in the email, and for how long.
const every = 4000,
  patience = 5 * 60000

export function tellMe({ root, hud, halt }) {
  let box = null,
    looking = 0,
    back = () => {}
  const typing = () => !!box?.isConnected && box.contains(document.activeElement) && document.activeElement.matches('input')

  function open(card) {
    clearTimeout(looking)
    box = root.querySelector('.tell')
    if (!box || !card.lock || !city.on) return
    const own = box,
      here = () => own.isConnected && box === own
    // What the city said last, and which step is on the screen.
    let now = null,
      step = '',
      link = '',
      until = 0

    const add = (tag, className, text) => {
      const q = document.createElement(tag)
      if (className) q.className = className
      if (text) q.textContent = text
      if (tag === 'button') q.type = 'button'
      own.append(q)
      return q
    }
    const way = (tag, icon, name) => {
      const q = add(tag, 'way')
      q.innerHTML = icon
      q.append(name)
      return q
    }
    const say = (text) => (own.querySelector('[role=status]').textContent = text)
    // One press at a time. The words of the city are better than ours.
    async function ask(work) {
      if (own.classList.contains('busy')) return
      own.classList.add('busy')
      say('')
      try {
        await work()
      } catch (error) {
        if (here()) say(error.told ? error.message : failed)
      } finally {
        own.classList.remove('busy')
      }
    }
    // Looks again while you are in Telegram or in your mail, and when you come back.
    async function look() {
      clearTimeout(looking)
      if (!here() || now?.on.length) return
      if (!document.hidden) {
        const news = await city.listeners(card.id, card.lock).catch(() => null)
        if (!here()) return
        if (news?.on.length) {
          now = news
          step = ''
          tally('answer notes on', { way: news.on[0] })
          return draw()
        }
      }
      if (Date.now() < until) looking = setTimeout(look, every)
    }
    const wait = () => {
      until = Date.now() + patience
      clearTimeout(looking)
      looking = setTimeout(look, every)
    }

    function draw() {
      // Some browsers do not say that a field lost the keys when it goes away with them.
      if (typing()) document.activeElement.blur()
      own.replaceChildren()
      own.dataset.step = step
      if (now.on.length) {
        for (const q of now.on) add('p', 'on', on[q])
        add('button', 'plain', 'Turn it off').onclick = () =>
          ask(async () => {
            await city.hush(card.id, card.lock)
            now = { ...now, on: [], waits: [] }
            step = ''
            draw()
          })
      } else if (step === 'telegram') {
        add('p', '', 'Press Start in Telegram, and you’re done.')
        telegram('Open Telegram')
        again()
      } else if (step === 'email') {
        const form = add('form')
        form.noValidate = true
        form.innerHTML = `<input type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="250" enterkeyhint="send" aria-label="Your email" placeholder="Your email"><button class="send" aria-label="Send" title="Send">${sendIcon}</button>`
        add('small', '', 'Only about answers to this message. You can stop any time.')
        email(form)
      } else if (step === 'sent') {
        add('p', '', 'Check your email and press the button in it.')
        again()
      } else if (step === 'ways') {
        add('b', '', 'Where should we tell you?')
        if (link) telegram('Telegram')
        if (now.ways.includes('email')) {
          const pick = way('button', letter, 'Email')
          pick.onclick = () => {
            step = 'email'
            draw()
            own.querySelector('input').focus({ preventScroll: true })
          }
        }
      } else {
        way('button', bell, 'Tell me when somebody answers').onclick = choose
      }
      add('p', 'state').setAttribute('role', 'status')
    }
    const choose = () =>
      ask(async () => {
        // Telegram opens from a real link, because browsers stop a window that comes later.
        if (now.ways.includes('telegram')) {
          const email = now.ways.includes('email')
          const q = await city.listen(card.id, card.lock, { way: 'telegram', me: liked.me, lang: document.documentElement.lang }).catch((error) => {
            // Email still works while Telegram does not.
            if (!email) throw error
            return {}
          })
          if (!here()) return
          if (q.on) return look()
          link = q.link || ''
        }
        step = 'ways'
        draw()
        own.querySelector('.way')?.focus({ preventScroll: true })
      })
    // No Telegram here after all, or a mistake in the email.
    const again = () => (add('button', 'plain', 'Choose again').onclick = choose)
    function telegram(name) {
      const open = way('a', signIcons.telegram, name)
      open.href = link
      open.target = '_blank'
      open.rel = 'noopener'
      open.addEventListener('click', () => {
        wait()
        if (step === 'telegram') return
        step = 'telegram'
        // After the browser has followed the link.
        setTimeout(() => here() && !now.on.length && draw())
      })
    }
    function email(form) {
      const field = form.querySelector('input')
      field.oninput = () => form.classList.toggle('ready', !!field.value.trim())
      form.onsubmit = (e) => {
        e.preventDefault()
        if (!field.value.trim()) return field.focus()
        ask(async () => {
          const q = await city.listen(card.id, card.lock, { way: 'email', email: field.value.trim(), me: liked.me, lang: document.documentElement.lang })
          if (!here()) return
          if (q.on) return look()
          // Hand the keys back, so the player can walk on.
          document.activeElement?.blur?.()
          step = 'sent'
          draw()
          wait()
        })
      }
      // The game listens for keys on the whole page. Keep typing in the bubble.
      field.onkeydown = (e) => {
        e.stopPropagation()
        if (e.key === 'Escape') {
          field.blur()
          step = 'ways'
          draw()
        }
      }
      field.onfocus = () => {
        halt()
        hud.classList.add('saying')
        root.classList.add('typing')
      }
      field.onblur = () => {
        hud.classList.remove('saying')
        root.classList.remove('typing')
      }
      const send = form.querySelector('.send')
      // A press here must not close the keyboard, or everything moves away under the finger.
      send.onpointerdown = send.onmousedown = (e) => e.preventDefault()
    }
    city.listeners(card.id, card.lock).then(
      (q) => {
        if (!here()) return
        now = q
        if (!q.ways.length && !q.on.length) return
        if (q.waits.length) {
          step = 'sent'
          wait()
        }
        draw()
      },
      // Without a server that does this, or without a connection, there is no button.
      () => {},
    )
    back = () => step && look()
  }
  document.addEventListener('visibilitychange', () => !document.hidden && back())
  return { open, typing }
}
