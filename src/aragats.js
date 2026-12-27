// The way to Mount Aragats. The city carries only this file: the mountain's code
// and its map load when you set off, and all of it goes again when you are back.
import { quietly } from './aragatsFree.js'
import './aragats.css'

export function aragatsTrip(options) {
  let trip = null, visit = null, code = null, card = null, cleared = Promise.resolve()
  const hud = document.getElementById('hud')
  // A failed download may be tried again.
  const fetchCode = () => (code ??= import('./aragatsVisit.js').catch((error) => {
    code = null
    throw error
  }))
  // What you see until the code is here. The visit brings the same page with it.
  function showCard() {
    card = document.createElement('section')
    card.id = 'aragats'
    card.className = 'waiting'
    card.setAttribute('aria-label', 'Mount Aragats')
    card.innerHTML = '<header><div><small>Արագած</small><h2>Aragats</h2></div><b class="height">Clearing the snow…</b></header>'
    document.body.append(card)
    hud.hidden = true
  }
  function hideCard() {
    card?.remove()
    card = null
    hud.hidden = false
  }
  const self = {
    // Somebody is about to go there: a taxi is on its way.
    prepare: () => fetchCode().catch(() => {}),
    async begin(byTaxi = false, mission = null) {
      if (trip) return
      const mine = (trip = {})
      options.away?.(true)
      showCard()
      try {
        // One mountain at a time: the last one has to be out of memory first.
        const [{ aragatsVisit }] = await Promise.all([fetchCode(), cleared])
        if (trip !== mine) return
        const next = aragatsVisit({ ...options, leave: self.leave })
        hideCard()
        visit = next
        await visit.begin(byTaxi, mission)
      } catch (error) {
        console.error(error)
        if (trip !== mine || !card) return
        card.querySelector('.height').textContent = 'The road is closed.'
        const back = document.createElement('button')
        back.className = 'back'
        back.textContent = 'Back to Yerevan'
        back.onclick = self.leave
        card.append(back)
      }
    },
    close() {
      if (!trip) return
      trip = null
      if (card) hideCard()
      if (visit) {
        const last = visit
        visit = null
        last.close()
        cleared = quietly(last.dispose())
      }
      // Back once the mountain is out of memory, unless you set off again meanwhile.
      cleared.then(() => trip || options.away?.(false))
    },
    leave() {
      self.close()
      options.leave()
    },
    press(key) {
      if (visit) visit.press(key)
      else if (key === 'Escape') self.leave()
    },
    tick: (dt) => visit?.tick(dt),
    turn: (dx, dy) => visit?.turn(dx, dy),
    get active() {
      return !!trip
    },
    get steers() {
      return !!visit?.steers
    },
    get canAim() {
      return !!visit?.canAim
    },
    get home() {
      return visit?.home ?? null
    },
    get bare() {
      return !!visit?.bare
    },
    // For tests in the browser.
    get visit() {
      return visit
    },
    get cleared() {
      return cleared
    },
  }
  return self
}
