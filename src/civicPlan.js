import { sightReserve } from './sightcentreReserve.js'
import { ai9ID, campusClear } from './campusNinePlan.js'
import { seating } from './medicalPlan.js'
import { ringTrees, ringReserve } from './ringPlan.js'
import { charentsHeights, charentsReserve, charentsPlanting } from './charentsPlan.js'
import { hanraHeights, planted76 } from './hanraPlan.js'
import { hayatId } from './hayatPlan.js'
import { rustaveliTrees, schoolYard } from './rustaveliPlan.js'
import { papClear, papTrees } from './kingPapPlan.js'
import { westPlanting, westReserve } from './paronyanPlan.js'
import { mosTrees, mosReserve } from './moskovyanWalk.js'
import { extraTrees, nalReserve, myHotelId } from './nalbandyanPlan.js'
import { squareTrees } from './sakharovPlan.js'
import { albaId } from './albaPlan.js'
import { trees as demirchyanTrees, hillsideClear } from './hillsidePlan.js'
import { inStonePark } from './khachkarPlan.js'
import { reservedYard } from './marketQuarter.js'
import { moskovyanHeights, reserveMoskovyan } from './moskovyanPlan.js'
import { observatoryClear, telescope } from './observatory.js'
import { reserveSaryan, museumId as sarianMuseumId, postId as sarianPostId } from './saryanPlan.js'
import { drawnByHand } from './saryanStairPlan.js'
import { pushkinHeights, zoravor, zoravorId, churchWalk, pushkinClear } from './pushkinPlan.js'
import { teryanHeights, onTeryanCourt } from './teryanPlan.js'
import { narHeights, narReserve } from './narDosPlan.js'
import { koghHeights, reservedKogh } from './koghPlan.js'
import { railHeights, trackReserve } from './railwayPlan.js'
import { kozernHeights, kozernClear } from './kozernPlan.js'
import { hillHeights, clearFront } from './westPlan.js'
import { westOpen } from './westHill.js'
import { printSteps, printHeights, forecourt as printingCourt } from './printPlan.js'
import { rotundaId, upperId, medicalId, reginehId, ivyId } from './norkPlan.js'
import { terminal, terminalId, alexId } from './kilikiaPlan.js'
import { cinemaSteps } from './aznavourPlan.js'
import { kocharSites, kocharClear } from './kocharPlan.js'
import { church, churchId, reservedChurch } from './cathedralPlan.js'
import { eastChurches } from './eastsideChurches.js'
import { riverSites, riverWings, diningHeights, diningClear } from './argishtiPlan.js'
import { gorgeClear } from './gorgePlan.js'
import { museumSites, museumClear } from './museumPlan.js'
import { centreSites, centreClear } from './centrePlan.js'
import { inShahumyan } from './shahumyanPlan.js'
import { eastSites, eastClear, eastSteps } from './eastPlan.js'
import { metroClear } from './metroCourt.js'
import { cutClear } from './metroCuts.js'
import { westSites, westClear } from './kondPlan.js'
import { southSites, plazaTower, southSteps, stationClear } from './stationPlan.js'
import { crossSites, crossSteps, crossClear } from './crossroadsPlan.js'
import { aramClear, aramSites } from './aramPlan.js'
import { marketTrees, inMarket } from './vernissagePlan.js'
import { school, schoolLanding, schoolStairs, laneTrees, lane18, inLane18, chamber } from './isahakyanPlan.js'
import { upperSites, upperClear, upperSteps } from './upperPlan.js'
import { court, courtHeight } from './matenadaranPlan.js'
import { mashtotsSites, mashtotsClear, mashtotsSteps, artWings } from './mashtotsPlan.js'
import { boulevardSites, outsideWindows, stairs, houseViews } from './baghramyanPlan.js'
import { frame } from './sites.js'
import { elevation } from './elevation.js'
// Approximate site coordinates in the same metre grid as kentron.json. A viewpoint is
// on the public approach. Road routing still ends on a drivable edge.
export const civic = [
  [
    'Courtyard by Marriott Yerevan',
    'Քորթյարդ Մարիոթ',
    533016568,
    -146.74,
    365.68,
    -157.6,
    352.45,
    0.286,
    'Teryan 5|Courtyard Yerevan|Տերյան 5',
  ],
  // name, Armenian, primary OSM id, standing point, sight line, pitch, aliases
  [
    'Parliament',
    'Ազգային ժողով',
    1267676,
    -473.8,
    -680.1,
    -484.95,
    -610,
    0.201,
    'National Assembly|National Parliament|Parliament House',
  ],
  [
    'Moscow Cinema',
    'Կինոթատրոն Մոսկվա',
    31623414,
    151.3,
    359.3,
    189,
    356,
    0.271,
    'Cinema Moscow|Moskva|Aznavour Square|Կինո Մոսկվա',
  ],
  [
    'ibis Yerevan Center',
    'Իբիս Երևան Կենտրոն',
    473409343,
    113.08,
    374.61,
    41,
    416,
    0.312,
    'ibis|Ibis Yerevan|Northern Avenue 5/1',
  ],
  [
    'Grand Hotel',
    'Գրանդ Հոթել Երևան',
    32804172,
    116.9,
    370.36,
    114,
    403,
    0.276,
    'Grand Hotel Yerevan|Hotel Yerevan',
  ],
  [
    'Saint Anna',
    'Սուրբ Աննա',
    747236638,
    320,
    87,
    351,
    68,
    0.294,
    'St Anna|Katoghike|Կաթողիկե|Holy Mother of God',
  ],
  ['Ani Plaza', 'Անի Պլազա', 32805818, 354, 188, 396, 192, 0.39, 'Ani Plaza Hotel'],
  [
    'Saint Gregory',
    'Սուրբ Գրիգոր Լուսավորիչ',
    31622320,
    27,
    1441.23,
    160,
    1440.43,
    0.23,
    'Saint Gregory the Illuminator|Cathedral|St Gregory',
  ],
  [
    'Zoravor',
    'Զորավոր Սուրբ Աստվածածին',
    82681415,
    -486,
    -114,
    -471,
    -125,
    0.255,
    'Zoravor Church|Surb Zoravor',
  ],
  ['Saint Sarkis', 'Սուրբ Սարգիս', 48276938, -1129, 892, -1098, 882, 0.32, 'St Sarkis|Sargis'],
  ['Saint Hovhannes', 'Սուրբ Հովհաննես', 48360256, -994, -54, -970, -38, 0.29, 'St Hovhannes|Kond church'],
  ['Blue Mosque', 'Կապույտ մզկիթ', 235841246, -807, 737, -804, 786, 0.206, 'Mosque'],
  ['Tufenkian', 'Թուֆենկյան', 224539908, 99, 904, 114, 923, 0.31, 'Tufenkian Historic Yerevan Hotel'],
  ['The Alexander', 'Ալեքսանդր հյուրանոց', 475896782, 38, 479, 11, 481, 0.36, 'Alexander Hotel'],
  [
    'Matenadaran',
    'Մատենադարան',
    20960090,
    479.95,
    -758.17,
    501.75,
    -781.6,
    0.392,
    'Mashtots Institute|Mashtots and Koryun|Մեսրոպ Մաշտոց և Կորյուն',
  ],
  [
    'City Hall',
    'Երևանի քաղաքապետարան',
    173661032,
    -884,
    1207,
    -908,
    1152,
    0.318,
    'Yerevan Municipality|Municipality',
  ],
  ['Pak Shuka', 'Փակ շուկա', 82550823, -881, 761, -909, 733, 0.285, 'Covered Market|Closed Market'],
  [
    'Saryan Museum',
    'Մարտիրոս Սարյանի տուն-թանգարան',
    48277828,
    -502.78,
    -230.67,
    -489,
    -214,
    0.207,
    'Martiros Saryan House Museum',
  ],
  [
    'Tumanyan Museum',
    'Թումանյանի տուն-թանգարան',
    82550786,
    -411,
    -289,
    -426,
    -306,
    0.37,
    'Hovhannes Tumanyan House Museum',
  ],
  [
    'Presidential Residence',
    'Նախագահի նստավայր',
    82683517,
    -677,
    -748,
    -667,
    -790,
    0.229,
    'Presidential Palace|Baghramyan 26',
  ],
  ...[
    ...boulevardSites,
    ...mashtotsSites,
    ...upperSites,
    ...aramSites,
    ...crossSites,
    ...southSites,
    ...westSites,
    ...eastSites,
    ...centreSites,
    ...museumSites,
    ...kocharSites,
    ...riverSites,
  ].map((q) => [q.name, q.hy, q.id, q.u, q.v, q.tx ?? q.x, q.tz ?? q.z, q.pitch, q.aliases]),
].map(([name, hy, id, x, z, tx, tz, pitch, aliases]) => ({
  name,
  hy,
  id,
  x,
  z,
  tx,
  tz,
  pitch,
  aliases: aliases.split('|'),
}))

