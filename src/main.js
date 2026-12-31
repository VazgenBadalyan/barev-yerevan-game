// First of all, because the city begins to draw while the files below are read.
import './olderBrowsers.js'
import { lower } from './norkPlan.js'
import { church } from './cathedralPlan.js'
import { victory } from './gorgePlan.js'
import { connectedDistricts } from './districts.js'
import { onSteps, inStorySet } from './sites.js'
import { streets, inCentre } from './streets.js'
import { startCity, loadLocalRoofs } from './cityStream.js'
import { centreWorld } from './kentron.js'
import './missingHousesDraw.js'
import './style.css'
import { firstWalk } from './firstWalk.js'
import { closer } from './carFleet.js'
import { herdArrives, herdStaysAway } from './animalHerd.js'
import { outlook } from './arrival.js'
import { firstSurfaces, putAway } from './firstSurfaces.js'
import { foliage } from './streetTrees.js'
import { headlamp } from './streetLighting.js'
import { keepSpot } from './sameSpot.js'
import { screenEarly } from './screenSpot.js'
import { load, sharpen, closeCars, animalBodies, shelf, flush, withSeed, scene, loose, planted, resting, opening, phone, renderer, phoneStart, indexStreetFixtures, welcomeLate, extras, half } from './engine.js'
import { whenItsTurn } from './extras.js'
import { clearAir, sights } from './air.js'
import { winter } from './season.js'
import { city, skyline } from './city.js'
import { Group } from 'three'
import { storyProps } from './madeThings.js'
import { eraz } from './eraz.js'
import { storyHome } from './storyHome.js'
import { game } from './game.js'
import { startLanguage, streetWords } from './language.js'
import { startCounting, tally } from './counting.js'
import { safari, tidied, tidyFirst, tidyUp } from './tidyUp.js'
import { arrivals } from './whenNear.js'
import { phoneLog } from './phoneLog.js'
import { watchPicture } from './lostPicture.js'
import './mapSearch.css'
import './travelMap.css'
import './phone.css'
import './tablet.css'
// The page gets to draw, and files that have arrived meanwhile get unpacked.
const breath = () =>
  new Promise((ok) => {
    const late = setTimeout(ok, 90)
    requestAnimationFrame(() => {
      clearTimeout(late)
      setTimeout(ok)
    })
  })
// How much of the wait is over when the files are here, and when the city stands.
const downloaded = 0.7,
  built = 0.94
