// Gives graphics memory back. Three.js keeps every buffer, picture and program
// until it is told that nobody needs them any more.
export const each = (value) => (Array.isArray(value) ? value : value ? [value] : [])
export const quietly = (work) => Promise.resolve(work).catch((error) => console.error(error))

export function pictures(material, visit) {
  const look = (q) => q?.isTexture && visit(q)
  for (const key in material) look(material[key])
  for (const key in material.uniforms) for (const q of each(material.uniforms[key].value)) look(q)
  for (const key in material.userData) look(material.userData[key])
}
export function parts(root, visit) {
  root.traverse((o) => {
    if (o.geometry) visit(o.geometry)
    for (const m of [...each(o.material), ...each(o.customDepthMaterial)]) {
      pictures(m, visit)
      visit(m)
    }
  })
}
// keep: scenes that go on, such as Yerevan. What they share with the others stays.
export function free(scenes, keep = []) {
  const shared = new Set()
  for (const scene of keep) parts(scene, (q) => shared.add(q))
  const gone = new Set()
  for (const scene of scenes) {
    parts(scene, (q) => shared.has(q) || gone.add(q))
    scene.traverse((o) => {
      if (o.isInstancedMesh || o.isLight) gone.add(o)
      if (o.skeleton) gone.add(o.skeleton)
      if (o.shadow?.map) gone.add(o.shadow.map)
    })
  }
  for (const q of gone) {
    // A picture that was drawn here belongs to a target with a depth buffer.
    if (q.isTexture && q.renderTarget) q.renderTarget.dispose()
    q.dispose?.()
  }
  for (const scene of scenes) scene.clear()
  return gone.size
}
