// A phone that gave up once gets the same city with pictures of half the size.
// That is a quarter of their memory, and it is hardly seen on a small screen.
export async function halved(image, { enough = 256, shrink = globalThis.createImageBitmap } = {}) {
  if (typeof ImageBitmap === 'undefined' || !(image instanceof ImageBitmap)) return image
  const { width, height } = image
  if (Math.max(width, height) <= enough) return image
  try {
    const small = await shrink(image, {
      resizeWidth: Math.max(1, width >> 1),
      resizeHeight: Math.max(1, height >> 1),
      resizeQuality: 'medium',
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    })
    image.close()
    return small
  } catch {
    // An older browser cannot do it. The picture stays as it was.
    return image
  }
}

export async function lighten(scene, how) {
  const sources = new Set()
  scene.traverse((q) => {
    for (const material of [q.material ?? []].flat())
      for (const texture of Object.values(material)) if (texture?.isTexture && !texture.isCompressedTexture) sources.add(texture.source)
  })
  for (const source of sources) source.data = await halved(source.data, how)
}
