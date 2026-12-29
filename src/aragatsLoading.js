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

export function aragatsLoading({ leave, dice = Math.random }) {
  let page = null, place = null, share = 0
  const find = (what) => page.querySelector(what)
  return {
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
    show({ to = 'Aragats', elsewhere = false, ride = false, brief = false } = {}) {
      page?.remove()
      place = places[to]
      share = 0
      page = document.createElement('section')
      page.className = 'aragatsLoading'
      page.setAttribute('aria-label', to)
      const there = to === 'Aragats', from = Math.floor(dice() * lines.length)
      page.classList.toggle('mountain', there)
      page.classList.toggle('hint', elsewhere || brief)
      page.innerHTML = `<img alt="">
        ${brief ? '' : `<small>ԲԱՐԵՎ, ${place.name} &nbsp; / &nbsp; ARMENIA</small><strong>Barev,</strong><em>${to}!</em>`}
        <div class="middle">${!there || ride || brief ? '' : `<p class="lines" aria-hidden="true">${lines.map(([what, more], i) => `<span style="--at:${(i - from + lines.length) % lines.length}"><b>${what}</b><small>${more}</small></span>`).join('')}</p>`}</div>
        <div class="bar"${there ? '' : ' hidden'}><i></i></div>
        <p class="progress">${place.work}</p>
        ${there && !brief ? '<button type="button" class="back">Back to Yerevan</button>' : ''}`
      const picture = find('img')
      picture.onload = () => picture.classList.add('here')
      picture.src = place.view()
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
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'again'
      button.textContent = 'Try again'
      button.onclick = again
      page.append(button)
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
}
