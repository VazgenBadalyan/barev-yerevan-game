import { each, slides } from './slides.js'

// While the city is on its way, people already see it: a picture of the first
// view, and in front of it a few words on what there is to do there.
const season = 'yerevan.season.v2'
const slide = 'yerevan.scene.v1'

// Written without taking objects apart: this runs in browsers from 2019 too.
export function waitingRoom(page, wishes, own) {
  const tools = Object.assign({ get: (url) => fetch(url), dice: Math.random, wide: () => innerWidth / innerHeight > 0.75, elsewhere: () => new URLSearchParams(location.search).has('start') || !!location.hash, seen: (what) => getComputedStyle(what).opacity > 0 }, own)
  const loading = page.getElementById('loading'),
    picture = page.getElementById('firstView'),
    said = page.getElementById('said'),
    bar = page.getElementById('bar')
  // A page without them, or one that already gave up.
  if (!picture || !said) return
  let winter = false,
    next = 0
  try {
    const kept = tools.storage || localStorage
    winter = kept.getItem(season) === 'winter'
    // The next visit begins with the next line.
    next = Number(kept.getItem(slide)) || 0
    kept.setItem(slide, String((next + 1) % slides.length))
  } catch {}
  loading.style.setProperty('--from', -(next % slides.length) * each + 's')
  loading.classList.add('slides')
  // A link to another place opens there. Then the square is only a hint of the city.
  if (tools.elsewhere()) picture.classList.add('hint')
  picture.onload = () => picture.classList.add('here')
  picture.src = './views/opening-' + (tools.wide() ? 'wide' : 'tall') + (winter ? '-winter' : '') + '.webp'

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
    if (!list.length) return
    let i = 0
    const put = () => {
      if (over()) return
      const who = page.createElement('cite')
      who.textContent = list[i % list.length].name
      said.textContent = '“' + list[i++ % list.length].wish + '”'
      said.append(who)
    }
    // Only while nobody sees the change, and another one in the next round.
    if (!tools.seen(said)) put()
    said.addEventListener('animationiteration', put)
  }
  // Nobody misses a message that did not come.
  return read().catch(() => {})
}
