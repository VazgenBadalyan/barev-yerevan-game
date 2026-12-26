// The rules of "While the khash is hot". No pictures here, so tests can play it.
export const outside = 5, served = 90, hot = 60, jelly = 40
// A clay pot under a lid, at 3,200 metres. Down to 60° in a quarter of an hour.
const slow = 32 * 60
export const warmth = (t) => outside + (served - outside) * Math.exp(-t / slow)
export const table = { x: 11.55, z: -55.35, u: [0.96728, 0.25371], n: [0.25371, -0.96728] }
export const steps = [
  ['Crumble dry lavash into the bowl', 'First the dry lavash. A lot of it. The spoon must stand.'],
  ['Add the garlic', 'Now the garlic. More. Nobody at this table will mind.'],
  ['A pinch of salt', 'Salt goes in last. The cook never adds it, and she is right.'],
  ['Eat', 'Cover it with soft lavash, and eat while it burns.'],
  ['Eat some more', 'Six hours on the fire, six minutes on the table.'],
]

export function khashRun() {
  const s = { phase: '', time: 0, dents: 0, photo: false, step: 0, stars: null }
  return {
    s,
    get degrees() {
      return warmth(s.time)
    },
    get running() {
      return s.phase === 'up' || s.phase === 'back'
    },
    order() {
      Object.assign(s, { phase: 'up', time: 0, dents: 0, photo: false, step: 0, stars: null })
    },
    tick(dt) {
      if (this.running) s.time += dt
    },
    // A scrape is not a dent.
    crash(speed) {
      if (this.running && speed > 3.4) s.dents++
    },
    snap() {
      if (s.phase !== 'up') return false
      s.photo = true
      s.phase = 'back'
      return true
    },
    sit() {
      if (s.phase !== 'back') return false
      s.phase = 'table'
      s.stars = { photo: s.photo, hot: warmth(s.time) >= hot, clean: !s.dents }
      return true
    },
    eat() {
      if (s.phase !== 'table') return null
      const line = steps[s.step++]
      if (s.step === steps.length) s.phase = 'done'
      return line
    },
    get total() {
      return s.stars ? +s.stars.photo + +s.stars.hot + +s.stars.clean : 0
    },
    stop() {
      s.phase = ''
    },
  }
}
