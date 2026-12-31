// What people write on the big screen on Republic Square: a whole message in their own
// words. These ten lines are only a start. Pressing one puts it into the field.
import { tidy } from './wishLink.js'

export const wishes = [
  { key: 'newyear', sky: 'night', en: 'Happy New Year,', hy: 'Շնորհավոր Նոր տարի,', ru: 'С Новым годом,' },
  { key: 'love', sky: 'rose', en: 'I love you,', hy: 'Սիրում եմ քեզ,', ru: 'Я люблю тебя,' },
  { key: 'miss', sky: 'rose', en: 'I miss you so much,', hy: 'Շատ եմ կարոտել քեզ,', ru: 'Очень скучаю по тебе,' },
  { key: 'waits', sky: 'dawn', en: 'Yerevan is waiting for you,', hy: 'Երևանը քեզ սպասում է,', ru: 'Ереван ждёт тебя,' },
  { key: 'thanks', sky: 'gold', en: 'Thank you for everything,', hy: 'Շնորհակալ եմ ամեն ինչի համար,', ru: 'Спасибо тебе за всё,' },
  { key: 'dreams', sky: 'gold', en: 'May all your dreams come true,', hy: 'Թող բոլոր երազանքներդ իրականանան,', ru: 'Пусть сбудутся все твои мечты,' },
  { key: 'birthday', sky: 'gold', en: 'Happy birthday,', hy: 'Ծնունդդ շնորհավոր,', ru: 'С днём рождения,' },
  { key: 'marry', sky: 'rose', end: { en: '?' }, en: 'Will you marry me,', hy: 'Կամուսնանա՞ս ինձ հետ,', ru: 'Давай поженимся,' },
  { key: 'late', sky: 'night', en: 'You’re late again,', hy: 'Էլի ուշանում ես,', ru: 'Ты опять опаздываешь,' },
  { key: 'barev', sky: 'dawn', en: 'Barev,', hy: 'Բարև՛,', ru: 'Барев,' },
]
export const languages = ['en', 'hy', 'ru']
export const wishOf = (key) => wishes.find((q) => q.key === key)
export const skies = ['night', 'rose', 'gold', 'dawn']
export const textSize = 80

const long = (text) => Array.from(text).length
// Two ways to write the same: capitals, е for ё, եվ for և, and Armenian marks left out.
export const plain = (text) => text.replace(/[’‘`´]/g, "'").replace(/[՛՞՜]/g, '').toLowerCase().replace(/ё/g, 'е').replace(/եւ|եվ/g, 'և')
const starts = wishes
  .flatMap(({ key, sky, end, ...q }) => languages.map((lang) => ({ key, sky, lang, end: end?.[lang] || '', bare: q[lang].slice(0, -1) })))
  .sort((a, b) => b.bare.length - a.bare.length)

// A message as it goes up. A comma at the end was waiting for a name that never came.
export function readText(value) {
  const line = tidy(value, textSize)
    .replace(/(\p{M}{2})\p{M}+/gu, '$1')
    .replace(/^[\s,]+/, '')
    .replace(/[\s,\u200d]+([?!.…]*)$/u, '$1')
  return long(line) > 1 && /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(line) ? line : ''
}
// Which of the ten lines a message begins with, and what follows its comma. loose: also
// without a comma, so "I love you so much" begins with "I love you" too.
export function startOf(text, loose = false) {
  for (const q of starts) {
    // With or without its marks the line can be a little longer or shorter here.
    let n = q.bare.length + 4
    while (n > q.bare.length - 4 && plain(text.slice(0, n)) !== plain(q.bare)) n--
    if (n === q.bare.length - 4) continue
    const rest = text.slice(n)
    if (/^[\s,?!.…]*$/u.test(rest)) return { ...q, rest: '' }
    if (/^\s*,/.test(rest) || (loose && /^\s/.test(rest))) return { ...q, rest: rest.replace(/^\s*,?\s*/, '') }
  }
  return null
}
export const begin = (key, lang, rest = '') => wishOf(key)[lang] + ' ' + rest
// The language of a message, by its letters. Latin ones say nothing about it.
export const languageOf = (text, game = 'en') =>
  /\p{Script=Armenian}/u.test(text) ? 'hy' : /\p{Script=Cyrillic}/u.test(text) ? 'ru' : languages.includes(game) ? game : 'en'

// What the screen shows: a small line above, when there is one, and the big gold words.
// "Happy New Year, Ani" has the name in gold, and so has "Mama, I love you" its end.
export function wordsOf({ text, sky }) {
  const q = startOf(text)
  let top = '',
    big = text
  if (q?.rest) [top, big] = [text.slice(0, text.length - q.rest.length).trim(), q.rest]
  else if (!q) {
    const parts = text.split(/,\s+/)
    if (parts.length === 2 && long(parts[0]) <= 40 && long(parts[1]) > 1 && long(parts[1]) <= 18) [top, big] = [parts[0] + ',', parts[1]]
  }
  if (top) big = big.replace(/^\p{Ll}/u, (c) => (c.toUpperCase().length === c.length ? c.toUpperCase() : c))
  if (q?.end && !/[?!.…]$/u.test(big)) big += q.end
  return { sky: q?.sky ?? (skies.includes(sky) ? sky : skies[0]), top, big }
}
// Breaks the big words into the lines that let them be biggest. width(word) is for letters
// of size one. Another line has to be worth it, so a name never breaks without a reason.
export function linesOf(big, { width, room, tall, most, lead = 1.16 }) {
  const words = big.split(' '),
    wide = words.map(width),
    gap = width(' ')
  const run = (a, b) => wide.slice(a, b).reduce((sum, w) => sum + w + gap, -gap)
  // The breaks that leave the widest line as short as it can be.
  const split = (from, n) => {
    if (n === 1) return { at: [], widest: run(from, words.length) }
    let best = null
    for (let i = from + 1; i <= words.length - n + 1; i++) {
      const rest = split(i, n - 1),
        widest = Math.max(run(from, i), rest.widest)
      if (!best || widest < best.widest) best = { at: [i, ...rest.at], widest }
    }
    return best
  }
  let best = null
  for (let n = 1; n <= Math.min(3, words.length); n++) {
    const { at, widest } = split(0, n),
      // Several lines keep a little air above and below.
      size = Math.min(most, room / widest, tall / (n * lead + (n > 1 ? 0.2 : 0)))
    if (!best || size > best.size * 1.15) best = { size, lines: [0, ...at].map((a, i) => words.slice(a, at[i]).join(' ')) }
  }
  return best
}
// Between the messages the screen says that there is room for yours.
const invitation = {
  en: ['Here could be', 'Your words'],
  hy: ['Այստեղ կարող է լինել', 'Քո գրառումը'],
  ru: ['Здесь могут быть', 'Твои слова'],
}
export const invite = (lang) => ({ sky: 'night', top: (invitation[lang] ?? invitation.en)[0], big: (invitation[lang] ?? invitation.en)[1] })
