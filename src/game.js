import { spaces } from './parkingSpaces.js'
import { pink, pinkOne } from './pinkCar.js'
import { english } from './words.js'
import { languageButtons, languageRow } from './language.js'
import { crowdReply } from './crowdReply.js'
import { repairCard } from './repairCard.js'
import { toBeSeen } from './seeThrough.js'
import { alsoOffer } from './mapSearch.js'
import { veil } from './veil.js'
import { streetCameras } from './streetCamera.js'
import { handMeal } from './handMeal.js'
import { yardNardi, startNardi } from './courtyardNardi.js'
import { districtReader } from './districtMap.js'
import { arabkirNote, storyYard, savedApartment, setStorySet } from './sites.js'
import { pageTitle } from './pageTitle.js'
import './roofView.css'
import { districtTravel, travelView } from './districtTravel.js'
import './districtTravel.css'
import './metroEntry.css'
import { sightsBeside } from './nearCode.js'
import { cancelRegion, followRoad, readyAt, stopStreaming, streamStats, travelTo } from './cityStream.js'
import { openRoofView } from './roofView.js'
import { pondView, hideVapour } from './pondTerrace.js'
import { homecoming } from './homecoming.js'
import { openKeepsake } from './keepsake.js'
import { leaveWish, wishCard } from './wishCard.js'
import { screenPrompt, screenVisit } from './screenVisit.js'
import { firstView, screenPlace, screenView } from './screenSpot.js'
import { city } from './cityWishes.js'
import { liked } from './hearts.js'
import { softly } from './softly.js'
import { missionBoard } from './missionBoard.js'
import { challenges, scoreBook, mountainMissions } from './missionBook.js'
import { beat, doing, trouble, tally } from './counting.js'
import { followLine } from './followLine.js'
import { shown } from './weddingDay/chapters.js'
import { atBakery, cartHit } from './cakePlan.js'
import { cakeRun } from './cakeRun.js'
import { narekChase } from './narekChase.js'
import { weddingDay } from './weddingDay/weddingDay.js'
import { discovery } from './discovery.js'
import { invitations, invitationAt, taps, nearestTap, stampBook } from './invitations.js'
import { supperConversation } from './terraceTalk.js'
import { counterDistance, counterView } from './marketSales.js'
import { pulpulakTrail, tapRange } from './pulpulakTrail.js'
import { streetSprings } from './pulpulaks.js'
import { sipFrom, standBeside } from './pulpulakPlaces.js'
import { gathering } from './gathering.js'
import { ringMonument, mamikonyan, charentsPoet, hotelStop, facultyStop, horse, poet } from './ringPlan.js'
import { mealView } from './charentsBuildings.js'
import { charentsLunch, breakfast, charentsYard, inHotelLane } from './charentsPlan.js'
import { paintedRoom, hanraStops, inMansion, mansion, chess76 } from './hanraPlan.js'
import { roomTour, illuminate } from './paintedRoom.js'
import { serving } from './hayatCoffee.js'
import { mealSound } from './sound.js'
import { cafeView, paintedWalk, inHayat, inPaintedLane } from './hayatPlan.js'
import { inVineCourt } from './vineCourtPlan.js'
import { rustaveliWalk, vineCourtStop, vineStop, schoolStop, inRustaveliPassage } from './rustaveliPlan.js'
import { prepareReflection } from './reflectionPrep.js'
import { amiryanVisit } from './amiryanPlan.js'
import historicStops from './historicStops.json' with { type: 'json' }
import { passageVisit, passageGuide } from './passageGuide.js'
import { yardGuide } from './yardGuide.js'
import { aramGuide } from './aramWalk.js'
import { streetStudy } from './streetStudy.js'
import aramWalks from './aramStops.json' with { type: 'json' }
import streetStops from './tumanyanStops.json' with { type: 'json' }
import { footwayVisit } from './footwayPlan.js'
import { courtVisit, courtApproach, courtGuide } from './courtAccess.js'
import { buildingPart } from './cityRecords.js'
import { komitas } from './komitasPlan.js'
import { plotVisit } from './plotVisit.js'
import { atMural, conductor, filmSchool, muralCorner, verneuilViews } from './kingPapPlan.js'
import { conduct } from './muralMusic.js'
import { collegeBeat } from './sound.js'
import {
  president,
  belfry,
  inBelfry,
  onTerrace,
  lookoutLift,
  bellVisit,
  presidentVisit,
  hayasaVisit,
  hotelLift,
} from './paronyanPlan.js'
import { churchBells, hushRadio } from './sound.js'
import {
  lakeOrder,
  waterside,
  schoolViewpoint,
  onPoetSteps,
  museumStart,
  powerHouse,
  toumanian,
  landingDepth,
  facingDownhill,
  inArch,
} from './moskovyanWalk.js'
import {
  asue,
  myHotel,
  inLobby,
  notebook,
  hotelSite,
  receptionist,
  campus as universityCorner,
  studentPoint,
} from './nalbandyanPlan.js'
import { squareStops } from './sakharovPlan.js'
import { inAlba, poolside, pond, albaStop } from './albaPlan.js'
import { khorovats, atGrill, brazier } from './khorovats.js'
import { stands } from './driverPlan.js'
import { createVardavar } from './vardavar.js'
import { gameOfThree } from './yardShot.js'
import { pitch as yardPitch, chessTable, yardTree } from './marketQuarter.js'
import { bazaar, marketSight, market } from './vernissagePlan.js'
import { atMusic, musicCamera, recital, youthView } from './moskovyanPlan.js'
import { courtView } from './abovyanCourt.js'
import { inSarian, studioDoor, saryanFloor, stairVisit, oldPost } from './saryanPlan.js'
import { inZoravor, churchWalk, pushkin, zoravor } from './pushkinPlan.js'
import { zoravorCandle, flicker } from './zoravor.js'
import { driveParts, driveView, primeDrive } from './streaming.js'
import { restful } from './rest.js'
import { cityPrep, oneOfEach } from './cityPrep.js'
import { frameBudget } from './frameBudget.js'
import { bookFloor, khnko } from './teryanPlan.js'
import { arnoStop, atPiano, pianoSite } from './babajanyanPlan.js'
import { nearStore, shoppingBasket, storePoint, shopVisit } from './cityShopPlan.js'
import { narDos } from './narDosPlan.js'
import { atChamber, chimes } from './isahakyanPlan.js'
import { atSchool, kogh } from './koghPlan.js'
import { bankStart, courtStart } from './aramCourts.js'
import { carWall } from './carWalls.js'
import { standsInWay } from './breaking.js'
import { summerView, insideSummer, summerLook } from './summerPlan.js'
import { movieNight, atCinema } from './cinemaPlan.js'
import { cinemaVisit } from './cinemaVisit.js'
import { railVisit } from './railVisit.js'
import { enterRail, railTour } from './railwayPlan.js'
import { bikeVisit } from './bikeVisit.js'
import { atBike } from './bikePlan.js'
import { assemblyVisit } from './assemblyVisit.js'
import { atAssembly, kozern } from './kozernPlan.js'
import { canLay, layFlower } from './tsitsernakaberd.js'
import { westTour } from './westPlan.js'
import { byArena, byMuseum, arshak } from './printPlan.js'
import { arenaPerformance } from './arenaShow.js'
import { outlook, scope, atScope, atTram, startRide, here as tramView, landing } from './norkPlan.js'
import { ropeway } from './ropeway.js'
import { kilikia, atDesk, inHall, hallPitch, ridgeWalk } from './kilikiaPlan.js'
import { routes as busRoutes } from './kilikia.js'
import { atChess, findStar, filmWalk, stars as filmStars } from './aznavourPlan.js'
import { candleAt, animateVotives } from './cathedral.js'
import { roadLevel } from './gorgePlan.js'
import { artists } from './museumPlan.js'
import { inShahumyan, waterLevel } from './shahumyanPlan.js'
import { penaltyGame } from './penaltyGame.js'
import { lobbyCamera, platformAt, stations, metroApproach } from './metroPlan.js'
import { aragatsTrip } from './aragats.js'
import { outings } from './outing.js'
import { placeOf } from './outingPlaces.js'
import { sevanMeeting } from './sevanMeeting.js'
import { letCityGo } from './cityGone.js'
import { fleetParts, parkedNear, bonnetOf } from './carFleet.js'
import { herdComes, herdLeaves } from './animalHerd.js'
import { animalCity } from './animalCity.js'
import { animalName } from './animalName.js'
import { climbing } from './climbing.js'
import { falling } from './falling.js'
import { animalCare } from './animalCare.js'
import { animalQuest } from './animalQuest.js'
import animalPlan from './animalPlan.json' with { type: 'json' }
import { forgetBodies } from './peopleBody.js'
import { onAragats } from './aragatsSpot.js'
import { messageView } from './messageView.js'
import { aragatsTaxi } from './aragatsTaxi.js'
import { metroStep, nearMetro } from './metroCourt.js'
import { cutDry, cutStair } from './metroCuts.js'
import { strayed } from './metroRailsPlan.js'
import { oldLane } from './kondHomes.js'
import { bridgeSteer, bridgeFloor, parkTrunk, schoolFloor } from './khanjyanBridge.js'
import { kondTread } from './kondSteps.js'
import { chessCorner } from './crossroadsPlan.js'
import { parkMenu } from './chessMenu.js'
import { craftMenu } from './vernissageArt.js'
import { postcardRack } from './postcards.js'
import { thumbStick } from './thumbStick.js'
import { roomStick, withStick } from './roomStick.js'
import { below, interiorBlocked, floorY as galleryFloor, tumanyanLift } from './tashirPlan.js'
import { tashirVisit } from './tashirVisit.js'
import { tashirStop } from './northPlan.js'
import { diningVisit } from './diningVisit.js'
import { diningCoords, roomContact, lavashEntrance, mealResult } from './diningPlan.js'
import { supper } from './lavash.js'
import { scenic } from './driveRoute.js'
import { adontsDrop, lavash, lavashDoor, motherView } from './sites.js'
import { streetFloor, alignToRoad } from './elevation.js'
import { neighborhoodCars } from './vehicles.js'
import { yerazPlace, wayHome } from './yerazPlan.js'
import { hill, yard, inCourt, neighbourCourt, siteName, onSteps, cascadeDrop } from './sites.js'
import { avenueCoords, avenuePoint, avenueAngle, promenade, inAvenue } from './northPlan.js'
import { buildingGuide } from './buildingGuide.js'
import { wading } from './basin.js'
import { waterSteps } from './wading.js'
import { drivingLight, trafficLights } from './streetLighting.js'
import { daylight, evening, show, tickShow, nearSquare } from './squareShow.js'
import { changeSeason, onSeason, winter, updateSeason } from './season.js'
import { iceLevel, settle, spare } from './winterPlan.js'
import { skating } from './winterPeople.js'
import { onIce, shore } from './rink.js'
import { seasonControls } from './seasonControls.js'
import { snowfall } from './snowfall.js'
import { stir } from './stir.js'
import { parkingGuy } from './parkingGuy.js'
import { toyCars } from './toyCars.js'
import { scooterRide } from './scooterRide.js'
import { live } from './liveStations.js'
import { inTheWay, lot as parkingLot, toLot, toWorld as onLot } from './parkingGuyPlan.js'
import { crossingTicks } from './crossingLife.js'
import { angle as squareAngle, overlook, cityPoint, parkedBays, bay } from './republicPlan.js'
import { portraitLens } from './portraitLens.js'
import {
  streets,
  east,
  south,
  inCentre,
  pins,
  shahumyan,
  artsWalk,
  isahakyan,
  gorge,
  cathedral,
  aznavour,
} from './streets.js'
import { navigation } from './navigation.js'
import { focusState } from './focus.js'
import { focusHud } from './focusHud.js'
import { aimInput } from './aimInput.js'
import { inside, upstairs } from './home.js'
import { X, Z, F } from './interior.js'
import { districtCars } from './eraz.js'
import { chassis } from './dynamics.js'
import { dead, stutters } from './carHealth.js'
import { walkCamera } from './walkCamera.js'
import { carDeck, interactions, onMap, chaseSurface } from './impacts.js'
import { postAt } from './posts.js'
import { thingAt } from './streetFurniture.js'
import { freeSpot, touches } from './roomForCar.js'
import { activities, stops, vendors } from './avenue.js'
import { hero } from './hero.js'
import { pull, push, thud } from './jumpPose.js'
import * as T from 'three'
import {
  camera,
  phone,
  tablet,
  extras,
  smoothGraphics,
  vegetation,
  renderer,
  scene,
  sunlight,
  mat,
  mesh,
  flat,
  std,
  clamp,
  damp,
  PI,
  V,
  obstacles,
  resize,
  opening,
  finer,
  phoneStart,
  models,
  cityOver,
  resting,
  warmNow,
} from './engine.js'
import { bringUp, mirrored, shaded } from './finer.js'
import { keepSpot, keptSpot, waitingSpot } from './sameSpot.js'
import { whyClosed } from './whyClosed.js'
import {
  trimVehicleRigs,
  point,
  dist,
  vehicle,
  storyVehicle,
  population,
  traffic,
  delta,
  talks,
  kentronTalks,
} from './actors.js'
import { northDining } from './northPlan.js'
import { patioStop } from './squarePatioPlan.js'
import { workViews } from './kentronWorksPlan.js'
import { atGerda, gerdaCard, gerdaPrompt } from './gerdaMemorialPlan.js'
import { monumentHint, summitWalk, deckHeight, monumentSteer } from './monumentWalk.js'
import { levels, ground, summit } from './cascade.js'
import { el, key, icon, objective, marker, hint, hints, handheld, toast, say, messageTick, drawMap } from './hud.js'
import {
  actionSound,
  splashSound,
  jetChime,
  impact,
  lakeInterlude,
  chime,
  soundscape,
  wake,
  quiet,
  nextTrack,
  nextStation,
  venueMusic,
  stopVenue,
  audioOn,
  toggleAudio,
  songs,
  carRadio,
  selectTrack,
  selectedTrack,
  citySoundMode,
  cityRecordings,
  cycleCitySound,
} from './sound.js'
import { cityEars } from './cityEars.js'

import { aniAtGarden, filmByCat, gtAtGarden, gardenCircuit, parliamentWalk } from './cascadeRoute.js'

const onGround = ({ x, z }) => point(x, z)
const hillPoint = (x, z) => onGround(hill.world(x, z))
const roadCourse = gardenCircuit.map(onGround)
const start = hillPoint(-9.1, 36.8),
  ani = onGround(aniAtGarden)
const card = onGround(filmByCat)
const panorama = hill.world(0, -282)
const markers = [
  [8.4, 34],
  [-9, 52],
  [9, 84],
  [-9, 132],
  [9, 151],
  [-9, -25],
  [9, -93],
  [-9, -157],
  [9, -226],
  [0, -299],
]

