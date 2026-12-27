// A phone has no room for Yerevan and Mount Aragats together. When the mountain is
// ready, the city goes out of memory for good: the graphics card gives its part back,
// and nothing here holds on to a wall, a tree or a person any more. After that the
// city cannot be drawn. It opens anew on the way home, see reopen() in game.js.
import { BufferGeometry, Material } from 'three'
import { each, parts, pictures } from './aragatsFree.js'

const nothing = new BufferGeometry(), plain = new Material()
const lists = (geometry) => [geometry.index, ...Object.values(geometry.attributes)].filter(Boolean)

// keep: what the mountain, the cars and the player show, and what others are made from.
export function letCityGo(city, keep) {
  const shared = new Set(), gone = new Set(), objects = [], stays = new Set()
  const mark = (q) => {
    shared.add(q)
    // Copies of one picture or one shape can share its numbers.
    if (q.isTexture) shared.add(q.source)
    if (q.isBufferGeometry) for (const list of lists(q)) shared.add(list)
  }
  for (const q of keep) {
    if (q.isMaterial) {
      pictures(q, mark)
      mark(q)
      continue
    }
    parts(q, mark)
    // The player still stands in the city.
    q.traverse((o) => stays.add(o))
  }
  parts(city, (q) => shared.has(q) || gone.add(q))
  city.traverse((o) => stays.has(o) || objects.push(o))
  for (const q of gone) {
    if (q.isBufferGeometry) {
      // The card throws the lists of a shape away with it. Those that somebody else
      // draws from have to stay there: a phone may have no other copy.
      if (shared.has(q.index)) q.index = null
      for (const [name, list] of Object.entries(q.attributes)) if (shared.has(list)) delete q.attributes[name]
    }
    if (q.isTexture && q.renderTarget) q.renderTarget.dispose()
    q.dispose?.()
  }
  for (const o of objects) {
    if (o.isInstancedMesh || o.isLight || o.isBatchedMesh) o.dispose?.()
    o.skeleton?.dispose()
    // Many parts of the game still know their objects. What was in them is free.
    if (o.geometry) o.geometry = nothing
    if (o.material) o.material = plain
    if (o.customDepthMaterial) o.customDepthMaterial = plain
    for (const list of each([o.instanceMatrix, o.instanceColor].filter(Boolean))) list.array = new list.array.constructor(0)
    o.children = []
    o.userData = {}
  }
  return gone.size
}
