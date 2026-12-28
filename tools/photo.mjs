// Photographs places in the running game, for a look before and after a change.
//   npm run dev
//   node tools/photo.mjs <folder> '[["name", x, height, z, direction, tilt up, field of view]]' [query, such as living=0] [night]
// Height is above the ground, direction 0 is north and 90 east, the field of view
// is the vertical one in degrees. "node tools/house.mjs ... json" prints such lists.
// For each picture it also says how many draw calls and triangles the game needs.
// Needs Chrome and playwright-core: npm install --no-save playwright-core
// GAME_URL is the address of the game if it is not http://localhost:5173.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const [folder, list, query = '', night = ''] = process.argv.slice(2)
if (!folder || !list) {
  console.log('node tools/photo.mjs <folder> \'[["name", x, height, z, direction, tilt, field of view]]\' [query] [night]')
  process.exit(1)
}
const out = resolve(folder),
  problems = []
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => problems.push(e.message.slice(0, 300)))
  await page.goto(`${process.env.GAME_URL ?? 'http://localhost:5173'}/?start=aram-54&${query}`, { waitUntil: 'commit' })
  await page.waitForFunction(() => window.test?.state, null, { timeout: 120000 })
  if (night) await page.evaluate(() => { const f = () => { test.evening.value = 1; requestAnimationFrame(f) }; f() })
  await page.evaluate(() => {
    const r = test.renderer,
      real = r.render.bind(r)
    r.render = (scene, cam) => {
      const v = window.view
      if (v && cam === test.camera) {
        cam.position.set(...v.at)
        cam.lookAt(...v.to)
        cam.fov = v.fov
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
      }
      return real(scene, cam)
    }
  })
  let last = null
  for (const [name, x, y, z, dir, tilt = 0, fov = 50] of JSON.parse(list)) {
    if (!last || Math.hypot(x - last[0], z - last[1]) > 25) {
      if (last) await page.keyboard.press('KeyP')
      await page.evaluate(([x, z, a]) => { window.view = null; test.warp(test.point(x, z), a) }, [x, z, (dir * Math.PI) / 180])
      await page.waitForTimeout(4500)
      await page.keyboard.press('Shift+KeyP') // the picture without buttons and map
      last = [x, z]
    }
    await page.evaluate(([x, y, z, d, t, fov]) => {
      const p = test.point(x, z),
        q = test.point(x + Math.sin(d) * 10, z - Math.cos(d) * 10),
        g = (p.y ?? 0) + y
      window.view = { at: [p.x, g, p.z], to: [q.x, g + Math.tan(t) * 10, q.z], fov }
    }, [x, y, z, (dir * Math.PI) / 180, (tilt * Math.PI) / 180, fov])
    await page.waitForTimeout(800)
    const cost = await page.evaluate(() => new Promise((done) => {
      let calls = 0,
        triangles = 0
      const start = performance.now(),
        info = test.renderer.info.render
      const f = () => {
        calls = Math.max(calls, info.calls)
        triangles = Math.max(triangles, info.triangles)
        performance.now() - start > 700 ? done(`${calls} calls, ${Math.round(triangles / 1000)} thousand triangles`) : requestAnimationFrame(f)
      }
      f()
    }))
    await page.screenshot({ path: `${out}/${name}.png` })
    console.log(`${name}: ${cost}`)
  }
} catch (e) {
  problems.push(e.message.slice(0, 300))
}
await browser.close()
console.log('page errors:', problems.length, problems.slice(0, 5))
