import './galleryDirectory.css'
import { begin, end, portals, seats, nearestExit } from './tashirPlan.js'
import { avenueCoords, avenueAngle } from './northPlan.js'
import { galleryPath, galleryStops } from './galleryRoute.js'

const groups = ['Exits', 'Shops', 'Gata & coffee', 'Exhibits']
const ink = ['#83e4c0', '#81cff7', '#f8a67b', '#ffcf50']
// Draw the gallery along its own axis. Distances along the passage are
// proportional to the game world. Aisle widths are enlarged for readability.
function plan(p, yaw, target, found) {
  const [x, z] = avenueCoords(p)
  const X = (v) => 43 + (894 * (v - begin)) / (end - begin)
  const Y = (u) => 83 - 5.25 * u
  const path = galleryPath(p, target)
  const boxes = Array.from({ length: 35 }, (_, i) =>
    [45.1, 121]
      .map(
        (y) => `<rect x="${X(begin + i * 12)}" y="${y}" width="23" height="5" fill="#7793a5" opacity=".62"/>`,
      )
      .join(''),
  ).join('')
  return `<svg viewBox="0 0 980 178" aria-label="Underground walking route from your location to ${target.name}" role="img">
 <rect x="43" y="45" width="894" height="81" rx="5" fill="#243949"/>
 ${boxes}
 ${seats.map((v) => [53, 111].map((y) => `<rect x="${X(v) - 4}" y="${y}" width="8" height="3" fill="#647887"/>`).join('')).join('')}
 ${portals.map((g) => `<rect x="${X(g.lift ? g.v - 1.6 : g.bottom)}" y="72" width="${g.lift ? 8 : 19}" height="22" rx="2" fill="#506575"/>`).join('')}
 <polyline points="${path.points.map(([u, v]) => X(v) + ',' + Y(u)).join(' ')}" stroke="#ffcf50" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
 ${galleryStops
   .map((d, i) => {
     const px = X(d.v),
       y = d.id ? 83 : d.exhibit ? 83 : Y(Math.sign(d.u) * 5.12)
     const color = ink[groups.indexOf(d.group)]
     return `<g data-pin="${i}" style="cursor:pointer">
    <circle cx="${px}" cy="${y}" r="12" fill="transparent"/>
    ${d === target ? `<circle cx="${px}" cy="${y}" r="11" fill="none" stroke="#ffcf50" stroke-width="2.5"/>` : ''}
    ${
      d.id
        ? `<path d="M${px},38V68" stroke="${color}" opacity=".47"/>
    <circle cx="${px}" cy="25" r="14" fill="${color}"/><text x="${px}" y="30" fill="#10272a" font-weight="850" text-anchor="middle" font-size="15">${d.id}</text>`
        : ''
    }
    <circle cx="${px}" cy="${y}" r="${d.id ? 5 : 6}" fill="${d.exhibit && found.has(d.name) ? '#ac9667' : color}" stroke="#0a1620" stroke-width="1.4"/>
    </g>`
   })
   .join('')}
 <g transform="translate(${X(z)},${Y(x)}) rotate(${((yaw - avenueAngle) * 180) / Math.PI})" pointer-events="none">
 <path d="M-12 0 9 -8 5 0 9 8Z" fill="white" stroke="#102330" stroke-width="2"/></g>
 <text x="43" y="155" font-size="14" font-weight="800" fill="#b6cad7">← OPERA</text><text x="937" y="155" text-anchor="end" font-size="14" font-weight="800" fill="#b6cad7">ABOVYAN →</text>
 <text x="490" y="155" text-anchor="middle" font-size="14" font-weight="600" letter-spacing="2" fill="#b6cad7">420 M   /   ՀՅՈՒՍԻՍԱՅԻՆ ՊՈՂՈՏԱ</text>
 </svg>`
}

export function openGallery(panel, p, yaw, found, target, select, city, close) {
  const paths = galleryStops.map((d) => galleryPath(p, d))
  const initial = target || galleryStops.find((d) => d.id === nearestExit(avenueCoords(p)[1]).door.id)
  panel.innerHTML = `<article class="directory">
 <header><div><small>ՏԱՇԻՐ ՍԹՐԻԹ &nbsp; / &nbsp; NORTHERN AVENUE</small><h1>Tashir Street</h1></div>
 <div class="level">−1</div></header>
 <div class="plan"></div>
 <section>${groups
   .map(
     (title, k) => `<div style="--accent:${ink[k]}"><h2>${title} ${k === 3 ? found.size + '/3' : ''}</h2>
 ${galleryStops.map((q, i) => (q.group !== title ? '' : `<button data-place="${i}">${q.id ? `<b>${q.id}</b>` : ''}<span>${q.name}${q.id === 1 ? ' · Lift' : ''}${q.exhibit && found.has(q.name) ? ' ✓' : ''}</span><em>${paths[i].reached ? 'Here' : paths[i].metres + ' m'}</em></button>`)).join('')}</div>`,
   )
   .join('')}</section>
 <div class="actions"><button class="primary" data-guide></button>${target ? '<button data-cancel>Clear route</button>' : ''}<button data-city>City map</button><button data-back>Resume</button></div>
 </article>`
  const get = (q) => panel.querySelector(q)
  function choose(q) {
    const index = galleryStops.indexOf(q)
    get('.plan').innerHTML = plan(p, yaw, q, found)
    for (const b of panel.querySelectorAll('[data-place]'))
      b.setAttribute('aria-pressed', Number(b.dataset.place) === index)
    get('[data-guide]').textContent =
      (paths[index].reached ? 'Here · ' : 'Guide me · ') + (q.label ? q.label + ' · ' : '') + q.name
    get('[data-guide]').onclick = () => {
      select(q)
      close()
    }
  }
  get('.directory').onclick = (e) => {
    const button = e.target.closest('[data-place],[data-pin]')
    if (button) choose(galleryStops[Number(button.dataset.place ?? button.dataset.pin)])
  }
  if (target)
    get('[data-cancel]').onclick = () => {
      select(null)
      close()
    }
  get('[data-city]').onclick = city
  get('[data-back]').onclick = close
  choose(initial)
}
