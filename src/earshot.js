// A message opens by itself this close, and stays open a little further.
export const reach = 5.5,
  earshot = 11,
  tail = 15,
  // One the player asked for waits for them a little longer.
  patience = 26

// Whether a message may speak from here. One that was clicked does so from any
// distance while its place is on the screen: the player stays where they are.
export const hears = (walk, { asked, open, seen }) =>
  asked ? walk <= patience || seen : walk <= (open ? tail : earshot)

// A nearby message can stay in earshot even behind the camera. When opening
// one from the album, anchor it to the player if its pin is out of view.
export function openOverPlayer({ here, pos }, camera) {
  if (!here) return true
  const { x, y, z } = pos.clone().project(camera)
  return !(z >= 0 && z < 1 && Math.abs(x) <= 1 && Math.abs(y) <= 1)
}

// A message speaks when the player walks up to it. One that already hangs around the
// player when the game first sees it, after loading above all, only shows its icon:
// until they come right up to it, walk away and return, or ask for it by a tap.
export function quietMessages() {
  const met = new Set(),
    quiet = new Map()
  return (id, walk, asked) => {
    if (!met.has(id)) {
      met.add(id)
      if (walk <= earshot) quiet.set(id, Math.min(reach, walk - 2))
    }
    if (!quiet.has(id)) return false
    if (!asked && walk <= tail && walk >= quiet.get(id)) return true
    quiet.delete(id)
    return false
  }
}
