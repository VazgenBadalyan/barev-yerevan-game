import { CellMap } from './cellMap.js'
import { ysu, universityStop, hallBarriers } from './ysuCourt.js'
import { curbSites, stopId } from './curbSites.js'
import { houses, houseAt, doubled, overhead, eaves, yerazWalls, yerazTrees, chalet, sail } from './yerazPlan.js'
import { lake as lakeRing } from './yerazGround.js'
import { pyunik, pyunikWalls, clay, clayWalls, lawns, smallGoals } from './pyunikPlan.js'
import { training, trainingWalls } from './academyPlan.js'
import { bank, bankWalls } from './evocaPlan.js'
import innerCourtPlans from './innerCourtPlans.json' with { type: 'json' }
import earlierRoofs from './earlierRoofs.json' with { type: 'json' }
import { roofObservation } from './roofSurvey.js'
import { floorPlan, pedestrianRoutes } from './footwayPlan.js'
import { passagePlans, narrowPassage, beneath, ceilingHit } from './passagePlan.js'
import { yardUse, planYardUse } from './yardUsePlan.js'
import { fitReviewedStoreys } from './reviewedStoreys.js'
import { fitRecordedLevels } from './roofLevelPlan.js'
import { fitSouthwest } from './southwestPlan.js'
import { firdus, yardEdges } from './firdusCourt.js'
import { fitCampus } from './campusPlan.js'
import { fitDowntown } from './downtownPlan.js'
import { fitCore } from './corePlan.js'
import { fitAygestan } from './aygestanPlan.js'
import { fitNoragyugh } from './noragyughPlan.js'
import noragyughInfill from './noragyughInfill.json' with { type: 'json' }
import { fitPlaza } from './plazaPlan.js'
import { fitSoutheast } from './southPlan.js'
import southInfill from './southInfill.json' with { type: 'json' }
import { fitProspect } from './prospectPlan.js'
import { eminWalls } from './eminStreet.js'
import { sarmenSite, courtScreens } from './sarmenKerb.js'
import { fitCascade, hillWalk } from './cascadePlots.js'
import { attachSurvey } from './entrances.js'
import { attachFact, factOf, fitFact } from './houseFacts/index.js'
import { fenceHeight, missingProfile, missingRows, missingSites } from './missingHouses.js'
import { loadBasin } from './basin.js'
import { missing, steady } from './steady.js'
import surfaces from './hardscape.json' with { type: 'json' }
import {
  ringStops,
  ringHeights,
  horse,
  poet,
  horseWalls,
  poetWalls,
  messierGarden,
  terraceWalls,
  abovyanCourt,
  abovyanWalls,
} from './ringPlan.js'
import {
  charentsStreetHeights,
  charentsHeights,
  charentsStops,
  nuryan,
  nuryanWalls,
  roses,
  roseWalls,
} from './charentsPlan.js'
import { mansion, mansionWalls, hanraHeights, hanraStops, yardWalls, yard76 } from './hanraPlan.js'
import { hayatId, hayat, hayatWalls, paintedWalk } from './hayatPlan.js'
import { vineCourt, vineObstacles } from './vineCourtPlan.js'
import { rustaveliStops, schoolObstacles, schoolPorch } from './rustaveliPlan.js'
import { markRustaveliDoor, rustaveliShop } from './rustaveliHomes.js'
import { artsHeights } from './kingPapHomes.js'
import { paronyanHeights } from './paronyanHomes.js'
import { westVisits, hillLookouts, screen, screenBays } from './paronyanPlan.js'
import { president, hotelObstacles, belfry, belfryId, parishObstacles } from './paronyanPlan.js'
import { mosStops, toumanian, gardenBanks } from './moskovyanWalk.js'
import { blueSite, blueWalls } from './bluePlan.js'
import { shuka, shukaWalls } from './shukaPlan.js'
import { marketStair, marketRails } from './abovyanSteps.js'
import { centralHeights, squareHospital, hospitalEaves, hospitalTop } from './centralHeights.js'
import { wallHeights } from './moskovyanHomes.js'
import { nalHeights, myHotelId, hotelSite, hotelWalls } from './nalbandyanPlan.js'
import { island, rim } from './sakharovPlan.js'
import { laneGates } from './firstLanePlan.js'
import { alba, albaId, albaWalls } from './albaPlan.js'
import { quarterStops, pitch as yardPitch, netting, furniture as yardFixtures } from './marketQuarter.js'
import {
  musicId,
  musicFootprint,
  moskovyanHeights,
  recital,
  schoolView,
  youthView,
  posterView,
} from './moskovyanPlan.js'
import { observatoryStop } from './observatory.js'
import { courtCode } from './courtHomes.js'
import { bloom, bloomWalls, bloomStop } from './bloomCourt.js'
import { garden, gardenWalls, gardenStop } from './lettersGarden.js'
import { campusWalls, springStop } from './campusCourt.js'
import { dining as diningPavilion, kitchen as parkKitchen, garden as greenGarden, gardenStop as greenStop, gardenWalls as greenWalls } from './greenGarden.js'
import { shadeId, eave, shadeColumns, shopRow, dentist, shopWalls, clinicWalls, fruitStand, fruitStop, fruitWalls } from './abovyanWalk.js'
import { gateStop, office, officeWalls, serviceWalls } from './moskovyanGardens.js'
import { service, serviceId, serviceStop, serviceFloor, lintel } from './moskovyanCourts.js'
import { washId, washFootprint, soffit } from './saryanWash.js'
import { saryanHeights, saryanWalk, saryanWalls, museumFootprint, museumId, oldDrive, yardGround } from './saryanPlan.js'
import { bakeryStop, terraceStop, terraceWall, cafeFurniture } from './moskovyanLane.js'
import { yardObstacles } from './sayatYards.js'
import { pushkinGate, pushkinWalls, pushkinHeights, zoravorId } from './pushkinPlan.js'
import { teryanWalls, teryanHeights, teryanStreetHeights } from './teryanPlan.js'
import { junctions } from './junctions.js'
import { pianoSite, pianoBase, arnoStop } from './babajanyanPlan.js'
import { storeId, storeFootprint } from './cityShopPlan.js'
import { narDos, narHeights, narWalls } from './narDosPlan.js'
import { lane, laneWalls } from './buzandLane.js'
import { koghHeights, koghWalls, kogh } from './koghPlan.js'
import { aramCourts, aramYardVisits } from './aramCourts.js'
import { summerStop, summerId, hall as summerSite, hallWalls } from './summerPlan.js'
import { movieNight } from './cinemaPlan.js'
import { railHeights, railwayWalls, railTour } from './railwayPlan.js'
import { kozern, kozernHeights, assemblyHeights, proshyanHeights } from './kozernPlan.js'
import { khanBridge, bridgeWalls } from './khanjyanBridge.js'
import { davtashenDeck } from './davtashenPlan.js'
import { onKievyan, belowDeck } from './kievyanPlan.js'
import { hillHeights, westTour } from './westPlan.js'
import { siteWalls } from './westHill.js'
import { maisonFlight, printHeights, arshak, komitasPool, frontage } from './printPlan.js'
import { southPlot, southHeight, printHouse } from './southernBlocks.js'
import { ridgeHeight, ridgeCode } from './norkHomes.js'
import {
  lower,
  doctor,
  outlook,
  scope,
  medicalId,
  reginehId,
  ivyId,
  rotundaId,
  upperId,
  baseWalls,
  supports,
  nork,
} from './norkPlan.js'
export { nork, arshak, westTour, kozern, railTour, kogh, narDos }
import { terminal, terminalId, terminalWalls, alexId, kilikia } from './kilikiaPlan.js'
export { kilikia }
import { edgeCode, yardHeight, yardFace } from './noragyugh.js'
import { squareStops, kerb as zodiac, structures as aznavourWalls } from './aznavourPlan.js'
import { cathedralStops, kocharHeights } from './kocharPlan.js'
import { church, churchId, cathedralWalls, statueBase, forecourt } from './cathedralPlan.js'
import { gorgeStops, riverHeights, diningHeights } from './argishtiPlan.js'
import { barriers, banks, victory, riverFrame, onVictory, roadLevel } from './gorgePlan.js'
import { reachWater, reachBridges, bridgeRails } from './hrazdanReach.js'
import { monuments, museumHeights, museumStops } from './museumPlan.js'
import { khanjyan, projects, westWing } from './kentronWorksPlan.js'
import { gallery, galleryWalls } from './gallerySteps.js'
import { squarePatio, patioWalls } from './squarePatioPlan.js'
import { hotelWing } from './kingPapPlan.js'
import { amiryanWalls } from './amiryanPlan.js'
import { centreStops, centreHeights } from './centrePlan.js'
import { garden as fountainAlley, parkWalls } from './shahumyanPlan.js'
import { easternStops, eastHeights, stadiumId, stadiumSite, stadiumWalls } from './eastPlan.js'
import { libraryId, courtSite, undergroundWalls } from './metroCourt.js'
import { cuts } from './metroCuts.js'
import { metroHouseId } from './metroGateYard.js'
import { stationId } from './metroGateYouthPlan.js'
import { westStops, westHeights } from './kondPlan.js'
import { laneHeight, kondParcel } from './kondHomes.js'
import { southernStops, southHeights, centralPool } from './stationPlan.js'
import { crossHeights, crossStops, chessCorner, chessWalls } from './crossroadsPlan.js'
import { galleryShops, tumanyanLift } from './tashirPlan.js'
import { aramStops, aramHeights, manukyanId, manukyanFootprint } from './aramPlan.js'
import { market, marketWalls, bazaar } from './vernissagePlan.js'
import { ai9Stop } from './campusNinePlan.js'
import { poolProbes, isahakyanStops } from './isahakyanPlan.js'
import { writersCourt, writersId, writersStop, writersWalls } from './writersCourt.js'
import { courtView } from './abovyanCourt.js'
import { administration, adminHeight, hallHeight, upperAdministration } from './medicalPlan.js'
import { metronomeId, upperHeights, abovyanStops } from './upperPlan.js'
import { court, courtWalls, frontHall } from './matenadaranPlan.js'
import { mashtotsStops, mashtotsHeights } from './mashtotsPlan.js'
import {
  plots,
  gardenFence,
  housePins,
  avenueIds,
  avenueHeights,
  baghramyanHouses,
} from './baghramyanPlan.js'
import roadRoom from './roadRoom.json' with { type: 'json' }
import { fitCrossing, makeRoom } from './roadRoom.js'
import { layout } from './roadMarkings.js'
import { oldTown, historicStops } from './oldTownPlan.js'
import { gardenWalk, pond, aragast, bridges } from './gardenPlan.js'
import { civicPins, mosquePassage } from './civicPlan.js'
import { houseProfile } from './address.js'
import { elevation } from './elevation.js'
import { kiosk, solids as letterWalls, letterSite } from './alphabetWallPlan.js'
import { gerdaSite, gerdaStop, gerdaWalls } from './gerdaMemorialPlan.js'
import {
  frame,
  arabkirArea,
  lavashDoor,
  motherView,
  arcadeBlock,
  arcadeFloor,
  adontsDrop,
  cascadeDrop,
  yard,
} from './sites.js'
import { lakeCentre, avenueObstacles, northBuildings, avenueCoords, swanWalk } from './northPlan.js'
import { treeContact, winter } from './season.js'
import { board, rinkGate, winterContact } from './winterPlan.js'
import { basin, facades, abovyanHeights } from './republicPlan.js'
// Coordinates are in metres, east and south. The detailed street map is
// separated from the compressed story locations so either can be revisited.
// Tamanyan 7 has no level tag. Three rows over the dark stone plinth
// in the east view, measured here from the higher end of the steps.
const cascadeHeights = new Map([[49773089, 14.91]])
export const east = -6000,
  south = 3000
