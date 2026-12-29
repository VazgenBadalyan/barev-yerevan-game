import { factOf, fitFact } from '../src/houseFacts/index.js'
import { missingProfile, missingRows } from '../src/missingHouses.js'
import { kiosk } from '../src/alphabetWallPlan.js'
import { chalet, houseAt } from '../src/yerazPlan.js'
import arabkir from './map-source/arabkir.json' with { type: 'json' }
import innerCourtPlans from '../src/innerCourtPlans.json' with { type: 'json' }
import earlierRoofs from '../src/earlierRoofs.json' with { type: 'json' }
import { roofObservation } from './surveys/roofSurvey.js'
import { yardUse } from './surveys/yardUsePlan.js'
import { fitReviewedStoreys } from '../src/reviewedStoreys.js'
import { fitRecordedLevels } from '../src/roofLevelPlan.js'
import { fitSouthwest } from './surveys/southwestPlan.js'
import { fitCampus } from './surveys/campusPlan.js'
import { fitDowntown } from './surveys/downtownPlan.js'
import { fitCore } from '../src/corePlan.js'
import { fitAygestan } from './surveys/aygestanPlan.js'
import { fitNoragyugh } from './surveys/noragyughPlan.js'
import noragyughInfill from '../src/noragyughInfill.json' with { type: 'json' }
import { fitPlaza } from './surveys/plazaPlan.js'
import { fitSoutheast } from './surveys/southPlan.js'
import southInfill from '../src/southInfill.json' with { type: 'json' }
import { fitProspect } from './surveys/prospectPlan.js'
import { fitCascade } from './surveys/cascadePlots.js'
import { ringHeights } from '../src/ringPlan.js'
import { charentsStreetHeights, charentsHeights } from '../src/charentsPlan.js'
import { hanraHeights } from '../src/hanraPlan.js'
import { markRustaveliDoor, rustaveliShop } from '../src/rustaveliHomes.js'
import { artsHeights } from '../src/kingPapHomes.js'
import { paronyanHeights } from '../src/paronyanHomes.js'
import { centralHeights, squareHospital, hospitalTop } from '../src/centralHeights.js'
import { wallHeights } from '../src/moskovyanHomes.js'
import { nalHeights } from '../src/nalbandyanPlan.js'
import { moskovyanHeights } from '../src/moskovyanPlan.js'
import { courtCode } from './surveys/courtHomes.js'
import { dining as diningPavilion, kitchen as parkKitchen } from '../src/greenGarden.js'
import { eave } from '../src/abovyanWalk.js'
import { service, serviceId } from '../src/moskovyanCourts.js'
import { saryanHeights } from '../src/saryanPlan.js'
import { pushkinHeights } from '../src/pushkinPlan.js'
import { teryanHeights, teryanStreetHeights } from '../src/teryanPlan.js'
import { narHeights } from '../src/narDosPlan.js'
import { koghHeights } from '../src/koghPlan.js'
import { railHeights } from '../src/railwayPlan.js'
import { kozernHeights, assemblyHeights, proshyanHeights } from '../src/kozernPlan.js'
import { hillHeights } from '../src/westPlan.js'
import { printHeights } from '../src/printPlan.js'
import { southPlot, southHeight } from '../src/southernBlocks.js'
import { ridgeHeight, ridgeCode } from '../src/norkHomes.js'
import { medicalId, reginehId, ivyId, rotundaId, upperId } from '../src/norkPlan.js'
import { terminalId, alexId } from '../src/kilikiaPlan.js'
import { edgeCode, yardHeight } from '../src/noragyugh.js'
import { kocharHeights } from '../src/kocharPlan.js'
import { churchId } from '../src/cathedralPlan.js'
import { riverHeights, diningHeights } from '../src/argishtiPlan.js'
import { museumHeights } from '../src/museumPlan.js'
import { centreHeights } from '../src/centrePlan.js'
import { eastHeights } from '../src/eastPlan.js'
import { westHeights } from '../src/kondPlan.js'
import { laneHeight } from '../src/kondHomes.js'
import { kondParcel } from './surveys/kondHomes.js'
import { southHeights } from '../src/stationPlan.js'
import { crossHeights } from '../src/crossroadsPlan.js'
import { aramHeights, manukyanId, manukyanFootprint } from '../src/aramPlan.js'
import { writersId } from '../src/writersCourt.js'
import { administration, adminHeight } from '../src/medicalPlan.js'
import { upperHeights } from '../src/upperPlan.js'
import { court } from '../src/matenadaranPlan.js'
import { mashtotsHeights } from '../src/mashtotsPlan.js'
import { avenueHeights, baghramyanHouses } from '../src/baghramyanPlan.js'
import { oldTown } from '../src/oldTownPlan.js'
import { mosquePassage } from '../src/civicPlan.js'
import { houseProfile } from '../src/address.js'
import { yard } from '../src/sites.js'
import { northBuildings } from '../src/northPlan.js'
import { facades, abovyanHeights } from '../src/republicPlan.js'
import { east, south, expand } from '../src/streets.js'

