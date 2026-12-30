// On the way to Mount Aragats and back you see the same page as when the city opens
// (web/load.css, web/waiting.js): a picture of the first view, a few words on what there
// is to do, and a bar. The city carries this file, so the page is there at once.
import { winter } from './season.js'

const asset = (path) => window.bundleFiles?.[path] || './' + path
const shape = () => (innerWidth / innerHeight > 0.75 ? 'wide' : 'tall')
// How long each line stays, in seconds, is in aragats.css: as long as in the city.
export const lines = [
  ['Climb to the southern peak', '3,879 metres, on foot or in the Niva'],
  ['Eat khash by the lake', 'Before the bowl goes cold'],
  ['Look into the crater', 'Four peaks around an old volcano'],
  ['Join the night shift', 'At the cosmic ray station'],
  ['Leave a message', 'For whoever walks by next'],
]
const places = {
  Aragats: { name: 'ԱՐԱԳԱԾ', work: 'Clearing the snow', view: () => asset(`textures/aragats-${shape()}.webp`) },
  // The picture the city itself opens with. On a phone that page comes next.
  Yerevan: { name: 'ԵՐԵՎԱՆ', work: 'Opening the streets…', view: () => `./views/opening-${shape()}${winter.value ? '-winter' : ''}.webp` },
}

// Each flake moves by itself. One picture of them all would be larger than the screen, and a
// phone has no memory for that while the city is still there.
function snowfall(dice) {
  const from = (a, b) => (a + dice() * (b - a)).toFixed(2)
  return Array.from({ length: 76 }, (_, i) => {
    const near = i % 4 === 0, time = near ? from(6, 9) : from(10, 17)
    return `<i style="left:calc(${from(0, 1)} * (100% + 32vh));width:${near ? from(4, 7) : from(1.6, 3.4)}px;opacity:${from(0.45, 0.95)};animation-duration:${time}s;animation-delay:-${from(0, 17)}s"></i>`
  }).join('')
}

export function aragatsLoading({ leave, dice = Math.random }) {
  let page = null, place = null, share = 0
  const find = (what) => page.querySelector(what)
  function offer(words, press) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'again'
    button.textContent = words
    button.onclick = press
    page.append(button)
  }
  const self = {
    get up() {
      return !!page
    },
    // A taxi is on its way, so the picture may come already.
    prepare() {
      new Image().src = places.Aragats.view()
    },
    // elsewhere: you will not stand where the picture was taken, so it is only a hint.
    // ride: the road from Yerevan takes the place of the lines.
    // brief: you are up there already, and only the land around you is missing.
    // view: a picture of the message you will stand at, the same as on its own page.
    show({ to = 'Aragats', elsewhere = false, view = '', ride = false, brief = false } = {}) {
      page?.remove()
      place = places[to]
      share = 0
      page = document.createElement('section')
      page.className = 'aragatsLoading'
      page.setAttribute('aria-label', to)
      const there = to === 'Aragats', from = Math.floor(dice() * lines.length)
      page.classList.toggle('mountain', there)
      page.classList.toggle('hint', (elsewhere && !view) || brief)
      page.innerHTML = `<img alt="">
        ${brief ? '' : `<small>ԲԱՐԵՎ, ${place.name} &nbsp; / &nbsp; ARMENIA</small><strong>Barev,</strong><em>${to}!</em>`}
        <div class="middle">${!there || ride || brief ? '' : `<p class="lines" aria-hidden="true">${lines.map(([what, more], i) => `<span style="--at:${(i - from + lines.length) % lines.length}"><b>${what}</b><small>${more}</small></span>`).join('')}</p>`}</div>
        <div class="bar"${there ? '' : ' hidden'}><i></i></div>
        <p class="progress">${place.work}</p>
        ${there && !brief ? '<button type="button" class="back">Back to Yerevan</button>' : ''}`
      const picture = find('img')
      picture.onload = () => picture.classList.add('here')
      const usual = place.view()
      if (view) {
        picture.onerror = () => {
          picture.onerror = null
          picture.src = usual
        }
      }
      picture.src = view ? '.' + view : usual
      const back = find('.back')
      if (back) back.onclick = leave
      document.body.append(page)
    },
    // How much is done, from 0 to 1. It never goes back.
    at(now) {
      if (!page || now <= share) return
      share = Math.min(1, now)
      find('.bar i').style.transform = `scaleX(${share})`
      find('.progress').textContent = `${place.work} · ${Math.floor(share * 100)}%`
    },
    road(html) {
      find('.middle').innerHTML = `<article class="road">${html}</article>`
      return find('.road')
    },
    failed(why, again) {
      if (!page) return
      page.classList.add('closed')
      find('.progress').textContent = why
      offer('Try again', again)
    },
    // In winter nobody gets up there, unless you make it summer. The summer picture is
    // taken from the same spot, so the snow melts away in front of you.
    snowed(go) {
      self.show()
      self.prepare()
      page.classList.add('snowed')
      find('img').src = asset(`textures/aragats-${shape()}-winter.webp`)
      const snow = document.createElement('div')
      snow.className = 'snow'
      snow.innerHTML = snowfall(dice)
      page.append(snow)
      find('.middle').innerHTML = '<p class="why"><b>The road is closed.</b><small>In winter it lies under snow.</small></p>'
      find('.back').textContent = 'Stay in Yerevan'
      offer('Switch to summer and travel to Aragats', go)
    },
    // The same view, without the shade and the words. Then its memory is free again.
    hide() {
      const last = page
      page = null
      if (!last) return
      last.classList.add('gone')
      setTimeout(() => last.remove(), 700)
    },
  }
  return self
}
