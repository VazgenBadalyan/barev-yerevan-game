// The way to Mount Aragats. The city carries only this file: the mountain's code
// and its map load when you set off, and all of it goes again when you are back.
import { quietly } from './aragatsFree.js'
import { aragatsLoading } from './aragatsLoading.js'
import { whyClosed } from './whyClosed.js'
import './aragats.css'

const load = () => import('./aragatsVisit.js')
// A browser does not ask twice for a script that did not arrive, and Safari not even after
// the page was loaded anew. So the next try is an address it has not seen, as in web/load.js.
// Only the built import knows the name of the file.
function loadAgain(times) {
  const name = /aragatsVisit[\w-]*\.js/.exec(String(load))?.[0]
  return name ? import(/* @vite-ignore */ new URL(name + '?again=' + times, import.meta.url).href) : load()
}

export function aragatsTrip(options) {
  let trip = null, visit = null, code = null, lost = 0, cleared = Promise.resolve(), told = null, homeward = false
  const hud = document.getElementById('hud')
  const loading = aragatsLoading({ leave: () => self.leave() })
  const fetchCode = () => (code ??= (lost ? loadAgain(lost) : load()).catch((error) => {
    code = null
    lost++
    throw error
  }))
  // There is nothing to press in front of the loading page.
  function wait(how) {
    loading.show(how)
    hud.hidden = true
  }
  function open() {
    loading.hide()
    hud.hidden = false
  }
  // A link to a message leads straight up here, and then Yerevan has no picture yet. Until
  // it has one, the last picture of the mountain would stand still behind its buttons.
  function openCity() {
    if (options.cityReady()) return
    wait({ to: 'Yerevan' })
    // Unless you set off again meanwhile.
    const look = () => {
      if (trip) return
      if (options.cityReady()) open()
      else setTimeout(look, 60)
    }
    look()
  }
  function endVisit() {
    const last = visit
    visit = null
    if (!last) return
    last.close()
    cleared = quietly(last.dispose())
  }
  // The page opens anew. The trip stays on until it is gone, so nobody tries to draw the
  // city, and the mountain makes room for the new one first.
  function restart(...where) {
    if (homeward) return
    homeward = true
    endVisit()
    hud.hidden = true
    const soon = new Promise((ok) => setTimeout(ok, 1500))
    // The page gets on the screen, and nothing on the mountain can hold you up.
    Promise.race([Promise.all([cleared, new Promise((ok) => setTimeout(ok, 90))]), soon]).then(() => options.reopen(...where))
  }
  // Yerevan is out of memory.
  function goHome(next) {
    if (homeward) return
    restart(next)
    wait({ to: 'Yerevan' })
  }
  const upAnew = () => restart(null, trip.way)
  // The mountain did not open. A page from before a release asks for files that are no
  // more, and only a new page knows the new ones: it brings you straight up here. When the
  // site is there and nothing is new, one more try often helps. Each happens by itself just
  // once. After that you say when to try again.
  async function stuck(error) {
    console.error(error)
    const mine = trip, why = await whyClosed()
    if (trip !== mine || homeward) return
    options.closed?.(why, error)
    // A phone that has let go of Yerevan has no way to begin anew on the same page.
    const here = !options.alone?.() && (why === 'dropped' || (why === 'here' && !mine.again))
    const again = async () => {
      // Without a connection a new page would stay empty.
      if (!here && why === 'dropped' && (await whyClosed()) === 'dropped') return
      if (trip !== mine || homeward) return
      if (!here) return upAnew()
      endVisit()
      trip = null
      self.begin(...mine.way, { anew: mine.anew, again: why === 'here' })
    }
    if (why === 'here' ? here : why === 'renewed' && !mine.anew) return again()
    loading.failed(why === 'dropped' ? 'The connection dropped.' : 'Mount Aragats didn’t open.', again)
  }
  const self = {
    // Somebody is about to go there: a taxi is on its way.
    prepare() {
      loading.prepare()
      return fetchCode().catch(() => {})
    },
    // You have not left the city yet. The mountain's code comes while you decide.
    // over: the page is gone, whatever you chose.
    snowedIn(go, over = () => {}) {
      if (trip) return
      const mine = (trip = { over })
      loading.snowed(() => {
        if (trip !== mine) return
        self.leave()
        go()
      })
      hud.hidden = true
      fetchCode().catch(() => {})
    },
    // at: the spot of a message somebody was sent.
    // anew: the page has just been opened again to get here. again: you asked to try again.
    async begin(byTaxi = false, mission = null, at = null, { anew = false, again = false } = {}) {
      if (trip) return
      const mine = (trip = { way: [byTaxi, mission, at], anew, again })
      options.away?.(true)
      wait({ elsewhere: !!(byTaxi || mission || at), ride: byTaxi })
      try {
        // One mountain at a time: the last one has to be out of memory first.
        const [{ aragatsVisit }] = await Promise.all([fetchCode(), cleared])
        if (trip !== mine) return
        loading.at(0.06)
        visit = aragatsVisit({ ...options, loading, stuck, leave: () => self.leave() })
        if (told) visit.say(...told)
        told = null
        await visit.begin(byTaxi, mission, at)
      } catch (error) {
        if (trip === mine && !visit) await stuck(error)
        else console.error(error)
      }
    },
    // True when you are back in Yerevan at once. A phone has let go of it, so there the
    // page opens anew, and "next" is what you will do then.
    close(next) {
      if (!trip) return true
      if (homeward) return false
      if (trip.over) {
        const { over } = trip
        trip = null
        open()
        over()
        return true
      }
      if (options.alone?.()) {
        goHome(next)
        return false
      }
      trip = told = null
      open()
      endVisit()
      // Back once the mountain is out of memory, unless you set off again meanwhile.
      cleared.then(() => trip || options.away?.(false))
      openCity()
      return true
    },
    leave(next) {
      const away = !trip?.over, back = self.close(next)
      if (back && away) options.leave()
      return back
    },
    // A mission up here, chosen up here: no way home and back in between.
    again(mission) {
      if (!visit || homeward) return
      trip.way = [false, mission, null]
      visit.close()
      return visit.begin(false, mission)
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
