import { buildingEight, annex, serviceWing } from './ysuFront.js'
import { school, schoolRoof, medicalEntry, facultySign, tower, headHouse } from './campusFronts.js'
import { sosId } from './kingPapPlan.js'
import { academyId } from './academyPlan.js'
import { bankId } from './evocaPlan.js'
import { evocaExterior } from './evocaFront.js'
import { surveyedRoof } from './roofSurvey.js'
import { openWall } from './footwayCut.js'
import { vineWall, courtyardFace } from './vineCourtWalls.js'
import { footwayInterior } from './footwayWalls.js'
import { hospitalUpper } from './abovyanHospitals.js'
import { squareHospital } from './centralHeights.js'
import { adminUpper } from './medicalCourt.js'
import { administration } from './medicalPlan.js'
import { mashtotsUpper } from './prospectFronts.js'
import { watchStoreys } from './nalbandyanCourt.js'
import { dressWall, frontDepth, readWall, stoneFrame, trimTone } from './frontDepth.js'
import { recessedCorner } from './charentsFronts.js'
import { openBuzand } from './buzandFronts.js'
import { lavashUpper } from './tumanyanWalk.js'
import { lettersHouse, gardenSigns as lanSigns } from './lettersGarden.js'
import { officeId, cellarId } from './moskovyanGardens.js'
import { shadeId, shadeSide } from './abovyanWalk.js'
import { parkAddress, parkLabels } from './abovyanPark.js'
import { serviceId, serviceLabels } from './moskovyanCourts.js'
import { washId, washLabels } from './saryanWash.js'
import { bakeryLabels, pastryArt } from './ringo.js'
import { cornerSigns } from './abovyanCorners.js'
import { yardFacade, studyFace } from './yardFronts.js'
import { sideStudy, passageSide } from './passageSides.js'
import { passageWall } from './passageFront.js'
import { pavilion } from './pavilions.js'
import { aramEdges, aramElevation } from './aramStreet.js'
import { historicFronts, historicElevation } from './historicFronts.js'
import { bookstoreWings, tumanyanFace } from './tumanyanFronts.js'
import { roofFloorGeometry } from './roofFloors.js'
import { southwestSigns } from './southwestPlan.js'
import { southwestWall } from './southwestWalls.js'
import { terraceRoofs } from './terraceRoofs.js'
import { shopBay, streetExtras, archedDress } from './shopPlan.js'
import { downtownWall } from './downtownWalls.js'
import { bannerArt } from './squareMuseum.js'
import { downtownSigns } from './downtownPlan.js'
import { coreWall } from './coreWalls.js'
import { aygestanWall } from './aygestanWalls.js'
import { gardenSigns } from './aygestanPlan.js'
import { noragyughWall } from './noragyughWalls.js'
import { isakovSigns } from './noragyughPlan.js'
import { plazaWall } from './plazaWalls.js'
import { plazaSigns } from './plazaPlan.js'
import { southeastSigns } from './southPlan.js'
import { southeastWall } from './southWalls.js'
import { campusWall } from './campusWalls.js'
import { campusSigns } from './campusPlan.js'
import { avenueWall } from './prospectWalls.js'
import { avenueSigns } from './prospectPlan.js'
import { cascadeWall } from './cascadeWalls.js'
import { hillTitles } from './cascadePlots.js'
import { drawEntries, wallEntries } from './entrances.js'
import { rustaveliHouse, rustaveliFace } from './rustaveliHomes.js'
import { saryanEnd } from './amiryanUpper.js'
import { mashtotsCorner } from './amiryanWest.js'
import { kingHouse, kingFace } from './kingPapHomes.js'
import { paronyanHouse, paronyanFace } from './paronyanHomes.js'
import { mosHouse, mosFace } from './moskovyanHomes.js'
import { nalHouse, nalFace } from './nalbandyanHomes.js'
import { hillsideHouse, hillsideFace } from './demirchyanHomes.js'
import { isahakyanHouse, isahakyanFace } from './isahakyanHomes.js'
import { tamanyanFace, tamanyanHomes } from './tamanyanHomes.js'
import { marketHomes, marketGarages, rollingDoors } from './marketHomes.js'
import { buildObservatory } from './observatory.js'
import { yardLabels, courtFront, courtHome, courtTitles, drawCoffeeMenu, isCoffeeMenu } from './courtHomes.js'
import { saryanHomes } from './saryanHomes.js'
import { pushkinHomes } from './pushkinHomes.js'
import { teryanHomes } from './teryanHomes.js'
import { rooftop } from './roofscape.js'
import { balconyLife, condenser, enclosed } from './livedIn.js'
import { koghHouse, koghFace } from './koghHomes.js'
import { gateHomes } from './gateHomes.js'
import { printHouse } from './southernBlocks.js'
import { ridgeHouse } from './norkHomes.js'
import { compound, yardFace, sheetRoof } from './noragyugh.js'
import { innerHouse } from './innerHomes.js'
import { kocharFace, kocharHouse } from './kocharHomes.js'
import { gorgeFace, gorgeHouse } from './cliffHomes.js'
import { museumHouse, museumFace } from './museumHomes.js'
import { centreHouse, centreFace } from './centreHomes.js'
import { easternHouse, easternFace } from './eastHomes.js'
import { westHouse, westFace } from './kondHomes.js'
import { southernHouse, southFace } from './southHomes.js'
import { crossFace, crossHomes } from './crossroadsPlan.js'
import { aramFace, aramHomes } from './aramPlan.js'
import { upperHomes, upperFace } from './upperPlan.js'
import { mashtotsHouses, mashtotsFace } from './mashtotsPlan.js'
import { baghramyanHouses, houseFace } from './baghramyanPlan.js'
import { oldTown, streetFace, fascia, customStores } from './oldTownPlan.js'
import { historicFront } from './oldTownFacades.js'
import * as T from 'three'
import { streets, east, south } from './streets.js'
import { elevation } from './elevation.js'
import { paint, std } from './engine.js'
import { drawInnerCourts } from './innerCourts.js'
import { baghramyanStudy, baghramyanWall } from './baghramyanBlocks.js'
import { komitasWall, komitasFace, komitasSigns } from './komitas.js'
import { Stone, masonry } from './stonework.js'

// A neighbourhood influences the fallback materials, never the address.
// Explicit OSM materials, levels and roof shapes take precedence.
const pink = [0xffe7d6, 0xe5c8ba, 0xf0c8ab, 0xf2ddcf, 0xefaf8e, 0xecc5b5]
const cream = [0xf7e1cc, 0xfbebe0, 0xcfb69f, 0xc9bdb7, 0xe0bba1, 0xf6dcc1]
const old = [0xceac93, 0xc4997e, 0xb89f8a, 0x82716a, 0xb98c77]
const roofColors = [0x985545, 0x80716a, 0x815340, 0x746b64, 0x697068, 0x8c7765]
const ink = [0x412e27, 0x51352a, 0x43585a, 0x3f3a38, 0x423330]
const houses = new Set(['house', 'detached', 'semidetached_house', 'terrace'])
const business = new Set(['commercial', 'retail', 'shop', 'restaurant', 'office', 'hotel'])
const garages = new Set(['garages', 'garage', 'service', 'kiosk'])
const civic = new Set([
  'government',
  'government_office',
  'school',
  'university',
  'hospital',
  'museum',
  'civic',
])
const local = (x, z) => ({ x, z })
const pick = (palette, n) => palette[n % palette.length]

