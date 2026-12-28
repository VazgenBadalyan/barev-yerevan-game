// The list of the big wall pictures and how one becomes a canvas. Every picture is drawn
// here by our own strokes, after photos of the real wall; see muralPlan.js for who painted
// the real one and where it is.
import { Brush } from './muralBrush.js'
import { carpet } from './muralArtCarpet.js'
import { ermine } from './muralArtErmine.js'
import { monaLisa } from './muralArtGioconda.js'
import { musician } from './muralArtMusician.js'
import { mother } from './muralArtMother.js'
import { narekatsi } from './muralArtNarekatsi.js'
import { parajanov } from './muralArtParajanov.js'
import { woman } from './muralArtWoman.js'

// units: the part that is painted, [left, top, right, bottom], in the picture's own units.
// draw: gives back control between its steps, so a frame never waits for a whole wall.
export const pictures = { woman, mother, carpet, ermine, musician, gioconda: monaLisa, parajanov, narekatsi }

export function* painting(key, side, canvas = document.createElement('canvas')) {
  const { units: [x0, y0, x1, y1], draw } = pictures[key]
  const k = side / Math.max(x1 - x0, y1 - y0)
  canvas.width = Math.round((x1 - x0) * k)
  canvas.height = Math.round((y1 - y0) * k)
  const c = canvas.getContext('2d')
  if (!c) throw new Error('No canvas for a mural')
  c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  yield* draw(new Brush(c, k), pictures[key].units)
  return canvas
}
export function makeSheet(key, side) {
  const steps = painting(key, side)
  for (;;) {
    const { done, value } = steps.next()
    if (done) return value
  }
}
