import { centre } from './republicPlan.js'

// The city starts in winter. Whoever has chosen summer finds summer again.
const key = 'yerevan.season.v2'
export function initialSeason() {
  try {
    return localStorage.getItem(key) === 'summer' ? 0 : 1
  } catch {
    return 1
  }
}

// One uniform for the ground and vegetation. Toggling it doesn't recompile the city.
export const winter = { value: initialSeason() }
export const skirt = 8.6
export const crown = 32
export const treeActive = { value: winter.value }

// The fair, the rink and the figures ask to be told, see winterPlan.js.
const listeners = []
export const onSeason = (f) => listeners.push(f)

// A summer mission in winter only borrows the season and does not keep it.
export function changeSeason(p, selected = 1 - winter.value, keep = true) {
  if (selected === winter.value) return
  winter.value = selected
  for (const f of listeners) f(p)
  // Switching while standing or parked on the oval must leave a way out.
  treeActive.value = winter.value && !atBase(p) ? 1 : 0
  if (!keep) return
  try {
    localStorage.setItem(key, winter.value ? 'winter' : 'summer')
  } catch {}
}

function atBase(p) {
  return (p.x - centre.x) ** 2 + (p.z - centre.z) ** 2 < (skirt + 3) ** 2
}

// The fountains of the city are switched off for the winter. For jets that are always on.
export function inSummer(o) {
  const show = () => { o.visible = !winter.value }
  onSeason(show)
  show()
  return o
}

export function updateSeason(p) {
  if (winter.value && !treeActive.value && !atBase(p)) treeActive.value = 1
}

export function treeContact(x, z, r, y = 0) {
  if (!treeActive.value || y < -1 || y > crown + 2) return null
  const dx = x - centre.x,
    dz = z - centre.z
  if (Math.abs(dx) > skirt + r || Math.abs(dz) > skirt + r) return null
  const radius = skirt * (1 - Math.max(0, y - 2) / crown)
  const d = Math.hypot(dx, dz)
  if (d >= radius + r) return null
  if (!d) return { x: 0, z: 0.001 }
  const k = Math.max(0.001, d - radius) / d
  return { x: dx * k, z: dz * k }
}
