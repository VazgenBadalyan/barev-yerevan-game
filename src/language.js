// The language row at the top of the pause screen.
import { firstLanguage, keepLanguage, loadLanguage, speak } from './words.js'
import { tally } from './counting.js'
import './language.css'

const names = { en: 'English', hy: 'Հայերեն', ru: 'Русский' }
const offered = import.meta.env.LANGUAGES
const file = (path) => window.bundleFiles?.[path] || './' + path
let current = 'en',
  lines = null,
  official = []
// Every street has an official Armenian name in the map data.
export function streetWords(names) {
  official = names
  if (current === 'hy') for (const [en, hy] of names) if (en && hy) lines[en] ??= hy
}

async function change(lang) {
  lines = lang === 'en' ? null : await loadLanguage(lang, file)
  current = document.documentElement.lang = lang
  streetWords(official)
  speak(document.body, lines, import.meta.env.DEV ? (line) => (window.missedWords ??= new Set()).add(line) : undefined)
}
// Follows the browser on a first visit. Without its file the game stays in English.
export function startLanguage() {
  const lang = firstLanguage(offered)
  return lang === 'en' ? undefined : change(lang).catch(() => {})
}

export const languageRow = () =>
  offered.length
    ? `<div class="languages" role="group" aria-label="Language" translate="no">${['en', ...offered]
        .map((lang) => `<button data-lang="${lang}" lang="${lang}" aria-pressed="${lang === current}">${names[lang]}</button>`)
        .join('')}</div>`
    : ''
export function languageButtons(panel) {
  const buttons = panel.querySelectorAll('[data-lang]')
  for (const button of buttons)
    button.onclick = async () => {
      try {
        await change(button.dataset.lang)
      } catch {
        return
      }
      keepLanguage(current)
      tally('language chosen', { language: current })
      for (const q of buttons) q.setAttribute('aria-pressed', q.dataset.lang === current)
    }
}