export function character(b) {
  const { id, profile: p, h, pts } = b
  const historic = historicFronts.get(id)
  const name = p.en || p.hy
  const kond = /Kond|Կոնդ|Kozern/i.test(name) || (/Paronyan|Dzorap/i.test(name) && h < 9)
  const pushkin = /Pushkin|Պուշկին/i.test(name)
  const moskovyan = /Moskovyan|Մոսկովյան/i.test(name)
  const wine = /Saryan|Սարյան/i.test(name)
  const merchants = /Abovyan|Hanrapetutyan|Aram Street|Buzand/i.test(name)
  const concrete = /Koryun|Khanjyan|Charents|Isahakyan|Sayat.Nova/i.test(name) && h > 19
  const boulevard = /Baghramyan|Mashtots|Sayat.Nova|Moskovyan|Amiryan|Isahakyan/i.test(name)
  const central = /Abovyan|Pushkin|Aram Street|Buzand|Hanrapetutyan|Nalbandyan|Tumanyan|Saryan|Teryan/i.test(
    name,
  )
  const use = p.use
  const small = (kond && h <= 11) || houses.has(use) || (!garages.has(use) && use === 'yes' && h < 8.5)
  const util = garages.has(use) || use === 'industrial'
  const shop = business.has(use)
  const formal = civic.has(use)
  const court = courtHome(id, p, h)
  const yard = compound(id, p, h) || ridgeHouse(id, p, h) || printHouse(id, p, h)
  const inside = innerHouse(id, p, h)
  const kocharBlock = kocharHouse(id, p, h)
  const row = !p.cascade && gateHomes.get(id)
  const laneDesign = row && {
    ...row,
    id,
    floors: p.floors || Math.max(1, Math.round(h / 3.4)),
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : row.offset,
  }
  const riverBlock = gorgeHouse(id, p, h)
  const artsBlock = museumHouse(id, p, h)
  const centralBlock = centreHouse(id, p, h)
  const eastern = easternHouse(id, p, h)
  const hillside = hillsideHouse(b)
  const nalbandyan = nalHouse(b)
  const mos = mosHouse(b)
  const paronyan = paronyanHouse(b)
  const king = kingHouse(b)
  const rustaveli = rustaveliHouse(b)
  const plan = rustaveli || king || paronyan || mos || nalbandyan || hillside || isahakyanHouse(b)
  const kogh = koghHouse(
    id,
    p,
    h,
    teryanHomes.get(id) || pushkinHomes.get(id) || saryanHomes.get(id) || marketHomes.get(id),
  )
  const west = westHouse(id, p, h, pts)
  const southern = southernHouse(id, p, h)
  const nar = yard?.district === 'n' || yard?.district === 'v' ? yard : null
  const design =
    p.southwest ||
    p.downtown ||
    p.core ||
    p.aygestan ||
    p.noragyugh ||
    p.plaza ||
    p.southeast ||
    p.campus ||
    p.prospect ||
    p.cascade ||
    plan ||
    tamanyanHomes.get(id) ||
    nar ||
    kogh ||
    laneDesign ||
    oldTown.get(id) ||
    baghramyanHouses.get(id) ||
    mashtotsHouses.get(id) ||
    upperHomes.get(id) ||
    aramHomes.get(id) ||
    crossHomes.get(id) ||
    southern ||
    west ||
    eastern ||
    centralBlock ||
    artsBlock ||
    riverBlock ||
    kocharBlock ||
    inside ||
    yard ||
    court
  const floors = design?.floors || p.floors || Math.max(1, Math.round(h / (formal ? 4 : 3.36)))
  const warm =
    p.material === 'tuff' ||
    p.material === 'brick' ||
    (!p.material &&
      !moskovyan &&
      !concrete &&
      !kond &&
      (central ? id % 4 !== 1 : boulevard ? id % 3 === 0 : id % 2 === 0))
  const palette = kond && small ? old : warm ? pink : cream
  const tint =
    p.material === 'metal'
      ? 0x8b9290
      : p.material === 'brick'
        ? 0xbd805f
        : p.material === 'wood'
          ? 0xad7958
          : p.material === 'plaster'
            ? 0xf3ead9
            : !p.material && pushkin
              ? pick([0xab756a, 0xd5a58d, 0xcd9a82, 0xb58e81], id)
              : !p.material && moskovyan
                ? pick([0xedbf99, 0xf3d2a2, 0xd7a57e], id)
                : !p.material && wine
                  ? pick([0xdcab8b, 0xf4baa2, 0xe3c6b6], id)
                  : !p.material && concrete
                    ? 0xbfbfba
                    : pick(palette, (id * 31 + pts.length) % 157)
  const roof = p.roof || (small && !util && id % 5 !== 0 ? (id % 3 ? 'hipped' : 'gabled') : 'flat')
  return {
    nar,
    cascade: p.cascade,
    prospect:
      p.southwest ||
      p.downtown ||
      p.core ||
      p.aygestan ||
      p.noragyugh ||
      p.plaza ||
      p.southeast ||
      p.campus ||
      p.prospect,
    plan,
    rustaveli,
    king,
    paronyan,
    mos,
    nalbandyan,
    hillside,
    kogh,
    laneDesign,
    southern,
    west,
    eastern,
    centralBlock,
    artsBlock,
    riverBlock,
    kocharBlock,
    inside,
    yard: design === yard ? yard : null,
    court:
      design === court || ((p.southwest || p.downtown) && court?.plate != null && p.downtown?.kind !== 'amar')
        ? court
        : null,
    floors,
    historic,
    tint:
      marketGarages.get(id) ??
      (historic && (p.wallColor ?? historic.wall)) ??
      plan?.wall ??
      p.wallColor ??
      design?.wall ??
      tint,
    warm: design && !court ? false : warm,
    roof: laneDesign?.roof && !p.roof ? 'hipped' : roof,
    small,
    util: court ? court.util : util,
    formal,
    shop: court ? court.usage === 'shop' : shop,
    central,
    boulevard,
    kond,
    pushkin,
    moskovyan,
    wine,
    merchants,
    concrete,
  }
}

// One shared atlas combines street plates and recurring numbers. All text
// comes from the same address records used by the navigator.
let shared
function materials() {
  if (shared) return shared
  const rows = new Map(),
    numbers = new Map()
  for (const { profile: p } of streets.blocks) {
    if (!p?.number || !p.door) continue
    const street = p.hy || p.en
    if (street && !rows.has(street)) rows.set(street, rows.size)
    if (!numbers.has(p.number)) numbers.set(p.number, numbers.size)
  }
  const width = 2048,
    header = Math.ceil(rows.size / 8) * 32
  const signStart = header + Math.ceil(numbers.size / 32) * 46
  const titles = [
    ...fascia,
    ...courtTitles,
    ...hillTitles,
    ...avenueSigns,
    ...campusSigns,
    ...southeastSigns,
    ...plazaSigns,
    ...isakovSigns,
    ...gardenSigns,
    ...downtownSigns,
    ...southwestSigns,
    ...komitasSigns,
  ]
  const height = signStart + Math.ceil(titles.length / 4) * 86
  const atlas = paint(width, height, (c) => {
    c.fillStyle = '#123a59'
    c.fillRect(0, 0, width, height)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#fff5e0'
    c.strokeStyle = '#f5e3b7'
    c.lineWidth = 1.4
    c.font = '700 19px "Noto Sans Armenian", sans-serif'
    for (const [title, i] of rows) {
      const x = (i % 8) * 256,
        y = 32 * Math.floor(i / 8)
      c.strokeRect(x + 3, y + 3, 250, 26)
      c.fillText(title, x + 128, y + 16, 241)
    }
    c.font = 'bold 33px "Noto Sans Armenian", sans-serif'
    for (const [num, i] of numbers) {
      const x = (i % 32) * 64,
        y = header + 46 * Math.floor(i / 32)
      c.strokeRect(x + 2, y + 2, 60, 42)
      c.fillText(num, x + 32, y + 24, 55)
    }
    for (const [i, [title, bg, fg]] of titles.entries()) {
      const x = (i % 4) * 512,
        y = signStart + Math.floor(i / 4) * 86
      c.fillStyle = bg
      c.fillRect(x, y, 512, 86)
      if (i - fascia.length === yardLabels.ringo || i - fascia.length === yardLabels.ringoMenu) {
        pastryArt(c, x, y, i - fascia.length === yardLabels.ringoMenu)
        continue
      }
      c.fillStyle = fg
      c.font = i === 0 ? 'bold 68px Georgia' : 'bold 48px "Noto Sans Armenian",sans-serif'
      const letter =
        i -
        (titles.length -
          avenueSigns.length -
          campusSigns.length -
          southeastSigns.length -
          plazaSigns.length -
          isakovSigns.length -
          gardenSigns.length -
          downtownSigns.length -
          southwestSigns.length -
          komitasSigns.length)
      if (title === 'Mov') c.font = 'italic bold 68px Georgia'
      if (letter >= 0 && letter <= 8) c.font = 'bold 65px Georgia'
      if (i - fascia.length === yardLabels.clinicID) {
        c.save()
        c.translate(x + 256, y + 42)
        c.scale(4.4, 1)
        c.font = 'bold 78px Georgia'
        c.fillText(title, 0, 0, 106)
        c.restore()
      } else if (title === 'vélla') {
        c.save()
        c.translate(x+256,y+42)
        c.scale(2.47,1)
        c.font = 'bold 79px Georgia'
        c.fillText(title,0,0,196)
        c.restore()
      } else if (title === southwestSigns[5][0]) {
        // Tall painted poster on the end of the Isakov blocks.
        c.save()
        c.translate(x + 256, y)
        c.scale(5.5, 1)
        c.fillStyle = '#47672b'
        c.beginPath()
        c.ellipse(10, 17, 14, 5, -0.6, 0, 2 * Math.PI)
        c.fill()
        for (let j = 0; j < 2; j++) {
          c.fillStyle = j ? '#ffa537' : '#dd6632'
          c.beginPath()
          c.ellipse(j ? 9 : -8, 39, 15, 20, j ? 0.34 : -0.38, 0, Math.PI * 2)
          c.fill()
        }
        c.fillStyle = '#fff3c3'
        c.font = 'bold 13px "Noto Sans Armenian",sans-serif'
        c.fillText(title, 0, 72, 76)
        c.restore()
      } else if (title === downtownSigns[4][0] || title === downtownSigns[5][0]) {
        bannerArt(c, x, y, title === downtownSigns[5][0])
      } else if (title === isakovSigns[4][0]) {
        const [hy, en] = title.split('●')
        c.font = 'bold 55px "Noto Sans Armenian",sans-serif'
        c.fillText(hy.trim(), x + 111, y + 45, 187)
        c.fillText(en.trim(), x + 401, y + 45, 182)
        c.fillStyle = '#d4a33e'
        c.beginPath()
        c.arc(x + 256, y + 43, 40, 0, 2 * Math.PI)
        c.fill()
        c.fillStyle = bg
        c.font = 'bold 37px Georgia'
        c.fillText('M', x + 256, y + 46)
      } else c.fillText(title, x + 256, y + 44, letter === 0 ? 152 : 477)
      if (isCoffeeMenu(i - fascia.length)) drawCoffeeMenu(c, x, y)
    }
  })
  const retailers = new Map()
  for (const line of streets.data.shops.concat(streetExtras)) {
    const [id, u, v, nx, nz, w] = shopBay(line)
    // These shops have their own window geometry. Reserving the same bays
    // for generic shops would leave an empty stone panel under each sign.
    if (id === 532973770 || id === 464941052 || archedDress(id, line[8])) continue
    if (!retailers.has(id)) retailers.set(id, [])
    retailers.get(id).push({ x: east + u / 10, z: south + v / 10, nx, nz, w, x0: line[12], z0: line[13] })
  }
  shared = {
    stone: masonry(),
    signStart,
    komitasStart: titles.length - komitasSigns.length,
    signs: std(0xffffff, { map: atlas, side: T.DoubleSide }),
    rows,
    numbers,
    header,
    width,
    height,
    retailers,
  }
  return shared
}

