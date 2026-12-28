import { exchange } from './sharperPictures.js'
// Photographs and the pictures on people's clothes arrive packed. Unpacked they are ten
// to twenty times as large, and after the graphics card has its copy nobody looks at
// them again: 250 MB on a computer, 70 MB on a phone. So the unpacked picture goes
// then, and a tiny one takes its place. When the card has lost everything, the tiny
// one is seen for a moment, until the file has been read and unpacked again.
// A phone also folds up what nobody has seen yet: the clothes of somebody who stands
// around the corner are unpacked when they first come into the picture.
const tiny = 32
export function unpacked({ show, shrink = small, isUnpacked = (image) => typeof ImageBitmap === 'function' && image instanceof ImageBitmap }) {
  const known = new Map(), // texture, and how to read its picture again
    shown = new Set(),
    gone = new Set()
  function letGo(texture) {
    shown.add(texture)
    const { source } = texture,
      image = source.data
    if (!isUnpacked(image) || !image.width) return
    // Several textures can show one picture.
    const same = [...known.keys()].filter((q) => q.source === source)
    if (!same.every((q) => shown.has(q))) return
    source.data = shrink(image)
    image.close()
    for (const q of same) gone.add(q)
  }
  const withSame = (texture) => [...known.keys()].filter((q) => q.source === texture.source)
  let turn = Promise.resolve()
  function wake(texture) {
    const same = withSame(texture).filter((q) => gone.delete(q))
    for (const q of same) q.onUpdate = letGo
    // One at a time, or a crowd would be unpacked all at once.
    if (same.length) turn = turn.then(() => unfold(same))
  }
  async function unfold(same, tries = 3) {
    try {
      const next = await known.get(same[0])()
      for (const q of same) {
        shown.delete(q)
        exchange(q, next)
      }
      for (const q of same) show(q)
    } catch {
      if (tries > 1) setTimeout(() => (turn = turn.then(() => unfold(same, tries - 1))), 3000)
    }
  }
  return {
    fold(textures) {
      for (const texture of textures) {
        const image = texture.source.data,
          same = withSame(texture)
        if (!isUnpacked(image) || !image.width || !same.length || same.some((q) => shown.has(q))) continue
        texture.source.data = shrink(image)
        image.close()
        for (const q of same) {
          gone.add(q)
          q.onUpdate = wake
        }
      }
    },
    known(texture, read) {
      known.set(texture, read)
      shown.delete(texture)
      gone.delete(texture)
      texture.onUpdate = letGo
    },
    // Somebody's empty clothes have taken over a picture. Only they are drawn now.
    adopt(texture) {
      const others = [...known].filter(([q]) => q !== texture && q.source === texture.source)
      if (!others.length) return
      this.known(texture, others[0][1])
      for (const [q] of others) known.delete(q)
    },
    // After the graphics card has lost everything.
    async bringBack() {
      const jobs = new Map()
      for (const texture of gone) {
        const job = jobs.get(texture.source) ?? { read: known.get(texture), textures: [] }
        job.textures.push(texture)
        jobs.set(texture.source, job)
      }
      gone.clear()
      for (const { read, textures } of jobs.values())
        try {
          const next = await read()
          for (const texture of textures) {
            shown.delete(texture)
            exchange(texture, next)
          }
          for (const texture of textures) show(texture)
        } catch {
          for (const texture of textures) gone.add(texture)
        }
    },
  }
}
function small(image) {
  const canvas = document.createElement('canvas'),
    k = tiny / Math.max(image.width, image.height)
  canvas.width = Math.max(1, Math.round(image.width * k))
  canvas.height = Math.max(1, Math.round(image.height * k))
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}
// One picture out of a model file, still packed.
export function pictureInside(bytes, n) {
  const view = new DataView(bytes),
    size = view.getUint32(12, true),
    json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size))),
    { bufferView, mimeType } = json.images[n],
    { byteOffset = 0, byteLength } = json.bufferViews[bufferView]
  return new Blob([new Uint8Array(bytes, 28 + size + byteOffset, byteLength)], { type: mimeType })
}
