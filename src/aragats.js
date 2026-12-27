// The way to Mount Aragats. The city carries only this file: the mountain's code
// and its map load when you set off, and all of it goes again when you are back.
import { quietly } from './aragatsFree.js'
import './aragats.css'

export function aragatsTrip(options) {
  let trip = null, visit = null, code = null, card = null, cleared = Promise.resolve(), told = null, homeward = false
  const hud = document.getElementById('hud')
  // A failed download may be tried again.
  const fetchCode = () => (code ??= import('./aragatsVisit.js').catch((error) => {
    code = null
    throw error
  }))
  // What you see until the code is here. The visit brings the same page with it.
  function showCard(name = ['Արագած', 'Aragats'], text = 'Clearing the snow…') {
    card?.remove()
    card = document.createElement('section')
    card.id = 'aragats'
    card.className = 'waiting'
    card.setAttribute('aria-label', name[1])
    card.innerHTML = `<header><div><small>${name[0]}</small><h2>${name[1]}</h2></div><b class="height">${text}</b></header>`
    document.body.append(card)
    hud.hidden = true
  }
  function hideCard() {
    card?.remove()
    card = null
    hud.hidden = false
  }
  // A link to a message leads straight up here, and then Yerevan has no picture yet. Until
  // it has one, the last picture of the mountain would stand still behind its buttons.
  function openCity() {
    if (options.cityReady()) return
    showCard(['Երևան', 'Yerevan'], 'Opening the streets…')
    const mine = card
    const look = () => {
      if (card !== mine) return
      if (options.cityReady()) hideCard()
      else setTimeout(look, 60)
    }
    look()
  }
  // Yerevan is out of memory. The trip stays on until the page is gone, so nobody tries
  // to draw the city, and the mountain makes room for the new one first.
  function goHome(next) {
    if (homeward) return
    homeward = true
    const last = visit
    visit = null
    last?.close()
    showCard(['Երևան', 'Yerevan'], 'Opening the streets…')
    const soon = new Promise((ok) => setTimeout(ok, 1500))
    // The card gets on the screen, and nothing on the mountain can hold you up.
    Promise.race([Promise.all([quietly(last?.dispose()), new Promise((ok) => setTimeout(ok, 90))]), soon]).then(() => options.reopen(next))
  }
  const self = {
    // Somebody is about to go there: a taxi is on its way.
    prepare: () => fetchCode().catch(() => {}),
    // at: the spot of a message somebody was sent.
    async begin(byTaxi = false, mission = null, at = null) {
      if (trip) return
      const mine = (trip = {})
      options.away?.(true)
      showCard()
      try {
        // One mountain at a time: the last one has to be out of memory first.
        const [{ aragatsVisit }] = await Promise.all([fetchCode(), cleared])
        if (trip !== mine) return
        const next = aragatsVisit({ ...options, leave: () => self.leave() })
        hideCard()
        visit = next
        if (told) visit.say(...told)
        told = null
        await visit.begin(byTaxi, mission, at)
      } catch (error) {
        console.error(error)
        if (trip !== mine || !card) return
        card.querySelector('.height').textContent = 'The road is closed.'
        const back = document.createElement('button')
        back.className = 'back'
        back.textContent = 'Back to Yerevan'
        back.onclick = () => self.leave()
        card.append(back)
      }
    },
    // True when you are back in Yerevan at once. A phone has let go of it, so there the
    // page opens anew, and "next" is what you will do then.
    close(next) {
      if (!trip) return true
      if (options.alone?.()) {
        goHome(next)
        return false
      }
      trip = told = null
      if (card) hideCard()
      const last = visit
      visit = null
      if (last) {
        last.close()
        cleared = quietly(last.dispose())
      }
      // Back once the mountain is out of memory, unless you set off again meanwhile.
      cleared.then(() => trip || options.away?.(false))
      openCity()
      return true
    },
    leave(next) {
      const back = self.close(next)
      if (back) options.leave()
      return back
    },
    // Another mission up here, for a phone that cannot simply go home and come again.
    again(mission) {
      if (!visit || homeward) return
      visit.close()
      return visit.begin(true, mission)
    },
    press(key) {
      if (visit) visit.press(key)
      else if (key === 'Escape') self.leave()
    },
    tick: (dt) => visit?.tick(dt),
    turn: (dx, dy) => visit?.turn(dx, dy),
    // What the messages ask: where you stand, and why you cannot write one now. They also
    // have something to say, sometimes before the mountain is here.
    get here() {
      return visit?.here
    },
    get blocker() {
      return visit ? visit.blocker : 'Finish here first, then open your card outside'
    },
    say(...words) {
      if (visit) visit.say(...words)
      else told = words
    },
    get active() {
      return !!trip
    },
    get driving() {
      return !!visit?.driving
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