export const civicIds = new Set([
  ai9ID,
  albaId,
  hayatId,
  ...charentsHeights.keys(),
  ...hanraHeights.keys(),
  myHotelId,
  ...moskovyanHeights.keys(),
  sarianMuseumId,
  sarianPostId,
  ...pushkinHeights.keys(),
  ...teryanHeights.keys(),
  ...hillHeights.keys(),
  ...kozernHeights.keys(),
  ...narHeights.keys(),
  ...koghHeights.keys(),
  ...railHeights.keys(),
  ...diningHeights.keys(),
  ...printHeights.keys(),
  ...civic.map((q) => q.id),
  terminalId,
  rotundaId,
  upperId,
  medicalId,
  reginehId,
  ivyId,
  alexId,
  ...riverWings,
  plazaTower,
  artWings,
  1360447669,
  473074147, // low historic fronts within the hotel and Piazza Grande
  430091917,
  430091918,
  499446662, // Aragast and the waterside pavilion
  404833499,
  751928462,
  235841247,
  33045820,
  260281399,
  32804173,
  ...eastChurches.map((q) => q.id),
  ...drawnByHand,
])

export function civicPins(east, south) {
  return civic.map(({ name, hy, x, z, tx, tz, pitch, aliases, id }) => {
    const v = { x: x + east, z: z + south, yaw: Math.atan2(tx - x, z - tz), pitch, visit: true }
    if (id === zoravorId) return churchWalk
    if (id === churchId) {
      v.yaw = church.angle
      return { name, hy, id, aliases, x: v.x, z: v.z, curb: church.world(0, 25.08), walk: [v] }
    }
    const gate =
      id === 235841246
        ? [
            [-833.8, 707.8],
            [-828.6, 712.8],
            [-824, 717],
            [-814, 719],
          ].map(([u, w]) => ({ x: east + u, z: south + w }))
        : []
    return { name, hy, id, aliases, x: v.x, z: v.z, walk: [...gate, v] }
  })
}

