import * as T from 'three'

// What the walls and roads of the city are made of, seen from close by. Six
// photographed surfaces lie in public/textures/matter.jpg, one below the other,
// see tools/matter.mjs. Red is light and dark around one half, green and blue say
// which way the surface leans, right and up.
export const surfaces = { tuff: 0, travertine: 1, plaster: 2, concrete: 3, hewn: 4, asphalt: 5 }
const count = 6
// Until the picture is here every surface is smooth.
const smooth = () => ({ data: new Uint8Array(count * 4).fill(128), width: 1, height: 1, depth: count })
const { data } = smooth()
export const matter = new T.DataArrayTexture(data, 1, 1, count)
matter.wrapS = matter.wrapT = T.RepeatWrapping
matter.magFilter = T.LinearFilter
matter.minFilter = T.LinearMipmapLinearFilter
matter.generateMipmaps = true
matter.needsUpdate = true

let again
// "read" gives the picture, now and once more if the graphics card loses it.
export async function layMatter(read, anisotropy = 8) {
  const image = await read(),
    side = image.width,
    canvas = document.createElement('canvas')
  canvas.width = side
  canvas.height = side * count
  const c = canvas.getContext('2d', { willReadFrequently: true })
  c.drawImage(image, 0, 0, side, side * count)
  image.close?.()
  const pixels = c.getImageData(0, 0, side, side * count).data
  canvas.width = 0
  // The size changes, so the card has to make room anew.
  matter.dispose()
  matter.anisotropy = anisotropy
  matter.image = { data: new Uint8Array(pixels.buffer), width: side, height: side, depth: count }
  matter.needsUpdate = true
  // The card has its copy then, and 24 MB can go.
  matter.onUpdate = () => {
    matter.onUpdate = null
    matter.image = smooth()
  }
  again = () => layMatter(read, anisotropy)
}
export const bringMatterBack = () => again?.()

// m: metres, right and up. wide: metres that one picture covers. The answer is
// the light (1 is the mean) and the lean.
export const matterGLSL = `
#ifndef MATTER
#define MATTER
 uniform highp sampler2DArray matter;
 vec3 matterAt(float layer,vec2 m,vec2 dx,vec2 dy,float wide){
   vec2 k=vec2(1.,-1.)/wide;
   return textureGrad(matter,vec3(m*k,layer),dx*k,dy*k).rgb*2.-vec3(0.,1.,1.);
 }
#endif
`
