// The city's words in other languages. The game itself is written in English:
// this file looks up what appears on the page and shows the same line in the
// chosen language. A line without a translation stays in English, so new text
// never breaks anything. English players skip all of it. The front page uses
// this file too, so it imports nothing.
const spaces = /[\s\u00a0\u3000]+/g
export const tidyLine = (text) => text.replace(spaces, ' ').trim()
const numbers = /\d+(?:[.,:]\d+)*/g
// "{}" stands for a number, "{place}" for some words.
export const withoutNumbers = (line) => line.replace(numbers, '{}')
const escape = (text) => text.replace(/[.*+?^$()|[\]\\]/g, '\\$&')

export function translator(lines, missed) {
  const patterns = []
  for (const [en, to] of Object.entries(lines)) {
    if (!to || !/\{[a-z]+\}/.test(en)) continue
    const names = []
    const source = escape(en).replace(/\{([a-z]*)\}/g, (_, name) => {
      names.push(name)
      return name ? '(.{1,60}?)' : '(\\d+(?:[.,:]\\d+)*)'
    })
    patterns.push([new RegExp('^' + source + '$'), names, to])
  }
  const fill = (to, found) => {
    let next = 0
    return to.replace(/\{(\d*)\}/g, (_, at) => found[at ? at - 1 : next++] ?? '')
  }
  function whole(line) {
    if (lines[line]) return lines[line]
    const found = line.match(numbers)
    const plain = found && lines[withoutNumbers(line)]
    if (plain) return fill(plain, found)
    for (const [test, names, to] of patterns) {
      const match = line.match(test)
      if (!match) continue
      const digits = [],
        parts = {}
      names.forEach((name, i) => (name ? (parts[name] = part(match[i + 1]) ?? match[i + 1]) : digits.push(match[i + 1])))
      return fill(to.replace(/\{([a-z]+)\}/g, (all, name) => parts[name] ?? all), digits)
    }
  }
  // Arrows and stars around a line, and lines joined by a dot, need no line of their own.
  function part(line) {
    const exact = whole(line)
    if (exact) return exact
    const pieces = line.split(/( [·•/|] )/)
    if (pieces.length > 1) {
      let some = false
      const joined = pieces.map((q, i) => {
        const to = i % 2 ? undefined : part(q)
        if (to) some = true
        return to ?? q
      })
      return some ? joined.join('') : undefined
    }
    const [, before, middle, after] = line.match(/^([^\p{L}\p{N}“"'(]*)(.*?)((?: [^\p{L}\p{N}]+)?)$/u) || []
    if (middle && (before || after)) {
      const to = whole(middle)
      if (to) return before + to + after
      line = middle
    }
    if (/[A-Za-z]{2}/.test(line)) missed?.(withoutNumbers(line))
  }
  const cache = new Map()
  return (text) => {
    if (cache.has(text)) return cache.get(text)
    // "E   Talk to Ani": the key stays, the words change.
    const [, start, key = '', body, end] = text.match(/^([\s\u00a0\u3000]*)((?:[A-Z]|Esc|Space|Shift)[ \u00a0]{2,})?([^]*?)([\s\u00a0\u3000]*)$/)
    const to = body && part(tidyLine(body))
    const out = to ? start + key + to + end : undefined
    if (cache.size > 3000) cache.clear()
    cache.set(text, out)
    return out
  }
}

const attributes = ['aria-label', 'title', 'placeholder', 'alt']
// What people write themselves is marked translate="no" and is never touched.
const own = '[translate="no"],script,style,textarea,datalist'
export function watch(root, translate) {
  const doc = root.ownerDocument,
    texts = new WeakMap(),
    named = new WeakMap()
  function text(node) {
    const now = node.nodeValue
    if (texts.get(node)?.out === now || !/[A-Za-z]/.test(now)) return
    if (!node.parentElement || node.parentElement.closest(own)) return
    let out = translate(now)
    if (!out || out === now) return void texts.delete(node)
    // Browsers write a capital "և" the old way, "ԵՒ". Yerevan writes "ԵՎ".
    if (out.includes('և') && getComputedStyle(node.parentElement).textTransform === 'uppercase') out = out.replaceAll('և', 'եվ')
    texts.set(node, { en: now, out })
    node.nodeValue = out
  }
  function name(el, key) {
    const now = el.getAttribute(key)
    if (!now || !/[A-Za-z]/.test(now) || named.get(el)?.[key]?.out === now || el.closest('[translate="no"]')) return
    const out = translate(now)
    if (!out || out === now) return
    named.set(el, { ...named.get(el), [key]: { en: now, out } })
    el.setAttribute(key, out)
  }
  function each(node, onText, onName) {
    if (node.nodeType === 3) return onText(node)
    if (node.nodeType !== 1) return
    const walk = doc.createTreeWalker(node, 5)
    for (let q = node; q; q = walk.nextNode())
      if (q.nodeType === 3) onText(q)
      else for (const key of attributes) if (q.hasAttribute(key)) onName(q, key)
  }
  const observer = new MutationObserver((changes) => {
    for (const change of changes)
      if (change.type === 'childList') for (const node of change.addedNodes) each(node, text, name)
      else if (change.type === 'attributes') name(change.target, change.attributeName)
      else text(change.target)
  })
  each(root, text, name)
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes })
  const before = (node) => {
    const q = texts.get(node)
    return q && q.out === node.nodeValue ? q.en : node.nodeValue
  }
  return {
    english(el) {
      let all = ''
      const walk = doc.createTreeWalker(el, 4)
      while (walk.nextNode()) all += before(walk.currentNode)
      return all
    },
    stop() {
      observer.disconnect()
      each(
        root,
        (node) => (node.nodeValue = before(node)),
        (el, key) => {
          const q = named.get(el)?.[key]
          if (q && q.out === el.getAttribute(key)) el.setAttribute(key, q.en)
        },
      )
    },
  }
}

// One language at a time. Code that compares a line on the page with a new one
// asks for the English behind it.
let live = null
export const english = (el) => (live ? live.english(el) : el.textContent)
export function speak(root, lines, missed) {
  live?.stop()
  live = lines && watch(root, translator(lines, missed))
}

// Your own choice comes first, then the language of your browser.
const key = 'yerevan.lang'
export function firstLanguage(offered, { search = location.search, spoken = navigator.languages || [], store } = {}) {
  const known = (q) => (q === 'en' || offered.includes(q) ? q : '')
  const asked = known(new URLSearchParams(search).get('lang'))
  if (asked) return asked
  try {
    const kept = known((store ?? globalThis.localStorage).getItem(key))
    if (kept) return kept
  } catch {}
  return spoken.map((q) => known(q.slice(0, 2).toLowerCase())).find(Boolean) || 'en'
}
export function keepLanguage(lang, store) {
  try {
    ;(store ?? globalThis.localStorage).setItem(key, lang)
  } catch {}
}

// Letters the heading fonts do not have, under the name every style falls back
// to. The bold Armenian ones come with the page, so only lighter ones are added.
const letters = {
  hy: [['100 650', 'U+530-58F']],
  ru: [
    ['100 650', 'U+400-45F, U+2116'],
    ['700', 'U+400-45F, U+2116'],
  ],
}
const loaded = new Set()
export async function loadLanguage(lang, file = (path) => './' + path) {
  const answer = await fetch(file('words/' + lang + '.json'))
  if (!answer.ok) throw new Error('No words for ' + lang)
  const { parts } = await answer.json()
  if (!loaded.has(lang))
    for (const [weight, unicodeRange] of letters[lang] || [])
      document.fonts.add(
        new FontFace('Noto Sans Armenian', `url("${file(`words/${lang}.woff2`)}")`, { weight, unicodeRange, display: 'swap' }),
      )
  loaded.add(lang)
  return Object.assign({}, ...parts.map((q) => q.lines))
}
