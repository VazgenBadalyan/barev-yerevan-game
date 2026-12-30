import { BufferGeometry, Texture } from 'three'

// A phone builds a place when somebody first comes near it, and then has it for good. After
// ten minutes in the city that was a hundred places behind the player, each of them twice:
// here, and on the graphics card. So a place that has been out of sight for a while gives the
// card its part back. Everything that made it stays here. When somebody returns, the card
// gets its shapes again and the signs are painted once more, as for a new place.
//
// picture: lets go of one painted picture, see rest() in shelf.js.
// Out of sight is counted every so many pictures, and after so many counts a place rests.
export function placeRest({ picture = () => {}, every = 60, patience = 8 } = {}) {
  const places = [],
    waiting = []
  let pictures = 0
  return {
    // Call it before a place is built. Only what is made from then on can belong to it: a
    // shape of the whole city, like the box that all benches share, is never touched.
    begin: () => ({ shape: new BufferGeometry().id, picture: new Texture().id }),
    add(group, from) {
      places.push({ group, from, away: 0 })
    },
    // Right before a picture, when all that is only behind the camera is shown, see beforePicture.
    look() {
      const next = waiting.shift()
      if (next?.away >= patience && !seen(next.group)) letRest(next, picture)
      // Asked every time: a reflection is a picture too, and may leave out what the player sees.
      const count = ++pictures % every === 0
      for (const q of places)
        if (seen(q.group)) q.away = 0
        else if (count && ++q.away === patience) waiting.push(q)
    },
    // The player goes somewhere else altogether, such as down to the metro, and that needs
    // the room at once. What was in sight stays, so that the way back is quick.
    now() {
      for (const q of places) {
        if (q.away >= patience && !waiting.includes(q)) continue
        if (seen(q.group)) continue
        q.away = patience
        letRest(q, picture)
      }
      waiting.length = 0
    },
  }
}
function seen(o) {
  for (; o; o = o.parent) if (!o.visible) return false
  return true
}
// The numbers are all here, and the card can get them again. Many walls of a phone only live
// on the card (smallNumbers.js), and those have to stay there.
function whole(list) {
  const q = list.data ?? list
  return !!q.array && q.array.length > 0 && q.array.length >= q.count * (q.stride ?? q.itemSize)
}
export function returns(geometry) {
  const lists = Object.values(geometry.attributes)
  if (geometry.index) lists.push(geometry.index)
  // Somebody else who listens takes this for the end of the shape, see storefronts.js.
  return lists.length > 0 && lists.every(whole) && (geometry._listeners?.dispose?.length ?? 0) < 2
}
function letRest({ group, from }, picture) {
  const shapes = new Set(),
    pictures = new Set()
  group.traverse((o) => {
    const { geometry, material } = o
    if (!geometry || !material || o.isBatchedMesh || o.isSkinnedMesh) return
    for (const m of [material].flat())
      for (const q of Object.values(m).concat(Object.values(m.uniforms ?? {}).map((u) => u?.value)))
        if (q?.isTexture && q.id > from.picture) pictures.add(q)
    if (geometry.id <= from.shape || !returns(geometry)) return
    shapes.add(geometry)
    if (o.isInstancedMesh && whole(o.instanceMatrix) && (!o.instanceColor || whole(o.instanceColor))) o.dispose()
  })
  for (const q of shapes) q.dispose()
  for (const q of pictures) picture(q)
}
