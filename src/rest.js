// A phone has a much smaller sustained power budget. Use one simulation step
// per picture, always within the game's 55 ms limit at the target rates.
export function restful(start = 0, phone = false) {
  const quiet = phone ? 5000 : 15000
  let touched = start,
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
      // Keep deadlines aligned across refresh rates, with no catch-up burst.
      const period = 1000 / (!focused || (phone && resting) ? 20 : phone || resting ? 30 : 60)
      if (wasResting && !resting) next = now
      if (now + 1 < next) return true
      if (now - next > period * 0.45) next = now
      next += period
      return false
    },
  }
}
