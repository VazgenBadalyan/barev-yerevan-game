// The four pictures are HUD-free renders taken from the matching street visits.
export const postcards = [
  ['Moscow Cinema', 'Moscow', 'Find the film stars in Aznavour Square.'],
  ['Saint Anna', 'Saint', 'Find tiny Katoghike in the courtyard.'],
  ['Nairi Cinema', 'Nairi', 'Look for three carved arches above the corner doors.'],
  ['Parliament', 'Parliament', 'Follow the garden path to the stone colonnade.'],
]

export function postcardRack(menu, select, close, market = false, zangak = false) {
  const cards = postcards.map(([title, image, hint], i) => {
    const path = 'textures/card-' + image + '.jpg'
    const src = window.bundleFiles?.[path] || './' + path
    return `<button class="postcard" data-walk="${i}">
       <img src="${src}" alt="">
       <b>${title}</b><span>${hint}</span>
       </button>`
  })
  menu.innerHTML = `<article class="bookinist">
    <small>${market ? 'ՀԻՆ ԳՐՔԵՐ &nbsp; / &nbsp; ՄՈՍԿՈՎՅԱՆ' : zangak ? 'ԶԱՆԳԱԿ &nbsp; / &nbsp; ԹՈՒՄԱՆՅԱՆԻ 35' : 'ԲՈՒԿԻՆԻՍՏ &nbsp; / &nbsp; ՄԱՇՏՈՑԻ 20'}</small>
    <h1>Postcards of Yerevan</h1>
    <p>Pick a postcard to trace a route from the bookshop.</p>
    <div class="rack">${cards.join('')}</div>
    <div class="actions"><button id="closeCafe">Back to the street</button></div>
    </article>`
  menu.querySelector('#closeCafe').onclick = close
  for (const b of menu.querySelectorAll('[data-walk]'))
    b.onclick = () => select(postcards[Number(b.dataset.walk)][0])
}
