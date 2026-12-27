// How long the game needs to draw one picture, and how much it draws for it.
// With `npm run dev` open, run this in the browser console:
//   (await import('/tools/speed.js')).default()
// It is not part of the released game. See CONTRIBUTING.md for what to compare.
const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1]

// After an edit the dev server gives a file a new address, and the plain one would
// start a second, empty city. Ask for the address the game itself uses. The list of
// loaded files in the browser does not help: it ends after 250, and the game has more.
export const addressIn = (code, file) => code.split(/["']/).find((q) => q.split('?')[0] === file)

async function running(file) {
  const address = addressIn(await (await fetch('/src/game.js')).text(), file)
  if (!address) throw new Error('src/game.js no longer uses ' + file + '. Tell tools/speed.js where to find it.')
  // The dev server marks a short address as another file, so give it the whole one.
  return import(new URL(address, location.href).href)
}

export default async function speed() {
  const { renderer, scene, camera } = await running('/src/engine.js')
  if (renderer !== window.test?.renderer) throw new Error('This is not the running game. Restart npm run dev, reload and try again.')
  // Shadows and reflections come a few seconds after the city opens. Without them
  // every version looks fast.
  const { shaded, mirrored } = await running('/src/finer.js')
  for (let i = 0; shaded.value < 1 || mirrored.value < 1; i++) {
    if (i === 60) throw new Error('No shadows or reflections after 30 seconds. Stand on Republic Square and try again.')
    await new Promise((done) => setTimeout(done, 500))
  }
  const gl = renderer.getContext(),
    pixel = new Uint8Array(4),
    home = camera.position.clone(),
    ahead = camera.getWorldDirection(home.clone()).setY(0).normalize()
  function measure(step, pictures = 120) {
    const ms = [],
      calls = [],
      triangles = []
    for (let i = 0; i < pictures; i++) {
      camera.position.addScaledVector(ahead, i % 60 < 30 ? step : -step)
      renderer.info.reset()
      const start = performance.now()
      renderer.render(scene, camera)
      // Reading one pixel waits until the graphics chip is really done.
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      ms.push(performance.now() - start)
      calls.push(renderer.info.render.calls)
      triangles.push(renderer.info.render.triangles)
    }
    camera.position.copy(home)
    return { ms: +middle(ms).toFixed(1), 'draw calls': middle(calls), triangles: middle(triangles) }
  }
  // Count the shadows too. The renderer would otherwise start again after them.
  renderer.info.autoReset = false
  measure(0.2, 60)
  const result = { moving: measure(0.2), still: measure(0) }
  renderer.info.autoReset = true
  console.table(result)
  return result
}
