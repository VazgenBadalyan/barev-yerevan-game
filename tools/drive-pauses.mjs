// Both the runner and the reader accept hyphenated district names.
export const driveSpeed = variant => variant === 'quick' || variant.endsWith('-fast') ? 148 : 34

// Replay position follows elapsed animation time, including time lost to
// stalls. Polls are recorded only when the region counter changes.
export function drivePauses(trip, speed, samples) {
  const {name, intervals, coverage, end} = trip
  const duration = intervals.reduce((sum, ms) => sum + ms, 0)
  // Older runs took the clock reading after collecting end-of-leg statistics.
  // Treat this as an estimate even on an otherwise idle browser.
  const start = end.time - duration
  const changes = coverage?.slice(1)
  const pauses = []
  let elapsed = 0
  for (const [frame, ms] of intervals.entries()) {
    if (ms > 100) {
      const time = start + elapsed
      // inspect() runs after frames 0, 15, 30, ..., and once at the end.
      // A changed counter at the next poll only narrows the switch to this
      // window. It says nothing about which frame did the work.
      const poll = Math.min(intervals.length, Math.ceil(frame / 15) * 15)
      const change = changes?.find(row => row.frame === poll)
      let gap = null
      for (let i = 1; i < samples.length; ++i) {
        const a = samples[i-1].time * 1000, b = samples[i].time * 1000
        if (a <= time + ms && b >= time) gap = Math.max(gap ?? 0, Math.round(b - a))
      }
      pauses.push({
        route: name, frame, ms, metres: +(elapsed * speed / 1000).toFixed(1),
        approximateUTC: new Date(time).toISOString(), sampleGapMs: gap,
        pollFrame: coverage?.length ? poll : null,
        regionChangedInWindow: coverage?.length ? !!change : null,
      })
    }
    elapsed += ms
  }
  return pauses
}
