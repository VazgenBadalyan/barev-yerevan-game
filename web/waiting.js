// While the city is on its way, people already see it: a picture of the first
// view, with little scenes of what there is to do, and what others left there.
const season = 'yerevan.season.v2'
const scene = 'yerevan.scene.v1'
// When the scenes begin, in seconds. The same as in tools/scenes.mjs.
export const begins = [0, 3, 6, 9, 12]

// Written without taking objects apart: this runs in browsers from 2019 too.
export function waitingRoom(page, wishes, own) {
  const tools = Object.assign({ get: (url) => fetch(url), dice: Math.random, wide: () => innerWidth / innerHeight > 0.75, resized: (use) => addEventListener('resize', use), elsewhere: () => new URLSearchParams(location.search).has('start') || !!location.hash }, own)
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
  const elsewhere = tools.elsewhere(),
    wide = tools.wide()
  if (elsewhere) picture.classList.add('hint')
  if (elsewhere) loading.classList.add('words')
  if (winter) loading.classList.add('winter')
  picture.onload = () => {
    picture.classList.add('here')
    if (scenes && !elsewhere && !over()) act()
  }
  picture.src = './views/opening-' + (wide ? 'wide' : 'tall') + (winter ? '-winter' : '') + '.webp'

  // In front of that picture: what there is to do in the city, one little scene
  // after another. They are only pictures, see tools/scenes.mjs. The next visit
  // begins with the next scene. All of them wait for the last picture.
  const scenes = page.getElementById('scenes')
  function act() {
    const fit = () => {
      const box = picture.getBoundingClientRect()
      loading.style.setProperty('--p', Math.max(box.height, box.width * (wide ? 9 / 16 : 4 / 3)) / 1200 + 'px')
    }
    const pictures = Array.from(scenes.querySelectorAll('img'))
    let left = pictures.length
    pictures.forEach((q) => {
      q.onload = () => {
        if (--left || over()) return
        fit()
        tools.resized(fit)
        loading.classList.add('scenes')
      }
      q.setAttribute('fetchpriority', 'low')
      const name = q.getAttribute('data-src')
      q.src = './views/scenes/' + name + (winter && name === 'man' ? '-winter' : '') + '.webp'
    })
    // In winter nobody throws water.
    let next = 0
    try {
      const kept = tools.storage || localStorage
      next = Number(kept.getItem(scene)) || 0
      if (winter && next === 1) next = 2
      kept.setItem(scene, String((next + 1) % begins.length))
    } catch {}
    loading.style.setProperty('--from', -(begins[next] || 0) + 's')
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
    if (!list.length || over()) return
    let i = 0
    const put = () => {
      const who = page.createElement('cite')
      who.textContent = list[i % list.length].name
      said.textContent = list[i++ % list.length].wish
      said.append(who)
    }
    put()
    loading.classList.add('talks')
    // Another one for the next round, while nobody sees the change.
    said.addEventListener('animationiteration', () => over() || put())
  }
  // Nobody misses a message that did not come.
  return read().catch(() => {})
}
