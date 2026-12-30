// While a place of its own is on its way: its name, what waits there, and a bar. The metro
// is only a few steps down, so its page is a quiet dark one with the name of the station.
export function outingLoading({ leave }) {
  let page = null, share = 0
  const self = {
    get up() {
      return !!page
    },
    show({ name, hy, colours, lines = [], quick = false, picture }, how = {}) {
      page?.remove()
      share = 0
      page = document.createElement('section')
      page.className = 'outingLoading' + (quick ? ' quick' : '')
      page.setAttribute('aria-label', name)
      page.style.setProperty('--top', colours[0])
      page.style.setProperty('--foot', colours[1])
      page.innerHTML = `<img alt="" hidden><small></small><strong></strong>
        <p class="lines" aria-hidden="true">${lines.map(([what, more], i) => `<span style="--at:${i}"><b>${what}</b><small>${more}</small></span>`).join('')}</p>
        <div class="bar"><i></i></div><p class="progress"></p>
        <button type="button" class="back">Back to Yerevan</button>`
      page.children[1].textContent = how.hy ?? hy
      page.children[2].textContent = how.name ?? name
      if (picture) {
        const img = page.firstChild
        img.onload = () => (img.hidden = false)
        img.src = picture()
      }
      page.querySelector('.back').onclick = leave
      document.body.append(page)
    },
    at(now) {
      if (!page || now <= share) return
      share = Math.min(1, now)
      page.querySelector('.bar i').style.transform = `scaleX(${share})`
    },
    failed(why, again) {
      if (!page) return
      page.classList.add('closed')
      page.querySelector('.progress').textContent = why
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'again'
      b.textContent = 'Try again'
      // again gives false when it was too early.
      b.onclick = async () => {
        b.disabled = true
        if ((await again()) === false) b.disabled = false
      }
      page.append(b)
    },
    hide() {
      const last = page
      page = null
      if (!last) return
      last.classList.add('gone')
      setTimeout(() => last.remove(), 600)
    },
  }
  return self
}
