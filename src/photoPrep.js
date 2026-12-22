// A photo from the player's phone gets small before it leaves the phone. It is
// drawn again from scratch, so the place and time hidden in the file stay behind.
const side = 1000,
  most = 200000

async function read(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    // Some browsers open more kinds of files this way.
    const img = new Image()
    img.src = URL.createObjectURL(file)
    try {
      await img.decode()
      return img
    } finally {
      URL.revokeObjectURL(img.src)
    }
  }
}
const text = (blob) =>
  new Promise((done, failed) => {
    const reader = new FileReader()
    reader.onload = () => done(reader.result.split(',')[1])
    reader.onerror = failed
    reader.readAsDataURL(blob)
  })
export const fitInside = (w, h, most) => {
  const scale = Math.min(1, most / Math.max(w, h))
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))]
}
export async function preparePhoto(file) {
  const picture = await read(file)
  const w = picture.naturalWidth || picture.width,
    h = picture.naturalHeight || picture.height
  const sheet = document.createElement('canvas')
  let blob
  for (const [size, quality] of [[side, 0.84], [side, 0.72], [820, 0.72], [640, 0.7]]) {
    ;[sheet.width, sheet.height] = fitInside(w, h, size)
    const c = sheet.getContext('2d')
    c.fillStyle = '#fff'
    c.fillRect(0, 0, sheet.width, sheet.height)
    c.drawImage(picture, 0, 0, sheet.width, sheet.height)
    blob = await new Promise((done) => sheet.toBlob(done, 'image/jpeg', quality))
    if (!blob) throw new Error('This photo does not open')
    if (blob.size <= most) break
  }
  picture.close?.()
  return { url: URL.createObjectURL(blob), data: await text(blob), wide: sheet.width, tall: sheet.height, bytes: blob.size }
}
