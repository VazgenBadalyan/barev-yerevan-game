// The city has more than a thousand painted signs, and one visit shows only a
// few of them. A sign is painted the moment the graphics card asks for it and
// let go as soon as it is there. If it is asked for again, it is painted again.
// All of them kept at once took a phone a quarter of a gigabyte.
export function paintLater(source, make, soon = queueMicrotask) {
  let sheet = null
  const letGo = () => {
    // An empty sheet gives its memory back at once, not at the next cleaning.
    if (sheet) sheet.width = sheet.height = 0
    sheet = null
  }
  Object.defineProperty(source, 'data', {
    configurable: true,
    get() {
      if (!sheet) {
        sheet = make()
        // The card copies the picture before this turn of the game is over.
        soon(letGo)
      }
      return sheet
    },
    set(value) {
      Object.defineProperty(source, 'data', { configurable: true, enumerable: true, writable: true, value })
    },
  })
  source.later = true
  return source
}

// Whether a texture has something to show, without painting it to find out.
export const pictured = (texture) => !!(texture?.source?.later || texture?.image)
