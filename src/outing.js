// The way to a place of its own and back: down to the metro, out to the frozen lake, into
// the workshop. The city carries only this file. The place itself is loaded when you go
// there, and all of it is gone again when you are back.
import { quietly } from './aragatsFree.js'
import { outingLoading } from './outingLoading.js'
import { askedTwice, outingPlaces } from './outingPlaces.js'
import { whyClosed } from './whyClosed.js'
import './outing.css'
import { late } from './lateCode.js'

const stageCode = late(() => import('./outingStage.js'))

export function outings(options) {
  let trip = null, stage = null, cleared = Promise.resolve()
  const twice = askedTwice()
  const loading = outingLoading({ leave: () => self.leave() })
  const hud = document.getElementById('hud')
  function end() {
    const last = stage
    stage = null
    if (!last) return
    last.close()
    cleared = quietly(last.dispose())
  }
  // The page opens again and comes straight here. A browser never asks a second time for
  // code that did not arrive, and after a release the old code is not there any more.
  function reopen({ id, how: { anew, ...how } }) {
    options.reopen(id, how)
  }
  async function stuck(error, mine) {
    console.error(error)
    const why = await whyClosed()
    if (trip !== mine) return
    options.closed?.(mine.id, why, error)
    end()
    // By itself only once, so nobody goes round in circles.
    if (why === 'renewed' && !mine.how.anew) return reopen(mine)
    loading.failed(why === 'dropped' ? 'The connection dropped.' : 'This place didn’t open.', async () => {
      const now = await whyClosed()
      if (trip !== mine) return
      if (now === 'dropped') return false
      reopen(mine)
    })
  }
  // The graphics were gone for a moment and came back empty: the same place once more.
  function again() {
    if (trip) self.go(trip.id, { ...trip.how, ...stage?.place?.now })
  }
  // A part of the place did not come while you are in it. how: where you wanted to go there.
  // Gives the reason, or 'again' when there is a newer game and the page opens anew for it.
  async function trouble(error, how) {
    console.error(error)
    const mine = trip, why = await whyClosed()
    if (trip !== mine || why !== 'renewed' || mine.how.anew) return why
    reopen({ id: mine.id, how })
    return 'again'
  }
  const self = {
    places: outingPlaces,
    // Somebody is about to go there: the code may come already.
    prepare: (id) => void (twice || outingPlaces[id]?.load().catch(() => {})),
    // how: what the place needs to know, such as the door you came through.
    async begin(id, how = {}) {
      const about = outingPlaces[id]
      if (trip || !about) return
      // The city stops whatever goes on there, an earlier trip of ours as well.
      options.begin?.(id)
      const mine = (trip = { id, how })
      loading.show(about, how)
      hud.hidden = true
      if (twice && !how.anew) return reopen(mine)
      try {
        if (twice) throw new Error('The game was asked for twice')
        const [{ outingStage }, code] = await Promise.all([stageCode(), about.load(), cleared])
        if (trip !== mine) return
        loading.at(0.08)
        stage = outingStage({ ...options, id, title: about.name, small: about.hy, loading, leave: (...how) => self.leave(...how), go: (...on) => self.go(...on), again, trouble })
        await stage.begin(code.default, how)
        loading.hide()
      } catch (error) {
        if (trip === mine) await stuck(error, mine)
      }
    },
    // Back in the city, at the same spot.
    close() {
      if (!trip) return true
      trip = null
      loading.hide()
      hud.hidden = false
      end()
      return true
    },
    // where: another spot of the city to come out at, { x, z, yaw }, and what to say there.
    leave(where, words) {
      const last = trip
      self.close()
      if (last) options.back?.(last.id, where, words)
    },
    // From one place straight to another, such as from the last station to the workshop.
    go(id, how) {
      if (!outingPlaces[id]) return
      self.close()
      self.begin(id, how)
    },
    // A mission that is given here, chosen from the list while you are here.
    again: (mission) => !!stage?.place?.again?.(mission),
    press(key) {
      if (stage) stage.press(key)
      else if (key === 'Escape') self.leave()
    },
    tick: (dt) => stage?.tick(dt),
    turn: (dx, dy) => stage?.turn(dx, dy),
    get active() {
      return trip?.id ?? null
    },
    // The place has a map of its own.
    get map() {
      return !!outingPlaces[trip?.id]?.map
    },
    // Not on the way any more: you stand there.
    get here() {
      return !!stage?.here
    },
    // Where you stood in Yerevan.
    get home() {
      return stage?.home ?? null
    },
    // For tests in the browser.
    get stage() {
      return stage
    },
    get cleared() {
      return cleared
    },
    get bare() {
      return !!stage?.bare
    },
    get state() {
      return stage?.state
    },
  }
  return self
}