function attachSurvey(profile, id, c, pts, doors) {
  const record = doors[[id, c[0], c[1]]]
  if (!profile || !record || pts.length * 2 !== c.length) return
  const [entries, wall, roof] = record
  if (wall != null) profile.wallColor = wall
  if (roof != null) profile.roofColor = roof
  if (entries.length) return entries
}

// Tamanyan 7 has no level tag. Three rows over the dark stone plinth
// in the east view, measured here from the higher end of the steps.
const cascadeHeights = new Map([[49773089, 14.91]])

// Keep the source ring for plot links, survey keys, and split wings. Record
// the drawn outline separately when a corrected passage changes its corners.
export function finishBuildings(data, overrides, doors) {
  // Measure before rounding. The small Gyulbenkyan shop was lost in the
  // original extract. Append it without changing any existing row numbers.
  const [shop, ring] = arabkir.shop
  if (!data.blocks.some(([id]) => id === shop)) {
    const profile = [data.buildingUses.indexOf('retail'), 1, data.roofShapes.indexOf(''),
      data.wallTypes.indexOf(''), -1, '', 3, 0, 1, 0]
    data = { ...data, blocks: [...data.blocks, [shop, 4.1, ring]], profiles: [...data.profiles, profile] }
  }
  const blocks = [], supplements = [], details = [], layouts = []
  const schema = new Map()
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
    const tagged = index < data.blocks.length ? { ...profile } : {}
    // The tagged Aivazovski approach is beside the museum. Keep the raw
    // survey and use the visitor address for the bilingual address book.
    // https://www.visityerevan.am/places/details/57/en/
    if (id === 49449975 && profile.number === '38') {
      profile.en = 'Erebuni Street'
      profile.hy = 'Էրեբունու փողոց'
    }
    const entries = attachSurvey(profile, id, c, pts, doors)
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
    // Apply a documented correction only to the exact pinned level count.
    const fact = overrides?.[[id, c[0], c[1]]] ?? overrides?.[id] ?? factOf(id, c)
    const original = arabkir.original[id]
    if (original && (original !== profile?.floors || profile.measured))
      throw Error('Review the municipal record for ' + id)
    const checked = (original || !profile?.floors) && !profile?.measured && arabkir.checked[id]
    if (checked) {
      profile.floors = checked
      profile.estimate = 0
    }
    const small = profile && !profile.floors && !profile.measured
    // A street may contain both towers and detached houses. Never use the
    // towers to estimate houses, or overwrite a more specific court study.
    // A factory hall can stand among apartment towers. Keep the source
    // height instead of estimating residential floors for that tall space.
    // Respect a reviewed façade's original proportions. A named style is
    // not a floor count, and a nearby shed is not evidence for a shop block.
    const local = small && !profile.court && profile.use !== 'industrial' && !fact?.type && arabkir.estimates[id]
    const low = local && ['house', 'detached', 'semidetached_house', 'terrace',
      'garage', 'garages', 'kiosk', 'guardhouse', 'gazebo', 'service'].includes(profile.use)
    const wing = arabkir.wings[id]
    if (local && (low || !profile.estimate || wing?.peak)) profile.estimate = local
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
        : checked || local
          ? Math.min(80, +((checked || profile.estimate) * 3.24 + 0.85).toFixed(2))
        : small && ['house', 'detached', 'semidetached_house', 'terrace'].includes(profile.use)
          ? Math.min(7.1, height)
          : small && profile.estimate
            ? Math.min(80, profile.estimate * 3.24 + 0.85)
            : height
    // Recut corners on Sero Khanzadyan keep the earlier house studies.
    // A road clearance change supplies no new evidence for a storey.
    // The Tsaturyan 34/2 way reports height zero but two real levels.
    const h =
      id === 641816640 && height === 3 && profile.floors === 2 ? 7.33 :
      small && fact?.type === 'low' && id === 461911270 ? 6.79 :
      small && fact?.type === 'low' && (id === 478267964 || id === 478270008 || id === 478274664 || id === 478274672) ? 3.7 :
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
    const house = checked && houseAt.get(id)
    const known =
      // Leave headroom under the service entrance in Shengavit.
      id === 1254738580 ? 4.54 :
      wing?.peak ? +(wing.peak * 3.24 + 0.85).toFixed(2) :
      house?.roof?.sections ? Math.max(...house.roof.sections.map(s => s.h)) :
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
    const actual = fact ? fitFact(fact, profile, known) : known
    fitCampus(profile, id, c, pts, actual)

    const siteKey = id + ',' + c[0] + ',' + c[1]
    const building = { id, h: actual, pts, profile }
    markRustaveliDoor(building)
    // The tagged profile already encodes a door as a fraction along a wall.
    // Keep only extra fields, including the verified floors and façades.
    const fields = {}
    for (const key of Object.keys(profile)) {
      if (profile[key] !== tagged[key]) fields[key] = profile[key]
    }
    const detail = {}
    if (fact) detail.fact = fact
    // Rejoin the cut edges above two mapped service roads. Keep the
    // surveyed ground-floor walls, angles and openings on each side.
    // C enters the mall and descends inside it. 53A has two open ends.
    if (id === 33771226 && c[0] === -13121) {
      if (c.length !== 68 || c[24] !== -12941 || c[40] !== -12915) throw Error('Check Yerevan Mall entrance C')
      detail.overRoad = c.slice(24, 42)
    }
    if (id === 154837547 && c[0] === -13765) {
      if (c[2] !== -13528 || c[4] !== -13481) throw Error('Check the passage at 53A')
      detail.overRoad = [...c.slice(2, 6), -13429, 36346, -13475, 36485]
    }
    if (wing) detail.wing = wing.towers ? wing : { ring: wing.ring, floors: wing.floors }
    // Keep the ID once. The remaining attributes have a handful of shared
    // layouts. JSON also needs to distinguish absent fields from null.
    for (const [name, face] of Object.entries(fields)) {
      if (face?.id !== id || detail.facade) continue
      const keys = Object.keys(face).filter(k => k !== 'id' && face[k] !== undefined)
      const missing = Object.keys(face).filter(k => face[k] === undefined)
      const shape = [name, keys, missing]
      const signature = JSON.stringify(shape)
      if (!schema.has(signature)) schema.set(signature, layouts.push(shape) - 1)
      detail.facade = [schema.get(signature), ...keys.map(k => face[k])]
      delete fields[name]
    }
    if (Object.keys(fields).length) detail.profile = fields
    const extra = arabkir.entries[siteKey]
    if (extra) {
      // A road cut can move only part of a long wall. Compare new
      // openings with the existing survey before joining the two lists.
      const radius = type => type === 6 ? 115 : 76
      const clashes = extra.some(([edge, x, type]) => entries?.some(([k, y, other]) =>
        edge === k && Math.abs(x - y) < radius(type) + radius(other)))
      if (pts !== originalRing || clashes) throw Error('Review surveyed entrances at ' + siteKey)
      detail.entries = entries ? [...entries, ...extra].sort(([a, x], [b, y]) => a - b || x - y) : extra
    } else if (entries) detail.entries = entries
    if (pts !== originalRing) detail.outline = pts
    if (pts[0] !== originalRing[0]) detail.plotOrigin = originalRing[0]
    if (yardRecord) detail.yard = yardRecord
    const courts = innerCourtPlans[siteKey] ?? arabkir.courts[siteKey]
    if (courts) detail.courts = courts
    const survey = roofObservation(id, c)
    if (survey) detail.roofSurvey = survey
    else if (earlierRoofs[siteKey]) detail.earlierRoof = earlierRoofs[siteKey]
    // Keep existing walking routes into the courtyards even if an added road
    // offers a new view from the kerb. Match the original ring of the plot.
    if (siteKey === '260281399,2090,3670' || siteKey === '534599511,-4692,4328' ||
        siteKey === '534599512,-4820,4502' || siteKey === '1159228185,-21008,28130')
      detail.courtOnly = true
    const block = [id, id === chalet.id ? chalet.h : id === kiosk.id ? kiosk.h : actual, c]
    details.push(Object.keys(detail).length ? detail : 0)
    if (index < data.blocks.length) blocks.push(block)
    else supplements.push(block)
  }
  return { ...data, blocks, supplements, details, layouts }
}
