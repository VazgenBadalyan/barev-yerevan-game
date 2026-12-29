// Signs, walls and rugs are painted on a canvas and then handed to the graphics card.
// The city has some 1,300 of them, and all their canvases together took 900 MB, most
// for places the player never comes to. So a picture only keeps how it was painted.
// Its canvas goes as soon as the graphics card has it, and whoever asks for it later
// (another sign that copies it, or the card after it has lost everything) gets it
// painted once more. A canvas that the game itself draws on, like a scoreboard, stays.
const patience = 20000 // milliseconds a new picture waits to be seen
export class Shelf {
  constructor(now = () => performance.now()) {
    this.now = now
    this.busy = 0 // the renderer is asking, not the game
    this.painting = 0 // one picture is copied into another
    this.open = false // people are in the city
    this.waiting = new Set() // painted, and not on the graphics card yet
    this.entries = new WeakMap()
  }
  // "again" paints the picture anew, "ms" is how long that takes. Without a canvas
  // the picture is painted for the first time when somebody asks for it.
  add(texture, canvas, again, ms = 0) {
    const shelf = this
    const entry = { canvas, since: this.now(), mine: false, gone: false, seen: 0, dear: ms > 12 }
    const { source } = texture
    entry.lazy = !canvas
    this.entries.set(source, entry)
    entry.drop = () => {
      this.waiting.delete(entry)
      if (!entry.canvas || entry.mine) return
      // Safari only gives the memory back when the canvas has no size.
      entry.canvas.width = entry.canvas.height = 0
      entry.canvas = null
    }
    const shown = (from) => {
      entry.gone = false
      entry.seen ||= from.version
      // Changed since it was first seen: somebody goes on drawing.
      if (from.version > entry.seen) entry.mine = true
      entry.drop()
    }
    Object.defineProperty(source, 'data', {
      configurable: true,
      get() {
        // After dispose() the game only wants to make it small.
        if (entry.gone && !shelf.busy) return stub
        if (!entry.canvas) {
          entry.canvas = again()
          entry.since = shelf.now()
          shelf.waiting.add(entry)
        }
        if (!shelf.busy && !shelf.painting) entry.mine = true
        return entry.canvas
      },
      set(value) {
        Object.defineProperty(source, 'data', { configurable: true, enumerable: true, writable: true, value })
      },
    })
    source.painted = source.later = true
    const watch = (one) => {
      one.onUpdate = shown
      one.addEventListener('dispose', () => {
        if (one !== texture) return
        entry.gone = true
        entry.mine = false
        entry.drop()
      })
      const { clone } = one
      one.clone = function () {
        return watch(clone.call(this))
      }
      return one
    }
    watch(texture)
    if (!canvas) return texture
    this.waiting.add(entry)
    // Behind the title most pictures are for places far away.
    if (!this.open && !entry.dear) entry.drop()
    return texture
  }
  // Takes a picture off the graphics card for now. It is painted again when somebody looks at
  // it. Not one that the game draws on, or that was painted on the spot because what it shows
  // can be different later.
  rest(texture) {
    const entry = this.entries.get(texture.source)
    if (!entry?.lazy || entry.mine) return false
    texture.dispose()
    // It is not gone for good: another sign may still copy it.
    entry.gone = false
    return true
  }
  // Now and then: what nobody has looked at goes, until somebody does.
  tidy() {
    const now = this.now()
    for (const entry of this.waiting) if (now - entry.since > patience) entry.drop()
  }
}
const stub = { width: 1, height: 1 }