export function homes(group, trim) {
  const { stone, signStart, komitasStart, signs, rows, numbers, header, width, height, retailers } =
    materials()
  const b = new Stone(stone, true, 0, local, true),
    pos = [],
    uv = []
  function plaque(f, x, y, w, h, u, v, dx, dy, depth = 0.217) {
    for (const j of [0, 1, 2, 0, 2, 3]) {
      const right = j === 1 || j === 2,
        top = j >= 2
      const [X, Z] = f.point(x + (right ? 0.5 : -0.5) * w, depth)
      pos.push(X, y + (top ? 0.5 : -0.5) * h, Z)
      uv.push((u + (right ? dx - 1 : 1)) / width, 1 - (v + (top ? 1 : dy - 1)) / height)
    }
  }
  const yardLabel = (f, label, x, y, l, h, d) => {
    const i = fascia.length + yardLabels[label]
    plaque(f, x, y, l, h, (i % 4) * 512, signStart + Math.floor(i / 4) * 86, 512, 86, d)
  }
  function roofline(building, style, top, triangles) {
    const { id, pts } = building
    if (id === 1278603831) return // shared roof with the Brusov wing
    if (id === 1556397989) return // Gallery lantern includes the stepped roof.
    if (id === squareHospital && building.upperWing) {
      if (building.earlierRoof) surveyedRoof(building.earlierRoof, pts[0], top, b.frame(0, 0))
      return hospitalUpper(b, building, top)
    }
    if (id === administration && building.upperWing) return adminUpper(b, building, top)
    if (building.upperWing) return mashtotsUpper(b, building.upperWing.pts, top)
    // The glass bank and the red restaurant fascia both meet flat roofs.
    // The yellow corner house keeps the traced ridge but it is barely
    // visible above the cornice from Tumanyan Street.
    if (id === 375365229 || id === 375365230) return
    if (id === 133142441 && building.earlierRoof) {
      const roof = building.earlierRoof.slice()
      roof[3] = roof[3].map((v, i) => (i % 3 === 1 ? v * 0.26 : v))
      return surveyedRoof(roof, pts[0], top, b.frame(0, 0))
    }
    if (building.roofSurvey) return surveyedRoof(building.roofSurvey, pts[0], top, b.frame(0, 0))
    if (building.earlierRoof) return surveyedRoof(building.earlierRoof, pts[0], top, b.frame(0, 0))
    if (building.watch) return watchStoreys(b, building.watch, top)
    if (id === 401842306) return // Flat roof above the glass showroom at Komitas 47.
    if (id === 1195288868) return // Low metal covering built from the street side.
    if (id === 173656559) return // Shallow double slope over the courtyard stair.
    if (id === sosId) return // Flat terrace below the theatre fly tower.
    if (id === 173656549) return // Hall roof built on the school elevation.
    if (id === 1373178222) return // Barrel cap on the glass stair.
    if (building.profile.roofLevel && roofFloorGeometry(building, style, top, b)) return
    if (style.historic?.motif === 'openCrown' || style.historic?.motif === 'round') return
    if (id === 330130545) return // Flat parapet behind the roof sign at Mashtots 18.
    // Roofs that cross the Tamanyan wings are built with the permanent garden.
    if (tamanyanHomes.get(id)?.cafes || (style.nalbandyan && style.nalbandyan.type !== 'row')) return
    if (style.prospect) {
      if (
        building.profile.noragyugh ||
        building.profile.aygestan ||
        building.profile.core ||
        building.profile.southwest ||
        building.profile.downtown
      ) {
        if (style.prospect.row) return terraceRoofs(building, style.prospect, top, triangles, b.frame(0, 0))
        if (style.prospect.shape !== 'flat')
          sheetRoof(building, style.prospect, top, triangles, b.frame(0, 0))
        return
      }
      if (style.prospect.roof != null && building.profile.roof !== 'flat') {
        return sheetRoof(
          building,
          {
            ...style.prospect,
            ridgeEdge: ['heritage', 'wing'].includes(style.prospect.kind)
              ? style.prospect.front
              : style.prospect.ridgeEdge,
            wall: style.tint,
            roof: building.profile.roofColor ?? style.prospect.roof,
          },
          top,
          triangles,
          b.frame(0, 0),
        )
      }
      if (style.floors > 2 && style.prospect.kind !== 'erebuni') {
        const add = (x, y, z, w, h, d, a, col) => trim.push([x, y, z, w, h, d, a, col])
        rooftop(pts, triangles, id, top, add, b.frame(0, 0))
      }
      return
    }
    if (style.cascade) {
      if (!building.profile.roof && style.cascade.roof != null)
        return sheetRoof(
          building,
          { ...style.cascade, wall: style.tint, roof: building.profile.roofColor ?? style.cascade.roof },
          top,
          triangles,
          b.frame(0, 0),
        )
      if (!building.profile.roof || building.profile.roof === 'flat') return
    }
    if (style.king && !style.king.roof) return
    if (style.paronyan && !style.paronyan.roof) return
    if (style.mos && (!style.mos.roof || style.mos.type === 'pushkin')) return
    const roofPlan = ['vineyard', 'slope', 'laneHouse'].includes(style.yard?.style)
      ? style.yard
      : style.west?.edges && style.west.style === 'lane' && style.west.area < 380
        ? style.west
        : null
    if (style.hillside?.material != null && style.hillside.roof === null) {
      const add = (x, y, z, w, h, d, a, col) => trim.push([x, y, z, w, h, d, a, col])
      rooftop(pts, triangles, id, top, add, b.frame(0, 0))
      return
    }
    if (!building.profile.roof) {
      if (style.plan?.roof)
        return sheetRoof(
          building,
          { material: 1, wall: style.plan.wall, roof: style.plan.roof },
          top,
          triangles,
          b.frame(0, 0),
        )
      if (roofPlan) return sheetRoof(building, roofPlan, top, triangles, b.frame(0, 0))
      if (
        !style.formal &&
        !style.util &&
        !style.shop &&
        style.floors <= 6 &&
        building.h < 22 &&
        ((style.small && pts.length > 4) || (style.floors >= 2 && id % 5 < 2))
      ) {
        return sheetRoof(
          building,
          {
            material: style.warm ? 0 : 1,
            wall: style.tint,
            roof:
              building.profile.roofColor ??
              pick([0x894635, 0x787c78, 0x75554e, 0x55636d, 0xa95b49, 0x887974, 0x9c9893], id),
          },
          top,
          triangles,
          b.frame(0, 0),
        )
      }
    }
    if (style.roof === 'flat' && !style.util && !style.formal && style.floors >= 2) {
      const add = (x, y, z, w, h, d, a, col) => trim.push([x, y, z, w, h, d, a, col])
      rooftop(pts, triangles, id, top, add, b.frame(0, 0))
    }
    if (style.roof === 'flat' || pts.length !== 4) return
    const sides = pts.map((p, i) => Math.hypot(p.x - pts[(i + 1) % 4].x, p.z - pts[(i + 1) % 4].z))
    const k = sides.indexOf(Math.max(...sides))
    if (
      Math.abs(sides[k] - sides[(k + 2) % 4]) > 2.3 ||
      Math.abs(sides[(k + 1) % 4] - sides[(k + 3) % 4]) > 2.3
    )
      return
    const a = pts.map((_, i) => pts[(k + i) % 4])
    const pitch = Math.min(2.55, sides[(k + 1) % 4] * 0.245)
    const base = a.map((p) => [p.x, top + 0.018, p.z])
    const t =
      style.roof === 'pyramidal'
        ? 0.5
        : style.roof === 'gabled'
          ? 0
          : Math.min(0.42, (pitch * 1.3) / sides[k])
    const ridge = (i, j, m) => [
      ((a[i].x + a[j].x) * (1 - m)) / 2 + ((a[(i + 2) % 4].x + a[(j + 2) % 4].x) * m) / 2,
      top + pitch,
      ((a[i].z + a[j].z) * (1 - m)) / 2 + ((a[(i + 2) % 4].z + a[(j + 2) % 4].z) * m) / 2,
    ]
    const l = ridge(0, 3, t),
      r = ridge(1, 2, t)
    const frame = b.frame(0, 0),
      paint = style.plan?.roof ?? building.profile.roofColor ?? style.laneDesign?.roof ?? pick(roofColors, id)
    for (const [i, j, m, n] of [
      [0, 1, r, l],
      [1, 2, r, r],
      [2, 3, l, r],
      [3, 0, l, l],
    ]) {
      const gable = i % 2 === 1 && t === 0
      frame.quad(
        [base[i], base[j], m, n],
        gable ? +!style.warm : style.west?.style === 'lane' ? 25 : 21,
        gable ? style.tint : paint,
        null,
        0.84,
      )
    }
  }
  function render(building, style, k, top) {
    const { id, pts, profile: p, h } = building
    const a = pts[k],
      d = pts[(k + 1) % pts.length]
    const left = [a.x, a.z],
      right = [d.x, d.z]
    const f = p.sign === 1 ? b.edge(left, right) : b.edge(right, left)
    if (id === 32804175) return lavashUpper(f, f.width, top)
    const w = f.width,
      primary =
        (style.rustaveli?.front ??
          style.hillside?.front ??
          tamanyanHomes.get(id)?.front ??
          style.yard?.front ??
          style.west?.front ??
          p.front) === k
    const {
      warm,
      tint,
      floors,
      small,
      util,
      formal,
      shop,
      boulevard,
      central,
      kond,
      moskovyan,
      pushkin,
      wine,
      merchants,
      concrete,
    } = style
    const ground = top - h,
      ya = elevation(a.x, a.z),
      yd = elevation(d.x, d.z)
    const step = h / floors
    const shops = (retailers.get(id) || []).filter(
      (q) =>
        (q.x0 == null ||
          (Math.round((pts[0].x - east) * 10) === q.x0 && Math.round((pts[0].z - south) * 10) === q.z0)) &&
        q.nx * f.sin + q.nz * f.cos > 0.97 &&
        Math.abs((q.x - f.X) * f.sin + (q.z - f.Z) * f.cos) < 0.7,
    )
    const occupied = (x, r) =>
      shops.some((q) => Math.abs((q.x - f.X) * f.cos - (q.z - f.Z) * f.sin - x) < q.w / 2 + r)
    const side = primary || (!kond && w > 6 && (moskovyan || pushkin || wine || merchants || boulevard))
    const cornice = pushkin ? 0x503b34 : moskovyan ? 0xe5c096 : wine ? 0x816151 : 0xbd9879
    const lane =
      style.laneDesign?.style === 'ironGate' ||
      style.west?.style === 'lane' ||
      ['vineyard', 'slope', 'laneHouse'].includes(style.yard?.style)
    b.kind = ['vineyard', 'slope', 'laneHouse'].includes(style.yard?.style)
      ? style.yard.material
      : lane
        ? p.material === 'brick'
          ? 23
          : [22, 22, 24, 23, 22, 24][id % 6]
        : warm
          ? 0
          : 1
    if (style.king) b.kind = 1
    if (style.paronyan) b.kind = style.paronyan.type === 'yard' ? 22 : 1
    if (style.mos) b.kind = 1
    if (style.nalbandyan) b.kind = style.nalbandyan.type === 'treasury' ? 22 : 1
    if (style.hillside?.gate) b.kind = style.hillside.material ?? (style.warm ? 0 : 22)
    if (style.court?.kind != null) b.kind = style.court.kind
    if (style.rustaveli) b.kind = style.rustaveli.material
    if (style.cascade) b.kind = style.cascade.material
    if (style.prospect) b.kind = style.prospect.material
    const tunnel = building.passageWalls?.get(k)
    if (tunnel) return passageWall(b, f, tunnel, tint, b.kind, top, Math.min(ya, yd))
    if (shadeId(id)) return shadeSide(id, k, f, w, top, (...args) => yardLabel(f, ...args))
    if (id === tower && k === 3) headHouse(f, top)
    if (id === buildingEight || id === annex || id === serviceWing)
      return yardFacade(building, k, f, w, ground, h, (x) => elevation(...f.point(x, 0)), occupied)
    if (id === school || id === medicalEntry) {
      facultySign(id, k, ground, (...args) => yardLabel(f, ...args))
      if (id === school) schoolRoof(building, k, f, w, h, ground)
      return yardFacade(building, k, f, w, ground, h, (x) => elevation(...f.point(x, 0)), occupied)
    }
    if (parkAddress(id)) {
      parkLabels(id, k, (...args) => yardLabel(f, ...args), ground)
      return yardFacade(building, k, f, w, ground, h, (x) => elevation(...f.point(x, 0)), occupied)
    }
    if (id === serviceId) {
      const grade = (x) => elevation(...f.point(x, 0))
      serviceLabels(k, (...args) => yardLabel(f, ...args), ground, h, grade)
      return yardFacade(building, k, f, w, ground, h, grade, occupied)
    }
    if (id === washId && k === 2) {
      washLabels((...args) => yardLabel(f, ...args), w)
      return yardFacade(building, k, f, w, ground, h, (x) => elevation(...f.point(x, 0)), occupied)
    }
    if (id === 217630847 && k === 4) return bookstoreWings(f, h, ground)
    if (vineWall(id, k)) return courtyardFace(building, k, f, w, top, (x) => elevation(...f.point(x, 0)))
    // At the pond the front is transparent. Leave the aperture open
    // for the recessed counter and its glass instead of sealing it.
    if (id === 1430212881 && k === 2)
      return yardFacade(building, k, f, w, ground, h, (x) => elevation(...f.point(x, 0)), occupied)
    if (openBuzand(id) || recessedCorner(id, k) || (id === 475880210 && (k === 1 || k === 3)))
      return yardFacade(
        building,
        k,
        f,
        w,
        ground,
        h,
        (x) => elevation(...f.point(x, 0)),
        () => false,
      )
    f.panel(0, Math.min(ya, yd) - 0.71, top, 0, w, tint, b.kind, 0.92)
    f.panel(
      0,
      Math.min(ya, yd) - 0.72,
      ground + (style.cascade?.feature === 'sarmen' ? 0.09 : 0.47),
      0.012,
      w,
      style.cascade ? 0xb59f90 : small ? 0x806b5d : 0x76635c,
      lane || (style.cascade && !style.cascade.feature) ? 22 : 1,
    )
    // Short returns join the folded canopies and the round stone end.
    const folded =
      id === 563571177 || id === 424279797 || id === 424279799 || (id === 965339309 && k >= 3 && k <= 8)
    // The concave stair window at Abovyan 4 is split over four narrow chords.
    const stairTurn = id === 475880209 && k >= 3 && k <= 6
    if (
      w < (id === 380061652 || folded || stairTurn ? 0.8 : primary && style.kogh?.market ? 1.7 : 1.78) ||
      (!style.king &&
        !style.paronyan &&
        !style.mos &&
        !style.hillside &&
        !style.nalbandyan &&
        !p.southwest &&
        !p.downtown &&
        !p.core &&
        style.west?.edges?.[k] === '0')
    )
      return
    if (tumanyanFace(id, k, f, ground, h, occupied)) return
    if (id === 49735105 && k < 2) return saryanEnd(f, w, h, k)
    const add = (x, y, z, width, height, depth, color, roll = 0) => {
      const [X, Z] = f.point(x, z)
      trim.push([X, y, Z, width, height, depth, f.yaw, color, roll])
    }
    const baghramyan = baghramyanStudy(building, k)
    if (baghramyan || komitasFace(building, k)) {
      const grade = (x) => elevation(...f.point(x, 0))
      const entries = wallEntries(p, k, occupied)
      const busy = (x, r) => occupied(x, r) || entries.some((q) => Math.abs(q.offset - x) < r + 0.85)
      if (baghramyan) baghramyanWall(baghramyan, building, k, f, top, grade, busy)
      else
        komitasWall(building, k, f, top, grade, busy, (index, x, y, l, h, d) => {
          const i = komitasStart + index
          plaque(f, x, y, l, h, (i % 4) * 512, signStart + Math.floor(i / 4) * 86, 512, 86, d)
        })
      drawEntries(entries, f, add, grade, top)
      const i = numbers.get(p.number),
        j = rows.get(p.hy || p.en)
      if (primary && i != null && w > 5) {
        plaque(
          f,
          w / 2 - 0.57,
          grade(w / 2 - 0.57) + 2.51,
          0.72,
          0.49,
          (i % 32) * 64,
          header + Math.floor(i / 32) * 46,
          64,
          46,
          0.307,
        )
        if (j != null && w > 10)
          plaque(
            f,
            w / 2 - 2.16,
            grade(w / 2 - 2.16) + 2.52,
            2.2,
            0.363,
            (j % 8) * 256,
            Math.floor(j / 8) * 32,
            256,
            32,
            0.309,
          )
      }
      return
    }
    const specific = aramEdges.get(id)?.includes(k) && Math.abs(ground) < 0.01
    const parcel =
      studyFace(building, k) || (building.yardUse && id !== 49770046) || (id === 472698228 && k === 0)
    const wing = !specific && !style.historic?.edges.includes(k) && sideStudy(building, k)
    if (specific || parcel || wing || style.historic?.edges.includes(k)) {
      const grade = (x) => elevation(...f.point(x, 0))
      const entries = wallEntries(p, k, occupied)
      if (wing)
        passageSide(
          wing,
          f,
          ground,
          h,
          grade,
          (x, r) => occupied(x, r) || entries.some((q) => Math.abs(q.offset - x) < r + 0.789),
        )
      else if (parcel)
        yardFacade(
          building,
          k,
          f,
          w,
          ground,
          h,
          grade,
          (x, r) => occupied(x, r) || entries.some((q) => Math.abs(q.offset - x) < r + 0.768),
        )
      else if (specific)
        aramElevation(
          id,
          k,
          f,
          w,
          h,
          (x, r) => occupied(x, r) || entries.some((q) => Math.abs(q.offset - x) < r + 0.768),
        )
      else historicElevation(style.historic, f, w, ground, h, p.floors || floors, grade, entries, occupied)
      drawEntries(entries, f, add, grade, top)
      if (id === officeId && k === 1) yardLabel(f, 'land301', -0.318, ground + 2.81, 1.836, 0.338, 0.451)
      if (id === cellarId && k === 6) yardLabel(f, 'decant', -5.991, grade(-5.991) + 2.78, 2.343, 0.438, 0.323)
      if (id === 1561760939 && k === 3) yardLabel(f, 'bloom', -0.29, grade(0) + 2.71, 1.49, 0.244, 0.903)
      if (id === lettersHouse) lanSigns(k, (...args) => yardLabel(f, ...args), w)
      if (id === 492137875 && k === 12) yardLabel(f, 'haous', 0, ground + 2.882, 2.31, 0.418, 0.399)
      if (id === 965339309 && k === 2)
        yardLabel(f, 'thaiPlace', -0.375 * (w - 0.787), ground + 2.712, 2.516, 0.348, 0.558)
      if (id === 965341049 && k === 1) yardLabel(f, 'medAkra', 0, ground + 2.849, 2.938, 0.477, 0.365)
      if (id === 412858071 && k === 2) yardLabel(f, 'imac', 0.351, ground + 3.103, 4.52, 0.548, 0.773)
      if (id === 1344566106 && k === 2)
        bakeryLabels((...args) => yardLabel(f, ...args), grade(0))
      if (parcel && !wing)
        cornerSigns(id, k, w, h, (label, x, y, l, height, depth) =>
          yardLabel(f, label, x, ground + y, l, height, depth),
        )
      if (building.yardUse?.use === 'wash' && k === building.yardUse.front)
        yardLabel(
          f,
          'wash',
          0,
          Math.min(grade(0) + 3.269, top - 0.245),
          Math.min(3.07, w - 0.273),
          0.311,
          0.685,
        )
      if ((id === 217836309 && k === 0) || (id === 133000060 && k === 5)) {
        const bay = (w - 0.46) / (id === 217836309 ? 11 : 13),
          x = bay * (id === 217836309 ? -0.5 : -2.5)
        yardLabel(
          f,
          'bluePharmacy',
          x,
          Math.min(grade(x) + 3.46, ground + 3.12) + 0.164,
          bay * 3.87,
          0.654,
          0.372,
        )
      }
      if (id === 563581290 && (k === 4 || k === 5))
        yardLabel(f, 'edu', 0, top - 0.729, Math.min(3.743, w * 0.82), 0.736, 0.787)
      if (id === 168365221 && k === 2) {
        yardLabel(f, 'supermarket', -w * 0.22, ground + 0.216, 4.06, 0.457, 0.622)
        yardLabel(f, 'demirShop', w * 0.167, ground + 0.216, 2.36, 0.514, 0.623)
      }
      if (id === 563601579 && k === 6)
        yardLabel(f, 'proshyan42', -w * 0.299, ground + 5.344, 4.69, 0.637, 0.789)
      if (id === 542284854 && k === 0) yardLabel(f, 'taxiOffice', 0, top - 5.014, 2.53, 0.421, 0.173)
      if (id === 563601595 && k === 1) yardLabel(f, 'proshyanRx', 0, top - 0.597, 3.272, 0.544, 1.102)
      if (id === 1077986486 && k === 22) yardLabel(f, 'coffeeman', 0, grade(0) + 2.842, 3.34, 0.428, 0.859)
      if (id === 1252633288 && k === 0)
        yardLabel(f, 'wineWindow', -(w - 0.587) / 9, ground + 3.061, 2.842, 0.475, 0.347)
      if (id === academyId && k === 0) {
        yardLabel(f, 'academyTop', 0, ground + 8.013, 7.93, 0.619, 0.203)
        yardLabel(f, 'academyBottom', 0, ground + 7.407, 5.64, 0.61, 0.203)
      }
      if (id === 174010346 && k === 0)
        for (const s of [-1, 1])
          yardLabel(f, s === -1 ? 'zigzag' : 'zigLatin', s * 8.284, ground + 3.872, 2.658, 1.004, 0.432)
      if (id === 488889209 && k === 2) {
        yardLabel(f, 'aniv', w * 0.202, ground + 3.302, w * 0.51, 0.986, 0.564)
        yardLabel(f, 'service', -w * 0.273, ground + 3.312, w * 0.413, 0.864, 0.568)
      }
      if (id === 488889210 && k === 8)
        yardLabel(f, 'material', -w * 0.312, ground + 3.33, w * 0.317, 1.106, 0.566)
      if (id === 563571178 && k === 1) yardLabel(f, 'dzoraberd', -0.493, ground + 5.306, 6.455, 1.046, 0.217)
      if (id === 1193227385 && k === 0) yardLabel(f, 'phygital', 0, ground + 3.846, 9.1, 0.845, 0.575)
      if (id === 424279796 && k === 8) yardLabel(f, 'urartu', 0, ground + 9.134, 4.133, 0.661, 0.278)
      if (id === 119497691 && k === 5) yardLabel(f, 'bank21', w * 0.365, top - 1.27, 6.27, 0.878, 0.186)
      if (id === 424283227 && k === 8) yardLabel(f, 'forum', 0, ground + 3.726, w * 0.98, 0.544, 0.65)
      if (id === 119497695 && k === 0)
        yardLabel(f, 'miniMarket', -w * 0.35, ground + 2.948, 4.27, 0.662, 0.674)
      if (id === 1193176060 && k === 6)
        yardLabel(f, 'oilBays', -w * 0.091, top - 0.247, w * 0.741, 1.048, 0.754)
      if (id === 1565822543 && k === 0) {
        for (const i of [1, 6, 11, 16]) {
          const x = w * ((i + 0.5) / 19 - 0.5)
          yardLabel(f, 'works', x, grade(x) + 1.202, 4.515, 0.918, 0.599)
        }
      }
      if (id === 31869262 && k === 7) yardLabel(f, 'ineco', -w * 0.219, ground + h - 0.83, 8.51, 1.018, 0.667)
      if (id === 223163848 && k === 1) yardLabel(f, 'unibank', -0.618, ground + 6.237, 11.174, 0.723, 0.514)
      if (id === 17854705 && k === 9) yardLabel(f, 'vardClinic', 1.9, ground + 4.27, 10.267, 0.79, 0.671)
      if (id === 472676588 && k === 7) yardLabel(f, 'vardLight', -4.463, ground + 3.572, 6.41, 0.674, 0.472)
      if (id === 216061424 && k === 1)
        for (const s of [-1, 1]) yardLabel(f, 'vardSale', s * w * 0.312, ground + 1.87, 3.155, 1.168, 0.256)
      if (id === 218703429 && k === 3)
        yardLabel(
          f,
          'vardTour',
          (-0.5 + (0.5 * 7) / Math.max(2, Math.round(w / 3.97))) * w * 0.962,
          ground + 3.044,
          2.321,
          0.422,
          0.284,
        )
      if (id === 133144304 && k === 3)
        yardLabel(f, 'araratBank', -w * 0.204 + 0.132, ground + 4.932, 4.024, 0.694, 0.259)
      if (id === 532825046) yardLabel(f, 'carRoof', -w / 4, 1.834, w * 0.437, 0.746, 0.219)
      if (id === 218697576 && k === 2) {
        for (const [label, pos] of [
          ['hobbyHy', 6.132],
          ['hobby', 5.454],
          ['hotel', 4.776],
        ])
          yardLabel(f, label, 0, grade(0) + pos, 2.465, 0.554, 0.21)
      }
      if (id === 464941052 && k === 1) yardLabel(f, 'tawouk', 2.038, ground + 2.832, 3.287, 0.631, 0.266)
      if (id === 464791035 && k === 3) yardLabel(f, 'sport', 4.381, ground + 2.818, 2.403, 0.431, 0.273)
      if (id === sosId && k === 3) {
        yardLabel(f, 'sos', 0.5, ground + 4.402, 5.43, 0.621, 0.486)
        yardLabel(f, 'theatreHy', 0.5, ground + 3.843, 5.43, 0.602, 0.486)
      }
      // A courtyard can have many detailed walls (14 at Pushkin School).
      // Keep shop lettering and doors on each, but put the enamel address
      // on the selected front only, as on the other building types below.
      if (!primary) return
      const number = numbers.get(p.number)
      const street = rows.get(p.hy || p.en)
      const x = w / 2 - 0.51
      if (number != null && w > 4 && !occupied(x, 0.29)) {
        plaque(
          f,
          x,
          grade(x) + 2.35,
          0.54,
          0.38,
          (number % 32) * 64,
          header + Math.floor(number / 32) * 46,
          64,
          46,
          0.388,
        )
      }
      // The 38 plate fits on the corner pier. A full street blade would cover the first window.
      if (id !== 168367696 && street != null && w > 7 && !occupied(-w / 2 + 1.44, 1.1))
        plaque(
          f,
          id === 965339309 ? -1.622 : -w / 2 + 1.44,
          grade(id === 965339309 ? -1.622 : -w / 2 + 1.44) + 2.967,
          2.14,
          0.284,
          (street % 8) * 256,
          Math.floor(street / 8) * 32,
          256,
          32,
          0.356,
        )
      return
    }
    // Keep the mapped shop's original lettering and service hatch where
    // this district replaces a courtyard treatment on the same building.
    const shopFront =
      (p.southwest || p.downtown) &&
      style.court?.plate != null &&
      (style.court.plate === 0 || k === style.court.front)
    if ((style.cascade || style.prospect) && !shopFront) {
      const plate = (row, u, y, d, l, t) => {
        const i =
          fascia.length +
          courtTitles.length +
          (style.prospect ? hillTitles.length : 0) +
          (p.southwest ? downtownSigns.length : 0) +
          (p.downtown || p.southwest ? gardenSigns.length : 0) +
          (p.aygestan || p.southwest || p.downtown
            ? avenueSigns.length +
              campusSigns.length +
              southeastSigns.length +
              plazaSigns.length +
              isakovSigns.length
            : p.noragyugh
              ? avenueSigns.length + campusSigns.length + southeastSigns.length + plazaSigns.length
              : p.plaza
                ? avenueSigns.length + campusSigns.length + southeastSigns.length
                : p.southeast
                  ? avenueSigns.length + campusSigns.length
                  : p.campus
                    ? avenueSigns.length
                    : 0) +
          row
        const slice = style.prospect?.kind === 'sil' ? (row === 0 ? 162 : 72) : 512
        plaque(
          f,
          u,
          y,
          l,
          t,
          (i % 4) * 512 + (512 - slice) / 2,
          signStart + Math.floor(i / 4) * 86,
          slice,
          86,
          d,
        )
      }
      const grade = (x) => elevation(...f.point(x, 0))
      const design = style.prospect || style.cascade
      const face = p.southwest
        ? southwestWall
        : p.downtown
          ? downtownWall
          : p.core
            ? coreWall
            : p.aygestan
              ? aygestanWall
              : p.noragyugh
                ? noragyughWall
                : p.plaza
                  ? plazaWall
                  : p.southeast
                    ? southeastWall
                    : p.campus
                      ? campusWall
                      : style.prospect
                        ? avenueWall
                        : cascadeWall
      face(design, p, k, f, add, plate, top, ground, grade, occupied)
      if (
        (style.prospect ? k === design.front && design.kind !== 'wing' : primary) &&
        p.number &&
        w > 2.36 &&
        design.sides[k]?.match(/[^-]/)
      ) {
        const i = numbers.get(p.number),
          j = rows.get(p.hy || p.en)
        const x = w / 2 - (style.prospect?.kind === 'heritage' ? 0.37 : 0.58)
        plaque(
          f,
          x,
          Math.min(grade(x) + 2.29, top - 0.37),
          0.54,
          0.38,
          (i % 32) * 64,
          header + Math.floor(i / 32) * 46,
          64,
          46,
          0.341,
        )
        if (j != null && w > 5.17) {
          // Keep the enamel plate away from the Lanj fascia and the arch
          // at school No. 20. Mount it beside the number at the other end.
          const right = p.aygestan && (design.kind === 'lanj' || design.kind === 'school')
          const u = right ? w / 2 - 2.104 : -w / 2 + 1.32
          plaque(
            f,
            u,
            Math.min(grade(u) + 2.38, top - 0.37),
            2.14,
            0.284,
            (j % 8) * 256,
            Math.floor(j / 8) * 32,
            256,
            32,
            0.34,
          )
        }
      }
      return
    }
    const planned = style.rustaveli
      ? rustaveliFace(style.rustaveli, k)
      : style.king
        ? kingFace(style.king, k, w)
        : style.paronyan
          ? paronyanFace(style.paronyan, k, w)
          : style.mos
            ? mosFace(style.mos, k)
            : style.nalbandyan
              ? nalFace(style.nalbandyan, k)
              : style.hillside
                ? hillsideFace(style.plan, k)
                : isahakyanFace(style.plan, k)
    if (style.plan && !planned) return
    const tamanyan = tamanyanFace(id, k)
    if (tamanyanHomes.has(id) && !tamanyan) return
    if (marketGarages.has(id)) return rollingDoors(id, w, ground, top, add)
    if (style.court) {
      const plate = (row, u, y, d, l, t) => {
        const i = fascia.length + row
        plaque(f, u, y, l, t, (i % 4) * 512, signStart + Math.floor(i / 4) * 86, 512, 86, d)
      }
      return courtFront(
        style.court,
        k,
        f,
        add,
        plate,
        Math.max(ya, yd),
        top,
        (x) => elevation(...f.point(x, 0)),
        occupied,
      )
    }
    if (
      !style.rustaveli &&
      !style.king &&
      !style.hillside &&
      !style.nalbandyan &&
      !style.mos &&
      !style.paronyan &&
      primary &&
      !shop &&
      !formal &&
      !util &&
      w > 9 &&
      floors >= 3 &&
      floors < 11 &&
      id % 5 <= 1
    ) {
      const pipe = 0xb88c42,
        off = id % 2 ? 1 : -1,
        u = off * (w * 0.5 - 0.25)
      const low = Math.max(ya, yd) + 3.29
      add(0, low, 0.241, w, 0.081, 0.083, pipe)
      add(u, (low + top - 0.6) / 2, 0.241, 0.081, top - low - 0.6, 0.083, pipe)
      for (let r = 1; r < floors; r++) add(u, low + (r - 1) * step, 0.234, 0.166, 0.13, 0.16, 0x80694e)
    }
    const face = streetFace(id, f.X - east, f.Z - south, f.sin, f.cos)
    const avenue =
      planned ||
      tamanyan ||
      (style.nar && yardFace(style.nar, primary, w, k)) ||
      koghFace(style.kogh, primary, w) ||
      easternFace(style.laneDesign, primary, w) ||
      houseFace(id, primary, w, f.yaw) ||
      mashtotsFace(id, primary, w, f.yaw, floors) ||
      upperFace(id, primary, w, f.yaw, floors) ||
      aramFace(id, primary, w, f.yaw, floors) ||
      crossFace(id, primary, w, f.yaw, floors) ||
      southFace(style.southern, primary, w) ||
      westFace(style.west, primary, w, k) ||
      easternFace(style.eastern, primary, w) ||
      centreFace(style.centralBlock, primary, w) ||
      museumFace(style.artsBlock, primary, w) ||
      gorgeFace(style.riverBlock, primary, w) ||
      kocharFace(style.kocharBlock, primary, w) ||
      easternFace(style.inside, primary, w) ||
      yardFace(style.yard, primary, w, k)
    if (style.yard && +style.yard.edges[k] === 0) return
    // Hand-composed landmarks and shop windows retain their own openings.
    const exact =
      !face && !util && !planned && !tamanyan && !customStores.has(id) && !lane && !style.yard && !style.kogh
    const doors = exact ? wallEntries(p, k, occupied) : []
    const reserves = (x, r) => occupied(x, r) || doors.some((q) => Math.abs(q.offset - x) < r + 0.741)
    if (doors.length) drawEntries(doors, f, add, (x) => elevation(...f.point(x, 0)), top)
    if (face || avenue) {
      const sign = (i, u, y, d, l, t) =>
        plaque(f, u, y, l, t, (i % 4) * 512, signStart + Math.floor(i / 4) * 86, 512, 86, d)
      const base = avenue ? Math.max(ya, yd) : ground
      const area = avenue ? { ...avenue, grade: (x) => elevation(...f.point(x, 0)) - base } : null
      if (area && exact && p.entrances?.some((q) => q.edge === k)) {
        area.doorBay = -1
        area.hasMappedDoor = true
      }
      if (id === 330130545 && (k === 6 || k === 7)) mashtotsCorner(f, k, w, h, reserves)
      else
        historicFront(
          face,
          f,
          add,
          sign,
          base,
          top - base,
          tint,
          customStores.has(id) ? () => false : reserves,
          area,
        )
      if (
        primary &&
        (style.hillside?.material != null || style.king?.type === 'tuff') &&
        w >= 6.45 &&
        floors > 1 &&
        id % 3 !== 1
      ) {
        const count = style.king ? area.bays : style.hillside.faces[k].length
        const column = id % 2 ? 1 : count - 1
        const u = w * (column / count - 0.5)
        condenser(f, add, u, top - (top - base) / floors - 0.074, 0.234)
      }
      if (primary && p.number && !style.rustaveli?.school) {
        const i = numbers.get(p.number)
        const street = rows.get(p.hy || p.en)
        if ((style.plan || style.kogh || style.yard || style.laneDesign) && street != null && w > 5.16) {
          const u = -w / 2 + 1.46
          plaque(
            f,
            u,
            base + area.grade(u) + 2.332,
            2.21,
            0.291,
            (street % 8) * 256,
            Math.floor(street / 8) * 32,
            256,
            32,
            0.293,
          )
        }
        plaque(
          f,
          w / 2 - 0.943,
          lane ? Math.min(top - 0.32, base + area.grade(w / 2 - 0.943) + 2.48) : base + 2.73,
          0.54,
          0.379,
          (i % 32) * 64,
          header + Math.floor(i / 32) * 46,
          64,
          46,
          0.341,
        )
      }
      return
    }
    const edge = warm ? 0xd6a386 : 0xd6c5ad
    if (w > 2.92) add(0, top + 0.03, 0.018, w + 0.14, 0.236, 0.46, util ? 0x6d6561 : edge)
    if (!util && h > 7 && w > 4) {
      f.panel(0, top - 0.57, top - 0.23, 0.036, w, 0xd2af8c, 2 + (id % 4))
      if (primary || central) add(0, ground + step, 0.11, w + 0.12, 0.15, 0.48, edge)
    }
    if (side && w > 4.6) {
      if (pushkin || wine) {
        for (const sign of [-1, 1]) add(sign * (w / 2 - 0.3), ground + h * 0.5, 0.075, 0.5, h, 0.25, 0x53403b)
        add(0, top - 0.47, 0.087, w + 0.18, 0.2, 0.46, cornice)
        if (floors >= 3) add(0, ground + step * 2, 0.073, w, 0.21, 0.31, cornice)
      } else if (moskovyan || merchants) {
        add(0, top - 0.19, 0.25, w + 0.32, 0.31, 0.61, cornice)
        for (let j = 0.36; j < w; j += 0.72) add(j - w / 2, top - 0.48, 0.18, 0.2, 0.27, 0.3, cornice)
      } else if (concrete) {
        for (let j = 1; j < floors; j++) add(0, ground + j * step, 0.18, w, 0.31, 0.57, 0xc9beb0)
      }
      if (kond) {
        add(0, top - 0.16, 0.29, w + 0.48, 0.13, 0.72, pick(roofColors, id))
        add(w * 0.43, ground + h * 0.54, 0.13, 0.114, h + 0.34, 0.142, 0x634b3a)
      }
    }
    const doorX = Math.max(-w / 2 + 1, Math.min(w / 2 - 1, p.pin ? (p.pin / 100 - 0.5) * p.sign * w : 0))
    const yDoor = primary ? elevation(p.door.x, p.door.z) : ground
    const store = occupied(doorX, 1.11) || doors.length > 0
    const shade = kond ? pick([0x287570, 0x765039, 0x505850, 0x3d6865], id) : pick(ink, id)
    if (util) {
      if (primary || w > 4.5) {
        const n = Math.max(1, Math.floor(w / 3.29))
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) * w) / n - w / 2
          f.panel(x, ground - 0.26, ground + 2.5, 0.036, w / n - 0.29, 0x484542, 21)
          f.panel(x, ground - 0.15, ground + 2.36, 0.058, w / n - 0.53, shade, 21)
          f.panel(x, ground, ground + 2.4, 0.078, 0.057, 0x241f1d, 21)
        }
      }
    } else {
      const cafeFront = id === 217848036 || (wine && primary && id % 3 === 0)
      const span = kond
        ? 4.62
        : pushkin
          ? 4.31
          : moskovyan
            ? 3.41
            : formal
              ? 3.49
              : shop
                ? 3.71
                : small
                  ? 3.84
                  : boulevard
                    ? 3.53
                    : 3.05 + (id % 7) * 0.122
      const bays = Math.max(1, Math.round(w / span)),
        bay = w / bays
      const wideFront = pushkin || concrete || shop || (!small && floors > 6)
      const opening = Math.min(
        bay - 0.53,
        wideFront ? 2.42 : formal ? 1.37 : small ? 1.24 + (id % 4) * 0.131 : 1.69,
      )
      // Stone fronts without a design of their own get some depth.
      const stony = !kond && !concrete && w > 4.4 && h > 5.4
      const cut = trimTone(edge, tint, b.kind, 0.3 + (id % 4) * 0.15)
      if (stony)
        frontDepth(add, {
          w, top, ground, floors, step, edge: cut,
          foot: Math.min(ya, yd),
          rise: Math.max(ya, yd),
          clear: (bay - opening) / 2 - 0.2,
          seed: id,
          base: small ? 0x8b7564 : 0x86736a,
          piers: id % 5 > 0 && !(side && (pushkin || wine)),
          courses: floors > 1 && id % 4 > 0,
          blocked: (x, r) =>
            shop || cafeFront || reserves(x, r) || (primary && !store && Math.abs(x - doorX) < 1.2 + r),
        })
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * bay - w / 2
        for (let j = 0; j < floors; j++) {
          if (
            j === 0 &&
            ((primary && !store && Math.abs(x - doorX) < (kond ? 2.57 : 1.78)) || reserves(x, bay * 0.36))
          )
            continue
          const base = ground + step * j,
            seed = id + i * 7 + j * 13
          const pane = opening
          const balcony =
            side &&
            !small &&
            !shop &&
            !formal &&
            j > 0 &&
            w > 5 &&
            (moskovyan
              ? i % 3 === 1 || (i === 0 && bays < 3)
              : concrete
                ? i % 2 === 0
                : (i + id) % 3 === 0 || (central && j === 1 && i % 2 === 0))
          const lo = base + (balcony || (j === 0 && (shop || id === 217848036)) ? 0.24 : 0.82)
          const hi = base + step - 0.61
          const cafe = (id === 217848036 || (wine && primary && id % 3 === 0)) && j === 0
          const retail = (shop || cafe) && j === 0
          if (cafe) {
            const canvas = wine ? 0x69292a : 0xdfceb3
            for (let k = 0; k < 4; k++)
              add(x, hi + 0.22 - 0.135 * k, 0.19 + k * 0.32, bay + 0.009, 0.16, 0.38, canvas)
            add(x, hi - 0.27, 1.3, bay, 0.19, 0.115, canvas)
            if (i % 2 === 1) {
              add(x, base + 0.74, 1.21, 1.12, 0.08, 0.71, 0x694534)
              add(x, base + 0.39, 1.21, 0.12, 0.73, 0.12, 0x312b28)
              for (const k of [-1, 1]) {
                add(x + k * 0.84, base + 0.45, 1.21, 0.47, 0.089, 0.49, 0x8c6944)
                add(x + k * 1.04, base + 0.46, 1.21, 0.063, 0.92, 0.51, 0x67482d)
              }
            }
          }
          if (stony && !retail && id % 7 > 2 && bay - pane > 0.68) stoneFrame(f, x, lo - 0.114, hi + 0.126, pane + 0.23, cut, floors > 5)
          if (!side && j > 0) f.panel(x, lo, hi, 0.034, pane, 0xbac2c8, 6 + (seed % 6), 0.84)
          else {
            f.panel(x, lo - 0.114, hi + 0.126, 0.026, pane + 0.23, 0x50493f, 21)
            f.panel(
              x,
              lo,
              hi,
              0.043,
              pane,
              retail ? 0xffffff : 0xbfccda,
              retail ? (cafe ? 12 + (seed % 3) : 12 + (seed % 9)) : 6 + (seed % 6),
              0.85,
            )
            if (moskovyan && balcony) {
              for (let t = 0; t < 12; t++) {
                const a = (Math.PI * t) / 12,
                  c = (Math.PI * (t + 1)) / 12,
                  r = pane / 2
                const point = (y) => [x + r * Math.cos(y), hi - 0.23 + 0.6 * Math.sin(y), 0.072]
                f.quad([point(a), point(c), [x, hi - 0.23, 0.072], [x, hi - 0.23, 0.072]], 21, 0x543d30)
              }
            }
            if ((pushkin || moskovyan) && j > 0) {
              for (const s of [-1, 1]) f.panel(x + s * pane * 0.44, lo, hi, 0.056, 0.063, 0xebe5df, 21)
              f.panel(x, hi - 0.36, hi - 0.28, 0.056, pane, 0xe9e0d1, 21)
            }
            f.panel(x, lo, hi, 0.057, 0.066, 0x4b4036, 21)
            if (side) {
              if (j > 0 && (id + i + 7 * j) % 11 === 0 && bay - pane > 0.86 && !balcony) {
                const u = x + pane * 0.5 + 0.39
                condenser(f, add, u, hi - 0.42, 0.041)
              }
              add(x, lo - 0.1, 0.095, pane + 0.36, 0.145, 0.35, edge)
              if (formal || central) add(x, hi + 0.13, 0.07, pane + 0.42, 0.18, 0.29, edge)
            }
          }
          if (!balcony) continue
          const bw = Math.min(2.64, bay - 0.1)
          const homeSeed = Math.abs(Math.round((id % 997) + i * 53 + j * 17 + k * 73))
          const extend = step > 2.5 && !moskovyan && homeSeed % 8 < (concrete ? 5 : 3)
          const depth = extend ? 1.09 + 0.12 * ((homeSeed >> 3) % 4) : 1.02
          add(x, base + 0.07, depth * 0.49, bw, 0.19, depth + 0.15, edge)
          if (extend) {
            enclosed(f, add, x, base, bw, depth, base + step - 0.18, homeSeed)
          } else {
            add(x, base + 1.07, 1.02, bw, 0.071, 0.08, shade)
            for (let l = -3; l <= 3; l++) add(x + (l * bw) / 6, base + 0.59, 1.02, 0.044, 0.97, 0.055, shade)
            for (const side of [-1, 1])
              add(x + side * bw * 0.5, base + 1.07, 0.514, 0.051, 0.071, 1.025, shade)
            balconyLife(f, add, x, base, bw, 1.02, homeSeed)
          }
        }
      }
      if (primary && !store && w > 2.17) {
        const door = kond ? Math.min(2.48, w - 1.03) : small ? 1.11 : 1.62
        f.panel(doorX, yDoor - 0.32, yDoor + 2.51, 0.067, door + 0.34, 0x392c24, 21)
        f.panel(doorX, yDoor - 0.2, yDoor + 2.31, 0.081, door, shade, 21)
        if (kond) {
          for (let j = 0; j < 8; j++)
            f.panel(
              doorX + door * ((j + 0.5) / 8 - 0.5),
              yDoor + 0.06,
              yDoor + 2.21,
              0.119,
              0.023,
              0x35302a,
              21,
            )
          if (h > 4.8 && w > 5) {
            add(0, yDoor + 3.81, 0.83, w, 0.036, 0.036, 0x292221)
            for (let i = 0; i < 5; i++) {
              const x = -w * 0.27 + i * 0.56
              f.panel(
                x,
                yDoor + 3.16 + 0.14 * (i % 3),
                yDoor + 3.82,
                0.839,
                0.45,
                [0xe2e0d2, 0x9e4546, 0x4b5469, 0xd5b694, 0x9fa9ab][i],
                21,
              )
            }
          }
        } else f.panel(doorX, yDoor + 0.83, yDoor + 2.11, 0.095, door - 0.28, 0x95aabd, 7)
        add(doorX, yDoor + 1.2, 0.12, 0.067, 2.45, 0.064, 0x433936)
        add(doorX + 0.127, yDoor + 1.03, 0.18, 0.048, 0.34, 0.086, 0xb5a27f)
        add(doorX, yDoor + 2.59, 0.38, door + 0.62, 0.146, 0.89, small ? shade : edge)
        add(doorX, yDoor + 0.043, 0.25, door + 0.46, 0.09, 0.51, 0x918279)
      }
    }
    if (!primary || !p.number || w < 2.07) return
    const i = numbers.get(p.number),
      j = rows.get(p.hy || p.en)
    const margin = doorX < 0 ? 1 : -1
    const x = Math.max(-w / 2 + 0.32, Math.min(w / 2 - 0.32, doorX + margin * 1.4))
    const y = yDoor + (store ? 3.56 : w < 3.32 ? 2.99 : 2.06)
    plaque(f, x, y, 0.49, 0.356, (i % 32) * 64, header + Math.floor(i / 32) * 46, 64, 46)
    if (j != null && w > 3.8 && !store)
      plaque(f, doorX, yDoor + 2.94, 1.72, 0.255, (j % 8) * 256, Math.floor(j / 8) * 32, 256, 32)
  }
  // A wall in full: its own design first, then what depth that design leaves out.
  function dressed(building, style, k, top) {
    const first = b.vertexCount,
      solids = trim.length
    render(building, style, k, top)
    if (style.util || style.kond || !b.writer || b.vertexCount === first) return
    const { pts, profile: p, id } = building
    const a = pts[k],
      d = pts[(k + 1) % pts.length]
    const f = p.sign === 1 ? b.edge([a.x, a.z], [d.x, d.z]) : b.edge([d.x, d.z], [a.x, a.z])
    if (f.width < 2.4) return
    const shops = (retailers.get(id) || []).filter(
      (q) => q.nx * f.sin + q.nz * f.cos > 0.97 && Math.abs((q.x - f.X) * f.sin + (q.z - f.Z) * f.cos) < 0.7,
    )
    const wall = readWall(f, f.width, b.writer, first, trim, solids, shops)
    // Rubble, brick and plaster keep their plain edges.
    if (!wall || wall.main.kind > 1) return
    const heights = [elevation(a.x, a.z), elevation(d.x, d.z)]
    dressWall(
      (x, y, z, w, h, depth, color) => {
        const [X, Z] = f.point(x, z)
        trim.push([X, y, Z, w, h, depth, f.yaw, color, 0])
      },
      wall,
      {
        w: f.width,
        foot: Math.min(...heights),
        rise: Math.max(...heights),
        seed: id % 9973,
        edge: style.warm ? 0xd6a386 : 0xd6c5ad,
      },
    )
  }
  function finish() {
    if (b.vertexCount) {
      const part = b.finish('Kentron · masonry and glazing')
      group.add(part)
      if (b.coarseCount < part.geometry.index.count)
        group.userData.panels = { geometry: part.geometry, count: b.coarseCount }
    }
    if (!pos.length) return
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    group.add(new T.Mesh(geo, signs))
  }
  return {
    render(building, style, k, top) {
      if (building.id === bankId) {
        if (k === 0) evocaExterior(b, building, yardLabel)
        return
      }
      if (!building.footway?.openings.has(k)) return dressed(building, style, k, top)
      return openWall(building, k, b, () => dressed(building, style, k, top), trim, pos, uv)
    },
    court: (building, style, top) => drawInnerCourts(b, building, style, top),
    interior: (building, style) => footwayInterior(b, building, style, trim),
    finish,
    roofline,
    shelter: (plan) => {
      pavilion(b.frame(0, 0), plan)
      if (plan.bus) {
        const q = plan.items.find((o) => o.kind === 'shelterBack')
        const frame = b.frame(plan.x, plan.z, plan.site.angle)
        yardLabel(frame, 'bus', q.x, plan.eave - 0.602, 4.019, 0.355, q.z + 1.625)
      }
    },
    observatory: (base) => buildObservatory(b, base),
  }
}
