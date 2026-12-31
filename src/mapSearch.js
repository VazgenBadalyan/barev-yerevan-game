import { key } from './address.js'
import { say } from './words.js'

// The names below the search field of the map. The list of the browser itself is missing
// in some browsers and inside other apps, so the game draws its own.
export const alsoOffer = new Set() // places past the edge of the map
const most = 24

const plain = (text) => text.toLowerCase().replace(/[’'"“”«»]/g, '').trim()
// The street is "Կոմիտասի", and people type "Կոմիտաս 15": the number of a house whose
// street begins as typed and goes on with an ending at most.
export function houseNumber(typed) {
  const [, street, number] = /^([^\d]*[ա-և][^\d]*)(\d.*)$/.exec(key(typed)) || []
  return { number, of: (k) => (street?.length > 1 && k.startsWith(street) ? k.slice(street.length).replace(/^[ա-և]{1,2}(?=\d)/, '') : '') }
}
// Best first: names that begin like this, then names with a word that does, then the rest.
// A place with several names comes once, with the name that fits.
export function searchNames(typed, { places, streets, houses = new Map(), shops = new Map(), translate = say }) {
  const raw = plain(typed), short = key(raw)
  if (!raw) return []
  const found = new Map(), whose = new Map()
  function offer(name, target, order) {
    const old = found.get(target)
    if (old && old.order <= order) return
    // The same words for two places lead to the same one, so they stand there once.
    const words = plain(name)
    if (whose.has(words) && whose.get(words) !== target) return
    if (old) whose.delete(plain(old.name))
    whose.set(words, target)
    found.set(target, { name, order })
  }
  const inside = (name, group) => {
    const text = plain(name)
    if (text.startsWith(raw) || (short.length > 1 && key(text).startsWith(short))) return group
    if (raw.length < 2) return 0
    // Mount Aragats comes before every house of Aragats Street, a shop does not.
    if (text.includes(' ' + raw) || text.includes('-' + raw)) return group < 3 ? 2 + group / 10 : group + 4
    return text.includes(raw) ? group + 8 : 0
  }
  for (const [list, group] of [[streets, 1], [places, 2], [shops, 4]])
    for (const [name, target] of list) {
      const order = inside(name, group)
      if (order) offer(name, target, order)
      // Somebody who plays in Russian types the Russian name.
      const own = /^[\x20-\x7e]*$/.test(raw) ? name : translate(name)
      if (own !== name && inside(own, group)) offer(name, target, inside(own, group))
    }
  if (short.length > 1) {
    const armenian = /[ա-և]/.test(raw)
    const house = houseNumber(raw)
    const fits = (k) => k.startsWith(short) || (house.number && house.of(k).startsWith(house.number))
    let n = 0
    for (const [k, entry] of houses) {
      if (!fits(k) || found.has(entry)) continue
      // With a number the houses are what somebody looks for.
      offer((armenian && entry.hy) || entry.name, entry, /\d/.test(raw) ? 0 : 3)
      if (++n === 60) break
    }
  }
  const tidy = new Intl.Collator('en', { numeric: true })
  return [...found.values()].sort((a, b) => a.order - b.order || tidy.compare(a.name, b.name)).slice(0, most).map((q) => q.name)
}

// The list itself. names(typed) says what to offer, pick() is called with the name in the field.
export function dropdown(input, list, names, pick) {
  let active = -1, picked = false
  const rows = () => [...list.children]
  function mark(n) {
    active = n
    rows().forEach((row, i) => row.setAttribute('aria-selected', i === n))
    const row = list.children[n]
    if (row) {
      input.setAttribute('aria-activedescendant', row.id)
      row.scrollIntoView({ block: 'nearest' })
    } else input.removeAttribute('aria-activedescendant')
  }
  function show(found) {
    list.replaceChildren(
      ...found.map((name, i) => {
        const row = document.createElement('li')
        row.id = 'road' + i
        row.setAttribute('role', 'option')
        row.dataset.name = name
        const shown = say(name)
        row.textContent = shown
        // In another language the name on the street signs stands beside it.
        if (shown !== name) {
          const sign = document.createElement('small')
          sign.textContent = name
          row.append(sign)
        }
        return row
      }),
    )
    list.hidden = !found.length
    list.scrollTop = 0
    input.setAttribute('aria-expanded', !!found.length)
    mark(-1)
  }
  // A late address page cannot reopen a dismissed list, replace a newer
  // search or move the keyboard highlight to a different destination.
  let revision = 0
  function suggest() {
    const current = ++revision
    const typed = input.value
    const update = found => {
      if (revision !== current || input.value !== typed) return
      const selected = list.children[active]?.dataset.name
      show(found)
      if (selected) mark(found.indexOf(selected))
    }
    show(names(typed, update))
  }
  function close() {
    revision++
    show([])
  }
  function take(name) {
    input.value = name
    picked = true
    // Others listen to the field as well, Mount Aragats for one, and may take it from here.
    input.dispatchEvent(new Event('input', { bubbles: true }))
    picked = false
    close()
  }
  input.addEventListener('input', () => (picked ? pick() : suggest()))
  input.addEventListener('focus', () => input.value && suggest())
  input.addEventListener('blur', close)
  // A press on the list leaves the field where it is, or the list would be gone before the click.
  list.addEventListener('mousedown', (e) => e.preventDefault())
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[role=option]')
    if (row) take(row.dataset.name)
  })
  return {
    close,
    // Answers whether the key was for the list.
    key(e) {
      if (list.hidden || e.isComposing) return false
      const count = list.children.length
      if (e.key === 'ArrowDown') mark((active + 1) % count)
      else if (e.key === 'ArrowUp') mark((active <= 0 ? count : active) - 1)
      else if (e.key === 'Enter' && active >= 0) take(list.children[active].dataset.name)
      else if (e.key === 'Escape') close()
      else return false
      e.preventDefault()
      return true
    },
  }
}