export { inCentre } from './sites.js'
export const historic = historicStops(east, south)
export const pins = [
  ['Opera', -28, 66],
  ['Republic Square', -192, 811],
  ['Cascade', cascadeDrop.x - east, cascadeDrop.z - south],
  ['Monument', 148, -1206],
  ['Lavash', lavashDoor.x - east, lavashDoor.z - south],
  ['Mother Armenia', 764, -1129],
  ['Adonts', adontsDrop.x - east, adontsDrop.z - south],
  ['Saryan', -774, 56],
  ['Abovyan', 249, 207],
].map(([name, x, z]) => ({ name, x: x + east, z: z + south }))
pins.push(...civicPins(east, south))
export const { tigran, khorenatsi } = southernStops(pins, east, south)
export const aznavour = squareStops(pins)
aznavour.splice(2, 0, movieNight)
export const cathedral = cathedralStops(pins, east, south)
export const gorge = gorgeStops(pins)
export const { artsWalk, moskovyan } = museumStops(pins)
artsWalk.push(...hillWalk, ai9Stop)
moskovyan.push(schoolView, recital, youthView, posterView, ...mosStops)
export const { kingPap, shahumyan } = centreStops(pins, east, south)
export const { nalbandyan, campus } = easternStops(pins, east, south)
export const ringWalk = ringStops
export const charents = charentsStops
export const hanra = [
  ...hanraStops,
  ...nalbandyan.filter((q) => [33046056, 18215828, 217810463, 31663183].includes(q.id)),
]
campus.splice(1, 0, observatoryStop)
export const { kond, saryan } = westStops(pins, east, south)
kond.splice(2, 0, paintedWalk)
kond.push(...westVisits, ...rustaveliStops, ...hillLookouts)
saryan.splice(1, 0, ...saryanWalk.slice(0, 2))
saryan.splice(7, 0, ...saryanWalk.slice(2))
export const { tumanyan, sayatNova } = crossStops(pins, east, south)
export const vernissage = [
  ...bazaar,
  ...quarterStops,
  galleryShops,
  ...aramStops(pins, east, south),
  ...aramYardVisits,
]
export const abovyan = [...abovyanStops(east, south, pins, historic), courtView, writersStop]
// Stops are on the pavement, angled across each street. Keep the
// original stop order for route saves, keyboard shortcuts and missions.
function pavement(list, id, name, hy, x, z, angle, pitch, alias) {
  const point = { x: east + x, z: south + z }
  list.push({
    id,
    name,
    hy,
    ...point,
    aliases: [alias],
    walk: [{ ...point, yaw: (angle * Math.PI) / 180, pitch, visit: true }],
  })
}
pavement(abovyan, 375365229, 'Abovyan 23/2', 'Աբովյան 23/2', 580.69, -155.5, -109, 0.081, 'Unibank')
pavement(abovyan, 821217182, 'Abovyan 30', 'Աբովյան 30', 469.91, 0.64, 131, 0.192, 'Orange awning')
pavement(abovyan, 32853598, 'Abovyan 4 · Aviatrans', 'Աբովյան 4', 6.3, 523.2, 140, 0.321, 'Aviatrans Hotel')
pavement(abovyan, 1015155504, 'Abovyan 7/3 · 88', 'Աբովյան 7/3', 58, 288, 114, 0.097, '88 Supermarket')
pavement(abovyan, 532973770, 'Abovyan 9 · Tumanyan', 'Աբովյան 9', 203, 295, -72, 0.554, 'Canali')
pavement(abovyan, 626651840, 'Beglaryan · 56', 'Բեգլարյան', 1008, -482, 132, 0.245, 'Abovyan 56')
pavement(abovyan, 98621046, 'First Hospital · 58', 'Առաջին հիվանդանոց', 1030, -518, 39, 0.184, 'Abovyan 58')
pavement(abovyan, 132997168, 'Heratsi wing · 60', 'Հերացու մասնաշենք', 1216, -621, -64, 0.112, 'Abovyan 60')
pavement(abovyan, 32805745, 'Abovyan 26Ա · Garages', 'Աբովյան 26Ա', 456, 142, 24, 0.255, 'Abovyan 26A')
pavement(abovyan, 49734481, 'Abovyan 26Բ · Attics', 'Աբովյան 26Բ', 479, 129, 73, 0.294, 'Abovyan 26B')
pavement(sayatNova, 821231707, 'Repair row · No. 21', 'Սայաթ-Նովա 21', 478, 182, 9, 0.263, 'Sayat-Nova 21')
pavement(sayatNova, 1106849083, 'Play yard · No. 21Ա', 'Սայաթ-Նովա 21Ա', 521, 188, -36, 0.137, 'Sayat-Nova 21A')
pavement(tumanyan, 614287923, 'Tumanyan 23', 'Թումանյան 23', -52, 49.1, 180, 0.234, 'Koghbatsi corner')
pavement(tumanyan, 133142441, 'Tumanyan 25', 'Թումանյան 25', -61.35, 22.95, 222, 0.119, 'Yellow house')
pavement(tumanyan, 217630848, 'Tumanyan 35Ա · Courtyard', 'Թումանյան 35Ա', -436.5, -134.6, 44, 0.341, 'Tumanyan 35A')
pavement(tumanyan, 412858069, 'Tumanyan 35Բ · Green gates', 'Թումանյան 35Բ', -440, -143, 25, 0.228, 'Tumanyan 35B')
tumanyan.push(gardenStop, summerStop, bloomStop, tumanyanLift)
pavement(moskovyan, 1013678619, 'Moskovyan 35', 'Մոսկովյան 35', -275.46, -348.14, 160, 0.25, 'Park arches')
abovyan.push(bakeryStop, fruitStop, greenStop, springStop, universityStop)
moskovyan.push(terraceStop, gateStop, serviceStop)
export const isahakyan = isahakyanStops(pins, artsWalk, moskovyan, abovyan)
export const mashtots = mashtotsStops(east, south, pins)
export const boulevard = [...pins.filter((q) => avenueIds.has(q.id)), ...housePins(east, south)].sort(
  (a, b) => b.x - a.x + 0.62 * (b.z - a.z),
)
pins.push(arnoStop, gerdaStop)
for (const pin of pins) {
  if (pin.name === 'Lavash') Object.assign(pin, { hy: 'Լավաշ', walk: [lavashDoor] })
  if (pin.name === 'Mother Armenia') Object.assign(pin, { hy: 'Մայր Հայաստան', walk: [motherView] })
}
export const size = 144
const gridKey = (i, j) => i * 2000 + j
const grid = (x, z, s) => gridKey(Math.floor(x / s), Math.floor(z / s))
function expand(coords) {
  const pts = new Array(coords.length >> 1)
  for (let i = 0; i < pts.length; i++)
    pts[i] = { x: east + coords[2 * i] * 0.1, z: south + coords[2 * i + 1] * 0.1 }
  return pts
}
export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
export function insidePolygon(poly, x, z) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j]
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) inside = !inside
  }
  return inside
}
function segment(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    length = Math.hypot(dx, dz)
  return { a, b, dx, dz, length, nx: dx / length, nz: dz / length }
}
function fraction(e, x, z) {
  return Math.min(1, Math.max(0, ((x - e.a.x) * e.nx + (z - e.a.z) * e.nz) / e.length))
}
// The city has 174,000 walls, and Safari on an iPhone needs two or three bytes for every
// byte that stays. So a wall keeps its two ends and its height, contact() and
// rayDistance() work out the rest, and only the few special ones carry more.
class Wall {
  constructor(a, b, h) {
    this.a = a
    this.b = b
    this.h = h
  }
}
class SiteWall extends Wall {
  constructor(a, b, { h, site, post, garden, lake }) {
    super(a, b, h)
    this.site = site
    this.post = post
    this.garden = garden
    this.lake = lake
  }
}
const wallOf = (a, b, more) =>
  more.site || more.post || more.garden || more.lake ? new SiteWall(a, b, more) : new Wall(a, b, more.h)
