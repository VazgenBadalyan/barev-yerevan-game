// A phone sometimes has to open the city anew in the middle of a walk, see
// lostPicture.js. The player then goes on where they stood, not from the start.
const key = 'yerevan.spot',
  soon = 5 * 60e3

export function keepSpot(spot, page = window, now = Date.now()) {
  try {
    page.sessionStorage.setItem(key, JSON.stringify({ ...spot, kept: now }))
  } catch {}
}
// Only a look: the loading screen asks before the game does.
export function waitingSpot(page = window, now = Date.now()) {
  try {
    const spot = JSON.parse(page.sessionStorage.getItem(key))
    const age = now - spot.kept
    return Number.isFinite(spot.x) && Number.isFinite(spot.z) && age >= 0 && age < soon ? spot : null
  } catch {
    return null
  }
}
export function keptSpot(page = window, now = Date.now()) {
  const spot = waitingSpot(page, now)
  try {
    page.sessionStorage.removeItem(key)
  } catch {}
  return spot
}