export function reserve(x, z) {
  if (
    (x > 145 && x < 225 && z > 550 && z < 618) ||
    campusClear(x,z) ||
    ringReserve(x, z) ||
    charentsReserve(x, z) ||
    nalReserve(x, z) ||
    Math.hypot(x - 49.28, z - 105.04) < 7.5 ||
    inLane18(x, z) ||
    onTeryanCourt(x, z) ||
    pushkinClear(x, z) ||
    papClear(x, z) ||
    schoolYard(x, z) ||
    westReserve(x, z) ||
    mosReserve(x, z) ||
    reserveMoskovyan(x, z) ||
    reserveSaryan(x, z) ||
    observatoryClear(x, z) ||
    narReserve(x, z) ||
    reservedKogh(x, z) ||
    trackReserve(x - 6000, z + 3000) ||
    (x > -880 && x < -733 && z > -617 && z < -314) ||
    hillsideClear(x, z) ||
    kozernClear(x, z) ||
    diningClear(x, z) ||
    sightReserve(x, z)
  )
    return true
  if (westOpen(x, z) || clearFront(x, z) || printingCourt(x, z)) return true
  if (z > -23 && z < 16 && Math.abs(x - 1593 + 0.31 * (z + 15)) < 7) return true
  if (Math.abs(x - 1331) < 6 && Math.abs(z - 554) < 3.6) return true
  if (Math.abs(x - 1214) < 7 && Math.abs(z + 656) < 4) return true
  if (x > 985 && x < 1614 && Math.abs(z + 103 + 0.102 * (x - 1022)) < (x < 1057 || x > 1530 ? 22 : 6))
    return true
  if (Math.abs(x + 2055) < 45 && Math.abs(z - 1413) < 46) return true
  return (
    (Math.abs(x + 486 + 0.16 * (z + 598)) < 34 && z > -726 && z < -593) ||
    (x > 111 && x < 194 && z > 317 && z < 405) ||
    reservedChurch(x, z) ||
    kocharClear(x, z) ||
    (x > 311 && x < 369 && z > 51 && z < 99) ||
    (Math.abs(x + 1118) < 16 && Math.abs(z - 886) < 12) ||
    (Math.abs(x - 109) < 11 && Math.abs(z - 912) < 12) ||
    (Math.abs(x + 900) < 51 && Math.abs(z - 1178) < 34) ||
    (Math.abs(x + 898) < 25 && Math.abs(z - 749) < 23) ||
    (Math.abs(x + 497) < 14 && Math.abs(z + 224) < 14) ||
    (Math.abs(x + 415) < 12 && Math.abs(z + 296) < 14) ||
    (Math.abs(x + 668) < 16 && Math.abs(z + 787) < 39) ||
    (Math.abs(x + 803) < 18 && z > 729 && z < 793) ||
    (Math.abs(x - 486) < 32 && Math.abs(z + 760) < 25) ||
    inStonePark(x - 6000, z + 3000) ||
    inMarket(x - 6000, z + 3000) ||
    reservedYard(x - 6000, z + 3000) ||
    inShahumyan({ x: x - 6000, z: z + 3000 }) ||
    metroClear(x, z) ||
    cutClear(x - 6000, z + 3000) ||
    gorgeClear(x, z) ||
    museumClear(x, z) ||
    centreClear(x, z) ||
    eastClear(x, z) ||
    westClear(x, z) ||
    stationClear(x, z) ||
    crossClear(x, z) ||
    aramClear(x, z) ||
    upperClear(x, z) ||
    mashtotsClear(x, z) ||
    outsideWindows(x, z) ||
    (x < 0 && z < -300 && houseViews.some(([, , , a, b]) => Math.abs(x - a) < 4 && Math.abs(z - b) < 4)) ||
    civic.some((q) => Math.abs(q.x - x) < 5 && Math.abs(q.z - z) < 5)
  )
}

