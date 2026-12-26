// The least time between two pictures on a computer, in ms: while playing, when
// nobody has touched anything for a while, and next to another window. A screen
// can only change at its own refreshes, so a least time shows every picture for
// the same number of them. Aiming for exactly 60 a second would stutter on a
// 144 Hz screen and drop to 38 on a 75 Hz one.
const playing = 9.5 // 60 on 60 and 120 Hz, 72 on 144 Hz, every refresh from 75 to 100 Hz
const calm = 26 // about 30
const away = 38 // 20 to 25, always within the game's 55 ms step

// A phone has a much smaller sustained power budget. Use one simulation step
// per picture, always within the game's 55 ms limit at the target rates.
export function restful(start = 0, phone = false) {
  const quiet = phone ? 5000 : 60000
  let touched = start,
    drawn = -Infinity,
    resting = false,
    next = 0
  return {
    touch(now) {
      touched = now
    },
    get resting() {
      return resting
    },
    skip(now, focused, busy) {
      if (busy) touched = now
      const wasResting = resting
      // Next to another window the city goes on, only with fewer pictures.
      resting = !focused || now - touched > quiet
      if (phone) {
        // Keep deadlines on the same refresh cycle despite small timestamp
        // jitter. Never chase missed frames with a burst after a long stall.
        const period = 1000 / (resting ? 20 : 30)
        if (wasResting && !resting) next = now
        if (now + 1 < next) return true
        if (now - next > period * 0.45) next = now
        next += period
      } else {
        if (now - drawn < (!focused ? away : resting ? calm : playing)) return true
        drawn = now
      }
      return false
    },
  }
}
