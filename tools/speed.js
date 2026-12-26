// How long the game needs to draw one picture, and how much it draws for it.
// With `npm run dev` open, run this in the browser console:
//   (await import('/tools/speed.js')).default()
// It is not part of the released game. See CONTRIBUTING.md for what to compare.
const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1]

export default async function speed() {
  const { renderer, scene, camera } = await import('/src/engine.js')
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