export const gardenTrees = [
  [-427.16, 467.98, 7.47, 1], // pavement tree between Koghbatsi 43 and 45
  // Mature crowns between the two rear houses and the Koghbatsi lane.
  [-477.03, 459.1, 6.75, 1],
  [-464.60, 446.32, 8.05, 1],
  [-452.31, 432.09, 5.81, 1],
  [-445.41, 431.86, 7.12, 1],
  [-462.81, 472.77, 6.17, 1],
  [-463.67, 466.97, 7.83, 1],
  ...marketTrees,
  ...demirchyanTrees,
  ...squareTrees,
  ...extraTrees,
  ...mosTrees,
  ...papTrees,
  ...planted76,
  ...ringTrees,
  ...charentsPlanting,
  ...westPlanting,
  ...rustaveliTrees,
]
for (const [u, v, h, kind] of laneTrees) {
  const p = lane18.world(u, v)
  gardenTrees.push([p.x + 6000, p.z - 3000, h, kind])
}
for (const [u, v, h] of [
  [-13, 9, 9],
  [-15, 8.9, 14],
  [-17, 7.6, 9],
  [-12.2, 39, 8.5],
  [11.92, 10.4, 12.2],
  [13.2, 16.9, 8.3],
  [14.3, 23, 10],
  [13.54, 33, 14],
  [14.95, 37, 11.2],
  [-20.2, 37.8, 10],
]) {
  const p = chamber.world(u, v)
  gardenTrees.push([p.x + 6000, p.z - 3000, h, 1])
}
for (const side of [-1, 1]) {
  for (const [dx, z, h, kind] of [
    [8.46, 3.19, 9.37, 1],
    [6.97, 18.5, 10.21, 2],
    [7.13, 25.4, 7.87, 1],
    [5.14, 6.53, 2.37, 3],
    [4.47, 7.81, 1.87, 3],
    [3.63, 8.2, 1.62, 3],
  ]) {
    const p = telescope.world(dx * side, z)
    gardenTrees.push([p.x + 6000, p.z - 3000, h + side * 0.25, kind])
  }
}
for (const [x, z, h, kind = 1] of [
  [-10.3, 10, 11.67],
  [-9.2, 16, 8.57],
  [-9, 23, 9.23],
  [9.3, -19, 10.51],
  [9.9, -8, 12.39],
  [10, 1.9, 9.76],
  [12.8, 10, 10.55],
  [13.1, 22, 8.75],
  [-12.45, -6.33, 14.36, 2],
  [-16, 5.6, 11.32],
  [19.76, 15.17, 9.87],
]) {
  const p = zoravor.world(x, z)
  gardenTrees.push([p.x + 6000, p.z - 3000, h, kind])
}
for (const side of [-1, 1]) {
  for (const [x, z, h] of [
    [10.43, 26.48, 6.4],
    [8.87, 35.46, 7.68],
    [9.81, 43.61, 5.16],
    [20.34, 7.21, 8.18],
  ]) {
    const p = terminal.world(x * side, z)
    gardenTrees.push([p.x + 6000, p.z - 3000, h, 2])
  }
}
for (const side of [-1, 1]) {
  for (let j = 0; j < 7; j++) {
    const x = side * (15 + j * 0.75),
      z = 25 + j * 13
    gardenTrees.push([
      -486 - 0.98761 * x + 0.15694 * z,
      -598 - 0.15694 * x - 0.98761 * z,
      13.5 - 1.1 * j + Math.sin(j) * 2,
    ])
  }
  // Pointed thujas close to each other, outside the lamps.
  for (let j = 0; j < 64; j++) {
    const p = church.world(side * 11.05, 30.6 + j * 2.25)
    gardenTrees.push([p.x + 6000, p.z - 3000, 4.5 + Math.sin(j * 5.67) * 0.45 + Math.sin(j * 0.31) * 0.35, 8])
  }
  for (let j = 0; j < 5; j++) gardenTrees.push([-803.5 + side * 12.61, 776.4 - 8 * j, 4.19 + j * 0.61])
}

