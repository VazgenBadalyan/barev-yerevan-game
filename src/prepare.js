// Makes the graphics programs for something on the side, and resolves when all of
// them are ready. Three.js has the same as compileAsync. That one never ends, with
// an error nobody can catch, when a material is thrown away meanwhile: it asks for
// the program of a material that has none any more. Phones that cannot tell how far
// their programs are always met it on the way to Mount Aragats.
const patience = 30e3
// told hears how much is ready, from 0 to 1.
export function prepare(renderer, thing, camera, scene = null, told = () => {}) {
  const waiting = renderer.compile(thing, camera, scene)
  const all = waiting.size
  const since = performance.now()
  return new Promise((ok) => {
    const look = () => {
      for (const material of waiting) {
        const program = renderer.properties.get(material).currentProgram
        if (!program || program.isReady()) waiting.delete(material)
      }
      if (all) told(1 - waiting.size / all)
      // After that long it may as well be drawn. The picture then waits for the rest.
      if (!waiting.size || performance.now() - since > patience) ok()
      else setTimeout(look, 10)
    }
    look()
  })
}
