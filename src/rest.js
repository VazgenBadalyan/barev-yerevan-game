// A game left open in another window, or untouched for a few minutes, does not
// need to redraw the city 60 or 120 times a second. It keeps running at 20
// pictures a second, which leaves the computer cool and free for other work.
// The first touch, key or click brings back full speed at once.
const quiet = 3 * 60 * 1000
const gap = 48

export function restful(start = 0) {
  let touched = start,
    drawn = start,
    resting = false
  return {
    touch(now) {
      touched = now
    },
    get resting() {
      return resting
    },
    // True when this picture can be skipped.
    skip(now, focused, busy) {
      if (busy) touched = now
      resting = !focused || now - touched > quiet
      if (resting && now - drawn < gap) return true
      drawn = now
      return false
    },
  }
}
