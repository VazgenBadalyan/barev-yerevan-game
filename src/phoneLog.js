// What a phone notes about itself while the city is open. When the browser closes the
// page, the next one tells what was going on, see watchOpening() in counting.js. Visits
// that end well say the same, so the two can be compared. It says how far somebody
// moved, never where they were.
export function phoneLog({ renderer, going, arrivals, tidied, half }) {
  let moved = 0,
    before = null
  return () => {
    const { driving, x, z } = going(),
      step = before ? Math.hypot(x - before.x, z - before.z) : 0
    // A jump to another place is not a walk.
    if (step < 120) moved += step
    before = { x, z }
    const { memory, programs } = renderer.info
    return {
      doing: driving ? 'driving' : 'walking',
      moved: Math.round(moved),
      shapes: memory.geometries,
      pictures: memory.textures,
      programs: programs?.length ?? 0,
      // How fine the picture is: a slow phone gets a coarser one, which also takes less room.
      fine: Math.round((renderer.getPixelRatio?.() ?? 0) * 100) / 100,
      places: arrivals.count,
      tidied: tidied.asked,
      refused: tidied.refused,
      held: tidied.held,
      // Which half of the trial, see drawTrial.js.
      ...(half ? { half } : {}),
    }
  }
}