function addTo(gridMap, s, pts, pad, value) {
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity
  for (let k = 0; k < pts.length; k++) {
    const { x, z } = pts[k]
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minZ = Math.min(minZ, z)
    maxZ = Math.max(maxZ, z)
  }
  spread(gridMap, s, minX - pad, minZ - pad, maxX + pad, maxZ + pad, value)
}
function spread(gridMap, s, minX, minZ, maxX, maxZ, value) {
  for (let i = Math.floor(minX / s); i <= Math.floor(maxX / s); i++)
    for (let j = Math.floor(minZ / s); j <= Math.floor(maxZ / s); j++) {
      const key = gridKey(i, j),
        list = gridMap.get(key)
      if (list) list.push(value)
      else gridMap.set(key, [value])
    }
}
// Every wall comes through here, so nothing is made for it that is thrown away again.
function addWall(walls, wall) {
  const { a, b } = wall
  spread(walls, 24, Math.min(a.x, b.x) - 2, Math.min(a.z, b.z) - 2, Math.max(a.x, b.x) + 2, Math.max(a.z, b.z) + 2, wall)
}
function query(map, x, z, s) {
  return map.get(grid(x, z, s)) || []
}
export function makeNetwork(data, room = roadRoom) {
  const roofless = []
  const walls = new CellMap(),
    buildings = new CellMap(),
    ceilings = new CellMap(),
    roads = new CellMap(),
    features = new CellMap()
  const vertices = new Map(),
    edges = [],
    blocks = [],
    outline = expand(data.boundary)
  function vertex(p) {
    const key = Math.round(p.x * 10) * 1e6 + Math.round(p.z * 10)
    if (!vertices.has(key)) vertices.set(key, { ...p, links: [], id: vertices.size })
    return vertices.get(key)
  }
  // Relative route costs favour avenues over cutting through a residential
  // block. The straight-line heuristic remains a valid lower bound.
  const travel = { A: 1, B: 1.09, C: 1.22, D: 1.34, E: 1.57 }
  for (const [index, [n, mapped, one, coords]] of data.roads.entries()) {
    if (oldDrive(expand(coords))) continue
    const made = makeRoom(expand(coords), mapped, room)
    const [en, hy] = data.names[n],
      pts = made.pts.map(vertex), w = made.width
    const street = { type: 'road', en, hy, pts, w, one, row: index, marking: layout(w, one, data.markings?.[index], mapped) }
    street.cost = arabkirArea(pts[0]) ? (travel[data.roadClass?.[index]] ?? 1) : 1
    // Underground parking aisles at Freedom Square belong below the promenade.
    // Retain their connectivity for free driving, hide the surface markings.
    const [cross, along] = avenueCoords(pts[0])
    const garage = !en && w === 4.4 && along > 0 && along < 90 && Math.abs(cross) < 28
    if (!garage) addTo(features, size, pts, 18, street)
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i]
      if (a === b) continue
      const edge = { ...segment(a, b), street }
      edges.push(edge)
      a.links.push({ edge, to: b, sign: 1 })
      b.links.push({ edge, to: a, sign: -1 })
      addTo(roads, 64, [a, b], 23, edge)
    }
  }
  const gardens = (data.gardens || []).map(([id, name, hy, index, points]) => {
    const ring = expand(data.parks[index][1])
    const walk = points.slice(0, -1).map(([x, z]) => ({ x: east + x, z: south + z }))
    const end = walk.at(-1),
      [u, v] = points.at(-1)
    // Approach Circular Park south of the bridge, beyond the end of its stair rail.
    if (id === 31624085) walk.unshift(khanBridge.world(-6, 33))
    // Approach the garden along the open crossing beside the second pool.
    if (id === 31621517) Object.assign(end, fountainAlley.world(102, -6.31))
    Object.assign(end, { yaw: Math.atan2(east + u - end.x, end.z - south - v), pitch: 0.026, visit: true })
    const aliases = [name.replace('’', "'"), name.replace('’', '')]
    if (id === 31650779) aliases.push('Yerevan 2800th Anniversary Park', '2800 Park')
    if (id === 32401461) aliases.push('Lovers Park', 'Boghossian Gardens', 'Achajour')
    if (id === 31861365)
      aliases.push(
        'Circular Park · 1',
        'Circular Park',
        'Ring Park',
        'Aragast',
        'Poplavok',
        'Առագաստ',
        'Պոպլավոկ',
      )
    if (id === 31861367)
      aliases.push('Circular Park · 2', 'Friendship Hands', 'Hands of Friendship', 'Բարեկամության ձեռքեր')
    return { name, id, hy, ring, aliases, walk, x: end.x, z: end.z }
  })
  const signals = [],
    marked = [],
    fixtures = new CellMap()
  for (const [kind, u, v, a, value] of data.fixtures || []) {
    const x = east + u * 0.1,
      z = south + v * 0.1
    const item = { kind, x, z, angle: a * 0.01, value }
    if (kind === 'traffic_signals') signals.push(item)
    if (kind === 'crossing') {
      if (room) fitCrossing(item, (x, z) => query(roads, x, z, 64))
      marked.push(item)
    }
    addTo(fixtures, size, [item], kind === 'crossing' ? 10 : 0, item)
  }
  for (const [u, v, value] of yerazTrees) {
    const { x, z } = yard.world(u, v)
    addTo(fixtures, size, [{ x, z }], 0, { kind: 'tree', x, z, angle: 0, value, garden: true })
  }
  for (const [kind, ...coords] of surfaces) {
    const rings = coords.map(expand),
      pts = rings[0]
    addTo(features, size, pts, 3, { type: 'surface', kind, pts, rings })
  }
  addTo(features, size, yardGround[0], 3, { type: 'surface', kind: 'asphalt', pts: yardGround[0], rings: yardGround })
  const hallPools = []
  let lovers = [],
    poplavok = [],
    pool = [],
    stationPool = [],
    lake = []
  for (const [type, items] of [
    ['park', data.parks],
    ['path', data.paths],
  ]) {
    for (const [w, c] of items) {
      const pts = expand(c)
      // Use the same mapped outline for the reflecting surface, coping and collision.
      if (type === 'park' && w === 2 && poolProbes.some((p) => insidePolygon(pts, p.x, p.z)))
        hallPools.push(pts)
      if (type === 'park' && w === 2 && insidePolygon(pts, centralPool.x, centralPool.z)) stationPool = pts
      if (type === 'park' && w === 2 && insidePolygon(pts, pond.x, pond.z)) lovers = pts
      if (type === 'park' && w === 2 && insidePolygon(pts, aragast.x, aragast.z)) poplavok = pts
      if (type === 'park' && w === 2 && insidePolygon(pts, basin.x, basin.z)) pool = pts
      if (type === 'park' && w === 2 && insidePolygon(pts, lakeCentre.x, lakeCentre.z)) lake = pts
      addTo(features, size, pts, 8, { type, w, pts })
    }
  }
  // Fewer stones and reeds than along the wide river: here are banks on both sides at once.
  for (const pts of reachWater) addTo(features, size, pts, 8, { type: 'park', w: 2, pts, gap: 2 })
  // Put the missing historic frontage in the same collision, address,
  // landmark and streaming indexes as its neighbours. Preserve the input map.
  const footways = pedestrianRoutes(east, south)
  const withHeritage = data.blocks.concat(
    [[manukyanId, aramHeights.get(manukyanId), manukyanFootprint]],
    southInfill,
    noragyughInfill,
    missingRows(data.blocks),
  )
  for (const [index, [id, height, c]] of withHeritage.entries()) {
    const originalRing = expand(c)
    const pts = mosquePassage(id, originalRing, east, south)
    const built = index > data.blocks.length ? missingProfile(id, pts) : undefined
    const profile =
      built ? built : id === manukyanId
        ? {
            en: 'Aram Street',
            hy: 'Արամի փողոց',
            number: '9',
            use: 'house',
            floors: 2,
            sign: 1,
            material: 'tuff',
            front: 0,
            pin: 0,
            roof: '',
            reconstructed: true,
            door: {
              x: east - 162.7 - 12.1 * 0.878,
              z: south + 565.8 - 11.2 * 0.878,
              nx: 11.2 / Math.hypot(11.2, 12.1),
              nz: -12.1 / Math.hypot(11.2, 12.1),
            },
          }
        : index > data.blocks.length
          ? {
              en: '',
              hy: '',
              number: '',
              use: 'yes',
              material: '',
              roof: '',
              floors: 0,
              pin: 0,
              sign: 1,
              front: 0,
              measured: 0,
              estimate: 0,
              supplement: true,
            }
          : houseProfile(data, index, pts)
    attachSurvey(profile, id, c, pts)
    const edge = profile && edgeCode(id, c[0], c[1])
    if (edge) profile.courtEdges = edge
    const ridge = profile && ridgeCode(id, c[0], c[1])
    if (ridge) profile.ridge = ridge
    if (profile && !edge && !ridge) {
      const plot = southPlot(id, c[0], c[1])
      if (plot) profile.southPlot = plot
      else if (!profile.en && !profile.hy) {
        const parcel = kondParcel(id, c[0], c[1])
        if (parcel) profile.laneParcel = parcel
        else {
          const court = courtCode(id, c[0], c[1])
          if (court) profile.court = court
        }
      }
    }
    const plotHeight =
      fitCascade(profile, id, pts) ??
      fitProspect(profile, id, c, pts) ??
      fitSoutheast(profile, id, c, pts) ??
      fitPlaza(profile, id, c, pts) ??
      fitNoragyugh(profile, id, c, pts) ??
      fitAygestan(profile, id, c, pts) ??
      fitCore(profile, id, c, pts) ??
      fitDowntown(profile, id, c, pts) ??
      fitSouthwest(profile, id, c, pts)
    const fractionalHeight = fitReviewedStoreys(profile, id, c) ?? fitRecordedLevels(profile, id, c)
    const small = profile && !profile.floors && !profile.measured
    // Five upper tiers are visible above the shops on the two new Leo frontages.
    if (small && (id === 1010865547 || id === 1010866047)) profile.estimate = 6
    if (small && (id === 563571177 || id === 424279797)) profile.estimate = 1
    if (small && id === 1009503964) profile.estimate = 5
    if (id === serviceId && !profile.floors && !profile.measured) profile.estimate = 1
    if (small && id === 1303482091) profile.estimate = 2
    if (small && id === 119497695) profile.estimate = 3
    if (small && id === 1106849083) profile.estimate = 1 // Balu under the tower at 21A
    // Abovyan 29 has two original storeys and the pale third storey.
    if (id === writersId && !profile.floors && !profile.measured) profile.estimate = 3
    const gardenPavilion = small && (id === parkKitchen || id === diningPavilion)
    if (gardenPavilion || id === 1381533993 || id === 995267343) profile.estimate = 1
    const inferred =
      small && ['garage', 'garages', 'kiosk', 'service'].includes(profile.use)
        ? 3.25
        : small && ['house', 'detached', 'semidetached_house', 'terrace'].includes(profile.use)
          ? Math.min(7.1, height)
          : small && profile.estimate
            ? Math.min(80, profile.estimate * 3.24 + 0.85)
            : height
    const h =
      id === medicalId
        ? 15.64
        : id === reginehId
          ? 14.08
          : id === ivyId
            ? 12.84
            : id === rotundaId
              ? 11.16
              : id === upperId
                ? 13.3
                : id === terminalId
                  ? 12.96
                  : id === alexId
                    ? 11.33
                    : id === churchId
                      ? 57
                      : id === 446861635
                        ? 30
                        : (ringHeights.get(id) ??
                          charentsHeights.get(id) ??
                          cascadeHeights.get(id) ??
                          charentsStreetHeights.get(id) ??
                          hanraHeights.get(id) ??
                          artsHeights.get(id) ??
                          diningHeights.get(id) ??
                          centralHeights.get(id) ??
                          wallHeights.get(id) ??
                          nalHeights.get(id) ??
                          moskovyanHeights.get(id) ??
                          saryanHeights.get(id) ??
                          pushkinHeights.get(id) ??
                          teryanHeights.get(id) ??
                          teryanStreetHeights.get(id) ??
                          narHeights.get(id) ??
                          koghHeights.get(id) ??
                          railHeights.get(id) ??
                          kozernHeights.get(id) ??
                          assemblyHeights.get(id) ??
                          proshyanHeights.get(id) ??
                          hillHeights.get(id) ??
                          printHeights.get(id) ??
                          facades.get(id) ??
                          abovyanHeights.get(id) ??
                          northBuildings.get(id)?.[0] ??
                          kocharHeights.get(id) ??
                          riverHeights.get(id) ??
                          fractionalHeight ??
                          plotHeight ??
                          museumHeights.get(id) ??
                          centreHeights.get(id) ??
                          eastHeights.get(id) ??
                          westHeights.get(id) ??
                          (small ? paronyanHeights.get(id) : undefined) ??
                          (small && id === rustaveliShop ? 6.61 : undefined) ??
                          southHeights.get(id) ??
                          crossHeights.get(id) ??
                          aramHeights.get(id) ??
                          (id === administration ? adminHeight : undefined) ??
                          upperHeights.get(id) ??
                          mashtotsHeights.get(id) ??
                          avenueHeights.get(id) ??
                          baghramyanHouses.get(id)?.height ??
                          oldTown.get(id)?.height ??
                          laneHeight(
                            profile,
                            ridgeHeight(
                              profile,
                              yardHeight(profile, southHeight(profile, inferred, pts), pts),
                              pts,
                            ),
                            pts,
                          ))
    const yardRecord = yardUse(id, c)
    // The narrow wing of Charents 1Բ and the main wing share a cornice
    // across Aygestan 9th Street. The small footprint alone suggested two floors.
    // Pak Shuka's tall arch spans the front hall. The rear wing stays low.
    const abovyanEnd = id === squareHospital && pts.length === 19
    const known =
      // At 43 the street eave meets the dish just above the raised pipe.
      // Retain the mapped level count in the address data.
      id === writersId && !profile.measured && !profile.floors ? 10.66 :
      gardenPavilion ? upperHeights.get(id) :
      // The fanlights and stepped panel at 69 occupy almost half the street width in height.
      id === 33292769 && !profile.measured ? 14.38 :
      id === 464941050 && !profile.measured ? 4.795 :
      abovyanEnd ? hospitalTop :
      id === 82550823 && c[0] === -9235 && !profile.measured
        ? 21.44
        : id === 544115992 && !profile.measured && !profile.floors
          ? 17.05
          : small && id === 1384565857 && yardRecord?.[0] === 'utility'
            ? 3.86
            : h
    // What somebody has seen on a photo of this very house wins over all tables.
    const fact = profile ? factOf(id, c) : undefined
    const actual = fact ? fitFact(fact, profile, known) : known
    fitCampus(profile, id, c, pts, actual)
    const building = { id, h: actual, pts, profile, type: 'block' }
    const siteKey = id + ',' + c[0] + ',' + c[1]
    narrowPassage(building, siteKey)
    // The narrow cinema wing is suspended over a drive. Its outer wall
    // can be seen from the courtyard walk, not from below the seats.
    if (siteKey === '260281399,2090,3670') building.courtOnly = true
    // Both rear Buzand houses used to share the same distant kerb view.
    if (siteKey === '534599511,-4692,4328' || siteKey === '534599512,-4820,4502') building.courtOnly = true
    const courtPlan = innerCourtPlans[siteKey]
    if (courtPlan)
      building.courts = courtPlan.map(([x, z, r, ring]) => ({
        x: east + x / 10,
        z: south + z / 10,
        r: r / 10,
        pts: expand(ring),
      }))
    const survey = roofObservation(id, c)
    if (survey) building.roofSurvey = survey
    else {
      // A corner may share its ID with a separate wing in the same block.
      const earlier = earlierRoofs[siteKey]
      if (earlier) building.earlierRoof = earlier
      else roofless.push([siteKey, building])
    }
    if (fact) attachFact(building, fact)
    if (pts[0] !== originalRing[0]) building.plotOrigin = originalRing[0]
    if (id === 473409342 && pts.length === 8) {
      // The mapped five levels apply to the central watch tower only.
      // Local axis of the projecting wall on the Nalbandyan forecourt.
      const a = pts[3],
        d = pts[4],
        len = distance(a, d)
      const tower = (at, back) => ({
        x: a.x + (d.x - a.x) * at + ((d.z - a.z) * back) / len,
        z: a.z + (d.z - a.z) * at - ((d.x - a.x) * back) / len,
      })
      building.watch = [tower(0.016, 0.186), tower(0.984, 0.186), tower(0.984, 6.039), tower(0.016, 6.039)]
      const ceiling = Math.max(...pts.map((p) => elevation(p.x, p.z)))
      suspend(building.watch, ceiling + actual, { ceiling: ceiling + 10.59 })
    }
    // Mashtots, across from No. 20. Nine levels at the right of the
    // street view, five at the left. Retain one address and the service drive.
    if (id === 82550809 && c[0] === -6006 && pts.length === 8) {
      const at = (j, t) => ({
        x: pts[j].x * (1 - t) + pts[j + 1].x * t,
        z: pts[j].z * (1 - t) + pts[j + 1].z * t,
      })
      const wing = [at(5, 0.664), pts[6], pts[7], pts[0], pts[1], pts[2]]
      building.upperWing = { pts: wing, base: 17.05, tint: 0xdddcd2 }
      const grade = Math.max(...pts.map((p) => elevation(p.x, p.z)))
      suspend(wing, grade + actual, { ceiling: grade + building.upperWing.base - 0.01 })
    }
    if (abovyanEnd) {
      const wing = [pts[0], pts[1], pts[2], pts[18]]
      building.upperWing = { pts: wing, base: hospitalEaves, tint: 0xa64b38, floors: 2 }
      const grade = Math.max(...pts.map((p) => elevation(p.x, p.z)))
      suspend(wing, grade + actual, { ceiling: grade + hospitalEaves - 0.01 })
    }
    if (id === administration && pts.length === 21) {
      const wing = upperAdministration(pts)
      building.upperWing = { pts: wing, base: hallHeight, tint: 0x904439 }
      const grade = Math.max(...pts.map((p) => elevation(p.x, p.z)))
      suspend(wing, grade + actual, { ceiling: grade + hallHeight - 0.01 })
    }
    if (yardRecord) building.yardUse = planYardUse(building, yardRecord)
    markRustaveliDoor(building)
    blocks.push(building)
    // The Yeraz ring houses keep their address here. Their walls, with every
    // passage left open, follow below.
    if (houseAt.has(id) || doubled.has(id)) continue
    if (id === chalet.id) building.h = chalet.h
    if (id === kiosk.id) building.h = kiosk.h
    if (id === chalet.id || id === sail || id === kiosk.id) building.custom = true
    // Keep the footprint and address. The stadium's stands get their own
    // collisions, while the library and shopping gallery are underground.
    if (id === 15806889 || id === 18474969 || id === stadiumId || id === libraryId || id === metronomeId || id === metroHouseId || id === stationId)
      continue
    addTo(features, size, pts, 6, building)
    if (id === sail) continue
    if (shadeId(id)) {
      registerSite(shopRow, shadeColumns(pts))
      suspend(pts, building.h, { ceiling: eave })
      continue
    }
    const pavilion = building.yardUse?.pavilion
    if (pavilion) {
      registerSite(pavilion.site, pavilion.items)
      // A walker can pass under the roof. Elevated cameras and jumping
      // players should still detect the edge of the eaves.
      suspend(pts, pavilion.top, { ceiling: pavilion.eave - 0.2 })
      continue
    }
    // The cathedral has open doors, a nave and two side aisles.
    if (
      id === summerId ||
      id === belfryId ||
      id === myHotelId ||
      id === albaId ||
      id === 424582117 ||
      id === 569514497 ||
      hanraHeights.has(id) ||
      id === hayatId ||
      id === 1150316341 ||
      id === zoravorId ||
      id === churchId ||
      id === terminalId ||
      id === rotundaId
    )
      continue
    if (id === serviceId)
      suspend(pts, building.h + Math.max(...pts.map((p) => elevation(p.x, p.z))), { ceiling: lintel })
    if (id === washId) suspend(pts, building.h, { ceiling: soffit })
    const base =
      id === musicId
        ? musicFootprint(pts)
        : id === museumId
          ? museumFootprint(pts)
          : id === storeId
            ? storeFootprint(pts)
            : id === arcadeBlock
              ? arcadeFloor(pts)
              : id === washId
                ? washFootprint(pts)
                : id === serviceId
                  ? serviceFloor(pts)
                  : pts
    const plan = floorPlan(building, c, footways, east, south)
    if (plan) {
      // This wing projects over the public arcade. Clip the new ground
      // floor to the setback while retaining the original roof corners.
      if (id === arcadeBlock) {
        plan.below = plan.below.map(arcadeFloor)
        plan.sides = plan.sides.map(arcadeFloor)
        plan.soffits = plan.soffits.map(arcadeFloor)
        plan.openings.delete(1)
      }
      for (const roof of plan.soffits) suspend(roof, plan.top, { ceiling: plan.ceiling })
    }
    if (frontHall(id, pts, plan)) continue
    if (building.courts) {
      const top = Math.max(...pts.map((p) => elevation(p.x, p.z))) + building.h
      for (const { pts: ring } of building.courts) {
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i],
            b = ring[(i + 1) % ring.length]
          addWall(walls, wallOf(a, b, { h: top, site: { court: true } }))
        }
      }
    }
    const upTo = building.watch ? 10.6 : (building.upperWing?.base ?? building.h)
    for (const ring of plan?.below ?? [base]) {
      addTo(buildings, 32, ring, 0, building.courts ? { pts: ring, courts: building.courts } : { pts: ring })
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length]
        if (distance(a, b) < 0.01) continue
        addWall(walls, new Wall(a, b, upTo))
      }
    }
  }
  // These small sites overlap widened road buffers in the importer. Keep
  // their IDs and addresses in the normal indexes and build the collision
  // shapes from the same offsets as the street furniture. A future extract
  // that includes the full footprint takes priority over the approximation.
  const extras = new Map(curbSites(east, south, elevation).map(b => [b.id, b]))
  for (const b of blocks) extras.delete(b.id)
  for (const b of extras.values()) {
    const { site, walls: local, clearance, level } = b.curb
    blocks.push(b)
    addTo(features, size, b.pts, 6, b)
    registerSite(site, local)
    if (clearance) suspend(b.pts, level + b.h, { ceiling: level + clearance })
    if (b.id === stopId) {
      const x = east + 850.2, z = south - 282.8
      for (const q of query(fixtures, x, z, size))
        if (q.kind === 'bus_stop' && Math.hypot(q.x - x, q.z - z) < 0.35) q.shelter = b.id
    }
  }
  // Khanjyan 9/3 has an address, so the search needs it among the blocks.
  blocks.push(khanjyan.block)
  for (const { id, top, pts } of [...projects, khanjyan]) {
    if (id === westWing) continue
    const site = { top, y: 0, workSite: id }
    addTo(features, size, pts, 0, { type: 'block', pts, h: top, custom: true })
    addTo(buildings, 32, pts, 0, { pts, h: top, site })
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length]
      addWall(walls, wallOf(a, b, { h: top, site }))
    }
  }
  // The building sites of today: a frame behind a fence, nobody can enter either.
  for (const { id, rings, yards, top, profile } of missingSites(blocks)) {
    const enclose = (pts, h, wall) => {
      addTo(buildings, 32, pts, 0, { pts, h, site: wall.site ?? { top: h, y: 0, workSite: id } })
      for (const [i, a] of pts.entries()) {
        const b = pts[(i + 1) % pts.length]
        addWall(walls, wallOf(a, b, { ...wall }))
      }
    }
    for (const q of rings) enclose(q.pts, q.top, { h: q.top, site: { top: q.top, y: 0, workSite: id } })
    for (const { pts, gate } of yards) {
      addTo(features, size, pts, 0, { type: 'block', pts, h: top, custom: true })
      // The address belongs to the fence. That low, the far city draws no house there.
      if (gate >= 0) blocks.push({ id, pts, h: fenceHeight, profile, type: 'block', custom: true })
      enclose(pts, Math.max(...pts.map((p) => elevation(p.x, p.z))) + fenceHeight, { h: fenceHeight })
    }
  }
  function suspend(pts, h, site) {
    const roof = { pts, h, site }
    addTo(buildings, 32, pts, 0, roof)
    addTo(ceilings, 32, pts, 1.85, roof)
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k],
        b = pts[(k + 1) % pts.length]
      addWall(walls, wallOf(a, b, { h, site }))
    }
  }
  const inYard = (ring) => ring.map(([x, z]) => yard.world(x, z))
  for (const q of houses) {
    for (const pts of q.wings.map(inYard)) {
      addTo(features, size, pts, 6, { type: 'block', pts, h: eaves, custom: true })
      addTo(buildings, 32, pts, 0, { pts })
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          b = pts[(i + 1) % pts.length]
        addWall(walls, new Wall(a, b, eaves))
      }
    }
  }
  for (const { ring, top, ceiling } of overhead) suspend(inYard(ring), top, { ceiling })
  const yerazLake = inYard(lakeRing)
  const gateSpan = pushkinGate
  suspend(gateSpan.pts, gateSpan.top, {
    ceiling: gateSpan.spring,
    peak: gateSpan.peak,
    soffit: gateSpan.soffit,
  })
  const passages = passagePlans(blocks, east, south)
  for (const q of passages) suspend(q.pts, q.top, { ceiling: q.spring, peak: q.peak, soffit: q.soffit })
  for (const { pts, h } of [
    { pts: lovers, h: 1.44 },
    { pts: poplavok, h: 1.44 },
    { pts: lake, h: 0.35 },
    { pts: yerazLake, h: 2.6 },
    { pts: zodiac, h: 0.56 },
    { pts: komitasPool, h: 0.46 },
    ...hallPools.map((pts) => ({ pts, h: 0.44 })),
    { pts: stationPool, h: 0.478 },
    ...avenueObstacles,
  ]) {
    if (!pts.length) continue
    addTo(buildings, 32, pts, 0, { pts })
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length]
      if (distance(a, b) > 0.05)
        addWall(walls, wallOf(a, b, { h, garden: pts === lovers, lake: pts === lake }))
    }
  }
  if (lovers.length)
    for (const b of bridges) {
      for (const side of [-0.874, 0.874]) {
        const a = { x: pond.x + b.x + side * b.dz, z: pond.z + b.z - side * b.dx }
        const end = { x: a.x + b.dx * b.len, z: a.z + b.dz * b.len }
        addWall(walls, new Wall(a, end, 1.35))
      }
    }
  // The stepped terraces and home courtyard have open passages. Their
  // obstacles come from the same dimensions and transform as the meshes.
  function registerSite(frame, local) {
    for (const o of local) {
      if (frame === yard && o.y > 3) continue
      const c = Math.cos(o.angle || 0),
        s = Math.sin(o.angle || 0)
      const pts = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => frame.world(o.x + a * o.w * c - b * o.d * s, o.z + a * o.w * s + b * o.d * c))
      const h = o.top + (frame === yard ? elevation(pts[0].x, pts[0].z) : 0)
      // As thin as a trunk. See roomForTree in treeSites.js.
      const post = Math.max(o.w, o.d) < 0.36 ? frame.world(o.x, o.z) : null
      if (!o.carsOnly) addTo(buildings, 32, pts, 0, { pts, h, site: o, post })
      if (o.w > 2 && o.d > 2 && o.top > 4 && o.y < 1)
        addTo(features, size, pts, 0, { pts, h, type: 'block', custom: true })
      for (let j = 0; j < 4; j++) {
        const a = pts[j],
          b = pts[(j + 1) % 4]
        addWall(walls, wallOf(a, b, { h, site: o, post }))
      }
    }
  }
  for (const court of aramCourts) registerSite(court, court.walls)
  registerSite(summerSite, hallWalls)
  registerSite(khanBridge, bridgeWalls)
  registerSite(shuka, shukaWalls)
  registerSite(blueSite, blueWalls)
  registerSite(bank, bankWalls)
  registerSite(gallery, galleryWalls)
  registerSite(squarePatio, patioWalls)
  registerSite(hotelWing, amiryanWalls)
  registerSite(president, hotelObstacles)
  registerSite(schoolPorch, schoolObstacles)
  registerSite(marketStair, marketRails)
  registerSite(vineCourt, vineObstacles)
  registerSite(belfry, parishObstacles)
  registerSite(screen, screenBays(elevation))
  registerSite(toumanian, gardenBanks)
  registerSite(office, officeWalls)
  registerSite(service, serviceWalls)
  registerSite(letterSite, letterWalls(elevation))
  registerSite(gerdaSite, gerdaWalls(elevation(gerdaSite.origin.x, gerdaSite.origin.z)))
  registerSite(shopRow, shopWalls)
  registerSite(dentist, clinicWalls)
  registerSite(fruitStand, fruitWalls)
  registerSite(greenGarden, greenWalls)
  registerSite(greenGarden, campusWalls)
  registerSite(ysu, hallBarriers)
  registerSite(hotelSite, hotelWalls)
  registerSite(alba, albaWalls)
  registerSite(horse, horseWalls)
  registerSite(poet, poetWalls)
  registerSite(messierGarden, terraceWalls)
  registerSite(abovyanCourt, abovyanWalls)
  registerSite(roses, roseWalls)
  registerSite(nuryan, nuryanWalls)
  registerSite(mansion, mansionWalls)
  registerSite(firdus, yardEdges)
  registerSite(yard76, yardWalls)
  registerSite(hayat, hayatWalls)
  for (const { site, walls } of laneGates) registerSite(site, walls)
  registerSite(island, rim)
  registerSite(pianoSite, pianoBase)
  for (const m of monuments) registerSite(m.site, m.walls)
  const flight = maisonFlight
  for (const side of [-1, 1]) {
    registerSite(
      frontage('maison'),
      Array.from({ length: flight.n }, (_, j) => ({
        x: flight.x + side * 0.974,
        z: flight.start + (j + 0.5) * flight.depth,
        w: 0.035,
        d: flight.depth / 2,
        y: 0,
        top: flight.top * (1 - j / flight.n) + 1.1,
      })),
    )
  }
  registerSite(frontage('press'), [{ x: 0, z: 1.245, w: 8.155, d: 1.245, y: 0, top: 6.71 }])
  registerSite(sarmenSite, courtScreens)
  for (const [site, walls] of eminWalls) registerSite(site, walls)
  registerSite(fountainAlley, parkWalls)
  registerSite(
    frame(east - 1106.2, south + 882.5, 1.45),
    [-1, 1].flatMap((a) =>
      [-1, 1].map((b) => ({
        x: 10.62 + a * 1.696,
        z: -2.31 + b * 1.696,
        w: 0.442,
        d: 0.442,
        y: 0,
        top: 19.4,
      })),
    ),
  )
  for (const [site, walls] of aznavourWalls) registerSite(site, walls)
  registerSite(lower, baseWalls)
  registerSite(outlook, [
    { x: 1.13, z: 1.56, w: 0.266, d: 0.282, y: 0, top: elevation(scope.x, scope.z) + 1.66 },
  ])
  registerSite(doctor, [
    { x: 0, z: 0, w: 0.745, d: 0.691, y: 0, top: elevation(doctor.origin.x, doctor.origin.z) + 4.59 },
  ])
  for (const [site, walls] of supports) registerSite(site, walls)
  for (let [f, w] of [
    ...narWalls,
    ...koghWalls,
    [lane, laneWalls],
    ...teryanWalls,
    ...pushkinWalls,
    ...yardObstacles,
    [terraceWall, cafeFurniture],
    ...saryanWalls,
    [garden, gardenWalls],
    [bloom, bloomWalls],
    [writersCourt, writersWalls],
    ...railwayWalls,
  ])
    registerSite(f, w)
  registerSite(terminal, terminalWalls)
  registerSite(church, cathedralWalls)
  registerSite(forecourt, statueBase)
  registerSite(victory, barriers)
  registerSite(riverFrame, banks)
  for (const q of reachBridges) registerSite(q.site, bridgeRails(q))
  registerSite(courtSite, undergroundWalls)
  for (const { site, walls = [], roofs = [] } of cuts) {
    registerSite(site, walls)
    for (const { pts, top, ceiling } of roofs) suspend(pts, top, { ceiling })
  }
  for (const [site, walls] of siteWalls) registerSite(site, walls)
  registerSite(stadiumSite, stadiumWalls)
  registerSite(training, trainingWalls)
  registerSite(pyunik, pyunikWalls)
  registerSite(clay, clayWalls)
  registerSite(yard, yerazWalls)
  registerSite(lawns[0][0], smallGoals)
  registerSite(market, marketWalls)
  registerSite(market, yardFixtures)
  registerSite(yardPitch, netting)
  registerSite(chessCorner, chessWalls)
  registerSite(frame(east + 405, south + 1017.6, -2.035), [
    { x: -9.25, z: 2.35, w: 11.607, d: 2.39, y: 0, top: 17.69 },
  ])
  registerSite(court, courtWalls(elevation(court.origin.x, court.origin.z)))
  for (const plot of plots) {
    const site = frame(east + plot.x, south + plot.z, plot.angle)
    registerSite(site, gardenFence(plot, site, elevation))
  }
  for (const map of [walls, buildings, ceilings, roads, features, fixtures]) map.trim()
  function nearest(x, z, named = false, y) {
    const northern = Number.isFinite(y) && onKievyan(x, z, 4)
    const deck = Number.isFinite(y) ? davtashenDeck(x, z, 4) : undefined
    const crossing = deck !== undefined || northern || (Number.isFinite(y) && onVictory(x, z, 4))
    let best = Infinity,
      edge = null,
      part = 0
    // A search looks at hundreds of streets. Only the answer becomes an object.
    function visit(list) {
      if (!list) return
      for (let k = 0; k < list.length; k++) {
        const e = list[k],
          f = fraction(e, x, z)
        const X = e.a.x + f * e.dx,
          Z = e.a.z + f * e.dz,
          d = Math.hypot(x - X, z - Z)
        // At the underpasses a 2D nearest point alone can move
        // navigation and recovery from one carriageway to the other.
        const wrongLevel =
          crossing && (deck !== undefined ? y < deck - 4 : northern ? belowDeck(y) : y < -3.55) !== (roadLevel(e.street) === -Infinity)
        const penalty = (named && !e.street.en ? 48 : 0) + (wrongLevel ? 112 : 0)
        if (d + penalty >= best) continue
        edge = e
        part = f
        best = d + penalty
      }
    }
    function answer() {
      if (!edge) return
      const X = edge.a.x + part * edge.dx,
        Z = edge.a.z + part * edge.dz
      return { x: X, z: Z, edge, d: Math.hypot(x - X, z - Z), f: part, yaw: Math.atan2(edge.dx, -edge.dz) }
    }
    visit(query(roads, x, z, 64))
    // Edges are indexed with a 23 m margin. After inspecting each ring
    // no unvisited edge can be closer than that plus the ring width.
    // Preserve the named-road snap for addresses, including service lanes.
    if (!edge || (!named && best > 23)) {
      const i = Math.floor(x / 64), j = Math.floor(z / 64)
      for (let radius = 1; radius <= 6; radius++) {
        for (let k = -radius; k <= radius; k++) {
          visit(roads.get(gridKey(i + k, j - radius)))
          visit(roads.get(gridKey(i + k, j + radius)))
          if (Math.abs(k) === radius) continue
          visit(roads.get(gridKey(i - radius, j + k)))
          visit(roads.get(gridKey(i + radius, j + k)))
        }
        if (best <= 23 + radius * 64) return answer()
      }
      visit(edges)
    }
    return answer()
  }
  // A path should leave the right gate, meet the nearest street and
  // stay out of adjoining buildings. Keep any surveyed door untouched.
  for (const b of blocks) {
    const p = b.profile
    let fraction, front
    const entrancePlan =
      p?.southeast ?? p?.plaza ?? p?.noragyugh ?? p?.aygestan ?? p?.core ?? p?.downtown ?? p?.southwest
    if (entrancePlan) {
      front = entrancePlan.front
      const bays = entrancePlan.sides[front],
        gate = bays.indexOf('g')
      if (gate < 0 || p.pin) continue
      fraction = (gate + 0.5) / bays.length
    } else {
      if (!p?.southPlot || !p.number || narHeights.has(b.id) || printHeights.has(b.id)) continue
      const q = printHouse(b.id, p, b.h)
      if (q.style !== 'laneHouse') continue
      front = q.front
      const f = yardFace(q, true, distance(b.pts[front], b.pts[(front + 1) % b.pts.length]), front)
      if (!f?.primary) continue
      fraction = (f.doorBay + 0.5) / f.bays
    }
    const a = b.pts[front],
      d = b.pts[(front + 1) % b.pts.length]
    const w = distance(a, d),
      t = p.sign === 1 ? fraction : 1 - fraction
    const x = a.x + (d.x - a.x) * t,
      z = a.z + (d.z - a.z) * t
    const nx = (p.sign * (a.z - d.z)) / w,
      nz = (p.sign * (d.x - a.x)) / w
    if (!p.pin) p.gate = { x, z, nx, nz }
    const kerb = nearest(x, z)
    const gap = kerb.d - kerb.edge.street.w / 2
    if (gap < 2.46 || gap > 15 || (kerb.x - x) * nx + (kerb.z - z) * nz < kerb.d * 0.66) continue
    const pts = [
      { x, z },
      { x: x + ((kerb.x - x) * gap) / kerb.d, z: z + ((kerb.z - z) * gap) / kerb.d },
    ]
    let clear = true
    for (let k = 1.2; k < gap; k += 0.65) {
      const X = x + ((pts[1].x - x) * k) / gap,
        Z = z + ((pts[1].z - z) * k) / gap
      if (solid(X, Z) || contact(X, Z, 0.79)) {
        clear = false
        break
      }
    }
    if (clear) addTo(features, size, pts, 4, { type: 'driveway', w: Math.min(w * 0.86, 2.81), pts })
  }
  // own: leave out a post that stands right here, for a tree with a solid trunk.
  const itself = (q, x, z) => q.post && Math.hypot(q.post.x - x, q.post.z - z) < 0.3
  // moving: the player, a car or something thrown. Only they meet the stalls of the
  // winter fair and may walk on the ice. Whoever plants trees sees the city as it is.
  // Walls that belong to a thing a car can knock over, see breaking.js. They go when it
  // falls. A trunk stops a car itself, see posts.js. Whoever plans asks without moving.
  const fallen = ({ site }, r) => site?.of && (site.of.down || (r > 0.63 && site.of.kind === 'tree'))
  // The thing q takes along what lies within half a width and half a depth around it.
  function claim(q, w, d) {
    const c = Math.cos(q.angle ?? 0), s = Math.sin(q.angle ?? 0), found = new Map()
    const within = (p) => {
      const x = p.x - q.x, z = p.z - q.z
      return Math.abs(x * c - z * s) <= w && Math.abs(x * s + z * c) <= d
    }
    for (const { a, b, site } of query(walls, q.x, q.z, 24)) if (site) found.set(site, found.get(site) !== false && within(a) && within(b))
    for (const [site, all] of found) if (all) site.of = q
  }
  function contact(x, z, r, y = 0, moving = false, own = false) {
    const fir = treeContact(x, z, r, y) || (moving && winterContact(x, z, r, y))
    if (fir) return fir
    const skating = moving && winter.value
    let best = r * r,
      nearX = 0,
      nearZ = 0
    const near = query(walls, x, z, 24)
    for (let k = 0; k < near.length; k++) {
      const edge = near[k]
      if (own && itself(edge, x, z)) continue
      if (moving && fallen(edge, r)) continue
      if (edge.site?.deck && y < edge.h - 3.5) continue
      if (beneath(edge.site, x, z, y)) continue
      if ((edge.site?.carsOnly && r < 0.63) || (edge.site?.ledge && y > edge.h - 0.37)) continue
      if (edge.garden && r < 0.63 && gardenWalk(x, z) != null) continue
      // In winter the fence of the rink stands on the rim of the pond.
      const top = edge.lake && skating ? board : edge.h
      if (
        y > top + (edge.site ? 0 : elevation(x, z)) ||
        (edge.lake && r < 0.63 && (swanWalk(x, z) != null || (skating && rinkGate(x, z))))
      )
        continue
      const { a, b } = edge,
        ux = b.x - a.x,
        uz = b.z - a.z,
        t = Math.min(1, Math.max(0, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz)))
      const dx = x - a.x - ux * t,
        dz = z - a.z - uz * t,
        dd = dx * dx + dz * dz
      if (dd < best) {
        best = dd
        nearX = dx
        nearZ = dz
      }
    }
    return best < r * r ? { x: nearX, z: nearZ } : null
  }
  function solid(x, z, y = 0, moving = false, own = false) {
    return query(buildings, x, z, 32).some(
      (b) =>
        !(own && itself(b, x, z)) &&
        !(moving && b.site?.of?.down) &&
        (!b.site ||
          (!beneath(b.site, x, z, y) &&
            (!b.site.deck || y > b.h - 3.5) &&
            y < b.h - (b.site.ledge ? 0.37 : 0.04))) &&
        (b.pts !== lovers || gardenWalk(x, z) == null) &&
        (b.pts !== lake || (!(moving && winter.value) && swanWalk(x, z) == null)) &&
        insidePolygon(b.pts, x, z) &&
        !b.courts?.some((c) => insidePolygon(c.pts, x, z)),
    )
  }
  function rayDistance(p, d, limit) {
    let best = limit,
      prev
    for (let k = 0; k <= limit + 1; k += 1.7) {
      if (d.y > 0) {
        const group = ceilings.get(grid(p.x + d.x * k, p.z + d.z * k, 32))
        if (group && group !== prev)
          for (const roof of group) best = ceilingHit(roof, p, d, best, insidePolygon)
        prev = group
      }
      for (const edge of query(walls, p.x + d.x * k, p.z + d.z * k, 24)) {
        const ux = edge.b.x - edge.a.x,
          uz = edge.b.z - edge.a.z,
          det = d.x * uz - d.z * ux
        if (Math.abs(det) < 1e-7) continue
        const x = edge.a.x - p.x,
          z = edge.a.z - p.z
        const l = (x * uz - z * ux) / det,
          u = (x * d.z - z * d.x) / det
        if (
          u >= 0 &&
          u <= 1 &&
          l > 0 &&
          l < best &&
          !beneath(edge.site, p.x + l * d.x, p.z + l * d.z, p.y + l * d.y) &&
          (!edge.site?.deck || p.y + l * d.y > edge.h - 3.5) &&
          p.y + l * d.y < edge.h + (edge.site ? 0 : elevation(p.x + l * d.x, p.z + l * d.z))
        )
          best = l
      }
      if (k > best) break
    }
    return best
  }
  // A directed edge can only be entered at its tail and left at its head.
  // Snapped intersections are reachable from all their incoming streets.
  // On foot, one-way streets work in both directions.
  function route(start, end, walking = false) {
    const oneWay = (street) => street.one && !walking
    const a = nearest(start.x, start.z, false, start.y),
      b = nearest(end.x, end.z, false, end.y)
    if (a.edge === b.edge && (!oneWay(a.edge.street) || a.f <= b.f)) return [a, b]
    const cost = new Float64Array(vertices.size).fill(Infinity),
      previous = []
    const heap = []
    function visit(n, g, prev) {
      if (g >= cost[n.id]) return
      cost[n.id] = g
      previous[n.id] = prev
      const q = { n, f: g + distance(n, b), g }
      let i = heap.length
      while (i > 0 && heap[(i - 1) >> 1].f > q.f) {
        heap[i] = heap[(i - 1) >> 1]
        i = (i - 1) >> 1
      }
      heap[i] = q
    }
    if (!oneWay(a.edge.street) || a.f < 1e-6) visit(a.edge.a, distance(a, a.edge.a) * a.edge.street.cost, null)
    visit(a.edge.b, distance(a, a.edge.b) * a.edge.street.cost, null)
    let win = Infinity,
      last
    while (heap.length) {
      const { n, f, g } = heap[0],
        q = heap.pop()
      if (heap.length) {
        let i = 0
        while (2 * i + 1 < heap.length) {
          let j = i * 2 + 1
          if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++
          if (heap[j].f >= q.f) break
          heap[i] = heap[j]
          i = j
        }
        heap[i] = q
      }
      if (f >= win) break
      if (g > cost[n.id]) continue
      if (n === b.edge.a || (n === b.edge.b && (!oneWay(b.edge.street) || b.f > 1 - 1e-6))) {
        const finish = g + distance(n, b) * b.edge.street.cost
        if (finish < win) {
          last = n
          win = finish
        }
        continue
      }
      for (const { edge, to, sign } of n.links)
        if (!oneWay(edge.street) || sign > 0) visit(to, g + edge.length * edge.street.cost, n)
    }
    if (!last) return []
    const path = [b]
    while (last) {
      path.push(last)
      last = previous[last.id]
    }
    path.push(a)
    return path.reverse()
  }
  return {
    // Whether the other roof studies are here, and whether far houses wait for them.
    // See loadRoofs.
    roofed: false,
    awaited: true,
    addRoofs(more) {
      for (const [key, building] of roofless) {
        if (!more[key]) continue
        building.earlierRoof = more[key]
        if (building.fact) attachFact(building, building.fact)
      }
      roofless.length = 0
    },
    data,
    gardens,
    hallPools,
    lovers,
    poplavok,
    registerSite,
    pool,
    lake,
    stationPool,
    edges,
    vertices,
    outline,
    blocks,
    passages,
    footways,
    solid,
    nearest,
    contact,
    claim,
    rayDistance,
    route,
    signals: junctions(signals, (x, z) => query(roads, x, z, 64), marked),
    fixtures: (i, j) => fixtures.get(gridKey(i, j)) || [],
    features: (i, j) => features.get(gridKey(i, j)) || [],
    near: (x, z) => query(roads, x, z, 64),
    contains: (x, z) => insidePolygon(outline, x, z),
    // A phone lets go of the map with the rest of the city, see cityGone.js.
    forget() {
      for (const q of [walls, buildings, ceilings, roads, features, vertices, fixtures]) q.clear()
      for (const q of [edges, blocks, passages, footways, gardens, roofless]) q.length = 0
      for (const key of Object.keys(data)) delete data[key]
    },
  }
}
export let streets
// The roofs far from the first square. They come when the city already stands, and
// nobody has to wait for them: what is out of sight gets built after they are here.
// A file can also hang. After a while the houses are built with plainer roofs, and get
// the right ones if the file still arrives, see kentron.js.
let coming
export async function loadRoofs(patience = 8000) {
  const url = 'map/roofs.json'
  coming ??= steady(async () => {
    const reply = await fetch(window.bundleFiles?.[url] || './' + url)
    if (!reply.ok) throw missing(url, reply.status)
    return reply.json()
  }).then(
    (more) => {
      streets.addRoofs(more)
      streets.roofed = true
    },
    (error) => console.warn('The far roofs did not arrive', error),
  )
  let timer
  await Promise.race([coming, new Promise((ok) => (timer = setTimeout(ok, patience)))])
  clearTimeout(timer)
  streets.awaited = false
}
export async function loadStreets() {
  const url = 'map/kentron.json'
  // The page may have asked for it already, see web/load.js.
  const data = await (await (window.cityMap ?? fetch(window.bundleFiles?.[url] || './' + url))).json()
  window.cityMap = null
  streets = makeNetwork(data)
  streets.officialNames = [...data.names, ...data.streetBook, ...data.gardens.map(([, en, hy]) => [en, hy])]
  // The streets are made from the raw map, and nobody reads it again except for the
  // shops and the street furniture, which also asks for the class of the roads.
  // A phone needs that memory for the walls.
  for (const part of ['blocks', 'profiles', 'paths', 'parks', 'markings', 'roads']) delete data[part]
  loadBasin(streets.pool)
  // Somebody who arrives in another part of the city sees those roofs first.
  if (new URLSearchParams(location.search).has('start') || location.hash) await loadRoofs()
}
