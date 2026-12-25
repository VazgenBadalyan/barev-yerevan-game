// A phone has a much smaller sustained power budget. Use one simulation step
// per picture, always within the game's 55 ms limit at the target rates.
export function restful(start = 0, phone = false) {
  const quiet = phone ? 5000 : 15000
  let touched = start,
    unfocusedSince = null,
    suspended = false,
    resting = false,
    next = 0
  return {
    touch(now) {
      touched = now
    },
    get resting() {
      return resting
    },
    get suspended() {
      return suspended
    },
    skip(now, focused, busy, sharp = false) {
      if (busy) touched = now
      const wasResting = resting || suspended
      unfocusedSince = focused ? null : (unfocusedSince ?? now)
      suspended = unfocusedSince !== null && now - unfocusedSince >= 4000
      resting = !focused || (!sharp && now - touched > quiet)
      if (suspended) return true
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
