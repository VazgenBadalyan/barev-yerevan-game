// While the city is on its way, people already see it: a picture of the first
// view, and what others left in the city, one message after another.
const season = 'yerevan.season.v2'
const reading = 4200
const between = 450

const nap = (ms) => new Promise((ok) => setTimeout(ok, ms))

// Written without taking objects apart: this runs in browsers from 2019 too.
export function waitingRoom(page, wishes, own) {
  const tools = Object.assign({ get: (url) => fetch(url), wait: nap, dice: Math.random, wide: () => innerWidth / innerHeight > 0.75, elsewhere: () => new URLSearchParams(location.search).has('start') || !!location.hash }, own)
  const loading = page.getElementById('loading'),
    picture = page.getElementById('firstView'),
    said = page.getElementById('said'),
    bar = page.getElementById('bar')
  // A page without them, or one that already gave up.
  if (!picture || !said) return
  let winter = false
  try {
    winter = (tools.storage || localStorage).getItem(season) === 'winter'
  } catch {}
  // A link to another place opens there. Then the square is only a hint of the city.
  if (tools.elsewhere()) picture.classList.add('hint')
  picture.onload = () => picture.classList.add('here')
  picture.src = './views/opening-' + (tools.wide() ? 'wide' : 'tall') + (winter ? '-winter' : '') + '.webp'

  const choices = page.getElementById('choices')
  if (choices && !tools.elsewhere() && !bar.hidden) {
    const buttons = choices.querySelectorAll('button')
    choices.hidden = false
    // Taken by the game: from now on it is getting ready for that.
    window.choiceTaken = () => buttons.forEach((q) => (q.disabled = true))
    buttons.forEach((button) => {
      button.onclick = () => {
        buttons.forEach((q) => q.setAttribute('aria-pressed', String(q === button)))
        window.firstChoice = button.getAttribute('data-first')
        window.dispatchEvent(new Event('firstchoice'))
      }
    })
  }

  const over = () => loading.hidden || bar.hidden
  async function read() {
    if (!wishes) return
    const reply = await tools.get(wishes + '/welcome')
    if (!reply.ok) return
    const list = (await reply.json()).filter((q) => q?.wish && q.name)
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(tools.dice() * (i + 1)),
        one = list[i]
      list[i] = list[j]
      list[j] = one
    }
    // Once around. A very slow phone simply keeps the last one.
    for (let i = 0; i < list.length; i++) {
      if (over()) return
      const who = page.createElement('cite')
      who.textContent = list[i].name
      said.textContent = list[i].wish
      said.append(who)
      said.classList.add('here')
      if (i === list.length - 1) return
      await tools.wait(reading)
      if (over()) return
      said.classList.remove('here')
      await tools.wait(between)
    }
  }
  // Nobody misses a message that did not come.
  return read().catch(() => {})
}
