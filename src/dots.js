// A picture made dot by dot. A phone paints on a smaller sheet, and dots are laid down
// without looking at that: it kept only a corner of the picture, with hard edges. So
// they go onto a sheet of their own, which is then drawn to fit.
export function dots(c, w, h, fill) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const own = sheet.getContext('2d'),
    data = own.createImageData(w, h)
  fill(data)
  own.putImageData(data, 0, 0)
  c.drawImage(sheet, 0, 0, w, h)
  sheet.width = sheet.height = 0
}
