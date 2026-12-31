import { distanceUpTo } from './distance.js'
import { trafficModels, serviceBody, serviceAxles } from './serviceFleet.js'
import { carPreset, streetMusic, streetReach } from './sound.js'
import { loudest } from './carFleet.js'
import { deckHeight } from './monumentWalk.js'
import { ringWalkers } from './ringPlan.js'
import { charentsWalkers } from './charentsPlan.js'
import { hanraWalkers } from './hanraPlan.js'
import { hayat, stools } from './hayatPlan.js'
import { rustaveliResidents } from './rustaveliPlan.js'
import { papWalkers } from './kingPapPlan.js'
import { westResidents } from './paronyanPlan.js'
import {
  lobbyHeight,
  hotelSite,
  receptionist,
  campus as universityCorner,
  studentPoint,
  streetWalks,
} from './nalbandyanPlan.js'
import { squareWalkers } from './sakharovPlan.js'
import { alba, deck as albaDeck } from './albaPlan.js'
import { quarter as proshyan, residents } from './hillsidePlan.js'
import { levels as cascadeLevels, storyGround } from './terrain.js'
import { centralWalks } from './centralWalks.js'
import { saryanStair } from './saryanPlan.js'
import { neighbours, localRole, gesture } from './marketLife.js'
import { atCounter, counterClosed } from './marketSales.js'
import { terracePair, setNeighbours, terracePose } from './terraceTalk.js'
import { terraces } from './terraces.js'
import { daylight, evening } from './squareShow.js'
import { terminal } from './kilikiaPlan.js'
import { square as aznavour } from './aznavourPlan.js'
import { church } from './cathedralPlan.js'
import { victory } from './gorgePlan.js'
import { artists, marketWalkers } from './museumPlan.js'
import { garden as fountainAlley, gardenWalkers } from './shahumyanPlan.js'
import { courtSite, lower } from './metroCourt.js'
import { stadiumSite } from './eastPlan.js'
import { westWalks } from './kondPlan.js'
import { stationWalks } from './stationPlan.js'
import { marketWalks } from './vernissagePlan.js'
import { lane18 } from './isahakyanPlan.js'
import { upperWalks } from './upperPlan.js'
import { alignToRoad } from './elevation.js'
import { aniAtGarden } from './cascadeRoute.js'
import { hill, yard, onSteps } from './sites.js'
import { registration, trafficCar, tintedGlass, bodyFinish, cityReflection } from './vehicles.js'
import { shineOf } from './carFinish.js'
import { tuckFins } from './coachwork.js'
import { axleLayout, axlesOf, wheelMount, detailedCar } from './trafficGeometry.js'
import { cityCar } from './carRig.js'
import { chance, dutyLook, placed } from './carTypes.js'
import { pickCab, pickCar, zoneAt } from './carMix.js'
import { roundLook } from './cyberWatch.js'
import { avenuePoint, avenueAngle } from './northPlan.js'
import { cityPoint, angle as squareAngle } from './republicPlan.js'
import { screenCrowd } from './screenSpot.js'
import { lilit, fountainWelcome } from './fountainWelcome.js'
import { pail } from './waterKit.js'
import { komitasWalks } from './komitasPlan.js'
import { pavement } from './pavement.js'
import { passersby } from './passersby.js'
import { most } from './passersbyPlan.js'
import { localTraffic, horizon } from './carTraffic.js'
import { busFleet } from './carBuses.js'
import { parkedAlongKerbs } from './carPark.js'
import { east, south, inCentre, streets } from './streets.js'
import { drenched, splashed } from './splashed.js'
import { resident, residentWhenSeen } from './residents.js'
import { winter } from './season.js'
import { fairPeople, oval, skaterLine, skaters } from './winterPeople.js'
import { iceLevel } from './winterPlan.js'
import { chassis } from './dynamics.js'
import { rideOf } from './rides.js'
import * as T from 'three'
import { unwear, wear } from './dents.js'
import { paint, models, camera, mat, scene, mesh, std, V, PI, autos, damp, rnd, pick, phone, warmUp } from './engine.js'
import { ground, levels } from './cascade.js'
export const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const point = (x, z, level) => V(x, ground(x, z, level), z)
export const dist = (p, b) => Math.hypot(p.x - b.x, p.z - b.z)

