import { lower } from './norkPlan.js'
import { church } from './cathedralPlan.js'
import { victory } from './gorgePlan.js'
import { connectedDistricts } from './districts.js'
import { onSteps } from './sites.js'
import { loadStreets, streets, inCentre } from './streets.js'
import { centreWorld } from './kentron.js'
import './style.css'
import { firstWalk } from './firstWalk.js'
import { load, sharpen, flush, scene, opening, phoneStart, indexStreetFixtures } from './engine.js'
import { city } from './city.js'
import { eraz } from './eraz.js'
import { game } from './game.js'
import { startLanguage, streetWords } from './language.js'
import { notOpened, startCounting, watchOpening } from './counting.js'
import './phone.css'
async function init() {
  const bar = document.getElementById('bar')
  await Promise.all([
    startLanguage(),
    loadStreets().then(() => streetWords(streets.officialNames)),
    document.fonts.load('36px "Yellowtail"'),
    document.fonts.load('700 72px "Barlow Condensed"'),
    document.fonts.load('italic 800 32px "Barlow Condensed"'),
    document.fonts.load('700 32px "Noto Sans Armenian"'),
    load((f) => {
      if (bar.hidden) return
      bar.firstElementChild.style.width = f * 100 + '%'
      if (f < 1) document.getElementById('progress').textContent = 'Loading the city · ' + Math.floor(f * 100) + '%'
    }),
  ])
  if (bar.hidden) return
  document.getElementById('progress').textContent = 'Opening the streets…'
  const world = city()
  const home = eraz()
  const districts = connectedDistricts()
  const centre = centreWorld()
  flush()
  const updateFixtures = indexStreetFixtures()
  const first = game((camera, t) => {
    const central = inCentre(camera.position.x)
    // Beyond the museum turn the city still needs its distant tile proxies.
    // An upper lookout has a longer line of sight than a street corner.
    const eye = camera.position
    const outlook =
      central && eye.y > 67
        ? Math.max(
            0,
            Math.min(
              1,
              (eye.y - 67) / 10,
              (145 - Math.abs(eye.x + 5954)) / 62,
              (190 - Math.abs(eye.z - 2030)) / 65,
            ),
          )
        : 0
    const high = outlook > 0 || (central && eye.y > 6 && onSteps(eye.x, eye.z))
    const park = Math.max(
      0,
      Math.min(1, (920 - Math.hypot(camera.position.x + 5438, camera.position.z - 1849)) / 314),
    )
    const ridge =
      central && camera.position.y > 10
        ? Math.max(
            0,
            Math.min(
              1,
              (805 -
                Math.hypot(
                  camera.position.x - lower.origin.x - 401,
                  camera.position.z - lower.origin.z + 27,
                )) /
                473,
              (camera.position.y - 10) / 35,
            ),
          )
        : 0
    const far = central && !high && !ridge ? (park > 0 ? 860 : 524) : 1700
    if (camera.far !== far) {
      camera.far = far
      camera.updateProjectionMatrix()
    }
    const d = Math.hypot(camera.position.x + 6207, camera.position.z - 3815)
    scene.fog.density = high
      ? 0.00194
      : central
        ? 0.00364 - 0.00276 * park + Math.min(1, Math.max(0, (d - 170) / 153)) * 0.00196
        : 0.00297
    // Keep both landmarks legible across the full span.
    const clearing = Math.max(
      0,
      Math.min(
        1,
        (555 - Math.hypot(camera.position.x - victory.origin.x, camera.position.z - victory.origin.z)) / 225,
      ),
    )
    scene.fog.density += clearing * (0.00271 - scene.fog.density)
    const approach = Math.min(
      1,
      Math.max(
        0,
        (358 - Math.hypot(camera.position.x - church.origin.x, camera.position.z - church.origin.z)) / 113,
      ),
    )
    scene.fog.density += approach * (0.00282 - scene.fog.density)
    scene.fog.density += ridge * (0.00168 - scene.fog.density)
    // Preserve the detail on the long axis without flattening the rest of Kentron.
    const axis = Math.max(
      0,
      1 -
        Math.max(0, Math.abs(camera.position.x + 5948) - 32, Math.abs(camera.position.z - 2317) - 260) / 142,
    )
    scene.fog.density += axis * (0.00194 - scene.fog.density)
    scene.fog.density += outlook * (0.00104 - scene.fog.density)
    updateFixtures(camera, scene.fog.density)
    world(camera, t)
    districts(camera.position, t)
    centre(camera.position, t)
  }, home)
  const reveal = () => {
    if (bar.hidden) return
    if (opening.open) {
      document.querySelector('#loading').hidden = true
      phoneStart?.clear()
      firstWalk(document.querySelector('#hud'), first)
      startCounting({ language: document.documentElement.lang || 'en' })
      sharpen()
    } else {
      document.getElementById('progress').textContent =
        'Opening the streets · ' + Math.floor(opening.done * 100) + '%'
      requestAnimationFrame(reveal)
    }
  }
  requestAnimationFrame(() => requestAnimationFrame(reveal))
}
watchOpening()
init().catch((e) => {
  console.error(e)
  notOpened('error', e)
  if (window.cityLoadFailed) window.cityLoadFailed(e)
  else document.querySelector('#progress').textContent = 'Could not open the city. Please reload to try again.'
})
