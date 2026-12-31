// The line as a drawing: a strip at the top while you ride, and a page to choose a station.
import { stops } from './metroLine.js'

const main = stops.filter((q) => !q.branch)
const [last] = stops.filter((q) => q.branch)
export function lineCard(here) {
  const stop = (q) => `<button data-stop="${q.id}"${stops[here] === q ? ' class="here" aria-current="true"' : ''}><i></i><b>${q.hy}</b><span>${q.name}</span></button>`
  return `<article class="metroCard"><small>ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ</small><h1>Where to?</h1>
    <div class="metroLine">${main.map((q) => stop(q) + (q.id === 'shengavit' ? `<div class="branch">${stop(last)}</div>` : '')).join('')}</div>
    <p>Or walk to the platform: a train comes every half a minute.</p></article>`
}
// choose(id): somebody has tapped a station on the strip.
export function lineStrip(layer, choose) {
  const box = document.createElement('div')
  box.className = 'metroStrip'
  box.hidden = true
  layer.append(box)
  box.onclick = (e) => {
    const b = e.target.closest('button')
    b?.blur()
    if (b) choose?.(b.dataset.stop)
  }
  let from = 0, to = 0, way = 0
  function draw() {
    const list = stops[to].branch || stops[from].branch ? [stops[7], last] : main
    box.innerHTML = list.map((q) => `<button data-stop="${q.id}" class="${q === stops[to] ? 'next' : ''}"><i></i><b>${q.name}</b></button>`).join('') + '<em></em>'
  }
  const self = {
    shown: false,
    show(yes) {
      self.shown = yes
      box.hidden = !yes
      if (yes) self.at(way)
    },
    go(a, b) {
      ;[from, to] = [a, b]
      draw()
      self.at(0)
    },
    // share: how much of the way to the next stop lies behind you.
    at(share) {
      way = share
      const [a, b] = [from, to].map((i) => box.querySelector(`[data-stop="${stops[i].id}"]`)), dot = box.querySelector('em')
      if (!a || !b || !dot) return
      const x = (q) => q.offsetLeft + q.offsetWidth / 2
      dot.style.transform = `translateX(${(x(a) + (x(b) - x(a)) * share).toFixed(1)}px)`
    },
  }
  draw()
  return self
}
