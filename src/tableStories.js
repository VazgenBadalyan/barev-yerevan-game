// Two small games at one shared 3D table. All clocks advance on game dt.
export const dishes = ['Khorovats', 'Dolma', 'Greens']
const guests = ['Uncle Vahan', 'Aunt Anahit', 'Cousin Hayk', 'Aunt Gayane', 'Cousin Mari', 'Uncle Aram']
const recipe = [
  ['Garlic', 'Just enough garlic to wake up the whole minibus.', 'Crush the garlic', 0.63, 0.16, 2.25],
  ['Dry lavash', 'Tear the lavash before it goes soggy.', 'Tear it', 0.38, 0.14, 2.72],
  ['Fresh lavash', 'Scoop a mouthful before the broth slips through.', 'Scoop', 0.77, 0.13, 3.19],
]
export function tableStory(id, random = Math.random) {
  const family = id === 'family'
  let step = 0,
    misses = 0,
    reply = '',
    age = 0,
    beat = 0,
    recall = 0,
    lock = 0
  const orders = [1, 2, 0, 3, 4, 5].map((seat) => ({ seat, dish: Math.floor(random() * 3) }))
  const count = family ? 6 : 3
  // Listen to one request, then two, then three. Replays repeat the same
  // remaining requests, so a missed order never forces a restart.
  const waveEnd = () => (step < 1 ? 1 : step < 3 ? 3 : 6)
  const listen = () => {
    recall = (waveEnd() - step) * 1.55
  }
  if (family) listen()
  function target() {
    return recipe[step].slice(3, 5)
  }
  function tick(dt) {
    if (step === count) return false
    lock = Math.max(0, lock - dt)
    age += dt
    if (family) {
      const was = Math.ceil(recall / 1.55)
      recall = Math.max(0, recall - dt)
      return was !== Math.ceil(recall / 1.55)
    }
    beat = 0.5 - 0.5 * Math.cos(age * recipe[step][5])
    return false
  }
  return {
    tick,
    get step() {
      return step
    },
    get beat() {
      return beat
    },
    get count() {
      return count
    },
    get complete() {
      return step === count
    },
    get stars() {
      return step < count ? 0 : misses === 0 ? 3 : misses < 3 ? 2 : 1
    },
    get order() {
      return orders[step]
    },
    get view() {
      if (this.complete)
        return {
          who:
            '★'.repeat(this.stars) + '☆'.repeat(3 - this.stars) + '   ·   ' + (family ? 'Kond' : 'Lake Kari'),
          line: family
            ? '“You’ve fed everyone. Now sit down, you look hungry!”'
            : '“One more bowl? We have another six litres.”',
          reply:
            misses === 0
              ? 'Perfect run  ·  Ապրես'
              : (misses === 1 ? 'One second chance' : misses + ' second chances') +
                '   ·   Try again for three stars',
          options: ['Back to Yerevan', 'Play again'],
        }
      if (family) {
        const next = orders[step]
        if (recall) {
          const showing = waveEnd() - Math.ceil(recall / 1.55),
            q = orders[showing]
          return {
            who: 'Listen   ·   ' + (showing + 1) + ' of ' + waveEnd(),
            seat: q.seat,
            line: guests[q.seat] + '   “' + dishes[q.dish] + ', please!”',
            reply: 'Remember the dishes in order.',
            options: [],
          }
        }
        return {
          who: 'Your turn',
          seat: next.seat,
          line: 'What did ' + guests[next.seat] + ' ask for?',
          reply: reply || 'Pass the dishes in order. R to hear the requests again.',
          options: dishes,
        }
      }
      const [who, line, label] = recipe[step]
      return {
        who,
        line,
        options: [label],
        reply: reply || 'Press E when the white marker hits gold.',
        timed: true,
        target: target(),
      }
    },
    repeat() {
      if (!family || recall || this.complete) return false
      misses++
      reply = ''
      listen()
      return true
    },
    choose(i, value = beat) {
      if (this.complete || lock > 0 || !Number.isInteger(i) || i < 0 || i >= this.view.options.length)
        return false
      if (family) {
        if (i !== orders[step].dish) {
          misses++
          reply = '“That’s for someone else, jan!”   ·   R to listen again'
          return false
        }
        const end = waveEnd()
        step++
        reply = ''
        if (step === end && !this.complete) listen()
        return true
      }
      const [centre, radius] = target()
      lock = 0.32
      if (Math.abs(value - centre) > radius) {
        misses++
        reply = value < centre ? 'Too soon! Wait for gold.' : 'You went past it. Catch it on the way back.'
        return false
      }
      step++
      reply = 'Perfect!   ·   Catch the next gold zone.'
      age = 0
      beat = 0
      return true
    },
  }
}
