// Scale against the actual drawing buffer ceiling, including Retina and
// large displays where changing the DPR cap alone might do nothing.
export function pixelRatio(width, height, dpr, smooth, scale, phone = false) {
  const max = Math.min(
    dpr,
    smooth ? 1 : phone ? 1.15 : 1.5,
    Math.sqrt((smooth ? 1050000 : 3100000) / Math.max(1, width * height)),
  )
  return max * scale
}

export function frameBudget(saved, phone = false) {
  // A healthy capped phone delivers 30 fps. Applying the desktop thresholds
  // would repeatedly shrink the picture even when every frame was on time.
  const slow = phone ? 25 : 44
  const fast = phone ? 29 : 56
  const modes = ['Auto', 'Smooth', 'Sharp']
  let mode = modes.includes(saved) ? saved : 'Auto',
    level = 0,
    frames = 0,
    elapsed = 0,
    stable = 0,
    // Windows of good speed before a finer picture is tried, and how long the last try went well.
    patience = 4,
    held = Infinity,
    stalled = false
  function reset() {
    frames = elapsed = stable = 0
    stalled = false
  }
  return {
    get mode() {
      return mode
    },
    get scale() {
      return [1, 0.87, 0.76, 0.67][level]
    },
    cycle() {
      mode = modes[(modes.indexOf(mode) + 1) % modes.length]
      level = 0
      patience = 4
      held = Infinity
      reset()
    },
    reset,
    sample(ms) {
      // Use actual frame time, not the simulation's clamped time step.
      // Isolated stalls (a tab switch, teleport or shader compilation)
      // shouldn't lower resolution for a whole visit.
      if (mode === 'Sharp' || ms <= 0) return false
      const consecutiveStall = stalled && ms > 250
      stalled = ms > 250
      if (stalled && !consecutiveStall) return false
      frames++
      elapsed += Math.min(ms, 100)
      if (elapsed < 2500) return false
      const rate = (1000 * frames) / elapsed
      elapsed = frames = 0
      stable = rate > fast ? stable + 1 : 0
      if (++held === 24) patience = 4
      if (rate < slow && level < 3) {
        // The finer picture was too much: try it less often, or the city keeps changing.
        if (held < 24) patience = Math.min(32, patience * 2)
        held = Infinity
        level++
        return true
      }
      if (stable >= patience && level > 0) {
        level--
        held = stable = 0
        return true
      }
      return false
    },
  }
}
