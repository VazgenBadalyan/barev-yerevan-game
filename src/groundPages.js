// Each ground patch has the same projection as the original full-city
// texture. Keep an overlap for anisotropic filtering across tile edges.
// Sizes are in pixels unless specified. Rows run from north to south.
import { landFrame } from './openLandMap.js'
export const groundFrame = {
  x:landFrame.x, z:landFrame.z, w:landFrame.width*landFrame.spacing, d:landFrame.height*landFrame.spacing,
}
export const groundColumns = 25, groundRows = 13, overviewLevel = 3

export function groundLayout(small) {
  const metres = small ? 9.26 : 4.63
  const width = Math.round(groundFrame.w / metres), height = Math.round(groundFrame.d / metres)
  const name = small ? 'ground-small' : 'ground'
  return {
    name, width, height, metres,
    overviewWidth: width >> overviewLevel,
    overviewHeight: height >> overviewLevel,
    patch(id) {
      const col = id % groundColumns, row = Math.floor(id / groundColumns)
      // Align the finer mips to the same texel grid in neighbouring patches.
      const align = 1 << overviewLevel
      const start = n => Math.max(0, (Math.floor(n / align) - 1) * align)
      const end = (n, extent) => Math.min(extent, (Math.ceil(n / align) + 1) * align)
      const left = start(width * col / groundColumns), top = start(height * row / groundRows)
      const w = end(width * (col + 1) / groundColumns, width) - left
      const h = end(height * (row + 1) / groundRows, height) - top
      return {
        name: name + '-' + id,
        crop: { left, top, width: w, height: h },
        uv: [width / w, height / h, -left / w, -top / h],
      }
    },
  }
}