export function blob(parent, w, h) {
  parent.userData.contactShadow = true
  let s = mesh(new T.PlaneGeometry(w, h), mat.shade, 0, 0.03, 0, false, parent)
  s.rotation.x = -PI / 2
  return s
}
export function character(index = 0) {
  return resident(index, blob)
}
export const talks = [
  ['Ani', 'Բարև! The best light is just before sunset.'],
  ['Aram', 'Բարև, ջան։ My granddad used to bring his sketchbook here. He drew every window on this street.'],
  ['Lilit', 'Գաթա կուզե՞ս։ Try the gata across the park. Ask for a warm one.'],
  ['Hayk', 'Take the left stairs. Turn around after the first fountain. Trust me.'],
  ['Vahan', 'I’ve climbed every step here. Still take the escalator on Mondays.'],
  ['Mane', 'Լսո՞ւմ ես։ Someone is rehearsing down at the Opera.'],
  ['Narek', 'Գնացի՜նք։ Race you to the top? You might need a head start.'],
]
export const kentronTalks = [
  ['Anahit', 'Մի րոպե… Wait for the music. My dad used to lift me onto his shoulders for this bit.'],
  ['Tigran', 'Երևանն ուրիշ է երեկոյան։ You should see the city from the Cascade tonight.'],
  ['Lilit', 'Գաթա կուզե՞ս։ Try the gata across the park. Ask for a warm one.'],
  ['Hayk', 'I told my friends I’m five minutes from Saryan. You didn’t see me here, հա՞'],
  ['Vahan', 'Բարի երեկո։ When I was your age, we’d meet at the Opera every Sunday.'],
  ['Mane', 'Լսո՞ւմ ես։ Someone is rehearsing at the Opera.'],
  ['Narek', 'Ո՞նց ես։ Let’s take a walk down Abovyan while it’s still light.'],
]
const storyPoint = (x, z) => V(x, storyGround(x, z), z)
export function population() {
  let story = false
  const crowd = []
  const { lines, splash, pursue } = splashed(true)
  // late: made when first seen, also on a computer.
  function add(i, x, z, X, Z, speed = 1.24, heading = 0, style, outfit, late = phone) {
    const far = streets.spawn && Math.hypot(streets.spawn.x-x,streets.spawn.z-z)>175
    const place = story ? storyPoint : point
    const body = story || late || far ? residentWhenSeen(i, blob, style, outfit) : resident(i, blob, style, outfit, true)
    body.pos.copy(place(x, z))
    body.group.rotation.y = heading
    crowd.push({
      body,
      index: i,
      story,
      start: place(x, z),
      end: place(X, Z),
      toEnd: true,
      speed,
      delay: 0,
      elapsed: 0,
      wet: 0,
    })
  }
  const { x: ax, z: az } = aniAtGarden
  add(0, ax, az, ax, az, 0)
  Object.assign(crowd[0].body.group.userData, {
    localName: 'Ani',
    marketLine: 'Բարև։ My favourite view? Climb the stairs, then turn around.',
  })
  story = true
  add(3, -11.2, 27, -11.2, 84, 1.32)
  add(2, 8.14, 34, 8.14, 18, 1.1)
  add(1, -11.2, 26, -11.2, 42, 1.41)
  add(4, -11.1, 45, -11.1, 18, 1.1)
  add(6, -8.9, 4, 13, 4, 2.8)
  add(5, 8, 2, -18, 2, 1.26)
  add(2, -17.9, 29, -17.9, 29, 0, PI * 0.69)
  add(1, -18.8, 29.8, -18.8, 29.8, 0, -0.9)
  for (let k = 0; k < 25; k++) {
    let x = (k % 2 ? 1 : -1) * rnd(7.42, 11.08),
      z = rnd(50, 151),
      z2 = z < 96 ? rnd(42, 95) : rnd(109, 152)
    add(1 + (k % 6), x, z, x, z2, k % 9 ? rnd(0.91, 1.61) : 3.1)
  }
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1
    const x = 208 + side * (i < 6 ? rnd(1.92, 3.52) : rnd(12, 47))
    if (i < 6) add(i % 7, x, rnd(39, 87), x, i % 3 === 0 ? 40 : 91, rnd(0.85, 1.55))
    else add(i % 7, x, 91.74, 208 - side * 45, 91.74, rnd(0.85, 1.42))
  }
  for (let [i, L] of levels.entries()) {
    for (let k = 0; k < (i === 0 ? 8 : 5); k++) {
      let x = (k % 2 ? 1 : -1) * rnd(17.52, 22.38)
      add((i + k) % 7, x, -rnd(L.s, L.end), x, k % 3 ? -L.end : -L.s, rnd(0.82, 1.46))
    }
  }
  story = false
  // Public forecourts have their own foot traffic, away from the roads.
  for (const [i, x, z, u, v, speed] of [
    ...stationWalks,
    ...westWalks,
    ...rustaveliResidents,
    ...komitasWalks,
    [2, -58.5, -233, -58.5, -247, 0.77],
    [3, -65, -239, -65, -239, 0],
    [4, -61, -244, -61, -244, 0],
    [1, -665, -690, -653, -691, 1.09],
    [0, -696, -690, -687, -682, 0.97],
    [4, -667, 1079, -625, 1056, 1.31],
    [3, -670, 1099, -630, 1078, 1.05],
    [2, -608, 1195, -634, 1189, 0.9],
    [6, -575, 1178, -560, 1143, 2.05],
    [2, 165, 361, 165, 361, 0],
    [1, 166, 361, 166, 361, 0],
    [5, 174, 351, 171, 375, 1.13],
    [6, 162, 350, 166, 366, 0.91],
    [0, 172, 369, 172, 369, 0],
    [4, 180, 365, 178, 344, 1.26],
    [1, -465, -666, -474, -637, 1.1],
    [2, -486, -643, -477, -677, 1.04],
    [3, 62, 1432, 98, 1432, 1.18],
    [4, 90, 1445, 38, 1445, 0.91],
    [5, 325, 62, 325, 81, 1.08],
    [0, 328, 67, 328, 67, 0],
    [1, -898, 743, -916, 755, 1.15],
    [2, -913, 755, -898, 740, 1.19],
    [6, -799, 762, -799, 778, 1.01],
    [2, 767.5, 488, 763.22, 534, 1.174],
    [3, 777.7, 525, 781.1, 491, 0.829],
    [0, 779.7, 489, 776.62, 521, 1.28],
  ])
    add(i, east + x, south + z, east + u, south + v, speed, i * 0.83)
  function marketPerson({ i, p, q, speed, yaw, role }, n, extra) {
    add(i, p.x, p.z, q.x, q.z, speed, yaw)
    const person = crowd.at(-1)
    localRole(person, role, n)
    if (role === 'offer') atCounter(person, n)
    if (person.body.canLift) person.body.whenMade(({ bones }) => {
      const wrist = bones.LowerArm_R
      if (role === 'photo') {
        const phone = mesh(
          new T.BoxGeometry(0.084, 0.166, 0.014),
          new T.MeshStandardMaterial({ color: 0x24232b }),
          0.03,
          -0.312,
          0.024,
          false,
          wrist,
        )
        phone.rotation.x = 2.35
      }
      if (role === 'coffee') {
        person.cup = mesh(
          new T.CylinderGeometry(0.048, 0.035, 0.123, 10),
          mat.plain,
          0.06,
          -0.321,
          0.04,
          false,
          wrist,
        )
      }
    })
    person.extra = extra
  }
  marketWalks.forEach((a, n) => marketPerson(a, n, false))
  // Small groups stop to look out over Kentron from each landing.
  for (const [i, L] of cascadeLevels.entries()) {
    const side = i % 2 ? 1 : -1
    for (const [j, [u, z, role, yaw]] of [
      [8.27, -1.38, 'photo', -0.15],
      [-9.72, -1.64, 'chat', -1.19],
      [-10.92, -1.27, 'chat', 1.925],
    ].entries()) {
      const p = hill.world(side * u, z - L.end)
      marketPerson(
        { i: (i + j * 2) % 7, role, p, q: p, speed: 0, yaw: yaw * side - hill.angle },
        i * 3 + j,
        true,
      )
    }
  }
  for (const [i, x, z, u, v, speed, yaw] of upperWalks)
    add(i, east + x, south + z, east + u, south + v, speed, yaw)
  // The Opera forecourt stays populated even when the nearby traffic moves away.
  for (const [i, x, z, a, style] of [
    [0, -0.12, -26.4, 0.65, 0],
    [1, 0.95, -27, -0.73, 1],
    [4, -9, -32, 1, 4],
    [5, 22, -43, -0.8, 7],
    [3, 23, -42, -2.1, 3],
  ]) {
    add(i, east + x, south + z, east + x, south + z, 0, a, style)
  }
  for (let i = 0; i < 12; i++)
    add(
      i % 7,
      east + rnd(-33, 29),
      south - 30 - i * 2,
      east + rnd(-33, 29),
      south - 25 - i * 2,
      rnd(0.87, 1.43),
    )
  let welcome
  for (let i = 0; i < 17; i++) {
    const side = i % 2 ? 1 : -1
    const x = 8 + side * (i < 7 ? rnd(36.1, 37.15) : rnd(4, 32))
    const z = i < 7 ? rnd(-119, -94) : rnd(-81, -55)
    const a = cityPoint(x, z),
      b = i < 7 ? cityPoint(x, z < -108 ? -91 : -120) : cityPoint(-x + 16, z)
    if (i === 10) {
      add(2, lilit.x, lilit.z, lilit.x, lilit.z, 0, -squareAngle + 0.31, lilit.style, lilit)
      welcome = fountainWelcome(crowd.at(-1))
      const group = welcome.host.body.group
      welcome.bucket = mesh(pail(0xff681e), std(0xffffff, { vertexColors: true }), 0, 0, 0, false, group)
    } else {
      const speed = i % 5 === 0 ? 0 : rnd(0.72, 1.41),
        q = screenCrowd[i]
      if (q) add(i % 7, q.from.x, q.from.z, q.to.x, q.to.z, q.still ? 0 : speed, q.heading)
      else add(i % 7, a.x, a.z, b.x, b.z, speed, i * 0.97)
    }
  }
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 7 : -6.6,
      z = -150 - i * 10.4
    const p = cityPoint(-59.55 + (z + 142) * 0.036 + side, z)
    const a = i < 3 ? -209 : -148
    const q = cityPoint(-59.55 + (a + 142) * 0.036 + side, a)
    add((i + 3) % 7, p.x, p.z, q.x, q.z, rnd(0.8, 1.3), i * 1.1)
  }
  // Stagger walkers on the two sides of the vaults. They turn before
  // each diagonal crossing and stay between the planters and the glass.
  for (const [lo, hi, count] of [
    [9, 62, 7],
    [112, 199, 13],
    [245, 387, 21],
    [429, 531, 17],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = (i % 2 ? 1 : -1) * (3.58 + ((i * 5) % 8) * 0.46)
      const v = lo + ((hi - lo) * (i + 0.4)) / count
      // Keep both directions on the east promenade clear of Pavel's
      // camera and the line behind it. The opposite side stays continuous.
      const photos = lo === 245 && x > 0
      const first = photos && v > 347 ? 351.4 + (i % 3) : lo
      const last = photos && v <= 347 ? 341.9 - (i % 3) : hi
      const a = avenuePoint(x, Math.max(first, Math.min(last, v))),
        b = avenuePoint(x, i % 4 < 2 ? last : first)
      add((i + lo) % 7, a.x, a.z, b.x, b.z, 0.73 + 0.12 * (i % 6), avenueAngle)
      const home = avenuePoint(x, i % 4 < 2 ? first : last)
      crowd.at(-1).start.copy(point(home.x, home.z))
    }
  }
  for (const [x, v] of [
    [-10.87, 130],
    [7.65, 312],
    [13.86, 330],
    [-7.17, 377],
    [7.26, 475],
    [-10.86, 503],
    [20.2, 51],
    [29.27, 73],
  ]) {
    for (const k of [-1, 1]) {
      const p = avenuePoint(x + k * 0.48, v + k * 0.33)
      add(
        (Math.floor(v) + k + 14) % 7,
        p.x,
        p.z,
        p.x,
        p.z,
        0,
        k < 0 ? 0.89 : -2.22,
        v === 312 ? (k < 0 ? 4 : 6) : undefined,
      )
      if (v === 312) {
        const friend = crowd.at(-1)
        localRole(friend, 'chat', k + 2)
        Object.assign(
          friend.body.group.userData,
          k < 0
            ? {
                localName: 'Lilit',
                marketLine: 'Ո՜նց ես։ We saved you a seat. How long are you staying this time?',
              }
            : { localName: 'Gor', marketLine: 'One lap down the avenue? We’ll run into half the family.' },
        )
      }
    }
  }
  for (const [frame, offset, lo, hi, count] of [
    [hill, 0, 18, 87, 19],
    [hill, 0, 103, 188, 18],
    [hill, 0, -280, -1, 16],
    [yard, 205.2, 30, 77, 7],
  ]) {
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1
      const u =
        offset +
        side *
          (frame === yard ? 0.45 + (i % 3) * 0.27 : lo < 0 ? 18.3 + (i % 4) * 0.965 : 7.54 + (i % 6) * (lo === 18 ? 0.7 : 0.81))
      const v = lo + ((hi - lo) * (i + 0.45)) / count,
        dir = i % 4 < 2 ? 1 : -1
      const a = frame.world(u, v),
        b = frame.world(u, dir > 0 ? hi : lo),
        c = frame.world(u, dir > 0 ? lo : hi)
      add(
        (i + count) % 7,
        a.x,
        a.z,
        b.x,
        b.z,
        (lo < 0 ? 0.55 : 0.82) + 0.074 * (i % 6),
        (dir < 0 ? PI : 0) - frame.angle,
      )
      crowd.at(-1).start.copy(point(c.x, c.z))
    }
  }
  for (const [frame, x, z] of [
    [hill, -25.13, 32.28],
    [hill, -29.54, 71.91],
    [hill, 25.31, 111],
    [hill, 27.35, 45],
    [hill, -25.22, 142],
    [yard, 159.6, 29.4],
    [yard, 209.6, 97.3],
  ]) {
    for (const k of [-1, 1]) {
      const a = frame.world(x + k * 0.38, z + k * 0.36)
      add((Math.round(z) + k) % 7, a.x, a.z, a.x, a.z, 0, (k > 0 ? PI : 0) + 0.814 - frame.angle)
    }
  }
  // Keep each commuter on the correct floor, including the walk under the plaza.
  for (const [site, i, x, z, u, v, speed, level] of [
    [terminal, 4, -3.94, 3.18, -4.81, 22.53, 1.05],
    [terminal, 3, 7.4, 18.55, 3.31, 4.43, 1.19],
    [terminal, 1, -2.43, -8.39, -2.43, -25.49, 0.86],
    [terminal, 5, 2.21, -24.59, 2.21, -7.89, 1.12],
    [terminal, 2, 5.14, -25.85, 5.14, -25.85, 0],
    [aznavour, 1, 148.96, 361.44, 168.89, 365.19, 0.89],
    [aznavour, 4, 130.63, 380.82, 142.16, 366.22, 1.06],
    [aznavour, 6, 131.42, 381.51, 142.95, 366.91, 1.06],
    [aznavour, 3, 158.62, 388.56, 175.36, 369.7, 0.97],
    [aznavour, 2, 173.25, 362.77, 172.1, 347.47, 0.96],
    [church, 1, -7.38, 58, -7.38, 148, 1.03],
    [church, 3, 7.24, 154, 7.24, 40, 1.16],
    [church, 6, 8.12, 151, 8.12, 37, 1.16],
    [church, 2, 4.09, -14, 4.09, -34, 0.74],
    [victory, 5, -38, 12.02, 71, 12.02, 1.05, 0],
    [victory, 3, -39.2, 12.94, 69.8, 12.94, 1.11, 0],
    [victory, 4, 55, 12.07, -71, 12.07, 1.37, 0],
    [victory, 1, 25, -12.93, -67, -12.93, 1.25, 0],
    [victory, 2, 27, -12.18, -65, -12.18, 1.21, 0],
    [victory, 6, -33, -12.19, 72, -12.19, 1.39, 0],
    ...gardenWalkers.map((row) => [fountainAlley, ...row, 0]),
    [lane18, 4, -26.6, 5.86, 17.1, 5.86, 1.23, 0],
    [lane18, 1, 18.83, 19.42, -22.1, 19.42, 1.062, 0],
    ...squareWalkers.map((row) => [proshyan, ...row]),
    ...residents.map((row) => [proshyan, ...row]),
    [hotelSite, 2, ...receptionist, ...receptionist, 0, lobbyHeight],
    [universityCorner, 5, ...studentPoint, ...studentPoint, 0, 0],
    ...papWalkers,
    ...hanraWalkers,
    ...ringWalkers,
    ...charentsWalkers,
    ...westResidents,
    ...streetWalks.map((row) => [universityCorner, ...row]),
    [alba, 2, -2.116, -3.99, -2.116, -3.99, 0, albaDeck],
    ...marketWalkers.map((row) => [artists.site, ...row]),
    [courtSite, 4, -19.1, 16.6, -18.5, -8.1, 1.19, lower],
    [courtSite, 1, -12.81, 19.6, 13.28, 19.6, 1.38, lower],
    [courtSite, 5, 14.1, 15.43, 14.1, -9.53, 1.08, lower],
    [courtSite, 3, -21.08, 12.9, -22.41, -10.75, 1.11, 0],
    [courtSite, 2, -10.08, 25.9, 13.18, 25.9, 1.41, 0],
    [courtSite, 6, -21.09, -1.54, -20.32, 9.49, 1.09, lower],
    [stadiumSite, 1, 12.4, 8.11, 38.3, 8.13, 1.15, 0],
    [stadiumSite, 5, -19.4, 7.34, -7.2, 7.34, 0.84, 0],
    [stadiumSite, 4, 36, -38, -39, -38, 3.5, 0],
    [stadiumSite, 2, -33, -37, 39, -37, 2.7, 0],
  ]) {
    const a = site.world(x, z),
      b = site.world(u, v)
    add(i, a.x, a.z, b.x, b.z, speed, site.angle + PI / 2)
    const person = crowd.at(-1)
    if (site === hotelSite) {
      person.body.group.rotation.y = -hotelSite.angle + 0.145
      person.body.group.userData.localName = 'Mariam'
      person.body.group.userData.marketLine = 'Բարի գալուստ։ Come to the desk!'
    }
    if (site === universityCorner && !speed) {
      person.body.group.rotation.y = -0.78
      person.body.group.userData.localName = 'Nare'
      person.body.group.userData.student = true
      person.body.group.userData.marketLine = 'I’m revising for my exam. Have you seen a blue notebook?'
    }
    if (site === alba) person.body.group.rotation.y = PI / 2 - alba.angle - 0.29
    if (level != null) person.start.y = person.end.y = person.body.pos.y = level
  }
  const server = hayat.world(-0.298, -14.707)
  add(6, server.x, server.z, server.x, server.z, 0, -hayat.angle)
  const host = crowd.at(-1)
  localRole(host, 'offer', 3)
  Object.assign(host.body.group.userData, {
    localName: 'Arman',
    marketLine: 'Բարի գալուստ։ Shall I make your coffee on the sand?',
  })
  for (const [x, z, heading, i, name, line] of stools) {
    if (!name) continue
    const a = hayat.world(x, z)
    add(i, a.x, a.z, a.x, a.z, 0, heading - hayat.angle)
    const guest = crowd.at(-1)
    localRole(guest, 'nardi', i)
    Object.assign(guest.body.group.userData, { marketLine: line, localName: name })
  }
  // A pair along the hoarding, two on the uphill sidewalk and a
  // pair crossing the observation deck, clear of its stairwell.
  for (const [i, [x, z, a, b]] of [
    [29, -875, 17, -871],
    [14, -870.8, -8, -874.8],
    [-10, -882, -9.9, -912],
    [-6.8, -950, 1.6, -991],
    [45, -1021, 45, -1063],
    [81, -1068, 95, -1068],
  ].entries()) {
    add(i, x - 6000, z + 3000, a - 6000, b + 3000, 1.05 + i * 0.06)
    if (i >= 4) {
      const walker = crowd.at(-1)
      walker.start.y = walker.end.y = walker.body.pos.y = deckHeight
    }
  }
  // Stagger the evening crowd in pairs. Use the same animated residents,
  // dialogue and splash response as the rest of the street.
  for (const [n, venue] of terraces.entries()) {
    for (const side of [-1, 1]) {
      const seats = terracePair(venue, n, side)
      for (const { index, x, z, facing, style } of seats) {
        add(index, x, z, x, z, 0, facing, style)
        crowd.at(-1).venue = venue.key
      }
      setNeighbours(crowd.slice(-2), seats)
    }
  }
  for (const { a, b, i, name, line, speed } of streets.cues?.walks ?? centralWalks(streets.blocks)) {
    add(i, a.x, a.z, b.x, b.z, speed, Math.atan2(b.x - a.x, b.z - a.z), i)
    Object.assign(crowd.at(-1).body.group.userData, { localName: name, marketLine: line })
  }
  // Opposite Pushkin, leave one entire lane for the player to climb.
  for (const [i, x, z, to, name, line] of [
    [5, 1.26, -17.4, 5.7, 'Mariam', 'Բարև՜։ Everyone’s meeting on Saryan tonight.'],
    [4, 2.9, 5.2, -17.9, 'Arsen', 'You made it! Come up, the whole street is out.'],
    [3, -4.1, 5.5, 5.5, 'Anahit', 'The old shortcut? Right up there. You still remember!'],
  ]) {
    const a = saryanStair.world(x, z),
      b = saryanStair.world(x, to)
    add(i, a.x, a.z, b.x, b.z, z === to ? 0 : 0.93, z === to ? 1.64 : Math.atan2(b.x - a.x, b.z - a.z), i)
    const walker = crowd.at(-1)
    walker.stair = true
    if (z === to) localRole(walker, 'chat', 1)
    Object.assign(walker.body.group.userData, { localName: name, marketLine: line })
  }
  const start = crowd.length
  // On a summer day there are more shirts and dresses than jackets.
  const mix = [0, 2, 5, 3, 6, 2, 3, 1, 5, 6, 4, 2, 3, 0, 6, 5, 3]
  // Those who can be out at once are there from the beginning, the others when their turn comes.
  for (let i = 0; i < (phone ? 34 : 110); i++)
    add(mix[i % mix.length], -9000, 6900, -9001, 6900, 0, 0, undefined, undefined, phone || i >= most)
  const passage = pavement()
  const populate = passersby(crowd.slice(start))
  neighbours.forEach((a, n) => marketPerson(a, n + marketWalks.length, true))
  // Only in winter: the fairs and the rink.
  for (const [n, q] of fairPeople.entries()) {
    add(q.i, q.x, q.z, q.x, q.z, 0, q.yaw, undefined, undefined, true)
    const person = crowd.at(-1)
    localRole(person, q.role, n)
    person.season = true
    person.body.group.userData.marketLine = q.line
  }
  const rink = []
  for (const q of skaters) {
    const at = oval(q.k, q.angle)
    add(q.i, at.x, at.z, at.x, at.z, q.speed, at.yaw, undefined, undefined, true)
    const person = crowd.at(-1)
    localRole(person, 'skate', q.k)
    Object.assign(person, { season: true, glide: { ...q }, pace: q.speed })
    person.body.group.userData.marketLine = skaterLine(q.k)
    rink.push(person)
  }
  // Dogs and cats, whom people walk around too. The game fills this in, see animalCity.js.
  const others = []
  return {
    crowd,
    others,
    welcome,
    splash,
    greet(p, say) {
      let count = 0
      for (const person of crowd) {
        const b = person.body
        if (
          person.inactive ||
          person.hit ||
          person.chase ||
          person.wet ||
          !b.group.visible ||
          (person.role && person.role !== 'chat') ||
          dist(b.pos, p) > 7 ||
          Math.abs(b.pos.y - p.y) > 2.3
        )
          continue
        if (!count && !person.hello) say?.(person, lines.greet())
        person.hello = 2.28 + count * 0.16
        if (++count >= 3) break
      }
      return count
    },
    crossers: crowd.filter((p) => p.role === 'cross'),
    update(dt, p, floorAt, toss, interrupt) {
      populate(p, dt)
      // Keep the two closest detailed rigs. Hysteresis stops flickering
      // between neighbours at the edge of the range.
      let first, second, near = Infinity, next = Infinity
      passage.near.length = 0
      for (const q of others) if (Math.abs(q.body.pos.x - p.x) < 31 && Math.abs(q.body.pos.z - p.z) < 31) passage.near.push(q)
      for (const person of crowd) {
        const b = person.body
        if (b.group.visible && !person.inactive && !person.hit &&
            Math.abs(b.pos.x - p.x) < 31 && Math.abs(b.pos.z - p.z) < 31)
          passage.near.push(person)
        if (!b.closeUp || !b.group.visible || Math.abs(b.pos.y - p.y) > 3) continue
        const d = distanceUpTo(b.pos, p, 11) - (person.detailed ? 2 : 0)
        if (d >= 9) continue
        if (d < near) {
          second = first
          next = near
          first = person
          near = d
        } else if (d < next) {
          second = person
          next = d
        }
      }
      for (const person of crowd) {
        const { body, start, end, speed } = person
        if (person.story && inCentre(p.x, p.z)) {
          body.group.visible = false
          person.inactive = true
          continue
        }
        // The animation update below has the widest range.
        const away = distanceUpTo(body.pos, p, 102)
        const range = person.dinner ? 44 : person.extra ? 49 : person.season ? (person.glide ? 90 : 58) : 101
        person.inactive = person.dinner
          ? (!body.terrace.table.current && evening.value < person.dinner) || away > range
          : body.counter
            ? away >= range || counterClosed(body, daylight.index)
            : person.season
              ? !winter.value
              : // Vardavar is in July. In winter the basin beside Lilit is dry.
                (person === welcome.host && !!winter.value) ||
                (person.extra && (daylight.index === 3 || (daylight.index === 0 && person.index % 3 === 0)))
        body.group.visible = away < range && !person.inactive
        // Farther off the dark spot under the feet is all one sees of a shadow.
        if (body.figure) body.figure.castShadow = away < 52
        if (body.closeUp) {
          person.detailed = body.group.visible && (person === first || person === second || !!body.terrace?.table.current)
          body.portrait(person.detailed || !!body.group.userData.talking, body.group.visible && away < 35)
        }
        if (person.chase && !person.hit && pursue(person, dt, p, floorAt, toss, interrupt)) continue
        if ((person.extra || person.dinner || body.counter || person.season) && !body.group.visible && !person.hit) continue
        if (person === welcome.host) welcome.bucket.visible = !person.hit
        if (person.hit) continue
        let target = person.toEnd ? end : start,
          dx = target.x - body.pos.x,
          dz = target.z - body.pos.z
        const len = Math.hypot(dx, dz)
        const splashed = person.wet > 0
        const passing = speed > 0 && away < 27 && inCentre(start.x, start.z) && !person.stair &&
          !onSteps(body.pos.x, body.pos.z)
        if (person.hello > 0) person.hello = splashed || away > 9 ? 0 : Math.max(0, person.hello - dt)
        const hello = person.hello > 0 && person.hello < 2.15
        let go = speed,
          angle = person.role && !speed ? person.facing : body.group.rotation.y
        if (
          !body.terrace?.seat &&
          (!person.dinner || splashed || hello) &&
          person.role !== 'nardi' &&
          person.role !== 'chess' &&
          (hello ||
            body.group.userData.talking ||
            splashed ||
            (away < 1.93 && (start.z >= 0 || inCentre(start.x, start.z)) && (speed === 0 || (!passing && away < 0.93))))
        ) {
          angle = Math.atan2(p.x - body.pos.x, p.z - body.pos.z)
          go = 0
        } else if (person.glide) {
          // Round the ice. Whoever comes up behind somebody waits a moment.
          const g = person.glide,
            here = oval(g.k, g.angle)
          const ahead = (p.x - body.pos.x) * Math.sin(here.yaw) + (p.z - body.pos.z) * Math.cos(here.yaw)
          const near = rink.some((q) => {
            if (q === person || (q.glide.k - g.k) % 4) return false
            const x = q.body.pos.x - body.pos.x,
              z = q.body.pos.z - body.pos.z
            return Math.hypot(x, z) < 2.1 && x * Math.sin(here.yaw) + z * Math.cos(here.yaw) > 0
          })
          go = damp(person.pace || 0, near || (away < 2.6 && ahead > 0) ? 0.25 : speed, 1.8, dt)
          g.angle += go * here.rate * dt
          const next = oval(g.k, g.angle)
          body.pos.set(next.x, iceLevel, next.z)
          angle = next.yaw
        } else if (speed > 0) {
          if (len < 0.25) {
            person.toEnd = !person.toEnd
            person.delay = rnd(0.55, 2)
            person.waiting = person.detour = person.room = 0
          }
          person.delay -= dt
          if (person.delay > 0) {
            go = 0
            // Finish the turn before taking the first step back.
            if (len > .25 && person.delay < .58) angle = Math.atan2(dx, dz)
          } else {
            const speedLimit = Math.sqrt(4 * Math.max(0, len - 0.17))
            go = damp(person.pace || 0, Math.min(go, speedLimit), 5.4, dt)
            if (passing) {
              go = passage.walk(person, p, dt, target, go, floorAt)
              if (go > 0) {
                angle = person.course
                person.waiting = 0
              } else {
                person.waiting = (person.waiting || 0) + dt
                if (person.waiting > 1.65) {
                  person.toEnd = !person.toEnd
                  person.delay = .36
                  person.waiting = person.detour = person.room = 0
                }
              }
            } else {
              const stride = Math.min(len, dt * go) / (len || 1)
              body.pos.x += dx * stride
              body.pos.z += dz * stride
              angle = Math.atan2(dx, dz)
            }
            body.pos.y = ground(body.pos.x, body.pos.z, body.pos.y)
          }
        }
        if (!inCentre(body.pos.x, body.pos.z) && body.pos.z < 0) {
          body.pos.y = ground(body.pos.x, body.pos.z) + 0.095
          if (away < 3.4) {
            body.pos.x = damp(body.pos.x, start.x > 0 ? 17.25 : -17.25, 3, dt)
          }
        }
        person.pace = go
        body.group.rotation.y += delta(body.group.rotation.y, angle) * (1 - Math.exp(-dt * 6))
        person.elapsed += dt
        if (away < 102 && person.elapsed > (away < 30 ? 0 : 0.07)) {
          // On the steps of the Cascade, not in them. The landings between are flat.
          const climb = onSteps(body.pos.x, body.pos.z) && Math.abs(ground(body.pos.x, body.pos.z - 0.4) - ground(body.pos.x, body.pos.z + 0.4)) > 0.1
          if (climb || body.obj.position.y) body.obj.position.y = damp(body.obj.position.y, climb ? 0.148 : 0, 9, person.elapsed)
          body.move(
            person.elapsed,
            person.glide ? 0 : go,
            0,
            false,
            (person.stair && body.pos.y > 0) ||
              (!inCentre(body.pos.x, body.pos.z) && body.pos.z < 0) ||
              onSteps(body.pos.x, body.pos.z)
              ? 0.4
              : 0,
            away < 32,
          )
          if (person.role) {
            person.phase += person.elapsed
            if (person.dinner) terracePose(person, person.elapsed, hello || splashed)
            else if (!hello && (!splashed || person.role === 'nardi' || person.role === 'chess'))
              gesture(person, body.group.userData.talking ? 1 : Math.min(1, Math.max(0, 3.6 - away)))
          }
          if (hello) {
            // Only scans with a free shoulder return the wave. Others nod.
            const k = Math.min(1, (2.15 - person.hello) * 3.7, person.hello * 3)
            const { Head, UpperArm_R: arm, LowerArm_R: forearm } = body.bones
            body.expression.w = Math.max(body.expression.w, 0.89 * k)
            Head.rotation.x += k * (0.08 + 0.13 * Math.sin(7 * person.hello))
            if (body.canLift) {
              arm.rotation.x -= k * 0.91
              arm.rotation.z -= k * 0.59
              forearm.rotation.x -= k * (1.56 + 0.17 * Math.cos(person.hello * 10))
              forearm.rotation.z += k * 0.22 * Math.sin(person.hello * 9)
            }
          }
          if (splashed && person.role !== 'nardi' && person.role !== 'chess') {
            drenched(person, p, toss, interrupt)
          }
          if (person === welcome.host) {
            // Keep the water level while the other arm waves.
            const { UpperArm_L: upper, LowerArm_L: lower } = body.bones
            upper.rotation.set(-0.16, 0, 0.18)
            lower.rotation.set(-0.55, 0, 0)
            const hand = welcome.bucket.position.set(0, -0.321, 0.018)
            body.group.worldToLocal(lower.localToWorld(hand))
          }
          person.elapsed = 0
        }
      }
    },
  }
}
shineOf(cityReflection, evening)
// A long drive should not keep a detailed rig and canvas for every car
// ever passed. Evict at most two inactive rigs in a single frame.
const rigs = new Set()
export function trimVehicleRigs() {
  let removed = 0
  if (rigs.size <= 72) return
  for (const release of rigs) {
    if (!release()) continue
    rigs.delete(release)
    if (++removed >= 2 || rigs.size <= 72) break
  }
}
let plateSerial = 0
// Lists of cars ask for a brighter white than any lacquer has in the sun.
const lacquer = (hex) => (Math.min(hex >> 16, (hex >> 8) & 255, hex & 255) > 0xdc ? 0xdcddda : hex)
// Nearly every car is drawn by carFleet.js. A model of its own have only the red
// car of the story and the fire engine.
export function storyVehicle(i, x, z, angle, paintColor) {
  return vehicle(i, x, z, angle, paintColor, false, null, true)
}
export function vehicle(i, x, z, angle, paintColor, cab = false, service = null, story = false) {
  const mapped = !story && inCentre(x, z)
  const look = service ? (service.kind === 'fire' ? null : dutyLook(service.kind, plateSerial)) : placed(i, plateSerial, x, z, { cab, color: paintColor && lacquer(paintColor) })
  if (look) {
    const serial = plateSerial++
    const car = cityCar(service?.kind ?? look.body, { model: i, serial, look, service, preset: carPreset(i, cab, serial) })
    car.pos.set(x, mapped ? ground(x, z) + 0.008 : 0.005, z)
    car.group.rotation.set(0, angle, 0, 'YXZ')
    if (mapped) alignToRoad(car)
    return car
  }
  const group = new T.Group(),
    obj = new T.Group()
  scene.add(group)
  group.add(obj)
  group.visible = false
  // On a phone the detailed car follows later. Until then the one for distant
  // traffic is good enough.
  const here = () => models[autos[0]]?.scene
  const custom = service?.plate
  const axles = custom ? serviceAxles(service) : here() ? axleLayout(here()) : axlesOf(autos[0])
  const wheels = [],
    steer = [],
    brake = [],
    headlamps = []
  // Reserve the registration now, even if the player approaches the cars in
  // a different order. Only nearby cars need the plate canvas and full rig.
  const plateId = plateSerial++
  let near,
    coming,
    marked,
    far,
    closeUp = false,
    lit = false
  function buildNear() {
    const detail = here().clone()
    detail.updateMatrixWorld(true)
    const privateMaterials = new Set()
    detail.traverse((o) => {
      if (/^wheel_[FR][LR]$/.test(o.name)) {
        axles[wheels.length].mount = wheelMount(o)
        wheels.push(o)
      }
      if (/^steer_/.test(o.name)) steer.push(o)
      if (!o.isMesh) return
      const m = o.material
      if (/^trim_matte/.test(m.name)) tuckFins(o)
      if (/^(interior|leather|screen|fabric|belt|plate$)/.test(m.name) || o.name === 'taillamp_internals') {
        o.visible = false
        return
      }
      if (/light_front|lamp_housing|lens_clear|^lens$/.test(m.name)) {
        o.material = m.clone()
        if (o.material.transmission) o.material.transmission = 0
        headlamps.push(o.material)
      } else if (/glass/.test(m.name)) o.material = tintedGlass()
      else if (/paint/.test(m.name) && !m.name.includes('rim')) {
        o.material = m.clone()
        if (paintColor) {
          o.material.map = null
          o.material.color.set(paintColor)
        }
        bodyFinish(o)
      } else if (/lamp_red|light_rear|lens_rear|lens_red/.test(m.name)) {
        o.material = m.clone()
        if (o.material.transmission) o.material.transmission = 0
        if (m.name === 'lens_red') o.material.color.setHex(0x841321)
        if (/lamp_red|lens/.test(m.name)) o.material.userData.lens = true
        brake.push(o.material)
      }
      if (o.material !== m && !/glass/.test(m.name)) privateMaterials.add(o.material)
      // The body and tyres occlude the small fittings in the shadow pass.
      o.castShadow = /^(paint|tire|trim_matte|glass)/.test(m.name)
      o.receiveShadow = true
    })
    const freePlate = registration(detail, i, plateId)
    rigs.add(() => {
      if (coming || (group.visible && detail.parent === obj)) return false
      detail.removeFromParent()
      unwear(detail)
      for (const m of privateMaterials) {
        m.dispose()
        for (const bulbs of [headlamps, brake]) {
          const index = bulbs.indexOf(m)
          if (index >= 0) bulbs.splice(index, 1)
        }
      }
      for (const axle of axles) axle.mount = null
      wheels.length = steer.length = 0
      freePlate()
      near = null
      return true
    })
    return detail
  }
  group.position.set(x, mapped ? ground(x, z) + 0.008 : 0.005, z)
  group.rotation.set(0, angle, 0, 'YXZ')
  if (mapped) alignToRoad({ pos: group.position, group })
  const shadow = blob(group, 3.8, 6)
  const name = ['electric GT', 'sedan', 'hatchback', 'electric GT', 'SUV', 'SUV', 'electric GT'][i]
  const roof = [1.405, 1.51, 1.48, 1.405, 1.78, 1.78, 1.405][i]
  return {
    obj,
    group,
    modelIndex: i,
    service: service?.kind,
    lamps: service?.lamps,
    name: service ? service.name : name,
    preset: carPreset(i, false, plateId),
    roof: service?.roof ?? roof,
    shadow,
    axles,
    body: chassis(),
    ride: rideOf(service?.kind ?? name, service?.roof ?? roof),
    mass: service ? service.mass : name === 'SUV' ? 2070 : name === 'hatchback' ? 1290 : name === 'electric GT' ? 2080 : 1680,
    wheels,
    pos: group.position,
    detail(distanceSquared, smooth = false, player = null) {
      if(service && !marked){
        marked=serviceBody(service,paint,axles,wheels,brake,headlamps)
        if(custom){
          registration(marked,i,plateId,custom)
          // It lies on the road with the round shadow, and goes when that goes.
          if(marked.userData.shade)shadow.add(marked.userData.shade)
          obj.add(marked)
          this.lights(lit,this.braking)
        }
      }
      if(custom){
        const { near: close, drive } = marked.userData
        if(close)close(closeUp = detailedCar(closeUp, distanceSquared, smooth))
        drive?.(player?.atWheel() ?? (this.local ? 'local' : null))
        return
      }
      let high = !!here() && detailedCar(obj.children[0] === near && !!near, distanceSquared, smooth)
      if (high && phone && !near) {
        if (!coming) {
          const next = buildNear()
          coming = warmUp(next).catch(() => {}).then(() => {
            near = next
            coming = null
          })
        }
        high = false
      }
      const next = high ? (near ??= buildNear()) : (far ??= trafficCar(paintColor, brake, headlamps))
      if (obj.children[0] === next) return
      // Detach hidden hierarchies so Three doesn't walk their matrices.
      obj.clear().add(next)
      if(marked)obj.add(marked)
      // Repaired cars and damaged ones both catch up when they are drawn again.
      this.dents ? wear(next, this.dents) : unwear(next)
      this.lights(lit, this.braking)
    },
    // Resolves once the close view is on the car, or at once while its model is still on
    // the way. So whoever clears up the city sees what the two share: all cars have the
    // same glass, all taxis the same sign.
    async whole() {
      this.detail(0)
      if (!coming) return
      await coming
      this.detail(0)
    },
    beacon(on, time) {
      marked?.userData.beacon?.(on,time)
    },
    lights(active, stopping = false) {
      lit = active
      this.braking = stopping
      const dusk = active ? evening.value : 0
      for (const m of headlamps) m.emissive.setRGB(dusk * 3.1, dusk * 3.18, dusk * 3.3)
      for (const m of brake)
        m.emissive
          .setHex(stopping ? 0xff1a03 : 0x740900)
          .multiplyScalar((stopping ? 1.9 : active ? 1 + 2 * dusk : 0) * (m.userData.lens ? 0.29 : 1))
    },
    update(dt, speed, turn, stopping) {
      for (const [i, w] of wheels.entries()) {
        const axle = axles[i]
        const angle = w.rotation.x + (speed * dt) / Math.max(0.3, axle.rest)
        w.rotation.set(angle, axle.z > 0 && axle.mount === w ? turn * 0.39 : 0, 0, 'YXZ')
      }
      for (let w of steer) w.rotation.y = turn * 0.39
      this.lights(true, stopping)
      shadow.visible = this.body.clearance < 0.135 && !this.body.tip && this.body.hang < 0.065
    },
  }
}
// One of the usual cars, or a taxi.
function someCar(i, cab) {
  const look = cab ? pickCab(i) : pickCar(i, 'centre')
  return cityCar(look.body, { model: 1, serial: plateSerial++, look, preset: carPreset(1, !!look.cab, i) })
}
// Whoever comes back onto the road is somebody else: one of those who drive there.
let comers = 7000
function renew(x, z, avenue) {
  const look = pickCar(comers++, zoneAt(x, z), { avenue })
  this.car.become(look.body, look)
  this.long = this.car.long
}
export function traffic(crossers) {
  const fleet = []
  for (let i = 0; i < 14; i++) {
    let horiz = i < 6,
      s = i % 2 ? -1 : 1,
      a = horiz ? [11, 102, 162][i >> 1] : [-98, -44, 44, 98][(i - 6) >> 1],
      b = rnd(19, 157)
    const car = storyVehicle(
      [3, 4, 2, 3, 4, 1, 3, 1, 3, 4, 3, 2, 1, 4][i],
      horiz ? rnd(-95, 95) : a + s * 2.33,
      horiz ? a + s * 2.36 : b,
      horiz ? (s * PI) / 2 : s === 1 ? PI : 0,
      pick([0xf7f8f9, 0xd0dae0, 0xeef3fa, 0x2a333f, 0x54787c, 0x1c2231]),
    )
    if (i % 3 === 1) {
      car.obj.scale.y = 1.13
      for (const axle of car.axles) axle.scale = car.obj.scale.y
    }
    fleet.push({ car, horiz, sign: s, speed: rnd(4, 7.1), lane: car.pos[horiz ? 'z' : 'x'] })
  }
  // The first 32 are the ones the city always had: police, ambulance and fire
  // engine, taxis. More of all kinds follow, for the avenues.
  for (let i = 0; i < 58; i++) {
    const service = trafficModels[i],
      cab = i % 5 === 4
    if (i < 32 && !service && !cab) rnd()
    const car = service ? vehicle(service.model, 0, 0, 0, 0xf2f0ea, false, service) : someCar(i, cab)
    car.pos.set(-9100 - i * 10, 0.005, 6900)
    car.local = true
    const speed = i < 32 ? rnd(5.6, 9) : 5.6 + 3.4 * chance(i, 67)
    fleet.push({ car, central: true, speed, long: car.long ?? 7, renew: service ? null : renew })
  }
  // Two of the four steel pickups drive around the centre, see cyberWatch.js.
  for (let k = 0; k < 2; k++) {
    const look = roundLook(k),
      car = cityCar(look.body, { model: 5, serial: plateSerial++, look, preset: carPreset(3, false, k) })
    car.pos.set(-9100 - k * 10, 0.005, 6880)
    car.local = true
    fleet.push({ car, central: true, speed: 6.4, long: car.long, cyber: k })
  }
  for (const [k, entry] of busFleet().entries()) {
    entry.car.pos.set(-9100 - k * 16, 0.005, 7000)
    fleet.push(entry)
  }
  const buses = fleet.filter((v) => v.bus)
  const parked = parkedAlongKerbs(fleet)
  const follow = localTraffic(fleet, crossers)
  return {
    fleet,
    borrow: parked.borrow,
    // Remove the same vehicle from autonomous traffic as soon as the player enters.
    claim(car, garage) {
      const i = fleet.findIndex((v) => v.car === car)
      if (i < 0) return 0
      const [entry] = fleet.splice(i, 1)
      entry.wake?.()
      car.signal = 0
      if (car.service) car.beacon(false,0)
      car.local = false
      garage.push(car)
      return entry.rolling ?? entry.speed
    },
    update(dt, p, active, garage, velocity) {
      const centre = inCentre(p.x, p.z)
      if (centre) streets.signals.time += dt
      for (const v of buses) v.rise()
      for (const entry of fleet) {
        // Parked cars and the unseen insides of a bus do not drive,
        // and the tow truck has a driver of its own, see narekChase.js.
        if (entry.kerb || entry.part || entry.own) continue
        const { car, horiz, sign, speed, lane } = entry
        if (centre && !entry.central) {
          car.group.visible = false
          continue
        }
        const range = entry.central ? horizon + 22 : 95
        car.group.visible = distanceUpTo(car.pos, p, range) < range
        if (car.hit) {
          if (car.service) car.beacon(false,0)
          continue
        }
        if (entry.central) {
          follow(entry, dt, p, active, garage, velocity)
          continue
        }
        const pos = car.pos,
          axis = horiz ? 'x' : 'z',
          k = horiz ? sign : -sign
        const cross = horiz ? 'z' : 'x',
          ahead = k * (p[axis] - pos[axis])
        const alongside = !active && Math.abs(p.y - pos.y) < 2.4 && Math.abs(p[cross] - pos[cross]) < 2.65
        const close = alongside && ahead > -2.25 && ahead < 7.5
        const pace = close ? Math.min(speed, Math.max(0, ahead - 3.05) * 1.9) : speed
        entry.rolling = damp(entry.rolling ?? speed, pace, close ? 12 : 2.4, dt)
        if (close && ahead < 3.1) entry.rolling = 0
        let offset = 0
        for (const parked of garage) {
          if (parked === active || Math.abs(parked.pos[axis] - pos[axis]) > 14) continue
          const gap = lane - parked.pos[cross]
          if (Math.abs(gap) < 3.4) offset = (gap < 0 ? -1 : 1) * (3.4 - Math.abs(gap))
        }
        pos[cross] = damp(pos[cross], lane + offset, 2, dt)
        pos[axis] += dt * entry.rolling * k
        if (horiz) {
          const end = lane > 97 && lane < 107 ? 296 : 116
          if (pos.x > end || pos.x < -116) pos.x = sign > 0 ? -115 : end - 1
        }
        if (!horiz && (pos.z < 6 || pos.z > 170)) pos.z = k > 0 ? 6 : 170
        if (car.group.visible) car.update(dt, entry.rolling, 0, close)
      }
      for (const v of buses) v.settle(!!v.edge && centre, p, active)
      parked.update(dt, p, active, garage, velocity)
      // A Niva with music somewhere near.
      const loud = loudest(p, streetReach, active?.group)
      if (loud) {
        const e = camera.matrixWorld.elements
        streetMusic(loud.number, loud.away, ((loud.x - p.x) * e[0] + (loud.z - p.z) * e[2]) / Math.max(4, loud.away))
      } else streetMusic(0)
    },
  }
}
