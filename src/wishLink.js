// A wish and its spot, checked the same way in a link, in this browser and on
// the server. In a link the words sit after the #, which browsers do not send
// to the web host.
export const nameLimit = 40
export const placeLimit = 40
export const wishLimit = 120
export const commentLimit = 100

// Links can be edited by anyone, so the city is asked whether it has the same words
// before they show (`same` in cityWishes.js). Drop control and text-direction characters,
// keep emoji joiners, and count whole characters.
export function tidy(value, limit) {
  const line = String(value ?? '')
    .normalize('NFC')
    .replace(/[^\P{C}\u200d]|\s/gu, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()
  return Array.from(line).slice(0, limit).join('').trim()
}
export const tidyWish = (q) => ({
  wish: tidy(q?.wish, wishLimit),
  name: tidy(q?.name, nameLimit),
  place: tidy(q?.place, placeLimit),
})
export const tidyComment = (q) => ({ words: tidy(q?.words, commentLimit), name: tidy(q?.name, nameLimit) })
// The server names every wish. The mark keeps these apart from story cards.
// The first ones came with the game and have a short number.
export const wishId = (value) => (/^(w_[0-9a-z]{10}|first-\d{1,3})$/.test(value) ? value : '')
export const commentId = (value) => (/^c_[0-9a-z]{10}$/.test(value) ? value : '')

const degrees = (a) => Math.round((Math.atan2(Math.sin(a), Math.cos(a)) * 1800) / Math.PI) / 10
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const tenth = (v) => Math.round(v * 10) / 10

// [x, z, turn°, tilt°], and a height for places above the street.
export function packSpot(spot) {
  const at = [tenth(spot.x), tenth(spot.z), degrees(spot.yaw), degrees(spot.pitch)]
  if (Number.isFinite(spot.y)) at.push(tenth(spot.y))
  return at
}
export function readSpot(at) {
  if (!Array.isArray(at) || at.length < 4 || at.length > 5) return null
  if (!at.every((n) => /^-?\d{1,5}(\.\d{1,3})?$/.test(n))) return null
  const [x, z, yaw, pitch, y] = at.map(Number)
  const spot = { x, z, yaw: (yaw * Math.PI) / 180, pitch: clamp((pitch * Math.PI) / 180, -0.87, 0.72) }
  if (y !== undefined) spot.y = clamp(y, -20, 300)
  return spot
}

// Armenian letters grow sixfold in a normal link, which looks like junk in a
// chat. Here an Armenian or a basic Latin letter is one byte, a Cyrillic one two
// and anything else four.
export function packWords(text) {
  const bytes = []
  for (const letter of text) {
    const n = letter.codePointAt(0)
    if (n < 0x80) bytes.push(n)
    else if (n >= 0x530 && n < 0x590) bytes.push(n - 0x530 + 0x80)
    else if (n >= 0x400 && n < 0x500) bytes.push(0xe1, n - 0x400)
    else bytes.push(0xe0, n >> 16, (n >> 8) & 255, n & 255)
  }
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function readWords(packed) {
  if (!/^[\w-]{1,1600}$/.test(packed)) return ''
  let text = ''
  try {
    const raw = atob(packed.replace(/-/g, '+').replace(/_/g, '/'))
    const byte = (i) => raw.charCodeAt(i)
    for (let i = 0; i < raw.length; i++) {
      const n = byte(i)
      if (n < 0x80) text += raw[i]
      else if (n < 0xe0) text += String.fromCharCode(n - 0x80 + 0x530)
      else if (n === 0xe1) text += String.fromCharCode(0x400 + byte(++i))
      else text += String.fromCodePoint((byte(++i) << 16) | (byte(++i) << 8) | byte(++i))
    }
  } catch {
    // Somebody cut or changed the link. The spot still opens.
    return ''
  }
  return text
}

export function wishLink(href, { id, spot, ...q }) {
  const url = new URL(href)
  // The front page carries the link preview and forwards visitors to the game.
  url.pathname = url.pathname.replace(/\/play(?:\.html)?$/, '/')
  url.search = '?start=wish&at=' + packSpot(spot).join(',')
  const { wish, name, place } = tidyWish(q)
  url.hash = 'm=' + packWords([wish, place, name, wishId(id)].join('\n').trimEnd())
  return url.href
}

// The page of one message, ready for a chat or an address bar. Until the message has
// its yes only the link knows the words, so it carries them after the #.
export function messageLink(home, card, out) {
  const url = new URL('/m/' + wishId(card.id), home)
  if (!out) {
    const { searchParams, hash } = new URL(wishLink(home, card))
    url.hash = 'at=' + searchParams.get('at') + '&' + hash.slice(1)
  }
  return url.href
}

export function readWish(search, hash = '') {
  const query = new URLSearchParams(search)
  if (query.get('start') !== 'wish') return null
  // The drafts page spells its words out. Links between people are packed.
  const plain = new URLSearchParams(hash.replace(/^#/, ''))
  const [wish, place, name, id] = readWords(plain.get('m') || '').split('\n')
  const words = plain.has('m') ? { wish, place, name, id } : Object.fromEntries(plain)
  return { id: wishId(words.id), spot: readSpot((query.get('at') || '').split(',')), ...tidyWish(words) }
}

// Break on spaces. A single long word is allowed to shrink with the font.
export function wrap(measure, line, width) {
  const rows = []
  for (const word of line.split(' ')) {
    const last = rows.at(-1)
    if (last !== undefined && measure(last + ' ' + word) <= width) rows[rows.length - 1] = last + ' ' + word
    else rows.push(word)
  }
  return rows
}