function prize(pos, film = false) {
  const group = new T.Group()
  scene.add(group)
  group.position.copy(pos)
  mesh(new T.TorusGeometry(0.46, 0.025, 8, 42), flat(0xffd756), 0, 0, 0, false, group)
  if (film) {
    mesh(new T.CylinderGeometry(0.186, 0.186, 0.49, 24), mat.gold, 0, 0, 0, true, group)
    for (let y of [-0.24, 0.24])
      mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 24), mat.dark, 0, y, 0, true, group)
    mesh(new T.CylinderGeometry(0.189, 0.189, 0.12, 24), mat.dark, 0, 0, 0, true, group)
  } else {
    mesh(
      new T.SphereGeometry(0.265, 21, 16),
      std(0xcf1325, { roughness: 0.28, metalness: 0.17 }),
      0,
      0,
      0,
      true,
      group,
    )
    for (let i = 0; i < 6; i++)
      mesh(
        new T.ConeGeometry(0.054, 0.13, 5),
        mat.gold,
        Math.cos((i * PI) / 3) * 0.054,
        0.281,
        Math.sin((i * PI) / 3) * 0.054,
        true,
        group,
      )
  }
  return group
}
function gate() {
  const g = new T.Group()
  scene.add(g)
  const gold = flat(0xffd441, { transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })
  const a = mesh(new T.RingGeometry(3.9, 4.12, 54), gold, 0, 0.15, 0, false, g)
  a.rotation.x = -PI / 2
  mesh(
    new T.CylinderGeometry(4, 4, 1.12, 52, 1, true),
    flat(0xffdf57, { opacity: 0.23, transparent: true, side: T.DoubleSide, depthWrite: false }),
    0,
    0.56,
    0,
    false,
    g,
  )
  return g
}
function record(race, t) {
  tally('race finished', { race, seconds: Math.round(t) })
  let best = 0
  try {
    best = +(localStorage.getItem('yvn-' + race) || 0)
    if (!best || t < best) localStorage.setItem('yvn-' + race, t.toFixed(3))
  } catch {}
  return (!best || t < best ? 'Personal best' : 'Finished') + '  ·  ' + t.toFixed(1) + 's'
}
function keyRow(d, k) {
  return '<div>' + d + '<kbd>' + k + '</kbd></div>'
}
export function game(world, home) {
  const penalties = penaltyGame()
  let valet, toys, day
  const player = hero(),
    people = population(),
    cars = traffic(people.crossers),
    headlights = drivingLight(scene),
    lensGlow = trafficLights(scene, cars.fleet, camera),
    keys = new Set()
  const garage = [
    storyVehicle(0, 15.15, 7.32, -PI / 2, 0xb6181b),
    storyVehicle(5, -50.28, 35, 0, 0xf4f4ef),
    storyVehicle(6, 50.28, 82, PI, 0x92b9cb),
    ...districtCars.map(([x, z, k], i) =>
      storyVehicle(
        [6, 5, 0][i % 3],
        x,
        z,
        (k * PI) / 2,
        [0x244867, 0xeeeade, 0xc43e27, 0xb5c2bb, 0x474047, 0xf1ede2, 0x61524b, 0x567286, 0x393a41][i],
      ),
    ),
  ]
  const nav = navigation(),
    portrait = portraitLens()
  const cityCar = vehicle(0, east + 4.78, south - 24.85, PI - 0.4, 0xbc171f)
  garage.push(cityCar)
  // Park between the painted dividers, keeping both carriageways clear.
  const squareCars = []
  for (const [row, slots] of parkedBays.entries()) {
    for (const slot of slots) {
      const i = squareCars.length,
        q = bay(slot, row)
      const parked = vehicle(
        [3, 2, 1, 4][i % 4],
        q.x,
        q.z,
        (i % 2 ? PI : 0) - squareAngle,
        [0xd0d0cd, 0xf6f4ed, 0x13263f, 0x536263, 0x6a312f, 0x292829][i % 6],
      )
      garage.push(parked)
      squareCars.push(parked)
    }
  }
  // The only pink off-roader in town parks where people arrive at the Cascade.
  garage.push(...neighborhoodCars(pinkOne(vehicle, cascadeDrop)))
  const cab = vehicle(1, stands[0].x, stands[0].z, PI - stands[0].yaw, 0xf6f4ef, true)
  garage.push(cab)
  const reflectionSamples = [cab, ...squareCars.slice(0, 4), ...garage.slice(0, 3)]
  for (const v of reflectionSamples) v.detail(0)
  prepareReflection(...reflectionSamples.map((v) => v.group))
  let car = garage[0],
    driving = false
  const wakeWater = waterSteps(scene)
  const readDistrict = districtReader()
  const compactArea = matchMedia('(max-width: 420px)')
  const districtHere = () => readDistrict(streets.cues?.regions, p)
  let p = player.pos,
    velocity = V(),
    jumpV = 0,
    air = 0,
    wave = 0,
    paused = false,
    cash = 2500
  let yaw = 0.157,
    pitch = 0,
    zoom = 1,
    heading = yaw,
    t = 0,
    rideYaw = -PI / 2,
    carSpeed = 0,
    steer = 0,
    hSpeed = V(),
    roof = null,
    landingTime = 0,
    landingText = '',
    boost = 1,
    lastDrag = -10
  let stage = 0,
    step = 0,
    timer = 0,
    side = -1,
    target = ani,
    nearby,
    stair = false,
    free = true
  let look = 0,
    previousMode = '',
    photo = false,
    eyePhoto = false,
    fast = 0,
    stick = { x: 0, y: 0, run: false },
    pitchSlope = 0,
    driveBoom = 1
  const onFoot = walkCamera(carDeck, blocked)
  let savedGraphics
  try {
    savedGraphics = localStorage.getItem('yerevan.graphics')
  } catch {}
  const quality = frameBudget(savedGraphics, phone && !tablet)
  if (quality.mode === 'Smooth' || (phone && quality.mode === 'Sharp')) resize(quality)
  const fruit = markers.map((pair) => {
    let pos = hillPoint(...pair)
    return Object.assign(pos, { model: prize(pos), got: false })
  })
  const streetCrews = streetCameras(scene,streets)
  const boardYard = yardNardi(scene)
  const fountainField = streetSprings()
  const scooter = scooterRide(player, {
    free: (x, z) => !overlaps(x, z) && !postAt(x, z, 0.24, p.y),
    warn: (p, heading) => contacts.comingThrough(p, heading),
  })
  const ears = cityEars(cars)
  const book = stampBook()
  const records = scoreBook()
  const keepScore = records.record
  records.record = (id, stars) => {
    // Vardavar keeps a score after each of its three stops. The last one ends it.
    if (id !== 'vardavar' || stars === 3) tally('mission finished', { mission: id, stars })
    return keepScore(id, stars)
  }
  let lastJob = ''
  const discover = discovery(el('hud'), camera, streets, book)
  let feast = null,
    sip = null
  function collected(id) {
    const title = invitations.find((q) => q.id === id).title
    money(700)
    chime(true)
    toast(title + '   ·   +֏ 700   ·   ' + book.done.size + ' / ' + invitations.length, 4)
  }
  function visitTap(q) {
    let dx = 0,
      dz = 1.48
    for (let i = 0; i < 12; i++) {
      const approach = (q.spout?.angle ?? 0) + (i * Math.PI) / 6,
        beside = standBeside(q, i)
      dx = beside ? beside.x - q.x : 1.48 * Math.sin(approach)
      dz = beside ? beside.z - q.z : 1.48 * Math.cos(approach)
      if (!blocked(q.x + dx, q.z + dz, 0.4, ground(q.x, q.z))) break
    }
    centreTravel({ x: q.x + dx, z: q.z + dz, visit: true, pitch: -0.22, yaw: Math.atan2(-dx, dz) })
  }
  function takeInvitation(id, actionName) {
    if (mountainMissions.includes(id)) return setOff(() => visitAragats(false, id))
    if (placeOf(id)) {
      coffeeShot = roomShot = sip = null
      leaveStory()
      arcade.finish()
      return outing.begin(placeOf(id), { mission: id })
    }
    const q = invitations.find((q) => q.id === id)
    if (!q) return
    let target = q.spot
    if (id === 'khinkali') target = lavash.world(0, 6.51)
    if (id === 'water') target = trail.travelTarget(actionName, atTap())
    if (id === 'paws') target = quest.travelTarget(actionName)
    if (target && travel.request(target, q.title, () => takeInvitation(id, actionName))) return
    if (arcade.type) arcade.finish()
    coffeeShot = roomShot = sip = null
    if (id !== 'paws') quest.drop()
    else {
      if (!quest.pending) tally('mission started', { mission: id })
      const message = quest.start(actionName)
      mission()
      if (message) toast(message, 5)
      return
    }
    if (id === 'water') {
      // Pausing and resuming the trail is not a new start.
      if (!trail.pending || actionName === 'restart') tally('mission started', { mission: id })
      const message = trail.choose(actionName, p, atTap())
      mission()
      if (message) toast(message)
      return
    }
    nav.select(null, '')
    if (id === 'khinkali') {
      return visitLavash()
    }
    centreTravel(q.spot)
    toast(q.greeting ?? (q.prompt ? 'E   ·   ' + q.prompt : 'E to order   ·   ' + q.hint), 4)
  }
  // A chapter of the wedding day, when the ones before it are done.
  function chapter(id) {
    if (day.open(id)) return day.start(id)
    toast('First: ' + (day.book.next?.title ?? ''), 4)
  }
  // After a chapter that is a mission of its own comes the next one.
  let goOn = '', gaveUp = ''
  const failedAt = (id) => {
    gaveUp = id
    day.book.failed(id)
  }
  function onward() {
    const id = goOn
    goOn = ''
    if (id) day.offer(id)
    else if (gaveUp) day.instead(gaveUp)
    gaveUp = ''
  }
  // One of the missions from the board.
  function startJob(id, actionName) {
    if (shown.some((q) => q.id === id)) return chapter(id)
    const found = challenges.find(([key]) => id === key)
    if (found) return action('Digit' + found[5])
    takeInvitation(id, actionName)
  }
  function join(q, tiers) {
    tally('mission started', { mission: q.id })
    input.reset()
    conversation(null)
    velocity.set(0, 0, 0)
    keys.clear()
    el('hud').hidden = true
    const finish = (success, stars = 1) => {
      feast = null
      el('hud').hidden = photo = false
      keys.clear()
      quality.reset()
      if (success) records.record(q.id, stars)
      if (success && q.id === 'wedding') setTimeout(() => !day.active && !feast && day.offer('wedding'), 2600)
      if (success && book.stamp(q.id)) collected(q.id)
      else toast(success ? 'Ապրես   ·   ' + q.title : 'Back in Yerevan')
    }
    feast = q.id === 'nardi' ? startNardi(finish) : gathering({ ...q, tiers }, finish)
  }
  const film = prize(card, true),
    checkpoint = gate()
  const lightRing = mesh(
    new T.RingGeometry(0.84, 0.91, 52),
    flat(0xffdc63, { side: T.DoubleSide, transparent: true, opacity: 0.9 }),
    ani.x,
    ani.y + 0.027,
    ani.z,
    false,
  )
  lightRing.rotation.x = -PI / 2
  player.pos.copy(start)
  player.group.rotation.y = PI - yaw
  const held = (...codes) => codes.some((k) => keys.has(k))
  const heldOrPushed = withStick(held, stick)
  const headingTo = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
  function money(amount) {
    cash += amount
    el('money').textContent = '֏ ' + cash.toLocaleString('en-US')
  }
  valet = parkingGuy({
    vehicle, player, money,
    began: () => tally('mission started', { mission: 'parking' }),
    score: (stars) => records.record('parking', stars),
    makeRoom: emptyTheLot,
  })
  // Whatever stands in the lot goes to a line behind the guy. Traffic drives on by itself.
  function emptyTheLot() {
    const angle = parkingLot.angle + PI / 2
    for (const v of contacts.cars) {
      if (!v.group.visible || Math.abs(v.pos.y - p.y) > 3 || !inTheWay(toLot(v.pos.x, v.pos.z))) continue
      if (cars.fleet.some((f) => f.car === v && f.edge)) continue
      const q = onLot(-3, -9.5)
      v.pos.copy(parkingSpot(v, q.x, q.z, angle))
      v.pos.y += 0.008
      v.group.rotation.set(0, PI - angle, 0, 'YXZ')
      alignToRoad(v)
      v.hit = null
      v.body = chassis()
    }
  }
  function toTheLot() {
    if (arcade.type) arcade.finish()
    coffeeShot = roomShot = sip = null
    nav.select(null, '')
    centreTravel({ ...onLot(0, -1.6), yaw: Math.PI + parkingLot.angle, pitch: -0.05, visit: true })
  }
  function workTheLot() {
    if (travel.request(onLot(0, -1.6), 'The parking guy', workTheLot)) return
    toTheLot()
    keys.clear()
    input.reset()
    valet.start()
  }
  let snap = 0,
    stop = -1
  function splashResult(result) {
    if (!result) return
    if (result.reward) {
      money(result.reward)
      chime(true)
    }
    toast(result.text, 1.7)
  }
  const replies = crowdReply(el('hud'), camera)
  const nameOver = animalName(el('hud'), camera)
  const contacts = interactions(
    people.crowd.concat(vendors),
    garage,
    cars.fleet,
    (i) => {
      const note = chimes.strike(i, t)
      if (!note) return
      jetChime(i)
      if (note.reward) {
        money(note.reward)
        toast('Four notes!   ·   +֏1,500   ·   Բրավո՜', 3.5)
      } else if (note.fresh) toast('Fountain notes    ' + chimes.count + ' / 4', 1.25)
    },
    () => {
      if (atGrill(p)) splashResult(khorovats.splash(t))
    },
    (i) => {
      if (!driving && poolside(p)) splashResult(pond.splash(i, t))
    },
    (person, from, carShot) => replies.say(person, people.splash(person, from, carShot)),
    {
      onStartled: (person) => replies.say(person, { hy: 'Կամա՛ց, ջան', en: 'Easy, dear!', mood: 'mad' }),
      onFall: (what) => !onDuty() && repairs.fell(what),
      // Dogs, cats and birds do not like water and snow coming down next to them.
      onLand: (point) => animals.scare(point.x, point.z),
    },
  )
  // What a wild drive would cost the city. Missions have their own cards.
  const onDuty = () => !free || photo || day.active || trip.active || festival.active || cake.active || narek.active || valet.active || toys.active || !!quest?.active || !!arcade.type
  const repairs = repairCard(el('hud'))
  // Skating: how far along the stroke he is and how much of it shows.
  let gliding = false,
    glide = 0,
    stroke = 0
  spare(p)
  // When the ice melts nobody is left standing in the pond.
  onSeason(() => {
    if (winter.value || driving || !gliding) return
    p.set(shore.x, 0, shore.z)
    velocity.set(0, 0, 0)
  })
  toys = toyCars({
    player, money, cars: contacts.cars, crowd: people.crowd, cash: () => cash,
    blocked: (x, z, r, height) => !!streets.contact(x, z, r, height) || streets.solid(x, z, height),
    reply: (who, line) => replies.say(who, line),
  })
  // Snowballs in winter. What a mission asks to spray still gets water, and on Mount
  // Aragats it is always summer.
  const snowballs = () =>
    winter.value && !aragats.active && !arcade.type && !inAlba(p) && khorovats.phase !== 'flare'
  const focus = focusState(snowballs),
    showFocus = focusHud()
  let footSpeed = 0,
    footSlope = 0,
    viewKick = 0
  function counterMenu() {
    input.reset()
    keys.clear()
    quiet(true)
    paused = true
    const menu = el('panel')
    menu.hidden = false
    return menu
  }
  function shopCraft(menu, craft) {
    return craftMenu(
      menu,
      craft,
      cash,
      (cost) => {
        money(-cost)
        chime(true)
      },
      () => showScene(''),
      () => {
        homeTravel(true)
        nav.select(null, '')
        if (craft === 'rugs') {
          warp(V(X - 3.19, F, Z + 6.256), PI + 0.373, 'apartment')
          pitch = -0.45
        } else {
          warp(V(X - 2.124, F, Z + 5.36), -PI / 2, 'apartment')
          pitch = 0.054
        }
      },
      shopping(),
    )
  }
  const arcade = activities({
    festival: () => festival.start(),
    add: money,
    cash: () => cash,
    place: (pos, angle) => {
      leaveStory()
      nav.select(null, '')
      warp(pos, angle)
    },
    boost: (d) => {
      fast = Math.max(fast, d)
    },
    menu: (c, buy) => {
      const menu = counterMenu()
      if (c.craft) return shopCraft(menu, c.craft)
      if (c.books) {
        return postcardRack(
          menu,
          (title) => {
            const pin = pins.find((q) => q.name === title)
            const drop = streets.nearest(pin.walk[0].x, pin.walk[0].z, true)
            nav.select({ ...drop, ...pin, drop }, title)
            showScene('')
            toast(title + '  ·  Follow the gold line')
          },
          () => showScene(''),
          c.name === 'Used Book Market',
          c.name === 'Zangak Bookstore',
        )
      }
      menu.innerHTML =
        '<article><small>' +
        (c.district || (inCentre(c.x, c.z) ? 'ԱԲՈՎՅԱՆ' : 'ԿԱՍԿԱԴ')) +
        ' &nbsp; / &nbsp; ֏ ' +
        cash.toLocaleString('en-US') +
        '</small><h1>' +
        c.name +
        '</h1><p>Take a break and get a sprint boost.</p>' +
        c.items
          .map(
            ([n, price, d], i) =>
              '<button class="dish" data-item="' +
              i +
              '"><b>' +
              n +
              '</b><span>' +
              d +
              ' s &nbsp; • &nbsp; ֏ ' +
              price +
              '</span></button>',
          )
          .join('') +
        '<div class="actions"><button id="closeCafe">Back to the street</button></div></article>'
      el('closeCafe').onclick = () => showScene('')
      for (let b of menu.querySelectorAll('.dish'))
        b.onclick = () => {
          showScene('')
          const dish = Number(b.dataset.item)
          const table = c === charentsLunch.cafe || c === breakfast.cafe || c === lakeOrder ? c : null
          if ((table || c.name === 'Kondi Hayat') && cash >= c.items[dish][1])
            coffeeShot = { start: t, dish, played: false, table }
          if (c.items[dish][0] === 'Gata & coffee' && cash >= c.items[dish][1])
            coffeeShot = { start: t, combo: true, yaw, x: p.x, z: p.z }
          buy(c.items[dish])
        }
    },
  })
  let squareHint = false,
    avenueHint = false,
    mentionedArabkir = false,
    showingArabkir = false,
    districtHint = ''
  let runIndex = 0,
    runStart = 0
  const canRun = () => !driving && !runIndex && dist(p, promenade[0]) < 5.8
  let safeRoad, queuedTrip
  // Nothing moves while the streets arrive, so the motor may not go on either.
  const silently=view=>({...view,
    show(name){ quiet(true); view.show(name) },
    hide(){ view.hide(); if(!paused)quiet(false,driving) },
  })
  // Behind the page of a journey there is time to make the graphics programs of everything
  // around the goal, so that the first picture there does not stand still.
  const besideRoad=(sights)=>({...sights,async prepare(p) {
    await sights.prepare(p)
    // Before the first picture the opening does this itself, and only for what shows.
    if(!opening.open)return
    await Promise.race([warmNow(oneOfEach(scene)).catch((error)=>console.warn(error)),new Promise((ok)=>setTimeout(ok,2500))])
  }})
  const travel=districtTravel({
    view:silently(travelView()),ready:readyAt,load:travelTo,cancel:cancelRegion,sights:besideRoad(sightsBeside()),
    here:()=>spot.here(),
    async failed(still, error) {
      // Slow is not gone: Retry goes on with what has already arrived.
      if (error?.slow || !window.cityAgain || await whyClosed() !== 'renewed' || !still()) return
      keepSpot(savedSpot({ forReload: true }))
      window.cityAgain('new version')
    },
    reset(){ queuedTrip=undefined;input.reset();keys.clear();stick.x=stick.y=0 },
    restore(q) {
      rail.close()
      if (q.scene === 'apartment') {
        warp(V(q.x, F, q.z), q.yaw, 'apartment')
        pitch = q.pitch
        return
      }
      // Backing away from a missing road is not a teleport. Keep the
      // navigation, mission, vehicle damage and passenger state intact.
      p.set(q.x, q.y ?? ground(q.x,q.z), q.z)
      yaw = q.yaw
      pitch = q.pitch
      if (driving) {
        rideYaw = yaw
        car.group.rotation.y = PI - rideYaw
        hSpeed.set(0, 0, 0)
        carSpeed = steer = 0
        car.body.vertical = car.body.yawRate = 0
      } else {
        onHisFeet()
        velocity.set(0, 0, 0)
        air = jumpV = 0
        player.group.rotation.y = PI - yaw
      }
    },
  })
  function visitAvenue() {
    if(travel.request(promenade[0],'Northern Avenue',visitAvenue))return
    leaveStory()
    arcade.finish()
    home.resetVisit()
    nav.select(null, '')
    const q = promenade[0]
    warp(point(q.x, q.z), avenueAngle)
    pitch = 0.096
    car = cityCar
  }
  function startRun() {
    leaveStory()
    nav.select(null, '')
    runStart = t
    runIndex = 1
    chime()
    toast('Follow the gold markers   ·   Under 90 seconds for bonus dram', 4)
    mission()
  }
  function runTick() {
    if (!runIndex) return
    if (driving || nav.destination || !inCentre(p.x, p.z)) {
      runIndex = 0
      mission()
      return
    }
    const elapsed = t - runStart
    if (dist(p, promenade[runIndex]) < 4.65) {
      if (++runIndex === promenade.length) {
        const reward = elapsed <= 90 ? 3500 : 1600
        runIndex = 0
        chime(true)
        money(reward)
        toast(record('avenue', elapsed) + '   ·   + ֏ ' + reward.toLocaleString('en-US'), 6)
      } else chime()
      mission()
    }
    if (runIndex)
      el('goal').textContent =
        hint(elapsed.toFixed(1) + ' s   ·   ' + (promenade.length - runIndex) + ' stops left   ·   T  Retry')
  }
  const visit = diningVisit(joinArmen)
  const alley = courtGuide()
  const trail = pulpulakTrail(book, nav, alley, visitTap)
  let quest = null // a street dog and the way to its water, see animalQuest.js
  const mall = tashirVisit()
  const line = ropeway()
  const concert = arenaPerformance()
  const kino = cinemaVisit(
    heldOrPushed,
    () => {
      keys.clear()
      input.reset()
    },
    world,
    player,
  )
  const bike = bikeVisit(player, world, money, () => {
    keys.clear()
    input.reset()
    quality.reset()
  })
  const assembly = assemblyVisit(heldOrPushed, money, () => {
    keys.clear()
    input.reset()
  })
  const rail = railVisit(
    heldOrPushed,
    money,
    (pos, path) => {
      centreTravel(pos, () => {
        if (path) {
          const drop = streets.nearest(path[0].x, path[0].z, false)
          nav.select({ ...drop, ...path.at(-1), drop, walk: path, lookout: path[0] }, 'Hayrenik')
        }
      })
    },
    () => {
      keys.clear()
      input.reset()
    },
    player,
    world,
  )
  // The mountain is a scene of its own. Yerevan waits where you left it. A phone has no
  // room for both: there it opens anew when you come back, and this is where you were.
  let yerevan = null
  const aragats = aragatsTrip({
    player,
    held: heldOrPushed,
    focus,
    input: () => input,
    showAim: showFocus,
    begun: (id) => tally('mission started', { mission: id }),
    menu: (name) => showScene(name),
    record(id, stars) {
      const first = !records.scores[id]
      records.record(id, stars)
      if (first) money(700)
    },
    leave: () => toast('Back in Yerevan', 3),
    away: (yes) => phoneStart?.away(yes),
    closed: (why, error) => tally('aragats did not open', { why, error: trouble(error) }),
    // Called once the mountain stands, see cityGone.js. "stays" is what is shown up there.
    async makeRoom(stays) {
      if (!phone || yerevan) return
      yerevan = spot.here()
      cityOver()
      animals.forget()
      herdLeaves()
      const people = Object.values(models).map((q) => q?.scene).filter(Boolean)
      stopStreaming()
      letCityGo(scene, [...stays, player.group, ...fleetParts(), ...people, ...Object.values(mat)])
      forgetBodies()
      streets.forget()
      obstacles.length = vegetation.length = 0
      // The browser clears up when it has a moment. The mountain needs the room next.
      await new Promise((ok) => setTimeout(ok, 400))
    },
    alone: () => !!yerevan,
    // Back to the city and what you will do there, or up here once more.
    reopen(next, up) {
      keepSpot({ ...spot.here(), ...pockets(), from: 'aragats', next, up })
      if (window.cityAgain) return window.cityAgain(yerevan ? 'back from Aragats' : 'on to Aragats')
      // The offline copy has no loading page around it.
      if (phoneStart?.recovery) phoneStart.keep()
      location.reload()
    },
    cityReady: () => opening.ready,
    messages: {
      show(dt, off, place, at) {
        messagesAt.follow(place)
        wishes.update(off, at)
        wishes.tick(dt, renderer.domElement, at)
      },
      leave() {
        wishes.cancel()
        messagesAt.follow(null)
      },
      get prompt() {
        return wishes.prompt
      },
      read: () => wishes.read(),
      heart: () => wishes.heart(),
      get wantsPlace() {
        return wishes.wantsPlace
      },
      takePlace: () => wishes.takePlace(renderer.domElement),
    },
    clear: () => {
      keys.clear()
      input.reset()
      quality.reset()
      previousMode = ''
    },
  })
  // In winter a car with skates waits in front of the Conservatory.
  const lakeCar = sevanMeeting({ scene, streets, phone, player, speak: replies.say, ground: (x, z) => ground(x, z), go: () => takeInvitation('sevan') })
  // The metro, the frozen lake and the workshop: small worlds of their own.
  const outing = outings({
    player,
    held: heldOrPushed,
    input: () => input,
    begun: (id) => tally('mission started', { mission: id }),
    menu: (name) => showScene(name),
    money, toast,
    record(id, stars) {
      const first = !records.scores[id]
      records.record(id, stars)
      if (first) money(700)
    },
    begin() {
      // Whatever you are in the middle of ends here, as with every other journey: nothing of
      // the city runs while you are away, so nothing would end it.
      endPerformance()
      endPiano()
      visit.reset()
      home.hush()
      scooter.leave()
      onHisFeet()
      player.group.rotation.z = 0
      replies.clear()
      conversation(null)
      // The car you sit in waits with its engine off.
      if (driving) {
        carSpeed = steer = 0
        hSpeed.set(0, 0, 0)
        soundscape(0, 0, false, 0, false)
      }
      velocity.set(0, 0, 0)
      footSpeed = runIndex = wave = 0
      photo = false
      nav.select(null, '')
      resting?.now()
    },
    back(id, where, words = 'Back in Yerevan') {
      const out = () => {
        toast(words, 3)
        quality.reset()
      }
      // Another station can lie in streets that are not loaded yet.
      if (where) return centreTravel(where, out)
      out()
      mission()
    },
    closed: (id, why, error) => tally(id + ' did not open', { why, error: trouble(error) }),
    // The page opens again at the same spot and goes straight there.
    reopen(id, how) {
      keepSpot({ ...spot.here(), ...pockets(), out: [id, how] })
      if (window.cityAgain) return window.cityAgain('on to ' + id)
      if (phoneStart?.recovery) phoneStart.keep()
      location.reload()
    },
    clear() {
      keys.clear()
      input.reset()
      quality.reset()
      previousMode = ''
    },
  })
  // In winter the road up lies under snow. Whoever still wants to go makes it summer first.
  // A link leads straight up: somebody has sent it to show you something there.
  function setOff(go, taxiTrip = false) {
    if (taxiTrip) {
      leaveStory()
      arcade.finish()
    }
    if (!winter.value) return go()
    keys.clear()
    input.reset()
    // The car you sit in and the radio wait too.
    quiet(true)
    aragats.snowedIn(() => {
      changeSeason(p, 0)
      go()
    }, () => quiet(false))
  }
  function visitAragats(byTaxi = false, mission = null, at = null, how) {
    if (travel.request(cityPoint(8, -70), 'Mount Aragats', () => visitAragats(byTaxi, mission, at, how))) return
    if (mission) coffeeShot = roomShot = sip = null
    leaveStory()
    arcade.finish()
    home.resetVisit()
    nav.select(null, '')
    // From a car or a room you come back on your feet, on the square.
    centreTravel({ ...cityPoint(8, -70), visit: true, yaw: 0.06, pitch: 0 })
    aragats.begin(byTaxi, mission, at, how)
  }
  const taxi = aragatsTaxi({
    streets, garage,
    floor: ground,
    cars: contacts.cars,
    say: toast,
    guide: (q) => nav.select(q, q ? 'Taxi' : ''),
  })
  const callTaxi = () => setOff(() => {
    taxi.call(p)
    aragats.prepare()
  }, true)
  // By taxi you come back to the street where it picked you up.
  const rideToAragats = () => setOff(() => {
    nav.select(null, '')
    home.resetVisit()
    conversation(null)
    onHisFeet()
    taxi.away()
    aragats.begin(true)
  }, true)
  // On the map Aragats lies past the edge, in the direction it really has.
  alsoOffer.add('Mount Aragats')
  function aragatsPin(panel) {
    const b = document.createElement('button')
    b.id = 'aragatsPin'
    b.innerHTML = `<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M1 33 18 9l5 5 6-11 7 9 6-5 21 26Z"/><path class="snow" d="m18 9 5 5 6-11 7 9 6-5 6 8-6-2-5 4-6-6-6 6-5-3-6 3Z"/></svg><span><b>Mount Aragats</b><small>↖ 60 km · Call a taxi</small></span>`
    const go = () => {
      showScene('')
      callTaxi()
    }
    b.onclick = go
    const corner = document.createElement('div')
    corner.className = 'aragatsCorner'
    corner.append(b)
    // On a phone the card stands above the list of places, so that the map stays free.
    // It moves over when the phone is turned.
    const roomy = matchMedia('(min-width: 700px) and (min-height: 521px)'), lists = panel.querySelector('.mapLists'), map = panel.querySelector('#atlas')
    const settle = () => {
      if (!map.isConnected) return roomy.removeEventListener('change', settle)
      if (roomy.matches) map.before(corner)
      else lists.prepend(corner)
    }
    roomy.addEventListener('change', settle)
    settle()
    // Typing its name and Enter works as well, or picking it from the list. Leaving
    // the field for another button is not a call.
    const street = panel.querySelector('#street')
    const typed = (e) => {
      // Not when another name in the list is marked, such as Aragats Street.
      const chosen = e.type === 'keydown' ? e.key === 'Enter' && !street.getAttribute('aria-activedescendant') : !e.inputType || e.inputType === 'insertReplacementText'
      if (!chosen || !/^\s*(mount |mt\.? |լեռ |гора )?(aragats|արագած|арагац)\s*$/i.test(street.value)) return
      e.stopImmediatePropagation()
      go()
    }
    street.parentNode.addEventListener('keydown', typed, true)
    street.parentNode.addEventListener('input', typed, true)
  }
  const ensemble = conduct()
  let listening = false
  let westView = null
  let bellTime = -10
  function leaveWestView() {
    if (!westView) return
    yaw = westView.yaw
    pitch = westView.pitch
    westView = null
  }
  function endPerformance() {
    ensemble.reset()
    leaveWestView()
    kino.close()
    rail.close()
    aragats.close()
    outing.close()
    concert.close()
    bike.close()
    toys.close()
    assembly.close()
    if (listening) {
      stopVenue()
      listening = false
    }
  }
  let lesson = false
  let pianoTime = 0
  let stopPiano = null
  function endPiano() {
    if (!pianoTime) return
    stopPiano?.()
    stopPiano = null
    pianoTime = 0
    el('hud').style.visibility = ''
  }
  let inSupermarket = false
  const basket = shoppingBasket()
  let lookingDownUntil = 0
  function atPoetLanding() {
    return onPoetSteps(p.x, p.z)?.number === 54
  }
  function venue() {
    if (
      driving ||
      air ||
      arcade.type ||
      line.active ||
      speaker ||
      concert.active ||
      kino.active ||
      bike.active ||
      assembly.active ||
      rail.active
    )
      return ''
    if (atBakery(p)) return 'Wedding Express · Talk to Arsen'
    if (platformAt(p) >= 0) return 'Go down to the metro'
    if (inMansion(p, true)) return roomShot ? 'Return to walking' : 'See the painted room'
    if (atMural(p)) return ensemble.hint(t)
    if (westView) return westView.hotel ? 'Back to the pool' : 'Back to the courtyard'
    if (inBelfry(p) && t - bellTime > 5.72) return 'Listen to the bells'
    if (lookoutLift(p)) return 'View from President Hotel'
    const errand = notebook.hint(p)
    if (errand) return errand
    if (poolside(p)) return pond.hint(t)
    if (atGrill(p)) return khorovats.hint(t)
    if (gameOfThree.zone(p)) return gameOfThree.hint(t)
    if (atPoetLanding() && t >= lookingDownUntil) return 'Look down the 54 steps'
    if (atMusic(p)) return pianoTime ? 'Back to Moskovyan' : 'Listen to the piano lesson'
    if (atPiano(p)) return pianoTime ? 'Back to the lake' : 'Arno Babajanyan · Piano interlude'
    if (atCinema(p)) return 'Enter Moscow Cinema'
    const retail = basket.hint(p)
    if (retail) return retail
    const access = enterRail(p)
    if (access)
      return access.station != null
        ? 'Board the Children’s Railway'
        : access.passage
          ? 'Tunnel to Saryan'
          : 'Tunnel to the railway'
    if (atBike(p)) return 'Lunch rush · Race Suren for shawarma'
    if (atAssembly(p)) return 'Visit the National Assembly'
    if (byArena(p)) return 'Enter Tashir Arena · Arax'
    if (atChamber(p))
      return (
        (listening ? 'Stop Komitas' : 'Play Komitas') +
        (chimes.count < 4 ? (winter.value ? '  ·  Hit the four jets  ' : '  ·  Spray the four jets  ') + chimes.count + '/4' : '')
      )
    if (atSchool(p) || byMuseum(p)) return listening ? 'Stop the recording' : 'Hear Komitas on piano · 1912'
    return ''
  }
  function boarding() {
    return !driving && !air && !arcade.type && !line.active && atTram(p)
  }
  function arriveByCabin() {
    const up = !line.down
    line.reset()
    centreTravel(up ? landing : tramView, () => {
      chime(true)
      toast(up ? 'Նորք   ·   Nork station' : 'Հերացի   ·   Charents Street', 3)
    })
  }
  player.group.traverse((q) => q.layers.enable(3))
  const shopping = () => !driving && (mall.riding || below(p))
  function mission(next = stage) {
    if (next !== stage) {
      timer = 0
      step = 0
      if (next === 1) tally('mission started', { mission: 'ani' })
      if (next === 6) tally('mission finished', { mission: 'ani' })
    }
    stage = next
    const text = [
      ['STORY   /   01', 'Barev, Yerevan!', 'Meet Ani in the Cascade garden', 'talk'],
      ['STORY   /   01', 'Lost film', 'Find the film beside the bronze cat', 'camera'],
      ['STORY   /   02', 'City Circuit', 'Get in the red electric GT', 'car'],
      [
        'CIRCUIT   /   ' + (step + 1) + ' OF ' + roadCourse.length,
        'City Circuit',
        driving ? 'Drive through the gold checkpoints' : 'Return to your car to continue',
        'flag',
      ],
      [
        'STORY   /   03',
        'The Ascent',
        driving ? 'Park near the steps and get out' : 'Start at either staircase',
        'mountain',
      ],
      [
        'TERRACE   /   ' + (step + 1) + ' OF 5',
        'The Ascent',
        'Run to the next landing  ·  Hold Q for Ararat',
        'mountain',
      ],
      ['STORY   /   03', 'The last shot', 'Reach the lookout and press E', 'camera'],
      [
        'FREE ROAM',
        'The Cascade',
        'Pomegranates   ' + fruit.filter((f) => f.got).length + ' / ' + fruit.length,
        'mountain',
      ],
    ]
    if (!free && stage < 7) objective(...text[stage])
    else if (line.active)
      objective('ԵՐԵՎԱՆ    /    1967', 'Heritage ride', 'Hold Q for the outside view', 'mountain')
    else if (storePoint(p) && !nav.destination)
      objective(
        'ՆԱՐ-ԴՈՍ 75   /   YEREVAN CITY',
        basket.size ? 'Basket · ֏' + basket.total : 'Yerevan City',
        basket.size ? 'E to put back  ·  Pay at the red till' : 'Walk up to a display  ·  E to pick',
        'flag',
      )
    else if (shopping()) objective('ՀՅՈՒՍԻՍԱՅԻՆ   /   −1', 'Tashir Street', mall.guide(p), 'flag')
    else if (runIndex)
      objective(
        'ՀՅՈՒՍԻՍԱՅԻՆ   /   OPERA RUN',
        promenade[runIndex].name,
        'Follow the next gold marker',
        'flag',
      )
    else if (quest?.active) objective(...quest.lines)
    else if (trail.active)
      objective('PULPULAK TRAIL   /   ' + book.drank.size + ' OF 3', nav.name, 'Follow the gold route', 'flag')
    else if (diningCoords(p)) objective('ԼԱՎԱՇ   /   21 TUMANYAN', 'Lavash', visit.hint, 'flag')
    else if (!nav.destination && dist(p, lavashDoor) < 14)
      objective(
        'ԹՈՒՄԱՆՅԱՆ   /   21',
        'Lavash',
        driving ? 'E   Get out by the awning' : 'Teal awning · Armen’s at the back table',
        'flag',
      )
    else if (!nav.destination && neighbourCourt(p))
      objective('ԵՐԱԶ   /   ARABKIR', 'Adonts ' + neighbourCourt(p), 'Follow the arches to Adonts 6', 'home')
    else if (!nav.destination && ['yard', 'side', 'street'].includes(yerazPlace(p)))
      objective(
        'ԵՐԱԶ   /   ARABKIR',
        'Adonts 6',
        driving
          ? 'Park by the courtyard'
          : atLift()
            ? 'E   Lift to floor 6'
            : yerazPlace(p) === 'yard'
              ? 'Entrance 3 ahead  ·  Side arches to 6/1 & 4'
              : yerazPlace(p) === 'side'
                ? 'Walk through the tunnel into the yard'
                : 'Go round either corner  ·  Tunnels lead into the yard',
        'home',
      )
    else if (!nav.destination && yerazPlace(p) === 'park')
      objective('ԵՐԱԶ   /   ARABKIR', 'Yeraz park', 'Swan boats on the lake  ·  The red heart is south', 'flag')
    else if (!nav.destination && yerazPlace(p) === 'site')
      objective('ԵՐԱԶ   /   ARABKIR', 'Yeraz building site', 'These houses are still going up  ·  Park to the east', 'flag')
    else if (!nav.destination && siteName(p) === 'Cascade basketball')
      objective(
        'ԿԱՍԿԱԴ   /   TAMANYAN 2',
        'Free throws',
        'E at a white dot  ·  Three in a row wins ֏500',
        'flag',
      )
    else if (!nav.destination && siteName(p).endsWith('· Courtyard'))
      objective('ԿԱՍԿԱԴ   /   KENTRON', siteName(p), 'E at the door  ·  4 to view both listings', 'home')
    else if (!nav.destination && insideSummer(p))
      objective(
        'ԿԻՆՈ ՄՈՍԿՎԱ   /   TUMANYAN',
        'Summer Hall',
        p.y < 3.65
          ? 'Climb the central stair to the screen'
          : 'Explore the aisles   ·   Hold O for the back row',
        'flag',
      )
    else if (!nav.destination && monumentHint(p))
      objective(
        'ԿԱՍԿԱԴ   /   KENTRON',
        p.y >= deckHeight - 0.17 ? 'Monument' : 'Upper Cascade',
        monumentHint(p),
        'mountain',
      )
    else if (!nav.destination && siteName(p))
      objective(
        'ԿԱՍԿԱԴ   /   KENTRON',
        'Cascade',
        onSteps(p.x, p.z)?.z < -278
          ? 'Turn left and follow the fence to Monument'
          : onSteps(p.x, p.z)
            ? 'Hold Q for the Ararat view'
            : hill.local(p.x, p.z).z > 80 && hill.local(p.x, p.z).z < 110
              ? 'West on Isahakyan · Right for Parliament'
              : 'Climb either staircase   ·   M  Travel',
        'mountain',
      )
    else if (inCentre(p.x, p.z) && districtHere().name !== 'Kentron')
      objective(
        districtHere().hy + '   /   FREE ROAM',
        nav.name || 'Explore ' + districtHere().name,
        nav.destination ? 'Follow the gold route on the map' : 'H  Adonts   ·   C  Cascade   ·   M  Travel',
        nav.destination ? 'flag' : 'car',
      )
    else if (inCentre(p.x, p.z))
      objective(
        'ԿԵՆՏՐՈՆ   /   FREE ROAM',
        nav.name ||
          (inShahumyan(p)
            ? 'Shahumyan Garden'
            : nearSquare(p)
              ? 'Republic Square'
              : inAvenue(p) && avenueCoords(p)[1] > 83
                ? 'Northern Avenue'
                : 'Explore Kentron'),
        nav.destination
          ? 'Follow the gold route on the map'
          : inShahumyan(p)
            ? (show.active ? 'Y  Daylight' : 'Y  Fountain lights') + '   ·   M  Map'
            : nearSquare(p)
              ? (show.active ? 'Y  Daylight' : 'Y  Show') +
                (driving ? '   ·   G  Fountains' : '   ·   Hold O for view')
              : inAvenue(p) && avenueCoords(p)[1] > 83
                ? driving
                  ? 'T  Opera run   ·   M  Map'
                  : 'I  Tashir Street   ·   T  Opera run'
                : 'C  Cascade   ·   G  Republic Sq.   ·   M  Travel',
        nav.destination ? 'flag' : 'car',
      )
    else if (!inYeraz()) objective(...text[free ? 7 : stage])
    // Nothing to do here but walk: a phone keeps that quiet.
    el('mission').classList.toggle('roam', !nav.destination && english(el('chapter')).includes('FREE ROAM'))
    updateTarget()
  }
  function updateTarget() {
    if (inCentre(p.x, p.z) && (free || stage === 7)) {
      if (runIndex) {
        const q = promenade[runIndex]
        target = point(q.x, q.z)
        return
      }
      if (quest?.target) return void (target = quest.target)
      target =
        (trail.active || quest?.tap) && nav.destination && (!nav.destination.walk || !alley.active) && dist(p, nav.destination) < 55
          ? point(nav.destination.x, nav.destination.z)
          : nav.destination
            ? nav.marker
              ? point(nav.marker.x, nav.marker.z)
              : null
            : !driving && !atLift() && ['yard', 'side', 'street'].includes(yerazPlace(p))
              ? point(wayHome(p).x, wayHome(p).z)
              : null
      return
    }
    if (inYeraz()) {
      target = home.guide(p, driving)[2]
      return
    }
    if (free || stage === 7) target = null
    else if (stage === 0) target = ani
    else if (stage === 1) target = card
    else if (stage === 2) target = garage[0].pos
    else if (stage === 3) target = driving ? roadCourse[step] : car.pos
    else if (stage === 4 || stage === 5) {
      const local = hill.local(p.x, p.z)
      if (Math.abs(local.x) > 3) side = Math.sign(local.x)
      target = hillPoint(side * 20.4, stage === 4 ? 1.6 : -levels[step].end - 2.7)
    } else target = hillPoint(-7.16, -287.65)
  }
  const inYeraz = () => storyYard(p) && (free || (stage !== 3 && stage !== 5))
  function visitSite(site, u, v, heading = 0) {
    const dest=site.world(u,v)
    if(travel.request(dest,site===yard?'Adonts · Yeraz':'Cascade',()=>visitSite(site,u,v,heading)))return
    leaveStory()
    arcade.finish()
    home.resetVisit()
    nav.select(null, '')
    const q = site.world(u, v)
    warp(point(q.x, q.z), site.angle + heading)
    pitch = 0.065
    car = cityCar
  }
  function homeTravel(direct = false) {
    if (!direct) return visitSite(yard, 208, 114.12)
    home.resetVisit()
    leaveStory()
    arcade.finish()
    home.arrive()
    warp(V(X, F, Z + 4.02), PI + 0.467, 'apartment')
    car = garage[3]
    mission()
  }
  function visitSquare(holiday = false) {
    if(travel.request(overlook,'Republic Square',()=>visitSquare(holiday)))return
    leaveStory()
    arcade.finish()
    home.resetVisit()
    nav.select(null, '')
    warp(point(overlook.x, overlook.z), squareAngle + (holiday ? PI - (camera.aspect < 1 ? 0.023 : 0.08) : 0.031))
    pitch = 0.175
    car = squareCars.reduce((a, b) => (dist(a.pos, p) < dist(b.pos, p) ? a : b))
  }
  function toggleFountains() {
    if (!nearSquare(p) && !inShahumyan(p)) {
      if (travel.request(overlook, 'Republic Square', toggleFountains)) return
      visitSquare()
    }
    show.active = !show.active
    mission()
    toast(
      show.active
        ? inShahumyan(p)
          ? 'Շահումյանի այգի  ·  Fountain lights'
          : 'Երգող շատրվաններ  ·  Singing Fountains'
        : daylight.names[daylight.index],
    )
  }
  function driveKentron() {
    const [u, v] = avenueCoords(p)
    if (Math.abs(u) < 16 && v > 100 && v < 549) {
      const q = avenuePoint(u < 0 ? -5.4 : 5.71, v)
      return centreTravel({ ...q, yaw: avenueAngle })
    }
    if (onSteps(p.x, p.z) || siteName(p) === 'Cascade Gardens') {
      return centreTravel({ ...cascadeDrop, yaw: hill.angle + PI })
    }
    const q = inCentre(p.x, p.z) && dist(p, point(east + 6, south - 24)) > 60 ? p : pins[0]
    centreTravel(streets.nearest(q.x, q.z, true))
  }
  // On foot to a spot in the road: the pavement next to it, on the side with more room.
  function kerbside({ x, z }) {
    const road = streets.nearest(x, z)
    if (!road) return
    const { nx, nz, street } = road.edge, level = ground(road.x, road.z)
    // Further out where lanes run side by side.
    for (const out of [1.7, 1.1, 2.6, 3.6, 5, 7, 10, 14, 19])
      for (const side of [1, -1]) {
        const far = side * (street.w / 2 + out), q = { x: road.x - nz * far, z: road.z + nx * far }
        // Beside a bridge is the bottom of the gorge.
        if (Math.abs(ground(q.x, q.z) - level) > 1.5) continue
        if (!onMap(q.x, q.z, 0.36) || blocked(q.x, q.z, 0.36, ground(q.x, q.z))) continue
        const other = streets.nearest(q.x, q.z)
        if (other.d >= other.edge.street.w / 2 + 0.4) return q
      }
  }
  function centreTravel(location, arrived) {
    const dest=location??{x:east+2,z:south-24}
    const name=location?.name || location?.edge?.street?.en || (location?'Yerevan':'Opera')
    if(travel.request(dest,name,()=>centreTravel(location, arrived)))return
    setStorySet(false)
    leaveStory()
    arcade.finish()
    home.resetVisit()
    if (location?.visit) {
      const beside = location.kerb && kerbside(location)
      const place = beside ? point(beside.x, beside.z) : point(location.x, location.z, location.y)
      if (nearMetro(place.x, place.z) && location.y < 0) place.y = location.y
      warp(place, location.yaw)
      pitch = location.pitch
    } else if (location) {
      placeVehicle(
        driving && car !== garage[0] ? car : cityCar,
        location.x,
        location.z,
        location.yaw,
        location.edge?.street,
      )
      boost = 1
    } else {
      car = cityCar
      warp(point(east + 2, south - 24), 0.06)
    }
    if (typeof arrived === 'function') arrived()
  }
  function travelBar(panel) {
    const destinations = [
      ['C', 'Cascade'],
      ['G', 'Republic Square'],
      ['', 'Opera'],
      ['T', 'Northern Ave.'],
      ['A', 'Mount Aragats'],
      ['L', 'Lavash'],
      ['H', 'Adonts'],
      ['I', 'Underground'],
      ['U', 'Monument drive'],
    ]
    const buttons = destinations
      .map(
        ([key, place]) =>
          '<button data-travel="' +
          (key ? 'Key' + key : 'opera') +
          '">' +
          (key ? '<kbd>' + key + '</kbd>' : '') +
          place +
          '</button>',
      )
      .join('')
    const bar = '<nav class="destinations" aria-label="Fast travel"><small>FAST TRAVEL</small>' + buttons + '</nav>',
      map = panel.querySelector('.mapTrips')
    if (map) map.innerHTML = bar
    else panel.querySelector('.story-start').insertAdjacentHTML('beforebegin', bar)
    if (canTravelHome() && !trip.active) {
      const button = document.createElement('button')
      button.dataset.homecoming = ''
      button.textContent = 'Back in Yerevan'
      button.onclick = () => {
        showScene('')
        trip.start()
      }
      if (map) map.firstChild.append(button)
      else panel.querySelector('.destinations small').after(button)
      const wish = document.createElement('button')
      wish.textContent = leaveWish
      wish.onclick = () => {
        showScene('')
        wishes.start()
      }
      if (wishes.open) button.after(wish)
    }
    for (const b of panel.querySelectorAll('[data-travel]'))
      b.onclick = () => {
        showScene('')
        if (b.dataset.travel === 'opera') {
          transitionTrip(() => centreTravel(undefined, () => nav.select(null, '')))
        } else if (b.dataset.travel === 'KeyA') setOff(visitAragats)
        else action(b.dataset.travel)
      }
  }
  const metroPin = document.createElement('div')
  metroPin.id = 'metroEntry'
  metroPin.hidden = true
  el('hud').append(metroPin)
  const metroScreen = V()
  function showMetroEntry(hidden) {
    const q = !hidden && metroApproach(p)
    if (q) {
      metroScreen.set(q.x,q.y,q.z).project(camera)
      const {x,y,z}=metroScreen
      if (z>0 && z<1 && Math.abs(x)<.86 && y>-.65 && y<.62) {
        if (english(metroPin) !== q.label) metroPin.textContent = q.label
        metroPin.style.left = Math.round((x+1)*innerWidth/2)+'px'
        metroPin.style.top = Math.round((1-y)*innerHeight/2)+'px'
        metroPin.hidden = false
        return
      }
    }
    if (!metroPin.hidden) metroPin.hidden = true
  }
  const guide = buildingGuide(camera, streets, (place) => showScene('building', place))
  let roofView = null
  function showRoof(block, name, canWalk = true) {
    input.reset()
    paused = true
    quiet(true)
    keys.clear()
    stick.x = stick.y = 0
    const panel = el('panel')
    panel.hidden = false
    el('hud').hidden = true
    roofView = openRoofView(panel, camera, block, streets, name, () => showScene(''), canWalk)
  }
  const pauseSeasons = seasonControls(el('changeSeason'), () => p, icon)
  const cityKeys = new Set(['Building guide on foot', 'Cascade / Adonts', 'Drive Kentron', 'Republic Square fountains', 'Northern Avenue and Opera run', 'Tashir Street underground', 'Evening show at the square', 'Fountain panorama on foot', 'Monument drive / Lavash', 'Street photo on foot · P to return'])
  function showScene(name, place) {
    if (roofView) {
      roofView.dispose()
      roofView = null
      el('hud').hidden = photo
    }
    if (cake.active && name) return cake.press('Escape')
    if (narek.active && name) return narek.press('Escape')
    // The mountain has a map of its own.
    if (aragats.active && ['map', 'cityMap', 'districts'].includes(name)) {
      if (paused) showScene('')
      return aragats.press('KeyM')
    }
    if (outing.active && ['map', 'cityMap', 'districts'].includes(name)) {
      if (paused) showScene('')
      return outing.press('KeyM')
    }
    if (name !== 'wish') wishes.cancel()
    input.reset()
    const links = el('panel')
    if (!name) {
      paused = false
      links.hidden = true
      links.innerHTML = ''
      quiet(false, aragats.active ? aragats.driving : driving && !outing.active)
      keys.clear()
      previousMode = ''
      return
    }
    paused = true
    quiet(true)
    keys.clear()
    links.hidden = false
    stick.x = stick.y = 0
    if (name === 'wish') return wishes.show(links, () => showScene(''))
    if (name === 'postcard') return openKeepsake(links, place, () => showScene(''))
    if (name === 'building') {
      links.innerHTML =
        '<article class="buildingStory" role="dialog" aria-labelledby="guideTitle"><small></small><h1 id="guideTitle"></h1><p></p><div class="actions"><button class="primary">Back to the city</button></div></article>'
      links.querySelector('small').textContent = place.hy
      links.querySelector('h1').textContent = place.name
      links.querySelector('p').textContent = place.story
      if (place.more) {
        const more = document.createElement('p'),
          link = document.createElement('a')
        more.textContent = place.more.text
        Object.assign(link, { href: place.more.link, target: '_blank', rel: 'noopener noreferrer', textContent: place.more.site + ' ↗' })
        links.querySelector('p').after(more, link)
      }
      const plot =
        place.ring && buildingPart(streets, place.ring, east, south)
      if (plot && plot.id === place.id) {
        const view = document.createElement('button')
        view.textContent = 'See from above'
        view.onclick = () => showRoof(plot, place.name)
        links.querySelector('.actions').append(view)
      }
      const back = links.querySelector('button')
      back.onclick = () => showScene('')
      back.focus({ preventScroll: true })
      return
    }
    if (name === 'missions') {
      return missionBoard(links, {
        scores: records.scores,
        book,
        day: day.book,
        last: lastJob,
        trail,
        quest,
        near: aragats.active || outing.active ? null : atTap(),
        close: () => showScene(''),
        choose(id, actionName) {
          lastJob = id
          showScene('')
          if (aragats.active && mountainMissions.includes(id)) return aragats.again(id)
          // From the mountain you go home first. A phone goes on there when the city is open.
          if (aragats.active && !aragats.leave({ id, actionName })) return
          if (outing.active && placeOf(id) === outing.active && outing.again(id)) return
          if (outing.active) outing.leave()
          startJob(id, actionName)
        },
      })
    }
    if (name === 'radio') {
      links.innerHTML = `<article class="station">
        <small>ԵՐԵՎԱՆ &nbsp; / &nbsp; ՌԱԴԻՈ</small>
        <h1>Yerevan FM</h1>
        <p>Each car remembers its song. Press N to skip or choose a track for the car or home stereo.${live.length ? ' F changes the live station while you drive.' : ''}</p>
        ${live
          .map(
            ({ title, info, site }, i) => `
          <div class="record">
            <button data-track="${songs.length + 1 + i}" aria-pressed="${selectedTrack() === songs.length + 1 + i}">
              <b>LIVE</b><span>${title}<small>${info}</small></span>
            </button>
            ${site ? `<a href="${site}" target="_blank" rel="noopener noreferrer">Station ↗</a>` : ''}
          </div>`,
          )
          .join('')}
        ${songs
          .map(
            ({ title, info, by, source }, i) => `
          <div class="record">
            <button data-track="${i}" aria-pressed="${selectedTrack() === i}">
              <b>${String(i + 1).padStart(2,'0')}</b><span>${title}<small>${info}</small></span>
            </button>
            <a href="https://commons.wikimedia.org/wiki/File:${source}" target="_blank" rel="noopener noreferrer">${by} ↗</a>
          </div>`,
          )
          .join('')}
        <p class="licence">Tracks 01–04 and 09–11, including the edits, are licensed under
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.
          Track 12 is Grigory Esayan’s Eli Eli under
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>.
          Edits include excerpts, filtering, volume adjustments and fades.</p>
        <div class="actions">
          <button data-back>Back</button>
          <button data-resume class="primary">Resume</button>
          <button data-track="${songs.length}" aria-pressed="${selectedTrack() === songs.length}">Radio off</button>
        </div>
      </article>`
      links.scrollTop = 0
      links.querySelector('[data-back]').onclick = () => showScene('pause')
      links.querySelector('[data-resume]').onclick = () => showScene('')
      for (const button of links.querySelectorAll('[data-track]')) {
        button.onclick = () => {
          selectTrack(Number(button.dataset.track))
          showScene('')
        }
      }
      return
    }
    if (name === 'map' && shopping() && !mall.riding) {
      mall.directory(
        links,
        p,
        heading,
        () => showScene('cityMap'),
        () => showScene(''),
      )
      return
    }
    if ((name === 'map' || name === 'cityMap') && inCentre(p.x, p.z)) {
      nav.open(
        links,
        p,
        heading,
        () => {
          if (nav.destination) leaveStory()
          if (nav.name === parliamentWalk.name && !driving && dist(p, parliamentWalk.lookout) < 1)
            startParliamentWalk(nav.destination)
          mission()
          showScene('')
        },
        (location, arrived) => {
          showScene('')
          centreTravel(location, arrived)
        },
        () => showScene('districts'),
        driving,
      )
      travelBar(links)
      aragatsPin(links)
      return
    }
    const map = name === 'map' || name === 'districts'
    // On the mountain the pause leaves out what only Yerevan has.
    const up = aragats.active || !!outing.active
    links.innerHTML =
      '<article' + (map ? '' : ' class="pauseMenu"') + '><small>Barev, Yerevan!</small><h1>' +
      (map ? 'Story & activities' : 'Paused') +
      '</h1>' +
      // First, for somebody who cannot read the rest.
      (map ? '' : '<div class="pausePreferences">' + languageRow() +
        (up ? '' : '<div class="seasonOptions" role="group" aria-label="Season"></div>') + '</div>') +
      (map
        ? '<p class="story-start">Meet Ani on Tamanyan Street, drive around the sculpture garden and climb the Cascade for a photo of Ararat.</p>'
        : '<div class="keys">' +
          [
            ['Missions', 'J or 1–5'],
            ['Building guide on foot', 'N or ⓘ'],
            ['Move or drive', 'W A S D'],
            ['Orbit camera', 'Drag / ← →'],
            ['Sprint or boost', 'Shift'],
            ['Jump or drift', 'Space'],
            ['Talk or enter / exit car', 'E'],
            ['Look behind or see Ararat', 'Hold Q'],
            ['Wave', 'F'],
            ['Reset outside aim', 'R'],
            ['Map and fast travel', 'M'],
            ['Cascade / Adonts', 'C / H'],
            ['Drive Kentron', 'B'],
            ['Republic Square fountains', 'G'],
            ['Northern Avenue and Opera run', 'T'],
            ['Tashir Street underground', 'I'],
            ['Evening show at the square', 'Y'],
            ['Fountain panorama on foot', 'Hold O'],
            ['Aim', 'Right mouse / X'],
            [winter.value && !up ? 'Throw snowballs' : 'Spray water · hold for a stream', 'Click / K'],
            [winter.value && !up ? 'Make snowballs while aiming' : 'Refill water while aiming', 'R'],
            ['Switch shoulder while aiming', 'C'],
            ['Monument drive / Lavash', 'U / L'],
            ['Car radio · next / off', 'N'],
            ['Hide HUD for photos', 'P'],
            ['Street photo on foot · P to return', 'Shift + P'],
            ['Sound', 'V'],
            ['Pause', 'Esc'],
          ]
            .filter(([x]) => !up || !cityKeys.has(x))
            .map(([x, y]) => keyRow(x, y))
            .join('') +
          '</div>' + (up ? '' : '<p>Follow the gold marker for Ani’s story, or explore on your own. Press E beside any car, including passing traffic. Choose Cascade descent on the map for a downhill run. Find all ten pomegranates to unlock unlimited boost.</p>')) +
      '<div class="actions"><button class="primary" data-act="play">Resume</button>' +
      (map
        ? '<button data-act="centre">Drive Kentron</button><button data-act="adonts">Adonts · Yeraz</button><button data-act="home">Aram’s apartment</button><button data-act="garden">Cascade story</button><button data-act="descent">Cascade descent</button><button data-act="stairs">Stairs</button><button data-act="view">Ararat overlook</button><button data-act="top">Summit</button><button data-act="gt">Electric GT</button><button data-act="v0">Limone</button><button data-act="v1">Malocco</button><button data-act="v2">Saroyan Pub</button><button data-act="v3">Vardavar</button><button data-act="v4">Splash arcade</button>'
        : (outing.active && !outing.map ? '' : '<button data-act="map">Map &amp; travel</button>') + '<button data-act="missions">Missions</button>' +
          (up ? '<button data-act="leave">Back to Yerevan</button>' : '<button data-act="centre">Drive Kentron</button>') +
          '<button data-act="radio">Yerevan FM</button>' +
          (up ? '' : '<button data-act="time" class="touchOnly"></button>') + '<button data-act="sound" class="touchOnly"></button>' +
          (free ? '' : '<button data-act="free">Free roam</button>') +
          '<button data-act="graphics" title="Auto adjusts resolution and distant detail under load. Smooth reduces shadows and distant detail sooner. Sharp keeps full resolution.">Graphics · ' +
          quality.mode +
          '</button>' + (cityRecordings ? '<button data-act="city-sound"></button>' : '') + '<button data-act="full">Full screen</button>' +
          (up ? '' : '<button data-act="again">' + (!free || stage === 7 ? 'Replay story' : 'Cascade story') + '</button>')) +
      '</div></article>'
    if (!map) links.querySelector('.actions').append(followLine('menu'))
    // A phone keeps the time of day and the sound here, off the main screen.
    const labels = () => {
      for (const [act, text] of [
        ['time', 'Time · ' + daylight.names[daylight.index]],
        ['sound', 'Sound · ' + (audioOn() ? 'On' : 'Off')],
        ['city-sound', 'City sounds · ' + citySoundMode()],
      ]) {
        const button = links.querySelector(`[data-act="${act}"]`)
        if (button) button.textContent = text
      }
    }
    labels()
    for (let btn of links.querySelectorAll('button'))
      btn.onclick = () => {
        let a = btn.dataset.act
        if (a === 'time') {
          show.active = false
          daylight.skip()
          return labels()
        }
        if (a === 'sound') {
          el('sound').innerHTML = icon(toggleAudio() ? 'audio' : 'mute')
          return labels()
        }
        if (['map', 'radio', 'missions'].includes(a)) return showScene(a)
        if (a === 'leave') {
          showScene('')
          return outing.active ? outing.leave() : aragats.leave()
        }
        if (a === 'centre') {
          driveKentron()
          showScene('')
          return
        }
        if (a === 'graphics') {
          quality.cycle()
          btn.textContent = 'Graphics · ' + quality.mode
          try {
            localStorage.setItem('yerevan.graphics', quality.mode)
          } catch {}
          resize(quality)
          return
        }
        if (a === 'city-sound') {
          cycleCitySound()
          return labels()
        }
        if (a === 'full') {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {})
          else document.exitFullscreen()
        } else if (a === 'free') {
          leaveStory()
        } else if (a === 'again' || a === 'garden') {
          beginStory()
        } else if (a !== 'play') {
          visitActivity(a)
        }
        showScene('')
      }
    languageButtons(links)
    if (map) travelBar(links)
    else pauseSeasons(links)
  }
  function visitActivity(a) {
    // Preflight the same point that will be used for a warp or vehicle.
    // A failed transfer must leave the old story and car untouched.
    const name = ['Limone', 'Malocco', 'Saroyan Pub'][Number(a?.[1])]
    const cafe = /^v[0-2]$/.test(a) && stops.find(q => q.name === name && inCentre(q.x, q.z))
    const level = levels[a === 'view' ? 2 : 4]
    let target = cafe
    if (a === 'v4') target = stops[4]
    if (a === 'descent') target = hill.world(-20.45, -298)
    if (a === 'gt') target = gtAtGarden
    if (a === 'view' || a === 'top') target = hill.world(-7.16, -level.end - 3.35)
    if (target && travel.request(target, target.name || 'Cascade', () => visitActivity(a))) return
    if (a === 'adonts' || a === 'home') return homeTravel(a === 'home')
    if (a === 'stairs') return visitSite(hill, -20.45, 3.1)
    if (a === 'v3') return festival.start()
    leaveStory()
    arcade.finish()
    if (cafe) {
      nav.select(null, '')
      warp(cafe, hill.angle + Math.sign(hill.local(cafe.x, cafe.z).x) * PI / 2)
    }
    if (a === 'v4') {
      nav.select(null, '')
      warp(stops[4], hill.angle)
    }
    if (a === 'descent') {
      setStorySet(false)
      home.resetVisit()
      const chosen = driving && car !== garage[0] ? car : cityCar
      const q = target
      nav.select(null, '')
      placeVehicle(chosen, q.x, q.z, PI + hill.angle)
      boost = 1
      toast('Cascade descent  ·  Hold W to roll, Shift to boost', 4)
    }
    if (a === 'view' || a === 'top') {
      visitSite(hill, -7.16, -level.end - 3.35, PI + 0.154)
      pitch = -0.092
    }
    if (a === 'gt') {
      respawnCar()
      nav.select(null, '')
      const spot = hill.local(car.pos.x, car.pos.z)
      warp(hillPoint(spot.x, spot.z + 2.5), hill.angle)
    }
  }
  function park() {
    if (!driving || p !== car.pos) return
    car.lights(false)
    // If the player fast-travels during a jump, let the old car finish falling.
    if (car.body.hang > 0 || (car.body.tip && !car.body.over) || Math.abs(car.body.vertical) > 0.4)
      car.hit = {
        time: 0,
        v: hSpeed.clone(),
        spin: car.body.yawRate,
        yaw: car.group.rotation.y,
      }
  }
  function warp(pos, a, scene = 'city') {
    setStorySet(scene === 'apartment')
    if (trip.active) trip.exit()
    replies.clear()
    alley.reset()
    endPiano()
    endPerformance()
    visit.reset()
    line.reset()
    mall.reset()
    runIndex = 0
    conversation(null)
    input.reset()
    park()
    onHisFeet()
    roof = null
    snap = 0
    onFoot.reset()
    driving = false
    carRadio(null)
    player.group.visible = true
    p = player.pos
    p.copy(pos)
    velocity.set(0, 0, 0)
    jumpV = air = carSpeed = 0
    look = 0
    pitch = 0
    zoom = 1
    pitchSlope = 0
    player.group.rotation.y = PI - a
    yaw = a
    updateTarget()
    nearby = null
    previousMode = ''
    mission()
  }
  // Another car may have been left in a fast travel or recovery spot.
  // Search along the road or landing, keeping both bumpers clear.
  function parkingSpot(v, x, z, angle, level) {
    const q = freeSpot(
      { x, z, yaw: angle },
      {
        height: (x, z) => point(x, z, level).y,
        closed: (q) =>
          [-1.35, 0, 1.35].some((s) => {
            const X = q.x + Math.sin(q.yaw) * s,
              Z = q.z - Math.cos(q.yaw) * s
            return !onMap(X, Z, 0.94) || blocked(X, Z, 0.94, q.y) || carWall(X, Z, 0.94, q.y)
          }),
        taken: (q, roomy) => touches(q, contacts.cars, v, roomy),
        road: (x, z) => {
          if (!inCentre(x, z) || onSteps(x, z)) return null
          const r = streets.nearest(x, z, false, point(x, z, level).y)
          return r && { x: r.x, z: r.z, d: r.d, yaw: r.yaw, w: r.edge.street.w }
        },
      },
    )
    return Object.assign(point(q.x, q.z, level), { yaw: q.yaw })
  }
  function placeVehicle(v, x, z, angle, street) {
    endPerformance()
    line.reset()
    mall.reset()
    if (car !== v) park()
    const spot = parkingSpot(v, x, z, angle, street ? roadLevel(street) : undefined)
    v.pos.copy(spot)
    v.pos.y += 0.008
    v.group.rotation.set(0, PI - spot.yaw, 0, 'YXZ')
    if (inCentre(x, z) && !onSteps(x, z)) alignToRoad(v)
    v.hit = null
    v.body = chassis()
    // Back on the road it is as good as new. That goes for R too.
    contacts.mend(v)
    ride(v)
  }
  function startParliamentWalk(route) {
    alley.start(route)
    toast('Isahakyan → Baghramyan  ·  Hold W to walk', 4)
  }
  function leaveStory() {
    if (free) return
    free = true
    mission(0)
  }
  function beginStory() {
    if(travel.request(start,'Cascade',beginStory))return
    arcade.finish()
    home.resetVisit()
    nav.select(null, '')
    free = false
    step = timer = 0
    respawnCar()
    mission(0)
    warp(start, hill.angle + 0.09)
    pitch = 0.06
  }
  function respawnCar() {
    park()
    car = garage[0]
    car.body = chassis()
    contacts.mend(car)
    const spot = parkingSpot(car, gtAtGarden.x, gtAtGarden.z, gtAtGarden.yaw)
    car.pos.copy(spot)
    car.pos.y += 0.008
    car.hit = null
    car.group.rotation.set(0, PI - spot.yaw, 0, 'YXZ')
    carSpeed = steer = 0
    hSpeed.set(0, 0, 0)
    rideYaw = spot.yaw
    boost = 1
  }
  function reset() {
    if (inCentre(p.x, p.z)) {
      const stairPos = onSteps(p.x, p.z)
      if (stairPos) {
        const k = Math.sign(stairPos.x || -1)
        const flight = levels.find((l) => -stairPos.z <= l.end + 18) || levels.at(-1)
        const down = driving && Math.cos(rideYaw - hill.angle) < 0
        const q = hill.world(k * 20.45, down ? -flight.end - 12 : -flight.s + 4)
        if (driving) placeVehicle(car, q.x, q.z, hill.angle + (down ? PI : 0))
        else warp(point(q.x, q.z), hill.angle)
        return
      }
      const q = streets.nearest(p.x, p.z, false, p.y)
      if (driving) placeVehicle(car, q.x, q.z, q.yaw, q.edge.street)
      else warp(point(q.x, q.z, roadLevel(q.edge.street)), q.yaw)
      return
    }
    // The apartment has its own interior coordinates. Always recover
    // outside it on the mapped Adonts court, never on the old test course.
    if (inside(p)) return homeTravel(upstairs(p))
    if (driving) {
      const q = adontsDrop
      placeVehicle(car, q.x, q.z, yard.angle - PI / 2)
    } else homeTravel()
  }
  function ride(v) {
    if (v.parked) {
      v = cars.borrow(v, garage)
      if (!v) return
    }
    stalled = null
    conversation(null)
    input.reset()
    const moving = cars.claim(v, garage)
    const inherited = v.hit?.v
    onHisFeet()
    roof = null
    landingTime = 0
    car = v
    carRadio(v)
    car.hit = null
    air = jumpV = wave = 0
    p = car.pos
    driving = true
    player.group.visible = false
    steer = 0
    rideYaw = PI - car.group.rotation.y
    if (inherited) hSpeed.copy(inherited)
    else hSpeed.set(Math.sin(rideYaw) * moving, 0, -Math.cos(rideYaw) * moving)
    carSpeed = hSpeed.x * Math.sin(rideYaw) - hSpeed.z * Math.cos(rideYaw)
    pitchSlope = 0
    driveBoom = 1
    yaw = rideYaw
    pitch = 0
    look = 0
    lastDrag = -5
    if (!free && stage === 2 && car === garage[0]) {
      mission(3)
      say('Ani', 'Take the long way around the block. Let’s see how fast you are!', 4)
    } else {
      toast(car.service === 'niva' ? 'White Niva  ·  Շնորհավոր  ·  Space to drift' : 'Shift to boost  ·  Space to drift')
      mission()
    }
  }
  function besideCar() {
    const a = rideYaw
    for (const [side, front] of [
      [-1.81, 0],
      [1.81, 0],
      [0, -3.1],
      [0, 3.1],
      [-2.6, 0],
      [2.6, 0],
    ]) {
      const q = point(
        p.x + side * Math.cos(a) + front * Math.sin(a),
        p.z + side * Math.sin(a) - front * Math.cos(a),
      )
      if (inCentre(q.x, q.z)) q.y = ground(q.x, q.z, p.y)
      if (onMap(q.x, q.z, 0.36) && Math.abs(q.y - p.y) < 1.65 && !overlaps(q.x, q.z)) {
        return q
      }
    }
  }
  function exit() {
    const q = besideCar()
    if (!q) return toast('Move away from the wall first')
    warp(q, rideYaw)
    mission()
  }
  let notebookReplyUntil = 0
  const terraceChat = supperConversation()
  let speaker = null,
    until = 0
  function conversation(body, seconds = 5) {
    if (speaker && (inAlba(speaker.pos) || speaker.terrace || speaker.counter)) el('dialog').textContent = ''
    terraceChat.close()
    if (speaker) speaker.group.userData.talking = false
    speaker?.portrait?.(false)
    speaker = body
    speaker?.portrait?.(true)
    el('hud').classList.toggle('chatting', !!speaker && !inAlba(speaker.pos))
    until = t + seconds
    if (speaker) {
      speaker.group.userData.talking = true
      const duration = terraceChat.start(speaker, t)
      if (duration) until = t + duration
    }
  }
  function atLift() {
    if (driving || !inCourt(p)) return false
    const q = yard.local(p.x, p.z)
    return Math.abs(q.x - X) < 1.89 && q.z > 20.45 && q.z < 23.45
  }
  let dinner = null
  const album = filmWalk()
  const atBoard = () =>
    !driving &&
    !arcade.type &&
    (dist(p, chessCorner.origin) < 2.65 ||
      dist(p, chessTable) < 2.12 ||
      dist(p, chess76) < 2.36 ||
      atChess(p))
  function atTap() {
    if (driving || arcade.type || air || !inCentre(p.x, p.z)) return
    const q = nearestTap(p)
    if (q && dist(p, q) < tapRange(q) && Math.abs(p.y - ground(q.x, q.z)) < 1.24) return q
  }
  function invitation() {
    return !driving && !air && !arcade.type && !speaker && !line.active && invitationAt(p)
  }
  const movieStar = () => !driving && !arcade.type && !air && !atChess(p) && findStar(p)
  const atLavash = () => !arcade.type && !driving && lavashEntrance(p)
  function joinArmen() {
    if (dinner) return
    input.reset()
    conversation(null)
    keys.clear()
    nav.select(null, '')
    el('hud').hidden = true
    tally('mission started', { mission: 'khinkali' })
    dinner = supper((reward) => {
      dinner = null
      keys.clear()
      el('hud').hidden = photo = false
      visit.returnToTable(reward)
      if (reward) {
        fast = 10 + reward * 5
        records.record('khinkali', mealResult(reward).stars)
        if (book.stamp('khinkali')) collected('khinkali')
        else toast('Բարի ախորժակ   ·   ' + Math.round(fast) + ' s sprint boost')
      }
      mission()
    }, (dt, age, first, mishaps) => {
      t += dt
      visit.reaction(dt, age, first, mishaps, t, p)
      portrait()
    })
  }
  function atCounter() {
    return !driving && !arcade.type && !air && atDesk(p)
  }
  function cityBus() {
    const destinations = [
      ridgeWalk,
      ...busRoutes.slice(1, -1).map(([, title]) => pins.find((q) => q.name === title)),
      tumanyanLift,
    ]
    const menu = counterMenu()
    menu.innerHTML = `<article class="kilikia"><small>ԿԻԼԻԿԻԱ &nbsp; / &nbsp; ԿԵՆՏՐՈՆ</small><h1>City shuttle</h1><p>Free travel · 01 starts the ridge walk · 05 stops by the Tashir lift.</p>
    ${busRoutes.map(([n, name, hy], i) => `<button class="dish" data-bus="${i}"><b>${n} &nbsp; ${name}</b><span>${hy}</span></button>`).join('')}
    <div class="actions"><button id="closeStation">Back to the hall</button></div></article>`
    el('closeStation').onclick = () => showScene('')
    menu.querySelectorAll('[data-bus]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.bus)
          const q = destinations[i]
          showScene('')
          centreTravel(q.lookout || q.walk.at(-1), () => {
            nav.select(null, '')
            if (q === ridgeWalk) {
              const drop = streets.nearest(q.curb.x, q.curb.z)
              nav.select({ ...drop, ...q, drop }, q.name)
            }
            actionSound('confirm')
            toast('Կիլիկիա   →   ' + busRoutes[i][1], 3.5)
          })
        }),
    )
  }
  function interact() {
    if (climber.active || faller.down) return
    if (scooter.falling) return
    if (scooter.active) return scooter.leave()
    if (el('prompt').dataset.text === 'Ride the scooter' && scooter.take(p)) {
      endPerformance()
      conversation(null)
      if (!handheld.matches) toast('Shift to go faster   ·   E to get off', 4)
      return
    }
    if (speaker?.terrace || speaker?.counter) return conversation(null)
    if (!driving && !speaker && taxi.ready(p)) return softly(rideToAragats)
    if (!driving && care.takes(el('prompt').dataset.text)) return care.press()
    if (!driving && el('prompt').dataset.text === screenPrompt) return bigScreen.open()
    if (!driving && el('prompt').dataset.text === gerdaPrompt) return showScene('building', gerdaCard)
    if (!driving && el('prompt').dataset.text === lakeCar.text) return lakeCar.go()
    if (!driving && !speaker && !air && !arcade.type && valet.ready(p)) {
      keys.clear()
      input.reset()
      return valet.start()
    }
    if (toys.active || (!driving && !speaker && !air && !arcade.type && toys.ready(p))) return toys.use(p)
    if (!driving && wishes.prompt && el('prompt').dataset.text === wishes.prompt) return wishes.read()
    if (coffeeShot) {
      coffeeShot = null
      return
    }
    const invite = invitation()
    if (invite) return join(invite)
    if(!driving && streetCrews.label && !speaker && !arcade.type){
      keys.clear()
      input.reset()
      el('hud').hidden=true
      feast=streetCrews.open(()=>{
        feast=null
        el('hud').hidden=false
        keys.clear()
        quality.reset()
      })
      return
    }
    if (line.active) return arriveByCabin()
    if (venue()) {
      if (atBakery(p)) return cake.offer()
      const station = platformAt(p)
      if (station >= 0) {
        const { id, gate } = stations[station]
        return void outing.begin('metro', { station: id, gate })
      }
      if (inMansion(p, true)) {
        if (roomShot) roomShot = null
        else {
          roomShot = { start: t, point: mansion.local(p.x, p.z) }
          toast('Move or press E to return', 1.42)
          chime()
        }
        return
      }
      if (atMural(p)) {
        const result = ensemble.tap(t)
        if (result === 'hit' || result === 'miss') collegeBeat(result === 'hit')
        return
      }
      if (westView) return leaveWestView()
      if (inBelfry(p) || lookoutLift(p)) {
        const hotel = lookoutLift(p)
        westView = { yaw, pitch, hotel, start: t }
        if (hotel) {
          yaw = -2.902
          pitch = -0.124
          actionSound('confirm')
          toast('Look around with the mouse or arrow keys', 3.1)
        } else {
          bellTime = t
          churchBells()
        }
        return
      }
      const note = notebook.interact(p)
      if (note) {
        yaw =
          headingTo(
            p,
            note.reward ? universityCorner.world(...studentPoint) : hotelSite.world(...receptionist),
          ) - (note.reward ? 0.155 : 0)
        pitch = note.reward ? 0.01 : -0.065
        player.group.rotation.y = PI - yaw
        say(note.name, note.text, 6)
        if (note.destination) {
          const q = note.destination,
            drop = streets.nearest(q.x, q.z, true)
          nav.select({ ...drop, ...q, drop }, q.name)
          chime()
        } else if (note.reward) {
          nav.select(null, '')
          money(note.reward)
          notebookReplyUntil = t + 6
          toast('Notebook returned   ·   +֏1,000', 4.5)
          chime(true)
        } else {
          fast = Math.max(fast, 18)
          toast('Coffee   ·   18 seconds of sprint', 2.4)
        }
        return
      }
      if (poolside(p)) {
        const duck = pond.lineUp(t)
        yaw = headingTo(p, duck)
        pitch = 0.087 + Math.atan2(duck.y - p.y - 1.621, Math.hypot(duck.x - p.x, duck.z - p.z))
        player.group.rotation.y = PI - yaw
        return
      }
      if (atGrill(p)) {
        if (!khorovats.active) {
          yaw = headingTo(p, brazier)
          pitch = -0.067
          player.group.rotation.y = PI - yaw
        }
        splashResult(khorovats.tap(t))
        return
      }
      if (gameOfThree.zone(p)) {
        yaw = gameOfThree.angle(p)
        pitch = 0.037
        player.group.rotation.y = PI - yaw
        gameOfThree.tap(p, t)
        return
      }
      if (atPoetLanding()) {
        yaw = toumanian.angle + PI
        lookingDownUntil = t + 6
        pitch = -0.36
        player.group.rotation.y = PI - yaw
        say('Հովհաննես Թումանյան', '54 steps, one for every year of the poet’s life.   ·   1869–1923', 6)
        chime()
        return
      }
      if (atPiano(p) || atMusic(p)) {
        if (pianoTime) endPiano()
        else {
          pianoTime = 0.001
          el('hud').style.visibility = 'hidden'
          lesson = atMusic(p)
          stopPiano = lakeInterlude(lesson)
        }
        return
      }
      const purchase = basket.act(p, cash)
      if (purchase) {
        if (purchase.price) {
          money(-purchase.price)
          fast = Math.max(fast, purchase.boost)
        }
        mission()
        chime(!!purchase.price)
        toast(purchase.text, 3.5)
      } else if (atSchool(p) || byMuseum(p) || atChamber(p)) {
        if (listening) endPerformance()
        else {
          listening = true
          venueMusic('alagyaz')
          toast('Alagyaz   ·   Komitas on piano   /   1912', 4)
        }
      } else {
        endPerformance()
        keys.clear()
        input.reset()
        velocity.set(0, 0, 0)
        footSpeed = runIndex = wave = 0
        nav.select(null, '')
        photo = false
        if (atCinema(p)) kino.begin()
        else if (enterRail(p)) rail.begin(enterRail(p))
        else if (atBike(p)) bike.begin()
        else if (atAssembly(p)) assembly.begin()
        else concert.begin()
      }
      return
    }
    const direction = boarding()
    if (direction) {
      conversation(null)
      visit.reset()
      input.reset()
      velocity.set(0, 0, 0)
      keys.clear()
      nav.select(null, '')
      air = jumpV = footSpeed = runIndex = 0
      roof = nearby = null
      line.begin(direction)
      pitch = -0.079
      yaw = Math.PI + 0.317
      mission()
      return
    }
    if (atCounter()) return cityBus()
    if (mall.riding) return
    const tap = atTap()
    if (tap) {
      if (sip) return
      fast = Math.max(fast, 18)
      sip = { q: tap, start: t }
      mealSound('sip')
      const result = trail.drink(tap, p)
      if (result.stars) records.record('water', result.stars)
      if (result.first) {
        money(700)
        chime(true)
      }
      if (trail.active || result.stars) mission()
      toast(result.message, result.stars ? 5 : 2.7)
      return
    }
    const star = movieStar()
    if (star) {
      const { fresh, count, prize } = album.discover(star)
      if (prize) money(prize)
      if (fresh) chime(!!prize)
      say(star.hy, star.name.split(' (')[0], 2.76)
      toast(
        'Film stars   ·   ' +
          count +
          ' / ' +
          filmStars.length +
          (prize
            ? '   + ֏ ' + prize.toLocaleString('en-US')
            : count < 5
              ? '   ·   Five stars earn ֏ 1,000'
              : ''),
        3,
      )
      return
    }
    if (flameView) return
    const votive = !driving && !arcade.type && !air && (candleAt(p) || zoravorCandle(p))
    if (votive) {
      votive.visible = true
      if (inZoravor(p)) {
        flameView = { votive, age: 0 }
        votive.scale.setScalar(0.001)
      }
      actionSound('votive')
      toast('Մոմ վառեցիր   ·   Candle lit', 3)
      return
    }
    if (!driving && !arcade.type && !air && canLay(p)) {
      layFlower(p)
      toast('In remembrance   ·   Հիշում ենք', 3)
      return
    }
    if (!driving && !arcade.type && !air && penalties.kick(p, yaw, pitch)) {
      nearby = null
      player.group.rotation.y = PI - yaw
      velocity.set(0, 0, 0)
      return
    }
    if (!driving && !arcade.type) {
      const q = mall.action(p)
      if (q?.g) {
        if (air) return
        if (nav.name === tashirStop.name || nav.destination?.gallery) nav.select(null, '')
        input.reset()
        conversation(null)
        nearby = null
        keys.clear()
        velocity.set(0, 0, 0)
        roof = null
        air = jumpV = footSpeed = footSlope = wave = look = 0
        runIndex = 0
        mall.beginRide(q)
        mission()
        return
      }
      if (shopping()) {
        if (q) mall.arrive(p)
        if (q?.craft) return shopCraft(counterMenu(), q.craft)
        if (q?.exhibit) {
          velocity.set(0, 0, 0)
          input.reset()
          keys.clear()
          photo = false
          el('hud').hidden = false
        }
        if (q) mall.use(q, money, cash, (n) => (fast = Math.max(n, fast)))
        return
      }
    }
    if (atBoard()) {
      conversation(null)
      return parkMenu(
        counterMenu(),
        (amount) => {
          money(amount)
          chime(true)
        },
        () => showScene(''),
        atChess(p)
          ? 'square'
          : dist(p, chessTable) < 2.12
            ? 'market'
            : dist(p, chess76) < 2.36
              ? 'courtyard'
              : 'park',
      )
    }
    if (!driving && diningCoords(p)) return visit.use()
    if (atLavash()) {
      input.reset()
      conversation(null)
      nav.select(null, '')
      keys.clear()
      visit.begin(1)
      return
    }
    const mappedLift = atLift()
    if (canRun() && !nearestCar()) return startRun()
    if (
      !driving &&
      home.use(mappedLift ? V(X, 0, Z + 5.6) : p, {
        warp: (v, a) => {
          if (v.x === X && v.y === 0) {
            // The mapped lobby stands 5.55 m further back than the story one.
            visitSite(yard, v.x, v.z - 5.55, a)
          } else warp(v, a, 'apartment')
        },
        money,
        boost: (n) => (fast = Math.max(fast, n)),
        look: (a, b) => {
          yaw = a
          pitch = b
        },
      }, mappedLift)
    )
      return
    if (inside(p)) return
    if (arcade.type) {
      arcade.finish()
      return
    }
    stop = driving ? -1 : stops.findIndex((v) => dist(p, v) < 2.44 && inCentre(p.x, p.z) !== !!v.story)
    const available = driving ? null : nearestCar()
    if (!driving && stop >= 0 && !available) {
      arcade.enter(stop)
      return
    }
    if (driving) {
      if (car.body.hang > 0.055 || car.body.clearance > 0.18) toast('Wait until the wheels touch down')
      else if (hSpeed.length() < 4.5) exit()
      else toast('Slow down to get out')
      return
    }
    if (available && nearby?.kind !== 'person') return ride(available)
    if (!free && stage === 0 && dist(p, ani) < 3.35) {
      mission(1)
      conversation(people.crowd[0].body, 6.2)
      yaw = headingTo(p, card)
      pitch = 0
      say('Ani', 'Բարև! I left a roll of film by the bronze cat. Can you bring it back before sunset?', 6.2)
      chime()
    } else if (!free && stage === 6 && inCentre(p.x, p.z) && dist(p, target) < 3.3) {
      yaw = PI + 0.227
      pitch = -0.121
      player.group.rotation.y = PI - yaw
      snap = 4.8
      money(5000)
      free = true
      mission(7)
      chime(true)
      say('Ani', 'That’s the one. Both peaks, the Opera, all of Yerevan. Շնորհակալություն!', 7)
      toast('Story complete   ·   + ֏ 5,000', 5)
    } else if (nearby?.kind === 'person') {
      if (nearby.joinFestival) return festival.start(0, p)
      wave = 2
      const [who, line] = (inCentre(p.x, p.z) ? kentronTalks : talks)[nearby.index]
      if (inAlba(p) && inAlba(nearby.body.pos)) {
        say(
          who,
          'Բարի գալուստ։ Three ducks in the pool. Spray all three in twelve seconds and I’ll give you 750 dram. Please spare the towels.',
          6,
        )
        conversation(nearby.body, 5.7)
        return
      }
      const atEasels = artists.site.local(p.x, p.z)
      const marketLine =
        atEasels.z > 2 &&
        atEasels.z < 28 &&
        Math.abs(atEasels.x) < 5.4 &&
        {
          0: 'Տե՛ս։ That orange roof is my building. He even painted the washing on the balcony.',
          3: 'See those two peaks? I bought the Ararat print. Now I have a view from my kitchen.',
          4: 'I came here for a walk. I’m going home with three paintings.',
        }[nearby.index]
      const local = nearby.body.group.userData.localName
      say(
        local || who,
        nearby.body.group.userData.student && notebook.state === 'returned'
          ? 'No more excuses. I should study.'
          : nearby.body.group.userData.marketLine || marketLine || line,
      )
      conversation(nearby.body)
      player.group.rotation.y = PI - headingTo(p, nearby.body.pos)
    } else {
      wave = 2.4
      if (target) yaw = headingTo(p, target)
    }
  }
  function canAim() {
    if (outing.active) return false
    if (aragats.active) return aragats.canAim && !paused
    if (cake.active || narek.active || day.active || valet.active || toys.active || scooter.active || scooter.falling) return false
    if (ensemble.active || festival.active) return false
    if (
      line.active ||
      concert.active ||
      bike.active ||
      assembly.active ||
      kino.active ||
      rail.active
    )
      return false
    return !diningCoords(p) && !shopping() && !inside(p) && !home.busy && !photo && !paused && snap <= 0
  }
  function visitMonumentRoute() {
    if (travel.request(cascadeDrop, 'Cascade', visitMonumentRoute)) return
    leaveStory()
    const q = scenic(streets, cascadeDrop, streets.nearest(adontsDrop.x, adontsDrop.z))
    nav.select(q, 'Adonts via Monument')
    centreTravel({ ...cascadeDrop, yaw: hill.angle + PI })
    toast('Saralanj → Victory Park → Lambada → Adonts', 5)
  }
  function visitLavash() {
    if (travel.request(lavash.world(0, 6.51), 'Lavash', visitLavash)) return
    leaveStory()
    arcade.finish()
    nav.select(null, '')
    home.resetVisit()
    const q = lavash.world(0, 6.51)
    warp(point(q.x, q.z), lavash.angle)
    pitch = 0.187
  }
  // A browser can defer a transition callback by a frame. Supersede an
  // active load now, and ignore any callback cancelled before it ran.
  function transitionTrip(change) {
    if (travel.busy) return change()
    queuedTrip = change
    return softly(() => {
      if (queuedTrip !== change) return
      queuedTrip = undefined
      change()
    })
  }
  let going = false
  function action(k) {
    if (queuedTrip && k === 'Escape') {
      queuedTrip = undefined
      return
    }
    if(travel.busy) {
      if(k==='Escape')return travel.back()
      if(!/^Key[CHGTULI]$/.test(k))return
    }
    if (aragats.active && !paused && k !== 'KeyV') return aragats.press(k)
    if (outing.active && !paused && k !== 'KeyV') return outing.press(k)
    if (roofView) return roofView.action(k)
    if (valet.active && k !== 'KeyV') return valet.press(k)
    if (feast) return feast.press(k)
    if (bigScreen.active && k !== 'KeyV') return bigScreen.press(k)
    if (day.active && k !== 'KeyV' && day.press(k)) return
    // On the way through the wedding day nothing else begins.
    if (day.active && !/^(Key[WASDQV]|Space|Shift|Arrow)/.test(k)) return
    if (cake.active && k !== 'KeyV') return cake.press(k)
    if (narek.active && k !== 'KeyV') return narek.press(k)
    if (ensemble.active && ['Escape', 'KeyM'].includes(k)) {
      ensemble.reset()
      if (k === 'Escape') return
    }
    if (westView && ['Escape', 'KeyM'].includes(k)) {
      leaveWestView()
      if (k === 'Escape') return
    }
    if (pianoTime && ['Escape', 'KeyM'].includes(k)) {
      endPiano()
      if (k === 'Escape') return
    }
    if (festival.active && k !== 'KeyV') {
      if (k === 'KeyM') {
        festival.hide()
        return showScene('map')
      }
      if (k !== 'Space' || festival.frozen) return festival.press(k)
    }
    if (dinner) return dinner.press(k)
    if (mall.exhibit.press(k)) return
    if (kino.active && k !== 'KeyV') return kino.press(k)
    if (rail.active && k !== 'KeyV') return rail.press(k)
    if (bike.active && k !== 'KeyV') return bike.press(k)
    if (assembly.active && k !== 'KeyV') return assembly.press(k)
    if (concert.active && k !== 'KeyV') {
      concert.press(k)
      return
    }
    if (!paused && k === 'Escape' && visit.cancel()) return
    if (home.busy) return
    if (k === 'Escape' || k === 'KeyM') {
      if (photo) {
        photo = false
        el('hud').hidden = false
        return
      }
      return showScene(paused ? '' : k === 'KeyM' ? 'map' : 'pause')
    }
    if (k === 'KeyJ' && !photo && (!paused || el('panel').querySelector('.missionList')))
      return showScene(paused ? '' : 'missions')
    if (paused)
      return el('panel')
        .querySelector('[data-travel="' + k + '"]')
        ?.click()
    if (trip.active && k === 'Enter' && !photo && !speaker && !pianoTime) return trip.advance()
    if (k === 'KeyN' && !driving && !inside(p) && guide.nearest() && !photo)
      return showScene('building', guide.nearest())
    if (line.active && k !== 'KeyE' && k !== 'KeyP') return
    if (k === 'Digit2' && !photo) return takeInvitation('nardi')
    if (k === 'Digit3' && !photo) return workTheLot()
    if (k === 'Digit5' && !photo) return chapter('cake')
    if (k === 'Digit4' && !photo) return narek.start()
    if (k === 'Digit1' && !photo) return festival.start()
    if (!going && ((k === 'KeyC' && !focus.aiming) || (k === 'KeyL' && !arcade.type) || /^Key[HUIBGT]$/.test(k)))
      return transitionTrip(() => {
        going = true
        try {
          action(k)
        } finally {
          going = false
        }
      })
    if (k === 'KeyC' && !focus.aiming) return visitSite(hill, -9.1, 36.8, 0.09)
    if (k === 'KeyH') return visitSite(yard, 208, 114.12)
    if (k === 'KeyU') return visitMonumentRoute()
    if (k === 'KeyL' && !arcade.type) return visitLavash()
    if (k === 'KeyI') return centreTravel(tashirStop.walk.at(-1), () => nav.select(null, ''))
    if (k === 'KeyB') return driveKentron()
    if (k === 'KeyG') return visitSquare()
    if (k === 'KeyT') return visitAvenue()
    if (k === 'KeyZ') {
      show.active = false
      toast(daylight.skip() + '  ·  Z to change time')
      return
    }
    if (k === 'KeyY') return toggleFountains()
    if (k === 'KeyP') {
      eyePhoto = !photo && !driving && held('ShiftLeft', 'ShiftRight')
      input.reset()
      photo = !photo
      el('hud').hidden = photo
    }
    if (k === 'KeyX' && canAim()) {
      if (focus.held) input.reset()
      else focus.toggled = !focus.toggled
    }
    if (k === 'KeyC' && canAim() && focus.aiming && !driving) focus.side *= -1
    if (toys.active && (k === 'Space' || k === 'KeyR')) return k === 'Space' ? toys.horn() : undefined
    if (k === 'KeyR' && !mall.riding) {
      if (visit.retry()) return
      if (focus.aiming) {
        if (focus.reload()) splashSound(focus.snow ? 'pack' : 'pump')
        return
      }
      arcade.finish()
      reset()
    }
    if (k === 'KeyK' && canAim()) focus.queue()
    if (k === 'KeyN' && driving) nextTrack()
    if (k === 'KeyF' && driving) nextStation()
    if (k === 'KeyE') interact()
    // An open message gets its heart first, then the dog beside it its food.
    if (k === 'KeyF' && !driving && (wishes.heart() || scooter.active || !care.feed())) {
      if (!focus.aiming) focus.linger = 0
      wave = 2.85
      people.greet(p, replies.say)
    }
    if (k === 'KeyV') el('sound').innerHTML = icon(toggleAudio() ? 'audio' : 'mute')
    if (k === 'Space' && !scooter.falling && !shopping() && !diningCoords(p) && !inside(p) && !driving && air <= 0 && !climber.active && !faller.down && !faller.kneeling) {
      roof = null
      if (climbs(0.45 + footSpeed * 0.12)) return
      // Wheels do not lift off as easily as shoes.
      jumpV = scooter.active ? push * 0.72 : push
      air = 0.015
    }
  }
  // A press beside an open card goes back to the city. A chess game stays open,
  // so nobody loses it by accident.
  const cardRoom = el('panel')
  let besideCard = false
  cardRoom.addEventListener('pointerdown', (e) => {
    besideCard = e.target === cardRoom
  })
  cardRoom.addEventListener('click', (e) => {
    if (!besideCard || e.target !== cardRoom || !paused || cardRoom.querySelector('.parkChess')) return
    besideCard = false
    showScene('')
  })
  el('missions').onclick = () => action('KeyJ')
  el('pause').onclick = () => (festival.active ? action('Escape') : showScene('pause'))
  el('travel').onclick = () => showScene('map')
  el('radar').onclick = () => (aragats.active ? aragats.press('KeyM') : showScene('map'))
  el('sound').onclick = () => action('KeyV')
  addEventListener('keydown', (e) => {
    wake()
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (feast) {
      e.preventDefault()
      if (!e.repeat) feast.press(e.code)
      return
    }
    if (!bigScreen.active) keys.add(e.code)
    if (!e.repeat) action(e.code)
    // The key that opened the writing bubble, or the big screen, is not its first letter.
    if (/^(textarea|input)$/.test(document.activeElement?.localName)) e.preventDefault()
  })
  addEventListener('keyup', (e) => {
    keys.delete(e.code)
    dinner?.release(e.code)
    feast?.release?.(e.code)
  })
  addEventListener('blur', () => {
    dinner?.blur()
    feast?.blur?.()
    input.reset()
    keys.clear()
    stick.x = stick.y = 0
  })
  document.addEventListener('visibilitychange', () => {
    input.reset()
    festival.clear()
    quality.reset()
    if (document.hidden && !paused) quiet(true)
    else if (!paused) quiet(false)
    keys.clear()
  })
  addEventListener('resize', () => resize(quality))
  const canvas = el('game')
  const input = aimInput(canvas, focus, {
    canAim,
    taken: () => wishes.closing,
    canTurn: () =>
      !paused &&
      !cake.frozen &&
      !narek.frozen &&
      !home.busy &&
      !concert.active &&
      !festival.frozen,
    turn: (dx, dy) => {
      if (mall.exhibit.active) return mall.exhibit.turn(dx, dy)
      if (kino.active) return kino.turn(dx, dy)
      if (aragats.active) return aragats.turn(dx, dy)
      if (outing.active) return outing.turn(dx, dy)
      if (rail.active) return rail.turn(dx, dy)
      if (bike.active) return
      if (assembly.active) return assembly.turn(dx, dy)
      yaw += dx
      pitch = clamp(pitch + dy, -0.87, 0.72)
      lastDrag = t
    },
  })
  const cake = cakeRun({
    request: travel.request,
    nav,
    enter(q) {
      showScene('')
      flameView = null
      leaveStory()
      arcade.finish()
      home.resetVisit()
      coffeeShot = roomShot = sip = null
      nav.select(null, '')
      warp(point(q.x, q.z), q.yaw)
      placeVehicle(squareCars[2], q.x, q.z, q.yaw, streets.nearest(q.x, q.z, true).edge.street)
      boost = 1
      return car
    },
    clear() {
      input.reset()
      keys.clear()
      stick.x = stick.y = 0
    },
    recover: reset,
    failed: () => failedAt('cake'),
    won(s) {
      money(s.tip)
      records.record('cake', s.stars)
      goOn = 'cake'
      day.photo('cake')
    },
    exit() {
      nav.select(null, '')
      previousMode = ''
      mission()
      onward()
    },
    join: function deliver(tiers, leave) {
      goOn = ''
      gaveUp = ''
      // Without a cake, but there. The day goes on.
      if (!records.scores.cake) day.book.skip('cake')
      const q = invitations.find((a) => a.id === 'wedding')
      if (travel.request(q.spot, q.title, () => deliver(tiers, leave))) return
      leave()
      centreTravel(q.spot)
      join(q, tiers)
    },
  })
  let festivalWinter = false
  // The groom's wedding rental is the pink one that parks at the Cascade.
  const narek = narekChase({
    request: travel.request,
    hero: player,
    blocked: overlaps,
    // The car he will chase them with, before anybody sits in it.
    park(q) {
      const v = squareCars[2]
      v.pos.set(q.x, ground(q.x, q.z), q.z)
      v.group.rotation.set(0, PI - q.yaw, 0)
      return v
    },
    pink: garage.find((v) => v.stand?.tone === pink),
    contacts, fleet: cars.fleet, garage,
    failed: () => failedAt('narek'),
    enter(q) {
      showScene('')
      flameView = null
      leaveStory()
      arcade.finish()
      home.resetVisit()
      coffeeShot = roomShot = sip = null
      quest.drop()
      nav.select(null, '')
      warp(point(q.x, q.z), q.yaw)
      placeVehicle(squareCars[2], q.x, q.z, q.yaw, streets.nearest(q.x, q.z).edge.street)
      boost = 1
      return car
    },
    clear() {
      input.reset()
      keys.clear()
      stick.x = stick.y = 0
    },
    // Back on the road, but not repaired: a wrecked car ends the chase.
    recover() {
      const { harm } = car
      reset()
      car.harm = harm
    },
    slow: (k) => hSpeed.multiplyScalar(k),
    nudge(x, z) {
      hSpeed.x += x
      hSpeed.z += z
    },
    won(s) {
      money(500 * s.stars)
      records.record('narek', s.stars)
      day.book.mark({ dents: s.dents })
      goOn = 'narek'
      day.photo('narek')
    },
    exit() {
      nav.select(null, '')
      previousMode = ''
      mission()
      onward()
    },
  })
  day = weddingDay({
    request: travel.request,
    player, records, money, contacts, fleet: cars.fleet, garage, streets, nav, people, camera,
    get animals() { return animals },
    vehicle,
    pink: garage.find((v) => v.stand?.tone === pink),
    on: {
      narek: () => narek.start(),
      cake: () => cake.start(),
      wedding() {
        centreTravel(invitations.find((q) => q.id === 'wedding').spot)
        join(invitations.find((q) => q.id === 'wedding'))
      },
    },
    tow: { stage: narek.stage, leave: narek.unstage },
    back: mission,
    enter() {
      showScene('')
      flameView = null
      leaveStory()
      arcade.finish()
      home.resetVisit()
      coffeeShot = roomShot = sip = null
      quest.drop()
      nav.select(null, '')
      hushRadio(true)
    },
    exit() {
      hushRadio(false)
      el('hud').classList.remove('cab', 'cabStopped')
      player.obj.visible = true
      nav.select(null, '')
      previousMode = ''
      mission()
    },
    clear() {
      input.reset()
      keys.clear()
      stick.x = stick.y = 0
    },
    // While a card is open the buttons of the city step back.
    stopped(on) {
      el('hud').classList.toggle('cabStopped', on)
      el('hud').classList.toggle('cab', on || day.driving)
      if (!driving) player.obj.visible = true
    },
    // On his feet at this place.
    place(q) {
      warp(point(q.x, q.z, q.y), q.yaw)
      pitch = q.pitch ?? -0.05
    },
    // He turns there, and the camera behind him.
    face(a) {
      yaw = a
      player.group.rotation.y = PI - a
    },
    // In a car, on the road.
    drive(v, q) {
      warp(point(q.x, q.z), q.yaw)
      placeVehicle(v, q.x, q.z, q.yaw, q.street)
      boost = 1
      return v
    },
    knock(x, z) {
      velocity.x += x
      velocity.z += z
      viewKick = 0.6
    },
    // Off his feet, with this push.
    trip(x, z, y = 1) {
      climber.stop?.()
      velocity.set(0, 0, 0)
      jumpV = air = 0
      faller.trip({ x, y, z })
      viewKick = 1
    },
    get down() { return faller.down },
    // The time of the day: asked, or set in minutes.
    daylight(minutes) {
      if (minutes === undefined) return daylight.minutes
      daylight.resume(minutes)
    },
    recover: reset,
    velocity: () => velocity,
    speed: () => hSpeed,
    blocked: overlaps,
    held,
  })
  const festival = createVardavar({
    request: travel.request,
    record: (stars) => records.record('vardavar', stars),
    player,
    canvas,
    held,
    award: money,
    enter(location) {
      // Vardavar is a summer day, whatever the season outside.
      festivalWinter ||= !!winter.value
      changeSeason(p, 0, false)
      showScene('')
      flameView = null
      nav.select(null, '')
      centreTravel(location)
      wave = fast = 0
      pageTitle('Vardavar')
    },
    exit() {
      input.reset()
      keys.clear()
      previousMode = ''
      if (festivalWinter) changeSeason(p, 1, false)
      festivalWinter = false
      pageTitle()
      mission()
    },
  })
  addEventListener('pointerdown', wake)
  canvas.onwheel = (e) => {
    zoom = clamp(zoom + e.deltaY * 0.001, 0.65, 1.75)
  }
  for (let b of document.querySelectorAll('[data-code]')) {
    let code = b.dataset.code
    b.onpointerdown = (e) => {
      code = b.dataset.code
      b.setPointerCapture(e.pointerId)
      keys.add(code)
      action(code)
    }
    b.onlostpointercapture = () => keys.delete(code)
    b.onclick = (e) => {
      if (e.detail === 0) {
        wake()
        action(b.dataset.code)
      }
    }
  }
  thumbStick(el('stick'), stick, { canRun: () => !(aragats.active ? aragats.driving : driving && !outing.active) })
  const visits = [kino, rail, assembly, aragats, outing]
  // The mountain has the stick from outside.
  const indoorStick = roomStick(stick, visits.slice(0, 3))
  // Photo hides the buttons too. Without a keyboard, a tap brings them back.
  canvas.addEventListener('click', () => {
    if (handheld.matches && visits.some((room) => room.bare)) action('KeyP')
  })
  function blocked(x, z, r, height) {
    if (cartHit(x, z, r, height)) return true
    if (toys?.hit(x, z, r)) return true
    if (day?.hit(x, z, r, height)) return true
    if (boardYard.hit(x,z,r) || fountainField.hit(x, z, r, height)) return true
    if (!onMap(x, z)) return true
    if (Math.abs(x - lavash.origin.x) < 24 && Math.abs(z - lavash.origin.z) < 24) {
      const contact = roomContact(x, z, r)
      if (contact != null) return contact
    }
    if (inCentre(x, z)) return !!streets.contact(x, z, r, height, true) || streets.solid(x, z, height, true)
    for (const o of obstacles)
      if (
        !o.carsOnly &&
        !(o.ledge && z > p.z && p.z >= o.z + o.d) &&
        !o.down &&
        height < o.top - 0.08 &&
        height > o.y - 1.65 &&
        Math.abs(x - o.x) < r + o.w &&
        Math.abs(z - o.z) < r + o.d
      )
        return true
    return false
  }
  function nearestCar() {
    let closest = null,
      best = 3.85
    for (const v of contacts.cars) {
      if (v === taxi.car) continue
      const d = dist(v.pos, p)
      if (d >= best || Math.abs(v.pos.y - p.y) > 2.3 || v.body.clearance > 0.37 || !onMap(v.pos.x, v.pos.z))
        continue
      closest = v
      best = d
    }
    return spaces.nearest(p, best, onMap) ?? closest
  }
  const chaseFloor = chaseSurface(contacts.cars, blocked, rail)
  const groundNear = (x, z) => ground(x, z, p.y)
  function overlaps(x, z, y = p.y) {
    if (y < 3.24 && rail.blocked(x, z, 0.287)) return true
    if (shopping()) return interiorBlocked(x, z, 0.291, y)
    const high = upstairs(p)
    const floor = high ? F : ground(x, z, y)
    if (floor > y + 0.62) return true
    if (blocked(x, z, high ? 0.229 : 0.298, Math.max(floor, y))) return true
    if (high) return false
    // Whatever else is drawn there and solid: benches, tubs, walls, columns, scooters.
    if (inCentre(p.x, p.z) && (carWall.stops(x, z, 0.22, y, p.x, p.z, groundNear) || standsInWay(p.x, p.z, x, z, y))) return true
    for (const v of contacts.cars) {
      if (Math.abs(v.pos.x - x) > 3 || Math.abs(v.pos.z - z) > 3 || y + 1.72 < v.pos.y) continue
      if (carDeck(v, x, z, 0.205) > y + 0.32) return true
    }
    return false
  }
  // The top of a wall or a box he got onto. A little above it, so that its own edges let him go.
  const topAt = (x, z, y) => {
    if (inCentre(x, z)) return Math.max(streets.topAt(x, z, y + 0.32) + 0.01, carWall.top(x, z, y))
    let top = -Infinity
    for (const o of obstacles)
      if (!o.carsOnly && !o.down && o.top <= y + 0.32 && o.top > top && Math.abs(x - o.x) < o.w && Math.abs(z - o.z) < o.d) top = o.top + 0.01
    return top
  }
  // What holds him up at this place, with his feet at y or a little lower.
  function underfoot(x, z, y) {
    let top = Math.max(ground(x, z, y), topAt(x, z, y), day.top(x, z, y))
    for (const v of contacts.cars) {
      if (Math.abs(v.pos.x - x) > 3 || Math.abs(v.pos.z - z) > 3) continue
      const deck = carDeck(v, x, z, 0.095)
      if (deck <= y + 0.32) top = Math.max(top, deck)
    }
    return top
  }
  // A ledge or a kerb of a hand's height is no wall: he puts his foot on it and walks on.
  // Until his middle is over it, `perch` holds him up at its edge.
  const stride = 0.44
  let perch = null
  function stepsUp(x, z) {
    if (air > 0 || scooter.active || shopping() || upstairs(p) || inside(p)) return false
    if (ground(x, z, p.y) > p.y + 0.62 || overlaps(x, z, p.y + stride)) return false
    const l = Math.hypot(x - p.x, z - p.z) || 1
    // Under his toes or under his heel, whichever is higher.
    let top = -Infinity
    for (const d of [0.12, 0.36]) top = Math.max(top, underfoot(x + ((x - p.x) / l) * d, z + ((z - p.z) / l) * d, p.y + stride - 0.32))
    if (top < p.y + 0.02 || top > p.y + stride) return false
    perch = p.y = top
    return true
  }
  // Trees, poles, signs and what stands on the pavement are no walls. He goes around them,
  // however high his hands would reach.
  const inReach = (x, z) => postAt(x, z, 0.24, p.y) || (inCentre(x, z) && (thingAt(x, z, 0.298, p.y) || carWall.pole(x, z, 0.22, p.y) || standsInWay(p.x, p.z, x, z, p.y)))
  const climber = climbing(player, { clear: (x, z, y) => !inReach(x, z) && !overlaps(x, z, y), floor: underfoot })
  const faller = falling(player, { free: (x, z) => !overlaps(x, z) && !postAt(x, z, 0.24, p.y), floor: underfoot })
  // Nobody goes on a journey halfway up a wall, or brings a fall along.
  function onHisFeet() {
    if (climber.active) climber.stop()
    faller.stop()
  }
  const climbs = (reach) => !scooter.active && !shopping() && !upstairs(p) && !diningCoords(p) && !inside(p) && climber.start(p, player.group.rotation.y, reach)
  // The dogs and cats of the streets. They walk where the player could, never on the road.
  const animals = animalCity(
    {
      ground: (x, z) => ground(x, z, streetFloor(x, z)),
      blocked: (x, z, r, y) => blocked(x, z, r, y) || !!postAt(x, z, r, y),
      deck(x, z, r) {
        let top = -Infinity
        for (const v of contacts.cars) if (Math.abs(v.pos.x - x) < 3.2 && Math.abs(v.pos.z - z) < 3.2) top = Math.max(top, carDeck(v, x, z, r))
        return top
      },
      crowd: people.crowd,
      others: people.others,
      taps: (x, z, reach) => fountainField.drinkAt?.(x, z, reach) ?? null,
      bonnet(x, z, reach) {
        for (const q of parkedNear(x, z, reach)) {
          const b = bonnetOf(q.body)
          if (b) return { x: q.x + Math.sin(q.yaw) * b.z, z: q.z + Math.cos(q.yaw) * b.z, y: q.y + b.high, yaw: q.yaw, still: () => parkedNear(q.x, q.z, 0.15).length > 0 }
        }
        return null
      },
    },
    animalPlan,
  )
  const care = animalCare({ animals, player, camera, pos: p, blocked, walls: (x, z) => overlaps(x, z) || !!postAt(x, z, 0.24, p.y) })
  quest = animalQuest({
    animals, care, camera, nav, guide: alley, toast, leaveStory,
    travel: centreTravel,
    changed: mission,
    here: () => inCentre(p.x, p.z),
    missing: () => !herdComes(),
    cars: () => contacts.cars,
    elsewhere: () => cake.active || festival.active || valet.active || day.active,
    call: (name) => replies.say({ body: player }, { hy: 'Արի՛, ' + name.hy, en: 'Come, ' + name.en + '!' }),
    win(stars) {
      records.record('paws', stars)
      const first = book.stamp('paws')
      if (first) money(700)
      chime(true)
      return first
    },
  })
  // Where the guide of a walk may lead: also not into somebody who stands there.
  const roomFor = (x, z) =>
    !overlaps(x, z) &&
    !postAt(x, z, 0.24, p.y) &&
    !people.crowd.some(({ body, inactive }) => !inactive && Math.abs(body.pos.y - p.y) < 2 && Math.hypot(body.pos.x - x, body.pos.z - z) < 0.66)
  // Turns round to whoever looks at the screen and waves, in one movement. He stays
  // like that until somebody walks. Whatever else the city still needs waits for it.
  const hello = { left: 0, lasts: 2.8, home: 0, turn: 0, step: 0, after: [], over() {} }
  function endHello() {
    hello.left = hello.step = 0
    for (const use of hello.after.splice(0)) use()
  }
  function sayHello(dt, busy) {
    if (!hello.left) return
    const face = player.group.rotation
    if (hello.left === hello.lasts) {
      hello.home = face.y
      hello.turn = delta(face.y, Math.atan2(camera.position.x - p.x, camera.position.z - p.z))
    }
    const before = hello.lasts - hello.left
    hello.left = busy || air || focus.aiming ? 0 : Math.max(0, hello.left - dt)
    if (!hello.left) {
      endHello()
      return hello.over()
    }
    const age = hello.lasts - hello.left,
      part = clamp((age - 0.15) / 1.15, 0, 1)
    face.y = hello.home + hello.turn * part ** 3 * (part * (6 * part - 15) + 10)
    // Small steps, or he would turn like a statue.
    hello.step = 0.5 * Math.sin(PI * part)
    if (before < 0.6 && age >= 0.6) {
      wave = 2
      replies.say({ body: player }, { hy: 'Բարև՛', en: 'Barev!' })
    }
  }
  function climb(dt) {
    const done = climber.step(dt, p)
    footSpeed = footSlope = air = jumpV = wave = 0
    player.obj.position.y = 0.007
    soundscape(dt, 0, false, 0, false)
    if (!done) return
    const pace = Math.min(3, Math.hypot(velocity.x, velocity.z))
    velocity.set(Math.sin(done.angle) * pace, 0, Math.cos(done.angle) * pace)
    air = done.drop
    if (air) jumpV = -1.2
  }
  function move(dt, u, v, shift) {
    // Round the bend on a straight walk in from No. 32. Manual
    // steering takes priority, and the reverse route stays free.
    const inside32 = inMansion(p, true)
    if (inside32 && v > 0.5 && Math.abs(u) < 0.1 && !focus.aiming && !input.dragging && t - lastDrag > 0.53) {
      const local = mansion.local(p.x, p.z)
      const right = delta(yaw, mansion.angle + PI / 2)
      if (local.z < -3.31 && local.z > -5.02 && local.x < -0.36 && right > 0 && right < 1.86) {
        yaw += Math.min(right, dt * 3.17)
      }
    }
    const patio = charentsYard(p)
    if (patio && !focus.aiming && !input.dragging && t - lastDrag > 0.6 && v > 0.35) {
      // Tilt towards the tray only on the straight approach. Leave the
      // player's look controls free as soon as they turn or stop walking.
      const q = patio === breakfast.name ? breakfast : charentsLunch
      const d = dist(p, q.cafe)
      if (d < 2.35 && Math.abs(delta(yaw, q.yaw)) < 0.36)
        pitch = damp(pitch, 0.04 - 0.443 * (1 - clamp(d / 2.35, 0, 1)), 7, dt)
    }
    const speed =
      inside32 || patio
        ? 2.183
        : diningCoords(p)
          ? 2.13
          : focus.aiming
            ? shift
              ? 3.39
              : 2.19
            : inside(p)
              ? shift
                ? 3.8
                : 2.31
              : (shift ? 7.5 : 3.86) * (fast > 0 ? 1.44 : 1)
    const wet = wading(p)
    const l = Math.max(1, Math.hypot(u, v)) * (wet ? 1.52 : 1)
    const manual =
      u !== 0 ||
      v < 0 ||
      input.dragging ||
      t - lastDrag < 0.39 ||
      focus.aiming ||
      held('ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight') ||
      air > 0
    const crossing =
      !manual && v > 0.5 && (bridgeSteer(p, yaw, speed / l) || monumentSteer(p, yaw, speed / l))
    const steering = crossing || alley.update(dt, p, nav.destination, v > 0.5, manual, speed / l, roomFor)
    if (steering) {
      yaw += delta(yaw, steering.angle) * (1 - Math.exp(-dt * (steering.settled ? 6.31 : 9.1)))
      pitch = damp(pitch, steering.pitch, 5.44, dt)
    }
    const x = steering
        ? Math.sin(steering.angle) * steering.speed
        : ((Math.sin(yaw) * v + Math.cos(yaw) * u) * speed) / l,
      z = steering
        ? -Math.cos(steering.angle) * steering.speed
        : ((Math.sin(yaw) * u - Math.cos(yaw) * v) * speed) / l
    gliding = onIce(p)
    const traction = steering ? 23 : air ? 2.35 : gliding ? (u || v ? 1.7 : 0.75) : wet ? 7 : u || v ? 10 : 15
    velocity.x = damp(velocity.x, x, traction, dt)
    velocity.z = damp(velocity.z, z, traction, dt)
    if (scooter.active) {
      wave = 0
      scooter.steer(dt, u, v, shift, velocity)
      if (!input.dragging && t - lastDrag > 1.33) yaw = scooter.follow(yaw, dt)
    } else if (focus.aiming) {
      const a = player.group.rotation.y
      player.group.rotation.y += delta(a, PI - yaw) * (1 - Math.exp(-dt * 28))
      wave = 0
    } else if (Math.hypot(x, z) > 0.2) {
      const a = player.group.rotation.y
      player.group.rotation.y += delta(a, Math.atan2(x, z)) * (1 - Math.exp(-dt * 13))
      if (shift || speed > 4.5) wave = 0
    }
    if (air > 0) wave = 0
    sayHello(dt, speed > 0 && Math.hypot(x, z) > 0.2)
    const oldX = p.x,
      oldZ = p.z
    let nx = p.x + velocity.x * dt,
      nz = p.z + velocity.z * dt
    if (!inCentre(p.x, p.z)) {
      nx = clamp(nx, -109, 296)
      nz = clamp(nz, -324, 172)
    }
    if (!overlaps(nx, p.z) || stepsUp(nx, p.z)) p.x = nx
    if (!overlaps(p.x, nz) || stepsUp(p.x, nz)) p.z = nz
    for (let { body, inactive } of people.crowd) {
      if (inactive) continue
      if (Math.abs(body.pos.y - p.y) > 2) continue
      let d = dist(p, body.pos)
      if (
        !festival.active &&
        !upstairs(p) &&
        d < 0.62 &&
        d > 0.001 &&
        air < 0.9 &&
        (!stair || inCentre(p.x, p.z))
      ) {
        const dx = ((p.x - body.pos.x) / d) * (0.62 - d),
          dz = ((p.z - body.pos.z) / d) * (0.62 - d)
        if (!overlaps(p.x + dx, p.z + dz)) {
          p.x += dx
          p.z += dz
        }
      }
    }
    // Around the trunk of a tree or a lamp post, unless a wall is in the way.
    const post = inCentre(p.x, p.z) && !upstairs(p) && !shopping() ? postAt(p.x, p.z, 0.24, p.y) : null
    if (post) {
      const { x, z } = post
      if (!overlaps(p.x + x, p.z + z)) {
        p.x += x
        p.z += z
      }
    }
    // And around a dog, one step at a time.
    const paws = inCentre(p.x, p.z) && !upstairs(p) && !shopping() ? animals.aside(p.x, p.z, p.y) : null
    if (paws) {
      const k = Math.min(1, (dt * 5) / Math.hypot(paws.x, paws.z))
      if (!overlaps(p.x + paws.x * k, p.z + paws.z * k)) {
        p.x += paws.x * k
        p.z += paws.z * k
      }
    }
    if (scooter.active && inCentre(p.x, p.z) && air < 0.9 && scooter.blocked(oldX, oldZ, p)) (p.x = oldX), (p.z = oldZ)
    // Off the top of a wall he slides past its side, not down inside it.
    const side = air && inCentre(p.x, p.z) && !shopping() && !upstairs(p) ? streets.contact(p.x, p.z, 0.298, p.y, true) : null
    if (side) {
      const l = Math.hypot(side.x, side.z) || 1, k = Math.min(0.3 - l, dt * 3) / l
      // In a narrow gap the other side may be a house.
      if (!streets.solid(p.x + side.x * k, p.z + side.z * k, p.y, true)) {
        p.x += side.x * k
        p.z += side.z * k
      }
    }
    // Integrate world height so jumping downhill doesn't pull the player
    // down at the same speed as the steps. Hoods and roofs are walkable.
    const floor = shopping() ? galleryFloor : upstairs(p) ? F : ground(p.x, p.z, p.y)
    // His foot is still on the edge of the ledge he stepped onto.
    if (perch !== null && (Math.abs(p.y - perch) > 0.05 || air > 0 || !overlaps(p.x, p.z, perch - 0.1))) perch = null
    let support = shopping() || upstairs(p) ? floor : Math.max(floor, topAt(p.x, p.z, p.y), day.top(p.x, p.z, p.y), perch ?? -Infinity),
      vehicleBelow = null
    for (const v of contacts.cars) {
      if (Math.abs(p.x - v.pos.x) > 3 || Math.abs(p.z - v.pos.z) > 3) continue
      const deck = carDeck(v, p.x, p.z, 0.095)
      if (deck > support && deck <= p.y + 0.32) {
        support = deck
        vehicleBelow = v
      }
    }
    const onSurface = air === 0 && Math.abs(p.y - support) < 0.36
    const height = onSurface ? support : p.y + jumpV * dt - (pull / 2) * dt * dt
    jumpV -= pull * dt
    p.y = Math.max(support, height)
    air = p.y - support
    roof = air === 0 ? vehicleBelow : null
    const drop = faller.watch(air, jumpV)
    if (drop && !wading(p) && !shopping() && !upstairs(p) && !scooter.active && faller.land(drop, velocity)) velocity.multiplyScalar(0.15)
    if (air === 0) {
      if (jumpV < -thud && !wading(p)) {
        impact()
        if (roof) {
          roof.body.vertical = -Math.min(0.84, -jumpV * 0.072)
          roof.hit = { time: 0, v: V(), spin: 0, yaw: roof.group.rotation.y }
        }
      }
      jumpV = 0
    }
    const actual = Math.hypot(p.x - oldX, p.z - oldZ) / dt
    let slope = stair && !roof && !air && ground(p.x, p.z - 0.1) > ground(p.x, p.z + 0.1) ? 0.4 : 0
    if (
      !roof &&
      !air &&
      actual > 0.1 &&
      (Number.isFinite(kondTread(p.x, p.z)) ||
        saryanFloor(p.x, p.z) != null ||
        metroStep(p.x, p.z) ||
        cutStair(p.x, p.z, p.y) ||
        bridgeFloor(p.x, p.z, p.y) != null ||
        schoolFloor(p.x, p.z) != null ||
        summitWalk(p.x, p.z, p.y) != null)
    ) {
      const v = 0.38 / Math.max(0.1, Math.hypot(velocity.x, velocity.z))
      const ahead = ground(p.x + velocity.x * v, p.z + velocity.z * v, p.y)
      slope = ahead > floor + 0.045 ? 0.4 : 0
    }
    if (scooter.active) scooter.went(actual)
    footSpeed = actual
    footSlope = scooter.active ? 0 : slope
    player.obj.position.y = scooter.active ? 0.2 : slope ? 0.148 : gliding ? iceLevel : 0.007
    soundscape(
      dt,
      gliding || scooter.active ? 0 : actual,
      false,
      inCentre(p.x, p.z)
        ? Math.max(waterLevel(p), winter.value ? 0 : 1 - dist(p, cityPoint(8, -104)) / 54)
        : Math.max(
            0,
            winter.value ? 0 : 1 - Math.min(Math.hypot(p.x, p.z - 28), Math.hypot(p.x, p.z - 78), Math.abs(p.z + 14)) / 16,
          ),
      !air,
      shopping(),
    )
  }
  function updateAim(dt, u, v) {
    const enabled = canAim()
    const shot = focus.update(dt, enabled && (input.repeat() || held('KeyK')), input.pointer)
    const own = driving ? car : null
    const targets = arcade.type ? arcade.targets : null
    const sight =
      enabled && (shot || focus.aiming)
        ? contacts.sight(p, own, shot?.mouse, !!shot && !shot.precise && !shot.mouse, targets)
        : null
    if (!driving) {
      if (shot && sight) {
        wave = 0
        if (!focus.aiming) player.group.rotation.y = Math.atan2(sight.dir.x, sight.dir.z)
        focus.ready = Math.max(0.88, focus.ready)
      }
      const length = Math.max(1, Math.hypot(u, v))
      const elevation = sight ? Math.asin(clamp(sight.dir.y, -1, 1)) : camera.rotation.x
      if (scooter.falling) scooter.tumble(dt, p)
      else player.move(
        dt,
        scooter.active ? 0 : hello.step || footSpeed,
        scooter.active ? 0 : Math.min(1, air * 2),
        wave > 0,
        footSlope,
        enabled ? focus : null,
        elevation,
        u / length,
        v / length,
        penalties.swing,
      )
      day.posture(dt)
      if (scooter.active) scooter.pose()
      glide = gliding && !air && !scooter.active ? damp(glide, clamp(footSpeed / 2.4, 0, 1), 5, dt) : 0
      if (gliding && !air && !scooter.active) {
        const before = Math.sin(stroke)
        stroke += dt * (1.6 + footSpeed * 0.72)
        skating(player.named, stroke, glide, focus.ready < 0.1 && wave <= 0)
        player.fitSleeves()
        if (glide > 0.35 && before * Math.sin(stroke) < 0) splashSound('skate', glide)
      }
    }
    const nozzle = contacts.swivel(own, sight, enabled && (focus.active || !!shot), focus.snow)
    if (shot && sight) {
      const tip = driving ? nozzle : player.tip.getWorldPosition(V())
      contacts.spray(sight, p, own, tip, shot.precise, focus.snow)
      if (targets) arcade.scoreShot(sight.target, t)
      if (focus.remaining === 0) splashSound(focus.snow ? 'pack' : 'pump')
    }
    showFocus(focus, sight, driving ? Math.abs(carSpeed) * 0.14 : footSpeed, enabled, driving)
  }
  // Between a bus and a parked car there is sometimes no way out. After a while with
  // the foot down the game says which key helps, on a phone it is a button.
  let wedged = 0
  let stalled = null, lying = false
  function drive(dt, u, v, shift) {
    wedged = Math.abs(v) > 0.3 && hSpeed.length() < 1.4 ? Math.min(3, wedged + dt) : Math.max(0, hSpeed.length() < 1.4 ? wedged - dt * 0.5 : wedged - dt * 3)
    const drift = held('Space'),
      turbo = shift && boost > 0.004 && v > 0.1 && !dead(car)
    if (car.body.load > 0.05) boost = clamp(boost + dt * (turbo ? -0.31 : shift ? 0 : 0.135), 0, 1)
    if (fruit.every((f) => f.got)) boost = 1
    steer = damp(steer, u, 9, dt)
    const before = contacts.impacts
    if (wading(car.pos) && car.body.load > 0.05)
      hSpeed.multiplyScalar(Math.exp(-dt * (0.22 + 0.012 * hSpeed.length())))
    const was = (narek.active || day.driving) && { x: hSpeed.x, z: hSpeed.z }
    // The taxi and the cake have their own rules for a bad drive: the car smokes, but it keeps going.
    contacts.worst = trip.active || cake.active || day.driving ? stutters : 1
    const next = contacts.drive(car, dt, hSpeed, rideYaw, steer, v, turbo, drift)
    if (cake.active && before !== contacts.impacts) cake.impact()
    if (narek.active && before !== contacts.impacts) narek.impact(Math.hypot(hSpeed.x - was.x, hSpeed.z - was.z))
    if (day.driving && before !== contacts.impacts) day.impact(Math.hypot(hSpeed.x - was.x, hSpeed.z - was.z))
    rideYaw = next.yaw
    carSpeed = next.speed
    if (dead(car) && stalled !== car && !narek.active)
      toast(matchMedia('(pointer: coarse)').matches ? 'The engine is dead   ·   Take another car' : 'The engine is dead   ·   Take another car or press R', 4.5)
    stalled = dead(car) ? car : null
    if (car.body.over && !car.body.righting && hSpeed.length() < 1.5) {
      if (!lying) toast('On its side   ·   Hold left or right to get up', 4)
      lying = true
    } else if (!car.body.over) lying = false
    landingTime -= dt
    if (next.flight > 0.3) {
      landingText = next.flight.toFixed(1) + ' s in air'
      landingTime = 1.25
    }
    if (!input.dragging && t - lastDrag > 1.33) {
      // In a slide look partly where the car goes, not only where it points.
      const slip = car.body.slide && carSpeed > 4 ? delta(rideYaw, Math.atan2(hSpeed.x, -hSpeed.z)) : 0
      yaw += delta(yaw, rideYaw + slip * 0.4 * car.body.slide) * (1 - Math.exp(-dt * 6.5))
    }
    car.group.rotation.y = PI - rideYaw
    car.update(dt, carSpeed, -clamp((car.body.wheel ?? 0) / 0.57, -1, 1), v * carSpeed < 0 || drift)
    contacts.tyres(car, hSpeed, drift, dt)
    const airText =
      car.body.hang > 0.14 ? car.body.hang.toFixed(1) + ' s in air' : landingTime > 0 ? landingText : ''
    el('speed').innerHTML =
      (airText ? '<div class="airtime">' + airText + '</div>' : '') +
      Math.round(Math.hypot(hSpeed.length(), car.body.vertical) * 3.6) +
      ' <b>KM/H</b><div class="boost"><div style="width:' +
      boost * 100 +
      '%"></div></div>'
    soundscape(dt, Math.abs(carSpeed), true, 0, false, false, car.body.load > 0.05 ? car.body.slide : 0, !dead(car))
  }
  let previousUpper = '',
    crossCountry = false,
    homeLabel = '',
    wasHere = false
  function tasks(dt) {
    const here = inYeraz(),
      indoors = inside(p)
    if (wasHere !== here) {
      wasHere = here
      homeLabel = ''
      mission()
    }
    if (here) {
      const [title, goal] = home.guide(p, driving)
      if (goal !== homeLabel) {
        objective('ԵՐԱԶ    /    ARABKIR', title, goal, 'home')
        homeLabel = goal
      }
    }
    const current = shopping()
      ? 'gallery'
      : indoors
        ? 'interior'
        : driving
          ? 'drive'
          : scooter.active
            ? 'scooter'
            : stair
              ? 'stairs'
              : 'foot'
    if (current !== previousMode || el('area').dataset.eraz !== String(here)) {
      el('area').dataset.eraz = String(here)
      hints(driving, stair, indoors || shopping(), scooter.active)
      el('hud').classList.toggle('shopping', shopping())
      el('area').textContent = here ? 'ARABKIR   •   ԵՐԱԶ ԹԱՂԱՄԱՍ' : 'YEREVAN   •   ԿԱՍԿԱԴ'
      el('actions').hidden = indoors || shopping()
      el('hud').classList.toggle('interior', indoors)
      el('actions').classList.toggle('riding', driving)
      el('radio').hidden = !driving
      el('station').hidden = !driving || !live.length
      el('speed').innerHTML = ''
      if (stair && previousMode === 'foot') toast('Hold Q to look back at Ararat as you climb', 4)
      previousMode = current
    }
    if (inCentre(p.x, p.z)) {
      const district = neighbourCourt(p) || yerazPlace(p)
        ? compactArea.matches ? 'ԵՐԱԶ ԹԱՂԱՄԱՍ' : 'ARABKIR   •   ԵՐԱԶ ԹԱՂԱՄԱՍ'
        : compactArea.matches ? districtHere().hy : districtHere().area
      if (english(el('area')) !== district) el('area').textContent = district
      if (
        !cake.active &&
        !narek.active &&
        !shopping() &&
        nav.destination &&
        (dist(p, nav.destination) <
          (nav.destination.water || nav.destination.paws
            ? 0
            : nav.destination.courtRoute
              ? alley.active && !alley.arrived
                ? 0
                : 0.93
              : nav.destination.lookout
                ? 2.08
                : nav.destination.walk
                  ? 4
                  : 8) ||
          (!driving &&
            !nav.destination.courtRoute &&
            ((atSchool(p) && atSchool(nav.destination)) ||
              (byMuseum(p) && byMuseum(nav.destination)) ||
              (byArena(p) && byArena(nav.destination)))))
      ) {
        toast('Arrived · ' + nav.name)
        chime(true)
        nav.select(null, '')
        mission()
      }
    }
    const onFloor = !!storePoint(p)
    if (inSupermarket !== onFloor) {
      inSupermarket = onFloor
      mission()
    }
    if (basket.size && !onFloor) {
      basket.clear()
      toast('Groceries returned to the shelves', 2.2)
    }
    const districtName = line.active
      ? 'Yerevan cableway'
      : shopping()
        ? 'Tashir Street'
        : inCentre(p.x, p.z)
          ? nav.update(p, driving)
          : here
            ? home.room(p)
            : stair
              ? -p.z >= 284
                ? 'Ararat lookout'
                : 'Cascade Steps'
              : Math.abs(p.x) > 35
                ? 'Kentron'
                : p.z > 97
                  ? 'Tamanyan St.'
                  : 'Cascade'
    if (line.active) {
      el('goal').textContent =
        hint((line.down ? 'Heratsi' : 'Nork') +
        '   ·   ' +
        Math.floor(100 * line.fraction) +
        '%    ·    Q   Outside    ·    Shift   Faster')
    } else if (shopping()) {
      const guide = hint(mall.guide(p))
      if (english(el('goal')) !== guide) el('goal').textContent = guide
    } else if (inCentre(p.x, p.z) && !runIndex) {
      const goal = nav.offRoute ? 'R   Return to the nearest street' : nav.destination ? nav.guidance : null
      const advice =
        quest?.active
          ? quest.tip(driving) || goal
          : trail.active
          ? trail.tip(p, driving) || goal
          : nav.destination?.courtRoute && alley.active
            ? 'Hold W  ·  ' + (goal || 'Walk to the courtyard')
            : driving && goal?.startsWith('On foot')
              ? (Math.abs(carSpeed) < 1 ? 'E  Exit' : 'Stop here') + '  ·  ' + goal
              : goal
      const tip = advice && hint(advice)
      if (tip && english(el('goal')) !== tip) el('goal').textContent = tip
      if (crossCountry && !nav.offRoute) mission()
      crossCountry = nav.offRoute
    }
    const museumStep = onPoetSteps(p.x, p.z)
    const upper = monumentHint(p)
    const terraceName = upper && (p.y >= deckHeight - 0.17 ? 'Monument' : 'Upper Cascade')
    if (upper !== previousUpper) {
      previousUpper = upper
      if (!nav.destination && !runIndex) mission()
    }
    const area =
      (atLavash() && 'Lavash') ||
      (insideSummer(p) && 'Summer Hall') ||
      terraceName ||
      ringMonument(p)?.name ||
      charentsYard(p) ||
      (inMansion(p)
        ? 'Hanrapetutyan 32'
        : inHayat(p)
          ? 'Kondi Hayat'
          : inBelfry(p)
            ? 'Saint Hovhannes'
            : onTerrace(p)
              ? 'President Hotel'
              : museumStep
                ? 'Tumanyan  ·  ' + museumStep.number + ' / 54'
                : inLobby(p)
                  ? 'My Hotel Yerevan'
                  : inAlba(p)
                    ? 'Alba Hotel'
                    : inSarian(p)
                      ? 'Saryan gallery'
                      : inZoravor(p)
                        ? 'Zoravor'
                        : inSupermarket
                          ? 'Yerevan City'
                          : atPiano(p)
                            ? 'Arno Babajanyan · Swan Lake'
                            : districtName)
    if (english(el('place')) !== area) {
      el('place').textContent = area
      if (area === 'Victory Park · Monument' || area === 'Mother Armenia' || ringMonument(p))
        toast('Hold O  ·  ' + area, 2.5)
    }
    updateTarget()
    lightRing.visible = stage === 0 && !free
    film.visible = stage === 1 && !free
    film.position.y = card.y + 1 + 0.095 * Math.sin(t * 3)
    film.rotation.y = t * 2
    let prompt = ''
    nearby = null
    if (driving) {
      if (Math.abs(carSpeed) < 2 && stage === 4) prompt = 'Get out'
      if (wedged > 2.5) prompt = 'Return to the nearest street'
    } else {
      nearby = nearestCar()
      let d = nearby ? 1.66 : 3.85
      if (nearby) prompt = 'Drive the ' + nearby.name
      if (
        (t >= notebookReplyUntil || dist(p, universityCorner.world(...studentPoint)) > 5) &&
        (!nearby || inCentre(p.x, p.z)) &&
        (free || stage !== 0 || dist(p, start) > 5)
      )
        for (let { body, index, chase, hit, wet } of people.crowd)
          if (!chase && !hit && !wet && body.group.visible) {
            const distance = body.counter ? counterDistance(body, p) : dist(body.pos, p)
            if (distance >= d) continue
            const joinFestival = free && !air && people.welcome.canJoin(body, p)
            if (!joinFestival && distance >= 2.36) continue
            d = distance
            nearby = { kind: 'person', body, index, joinFestival }
            prompt = joinFestival
              ? 'Join Lilit for Vardavar'
              : 'Talk to ' + (body.group.userData.localName || (inCentre(p.x, p.z) ? kentronTalks : talks)[index][0])
          }
      if (!nearby?.pos && !free && stage === 0 && dist(p, ani) < 3.35) prompt = 'Talk to Ani'
      if (!nearby?.pos && !free && stage === 6 && inCentre(p.x, p.z) && dist(p, target) < 3.3)
        prompt = 'Photograph Ararat'
    }
    for (let [i, item] of fruit.entries()) {
      if (item.got) continue
      let m = item.model
      m.visible = dist(p, item) < 54
      m.rotation.y = t * 1.6 + i
      m.position.y = item.y + 0.97 + Math.sin(t * 3 + i) * 0.09
      if (dist(p, item) < 1.72) {
        item.got = true
        m.visible = false
        fast = 4.3
        let n = fruit.filter((f) => f.got).length
        chime()
        money(500)
        toast(
          n === fruit.length
            ? 'Collection complete  ·  Unlimited boost'
            : 'Pomegranate  ' + n + ' / 10   ·   + ֏ 500   ·   Speed up!',
        )
        mission()
      }
    }
    let timed = !free && (stage === 3 || stage === 5)
    if (timed) timer += dt
    el('clock').textContent = timed
      ? timer.toFixed(1) + ' s    /    ' + (stage === 3 ? '60 s' : '50 s') + ' bonus'
      : ''
    checkpoint.visible = inCentre(p.x, p.z) && !free && [3, 4, 5].includes(stage) && (stage !== 3 || driving)
    if (checkpoint.visible) {
      checkpoint.position.copy(target)
      checkpoint.scale.setScalar(stage === 3 ? 1 : 0.76)
    }
    if (!free && inCentre(p.x, p.z)) {
      const climbing = stage === 5 && !driving && onSteps(p.x, p.z)
      if (stage === 1 && dist(p, card) < 2.23) {
        mission(2)
        chime(true)
        money(1500)
        toast('Film recovered   ·   + ֏ 1,500')
        say('Ani', 'Found it! Take my red GT for a lap. I’ll meet you back at the stairs.', 5)
        yaw = headingTo(p, target)
      } else if (stage === 3 && driving && dist(p, target) < 6.35) {
        step++
        chime(step === roadCourse.length)
        if (step === roadCourse.length) {
          const reward = timer < 60 ? 4500 : 2500
          toast(record('circuit', timer) + '   ·   + ֏ ' + reward, 5)
          money(reward)
          mission(4)
          say('Ani', 'Leave the car here. First one to the top gets the last shot of Ararat.', 5)
        } else mission()
      } else if (stage === 4 && !driving && dist(p, target) < 4.14) {
        mission(5)
        chime()
        toast('572 steps   ·   Beat 50 seconds for a bonus')
      } else if (climbing && -climbing.z > levels[step].end + 0.65) {
        chime(true)
        step++
        if (step === 5) {
          const reward = timer < 50 ? 4000 : 2000
          toast(record('steps', timer) + '   ·   + ֏ ' + reward, 5)
          money(reward)
          mission(6)
          yaw = headingTo(p, target)
        } else {
          mission()
          toast(
            'Terrace ' +
              step +
              '   ·   ' +
              levels.slice(0, step).reduce((a, l) => a + l.count, 0) +
              ' steps   ·   Sprint boost',
          )
          fast = 3.7
        }
      }
    }
    stop = driving ? -1 : stops.findIndex((v) => dist(p, v) < 2.44 && inCentre(p.x, p.z) !== !!v.story)
    if (stop >= 0 && !nearby?.pos)
      prompt =
        (stops[stop].cafe?.books || stops[stop].cafe?.craft
          ? 'Browse at '
          : stops[stop].cafe
            ? 'Order at '
            : 'Start ') + stops[stop].name
    if (!driving && !arcade.type && !air && (candleAt(p) || zoravorCandle(p))) prompt = 'Light a candle'
    const plaque = movieStar()
    if (plaque)
      prompt = (album.seen(plaque) ? 'Read star · ' : 'Collect star · ') + plaque.name.split(' (')[0]
    if (atBoard()) prompt = atChess(p) ? 'Play giant chess' : 'Play chess'
    if (atLavash()) prompt = visit.auto ? '' : 'Enter Lavash'
    if (diningCoords(p)) prompt = visit.prompt
    if (atLift()) prompt = 'Take lift to floor 6'
    if (indoors) prompt = home.interaction(p)?.[1] || ''
    if (atTap()) prompt = 'Drink from the pulpulak'
    if (atCounter()) prompt = 'Take the city shuttle'
    if (canRun() && !nearby?.pos) prompt = 'Start the Opera run'
    if (!driving && !arcade.type) {
      const action = mall.action(p)
      if (action || shopping()) {
        nearby = null
        prompt = mall.riding ? '' : action?.label || ''
      }
    }
    if (!driving && !air && penalties.ready(p)) prompt = 'Shoot penalty · Look to aim'
    if (!driving && !arcade.type && !air && canLay(p)) prompt = 'Place a flower · Ծաղիկ դնել'
    const boardingHere = boarding()
    if (boardingHere)
      prompt = boardingHere === 'up' ? 'Ride to Nork · 1967 reconstruction' : 'Ride down to Kentron'
    const eventLabel = venue()
    if (eventLabel) prompt = eventLabel
    const viewing = canUseScope()
    if (viewing) prompt = 'Hold for Ararat binoculars'
    if (line.active) prompt = 'Skip to the station'
    const invite = invitation()
    if(streetCrews.label && !driving) prompt = streetCrews.label
    if (invite) prompt = invite.prompt
    if (!driving && taxi.ready(p)) prompt = 'Ride to Mount Aragats'
    if (!driving && !arcade.type && valet.ready(p)) prompt = 'Be the parking guy'
    if (!driving && !arcade.type && toys.ready(p)) prompt = toys.prompt(p)
    if (valet.active) prompt = ''
    if (toys.active) prompt = handheld.matches ? 'Get off' : ''
    if (day.active) prompt = ''
    // It often stands beside a parked car. Whoever is that close means the scooter.
    if (!driving && !arcade.type && (!prompt || prompt.startsWith('Drive the ')) && scooter.ready(p)) prompt = 'Ride the scooter'
    if (scooter.active) prompt = handheld.matches ? 'Get off' : ''
    // Not on the very first picture, before anybody took a step.
    begun ??= p.clone()
    fresh &&= !driving && dist(p, begun) < 2.5
    el('hud').classList.toggle('fresh', fresh)
    if (!prompt && !driving && !air && !fresh && bigScreen.ready(p)) prompt = screenPrompt
    if (!prompt && !driving && !air && !fresh) prompt = wishes.prompt
    if (!prompt && !driving && !air && atGerda(p)) prompt = gerdaPrompt
    prompt = lakeCar.tick(p, dt, t, prompt, !driving && !scooter.active && !air && !arcade.type)
    prompt = care.offer(prompt, !driving && !scooter.active && !scooter.falling && !air && !fresh && !(arcade.type || speaker || coffeeShot || roomShot || sip || line.active || focus.aiming || indoors || shopping()))
    if (arcade.type || speaker || coffeeShot || roomShot || sip) prompt = ''
    if (day.active) (nearby = null), (prompt = day.prompt)
    el('spray').hidden = el('aim').hidden = !canAim()
    if (el('touch').dataset.mode !== arcade.type) {
      el('touch').dataset.mode = arcade.type
      const [buttonA, buttonB] = el('touch').querySelectorAll('button')
      buttonA.dataset.code = 'ShiftLeft'
      buttonB.dataset.code = arcade.type ? 'KeyK' : 'Space'
      buttonA.textContent = driving ? 'Boost' : scooter.active ? 'Faster' : 'Run'
      buttonB.textContent = arcade.type ? 'Spray' : driving ? 'Drift' : scooter.active ? 'Hop' : 'Jump'
    }
    el('mission').hidden = !!arcade.type
    el('hints').hidden = !!arcade.type
    if (el('prompt').dataset.text !== prompt) {
      el('prompt').dataset.text = prompt
      const letter = viewing ? 'Q' : prompt === 'Return to the nearest street' ? 'R' : khorovats.phase === 'flare' && atGrill(p) ? 'K' : 'E'
      el('prompt').innerHTML = prompt ? key(letter, prompt) : ''
      el('prompt').dataset.code = 'Key' + letter
    }
    // On a phone the prompt itself is the button, so Use and View only show up
    // where nothing else does their work.
    el('touch').classList.toggle(
      'strolling',
      !driving && !arcade.type && !speaker && !coffeeShot && !roomShot && !westView && !pianoTime && !listening,
    )
    el('touch').classList.toggle('looking', stair || line.active)
    const night = evening.value > 0.55
    if (el('weather').dataset.sky !== String(night)) {
      el('weather').innerHTML = icon(night ? 'moon' : 'sun')
      el('weather').dataset.sky = String(night)
    }
    const clock = daylight.time(show.active)
    if (el('time').textContent !== clock) {
      el('time').textContent = clock
      el('changeTime').title =
        (show.active ? 'Fountain show' : daylight.names[daylight.index]) + ' · Change time (Z)'
    }
  }
  const museum = cityPoint(8, -142)
  let coffeeShot = null,
    roomShot = null
  let panoramaTime = 0,
    flameView = null
  function canUseScope() {
    return !driving && !air && !arcade.type && !speaker && !focus.aiming && !line.active && atScope(p)
  }
  let breakfastTray
  function cam(dt) {
    if (bigScreen.active) {
      bigScreen.view(camera, dt)
      player.obj.visible = true
      sunlight(p.x, p.y, p.z)
      return
    }
    if (valet.active) {
      valet.view(camera, dt)
      player.obj.visible = true
      sunlight(p.x, p.y, p.z)
      return
    }
    if (toys.active) {
      heading = yaw
      toys.view(camera, dt, yaw, pitch, zoom, (x, z, r, y) => !!streets.contact(x, z, r, y))
      player.obj.visible = true
      sunlight(p.x, p.y, p.z)
      return
    }
    if (breakfastTray) breakfastTray.root.visible = false
    hideVapour()
    if (coffeeShot?.combo) {
      const age=t-coffeeShot.start
      if(age>=12.5 || driving || air || focus.aiming || Math.hypot(p.x-coffeeShot.x,p.z-coffeeShot.z)>.16 || held('KeyW','KeyA','KeyS','KeyD')) coffeeShot=null
      else {
        camera.position.set(p.x,p.y+1.57+.006*Math.sin(2*age),p.z)
        camera.lookAt(p.x+Math.sin(yaw),p.y+1.39,p.z-Math.cos(yaw))
        breakfastTray ??= handMeal(scene)
        breakfastTray.render(camera,age)
        player.obj.visible=false
        sunlight(p.x,p.y,p.z)
        return
      }
    }
    if (sip) {
      const { q, start } = sip
      if (t - start > 1.48 || driving || dist(p, q) > 3 || velocity.length() > 0.38 || air || focus.aiming)
        sip = null
      else {
        const { x, z, y, height, angle } = sipFrom(q, p.x, p.z) ?? {
            x: q.spout?.x ?? q.x,
            z: q.spout?.z ?? q.z,
            y: ground(q.spout?.x ?? q.x, q.spout?.z ?? q.z),
            height: q.spout?.height ?? 1.013,
            angle: q.spout?.angle ?? Math.atan2(p.x - q.x, p.z - q.z),
          },
          b = Math.sin((PI * (t - start)) / 1.48),
          d = q.spout ? 1.39 - 0.72 * b : 1.19 - 0.708 * b
        camera.position.set(
          x + d * Math.sin(angle + 0.24),
          y + 1.6 - (q.spout ? 0.39 : 1.403 - height) * b,
          z + d * Math.cos(angle + 0.24),
        )
        camera.lookAt(x, y + height, z)
        camera.fov = 48
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        return
      }
    }
    if (roomShot) {
      const age = t - roomShot.start
      if (
        age > 7.42 ||
        driving ||
        air ||
        focus.aiming ||
        speaker ||
        line.active ||
        arcade.type ||
        !inMansion(p, true) ||
        held('KeyW', 'KeyA', 'KeyS', 'KeyD') ||
        Math.hypot(stick.x, stick.y) > 0.15
      )
        roomShot = null
      else {
        illuminate(age)
        roomTour(camera, roomShot.point, age)
        player.obj.visible = false
        sunlight(p.x, p.y, p.z)
        return
      }
    }
    if (coffeeShot) {
      const age = t - coffeeShot.start
      const pond = coffeeShot.table === lakeOrder
      if (
        age > 3.85 ||
        driving ||
        air ||
        focus.aiming ||
        speaker ||
        line.active ||
        (pond
          ? dist(p, lakeOrder) > 2.6
          : coffeeShot.table
            ? charentsYard(p) !== coffeeShot.table.name
            : !inHayat(p)) ||
        held('KeyW', 'KeyA', 'KeyS', 'KeyD') ||
        Math.hypot(stick.x, stick.y) > 0.15
      )
        coffeeShot = null
      else {
        if (age > 1.18 && !coffeeShot.played) {
          mealSound((coffeeShot.table && !pond ? !coffeeShot.dish : coffeeShot.dish) ? 'plate' : 'sip')
          coffeeShot.played = true
        }
        if (pond) pondView(camera, age, coffeeShot.dish)
        else if (coffeeShot.table) mealView(camera, age, coffeeShot.dish, coffeeShot.table === breakfast.cafe)
        else serving(camera, age, coffeeShot.dish)
        player.obj.visible = false
        sunlight(p.x, p.y, p.z)
        return
      }
    }
    if (ensemble.active) {
      const age = ensemble.phase(t),
        u = Math.sin((age + 1) * 0.347),
        eye = muralCorner.world(-0.74 + u * 1.53, 12.75 - 0.93 * u)
      heading = headingTo(eye, muralCorner.origin)
      camera.position.set(eye.x, 6.48 + 0.51 * u, eye.z)
      camera.lookAt(muralCorner.origin.x, 7.945, muralCorner.origin.z)
      camera.fov = 51.6 + Math.max(0, 0.233 - (t - ensemble.last)) * 5.69
      player.obj.visible = false
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      sunlight(p.x, p.y, p.z)
      return
    }
    if (westView) {
      const { hotel, start } = westView,
        age = t - start
      if (
        driving ||
        air ||
        focus.aiming ||
        speaker ||
        line.active ||
        held('KeyW', 'KeyA', 'KeyS', 'KeyD') ||
        Math.hypot(stick.x, stick.y) > 0.15 ||
        (hotel ? !lookoutLift(p) : !inBelfry(p) || age >= 6.88)
      )
        leaveWestView()
      else {
        if (hotel) {
          const eye = president.world(-8.84, -8.37)
          heading = yaw
          camera.position.set(eye.x, 59.46, eye.z)
          camera.rotation.set(pitch, -heading, 0, 'YXZ')
          camera.fov = clamp(64 / zoom, 43, 82)
        } else {
          const k = 0.5 - 0.5 * Math.cos((PI * age) / 6.88)
          const eye = belfry.world(4.368 - 9.1 * k, 20.637 - 2.22 * k)
          const target = belfry.world(-0.245, 3.616)
          heading = headingTo(eye, target)
          camera.position.set(eye.x, 20.67 + 4.31 * k, eye.z)
          camera.lookAt(target.x, 27.1 + k * 2.195, target.z)
          camera.fov = 65 - 11 * k
        }
        player.obj.visible = false
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        sunlight(p.x, p.y, p.z)
        return
      }
    }
    if (flameView) {
      const { votive } = flameView
      const age = (flameView.age += dt)
      if (
        age >= 3.22 ||
        !inZoravor(p) ||
        driving ||
        air ||
        speaker ||
        focus.aiming ||
        held('KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight') ||
        Math.hypot(stick.x, stick.y) > 0.12 ||
        input.dragging
      ) {
        votive.scale.setScalar(1)
        flameView = null
      } else {
        const life = clamp((age - 0.716) / 0.237, 0.001, 1)
        votive.scale.set(life, life * (1 + 0.119 * Math.sin(21 * age)), life)
        const a = Math.min(1, age / 0.644, (3.22 - age) / 0.676),
          u = a * a * (3 - 2 * a)
        const x = votive.position.x,
          z = votive.position.z
        const eye = zoravor.world(x - Math.sign(x) * (0.947 - 0.118 * age), z + 1.174)
        const subject = zoravor.world(x, z)
        camera.position.set(p.x + (eye.x - p.x) * u, p.y + 1.621 + 0.227 * u, p.z + (eye.z - p.z) * u)
        const aimYaw = Math.atan2(subject.x - eye.x, eye.z - subject.z)
        heading = yaw + delta(yaw, aimYaw) * u
        camera.rotation.set((pitch - 0.087) * (1 - u) - 0.226 * u, -heading, 0, 'YXZ')
        camera.fov = 75 - 33 * u
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        player.obj.visible = false
        sunlight(p.x, p.y, p.z)
        return
      }
    }
    if (pianoTime) {
      pianoTime += dt
      if (
        pianoTime >= 10.4 ||
        driving ||
        !(lesson ? atMusic(p) : atPiano(p)) ||
        focus.aiming ||
        speaker ||
        air ||
        held('KeyW', 'KeyA', 'KeyS', 'KeyD') ||
        Math.hypot(stick.x, stick.y) > 0.2
      )
        endPiano()
      else {
        const t = 0.5 - 0.5 * Math.cos((PI * pianoTime) / 10.4)
        const school = lesson ? musicCamera(t) : null
        const eye = school?.eye ?? pianoSite.world(2.47 - 3.568 * t, 6.31 - 2.07 * t)
        const subject = school?.subject ?? pianoSite.world(-0.6 - 1.9 * t, 0)
        player.obj.visible = false
        camera.position.set(eye.x, school?.height ?? 1.73 + 0.54 * Math.sin(PI * t), eye.z)
        camera.lookAt(subject.x, school?.aim ?? 1.478 + 0.335 * t, subject.z)
        camera.fov = lesson
          ? Math.max(52, 64 / camera.aspect)
          : Math.max(32, 58 / camera.aspect) + 1.8 - 1.6 * t
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        sunlight(eye.x, 0, eye.z)
        return
      }
    }
    if (canUseScope() && held('KeyQ')) {
      player.obj.visible = false
      heading = PI + outlook.angle
      const eye = outlook.world(1.13, 2.05)
      camera.position.set(eye.x, ground(scope.x, scope.z) + 1.59, eye.z)
      camera.rotation.set(0.033, -heading, 0, 'YXZ')
      camera.fov = 26
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      sunlight(p.x, p.y, p.z)
      return
    }
    if (line.active) {
      heading = yaw
      const outside = held('KeyQ')
      player.obj.visible = outside
      if (outside) player.group.rotation.y = PI - yaw
      line.look(yaw, pitch, outside)
      sunlight(p.x, p.y, p.z)
      return
    }
    if (shopping()) {
      heading = yaw + (!mall.riding && held('KeyQ') ? PI : 0)
      mall.look(p, heading, pitch, dt, player)
      sunlight(p.x, p.y, p.z)
      return
    }
    // A temporary viewing crane over the promenade. Release O to restore the
    // normal walking camera without changing the character's position or aim.
    const monumentDistance = dist(p, motherView)
    const gateDistance = Math.hypot(p.x - east - 187, p.z - south + 1210)
    if (held('KeyO') && !focus.aiming && !speaker && (monumentDistance < 128 || gateDistance < 125)) {
      const statue = monumentDistance < 128
      panoramaTime += dt
      const angle = (statue ? 0.792 : 2.2) + 0.25 * Math.sin(panoramaTime * 0.29)
      const x = east + (statue ? 824 : 187),
        z = south + (statue ? -1128 : -1210)
      const h = statue ? 120 : 114,
        r = statue ? 77 : 30.8
      camera.position.set(
        x - Math.sin(angle) * r,
        h + (statue ? 11 : 3.7) + Math.sin(panoramaTime * 0.32) * 1.5,
        z + Math.cos(angle) * r,
      )
      camera.lookAt(x, h + (statue ? 23.6 : 7.35), z)
      camera.fov = statue ? 47 : 43
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      sunlight(x, h, z)
      return
    }
    if (!festival.active && held('KeyO') && !driving && !speaker && !focus.aiming && ringMonument(p)) {
      const mounted = ringMonument(p) === mamikonyan,
        site = mounted ? horse : poet
      panoramaTime += dt
      const orbit = (mounted ? 0.289 : 0) + 0.57 * Math.sin(0.31 * panoramaTime)
      const distance = mounted ? 18.9 : 11.73
      const eye = site.world(distance * Math.sin(orbit), distance * Math.cos(orbit))
      const target = site.world(mounted ? -0.48 : 0, mounted ? 0 : 1.43)
      camera.position.set(eye.x, (mounted ? 11.1 : 4.67) + 1.66 * Math.sin(0.48 * panoramaTime), eye.z)
      camera.lookAt(target.x, mounted ? 12.71 : 5.29, target.z)
      camera.fov = mounted ? 46 : 39
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      player.obj.visible = false
      sunlight(p.x, p.y, p.z)
      return
    }
    if (!festival.active && held('KeyO') && !driving && !speaker && !focus.aiming && nearSquare(p)) {
      panoramaTime += dt
      const lens = cityPoint(
        7 + 17 * Math.sin(panoramaTime * 0.112),
        -63 - 6 * Math.sin(panoramaTime * 0.112) ** 2,
      )
      const elevation = 7.5 + 4 * Math.sin(panoramaTime * 0.24)
      camera.position.set(lens.x, elevation, lens.z)
      camera.lookAt(museum.x, 10.5, museum.z)
      camera.fov = clamp(49 / zoom, 34, 66)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      player.obj.visible = false
      sunlight(lens.x, 0, lens.z)
      return
    }
    const summer = !driving && insideSummer(p)
    if (summer && p.y >= 3.65 && held('KeyO') && !festival.active && !speaker && !focus.aiming) {
      panoramaTime += dt
      const { eye, height, target } = summerLook(panoramaTime)
      camera.position.set(eye.x, height, eye.z)
      camera.lookAt(target.x, 6.75, target.z)
      camera.fov = clamp(54 / zoom, 36, 72)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      player.obj.visible = false
      sunlight(eye.x, height, eye.z)
      return
    }
    panoramaTime = 0
    const passageView =
      !driving &&
      !focus.aiming &&
      ((photo && eyePhoto) ||
        summer ||
        inHotelLane(p) ||
        charentsYard(p) ||
        inMansion(p) ||
        inRustaveliPassage(p) ||
        inVineCourt(p) ||
        inHayat(p) ||
        inPaintedLane(p))
    const stationView = !driving && !focus.aiming && inHall(p)
    if (
      inside(p) ||
      stationView ||
      passageView ||
      (!driving &&
        (inBelfry(p) ||
          inAlba(p) ||
          inLobby(p) ||
          inArch(p) ||
          facingDownhill(p, yaw + (held('KeyQ') ? PI : 0)))) ||
      (!driving && !focus.aiming && (inZoravor(p) || inSarian(p)))
    ) {
      const moving = Math.min(1, velocity.length() / 2.4)
      heading = speaker && inAlba(p) ? headingTo(p, speaker.pos) : yaw + (held('KeyQ') ? PI : 0)
      camera.position.copy(p)
      camera.position.y += 1.621 + 0.019 * moving * Math.sin(t * 10.1)
      if (t < lookingDownUntil && atPoetLanding() && facingDownhill(p, heading)) {
        // Look over the terrace lip without moving the player off the landing.
        const edge = toumanian.world(0, landingDepth + 0.16)
        const mix = Math.min(1, (t + 6 - lookingDownUntil) * 2.1, (lookingDownUntil - t) * 2.1)
        camera.position.x += (edge.x - p.x) * mix
        camera.position.z += (edge.z - p.z) * mix
        camera.position.y += 0.23 * mix
      }
      camera.rotation.set(
        (speaker && inAlba(p) ? 0.061 : stationView ? hallPitch(p, heading, pitch) : pitch) - 0.087,
        -heading,
        0,
        'YXZ',
      )
      camera.fov = clamp((photo && eyePhoto && !driving ? 73 : passageView ? 62 : 75) / zoom, 56, 87)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      player.obj.visible = false
      sunlight(p.x, p.y, p.z)
      return
    }
    const rear = !festival.active && (held('KeyQ') || trip.looking) && !focus.aiming
    look = damp(look, rear ? 1 : 0, 11, dt)
    if (look < 0.001) look = 0
    let back = stair ? PI + 0.222 : yaw + PI
    heading = yaw + (stair ? delta(yaw, back) : PI) * look
    let sin = Math.sin(heading),
      cos = Math.cos(heading)
    const stepPos = onSteps(p.x, p.z) || (stair && inCentre(p.x, p.z) ? hill.local(p.x, p.z) : null)
    const sloped =
      stair && Math.abs((stepPos || p).x) > 16 && ground(p.x, p.z - 0.65) > ground(p.x, p.z + 0.65)
    pitchSlope = damp(pitchSlope, sloped ? cos : 0, 6, dt)
    const forward = Math.max(0, pitchSlope),
      down = Math.max(0, -pitchSlope)
    const aim = focus.amount,
      wide = 1 - aim
    const vanHeight = driving ? Math.max(0, car.roof - 1.8) : 0
    const D =
      (driving ? 6.56 + vanHeight + 0.9 * forward : 4.72) * zoom * wide + (driving ? 4.15 : 1.43) * aim
    const shoulder =
      (driving ? 0 : 0.64) * (1 - look * 0.57) * wide + (driving ? 1.28 : 0.6 * focus.shoulder) * aim
    const normalPitch = driving
      ? -0.176 + forward * 0.146 - down * 0.29
      : -0.052 + forward * 0.198 - down * 0.222
    let tilt = (1 - look) * (pitch + normalPitch) + look * (stair ? -0.108 : -0.114)
    // Raise the sight line when walking up to the statue.
    if (!driving && monumentDistance < 96 && wide > 0.9)
      tilt += 0.42 * clamp((96 - monumentDistance) / 48, 0, 1)
    let y =
      (driving ? 2.97 : 1.92) + down * 1.69 - forward * (driving ? 1.44 : 0.91) + (stair ? look * 0.44 : 0)
    tilt =
      tilt * wide + aim * (pitch + (driving ? -0.11 : -0.032) + 0.33 * (forward - down)) + viewKick * 0.022
    y = vanHeight + y * wide + aim * ((driving ? 2.36 : 1.671) + 0.31 * (down - forward))
    let h = D * Math.cos(pitch * (1 - look))
    y += -D * Math.sin(pitch * (1 - look)) + (zoom - 1) * 0.56 * wide
    if (stair && look > 0.25) y += look * 0.31
    let x = -sin * h + cos * shoulder,
      z = cos * h + sin * shoulder
    // Shorten the camera boom in front of walls, terraces, and tree trunks.
    let f = 1,
      base = driving || roof ? p.y : Math.max(ground(p.x, p.z, p.y), p.y - air)
    // At a doorway the whole gap behind the player may be shorter
    // than a single normal boom sample. Allow a first-person view there.
    const alley =
      !driving &&
      (bridgeFloor(p.x, p.z, p.y) != null ||
        inSarian(p) ||
        inZoravor(p) ||
        bookFloor(p.x, p.z) != null ||
        nearStore(p.x, p.z) ||
        oldLane(p.x + 6000, p.z - 3000))
    // A car can reverse right up to walls. Reserve space for lintels
    // and shallow porches which project beyond the footprint.
    const chase = driving && inCentre(p.x, p.z) && !stair
    const cameraRadius = alley ? 0.299 : chase ? 0.82 : 0.105
    const besidePlayground =
      Math.abs(p.x - yardPitch.origin.x) < 53 && Math.abs(p.z - yardPitch.origin.z) < 53
    for (let j = alley ? 0.04 : 0.16; j <= 1.001; j += alley ? 0.04 : 0.06) {
      let X = p.x + x * j,
        Z = p.z + z * j,
        Y = base + 1.43 + (y - 1.43) * j
      if (
        (!driving && Y < 6.2 && parkTrunk(X, Z)) ||
        blocked(X, Z, cameraRadius, Y) ||
        (besidePlayground && Y < 3.24 && yardTree(X, Z, 0.22))
      ) {
        f = alley ? Math.max(0, j - 0.107) : Math.max(0.14, j - 0.077)
        break
      }
    }
    if (!driving && inCentre(p.x, p.z)) f = Math.min(f, lobbyCamera(p, x, z))
    let showWalker = false
    if (!driving) {
      const view = onFoot.step({
        p, x, z, base, y, limit: f, cars: roof ? [] : contacts.cars, dt,
        canLift: !roof && !alley && !air && aim < 0.01,
      })
      f = view.reach
      showWalker = view.visible
      if (view.lift) {
        // Keep the same point on the walker in frame as the camera rises.
        tilt -= Math.atan2(y + view.lift - 1.38, h) - Math.atan2(y - 1.38, h)
        y += view.lift
      }
    }
    // Retract immediately. Ease back only as the lane clears, keeping
    // the view above the rear window when there is little space behind us.
    if (chase) {
      driveBoom = Math.min(f, damp(driveBoom, f, 6.8, dt))
      f = driveBoom
    } else driveBoom = 1
    const tight = chase ? wide * clamp((0.71 - f) / 0.49, 0, 1) : 0
    let cx = p.x + x * f,
      cz = p.z + z * f
    const cy = Math.max(
      base + 1.38 + (y - 1.38) * f + air * 0.54 + Math.max(0, air - 1.2) * 0.46,
      ground(cx, cz, p.y) + 0.32,
      tight > 0 ? base + 1.38 + tight * 1.12 : -Infinity,
    )
    tilt -= tight * 0.135
    if (driving && cy > base + y + 0.05) tilt -= Math.atan2(cy - base - y, h) * 0.83
    camera.position.set(cx, cy, cz)
    if (stair && look > 0.5) tilt -= Math.max(0, cy - base - 4) * 0.016
    camera.rotation.order = 'YXZ'
    if (driving && inCentre(p.x, p.z) && !stair && car.body.load > 0) {
      const dh =
        streetFloor(p.x + Math.sin(heading) * 8, p.z - Math.cos(heading) * 8, null, p.y) -
        streetFloor(p.x, p.z, null, p.y)
      tilt += Math.atan2(dh, 8) * 0.68
    }
    camera.rotation.set(tilt, -heading, driving ? -steer * carSpeed * 0.0014 : 0, 'YXZ')
    camera.fov = damp(
      camera.fov,
      ((driving ? 58 + Math.abs(carSpeed) * 0.39 : 54 + (fast > 0 && !scooter.active ? 6 : 0) + Math.max(0, scooter.speed) * 0.75) - look * 5) * wide +
        (driving ? 48 : 43) * aim,
      aim > 0.01 ? 16 : 5,
      dt,
    )
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    player.obj.visible = showWalker && !(stair && look > 0.68)
    if (!driving && dist(p, lavashDoor) < 24 && visit.view(p, yaw, pitch, velocity.length(), t, rear))
      player.obj.visible = false
    if (stair && look > 0) {
      // Lift the look-back shot toward the axis so the parapets frame the panorama.
      const blend = look * look * (3 - 2 * look)
      const aimSpot =
        summitWalk(p.x, p.z, p.y) === deckHeight
          ? { x: -5946, z: 1981 }
          : stepPos
            ? hill.world(stepPos.x * 0.33, stepPos.z + 1.7)
            : { x: p.x * 0.33, z: p.z + 1.7 }
      camera.position.lerp(V(aimSpot.x, base + 6.6, aimSpot.z), blend)
      camera.updateMatrixWorld()
    }
    if (snap > 0) {
      snap = Math.max(0, snap - dt)
      const k = Math.min(1, snap * 1.55)
      camera.position.lerp(V(panorama.x, summit + 5, panorama.z), k)
      camera.rotation.set(-0.145, -PI - 0.215, 0, 'YXZ')
      player.obj.visible = snap < 0.7
      camera.updateMatrixWorld()
    }
    if (look > 0.68 && stair) el('place').textContent = 'Mount Ararat'
    if (speaker && (terraceChat.view(camera, blocked) || counterView(camera, speaker, blocked))) player.obj.visible = false
    else if (speaker) {
      const q = speaker.pos,
        dir = p.clone().sub(q).setY(0).normalize()
      const side = V(dir.z, 0, -dir.x)
      const centre = q.clone().add(V(0, speaker.eyes - 0.112, 0))
      const lens = centre.clone().addScaledVector(dir, 1.075).addScaledVector(side, 0.31)
      lens.y += 0.11
      if (!blocked(lens.x, lens.z, 0.09, lens.y)) {
        camera.position.copy(lens)
        centre.addScaledVector(side, Math.min(0.132, 0.15 * Math.max(0, camera.aspect - 0.9)))
        camera.lookAt(centre)
        camera.fov = 39
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        player.obj.visible = false
      }
    }
    sunlight(p.x, p.y, p.z)
  }
  // Only a handful of cars are ever in reach. Reuse their diamonds rather
  // than keeping a separate geometry, material and closure for every car.
  const pinsInReach = []
  const pinShape = new T.OctahedronGeometry(0.157),
    pinColor = flat(0x50dcff)
  function showCars(place, garageOnly = false) {
    const show = !garageOnly && !day.active && !driving && !photo && !speaker && !panoramaTime && !inside(p)
    const centre = inCentre(p.x, p.z)
    const lift = 2.33 + 0.12 * Math.sin(t * 3)
    let count = 0
    for (const v of contacts.cars) {
      if (v.group.visible) {
        // Measure from the camera, including distant or elevated photo views.
        const d2 = v === car && driving ? 0 : place.distanceToSquared(v.pos)
        v.detail(d2, smoothGraphics, v === car && driving ? player : null)
      }
      if (!show || v === roof || target === v.pos || Math.abs(p.y - v.pos.y) >= 3) continue
      const dx = p.x - v.pos.x,
        dz = p.z - v.pos.z,
        d2 = dx * dx + dz * dz
      if (d2 >= (centre ? 36 : 576) || (!centre && d2 >= 81 && !garage.includes(v))) continue
      const pin = (pinsInReach[count++] ??= mesh(pinShape, pinColor, 0, 0, 0, false))
      pin.position.copy(v.pos)
      pin.position.y += lift + Math.max(0, v.roof - 1.8)
      pin.rotation.y = t
      pin.visible = true
    }
    trimVehicleRigs()
    for (let i = count; i < pinsInReach.length; i++) pinsInReach[i].visible = false
  }
  function canTravelHome() {
    return (
      !festival.active &&
      !cake.active &&
      !narek.active &&
      !arcade.type &&
      !mall.riding &&
      !dinner &&
      !inside(p) &&
      !shopping() &&
      !speaker
    )
  }
  const trip = homecoming({
    request: travel.request,
    travel(q) {
      nav.select(null, '')
      wave = 0
      show.active = false
      centreTravel(q)
    },
    action,
    chime,
    open: (sheet) => showScene('postcard', sheet),
  })
  // What you found and earned is only in this page. When it has to open anew in the
  // middle of a visit, it comes along.
  const pockets = () => ({
    cash,
    found: fruit.flatMap((q, i) => (q.got ? [i] : [])),
    stamps: [...book.done],
    drank: [...book.drank],
    minutes: daylight.minutes,
    silent: !audioOn(),
  })
  function unpack(q) {
    if (Number.isFinite(q.cash)) money(q.cash - cash)
    for (const i of q.found ?? []) {
      if (!fruit[i]) continue
      fruit[i].got = true
      fruit[i].model.visible = false
    }
    for (const id of q.stamps ?? []) book.done.add(id)
    for (const id of q.drank ?? []) book.drank.add(id)
    if (Number.isFinite(q.minutes)) daylight.resume(q.minutes)
    if (q.silent && audioOn()) el('sound').innerHTML = icon(toggleAudio() ? 'audio' : 'mute')
  }
  const spot = {
    here() {
      if (yerevan) return yerevan
      // On Mount Aragats the player has the mountain's numbers, not the city's.
      const { x, y, z } = aragats.home ?? outing.home ?? p
      if (!aragats.home && !outing.home && upstairs(p)) return { x, y, z, yaw, pitch, scene: 'apartment', place: english(el('place')) }
      return { x, z, yaw, pitch, y: Math.abs(y - ground(x, z)) > 0.5 ? y : undefined, place: english(el('place')) }
    },
    // Shared links can be old or edited. Step to the nearest street when a
    // building now stands there, and refuse anything outside the city.
    travel(q) {
      if (onAragats(q)) {
        visitAragats(false, null, q)
        return true
      }
      if (!onMap(q.x, q.z)) return false
      if(travel.request(q,q.place||q.name||'Saved place',()=>spot.travel(q)))return true
      const road = streets.nearest(q.x, q.z)
      if (!road || road.d > 400) return false
      nav.select(null, '')
      show.active = false
      const open = !blocked(q.x, q.z, 0.3, ground(q.x, q.z, q.y))
      centreTravel({ ...q, ...(open ? {} : { x: road.x, z: road.z, y: undefined }), visit: true })
      return true
    },
  }
  function savedSpot({ forReload = false } = {}) {
    const saved = { ...(travel.origin ?? spot.here()), ...pockets() }
    // Reloads resume on foot. The parked car can return to this bay
    // after the spawn check, so save a clear exit while it is still here.
    if (forReload && !travel.origin && !yerevan && !aragats.active && driving && p === car.pos && inCentre(p.x, p.z)) {
      const q = besideCar()
      if (q) Object.assign(saved, { x: q.x, y: q.y, z: q.z })
    }
    return saved
  }
  // The big screen on Republic Square. It comes once the city is open.
  const bigScreen = screenVisit({
    scene,
    evening,
    city,
    hud: el('hud'),
    me: () => liked.me,
    game: () => document.documentElement.lang,
    first: !waitingSpot() && !new URLSearchParams(location.search).get('start') && !location.hash,
    linked: !waitingSpot()?.out && new URLSearchParams(location.search).get('start') === 'screen' ? new URLSearchParams(location.search).get('id') : '',
    may: () => opening.open && (!hello.left || !!new URLSearchParams(location.search).get('id')),
    // Down in the metro or at the lake nobody stands before the screen.
    busy: () => !!outing.active,
    chime,
    toast,
    halt() {
      input.reset()
      keys.clear()
      stick.x = stick.y = 0
      velocity.set(0, 0, 0)
    },
    // The camera goes back to the player.
    free: () => camera.clearViewOffset(),
    where: () => p,
    cars: () => contacts.cars,
    face() {
      yaw = heading = headingTo(p, screenPlace)
      pitch = 0
      player.group.rotation.y = PI - yaw
    },
  })
  const messagesAt = messageView({
    camera,
    floor: ground,
    region: () => streets.activeSquares,
    clear: (dir, far) => streets.rayDistance(camera.position, dir, far) >= far - 0.6,
  })
  const wishes = wishCard({
    hud: el('hud'),
    camera: messagesAt,
    // The mountain has a line of its own for this.
    toast: (...words) => (aragats.active ? aragats.say(...words) : toast(...words)),
    chime,
    square: visitSquare,
    route(q, name) {
      if (aragats.active || outing.active) return false
      if (driving ? !inCentre(p.x, p.z) : !canTravelHome()) return false
      const drop = streets.nearest(q.x, q.z)
      if (!drop) return false
      const walk = [{ x: q.x, z: q.z, ...(q.y === undefined ? {} : { y: q.y }) }]
      nav.select({ ...drop, ...walk[0], drop, walk, card: true }, name)
      mission()
      return true
    },
    // Nothing to do and no way to follow, or only the one that led to this spot.
    idle: (spot) => !aragats.active && !outing.active && !onDuty() && !driving && !runIndex && !trail.active && (!nav.destination || dist(nav.destination, spot) < 1),
    unroute(spot) {
      if (!nav.destination || dist(nav.destination, spot) > 1) return
      nav.select(null, '')
      mission()
    },
    open: () => showScene('wish'),
    // Stand still while typing.
    halt() {
      input.reset()
      keys.clear()
      stick.x = stick.y = 0
    },
    blocker() {
      if (aragats.active) return aragats.blocker
      if (outing.active) return 'Finish here first, then open your card outside'
      if (driving) return 'Step out of the car first · E'
      if (!canTravelHome() || trip.active || line.active || diningCoords(p) || storePoint(p) || air > 0)
        return 'Finish here first, then open your card outside'
    },
    ...spot,
    here: () => (aragats.active ? { ...aragats.here, place: english(el('place')) } : spot.here()),
  })
  let last = performance.now()
  // The page had to start anew, so the walk goes on at the same spot.
  const back = keptSpot()
  const arrival = back ? 'back' : new URLSearchParams(location.search).get('start')
  let prepareDrive = !arrival
  let fresh = !arrival && !location.hash
  let begun = null
  const driveRoad = () => streets.nearest(overlook.x, overlook.z, true)
  const firstDrive = () => prepareDrive && !driving && nearSquare(p) && { cars: driveParts(cityCar, cab), view: driveView(camera, driveRoad()) }
  // What the city opens without comes while people already look around.
  const arrivals = {
    drive() {
      if (firstDrive()) primeDrive(renderer, scene, camera, cityCar, driveRoad(), cab)
      prepareDrive = false
    },
    shadows: () => bringUp(shaded),
    reflections: () => bringUp(mirrored),
    may: extras.may,
    done: extras.done,
  }
  // After every picture of the city, also from a train or a bike.
  function rounding(dt) {
    finer(dt)
    if (!hello.left) opening.follow(camera, firstDrive, arrivals)
  }
  el('changeTime').onclick = () => action('KeyZ')
  if (back) {
    unpack(back)
    if (back.from === 'aragats' && !back.up) {
      const home = () => {
        if (!opening.open) return setTimeout(home, 250)
        toast('Back in Yerevan', 3)
        if (back.next?.id) startJob(back.next.id, back.next.actionName)
      }
      home()
    }
  }
  if (back?.out) {
    const [id, how] = back.out
    const on = () => (opening.open ? outing.begin(id, { ...how, anew: true }) : setTimeout(on, 250))
    on()
  }
  if (back?.up) visitAragats(...back.up, { anew: true })
  else if (savedApartment(back)) {
    home.arrive()
    warp(V(back.x, F, back.z), back.yaw, 'apartment')
    pitch = back.pitch
    pageTitle('')
  }
  else if (back && spot.travel(back)) pageTitle('')
  else if (arrival === 'homecoming') trip.start()
  else if (arrival === 'wish' || arrival === 'card') wishes.arrive()
  else if (arrival === 'story') beginStory()
  else if (arrival === 'parliament-walk') {
    const q = parliamentWalk
    const drop = streets.nearest(q.curb.x, q.curb.z, true)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, drop }, q.name)
    startParliamentWalk(nav.destination)
    pageTitle(q.name)
  }
  else if (arrival === 'screen') {
    centreTravel(screenView())
    pageTitle('Republic Square')
  }
  else if (arrival === 'cake') cake.start()
  else if (arrival === 'narek') day.start('narek')
  else if (['suit', 'ring', 'door', 'convoy', 'shoe', 'khash', 'album'].includes(arrival)) day.start(arrival)
  else if (arrival === 'vardavar') festival.start()
  else if (arrival === 'metro') centreTravel(stations[2].door)
  else if (arrival === 'aragats') visitAragats()
  else if (arrival === 'youthMetro') centreTravel(stations[1].door)
  else if (arrival === 'marshalMetro') centreTravel(stations[0].door)
  else if (arrival === 'sorriso') centreTravel(northDining.find((q) => q.title === 'SORRISO').walk.at(-1))
  else if (arrival === 'park-coffee') centreTravel(waterside.lookout)
  else if (arrival === 'adonts') homeTravel()
  else if (arrival === 'yeraz' || arrival === 'yeraz-courts') visitSite(yard, 188, 72, -PI / 2)
  else if (arrival === 'komitas') centreTravel(komitas[2].lookout)
  else if (arrival === 'aram-courts') centreTravel(courtStart)
  else if (arrival === 'aram-54') centreTravel(bankStart)
  else if (arrival === 'summer-hall') centreTravel(summerView)
  else if (arrival === 'pushkin-school') centreTravel(schoolViewpoint.lookout)
  else if (arrival === 'brusov-wing')
    centreTravel({ x: -6321, z: 2806, yaw: 1.152, pitch: 0.245, visit: true })
  else if (arrival === 'gallery-front')
    centreTravel({ x: -6154, z: 3770, yaw: Math.PI / 4, pitch: 0.175, visit: true })
  else if (arrival === 'pushkin-garden') centreTravel(courtView.lookout)
  else if (arrival === 'haypost') centreTravel(oldPost.lookout)
  else if (arrival === 'square-terrace') centreTravel(patioStop.walk[0])
  else if (arrival === 'limone')
    centreTravel({ ...hill.world(-19.8, 64), visit: true, yaw: hill.angle - PI / 2, pitch: 0.037 })
  else if (Object.hasOwn(workViews, arrival)) centreTravel(workViews[arrival])
  else if (arrival === 'upper') {
    centreTravel({ ...hill.world(-21.95, -292), visit: true, yaw: hill.angle - 1.37, pitch: -0.06 })
  } else if (arrival === 'obelisk') {
    centreTravel({ x: -5950, z: 1976, y: deckHeight, visit: true, yaw: Math.PI - 0.14, pitch: -0.093 })
  } else if (arrival === 'divers') {
    centreTravel({ ...hill.world(-1, -235), visit: true, yaw: hill.angle + PI, pitch: -0.093 })
    pageTitle('Upper Cascade')
    toast('Կասկադ  ·  Hold Q on the stairs for the Ararat panorama', 4)
  } else if (arrival === 'isahakyan') {
    centreTravel(isahakyan.find((q) => q.id === 31869252).walk[0])
    pageTitle('Isahakyan Street')
    toast('Click each of the four jets to play a note', 3.2)
  } else if (arrival === 'vernissage') {
    centreTravel({ ...bazaar[0], ...market.world(5.62, 22.68), yaw: market.angle + Math.PI + 0.055 })
    pageTitle('Vernissage')
    toast('Վերնիսաժ  ·  M for Vardanants yard  ·  Z for time', 5)
  } else if (arrival === 'lesson' || arrival === 'theatre') {
    const visit = arrival === 'lesson' ? recital : youthView
    centreTravel(visit.lookout)
    pageTitle(visit.name)
  } else if (arrival === 'zoravor') {
    centreTravel(churchWalk.lookout)
    pageTitle('Zoravor')
  } else if (arrival === 'saryan-steps') {
    centreTravel(stairVisit.lookout)
    pageTitle('Saryan steps')
  } else if (arrival === 'saryan') {
    centreTravel(studioDoor.lookout)
    pageTitle('Saryan gallery')
  } else if (arrival === 'pushkin') {
    centreTravel(pushkin.find((q) => q.id === 533016566).lookout)
    pageTitle('Pushkin Street')
  } else if (arrival === 'teryan') {
    centreTravel(khnko.lookout)
    pageTitle('Teryan Street')
  } else if (arrival === 'rush') {
    const q = streets.nearest(east + 240, south + 243, true)
    placeVehicle(garage[0], q.x - q.edge.nz * 1.7, q.z + q.edge.nx * 1.7, q.yaw, q.edge.street)
    pageTitle('Abovyan at rush hour')
  } else if (arrival === 'arno') {
    centreTravel(arnoStop.lookout)
    pageTitle('Arno Babajanyan')
  } else if (arrival === 'cinema' || arrival === 'kogh' || arrival === 'nardos' || arrival === 'cityshop') {
    const q =
        arrival === 'cinema'
          ? movieNight
          : arrival === 'cityshop'
            ? shopVisit
            : arrival === 'nardos'
              ? narDos[1]
              : kogh[0],
      anchor = q.curb || q.walk[0],
      drop = streets.nearest(anchor.x, anchor.z, false)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
    pageTitle(q.name)
  } else if (['mamikonyan', 'charents-monument', 'messier', 'aspu'].includes(arrival)) {
    const q = { mamikonyan, 'charents-monument': charentsPoet, messier: hotelStop, aspu: facultyStop }[
      arrival
    ]
    centreTravel(q.lookout)
    toast((q === mamikonyan || q === charentsPoet ? 'Hold O  ·  ' : '') + q.name, 4)
    pageTitle(q.name)
  } else if (arrival === 'charents' || arrival === 'nuryan') {
    const q = arrival === 'nuryan' ? breakfast : charentsLunch
    centreTravel(q.lookout)
    toast(q.guide, 5)
    pageTitle(q.name)
  } else if (arrival === 'chess76') {
    const q = hanraStops.find((q) => q.name === 'The chess table')
    centreTravel(q.lookout)
    toast('Walk to the table · Press E to play chess', 4.5)
    pageTitle('Courtyard chess')
  } else if (arrival === 'hanra' || arrival === 'rosette' || arrival === 'governor') {
    const q = arrival === 'rosette' ? hanraStops[1] : arrival === 'governor' ? hanraStops[3] : paintedRoom
    centreTravel(q.lookout)
    if (q === paintedRoom) {
      const drop = streets.nearest(q.x, q.z, true)
      nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
      toast(q.guide, 5)
    }
    pageTitle(q.name)
  } else if (arrival === 'hayat' || arrival === 'painted') {
    if (arrival === 'painted') {
      const q = paintedWalk,
        drop = streets.nearest(q.x, q.z, true)
      centreTravel(q.lookout)
      nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
      toast(q.guide, 5)
    } else {
      centreTravel(cafeView)
      toast('Walk through the gate · E at the coffee counter', 4.1)
    }
    pageTitle(arrival === 'painted' ? paintedWalk.name : 'Kondi Hayat')
  } else if (
    arrival === 'vinecourt' ||
    arrival === 'rustaveli' ||
    arrival === 'vines' ||
    arrival === 'school23'
  ) {
    const q =
      arrival === 'vinecourt'
        ? vineCourtStop
        : arrival === 'vines'
          ? vineStop
          : arrival === 'school23'
            ? schoolStop
            : rustaveliWalk
    centreTravel(q.lookout)
    if (q === rustaveliWalk) {
      const drop = streets.nearest(q.x, q.z, true)
      nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
      toast('Follow Rustaveli uphill to the school · Watch for traffic', 4.2)
    }
    pageTitle(q.name)
  } else if (arrival === 'railway') {
    const q = railTour[0],
      drop = streets.nearest(q.walk[0].x, q.walk[0].z, false)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
    pageTitle('Children’s Railway')
  } else if (arrival === 'plot') {
    const key = streets.startPlot || new URLSearchParams(location.search).get('plot')
    const block = buildingPart(streets, key, east, south)
    const way = Number(new URLSearchParams(location.search).get('way'))
    const tunnel =
      way &&
      block?.passageWalls &&
      Array.from(block.passageWalls.values()).find((s) => s.plan.way === way)?.plan
    const verneuil = block && verneuilViews.find((q) => q.id === block.id)
    const stop = block && (streetStops[key] || historicStops[key] || aramWalks[key] || streetStudy(key)?.view)
    const params = new URLSearchParams(location.search)
    const pedestrian = footwayVisit(
      block,
      Number(params.get('footpath')),
      streets,
      params.get('reverse') === '1',
    )
    const spot =
      pedestrian ??
      (key === '260281399,2266,3761' ? summerView : null) ??
      (tunnel
        ? passageVisit(tunnel)
        : verneuil?.lookout ?? (stop
          ? { x: east + stop[0], z: south + stop[1], yaw: (stop[2] * PI) / 180, pitch: stop[3], visit: true }
          : (courtVisit(block, key, east, south) ?? plotVisit(streets, block))))
    if (spot) {
      const p = block.profile
      const name =
        (tunnel && passageGuide(tunnel)?.name) ||
        verneuil?.name ||
        [p?.en || p?.hy, p?.number].filter(Boolean).join(' ') ||
        streetStudy(key)?.name ||
        aramGuide(block.id, key)?.name ||
        yardGuide(key, block.pts, p?.sign)?.name ||
        'Building ' + block.id
      const aerial = params.get('roof') === '1'
      const approach =
        !aerial && (pedestrian || params.get('walk') === '1') && courtApproach(spot, streets, name)
      centreTravel(approach ? approach.lookout : spot)
      if (approach) {
        nav.select(approach, name)
        alley.start(approach)
        mission()
      }
      pageTitle(name)
      if (aerial) showRoof(block, name)
      else toast(approach ? 'Hold W to follow the path · Steer to take over' : name + '   ·   M to travel', 4)
    } else if (block && params.get('roof') === '1') {
      visitSquare()
      showRoof(
        block,
        [block.profile?.en || block.profile?.hy, block.profile?.number].filter(Boolean).join(' ') ||
          'Building ' + block.id,
        false,
      )
    } else toast('No clear street view here. Opening Republic Square.', 4)
  } else if (arrival === 'amiryan') {
    centreTravel(amiryanVisit(new URLSearchParams(location.search).get('view')))
    pageTitle('King Pap Street')
  } else if (arrival === 'conductor' || arrival === 'filmSchool') {
    const q = arrival === 'conductor' ? conductor : filmSchool
    centreTravel(q.lookout)
    pageTitle(q.name)
  } else if (arrival === 'sakharov') {
    centreTravel(squareStops[0].lookout)
    pageTitle('Sakharov Square')
  } else if (['bells', 'president', 'hayasa', 'panorama'].includes(arrival)) {
    const q = { bells: bellVisit, president: presidentVisit, hayasa: hayasaVisit, panorama: hotelLift }[
      arrival
    ]
    centreTravel(q.lookout)
    pageTitle(q.name)
    if (q === bellVisit) toast('Walk under the arch to listen to the bells', 3.3)
  } else if (arrival === 'poet' || arrival === 'engineers') {
    const q = arrival === 'poet' ? museumStart : powerHouse
    centreTravel(q.lookout)
    pageTitle(q.name)
    if (q === museumStart) toast('Tumanyan Museum  ·  Climb all 54 steps', 3.6)
  } else if (arrival === 'economics' || arrival === 'myhotel') {
    const q = arrival === 'myhotel' ? myHotel : asue
    centreTravel(q.lookout)
    pageTitle(q.name)
    if (q === myHotel) toast('Walk through the courtyard to reception', 3.45)
  } else if (arrival === 'alba') {
    centreTravel(albaStop.lookout)
    pageTitle('Alba Hotel')
    toast('Walk through reception to the pool', 1.6)
  } else if (arrival === 'paronyanrow') {
    centreTravel({ x: -6958.3, z: 2896.2, yaw: Math.atan2(-161.2, -136.3) })
    pageTitle('Paronyan Street')
    toast('Keep Kond on your left · E to explore on foot', 3.1)
  } else if (arrival === 'westgate') {
    centreTravel({ x: -6632.3, z: 2678, yaw: Math.atan2(2, 114) })
    pageTitle('Demirchyan Street')
    toast('Uphill to Baghramyan · E to explore on foot', 3.1)
  } else if (arrival === 'proshyan') {
    centreTravel({ x: -6922.01, z: 2341.7, yaw: Math.atan2(-31.5, -165.1) })
    pageTitle('Proshyan Street')
    toast('Proshyan 21 · Grill on the left', 3.1)
  } else if (arrival === 'parking') {
    toTheLot()
    pageTitle('The parking guy')
  } else if (arrival === 'toycars') {
    centreTravel({ ...avenuePoint(1, -35.5), yaw: avenueAngle, pitch: -0.05, visit: true })
    pageTitle('Toy cars at the Opera')
  } else if (arrival === 'khorovats' || arrival === 'demirchyan') {
    const q = kozern.find((q) => q.name === (arrival === 'khorovats' ? 'Khorovats' : 'Parliament west gate'))
    centreTravel(q)
    pageTitle(q.name)
  } else if (arrival === 'parliament') {
    const q = kozern[0],
      drop = streets.nearest(q.curb.x, q.curb.z, false)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
    pageTitle('Parliament')
  } else if (arrival === 'hamalir') {
    const q = westTour[0],
      drop = streets.nearest(q.curb.x, q.curb.z, false)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
    pageTitle('Hamalir')
  } else if (arrival === 'arena') {
    const q = arshak[0],
      drop = streets.nearest(q.x, q.z, false)
    centreTravel(q.lookout)
    nav.select({ ...drop, ...q, ...q.walk.at(-1), drop }, q.name)
    pageTitle('Tashir Arena')
  } else if (arrival === 'cableway') {
    const drop = streets.nearest(tramView.x, tramView.z)
    centreTravel(tramView)
    nav.select({ ...drop, ...startRide, ...startRide.walk.at(-1), drop }, startRide.name)
    pageTitle('Heratsi to Nork')
  } else if (arrival === 'kilikia') {
    const tour = kilikia[0],
      drop = streets.nearest(tour.curb.x, tour.curb.z)
    nav.select({ ...drop, ...tour, ...tour.walk.at(-1), drop }, tour.name)
    centreTravel(tour.lookout)
    pageTitle('Kilikia Station')
  } else if (arrival === 'river') {
    const tour = gorge.find((q) => q.driveFrom)
    const drop = streets.nearest(tour.x, tour.z)
    centreTravel(streets.nearest(tour.driveFrom.x, tour.driveFrom.z))
    nav.select({ ...drop, ...tour, drop }, tour.name)
    pageTitle('Hrazdan Gorge')
  } else if (
    arrival === 'aznavour' ||
    arrival === 'cathedral' ||
    arrival === 'garden' ||
    arrival === 'artists'
  ) {
    const tour =
      arrival === 'aznavour'
        ? aznavour[0]
        : arrival === 'cathedral'
          ? cathedral[0]
          : arrival === 'artists'
            ? artsWalk.find((q) => q.tour === 'Walk to the easels')
            : shahumyan.find((q) => q.tour === 'Walk the garden')
    const drop = streets.nearest(tour.curb.x, tour.curb.z, arrival !== 'cathedral' && arrival !== 'aznavour')
    const end = tour.walk.at(-1)
    nav.select({ ...drop, ...tour, ...end, drop }, tour.name)
    centreTravel(tour.lookout)
    pageTitle(
      arrival === 'aznavour'
        ? 'Charles Aznavour Square'
        : arrival === 'cathedral'
          ? 'Cathedral Walk'
          : arrival === 'artists'
            ? 'Cascade Art Walk'
            : 'Shahumyan Garden',
    )
  } else if (arrival === 'pavel') {
    centreTravel(streetCrews.lookout)
    pageTitle('Pavel · Northern Avenue')
  } else if (arrival === 'tashir') {
    centreTravel(tumanyanLift.walk[0])
    pageTitle('Northern Avenue underground')
  } else if (arrival === 'lavash') {
    action('KeyL')
    pageTitle('Dinner at Lavash')
  } else {
    visitSquare(!!winter.value)
    const q = firstView(camera.aspect < 1)
    warp(point(q.x, q.z), q.yaw)
    pitch = q.pitch
  }
  const snow = snowfall(scene, phone)
  function nearbyVegetation(high) {
    for (const object of vegetation) {
      const pos = object.userData.site || object.position
      const dx = pos.x - p.x,
        dz = pos.z - p.z
      // Detailed blooms sit on top of the coloured flower beds. From
      // the upper terraces their individual petals are below a pixel.
      object.visible = object.userData.flowerPatch
        ? !winter.value && dx * dx + dz * dz < 112 ** 2
        : dx * dx + dz * dz < (high ? 205000 : 29160)
    }
  }
  const rest = restful(performance.now(), phone && !tablet)
  const prep = cityPrep(renderer, scene)
  for (const kind of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'])
    addEventListener(kind, () => rest.touch(performance.now()), { capture: true, passive: true })
  const watching = () =>
    !!(
      keys.size ||
      stick.x ||
      stick.y ||
      (driving && Math.abs(carSpeed) > 0.2) ||
      speaker ||
      listening ||
      feast ||
      bigScreen.active ||
      dinner ||
      show.active ||
      trip.active ||
      aragats.active ||
      outing.active ||
      kino.active ||
      rail.active ||
      bike.active ||
      assembly.active ||
      concert.active ||
      narek.active ||
      day.active ||
      festival.active
    )
  function frame(now) {
    requestAnimationFrame(frame)
    if (opening.waiting || travel.busy) {
      last = now
      return
    }
    // Sharp is for recording, so it never rests.
    if (quality.mode !== 'Sharp' && rest.skip(now, document.hasFocus(), watching())) return
    play(now)
    opening.drew()
    opening.fill(camera)
  }
  function play(now) {
    const elapsed = now - last
    const dt = clamp(elapsed / 1000, 0.0001, 0.055)
    last = now
    snow.hide()
    indoorStick.update()
    if (roofView && !document.hidden) {
      if (roofView.step(dt, held)) {
        world(camera, t)
        renderer.render(scene, camera)
        rounding(dt)
      }
      return quality.reset()
    }
    if (paused || document.hidden || cake.paused || narek.paused || day.paused) return quality.reset()
    if (!aragats.active && !outing.active && !upstairs(p)) {
      // A train of the children's railway takes the picture along, not the player.
      const at=rail.active?camera.position:p
      followRoad(at,driving?hSpeed:velocity,nav.route)
      if(!readyAt(at)) {
        travel.barrier(at,safeRoad)
        return quality.reset()
      }
      if(!rail.active && (!safeRoad || dist(safeRoad,p)>28)) {
        if(readyAt(p,105)) safeRoad={x:p.x,y:p.y,z:p.z,yaw:driving?rideYaw:yaw,pitch}
      }
    }
    animateVotives(now * 0.001)
    flicker(now * 0.001)
    if (aragats.active) {
      // A page that stands still says nothing about how fast the drawing is.
      if (aragats.home && quality.sample(elapsed)) resize(quality)
      return aragats.tick(dt)
    }
    if (outing.active) {
      if (outing.here && quality.sample(elapsed)) resize(quality)
      return outing.tick(dt)
    }
    if (feast) return feast.tick(dt)
    streetCrews.tick(p,dt,t,!driving && !focus.aiming && !arcade.type && !speaker && !festival.active && !line.active && !coffeeShot && !photo && !air)
    boardYard.update(p,t,dt)
    fountainField.refresh(p)
    if (dinner) return dinner.tick(dt)
    if (kino.active) return kino.tick(dt)
    if (rail.active) {
      t += dt
      rail.tick(dt, t)
      return rounding(dt)
    }
    if (bike.active) {
      t += dt
      bike.tick(dt, t)
      return rounding(dt)
    }
    bike.idle(p, dt)
    rail.idle(p, dt)
    if (assembly.active) return assembly.tick(dt)
    if (concert.active) return concert.tick(dt)
    if (listening && (driving || (!atSchool(p) && !byMuseum(p) && !atChamber(p)))) endPerformance()
    t += dt
    fast -= dt
    wave -= dt
    if (rest.resting) quality.reset()
    else {
      beat(elapsed)
      if (quality.sample(elapsed)) resize(quality)
    }
    home.update(dt, p)
    if (home.busy) {
      keys.clear()
      stick.x = stick.y = 0
      velocity.set(0, 0, 0)
    }
    stair = inCentre(p.x, p.z) ? !!onSteps(p.x, p.z) || summitWalk(p.x, p.z, p.y) === deckHeight : p.z < -0.1
    let u = clamp(+held('KeyD') - +held('KeyA') + stick.x, -1, 1)
    let v = clamp(+held('KeyW') - +held('KeyS') - stick.y, -1, 1)
    if (trip.autoWalk(u || v || held('ArrowLeft', 'ArrowRight'))) v = 1
    if (mall.exhibit.active) {
      if (u || v) mall.exhibit.close()
      else
        mall.exhibit.turn(
          (held('ArrowRight') - held('ArrowLeft')) * dt * 0.68,
          (held('ArrowUp') - held('ArrowDown')) * dt * 0.45,
        )
    }
    const turn =
      mall.exhibit.active || festival.frozen ? 0 : +held('ArrowRight') - held('ArrowLeft')
    yaw += turn * (focus.aiming ? 1.16 : 2.18) * dt
    if (turn) lastDrag = t
    if (!mall.exhibit.active && !festival.frozen && held('ArrowUp', 'ArrowDown'))
      pitch = clamp(pitch + (held('ArrowUp') ? 1 : -1) * dt * (focus.aiming ? 0.65 : 1), -0.87, 0.72)
    const shift = held('ShiftLeft', 'ShiftRight')
    if (
      speaker &&
      (t > until ||
        terraceChat.update(t, say) === false ||
        u ||
        v ||
        turn ||
        focus.aiming ||
        driving ||
        air ||
        dist(p, speaker.pos) > 3.45 ||
        held('KeyK'))
    )
      conversation(null)
    if (!canAim() && (focus.aiming || focus.trigger || focus.pending || focus.linger > 0)) input.reset()
    viewKick = damp(viewKick, focus.kick * 0.12, 31, dt)
    const walk = visit.tick(dt, t, p, yaw, u || v || turn, driving)
    if (walk) {
      yaw = walk.yaw
      pitch = walk.pitch
      u = 0
      v = walk.v
      if (!v) velocity.set(0, 0, 0)
    }
    if (valet.active) velocity.set(0, 0, 0)
    if (toys.active) {
      toys.ride(dt, u, v, shift || stick.run)
      if (!input.dragging && t - lastDrag > 1.33) yaw = toys.follow(yaw, dt)
      velocity.set(0, 0, 0)
    }
    if (penalties.swing || festival.frozen || valet.active || toys.active || day.frozen) {
      u = v = 0
      if (festival.frozen || day.frozen) velocity.set(0, 0, 0)
    }
    // Beside a dog or a cat: he walks up to it and kneels down.
    const tending = care.step(dt, u, v, yaw, !driving && !scooter.active && !scooter.falling && !air && !speaker && !arcade.type && !focus.aiming)
    if (tending) ({ u, v } = tending)
    const ridePose = mall.tick(dt, t, p)
    const driveStart = driving ? performance.now() : 0
    const finished = line.tick(dt, p, shift)
    if (line.active) {
      player.obj.position.y = 0.007
      if (finished) arriveByCabin()
    } else if (ridePose) {
      yaw = ridePose.yaw
      pitch = ridePose.tilt
      player.group.rotation.y = PI - yaw
      player.obj.position.y = 0.007
      u = v = 0
    } else if (cake.frozen || narek.frozen || (day.frozen && driving)) soundscape(dt, 0, true, 0, false)
    else if (driving) drive(dt, u, v, shift)
    else if (scooter.falling) {
      velocity.set(0, 0, 0)
      footSpeed = air = jumpV = 0
      soundscape(dt, 0, false, 0, false)
    } else if (climber.active) climb(dt)
    else if (faller.down) {
      velocity.set(0, 0, 0)
      footSpeed = footSlope = air = jumpV = wave = 0
      soundscape(dt, 0, false, 0, false)
    } else {
      if (faller.kneeling) u = v = 0
      move(dt, u, v, (shift || stick.run) && !walk && !tending)
      // In the air and against a wall: his hands find the edge.
      if (air > 0.25 && (u || v)) climbs(0.2)
    }
    if (scooter.active && (driving || inside(p) || shopping() || diningCoords(p) || inMansion(p, true) || arcade.type)) scooter.leave()
    scooter.tick(p, dt)
    if (scooter.active) {
      const v = contacts.ranInto(p)
      if (v && !air) scooter.crash((p.x - v.pos.x) * 3, (p.z - v.pos.z) * 3)
      el('speed').innerHTML = Math.round(Math.abs(scooter.speed) * 3.6) + ' <b>KM/H</b>'
    }
    if (!scooter.active) player.group.rotation.z = 0
    if (!driving && pitch === museumStart.lookout.pitch && atPoetLanding()) pitch = 0.077
    if (pitch === myHotel.lookout.pitch && inLobby(p)) pitch = -0.166
    if (pitch === albaStop.lookout.pitch && inAlba(p)) pitch = -0.058
    if (festival.active) festival.constrain(p)
    strayed(p, (x, z, yaw) => (driving ? placeVehicle(car, x, z, yaw) : warp(point(x, z), yaw), toast('Only trains go here', 3)))
    wakeWater(
      dt,
      p,
      driving ? Math.abs(carSpeed) : footSpeed,
      driving,
      driving ? rideYaw : PI - player.group.rotation.y,
    )
    arcade.update(dt, p, t, driving)
    people.update(dt, p, chaseFloor, contacts.returnSplash, driving || festival.active || !!speaker || !!arcade.type)
    // A collision can take several physics steps. New passersby can also
    // need their first mesh. Count both before starting distant street work.
    const busyStreet = driving && performance.now() - driveStart >= 1000 / (phone ? 30 : 60)
    animals.update(dt, p, {
      vx: driving ? Math.sin(car.group.rotation.y) * carSpeed : velocity.x,
      vz: driving ? Math.cos(car.group.rotation.y) * carSpeed : velocity.z,
      driving,
      away: shopping() || inside(p) || !!dinner,
    })
    quest.step(dt, driving)
    cars.update(dt, p, driving ? car : null, garage, velocity)
    taxi.update(dt, p)
    contacts.update(dt, p)
    stir(dt, p, driving ? car : null, cars.fleet, people.crowd)
    valet.tick(dt, p)
    if (valet.active) valet.stand(dt)
    toys.tick(dt, p)
    if (toys.active) toys.stand()
    crossingTicks(p, driving)
    tickShow(p, dt, driving)
    if (ensemble.active)
      splashResult(
        ensemble.update(
          t,
          !driving &&
            !air &&
            !arcade.type &&
            !speaker &&
            !line.active &&
            atMural(p) &&
            !held('KeyW', 'KeyS', 'KeyA', 'KeyD') &&
            Math.hypot(stick.x, stick.y) < 0.15,
          collegeBeat,
        ),
      )
    if (khorovats.active) splashResult(khorovats.update(t, !driving && !arcade.type && !air && atGrill(p)))
    const result = gameOfThree.update(p, t, !driving && !arcade.type && !air)
    if (result) {
      chime(result.hit)
      if (result.reward) money(result.reward)
      toast(
        result.reward
          ? 'Ապրե՜ս։ Three in a row  ·  + ֏500'
          : result.hit
            ? 'Մեկ էլ։  ·  ' + result.streak + ' in a row'
            : 'Off the rim  ·  Try again',
        1.7,
      )
    }
    runTick()
    const onAvenue = inAvenue(p) && avenueCoords(p)[1] > 83
    const municipality = inCentre(p.x, p.z) ? districtHere().name : ''
    const inArabkir = municipality === 'Arabkir'
    const district = shopping()
      ? 'tashir'
      : diningCoords(p)
        ? visit.hint
        : dist(p, lavashDoor) < 14
          ? 'Lavash'
          : atLift()
            ? 'lift'
            : inShahumyan(p)
              ? 'garden'
              : insideSummer(p)
                ? p.y < 3.65
                  ? 'summerStairs'
                  : 'summerSeats'
                : yerazPlace(p) || siteName(p) || municipality
    if (!mentionedArabkir && inArabkir && !cake.active && !narek.active && !festival.active && !photo && !inside(p)) {
      mentionedArabkir = showingArabkir = true
      toast(arabkirNote, 6)
    } else if (showingArabkir && !inArabkir) {
      showingArabkir = false
      if (el('toast').textContent === hint(arabkirNote)) el('toast').textContent = ''
    }
    if (nearSquare(p) !== squareHint || onAvenue !== avenueHint || district !== districtHint) {
      districtHint = district
      squareHint = nearSquare(p)
      avenueHint = onAvenue
      mission()
    }
    tasks(dt)
    const attempt = penalties.update(p, dt)
    if (attempt) {
      toast(attempt, 1.87)
      if (attempt.includes('Goal!')) chime(true)
    }
    cam(dt)
    if (cake.update(dt, p, carSpeed, car.body)) player.obj.visible = false
    if (narek.update(dt, p, carSpeed)) player.obj.visible = narek.onFoot
    day.tick(dt, p, carSpeed)
    updateAim(dt, u, v)
    // After the walk has moved his arms.
    if (valet.active) valet.pose(dt)
    if (toys.active) toys.pose()
    if (!driving && !focus.aiming) gameOfThree.pose(t, player)
    care.pose(dt, photo ? null : camera, yaw)
    if (climber.active) climber.pose()
    else if (!driving && !scooter.active && !scooter.falling) faller.pose(dt, p)
    else faller.stop()
    festival.update(dt, p, heading)
    contacts.jolt()
    messageTick(dt)
    ears(dt, p, camera, { driving, car, talking: !!speaker || !!listening, inside: !!(roomShot || inside(p) || shopping() || diningCoords(p) || inHall(p) || inLobby(p)) })
    streetCrews.avoidCamera(p,camera)
    const hidden = marketSight(camera.position)
    for (const v of garage) v.group.visible = dist(p, v.pos) < 125 && (v === car || !hidden?.(v.pos, 2.89))
    showCars(camera.position)
    for (const agent of people.crowd) {
      const pos = agent.body.pos
      if (
        (agent.body.group.visible && hidden?.(pos, 0.61)) ||
        (festival.active && dist(pos, festival.state.site.origin) < 16) ||
        (arcade.type && dist(pos, p) < 8) ||
        (speaker && agent.body !== speaker && dist(pos, camera.position) < 0.84)
      )
        agent.body.group.visible = false
      if (!agent.body.group.visible) continue
      const near = dist(pos, camera.position)
      if (near < 9) veil.expect(agent.body.group)
      const left = near < 9 && agent.body !== speaker ? toBeSeen(pos, driving || speaker ? null : p, camera.position, veil.left(agent.body.group)) : 1
      if (!veil.show(agent.body.group, left, dt))
        agent.body.group.visible = false
    }
    const hideGuide = !!(
      sip ||
      coffeeShot ||
      roomShot ||
      photo ||
      driving ||
      speaker ||
      focus.aiming ||
      festival.active ||
      arcade.type ||
      line.active ||
      shopping() ||
      inside(p) ||
      diningCoords(p) ||
      dinner
    )
    people.welcome.approach(p, heading, free && !hideGuide && !air && !nav.destination && !trip.active, replies.say)
    const alone = !(photo || !!speaker || festival.active || !!arcade.type || !!sip || !!coffeeShot || !!roomShot || line.active)
    replies.update(dt, !alone)
    nameOver(dt, alone && !driving && !care.busy ? animals.named(p.x, p.z) : null)
    showMetroEntry(hideGuide)
    guide.update(hideGuide || !metroPin.hidden, driving ? null : p)
    wishes.update(hideGuide || trip.active || bigScreen.active, p)
    bigScreen.update(dt, p)
    discover(p, hideGuide || care.busy || !!care.show, t)
    if (!photo) {
      marker(
        p,
        sip ||
          line.active ||
          shopping() ||
          speaker ||
          focus.aiming ||
          arcade.type ||
          inside(p) ||
          (stair && look > 0.35)
          ? null
          : target,
        heading,
      )
      if (shopping()) mall.radar(el('mini'), p, heading)
      else if (inCentre(p.x, p.z))
        nav.radar(el('mini'), p, heading, car.pos, runIndex ? promenade.slice(runIndex) : !free && target ? (stage === 3 && driving ? roadCourse.slice(step) : [target]) : null)
      else drawMap(el('mini'), p, heading, car.pos, target, fruit)
    }
    nearbyVegetation(stair)
    updateSeason(p)
    settle(p)
    if (winter.value)
      snow.update(t, !day.indoors && !roomShot && !inside(p) && !shopping() && !diningCoords(p) && !inHall(p) && !inLobby(p) && !cutDry(camera.position) && !cutDry(p))
    headlights(driving ? car : null)
    lensGlow(driving ? car : null, renderer.domElement.height)
    world(camera, t, busyStreet)
    if (wishes.wantsPlace) {
      const visible = player.group.visible
      player.group.visible = false
      renderer.render(scene, camera)
      player.group.visible = visible
      wishes.takePlace(renderer.domElement)
    }
    if ((speaker && camera.fov === 39) || visit.portrait) portrait()
    else if (sip || wishes.still()) {
      const visible = player.group.visible
      player.group.visible = false
      renderer.render(scene, camera)
      player.group.visible = visible
    } else if (opening.hold(camera)) return
    else renderer.render(scene, camera)
    rounding(dt)
    if (trip.active) trip.tick({ dt, p, driving, look, wave, pianoTime }, renderer.domElement)
    else trip.offer(!driving && !nav.destination && (dist(p, overlook) < 13 || (!!begun && dist(p, begun) < 13)) && canTravelHome())
    wishes.tick(dt, renderer.domElement, p, driving || festival.active || cake.active || narek.active || day.active || !!arcade.type)
    home.capture(renderer.domElement)
    day.drawn(renderer.domElement)
    repairs.tick(dt, renderer.domElement, { driving, speed: driving ? hSpeed.length() : velocity.length(), busy: onDuty() })
    if (!rest.resting && opening.full) prep.step(camera, p)
  }
  if (import.meta.env.DEV)
    window.test = {
      bigScreen,
      animals,
      care,
      get quest() {
        return quest
      },
      valet,
      toys,
      prep,
      aragats,
      outing,
      scooter,
      visit,
      taxi,
      book,
      cake,
      narek,
      day,
      wishes,
      records,
      invitations,
      taps,
      streamStats, travelTo, readyAt, travel, visitAragats,
      guide,
      ensemble,
      chimes,
      khorovats,
      pond,
      festival,
      kino,
      rail,
      line,
      concert,
      assembly,
      bike,
      hill,
      yard,
      stops,
      show,
      evening,
      cityPoint,
      visitSquare,
      mall,
      visitAvenue,
      avenuePoint,
      promenade,
      streets,
      nav,
      centreTravel,
      pins,
      camera,
      renderer,
      player,
      focus,
      arcade,
      people,
      cars,
      garage,
      vehicles: contacts.cars,
      get current() {
        return car
      },
      placeVehicle,
      face: (a) => (yaw = a),
      obstacles,
      home,
      warp,
      mission,
      point,
      ride,
      roadCourse,
      state: () => ({
        stage,
        step,
        t,
        metro: outing.active === 'metro' ? outing.state : null,
        position: p.toArray(),
        driving,
        yaw,
        heading,
        target: target?.toArray(),
        carSpeed,
        roof: !!roof,
        air,
        body: driving ? { ...car.body } : null,
      }),
    }
  // What people do between the missions. A look every few seconds is enough.
  setInterval(() => {
    if (document.hidden || opening.waiting) return
    doing(
      (line.active && 'ropeway') ||
        (aragats.active && 'Aragats') ||
        outing.active ||
        (kino.active && 'cinema') ||
        (rail.active && 'children’s railway') ||
        (bike.active && 'bike') ||
        (assembly.active && 'National Assembly') ||
        (concert.active && 'concert') ||
        (trip.active && 'homecoming') ||
        (roofView && 'roof view') ||
        (cardRoom.querySelector('.parkChess') && 'chess') ||
        (arcade.type && 'splash game') ||
        (pianoTime && 'piano') ||
        (toys.active && 'toy car') ||
        (photo && 'photo mode') ||
        (driving && !cake.active && !narek.active && !day.active && 'driving') ||
        (focus.aiming && (focus.snow ? 'snowballs' : 'water gun')) ||
        (show.active && 'singing fountains'),
    )
  }, 3000)
  requestAnimationFrame(frame)
  // How the welcome begins, and what it offers then.
  return {
    hello(over) {
      hello.left = hello.lasts
      hello.over = over
      // In the car or on the map. The rest of it must not come minutes later.
      return endHello
    },
    // What makes the picture stop for a moment has to wait for the hello.
    afterHello(use) {
      hello.left ? hello.after.push(use) : use()
    },
    drive: () => driveKentron,
    // Only when it stands there. Without it the first button is the drive.
    screen: () => (bigScreen.screen ? () => bigScreen.open() : null),
    // For phoneLog.js.
    going: () => ({ driving: !!driving, x: p.x, z: p.z }),
    spot: savedSpot,
    back: back && (back.from ?? 'here'),
  }
}
