// The small pictures that polished stone and metal see round them. The browser prepares a
// program for them, and asking for it can hold the game up for some tenths of a second. So
// the makers stay, one for each size, until the trip is over.
import * as T from 'three'

const makers = new Map()
// map: a wide picture of the room, or a cube that was drawn from one point.
export function reflected(renderer, map) {
  const cube = !!map.isCubeTexture, key = (cube ? 'cube ' : 'wide ') + map.image?.width
  if (!makers.has(key)) makers.set(key, new T.PMREMGenerator(renderer))
  return cube ? makers.get(key).fromCubemap(map) : makers.get(key).fromEquirectangular(map)
}
export function forgetReflections() {
  for (const make of makers.values()) make.dispose()
  makers.clear()
}
