// The words hanging on a street tile, white on black in one picture with a
// single channel: names of shops, plain words, names of streets. The colour, the
// board and the light come from the material, so a name is painted only once.
import * as T from 'three'

export const sheetWidth = 4096,
  row = 39,
  size = 29.5,
  // Height of a capital letter, as a part of the row.
  capital = 0.545
// Armenian has one alphabet of signs here, Latin names get letters of their own.
export const fonts = [
  ['700', '"Noto Sans Armenian","Inter Variable",sans-serif', 1],
  ['800', '"Inter Variable","Noto Sans Armenian",sans-serif', 1],
  ['700', '"Barlow Condensed","Noto Sans Armenian",sans-serif', 1.12],
  ['700', 'Georgia,"Noto Sans Armenian",serif', 1],
  ['400', '"Yellowtail","Noto Sans Armenian",cursive', 1.1],
]
export const armenian = (text) => /\p{Script=Armenian}/u.test(text)
export const latin = (text) => /^[^\p{Script=Armenian}\p{Script=Cyrillic}]+$/u.test(text)
// "և" has no capital of its own in the spelling used in Armenia.
export const capitals = (text) => text.replaceAll('և', 'ԵՎ').toUpperCase()
const key = (text, font) => font + '|' + text

// Rows from top to bottom, the longest words first, so that little stays empty.
export function pack(widths, across = sheetWidth) {
  const order = [...widths.keys()].sort((a, b) => widths[b] - widths[a]),
    left = [],
    places = []
  for (const i of order) {
    let k = left.findIndex((free) => free >= widths[i])
    if (k < 0) k = left.push(across) - 1
    places[i] = [across - left[k], k]
    left[k] -= widths[i]
  }
  return { places, rows: left.length }
}

// words: [text, font]. measure(font, text) gives the width in pixels.
export function plan(words, measure, local = false) {
  const list = [...new Map(words.map((q) => [key(...q), q])).values()]
  // Keep the normal gutters when they fit. Reclaim blank pixels around
  // long signs before adding another texture or shrinking the type.
  // Retain the two-pixel gutter of the full city when cutting a local
  // page. Sign geometry uses the measured extent including this gutter.
  let pad = local ? 2 : 6
  const widths = list.map(([text, font]) => Math.min(sheetWidth, Math.ceil(measure(font, text)) + 2 * pad))
  let { places, rows } = pack(widths)
  while (rows * row > sheetWidth && pad > 2) {
    pad -= 2
    for (let i = 0; i < widths.length; i++) widths[i] -= 4
    const compact = pack(widths)
    places = compact.places
    rows = compact.rows
  }
  // Large districts can overflow even with tight gutters. Keep the measured
  // proportions of each sign in the street. Only the texture coordinates
  // and horizontal sampling change when the available rows run out.
  const maxRows = Math.floor(sheetWidth / row)
  const natural = rows > maxRows ? widths.slice() : widths
  let scale = 1
  while (rows > maxRows) {
    scale *= maxRows / rows
    let changed = false
    for (let i = 0; i < widths.length; i++) {
      const ink = Math.max(1, Math.floor((natural[i] - 2 * pad) * scale))
      const width = ink + 2 * pad
      if (width < widths[i]) changed = true
      widths[i] = width
    }
    if (!changed) throw Error('Too many street labels for one texture')
    const compact = pack(widths)
    places = compact.places
    rows = compact.rows
  }
  // A tile usually needs one or two short rows. Trim the unused right
  // side without changing a single letter or its original aspect ratio.
  const used = places.reduce((n, [x], i) => Math.max(n, x + widths[i]), 1)
  const width = local ? Math.min(sheetWidth, Math.ceil(used / 12) * 12) : sheetWidth
  const height = Math.max(1, rows) * row, spots = new Map()
  list.forEach((q, i) => {
    const [x, k] = places[i]
    spots.set(key(...q), {
      left: x / width,
      right: (x + widths[i]) / width,
      top: 1 - (k * row) / height,
      bottom: 1 - ((k + 1) * row) / height,
      // How long the word is when its row is one metre high.
      long: natural[i] / row,
      padU: pad / width,
      padLength: pad / row,
    })
  })
  return { list, places, widths, width, height, pad, spots, find: (text, font = 0) => spots.get(key(text, font)) }
}
const css = ([weight, family, k]) => `${weight} ${size * k}px ${family}`

// paint comes from engine.js, which needs a browser.
export function streetLetters(paint) {
  const ruler = document.createElement('canvas').getContext('2d')
  const measure = (font, text) => {
    ruler.font = css(fonts[font])
    return ruler.measureText(text).width
  }
  return words => {
    const sheet = plan(words, measure, true)
    const picture = paint(sheet.width, sheet.height, (c) => {
      c.fillStyle = '#000'
      c.fillRect(0, 0, sheet.width, sheet.height)
      c.fillStyle = '#fff'
      c.textBaseline = 'alphabetic'
      sheet.list.forEach(([text, font], i) => {
        const [x, k] = sheet.places[i]
        c.font = css(fonts[font])
        c.fillText(text, x + sheet.pad, (k + 0.5) * row + size * 0.36, sheet.widths[i] - 2 * sheet.pad)
      })
    })
    picture.format = T.RedFormat
    picture.internalFormat = 'R8'
    picture.colorSpace = T.NoColorSpace
    picture.name = 'letters of the city'
    return { picture, find: sheet.find }
  }
}