async function init() {
  const bar = document.getElementById('bar'),
    text = document.getElementById('progress')
  let building = false
  function show(part) {
    bar.firstElementChild.style.width = part * 100 + '%'
    text.textContent = (building ? 'Opening the streets · ' : 'Loading the city · ') + Math.floor(part * 100) + '%'
  }
  const view = outlook(location, window)
  if (view === 'screen') screenEarly()
  const files = await Promise.all([
    startLanguage(),
    startCity(phone).then(() => streetWords(streets.officialNames)),
    document.fonts.load('36px "Yellowtail"'),
    document.fonts.load('700 72px "Barlow Condensed"'),
    document.fonts.load('italic 800 32px "Barlow Condensed"'),
    document.fonts.load('700 32px "Noto Sans Armenian"'),
    load((f) => !bar.hidden && !building && show(f * downloaded)),
  ])
  if (bar.hidden) return
  window.cityStep?.('files here')
  building = true
  // One part at a time. In one go the page would stand still for seconds.
  let rested = 0
  // Between these parts a phone clears up, see tidyUp.js.
  const calm = phone ? [0, 0.3, 0.55] : []
  async function pace(part) {
    if (part >= calm[0]) {
      calm.shift()
      await tidyUp()
    }
    if (performance.now() - rested < 100) return
    show(downloaded + part * (built - downloaded))
    await breath()
    rested = performance.now()
  }
  async function step(part, build) {
    await pace(part)
    return build()
  }
  // Slow computers and phones need long for the graphics programs, so they begin with
  // them now. iPhones are fast at it, and have no memory to spare while the city is built.
  const likely = []
  if (view && opening.early && !(phone && safari)) {
    // The trees are photographed while the city is built, and that cannot wait. Behind all
    // the others in the queue it would stop the page for many seconds.
    try {
      foliage().album.ask()
    } catch (error) {
      console.warn('The pictures of the trees come later', error)
    }
    const festival = new URLSearchParams(location.search).get('start') === 'vardavar'
    for (const make of firstSurfaces({ view, snow: winter.value > 0 && !festival })) {
      await pace(0)
      try {
        const thing = make()
        likely.push(thing)
        opening.foretell([thing], [headlamp])
      } catch (error) {
        console.warn('One graphics program comes later', error)
      }
    }
  }
  // What stands behind the player is drawn with some of them too.
  opening.settled().then(() => putAway(likely))
  if (import.meta.env.DEV)
    opening.whole().then(() => {
      const fit = opening.foretold
      if (fit) console.info(`${fit.early} of ${fit.needed} programs of the first picture were asked for early, see firstSurfaces.js. Late: ${fit.late.join(', ') || 'none'}. For nothing: ${fit.idle.join(', ') || 'none'}.`)
    })
  const ararat = await step(0, skyline)
  // Only the apartment needs the original miniature city. Its coordinates
  // overlap Avan, so keep the whole set separate on the return journey.
  let story, spray
  const home = storyHome(() => storyProps(loose, () => {
    flush()
    const start = scene.children.length, firstTree = planted.length, from = resting.begin()
    spray = withSeed(4289, city)
    const apartment = withSeed(6037, eraz)
    flush()
    story = new Group()
    story.name = 'Apartment and story courtyard'
    story.add(...scene.children.slice(start))
    for (const mark of planted.slice(firstTree)) mark.story = story
    story.visible = inStorySet
    scene.add(story)
    resting.add(story, from)
    return apartment
  }), inCentre)
  const districts = await step(0.16, connectedDistricts)
  const centre = await step(0.28, () => centreWorld((part) => pace(0.28 + part * 0.52)))
  const updateFixtures = await step(0.8, () => {
    flush()
    return indexStreetFixtures()
  })
  // A phone is still receiving the last pictures for the first view.
  await files.at(-1).rest
  if (phone) await tidyUp()
  if (bar.hidden) return
  window.cityStep?.('city built')
  if (!streets.roofed) loadLocalRoofs()
  const first = game((camera, t, busyStreet) => {
    const central = inCentre(camera.position.x, camera.position.z)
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
    // The air is clear and the far city ends in the haze, on a phone earlier.
    const far = !central ? 1700 : phone ? (high || ridge ? 1700 : 1180) : 3400
    // Models of the sights are not drawn further than before, see air.js. Behind
    // them stand the plain houses of the far city.
    Object.assign(sights, camera.position)
    sights.reach = !central ? Infinity : high || ridge ? 1000 : park > 0 ? 860 : 524
    if (camera.far !== far) {
      camera.far = far
      camera.updateProjectionMatrix()
    }
    const d = Math.hypot(camera.position.x + 6207, camera.position.z - 3815)
    let near = high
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
    near += clearing * (0.00271 - near)
    const approach = Math.min(
      1,
      Math.max(
        0,
        (358 - Math.hypot(camera.position.x - church.origin.x, camera.position.z - church.origin.z)) / 113,
      ),
    )
    near += approach * (0.00282 - near)
    near += ridge * (0.00168 - near)
    // Preserve the detail on the long axis without flattening the rest of Kentron.
    const axis = Math.max(
      0,
      1 -
        Math.max(0, Math.abs(camera.position.x + 5948) - 32, Math.abs(camera.position.z - 2317) - 260) / 142,
    )
    near += axis * (0.00194 - near)
    near += outlook * (0.00104 - near)
    // How far the small things of the streets are drawn.
    updateFixtures(camera, near)
    scene.fog.density = !central ? near : (phone ? 0.0017 : clearAir) * (1 + 0.45 * winter.value)
    ararat(camera)
    if (story) {
      story.visible = inStorySet
      spray(t)
    }
    districts(camera.position, t)
    centre(camera.position, t, busyStreet)
  }, home)
  let ready = 0
  const reveal = () => {
    if (bar.hidden) return
    if (opening.open) {
      document.querySelector('#loading').hidden = true
      phoneStart?.opened()
      if (phone) tidyFirst()
      if (!first.back) firstWalk(document.querySelector('#hud'), first)
      if (phone) window.cityState = phoneLog({ renderer, going: first.going, arrivals, tidied, half })
      startCounting({ language: document.documentElement.lang || 'en', ...(half && { half }), ...(first.back && { again: first.back }) })
      window.cityOpened?.()
      shelf.open = true
      watchPicture(document.querySelector('#game'), {
        tell: (back, seconds) => tally('graphics lost', { back, seconds, ...(half && { half }) }),
        // A phone doesn't keep the walls and pictures that it sent to the card.
        whole: !phone,
        anew(shown) {
          keepSpot(first.spot({ forReload: true }))
          if (window.cityStopped) return window.cityStopped(true, shown)
          // The offline copy has no loading page around it.
          phoneStart?.dropped(shown)
          location.reload()
        },
      })
      first.afterHello(() => {
        whenItsTurn(extras, 'pictures', sharpen)
          .then(closeCars)
          .then((cars) => cars && closer(cars))
          .catch((e) => console.warn('The cars stay simple', e))
        whenItsTurn(extras, 'people', welcomeLate)
        whenItsTurn(extras, 'animals', animalBodies)
          .then(herdArrives)
          .catch((e) => {
            herdStaysAway()
            console.warn('The city stays without animals', e)
          })
      })
    } else {
      ready = Math.max(ready, opening.done)
      show(built + ready * (1 - built))
      requestAnimationFrame(reveal)
    }
  }
  requestAnimationFrame(() => requestAnimationFrame(reveal))
}
window.cityStep?.('game here')
init().catch((e) => {
  console.error(e)
  if (window.cityLoadFailed) window.cityLoadFailed(e)
  else document.querySelector('#progress').textContent = 'Could not open the city. Please reload to try again.'
})
