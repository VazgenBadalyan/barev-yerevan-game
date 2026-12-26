// The graphics card has its own copy of a picture. The unpacked original stays in
// memory next to it, and all of them take a phone a hundred megabytes. So once the
// card has one, the original goes. The page starts anew if the card ever loses its
// pictures, see lostPicture.js.
export function letPicturesGo(textures, Picture = globalThis.ImageBitmap) {
  if (!Picture) return
  const sources = new Map()
  for (const texture of textures) {
    if (!(texture.source.data instanceof Picture)) continue
    if (!sources.has(texture.source)) sources.set(texture.source, new Set())
    sources.get(texture.source).add(texture)
  }
  // Two textures can show the same picture. It has to wait for both.
  for (const [source, waiting] of sources) {
    const picture = source.data
    for (const texture of waiting)
      texture.onUpdate = () => {
        texture.onUpdate = null
        waiting.delete(texture)
        if (waiting.size || source.data !== picture) return
        source.data = { width: picture.width, height: picture.height }
        picture.close()
      }
  }
}

export function picturesOf(scene) {
  const found = new Set()
  scene.traverse((q) => {
    for (const material of [q.material ?? []].flat())
      for (const texture of Object.values(material)) if (texture?.isTexture && !texture.isCompressedTexture) found.add(texture)
  })
  return found
}
