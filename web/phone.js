// Most shared links open on a phone, inside a chat. These pages work well there,
// but the 3D city is heavy, so a phone visitor gets one note before it starts.
// They can always play anyway. Without this script every link still works.
window.phoneNote = (() => {
  const key = 'yerevan.phone'
  const css = `#phone{box-sizing:border-box;width:calc(100% - 28px);max-width:420px;max-height:calc(100% - 28px);overflow:auto;margin:auto auto 14px;padding:26px 22px 22px;border:1px solid #ffffff2e;border-radius:20px;background:#16263a;color:#fff;font:400 16px/1.5 Inter,system-ui,sans-serif;text-align:left}
#phone::backdrop{background:#0a121bc9}
#phone h2{margin:0 40px 0 0;font:italic 800 34px/1 Barlow,Impact,sans-serif;text-transform:uppercase;text-wrap:balance}
#phone p{margin:12px 0 20px;max-width:none;font-size:16px;line-height:1.5;color:#d5dee6}
#phone button{display:block;width:100%;min-height:50px;margin:10px 0 0;padding:13px 18px;border:1px solid #ffffff45;border-radius:12px;background:none;color:#fff;font:750 16px/1.3 Inter,system-ui,sans-serif;text-align:center;cursor:pointer}
#phone [data-send]{background:#ffcf50;border-color:#ffcf50;color:#101c2a}
#phone [data-close]{position:absolute;top:12px;right:12px;width:44px;min-height:44px;margin:0;padding:0;border:0;font-size:26px;line-height:1;color:#b9c6d1}
#phone [role=status]{margin:14px 0 0;font-size:14px}
#phone [role=status]:empty{display:none}
#phone :focus-visible{outline:3px solid #fff;outline-offset:3px}`
  let box, status, play
  // For the visit counts, on sites that have them.
  const told = (detail) => dispatchEvent(new CustomEvent('phonenote', { detail }))
  const chosen = () => {
    try {
      return localStorage.getItem(key) === 'play'
    } catch {
      return false
    }
  }
  // Tablets have room for the game, so only phones are asked.
  const needed = () =>
    matchMedia('(pointer: coarse)').matches &&
    Math.min(screen.width, screen.height) < 600 &&
    !!window.HTMLDialogElement?.prototype.showModal &&
    !chosen()
  // A wish or a place travels in the link, so keep all of it.
  const link = () => {
    const sent = new URLSearchParams(location.search).has('start')
    return new URL('./' + (sent ? location.search + location.hash : ''), location.href).href
  }
  async function send() {
    const url = link()
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url })
        status.textContent = 'Done. See you on a computer!'
        told('sent the link')
      } else {
        await navigator.clipboard.writeText(url)
        status.textContent = 'Link copied. Paste it in a message to yourself.'
        told('sent the link')
      }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Copy the link from the address bar.'
    }
  }
  function build() {
    const style = document.createElement('style')
    style.textContent = css
    box = document.createElement('dialog')
    box.id = 'phone'
    box.setAttribute('aria-labelledby', 'phoneTitle')
    box.innerHTML = `<h2 id="phoneTitle">Yerevan is best explored on a computer</h2>
<p>It’s a whole 3D city, which is a lot for a phone. Send yourself the link and open it on a bigger screen.</p>
<button type="button" data-send>Send me the link</button>
<button type="button" data-play>Play here anyway</button>
<p role="status"></p>
<button type="button" data-close aria-label="Close">×</button>`
    document.head.append(style)
    document.body.append(box)
    status = box.querySelector('[role=status]')
    box.querySelector('[data-send]').onclick = send
    box.querySelector('[data-play]').onclick = () => {
      try {
        localStorage.setItem(key, 'play')
      } catch {
        // Private browsing: the note may come back next time.
      }
      told('plays anyway')
      box.close()
      play()
    }
    box.querySelector('[data-close]').onclick = () => box.close()
    box.addEventListener('click', (e) => e.target === box && box.close())
  }
  function open(go) {
    if (!box) build()
    play = go
    status.textContent = ''
    if (!box.open) box.showModal()
    told('shown')
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]')
    if (!a || !new URL(a.href).pathname.endsWith('/play.html') || !needed()) return
    e.preventDefault()
    open(() => location.assign(a.href))
  })
  return {
    // The front page forwards shared links to the game. True when it should wait.
    hold(target) {
      if (!needed()) return false
      this.waiting = true
      // Replace, so the back button does not land on the forwarding page.
      document.addEventListener('DOMContentLoaded', () => open(() => location.replace(target)))
      return true
    },
  }
})()
