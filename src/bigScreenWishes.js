// What people can wish on the big screen on Republic Square, one line above the name. The
// server knows a wish by its key, so a key never changes and never gets another meaning.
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
export const nameSize = 16

// One first name, or two: Ani, Анна-Мария, Հովհաննես, Mary Ann. No numbers, signs or links.
export function tidyName(value) {
  const line = String(value ?? '')
    .normalize('NFC')
    .replace(/[՚’‘`´]/g, "'")
    .replace(/[^\p{L}\p{M}' -]/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/^[' -]+/, '')
  return Array.from(line).slice(0, nameSize).join('')
}
export const readName = (value) => {
  let name = tidyName(value).replace(/[' -]+$/, '')
  if (Array.from(name).length < 2) return ''
  // Somebody typed it with Caps Lock on.
  if (name.length > 3 && name === name.toUpperCase()) name = name.toLowerCase()
  return name.replace(/(^|[ -])(\p{Ll})/gu, (_, gap, letter) => gap + letter.toUpperCase())
}
// An Armenian name gets an Armenian wish, whatever language the game speaks.
export const languageOf = (name, game = 'en') =>
  /\p{Script=Armenian}/u.test(name) ? 'hy' : /\p{Script=Cyrillic}/u.test(name) ? 'ru' : languages.includes(game) ? game : 'en'

// The two lines on the screen.
export function wordsOf({ wish, name, lang }) {
  const q = wishOf(wish)
  return { sky: q.sky, top: q[lang], name: name + (q.end?.[lang] || '') }
}
// When nobody has put a name there yet, and between the names.
export const invitation = { en: 'Here could be', hy: 'Այստեղ կարող է լինել', ru: 'Здесь может быть' }