// Preserve the north-west entry along the mapped footpath at Mashtots.
// Trim the ends of the covered galleries in both collision and rendering.
export function mosquePassage(id, pts, east, south) {
  if (id === 235841247) return pts.slice(0, 2).concat([{ x: east - 827, z: south + 718.2 }], pts.slice(4))
  if (id === 33045820) return [{ x: east - 823.1, z: south + 713 }, ...pts.slice(1)]
  return pts
}

const approaches = [
  ...stairs,
  mashtotsSteps,
  ...upperSteps,
  seating,
  ...schoolStairs,
  ...crossSteps,
  ...southSteps,
  ...printSteps,
  ...eastSteps,
  [-679.45, 1309, 1.01, 43.82, 2.094, 0, 1.158, 7, 0.436],
  // local centre, rotation, width, lead-in, base, top, count, tread depth
  [-486, -598, -2.984, 22.1, 13.13, -1.48, 4.1, 32, 0.43, 0.84, 10],
  cinemaSteps,
  [-1106.2, 882.5, 1.45, 11.26, 0, 0, 0.44, 3, 0.38],
  [112, 922, -2.847, 9.64, 2.89, 0, 0.64, 4, 0.38],
].map(([x, z, angle, width, start, base, top, n, depth, u = 0, from = 0]) => {
  const site = frame(x - 6000, z + 3000, angle)
  return { site, width, start, base, top, n, depth, u, from, y: elevation(site.origin.x, site.origin.z) }
})
export function approachHeight(x, z) {
  if (schoolLanding(x, z)) return elevation(school.origin.x, school.origin.z) + 1.72
  const height = courtHeight(x, z)
  if (height != null) return height + elevation(court.origin.x, court.origin.z)
  for (const { site, width, start, base, top, n, depth, u, from, y } of approaches) {
    if (Math.abs(x - site.origin.x) > 36 || Math.abs(z - site.origin.z) > 36) continue
    const p = site.local(x, z),
      index = Math.max(0, Math.floor((p.z - start) / depth))
    if (index < n && p.z >= from && Math.abs(p.x - u) < width / 2) return y + top - (index * (top - base)) / n
  }
  return -Infinity
}

// Pick curbside bays near the sights. Check the whole car against buildings,
// crossings, junctions, other parked vehicles and the walking viewpoints.
export function civicParking(net, pins) {
  const slots = []
  for (const pin of pins.filter((p) => p.id)) {
    const approach = pin.walk[0],
      road = net.nearest(approach.x, approach.z, true)
    if (road.d > 95) continue
    const ordered = net
      .near(road.x, road.z)
      .filter(
        (e) =>
          e.street.w >= 9 &&
          e.street.marking?.right !== -1 &&
          e.length >= 16 &&
          e.street.en === road.edge.street.en,
      )
      .sort((a, b) => Math.hypot(a.a.x - road.x, a.a.z - road.z) - Math.hypot(b.a.x - road.x, b.a.z - road.z))
    let count = 0
    for (const e of ordered) {
      for (let t = 8; t < e.length - 7; t += 7.4) {
        const d = e.street.w * 0.5 - 0.89
        const x = e.a.x + e.nx * t - e.nz * d,
          z = e.a.z + e.nz * t + e.nx * d
        const distance = Math.hypot(x - road.x, z - road.z)
        if (distance > 55 || distance < 7 || slots.some((q) => Math.hypot(q.x - x, q.z - z) < 6.3)) continue
        if (pins.some((q) => Math.hypot(q.x - x, q.z - z) < 8)) continue
        if (
          net
            .fixtures(Math.floor(x / 144), Math.floor(z / 144))
            .some((q) => Math.hypot(q.x - x, q.z - z) < (q.kind === 'crossing' ? 6 : 2.75))
        )
          continue
        if (
          [-2.1, 0, 2.1].some((k) => {
            const u = x + k * e.nx,
              v = z + k * e.nz
            return net.contact(u, v, 1.25) || net.solid(u, v) || net.nearest(u, v).d < 3.16
          })
        )
          continue
        slots.push({ x, z, angle: Math.atan2(e.nx, e.nz) })
        if (++count >= 2) break
      }
      if (count >= 2) break
    }
  }
  return slots
}
