import { streetArt } from './muralGuide.js'
import { letterVisit } from './matenadaranVisits.js'
import { say } from './words.js'
import { taps } from './invitations.js'
import { arabkirArea, arabkirNote } from './sites.js'
import { courtLeg } from './courtAccess.js'
import { streetWalks } from './streetStudy.js'
import { passageStops } from './passageGuide.js'
import { yardStops } from './yardGuide.js'
import { southwestStops } from './southwestPlan.js'
import { downtownStops } from './downtownPlan.js'
import { notebookStop, notebookWalk, myHotel } from './nalbandyanPlan.js'
import { inStonePark } from './khachkarPlan.js'
import { quarterLeg, quarterStops, quarterName } from './marketQuarter.js'
import { komitas } from './komitasPlan.js'
import { pushkin } from './pushkinPlan.js'
import { teryan } from './teryanPlan.js'
import { arnoStop, pianoWalk } from './babajanyanPlan.js'
import { rails, portals } from './railwayPlan.js'
function drawRail(c) {
  c.save()
  line(c, rails, '#252934', 3.7)
  c.setLineDash([4, 4])
  line(c, rails, '#e9c48e', 2.55)
  line(
    c,
    portals.map((p) => p.origin),
    '#8fd7c5',
    2.2,
  )
  c.restore()
}
import { hillLabel } from './westPlan.js'
import { listeningPoint, ticketWindow } from './printPlan.js'
import pressData from './southernWalls.json' with { type: 'json' }
import ridgeData from './norkWalls.json' with { type: 'json' }
import yardData from './noragyughEdges.json' with { type: 'json' }
import {
  at as onSquare,
  kerb as zodiacRim,
  paving,
  chess as giantBoard,
  stars,
  toTashir,
} from './aznavourPlan.js'
import { addressViews } from './innerHomes.js'
import aznavourSurvey from './aznavourSurvey.json' with { type: 'json' }
import { churchName } from './cathedralPlan.js'
import { shore, onVictory, inGorge, araratStep } from './gorgePlan.js'
import { garden as alley, pools } from './shahumyanPlan.js'
import { tashirEntrances, galleryWalk } from './tashirPlan.js'
import {
  clay,
  clayCourts,
  lawns,
  pyunik,
  pyunikPenalty,
  sportsGround,
  end as pyEnd,
  side as pySide,
} from './pyunikPlan.js'
import { practice, byPitch, training, halfLength, halfWidth } from './academyPlan.js'
import { onPitch, stadiumSite } from './eastPlan.js'
import { metroVisits } from './metroPlan.js'
import { nearMetro, courtSite, metroFlights, petalPoint, pointOnFlight } from './metroCourt.js'
function eastMap(c) {
  c.save()
  c.translate(alley.origin.x, alley.origin.z)
  c.rotate(alley.angle)
  c.fillStyle = '#479fc4'
  for (const { x, z, w, d } of pools) c.fillRect(x - w / 2, z - d / 2, w, d)
  c.restore()
  c.save()
  c.translate(clay.origin.x, clay.origin.z)
  c.rotate(clay.angle)
  for (const { x, z } of clayCourts) {
    c.fillStyle = '#b16d4a'
    c.fillRect(x - 10.1, z - 19.2, 20.2, 38.4)
    c.strokeStyle = '#edd8c7'
    c.lineWidth = 0.55
    c.strokeRect(x - 5.485, z - 11.885, 10.97, 23.77)
  }
  c.restore()
  for (const [site, a, b] of [
    [training, halfLength, halfWidth],
    [pyunik, pyEnd, pySide],
    ...lawns.map(([q, w, d]) => [q, w / 2, d / 2]),
  ]) {
    c.save()
    c.translate(site.origin.x, site.origin.z)
    c.rotate(site.angle)
    c.fillStyle = '#448558'
    c.fillRect(-a, -b, a * 2, b * 2)
    if (site === pyunik || site === training) {
      c.lineWidth = 0.83
      c.strokeStyle = '#bbcfb5'
      c.strokeRect(-a, -b, a * 2, b * 2)
      c.beginPath()
      c.arc(0, 0, 9.15, 0, 2 * Math.PI)
      c.moveTo(0, -b)
      c.lineTo(0, b)
      c.stroke()
    }
    c.restore()
  }
  c.save()
  c.translate(stadiumSite.origin.x, stadiumSite.origin.z)
  c.rotate(stadiumSite.angle)
  c.fillStyle = '#468769'
  c.fillRect(-52.5, -114, 105, 68)
  c.lineWidth = 1.03
  c.strokeStyle = '#acc6ac'
  c.strokeRect(-52.5, -114, 105, 68)
  c.beginPath()
  c.arc(0, -80, 9.15, 0, 2 * Math.PI)
  c.stroke()
  c.restore()
  c.save()
  c.translate(courtSite.origin.x, courtSite.origin.z)
  c.rotate(courtSite.angle)
  c.fillStyle = '#458fba'
  c.strokeStyle = '#d7b5a0'
  c.lineWidth = 1.31
  c.beginPath()
  for (let j = 0; j < 8; j++) for (let k = 0; k <= 10; k++) c.lineTo(...petalPoint(j, k / 10))
  c.closePath()
  c.fill()
  c.stroke()
  for (const q of metroFlights) {
    c.lineWidth = q.half * 2
    c.beginPath()
    c.moveTo(q.x, q.z)
    c.lineTo(...pointOnFlight(q, q.length))
    c.stroke()
  }
  c.restore()
}
import { inMarket, marketLeg } from './vernissagePlan.js'
import { museumName } from './matenadaranPlan.js'
import shopWalks from './shopWalks.json' with { type: 'json' }
import { key as addressKey } from './address.js'
import { addressMatch, mapFile, searchAddresses } from './mapData.js'
import { overview, districtHit, districtStops, fitDistricts, drawDistricts, districtNames } from './districtMap.js'
import { alsoOffer, dropdown, houseNumber, searchNames } from './mapSearch.js'
import { scenic, roadTrip, nextTurn, walkingLeg } from './driveRoute.js'
import { hill, onSteps, siteName, localShops } from './sites.js'
import { tashirStop, avenueNames, placeName, avenuePoint, avenueCoords } from './northPlan.js'
import { plazaPoint, destinations } from './republicPlan.js'
import {
  streets,
  east,
  south,
  pins,
  abovyan,
  isahakyan,
  boulevard,
  mashtots,
  vernissage,
  tumanyan,
  sayatNova,
  tigran,
  khorenatsi,
  kond,
  saryan,
  nalbandyan,
  hanra,
  charents,
  ringWalk,
  campus,
  kingPap,
  shahumyan,
  artsWalk,
  moskovyan,
  gorge,
  cathedral,
  aznavour,
  kilikia,
  nork,
  arshak,
  kozern,
  narDos,
  kogh,
  railTour,
  westTour,
  distance,
  size,
  insidePolygon,
} from './streets.js'
import { cardDots, cardStops } from './cityCards.js'
const gold = '#ffcb55'
function line(c, path, color, width, fill = false) {
  c.beginPath()
  for (const a of path) c.lineTo(a.x, a.z)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (fill) {
    c.fillStyle = color
    c.fill()
  } else {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
}
// Tiny directional chevrons on one-way streets, separate from the GPS trail.
function chevrons(c, items, scale) {
  if (scale < 1.02) return
  c.beginPath()
  for (const item of items) {
    if (item.type !== 'road' || !item.one || item.w < 4.5) continue
    for (let i = 1; i < item.pts.length; i++) {
      const a = item.pts[i - 1],
        b = item.pts[i],
        d = distance(a, b)
      if (d * scale < 27) continue
      const dx = (b.x - a.x) / d,
        dz = (b.z - a.z) / d
      const r = Math.min(item.w * 0.3, 4.4 / scale)
      for (let step = Math.min(28, d / 2); step < d - 5; step += 59) {
        const x = a.x + dx * step,
          z = a.z + dz * step
        c.moveTo(x - dz * r - dx * r, z + dx * r - dz * r)
        c.lineTo(x + dx * r, z + dz * r)
        c.lineTo(x + dz * r - dx * r, z - dx * r - dz * r)
      }
    }
  }
  c.lineWidth = 1.37 / scale
  c.strokeStyle = '#30414c'
  c.stroke()
}
function dot(c, q, color, r) {
  c.beginPath()
  c.arc(q.x, q.z, r, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
  c.strokeStyle = '#16202d'
  c.lineWidth = r * 0.3
  c.stroke()
}
function arrow(c, p, yaw, k) {
  c.translate(p.x, p.z)
  c.rotate(yaw)
  c.scale(k, k)
  c.beginPath()
  c.moveTo(0, -17)
  c.lineTo(12, 12)
  c.lineTo(0, 7)
  c.lineTo(-12, 12)
  c.closePath()
  c.fillStyle = '#fff'
  c.strokeStyle = '#172635'
  c.lineWidth = 3
  c.stroke()
  c.fill()
}
const streetName = ({ edge: { street } }) =>
  street.en === 'Sayat Nova deadstreet' ? 'Sayat-Nova Lane' : street.en || street.hy || 'Access road'
const squarePaving = paving.map(([x, z]) => onSquare(x, z))
function plazaMap(c, scale) {
  line(c, squarePaving, '#675b50', 0, true)
  line(c, zodiacRim, '#458caa', 0, true)
  if (scale < 3) return
  for (const s of stars) dot(c, s, '#dfc688', 0.574)
  c.save()
  c.translate(giantBoard.origin.x, giantBoard.origin.z)
  c.rotate(giantBoard.angle)
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = (i + j) % 2 ? '#333236' : '#dbcbaa'
      c.fillRect((i - 4) * 0.67, (j - 4) * 0.67, 0.688, 0.688)
    }
  c.restore()
}
function openWalk(streets, p, end) {
  const d = distance(p, end)
  if (d > 160) return false
  if (d < 1) return true
  const eye = { x: p.x, y: (p.y || 0) + 1.2, z: p.z }
  const dir = { x: (end.x - p.x) / d, y: 0, z: (end.z - p.z) / d }
  if (streets.rayDistance(eye, dir, d) < d - 0.5) return false
  // Go round the lakes and pools.
  for (let k = 0; k < d; k += 3) if (streets.solid(p.x + dir.x * k, p.z + dir.z * k, p.y)) return false
  return true
}
function routeTo(p, stop, driving) {
  if (stop.courtRoute && !driving) {
    const path = stop.tour ? walkingLeg(p, stop.drop, stop.walk) : courtLeg(p, stop.walk, streets)
    if (path) return path
  }
  const stairs = onSteps(p.x, p.z)
  if (stairs) {
    const side = Math.sign(stairs.x || -1)
    const foot = hill.world(side * 20.45, 4)
    const guide = [hill.world(side * 20.45, stairs.z), foot]
    return [...guide, ...routeTo(foot, stop, driving)]
  }
  if (!stop.walk) return roadTrip(streets, p, stop)
  const end = stop.walk.at(-1)
  // A hidden card can stand on a square or in a park. Walk straight to it when
  // no building is in the way, and use the streets in both directions.
  if (stop.card && !driving) {
    if (openWalk(streets, p, end)) return [p, end]
    const foot = streets.route(p, stop.drop, true)
    return foot.length ? [...foot, end] : []
  }
  if (!driving && end === notebookStop.lookout) {
    const route = walkingLeg(p, myHotel.walk.at(-1), notebookWalk)
    if (route) return route
  }
  if (!driving && end === arnoStop.lookout) {
    const path = pianoWalk(streets, p)
    if (path) return path
  }
  if (stop.gallery || end === tashirStop.walk.at(-1)) {
    const direct = galleryWalk(p, end)
    if (direct) return direct
    if (end === toTashir.walk.at(-1)) {
      const foot = walkingLeg(p, toTashir.curb, toTashir.walk)
      if (foot) return [p, ...foot.slice(1)]
    }
  }
  if (stop.tour === 'Walk the square') {
    const back = [...toTashir.walk].reverse()
    const foot = walkingLeg(p, back[0], back)
    if (foot && distance(p, toTashir.curb) > 7) return [p, ...foot.slice(1), ...stop.walk.slice(1)]
  }
  if (stop.market && stop.craft !== 'saryan') {
    const aisle = quarterStops.some((s) => s.lookout === end) ? quarterLeg(p, end) : marketLeg(p, end)
    if (aisle) return aisle
  }
  if (end.visit) {
    const approach = walkingLeg(p, stop.drop, stop.walk)
    if (approach) return approach
  }
  const [u, v] = avenueCoords(p),
    [x, z] = avenueCoords(end)
  // If already walking along the promenade, follow its clear side past
  // the glass entrances without backtracking to a vehicle drop-off.
  if (u >= 3.4 && u < 13.6 && v >= 73 && v < 551 && x > 0 && x < 23 && z >= 100 && z < 545) {
    if (Math.abs(z - v) < 8) return [end]
    return [avenuePoint(5.7, v), avenuePoint(5.7, z), end]
  }
  if (
    (!end.visit || stop.walk.length === 1) &&
    distance(p, end) < distance(stop.drop, end) &&
    distance(p, end) < 29
  )
    return [p, end]
  const leg = streets.route(p, stop.drop)
  return leg.length ? [...leg, ...stop.walk] : []
}
export function navigation() {
  const nearbyStops = [
    ...tumanyan,
    ...sayatNova,
    ...tigran,
    ...khorenatsi,
    ...southwestStops,
    ...downtownStops,
    ...kond,
    ...saryan,
    ...nalbandyan,
    ...hanra,
    ...charents,
    ...ringWalk,
    ...campus,
    ...kingPap,
    ...shahumyan,
    ...artsWalk.filter(q => !q.tour),
    ...moskovyan,
    ...gorge,
    ...cathedral,
    ...aznavour,
    ...kilikia,
    ...nork,
    ...arshak,
    ...kozern,
    ...narDos,
    ...teryan,
    ...komitas,
    ...pushkin,
    ...kogh,
    ...railTour,
    ...westTour,
    ...streetArt,
    letterVisit,
  ]
  let nearYards
  let destination = null,
    route = [],
    guidance = null,
    offRoute = false,
    origin = null,
    label = '',
    last = null,
    location = '',
    local = [],
    refresh = null
  function select(q, name) {
    guidance = null
    destination = q
    label = name
    origin = null
    last = null
    route = []
  }
  function update(p, driving) {
    if (!last || distance(last, p) > 3 || Math.abs(last.y - p.y) > 3) {
      last = p.clone()
      const valley = inGorge(p.x, p.z) && p.y < -4
      const road = streets.nearest(p.x, p.z, !valley, p.y)
      offRoute =
        !destination?.courtRoute && road.d > 115 && streets.nearest(p.x, p.z).d > 115 && !onSteps(p.x, p.z)
      const [x, z] = plazaPoint(p)
      const nearby = pins.find((q) => q.id && distance(q, p) < 12)
      location =
        (nearMetro(p.x, p.z) && p.y < -0.23
          ? p.y < -5.4
            ? 'Lower courtyard'
            : 'Republic Square Metro'
          : null) ||
        hillLabel(p) ||
        (distance(p, pyunikPenalty) < 3.52 ? pyunikPenalty.name : sportsGround(p.x, p.z)) ||
        (byPitch(p.x, p.z)
          ? distance(practice, p) < 3.5
            ? 'Academy penalty'
            : 'Khoren Hovhannisyan Academy'
          : null) ||
        (onPitch(p.x, p.z)
          ? distance(p, stadiumSite.world(41.5, -80)) < 3.2
            ? 'Penalty spot'
            : distance(p, stadiumSite.world(0, -80)) < 9.16
              ? 'Centre circle'
              : 'Republican Stadium'
          : null) ||
        nearbyStops.find((q) => distance(q, p) < 0.86)?.name ||
        (distance(p, listeningPoint) < 22
          ? 'Komitas Museum'
          : distance(p, ticketWindow) < 18
            ? 'Tashir Arena'
            : '') ||
        churchName(p.x, p.z) ||
        (araratStep(p.x, p.z) > -Infinity ? 'ARARAT stairs' : '') ||
        nearbyStops.find((q) => distance(q, p) < 3.38 || (q.cafe && distance(q.cafe, p) < 3.08))?.name ||
        vernissage.find((q) => distance(q, p) < 3.05 || (q.cafe && distance(q.cafe, p) < 3.17))?.name ||
        (inStonePark(p.x, p.z) ? 'Khachkar Park' : null) ||
        quarterName(p) ||
        (inMarket(p.x, p.z) ? 'Vernissage' : null) ||
        boulevard.find((q) => distance(q, p) < 3.12)?.name ||
        mashtots.find((q) => distance(q, p) < 3.5 || (q.cafe && distance(q.cafe, p) < 3.4))?.name ||
        (valley && (!road.edge.street.en || onVictory(p.x, p.z, 15)) ? 'Hrazdan Gorge' : '') ||
        museumName(p.x, p.z) ||
        nearby?.name ||
        isahakyan.find((q) => distance(q, p) < 1.25)?.name ||
        abovyan.find((q) => distance(q, p) < 1.25)?.name ||
        abovyan.find((q) => q.cafe && distance(q.cafe, p) < 3.3)?.name ||
        streets.gardens.find((q) => insidePolygon(q.ring, p.x, p.z))?.name ||
        (Math.hypot(p.x - east - 187, p.z - south + 1210) < 76
          ? 'Victory Park · Monument'
          : Math.hypot(p.x - east - 824, p.z - south + 1128) < 96
            ? 'Mother Armenia'
            : Math.hypot(p.x - east - 110, p.z - south - 212) < 12
              ? 'Lavash · Tumanyan'
              : '') ||
        siteName(p) ||
        localShops.find((s) => distance(s, p) < 5)?.name ||
        placeName(p) ||
        (Math.abs(x - 7) < 45 && z < -48 && z > -142
          ? 'Singing Fountains'
          : Math.abs(x) < 73 && Math.abs(z) < 48
            ? 'Republic Square'
            : distance(p, { x: east + 5, z: south - 28 }) < 49
              ? 'Freedom Square'
              : streetName(road))
    }
    const pending = destination?.via
    if (pending?.length && (distance(p, pending[0]) < 32 || (p.z < pending[0].z - 120 && p.x < east + 730))) {
      while (
        pending.length &&
        (distance(p, pending[0]) < 32 || (p.z < pending[0].z - 120 && p.x < east + 730))
      )
        pending.shift()
      origin = null
    }
    const onPath =
      (destination?.lookout === notebookStop.lookout && notebookWalk.includes(route[1])) ||
      destination?.walk?.includes(route[1]) ||
      (destination?.gallery && route.at(-1) === destination.walk.at(-1))
    if (
      destination &&
      (!origin || distance(origin, p) > (destination.courtRoute ? 0.396 : onPath ? 1.25 : 7))
    ) {
      origin = p.clone()
      route = routeTo(p, destination, driving)
      guidance = nextTurn(route)
      if (onSteps(p.x, p.z) && route.length) guidance.point = route[1]
      if (
        destination.walk?.at(-1)?.visit &&
        (destination.walk.includes(route[1]) ||
          (destination.lookout === notebookStop.lookout && notebookWalk.includes(route[1])) ||
          (route[0] === p && route.length > 1))
      ) {
        guidance.point = route[1]
        guidance.text = guidance.text.replace('↑  Follow gold', 'On foot')
      } else if (destination.walk && distance(p, destination.drop) < 25) guidance.point = destination.walk[0]
    }
    return location
  }
  function radar(canvas, p, yaw, car, run) {
    const c = canvas.getContext('2d'),
      w = canvas.width,
      scale = w / 197
    if (!refresh || distance(refresh, p) > 33) {
      const items = new Set(),
        i = Math.floor(p.x / size),
        j = Math.floor(p.z / size)
      for (let a = i - 2; a <= i + 2; a++)
        for (let b = j - 2; b <= j + 2; b++) for (const f of streets.features(a, b)) items.add(f)
      local = [...items].filter((f) => f.pts.some((q) => distance(q, p) < 195))
      refresh = p.clone()
    }
    c.save()
    c.fillStyle = '#283743'
    c.fillRect(0, 0, w, w)
    c.translate(w / 2, w / 2)
    c.rotate(-yaw)
    c.scale(scale, scale)
    c.translate(-p.x, -p.z)
    for (const f of local)
      if (f.type === 'block' || f.type === 'park')
        line(c, f.pts, f.type === 'block' ? '#414e58' : f.w === 2 ? '#327aa5' : '#426b58', 0, true)
    drawRail(c)
    line(c, shore, '#378198', 13.7)
    line(c, [avenuePoint(0, -12), avenuePoint(0, 551)], '#837a70', 21)
    for (const f of local) if (f.type === 'road') line(c, f.pts, '#a0aab3', f.w)
    if (!car || car !== p)
      for (const f of local) if (f.type === 'path') line(c, f.pts, '#b9c5a8', Math.min(f.w, 1.45))
    eastMap(c)
    chevrons(c, local, scale)
    for (const q of cardDots()) if (distance(q, p) < 125) dot(c, q, q.color, 3.6)
    if (run) {
      line(c, [p, ...run], gold, 2.4)
      dot(c, run[0], gold, 4.5)
    } else if (destination) {
      line(c, [p, ...route], gold, 3.8)
      dot(c, destination, gold, 6)
    }
    if (car !== p) dot(c, car, '#59e1e7', 4.5)
    arrow(c, p, yaw, 1.44)
    c.restore()
  }
  function open(panel, p, yaw, close, drive, story, driving) {
    // Search and one-tap trips on top, the map behind, and a sheet that always shows
    // what is chosen and how to get there. On a wide screen both stand beside the map.
    panel.innerHTML = `<article class="travelMap" data-view="browse" role="dialog" aria-label="Map and travel">
   <canvas id="atlas" aria-label="Select a road for a route"></canvas>
   <header class="mapTop">
     <div class="mapFind"><div class="find"><input id="street" type="text" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="roads" placeholder="Where to?" aria-label="Find a street or place"><ul id="roads" role="listbox" aria-labelledby="street" translate="no" hidden></ul></div>
     <button id="back" aria-label="Resume">✕</button></div>
     <div class="mapTrips"></div>
   </header>
   <span id="districtNote" role="status" hidden></span>
   <div class="mapZoom"><button id="more" aria-label="Zoom in">+</button><button id="less" aria-label="Zoom out">−</button></div>
   <section class="mapSheet">
     <div class="mapTabs" aria-label="Map destinations"><button id="districts">Districts</button><button id="places">Places</button><button id="wishes">2026 highlights</button><button id="story">Story &amp; activities</button></div>
     <div class="mapLists">
       <div class="mapKinds"><button id="landmarks">Landmarks</button><button id="oldTown">Abovyan</button><button id="boulevard">Baghramyan</button><button id="mashtots">Mashtots</button><button id="vernissage">Vernissage</button><button id="parks">Parks</button><button id="streetArt">Street art</button><button id="tumanyan">Tumanyan</button><button id="sayatNova">Sayat-Nova</button><button id="tigran">Tigran Mets</button><button id="khorenatsi">Khorenatsi</button><button id="kond">Kond</button><button id="saryan">Saryan</button><button id="nalbandyan">Nalbandyan</button><button id="hanra">Hanrapetutyan</button><button id="charents">Charents</button><button id="ringWalk">Circular Park</button><button id="campus">University</button><button id="kingPap">King Pap</button><button id="shahumyan">Shahumyan</button><button id="artsWalk">Cascade</button><button id="isahakyan">Isahakyan</button><button id="komitas">Komitas</button><button id="moskovyan">Moskovyan</button><button id="nork">Nork</button><button id="kozern">Parliament</button><button id="narDos">Nar-Dos</button><button id="teryan">Teryan</button><button id="pushkin">Pushkin</button><button id="kogh">Koghbatsi</button><button id="railTour">Railway</button><button id="westTour">Hamalir</button><button id="arshak">Arena</button><button id="kilikia">Kilikia</button><button id="aznavour">Aznavour</button><button id="cathedral">Cathedral</button><button id="gorge">Hrazdan</button><button id="tashir">Tashir</button></div>
       <div class="stops"></div>
     </div>
     <div class="mapChosen">
       <button id="unpick" aria-label="Back to the list">✕</button>
       <h2 id="chosen"></h2><p id="detail"></p>
       <div class="mapGo"><button class="primary" id="teleport"><b>Teleport</b><small></small></button><button id="go"><b>Navigate</b><small></small></button></div>
       <div class="mapMore"><button id="other"></button><button id="clear">Clear route</button></div>
     </div>
     <footer><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><details><summary>Map data</summary><a id="data" download="kentron.json">Map data</a> · <a id="riverData" href="#" download="gorgeGrade.json">River</a> · <a id="squareData" href="#" download="aznavourSurvey.json">Square</a> · <a id="yardData" href="#" download="noragyughEdges.json">Yards</a> · <a id="ridgeData" href="#" download="norkWalls.json">Nork</a> · <a id="pressData" href="#" download="southernWalls.json">South</a> · ODbL 1.0 · Some shop names: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a><span class="mapHelp">Click a road · Drag to pan · Zoom in for blue pulpulak dots</span></details></footer>
   </section></article>`
    const get = (id) => panel.querySelector('#' + id)
    for (const [id,path] of [['data','map/kentron.json'], ['riverData','map/city/river.json']]) {
      const link = get(id)
      if (!window.bundleFiles) link.href = mapFile(path)
      else link.onclick = () => { link.href = window.bundleFiles[path] }
    }
    for (const [link, data] of [
      ['yardData', yardData],
      ['ridgeData', ridgeData],
      ['pressData', pressData],
      ['squareData', aznavourSurvey],
    ])
      get(link).onclick = (e) => {
        const file = new Blob([JSON.stringify(data)], { type: 'application/json' })
        const url = URL.createObjectURL(file)
        e.currentTarget.href = url
        setTimeout(() => URL.revokeObjectURL(url), 30000)
      }
    const canvas = get('atlas'),
      c = canvas.getContext('2d'),
      page = panel.firstElementChild
    let w = 0, h = 0, room = { x: 0, z: 0, wide: 0, high: 0 }
    // The drawing has 2.2 dots for each dot of the page, which its letters and lines are
    // made for. On a phone the sheet and the search lie over it, so its middle is higher.
    function measure() {
      const at = canvas.getBoundingClientRect()
      if (!at.width) return false
      const dense = Math.min(2.2, Math.sqrt(4.6e6 / (at.width * at.height)))
      const wide = Math.round(at.width * dense), high = Math.round(at.height * dense)
      if (canvas.width !== wide) canvas.width = wide
      if (canvas.height !== high) canvas.height = high
      const over = panel.querySelector('.mapSheet').getBoundingClientRect(), trips = panel.querySelector('.mapTrips').getBoundingClientRect(),
        top = trips.height ? trips : panel.querySelector('.mapFind').getBoundingClientRect()
      const covered = over.left < at.right - 8 && over.right > at.left + 8
      const from = top.left < at.right - 8 && top.right > at.left + 8 ? Math.max(0, top.bottom - at.top) * dense : 0,
        to = covered ? high - Math.max(0, at.bottom - over.top) * dense : high
      w = wide
      h = high
      room = { x: wide / 2, z: (from + Math.max(from + 120, to)) / 2, wide, high: Math.max(120, to - from) }
      return true
    }
    measure()
    // The views of the streets were chosen on a map of 1680 to 822.
    const fitted = (zoom) => zoom * Math.min(room.wide / 1680, room.high / 822)
    const far = () => 0.134 * Math.min(1, room.wide / 1680)
    let q = destination || streets.nearest(p.x, p.z, !(inGorge(p.x, p.z) && p.y < -4), p.y),
      name = destination ? label : streetName(q)
    let x = p.x,
      z = p.z,
      scale = Math.max(0.29, fitted(0.35))
    let path = [], picked = false, message = '', sign = ''
    const cityParks = streets.cues?.parks ?? streets.gardens
    const streetsByName = streets.graph?.streetsByName(p) ?? new Map()
    if (!streets.graph) for (const e of streets.edges) {
      for (const key of [e.street.en, e.street.hy]) {
        if (!key) continue
        const older = streetsByName.get(key)
        if (!older || distance(older.a, p) > distance(e.a, p)) streetsByName.set(key, e)
      }
    }
    let choices = pins
    nearYards ??= [...yardStops(streets), ...(streets.cues?.passages?.map(q => ({...q,drop:{...(streets.graph??streets).nearest(q.drop.x,q.drop.z),...q.drop}})) ?? passageStops(streets)), ...streetWalks()]
    const localNames = new Map()
    for (const d of [
      // First, so that a place of the same name goes before its district.
      ...districtStops,
      ...pins,
      ...destinations,
      ...metroVisits,
      ...avenueNames,
      ...localShops,
      ...isahakyan,
      ...abovyan,
      ...boulevard,
      ...mashtots,
      ...vernissage,
      ...tumanyan,
      ...sayatNova,
      ...tigran,
      ...khorenatsi,
      ...southwestStops,
      ...downtownStops,
      ...kond,
      ...saryan,
      ...nalbandyan,
      ...hanra,
      ...charents,
      ...ringWalk,
      ...campus,
      ...kingPap,
      ...shahumyan,
      ...artsWalk,
      ...moskovyan,
      ...gorge,
      ...cathedral,
      ...aznavour,
      ...kilikia,
      ...nork,
      ...arshak,
      ...tashirEntrances,
      ...cityParks,
      ...kozern,
      ...narDos,
      ...teryan,
      ...komitas,
      ...pushkin,
      ...kogh,
      ...railTour,
      ...westTour,
      ...streetArt,
      letterVisit,
      ...nearYards,
    ])
      for (const name of [d.name, d.hy, ...(d.aliases || [])]) if (name) localNames.set(name, d)
    const shopNames = new Map()
    for (const [node, name, u, v, yaw, alias] of shopWalks) {
      const p = { x: east + u, z: south + v, yaw, pitch: 0.04, visit: true }
      const stop = { ...p, name, node, shopFront: true, walk: [p], guide: 'Street view' }
      for (const label of [name, alias]) if (label && !localNames.has(label)) shopNames.set(label, stop)
    }
    let atlas, districtLabels = []
    const input = get('street')
    const searchIndex = searchAddresses()
    let selection = 0
    let resolving = false
    function pendingAddress(active) {
      resolving = active
      get('teleport').disabled = get('other').disabled = active
      get('go').disabled = active || !path.length
    }
    function changed() {
      if (resolving) pendingAddress(false)
      message = ''
      return ++selection
    }
    const looking = 'Looking for it…'
    // What went wrong stands on the map, also while nothing is chosen.
    function tell(text) {
      message = text
      paint()
    }
    // Leaving what was chosen brings back the list it was picked from.
    let listed = 'browse'
    function show(view) {
      page.dataset.view = view
      if (view !== 'chosen') listed = view
      get('places').setAttribute('aria-pressed', view === 'places')
      measure()
    }
    input.addEventListener('input', () => {
      const said = message
      changed()
      if (said) paint()
    })
    const isCurrent = version => version === selection && input.isConnected && get('street') === input
    const loadAddresses = async (key, version) => {
      try {
        return await searchIndex.lookup(key)
      } catch {
        if (isCurrent(version)) tell('Address search is offline. Try again when connected.')
        return new Map()
      }
    }
    function showOverview() {
      if (!atlas) return
      show('districts')
      destinationsTab(districtStops)
      measure()
      const view = fitDistricts(atlas, room.wide, room.high)
      x = view.x
      z = view.z
      scale = view.scale
      paint()
    }
    get('districts').onclick = async () => {
      const version = changed()
      try {
        const result = await overview()
        if (!isCurrent(version)) return
        atlas = result
        showOverview()
      } catch {
        if (isCurrent(version)) tell('District map unavailable. Try again when connected.')
      }
    }
    const homes = new Map(
      [
        ...addressViews(east, south),
        ...pins,
        ...abovyan,
        ...boulevard,
        ...mashtots,
        ...vernissage,
        ...tumanyan,
        ...sayatNova,
        ...tigran,
        ...khorenatsi,
        ...southwestStops,
        ...downtownStops,
        ...kond,
        ...saryan,
        ...nalbandyan,
        ...hanra,
        ...charents,
        ...ringWalk,
        ...campus,
        ...kingPap,
        ...shahumyan,
        ...artsWalk,
        ...moskovyan,
        ...gorge,
        ...cathedral,
        ...aznavour,
        ...kilikia,
        ...nork,
        ...arshak,
        // Map each building ID to its primary stop, even when it has
        // additional close-up views or a second stop inside the building.
        ...kozern.slice().reverse(),
        ...narDos.slice().reverse(),
        ...teryan.slice().reverse(),
        ...komitas.slice().reverse(),
        ...pushkin.slice().reverse(),
        ...kogh.slice().reverse(),
        ...railTour.slice().reverse(),
        ...westTour.slice().reverse(),
        ...nearYards,
      ]
        .filter((pin) => pin.id)
        .map((pin) => [pin.id, pin]),
    )
    const beyond = [...alsoOffer].map((name) => [name, name])
    const offers = { places: [...localNames, ...beyond], streets: streetsByName, shops: shopNames }
    const list = dropdown(input, get('roads'), (typed, update) => {
      const key = addressKey(typed), version = selection
      // Streets, places and shops are local. Fill in the house numbers
      // when their initial arrives, without holding up the first results.
      if (key.length < 2) searchIndex.close()
      else {
        // On a weak connection the houses take a while: say so, or it looks stuck.
        let waiting = true
        setTimeout(() => waiting && isCurrent(version) && tell(looking), 700)
        loadAddresses(key, version).then((houses) => {
          waiting = false
          if (isCurrent(version) && message === looking && !resolving) tell('')
          if (isCurrent(version) && input.value === typed && houses.size)
            update(searchNames(typed, { ...offers, houses }))
        })
      }
      return searchNames(typed, offers)
    }, () => {
      search()
      settle()
    })
    // The keyboard of a phone would lie over what was found.
    function settle() {
      if (matchMedia('(pointer: coarse)').matches) input.blur()
    }
    function paint() {
      if (!w && !measure()) return
      const wide = atlas && scale < far()
      const note = get('districtNote')
      note.textContent = message || (wide ? 'Select a district name or zoom in to pick a street.' : arabkirNote)
      get('districts').setAttribute('aria-pressed', String(page.dataset.view === 'districts'))
      for (const [key, list] of Object.entries(tabLists))
        get(key).setAttribute('aria-pressed', key === 'wishes' ? page.dataset.view === 'highlights' : list === choices || (key === 'landmarks' && choices[0] === pins[0]))
      note.hidden = !message && !(room.wide > 1200 && room.high > 1000 && (wide || (picked && arabkirArea(q)) || choices === komitas))
      c.save()
      c.fillStyle = '#101923'
      c.fillRect(0, 0, w, h)
      c.translate(room.x, room.z)
      c.scale(scale, scale)
      c.translate(-x, -z)
      if (atlas) drawDistricts(c, atlas, scale)
      line(c, streets.outline, wide ? 'rgba(20,107,91,.58)' : '#23323e', 0, true)
      const items = new Set()
      const dx = w/2/scale, dz = Math.max(room.z, h-room.z)/scale
      if (streets.graph && !wide)
        for (const road of streets.graph.roads(x-dx-18,z-dz-18,x+dx+18,z+dz+18)) items.add(road)
      // Never request squares to fill the map. Detailed overlays come from
      // the active tiles only. Distant roads use the permanent route graph.
      if (!wide) for (let i=Math.floor((x-dx)/size); i<=(x+dx)/size; i++)
        for (let j=Math.floor((z-dz)/size); j<=(z+dz)/size; j++)
          for (const f of streets.features(i,j)) if (!streets.graph || f.type!=='road') items.add(f)
      for (const f of items)
        if (f.type === 'park' || (scale > 0.58 && f.type === 'block'))
          line(c, f.pts, f.type === 'block' ? '#364753' : f.w === 2 ? '#347595' : '#35594d', 0, true)
      drawRail(c)
      line(c, shore, '#367f9c', 13.7)
      line(c, [avenuePoint(0, -12), avenuePoint(0, 551)], '#9b8876', 21)
      for (const f of items)
        if (f.type === 'road') line(c, f.pts, f.en ? '#8799a9' : '#4d6270', Math.max(f.w, 1.8 / scale))
      if (scale > 0.58)
        for (const f of items) {
          if (f.type === 'path') line(c, f.pts, '#9baf98', Math.max(0.85 / scale, Math.min(f.w, 2)))
        }
      eastMap(c)
      if (scale > 0.65) plazaMap(c, scale)
      chevrons(c, items, scale)
      if(scale>1.85){
        for(const tap of taps){
          if(Math.abs(tap.x-x)>dx || Math.abs(tap.z-z)>dz)continue
          dot(c,tap,'#103850',9/scale)
          dot(c,tap,'#6ae0fa',5.8/scale)
        }
      }
      if (picked) line(c, [p, ...path], gold, 7 / scale)
      c.font = 'bold ' + 25 / scale + 'px "Inter Variable", "Noto Sans Armenian", sans-serif'
      c.lineWidth = 7 / scale
      c.strokeStyle = '#101923'
      c.fillStyle = '#fff'
      const taken = []
      districtLabels = wide ? districtNames(c, atlas, scale, streets.outline, p, picked ? q : null) : []
      for (const pin of wide ? [] : choices) {
        const px = (pin.x - x) * scale,
          py = (pin.z - z) * scale
        if (Math.abs(px) > w / 2 + 150 || Math.abs(py) > dz * scale + 24) continue
        const title = say(pin.name)
        const width = c.measureText(title).width * scale + 28
        const hidden = taken.some(([u, v, r]) => Math.abs(py - v) < 34 && u < px + width && px < r)
        if (hidden) {
          dot(c, pin, '#65d4c6', 4 / scale)
          continue
        }
        taken.push([px, py, px + width])
        dot(c, pin, '#65d4c6', 9 / scale)
        c.lineWidth = 7 / scale
        c.strokeStyle = '#101923'
        c.fillStyle = '#fff'
        const args = [title, pin.x + 16 / scale, pin.z + 7 / scale]
        c.strokeText(...args)
        c.fillText(...args)
      }
      if (picked) dot(c, q, gold, 13 / scale)
      arrow(c, p, yaw, 1.53 / scale)
      c.restore()
      const meters = path.reduce((n, v, i) => n + distance(v, i ? path[i - 1] : p), 0)
      if (!picked) return
      // You arrive the way you travel, and the other way is one button further.
      const byCar = q.driveIn ? q.driveIn.label || 'Drive through arch' : q.driveFrom ? 'Drive under bridge' : '',
        onFoot = q.tour || (q.climb ? 'Start climb' : '')
      get('teleport').lastElementChild.textContent = (arrives() === 'car' ? byCar : onFoot) || 'Be there now'
      get('other').textContent = arrives() === 'car' ? onFoot || 'Visit on foot' : byCar || 'Drive here'
      get('go').lastElementChild.textContent = path.length ? 'Follow the gold line' : 'No through route from here'
      get('go').disabled = resolving || !path.length
      get('teleport').disabled = get('other').disabled = resolving
      // In Armenian the name on the house stands first.
      get('chosen').textContent = (document.documentElement.lang === 'hy' && sign) || name
      get('detail').textContent = [
        // The street's Armenian name too, unless the game is in Armenian already.
        document.documentElement.lang === 'hy' && sign ? name : say(name) !== (sign || (q.drop || q).edge.street.hy) && (sign || (q.drop || q).edge.street.hy),
        q.marketOrder && (q.craft ? 'E to browse' : 'E to order'),
        q.driveFrom && 'Follow the river to the southern bend',
        q.climb &&
          (name === 'ARARAT stairs'
            ? 'Take the left staircase to the lookout'
            : 'Follow the stairs to 100 Years'),
        q.guide ||
          (q.tour &&
            (q.tour === 'Walk to the arena'
              ? 'E at the main doors for the water show'
              : q.tour === 'Walk to the museum'
                ? 'Pass the pool on the left · E for the 1912 recording'
                : q.tram
                  ? q.tram === 'up'
                    ? 'E at the kiosk under the circular roof'
                    : 'E at the glass entrance'
                  : q.tour === 'Walk the ridge'
                    ? 'Follow the lane from No. 24 to the mountain view'
                    : q.tour === 'Enter station'
                      ? 'Go through the middle arch · E at the counter'
                      : q.tour === 'Walk to Tashir'
                        ? 'Turn at Pushkin · E at escalator 5'
                        : q.tour === 'Walk the square'
                          ? 'Find the film stars · E to collect five'
                          : q.tour === 'Walk inside'
                            ? 'Walk through the middle arch · E at a candle stand'
                            : q.tour === 'Cross the bridge'
                              ? 'Follow the south pavement towards NOY'
                              : q.tour === 'Walk to the easels'
                                ? 'Follow the west path to Saryan Park'
                                : q.tour === 'Walk the garden'
                                  ? 'Follow the pools · Y for lights'
                                  : q.tour === 'Start descent'
                                    ? 'Take the stairs to the fountain'
                                    : 'Go through the west stand')),
        q.lookout &&
          q.atCounter &&
          !q.guide &&
          !q.tour &&
          !q.climb &&
          (q.books ? 'E to browse at the door' : 'E to order at the door'),
        name === tashirStop.name && 'E by the glass canopy',
        q.chess && 'E to play chess',
        q.tram && !q.tour && 'E for the heritage ride',
        q.shuttle && !q.tour && 'E for city shuttle',
        q.hint
          ? 'E to enter · ' + q.hint
          : q.gallery &&
            (q.lift ? 'E for the lift to Tashir Street' : 'E to descend · shops ahead on the left'),
        path.length && (meters < 1000
            ? Math.round(meters) + ' m'
            : (meters / 1000).toFixed(1) + ' km'),
      ]
        .filter(Boolean)
        .join('   ·   ')
    }
    function choose(pos, title, recenter = false, hy = '') {
      changed()
      sign = hy
      if (pos.walk) {
        const walk = pos.entrance ? (pos.viaView ? [pos.walk[0], pos.entrance] : [pos.entrance]) : pos.walk
        const lookout = pos.entrance ? pos.walk[0] : pos.lookout
        const anchor = pos.curb || (pos.id ? walk[0] : pos)
        // The fountain walk and the dogs give a plain point: the road there belongs to it.
        const drop =
          (pos.drop && (pos.drop.edge ? pos.drop : { ...streets.nearest(pos.drop.x, pos.drop.z), ...pos.drop })) ||
          streets.nearest(
            anchor.x,
            anchor.z,
            pos.shopFront ||
              tumanyan.includes(pos) ||
              sayatNova.includes(pos) ||
              tigran.includes(pos) ||
              khorenatsi.includes(pos) ||
              kond.includes(pos) ||
              saryan.includes(pos) ||
              tashirEntrances.includes(pos) ||
              streetArt.includes(pos) ||
              ringWalk.includes(pos) ||
              charents.includes(pos) ||
              hanra.includes(pos) ||
              nalbandyan.includes(pos) ||
              teryan.includes(pos) ||
              komitas.includes(pos) ||
              pushkin.includes(pos) ||
              campus.includes(pos) ||
              kingPap.includes(pos) ||
              shahumyan.includes(pos) ||
              artsWalk.includes(pos) ||
              moskovyan.includes(pos) ||
              vernissage.includes(pos) ||
              boulevard.includes(pos) ||
              mashtots.includes(pos) ||
              isahakyan.includes(pos) ||
              abovyan.includes(pos),
          )
        q = {
          ...drop,
          ...walk.at(-1),
          drop,
          walk,
          lookout,
          courtRoute: pos.courtRoute,
          driveFrom: pos.driveFrom,
          driveIn: pos.driveIn,
          climb: pos.climb,
          tour: pos.tour,
          craft: pos.cafe?.craft,
          market: pos.market,
          chess: pos.chess,
          shuttle: pos.shuttle,
          tram: pos.tram,
          gallery: pos.gallery,
          lift: pos.lift,
          hint: pos.hint,
          card: pos.card,
          guide: pos.guide,
          atCounter: Boolean(pos.cafe),
          marketOrder: pos.market && pos.cafe,
          books: pos.cafe?.books,
        }
      } else q = streets.nearest(pos.x, pos.z)
      q = pos.via ? { ...q, via: pos.via } : scenic(streets, p, q)
      name = title || streetName(q)
      for (const b of panel.querySelectorAll('.stops button'))
        b.setAttribute('aria-pressed', b.dataset.name === (pos.name || name))
      if (q.via?.length && name === 'Adonts') name += ' via Monument'
      path = routeTo(p, q, driving)
      picked = true
      show('chosen')
      if (recenter && choices === aznavour && distance(p, q) < 58 && q.tour !== 'Walk to Tashir') {
        x = east + 161
        z = south + 364
        scale = fitted(10.7)
      } else if (recenter && q.tour === 'Walk to Tashir' && distance(p, toTashir.curb) < 55) {
        x = east + 53
        z = south + 419
        scale = fitted(6.55)
      } else if (recenter) {
        x = (p.x + q.x) / 2
        z = (p.z + q.z) / 2
        if (q.via?.length && path.length) {
          const xs = path.map((v) => v.x),
            zs = path.map((v) => v.z)
          const x0 = Math.min(...xs),
            z0 = Math.min(...zs),
            x1 = Math.max(...xs),
            z1 = Math.max(...zs)
          x = (x0 + x1) / 2
          z = (z0 + z1) / 2
          scale = Math.min(0.86, (room.wide * 0.77) / (x1 - x0 + 1), (room.high * 0.79) / (z1 - z0 + 1))
        } else
          scale = Math.min(
            0.86,
            (room.wide * 0.79) / (Math.abs(p.x - q.x) + 1),
            (room.high * 0.75) / (Math.abs(p.z - q.z) + 1),
          )
      }
      paint()
      farther()
    }
    const tabLists = {
      landmarks: pins,
      oldTown: abovyan,
      isahakyan,
      boulevard,
      mashtots,
      vernissage,
      tumanyan,
      sayatNova,
      tigran,
      khorenatsi,
      kond,
      saryan,
      nalbandyan,
      hanra,
      charents,
      ringWalk,
      campus,
      kingPap,
      shahumyan,
      artsWalk,
      moskovyan,
      gorge,
      cathedral,
      aznavour,
      kilikia,
      nork,
      arshak,
      kozern,
      narDos,
      teryan,
      komitas,
      pushkin,
      kogh,
      railTour,
      westTour,
      tashir: tashirEntrances,
      streetArt,
      parks: cityParks,
      wishes: cardStops(p),
    }
    function sectionFor(q) {
      return (
        [
          abovyan,
          isahakyan,
          boulevard,
          mashtots,
          vernissage,
          tumanyan,
          sayatNova,
          tigran,
          khorenatsi,
          kond,
          saryan,
          nalbandyan,
          hanra,
          charents,
          ringWalk,
          campus,
          kingPap,
          shahumyan,
          artsWalk,
          moskovyan,
          gorge,
          cathedral,
          aznavour,
          kilikia,
          nork,
          arshak,
          kozern,
          narDos,
          teryan,
          komitas,
          pushkin,
          kogh,
          railTour,
          westTour,
          tashirEntrances,
          streetArt,
          cityParks,
        ].find((list) => list.includes(q)) || pins
      )
    }
    function destinationsTab(list) {
      changed()
      if (list !== districtStops && atlas && scale < far() && list.length) {
        x = list[0].x
        z = list[0].z
        scale = fitted(.35)
      }
      choices =
        list === pins ? [pins[0], arnoStop, tashirStop, ...pins.slice(1).filter((p) => p !== arnoStop)] : list
      panel.querySelector('.stops').replaceChildren()
      panel.querySelector('.stops').scrollTop = 0
      for (const pin of choices) {
        const b = document.createElement('button')
        b.dataset.name = pin.name
        b.append(document.createElement('span'))
        b.firstChild.textContent = pin.name
        // As on the signs in the street.
        if (pin.hy && pin.hy !== pin.name && document.documentElement.lang !== 'hy') {
          const sign = document.createElement('small')
          sign.translate = false
          sign.textContent = pin.hy
          b.append(sign)
        }
        b.setAttribute('aria-pressed', picked && pin.name === name)
        b.onclick = () => {
          input.value = ''
          choose(pin, pin.name, true)
        }
        panel.querySelector('.stops').append(b)
      }
      paint()
    }
    get('parks').onclick = () => {
      x = east - 520
      z = south + 100
      scale = fitted(0.266)
      destinationsTab(cityParks)
    }
    get('boulevard').onclick = () => {
      x = east - 838
      z = south - 866
      scale = fitted(0.762)
      destinationsTab(boulevard)
    }
    for (const [id, centreX, centreZ, zoom = 0.483] of [
      ['sayatNova', 527, 296],
      ['tigran', -202, 2240, 0.296],
      ['khorenatsi', -289, 1985, 0.251],
      ['kond', -1070, 310, 0.84],
      ['saryan', -518, 117, 0.454],
      ['nalbandyan', 210, 611, 0.556],
      ['hanra', 252, 824, 0.57],
      ['charents', 960, 909, 0.277],
      ['ringWalk', 468, 1084, 0.352],
      ['tashir', -26, 300, 1.575],
      ['campus', 886, 811, 0.384],
      ['kingPap', -463, 490, 0.727],
      ['shahumyan', -485, 1110, 0.656],
      ['artsWalk', -60, -432, 1.16],
      ['moskovyan', -42, -405, 0.47],
      ['kozern', -792, -585, 0.58],
      ['narDos', 245, 2067, 0.61],
      ['teryan', 270, -153, 0.44],
      ['komitas', -505, -2045, 0.39],
      ['pushkin', -217, 229, 0.576],
      ['kogh', -325, 355, 1.02],
      ['railTour', -1240, 186, 0.58],
      ['westTour', -2347, 20, 0.49],
      ['arshak', -329, 2229, 0.317],
      ['nork', 1271, 41, 0.532],
      ['kilikia', -1960, 1610, 0.402],
      ['aznavour', 161, 364, 10.7],
      ['cathedral', 100, 1616, 0.641],
      ['gorge', -1294, 1050, 0.736],
      ['tumanyan', 98, 195],
      ['streetArt', -560, 330, 0.5],
    ]) {
      get(id).onclick = () => {
        x = east + centreX
        z = south + centreZ
        scale = fitted(zoom)
        destinationsTab(tabLists[id])
      }
    }
    get('vernissage').onclick = () => {
      x = east - 135
      z = south + 584
      scale = fitted(0.517)
      destinationsTab(vernissage)
    }
    get('mashtots').onclick = () => {
      x = east - 305
      z = south + 206
      scale = fitted(0.374)
      destinationsTab(mashtots)
    }
    get('isahakyan').onclick = () => {
      x = east + 322
      z = south - 256
      scale = fitted(0.524)
      destinationsTab(isahakyan)
    }
    get('oldTown').onclick = () => {
      x = east + 520
      z = south - 58
      scale = fitted(0.512)
      destinationsTab(abovyan)
    }
    get('landmarks').onclick = () => destinationsTab(pins)
    get('places').onclick = () => {
      show('places')
      destinationsTab(choices === districtStops || choices === tabLists.wishes ? pins : choices)
    }
    get('wishes').onclick = () => {
      show('highlights')
      x = east - 60
      z = south + 200
      scale = fitted(0.34)
      destinationsTab(tabLists.wishes)
    }
    destinationsTab(sectionFor(destination && [...localNames.values()].find((q) => q.name === name)))
    async function search() {
      const v = get('street').value.toLowerCase().trim().replace(/\bbagramyan\b/g, 'baghramyan')
      if (!v) return
      const version = changed()
      // A selected local result must replace the previous pin synchronously.
      // A shard need only be consulted before trying partial matches.
      const cleanName = t => t.toLowerCase().replace(/[’']/g, '').trim()
      const exact = names => [...names].find(([k]) => cleanName(k) === cleanName(v))?.[1]
      function showPlace(place) {
        destinationsTab(sectionFor(place))
        return choose(place, place.name, true)
      }
      const showStreet = e => choose({ x: e.a.x + e.dx * 0.5, z: e.a.z + e.dz * 0.5 }, e.street.en, true)
      const local = exact(localNames) || exact(shopNames)
      if (local) return showPlace(local)
      const street = streetsByName.get(input.value) || exact(streetsByName)
      // A numbered street may have exactly the name of a house, as on
      // Northern Ray 2. Resolve the building before the street midpoint.
      if (street && !/\d/.test(v)) return showStreet(street)
      pendingAddress(true)
      tell(looking)
      const matches = await loadAddresses(addressKey(v), version)
      if (!isCurrent(version) || input.value.toLowerCase().trim().replace(/\bbagramyan\b/g, 'baghramyan') !== v) return
      pendingAddress(false)
      if (message === looking) message = ''
      const house = houseNumber(v)
      const entry = addressMatch(matches, addressKey(v), street && v) || (house.number && [...matches].find(([k]) => house.of(k) === house.number)?.[1])
      if (entry) {
        const pin = homes.get(entry.id)
        if (pin) destinationsTab(sectionFor(pin))
        return choose(pin || entry.destination, entry.name, true, entry.hy)
      }
      if (street) return showStreet(street)
      const place = [...localNames].find(([k]) => k.toLowerCase().includes(v))?.[1]
      if (place) return showPlace(place)
      const e = [...streetsByName].find(([k]) => k.toLowerCase().includes(v))?.[1]
      if (!e && addressKey(v).length >= 2) {
        const shop = [...shopNames].find(([k]) => addressKey(k).startsWith(addressKey(v)))?.[1]
        if (shop) return choose(shop, shop.name, true)
      }
      if (e) return showStreet(e)
      if (!message) tell('Nothing found. Try another spelling.')
    }
    // Whoever touches something else has given up typing: what they touched counts, and
    // a search now would move the map or renew the list under their finger.
    let elsewhere = false
    page.addEventListener('pointerdown', (e) => (elsewhere = !e.target.closest('.find')), true)
    input.addEventListener('input', () => (elsewhere = false))
    get('street').onchange = () => elsewhere || search()
    input.onfocus = () => {
      elsewhere = false
      input.select()
    }
    // An iPhone pushes the page up for its keyboard and does not always bring it back.
    input.onblur = () => globalThis.scrollTo?.(0, 0)
    get('street').onkeydown = (e) => {
      e.stopPropagation()
      // Enter and Escape belong to the keyboard while it still puts a word together.
      if (e.isComposing || e.keyCode === 229) return
      if (list.key(e)) return
      if (e.key === 'Enter') {
        list.close()
        search()
        settle()
      }
      if (e.key === 'Escape') close()
    }
    const spot = (e) => {
      const r = canvas.getBoundingClientRect()
      return { u: ((e.clientX - r.left) / r.width) * w - room.x, v: ((e.clientY - r.top) / r.height) * h - room.z }
    }
    const toWorld = (e) => {
      const { u, v } = spot(e)
      return { x: x + u / scale, z: z + v / scale }
    }
    let down = null
    // One finger moves the map, two fingers bring it closer.
    const fingers = new Map()
    const pinch = () => {
      const [a, b] = [...fingers.values()]
      return { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2, apart: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }
    }
    canvas.onpointerdown = (e) => {
      changed()
      input.blur()
      canvas.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, e)
      down = fingers.size === 1 ? { point: toWorld(e), x: e.clientX, z: e.clientY } : null
      if (fingers.size === 2) down = { pinch: pinch(), point: toWorld(pinch()), scale }
    }
    canvas.onpointermove = (e) => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e)
      if (!down) return
      let at = e
      if (down.pinch) {
        if (fingers.size !== 2) return
        at = pinch()
        const wanted = down.scale * (at.apart / Math.max(1, down.pinch.apart))
        farther(wanted)
        scale = limited(wanted)
      }
      const pos = toWorld(at)
      x += down.point.x - pos.x
      z += down.point.z - pos.z
      paint()
    }
    canvas.onpointerup = (e) => {
      fingers.delete(e.pointerId)
      if (down && !down.pinch && Math.hypot(e.clientX - down.x, e.clientY - down.z) < 5) {
        input.value = ''
        const pos = toWorld(e),
          pin = choices
            .filter((a) => distance(a, pos) * scale < 29)
            .sort((a, b) => distance(a, pos) - distance(b, pos))[0]
        const district = districtHit(districtLabels, scale, pos)
        if (district) choose(district, district.name, true)
        else if (atlas && scale < far()) {
          x = pos.x
          z = pos.z
          scale = far() * 1.01
          paint()
        } else if (pin || streets.contains(pos.x,pos.z) || streets.nearest(pos.x,pos.z).d < 55)
          choose(pin || pos, pin?.name)
        else tell('Outside the playable streets. Choose a road inside the highlighted area.')
      }
      down = null
    }
    canvas.onpointercancel = (e) => {
      fingers.delete(e.pointerId)
      down = null
    }
    // Without the districts every road of the city would be drawn at each move of a finger.
    const limited = (scale) => Math.max(atlas ? 0.02 : far(), Math.min(16, scale))
    // From far away the map shows the districts.
    let fetching = false
    async function farther(wanted = scale) {
      if (wanted >= far() || atlas || fetching) return
      const version = selection
      fetching = true
      try {
        const map = await overview()
        fetching = false
        atlas = map
        if (!input.isConnected) return
        // Still the same wish: go there.
        if (isCurrent(version) && !fingers.size) scale = limited(wanted)
        paint()
      } catch {
        fetching = false
        if (isCurrent(version)) tell('District map unavailable. Try again when connected.')
      }
    }
    function zoom(f) {
      changed()
      const wanted = scale * f
      scale = limited(wanted)
      farther(wanted)
      paint()
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1.19 : 0.84)
    }
    get('more').onclick = () => zoom(1.6)
    get('less').onclick = () => zoom(0.625)
    get('go').onclick = () => {
      select(q, name)
      close()
    }
    function travel(point, route) {
      const title = route ? name : ''
      drive({ ...point, name }, () => {
        select(route, title)
        close()
      })
    }
    const walkable = () => !!q.walk?.at(-1)?.visit
    const arrives = () => (driving || ((q.driveIn || q.driveFrom) && !walkable()) ? 'car' : 'foot')
    function onFoot() {
      if (walkable()) return travel(q.lookout || q.walk.at(-1), q.tour || q.climb ? q : null)
      // A point on a road: you stand beside it, not in front of the cars.
      const { x, z, yaw } = q
      travel({ x, z, yaw, pitch: 0.04, visit: true, kerb: true }, null)
    }
    function byCar() {
      if (q.driveIn) {
        // Both access roads are two-way. Start facing the yard whichever way the map edge runs.
        const { x, z, yaw } = q.driveIn
        const lane = streets.nearest(x, z)
        return travel({ ...lane, x, z, yaw }, null)
      }
      travel(q.driveFrom ? streets.nearest(q.driveFrom.x, q.driveFrom.z) : q.drop || q, q.walk ? q : null)
    }
    get('teleport').onclick = () => (arrives() === 'car' ? byCar() : onFoot())
    get('other').onclick = () => (arrives() === 'car' ? onFoot() : byCar())
    get('unpick').onclick = () => {
      changed()
      picked = false
      input.value = ''
      show(listed === 'browse' ? listed : choices === districtStops ? 'districts' : choices === tabLists.wishes ? 'highlights' : 'places')
      for (const b of panel.querySelectorAll('.stops button')) b.setAttribute('aria-pressed', false)
      paint()
    }
    get('clear').onclick = () => {
      select(null, '')
      close()
    }
    get('clear').hidden = !destination
    get('back').onclick = close
    get('story').onclick = story
    if (destination) choose(destination, label, true)
    else paint()
    // A phone is turned, a window changes its size, a longer list moves the sheet.
    const watch = new ResizeObserver(() => {
      if (!canvas.isConnected) return watch.disconnect()
      if (measure()) paint()
    })
    watch.observe(canvas)
    watch.observe(panel.querySelector('.mapSheet'))
    watch.observe(panel.querySelector('.mapTrips'))
  }
  return {
    open,
    radar,
    update,
    select,
    get offRoute() {
      return offRoute
    },
    get guidance() {
      return guidance?.text || ''
    },
    get route() { return route },
    get marker() {
      return guidance === null ? destination : guidance?.point
    },
    get name() {
      return label
    },
    get destination() {
      return destination
    },
  }
}
