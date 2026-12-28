import { CanvasTexture, SRGBColorSpace, Vector4 } from 'three'
import { paintLater } from './paintLater.js'

// The skyline shows only a strip of the big photo of Ararat: the city below the
// slopes and the sky above them are our own. A phone keeps nothing but that strip,
// just as sharp, and a fifth of the memory. As parts of the photo, from its lower
// left corner: left, bottom, width, height.
export const strip = [0.25, 0.46875, 0.75, 0.28125]
export const wholePhoto = (map) => ({ map, cut: new Vector4(0, 0, 1, 1) })
export function mountainStrip(image) {
  const [x, y, w, h] = strip,
    { width, height } = image
  const map = new CanvasTexture(null)
  // Painted when the graphics chip asks for it, and let go right after that.
  paintLater(map.source, () => {
    const sheet = document.createElement('canvas')
    sheet.width = Math.round(width * w)
    sheet.height = Math.round(height * h)
    sheet.getContext('2d').drawImage(image, x * width, (1 - y - h) * height, w * width, h * height, 0, 0, sheet.width, sheet.height)
    return sheet
  })
  map.colorSpace = SRGBColorSpace
  map.needsUpdate = true
  return { map, cut: new Vector4(...strip) }
}
