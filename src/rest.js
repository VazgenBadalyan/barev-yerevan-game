// A phone has a much smaller sustained power budget. Use one simulation step
// per picture, always within the game's 55 ms limit at the target rates.
export function restful(start = 0, phone = false) {
  const quiet = phone ? 5000 : 3 * 60 * 1000
  let touched = start,
    drawn = start,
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
      resting = !focused || now - touched > quiet
      if (phone) {
        // Keep deadlines on the same refresh cycle despite small timestamp
        // jitter. Never chase missed frames with a burst after a long stall.
        const period = 1000 / (resting ? 20 : 30)
        if (wasResting && !resting) next = now
        if (now + 1 < next) return true
        if (now - next > period * 0.45) next = now
        next += period
      } else if (resting && now - drawn < 48) return true
      drawn = now
      return false
    },
  }
}
