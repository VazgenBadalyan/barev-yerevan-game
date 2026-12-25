// Scale against the actual drawing buffer ceiling, including Retina and
// large displays where changing the DPR cap alone might do nothing.
export function pixelRatio(width, height, dpr, smooth, scale, phone = false, sharp = false) {
  const pixelLimit = smooth ? 1050000 : sharp ? 3100000 : 2073600
  const max = Math.min(
    dpr,
    smooth ? 1 : phone ? 1.15 : 1.5,
    Math.sqrt(pixelLimit / Math.max(1, width * height)),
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
      if (rate < slow && level < 3) {
        level++
        return true
      }
      if (stable >= 4 && level > 0) {
        level--
        stable = 0
        return true
      }
      return false
    },
  }
}
