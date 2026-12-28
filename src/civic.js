import { ai9ID, ai9Frame, ai9Stop } from './campusNinePlan.js'
import { movEntry } from './pushkinDining.js'
import { campusNine } from './campusNine.js'
import { aramCourtDetails } from './aramCourtDetails.js'
import { buildSummerHall } from './summerHall.js'
import { mosque } from './blueMosque.js'
import { coveredMarket } from './coveredMarket.js'
import { sportsBuilding } from './pyunic.js'
import { pyunikGrounds } from './pyunik.js'
import { training } from './academyPlan.js'
import { trainingPitch } from './trainingPitch.js'
import { hotelWing } from './kingPapPlan.js'
import { schoolGate } from './amiryanPlan.js'
import { flowerCourt, shopLetters, bankMark, byblosMark, instituteStores, chess } from './amiryanKiosks.js'
import { ringMonuments } from './ringMonuments.js'
import { ringDetails } from './ringDetails.js'
import { charentsBuildings } from './charentsBuildings.js'
import { mansion, yard76 } from './hanraPlan.js'
import { drawMansion, tavern, governorCorner, furnishGarden } from './hanraBuildings.js'
import { furnishRoom } from './paintedRoom.js'
import { brew } from './hayatCoffee.js'
import { hayat, yardLevel } from './hayatPlan.js'
import { drawHayat, furnishHayat } from './hayat.js'
import { rustaveliDetails } from './rustaveliDetails.js'
import { artsDetails, patisserie } from './kingPapDetails.js'
import { westDetails } from './paronyanDetails.js'
import { moskovyanDetails } from './moskovyanDetails.js'
import { toumanian } from './moskovyanWalk.js'
import { poetHouse } from './poetHouse.js'
import { tufenkian } from './tufenkian.js'
import { moskovyanModels } from './moskovyanSites.js'
import { schoolView, youthView } from './moskovyanPlan.js'
import { postId, postOffice, sarian, museumId, oldPost } from './saryanPlan.js'
import { saryanStair } from './saryanPlan.js'
import { drawSteps } from './saryanSteps.js'
import { sarianHouse, hayPost } from './saryanSites.js'
import { shopCourt } from './abovyanCourt.js'
import { pushkinGarden } from './pushkinGarden.js'
import { pushkinModels } from './pushkinSites.js'
import { pushkin } from './pushkinPlan.js'
import { zoravorChurch } from './zoravor.js'
import { eastChurches } from './eastsideChurches.js'
import { teryanModels } from './teryanSites.js'
import { teryan, national } from './teryanPlan.js'
import { courtyard, courtyardSite } from './teryan.js'
import { shopModel, marketLife } from './cityShop.js'
import { narDos } from './narDosPlan.js'
import { narModels } from './narDosSites.js'
import { kogh } from './koghPlan.js'
import { koghModels } from './koghSites.js'
import { railTour } from './railwayPlan.js'
import { railwayModels, underpasses } from './railwaySites.js'
import { restaurantModels } from './gorgeRestaurants.js'
import { diningStops } from './argishtiPlan.js'
import { lerKamsari } from './lerKamsari.js'
import { proshyanModels } from './proshyan.js'
import { kozern } from './kozernPlan.js'
import { hamalir, memory, bowl, dalma, museum as instituteSite } from './westHill.js'
import { properties, westTour } from './westPlan.js'
import { sportsHall } from './hamalir.js'
import { remembrance, institute } from './tsitsernakaberd.js'
import { hrazdan } from './hrazdanStands.js'
import { gardenMall, residence as dalmaTower, otherFront } from './dalma.js'
import { arshak } from './printPlan.js'
import { pressBuildings } from './printBuildings.js'
import { lineBuildings } from './norkBuildings.js'
import { alexBuilding, stationBuilding } from './kilikia.js'
import { terminalId, terminal, alexId, alex } from './kilikiaPlan.js'
import { cinemaBays } from './aznavourPlan.js'
import { kocharSites } from './kocharPlan.js'
import { hotelDraw } from './kocharHotels.js'
import { andranik } from './david.js'
import { churchId, church } from './cathedralPlan.js'
import { cathedral } from './cathedral.js'
import { riverSites } from './argishtiPlan.js'
import { riverDraw, belfry } from './argishtiBuildings.js'
import { museumSites, museumShops } from './museumPlan.js'
import { museumDraw, kocharDoor } from './museumRow.js'
import { centreSites, centreShops } from './centrePlan.js'
import { centreDraw } from './centreBuildings.js'
import { eastSites, eastShops } from './eastPlan.js'
import { eastDraw } from './eastBuildings.js'
import { westSites, westShops } from './kondPlan.js'
import { westDraw, westShop } from './kondBuildings.js'
import { southShops, southSites } from './stationPlan.js'
import { southDraw } from './stationBuildings.js'
import { crossSites, counters as crossCounters } from './crossroadsPlan.js'
import { surveyedRoof } from './roofSurvey.js'
import { radioCut } from './radioCourt.js'
import { crossDraw } from './crossBuildings.js'
import { aramSites, aramCounters } from './aramPlan.js'
import { aramDraw } from './aramBuildings.js'
import { upperSites, upperCounters, upperPlazas } from './upperPlan.js'
import { upperDraw, plazaDraw } from './upper.js'
import { repository } from './matenadaran.js'
import { motley, toned } from './sightcentreStone.js'
import { museum } from './matenadaranPlan.js'
import { shopFront } from './mashtotsShops.js'
import { counters, mashtotsSites } from './mashtotsPlan.js'
import { mashtotsDraw } from './mashtots.js'
import { plots, boulevardSites } from './baghramyanPlan.js'
import { gardenFront, boulevardDraw } from './baghramyan.js'
import * as T from 'three'
import { frame } from './sites.js'
import { east, south, streets } from './streets.js'
import { civic, civicIds } from './civicPlan.js'
import { elevation } from './elevation.js'
import { Stone, masonry } from './stonework.js'
import { box, cyl, orb, solid, label, paintNow, std, PI, TAU, phone } from './engine.js'
import { sights as view } from './air.js'

const pair = [-1, 1],
  limestone = 0xe7cda9,
  basalt = 0x544942,
  iron = 0x302f32,
  bronze = 0xa8804d
const arc = (i, n) => (TAU * i) / n
const centered = (i, n, w) => w * ((i + 0.5) / n - 0.5)
const local = (x, z) => ({ x, z })
function centreModel(id, site, draw) {
  return [
    id,
    site.origin.x - east,
    site.origin.z - south,
    site.angle,
    (f, o, l) => draw(f, o, l, arch, portal),
  ]
}
const models = [
  centreModel(ai9ID, ai9Frame, campusNine),
  ...moskovyanModels.map((row) => centreModel(...row)),
  centreModel(...shopModel),
  centreModel(533016568, courtyardSite, courtyard),
  ...pushkinModels.map((row) => centreModel(...row)),
  ...teryanModels.map((row) => centreModel(...row)),
  ...narModels.map((row) => centreModel(...row)),
  ...koghModels.map((row) => centreModel(...row)),
  ...railwayModels(arch),
  ...proshyanModels,
  ...restaurantModels(arch, portal),
  centreModel(33169374, hamalir, sportsHall),
  centreModel(15806889, memory, remembrance),
  centreModel(15586629, instituteSite, institute),
  centreModel(18474969, bowl, hrazdan),
  centreModel(116719155, dalma, gardenMall),
  ...properties.map((row) => {
    const draw = row[11] === 'tower' ? dalmaTower : (sportsBuilding(row[0]) ?? otherFront(row))
    return [row[0], row[4], row[5], row[6], (f, o, l) => draw(f, o, l, arch)]
  }),
  // id, centre of entrance, heading of facade, generator
  [173661032, -904.6, 1151.6, -0.471, cityHall],
  [82550823, -909, 733, -0.819, market],
  centreModel(museumId, sarian, sarianHouse),
  centreModel(postId, postOffice, hayPost),
  centreModel(82550786, toumanian, poetHouse),
  [82683517, -668, -787.56, 0.119, residence],
  ...kocharSites.map((q) => [q.id, q.x, q.z, q.angle, hotelDraw(q, { arch, rail })]),
  ...riverSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    riverDraw(q, { arch, portal, rail, rosette, tricolor }),
  ]),
  ...museumSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    museumDraw(q, { arch, rail, portal, tricolor, pediment, rosette, flight }),
  ]),
  ...centreSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    centreDraw(q, { arch, rail, portal, tricolor, pediment, rosette, flight }),
  ]),
  ...eastSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    eastDraw(q, { arch, rail, portal, tricolor, pediment, rosette, flight }),
  ]),
  ...westSites.map((q) => [q.id, q.x, q.z, q.angle, westDraw(q, { arch, portal, rail, rosette })]),
  ...southSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    southDraw(q, { arch, portal, rail, flight, tricolor, pediment, rosette }),
  ]),
  ...crossSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    crossDraw(q, {
      arch,
      portal,
      rail,
      flight,
      cut: () => {
        const plan = streets.passages.find((p) => p.id === q.id)
        if (!plan) return
        const site = frame(east + q.x, south + q.z, q.angle)
        return radioCut(plan, site, elevation(site.origin.x, site.origin.z))
      },
    }),
  ]),
  ...aramSites.map((q) => [q.id, q.x, q.z, q.angle, aramDraw(q, { arch, portal, rail, tricolor })]),
  ...upperSites.map((q) => [q.id, q.x, q.z, q.angle, upperDraw(q, { arch, portal, flight, rail, tricolor })]),
  ...mashtotsSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    mashtotsDraw(q, { arch, portal, pediment, flight, rail, tricolor, rosette }),
  ]),
  ...boulevardSites.map((q) => [
    q.id,
    q.x,
    q.z,
    q.angle,
    boulevardDraw(q, { arch, portal, pediment, flight, rail, tricolor, rosette }),
  ]),
  ...[...pressBuildings, ...lineBuildings].map(([i, x, z, a, draw]) => [
    i,
    x,
    z,
    a,
    (f, o, l) => draw(f, o, l, arch),
  ]),
  [1267676, -486, -598, -2.984, assembly],
  [
    terminalId,
    terminal.origin.x - east,
    terminal.origin.z - south,
    terminal.angle,
    (f) => stationBuilding(f, tricolor),
  ],
  [alexId, alex.origin.x - east, alex.origin.z - south, alex.angle, alexBuilding],
  [31623414, 189, 357, 1.512, cinema],
  [32804173, 145, 332, -0.835, theatre],
  [473409343, 36.3, 417, -0.812, ibis],
  [32804172, 115, 402.5, 3.06, grand],
  [32805818, 391.5, 186.45, 0.81, ani],
  [475896782, 11.8, 482.65, -0.834, alexander],
  [224539908, 117.15, 920.8, -3.076, (f, o) => tufenkian(f, o, arch)],
  [20960090, ...museum, (f, outline) => repository(f, outline, { arch, flight })],
  [
    churchId,
    church.origin.x - east,
    church.origin.z - south,
    church.angle,
    (f) => cathedral(f, { arch, portal, cross, rosette }),
  ],
  [747236638, 337, 66, PI / 2, anna],
  [82681415, -470.5, -123.7, 1.45, (f) => zoravorChurch(f, { cross, arch, portal, rosette })],
  [48276938, -1106.2, 882.5, 1.45, sarkis],
  [48360256, -974, -39, 1.875, hovhannes],
  [235841246, -803.5, 785.4, PI, mosque],
  ...eastChurches.map(({ id, site, draw }) => [id, site.origin.x - east, site.origin.z - south, site.angle, (f, outline, level) => draw(f, outline, level, { cross })]),
]

// Bitumen and sheet metal on the big flat roofs in the south: station, market,
// the theatres. They are grey, not brown.
const southRoofs = { 17797379: 0x6f7072, 31651862: 0x7b7e80, 1009118074: 0x77797a, 31654049: 0x696a6b }

// pace: lets the page breathe between two buildings.
export async function civicBuildings(build, pace) {
  const stone = masonry()
  const footprints = new Map()
  const roofPlans = new Map()
  for (const block of streets.blocks)
    if (civicIds.has(block.id)) {
      if (!footprints.has(block.id)) footprints.set(block.id, [])
      // The round portico replaces the straight facets of the map trace.
      const ring =
        block.id === 133000049 ? block.pts.filter((p) => national.local(p.x, p.z).z < 0.7) : block.pts
      footprints.get(block.id).push(ring)
      if (block.roofSurvey || block.earlierRoof) roofPlans.set(ring, block.roofSurvey ?? block.earlierRoof)
    }
  const sights = []
  for (const [i, [id, x, z, dir, draw]] of models.entries()) {
    await pace(i / models.length)
    const site = frame(east + x, south + z, dir)
    const name =
      (id === ai9ID && ai9Stop.hy) ||
      [schoolView, youthView].find((q) => q.id === id)?.hy ||
      civic.find((q) => q.id === id)?.hy ||
      eastChurches.find((q) => q.id === id)?.hy ||
      diningStops.find((q) => q.id === id)?.hy ||
      (id === postId && oldPost.hy) ||
      pushkin.find((q) => q.id === id)?.hy ||
      (id === 119521895 ? 'Պուշկինի 3Ա' : null) ||
      teryan.find((q) => q.id === id)?.hy ||
      narDos.find((q) => q.id === id)?.hy ||
      kogh.find((q) => q.id === id)?.hy ||
      railTour.find((q) => q.id === id)?.hy ||
      kozern.find((q) => q.id === id)?.hy ||
      westTour.find((q) => q.id === id)?.hy ||
      arshak.find((q) => q.id === id)?.hy ||
      'Ստանիսլավսկու անվան թատրոն'
    const sight = build(site, name, () => {
      // The Matenadaran is cut from one grey basalt, block by block.
      const b = id === 20960090 ? toned(motley('grey'), false, 'grey', 0, local) : new Stone(stone, false, 0, local),
        f = b.frame(0, 0)
      const level = (x, z) => {
        const p = site.world(x, z)
        return elevation(p.x, p.z) - elevation(site.origin.x, site.origin.z)
      }
      function outline(roof, tint, detail, source = id, omitEdge, storey) {
        for (const ring of footprints.get(source) || []) {
          const footprint = ring.map((p) => site.local(p.x, p.z))
          const nodes = storey ? storey.ring(footprint) : footprint
          if (nodes.length < 3) continue
          const height = typeof roof === 'function' ? roof(nodes) : roof
          const roofPlan = roofPlans.get(ring)
          if (roofPlan && !storey) surveyedRoof(roofPlan, ring[0], height, f, site)
          const shape = nodes.map((v) => new T.Vector2(v.x, v.z))
          if (!T.ShapeUtils.isClockWise(shape)) {
            nodes.reverse()
            shape.reverse()
          }
          for (const tri of T.ShapeUtils.triangulateShape(shape, [])) {
            const pts = tri.map((k) => [nodes[k].x, height, nodes[k].z])
            // Clockwise as seen from the roof.
            f.quad([pts[2], pts[1], pts[0], pts[0]], 21, southRoofs[id] ?? 0x756961)
          }
          for (const [k, a] of nodes.entries()) {
            const d = nodes[(k + 1) % nodes.length],
              edge = b.edge([a.x, a.z], [d.x, d.z])
            const w = edge.width
            if (w < 0.02 || omitEdge?.(edge)) continue
            edge.panel(
              0,
              storey?.base ?? Math.min(-2, level(a.x, a.z) - 1, level(d.x, d.z) - 1),
              height,
              0,
              w,
              tint,
            )
            if (w > 0.85) edge.box(basalt, 0, height, 0.005, w + 0.1, 0.24, 0.35)
            if (w > 1.1) detail?.(edge, w, height)
          }
        }
      }
      draw(f, outline, level)
      b.finish(name)
    })
    sights.push(sight)
  }
  sights.push(
    build(shopCourt, 'Աբովյան 8/1', () => {
      const b = new Stone(stone, false, 0, local)
      pushkinGarden(b.frame(0, 0))
      b.finish('Pushkin garden')
    }),
  )
  sights.push(...underpasses(build, stone), andranik(build), ...lerKamsari(build, stone))
  sights.push(
    build(frame(east + 105.1, south - 378.85, 0.13), 'Երվանդ Քոչարի թանգարան', () => {
      const b = new Stone(stone, false, 0, local)
      kocharDoor(b.frame(0, 0))
      b.finish('Kochar Museum')
    }),
  )
  for (const [u, v, name, draw, angle] of [
    [566.121, -3.153, 'ԱԷԲ', bankMark, -0.001],
    [472.3, 22.63, 'Բյբլոս Բանկ', byblosMark, Math.PI - 0.0064],
    [614.16, 20.47, 'Արմենիա Վայն', instituteStores, Math.PI + 0.0106],
    [499.631, 22.58, 'Շախմատի տուն', chess, Math.PI + 0.005],
    [schoolGate, 0, 'Ե. Չարենցի անվան դպրոց', flowerCourt, 0],
    [375.68, -4.625, 'Մաշտոցի 18', shopLetters, 0.0024],
  ]) {
    const p = hotelWing.world(u, v)
    sights.push(
      build(frame(p.x, p.z, hotelWing.angle + angle), name, () => {
        const b = new Stone(stone, false, 0, local)
        draw(b.frame(0, 0))
        if (b.vertexCount) b.finish(name)
      }),
    )
  }
  for (const q of upperPlazas) {
    const site = frame(east + q.x, south + q.z, q.angle)
    const name = q.hy || 'Մետրոնոմ'
    sights.push(
      build(site, name, () => {
        const b = new Stone(stone, false, 0, local)
        plazaDraw(b.frame(0, 0), q)
        if (b.vertexCount) b.finish(name)
      }),
    )
  }
  for (const counter of [
    ...counters,
    ...upperCounters,
    ...aramCounters,
    ...crossCounters,
    ...southShops,
    // Three counters are integrated directly into their street façades.
    ...westShops.filter((q) => q.key !== 'dolma' && q.key !== 'angelo' && q.key !== 'hayat'),
    ...eastShops,
    ...centreShops,
    ...museumShops,
  ]) {
    const site = frame(east + counter.x, south + counter.z, counter.angle)
    sights.push(
      build(site, counter.hy, () => {
        const b = new Stone(stone, false, 0, local)
        if (counter.key === 'louis') patisserie(b.frame(0, 0))
        else if (counter.key === 'kav') tavern(b.frame(0, 0))
        else if (counter.west) westShop(b.frame(0, 0), counter)
        else shopFront(b.frame(0, 0), counter)
        b.finish(counter.name)
      }),
    )
  }
  for (const plot of plots) {
    const site = frame(east + plot.x, south + plot.z, plot.angle)
    sights.push(
      build(site, 'Բաղրամյան ' + plot.number, () => {
        const level = (x, z) => {
          const p = site.world(x, z)
          return elevation(p.x, p.z) - elevation(site.origin.x, site.origin.z)
        }
        gardenFront(plot, level)
      }),
    )
  }
  sights.push(build(mansion, 'Հանրապետության 32', () => drawMansion(stone), 0))
  const paintedHall = build(mansion, 'Նկարազարդ սրահ', furnishRoom, 0)
  sights.push(build(hayat, 'Կոնդի հայաթ', () => drawHayat(stone), yardLevel))
  const cafeDetails = build(hayat, 'Կոնդի հայաթ · սրճարան', () => furnishHayat(stone), yardLevel)
  const updateWest = westDetails(build)
  const updateRing = ringMonuments(build, stone, sights)
  const closeDetails = [
    build(frame(east + 414.55, south + 581.55, Math.atan2(-26.1, -16.9)), 'Մանդարին · Թումանյան 9Ա', () => {
      const f = new Stone(stone, false, 0, local).frame(0, 0)
      f.sign(label('ՄԱՆԴԱՐԻՆ    ՀՅՈՒՐԱՆՈՑ    M A N D A R I N', '#27374b', '#fff6de', 14), 0, 3.504, 2.36, 8.864, 0.55)
      for (const side of [-1, 1]) {
        f.sign(label('Ⓜ', '#ab8072', '#33292a', 1), side * 4.04, 2.12, 0.422, 1.03, 1.03)
        f.sign(label('MANDARIN', '#ab8072', '#352a24', 5), side * 4.04, 1.433, 0.422, 1.16, 0.216)
        f.box(0x383539, -2.717 + side * 0.842, 0.225, 0.935, 0.083, 0.479, 0.496)
      }
      for (let i = 0; i < 4; i++) {
        f.box(0xa86d43, -2.717, 0.464, 0.728 + i * 0.139, 2.026, 0.058, 0.121)
        f.box(0x915432, -2.717, 0.577 + i * 0.116, 0.687, 2.026, 0.093, 0.05)
      }
    }),
    build(frame(east + 390.25, south + 567, Math.atan2(-9, 12.9)), 'Գայծ · Թումանյան 9/9', () => {
      const f = new Stone(stone, false, 0, local).frame(0, 0)
      f.sign(label('ԳԱՅԾ', '#342822', '#ffdc81', 2), -3.399, 1.705, 0.186, 0.597, 0.28)
      f.sign(label('LAHMAJUN', '#342822', '#ede2d1', 5), -3.399, 1.492, 0.186, 0.598, 0.134)
    }),
    build(frame(east + 465.85, south + 545.45, Math.atan2(-6.3, -4.9)), 'Թումանյան 11/4', () => {
      const f = new Stone(stone, false, 0, local).frame(0, 0)
      f.sign(label('BROW UP', '#f2e9d8', '#725235', 5), 0, 4.034, 0.247, 1.768, 0.357)
      for (const s of [-1, 1]) {
        f.sign(label('Total Look', '#f8f2eb', '#513d25', 4), s * 2.728, 1.925, 0.21, 1.457, 0.364)
        f.box(0xd6cabb, 2.49 * s, 0.338, 0.57, 0.71, 0.666, 0.713)
        orb(0x41582a, 2.49 * s, 0.793, 0.57, 0.422, 0.514, 0.423)
      }
    }),
    build(frame(east+60.9,south+486.75,.74506),'Մով · Պուշկինի 12',()=>{
      const b=new Stone(stone,false,0,local)
      movEntry(b.frame(0,0))
    }),
    build(
      frame(east + 566.6, south - 150.65, -0.835),
      'Աբովյան 23/2',
      () => {
        const f = new Stone(stone, false, 0, local).frame(0, 0)
        const lang = [label('UNIBANK', '#273d85', '#fff4d3', 8), label('ՅՈՒՆԻԲԱՆԿ', '#273d85', '#fff4d3', 8)]
        for (const s of pair) f.sign(lang[s > 0 ? 1 : 0], s * 4.45, 3.655, 0.342, 4.14, 0.743)
        f.sign(label('U', '#172664', '#e2b644', 1), 0, 3.651, 0.36, 1.067, 1.067)
      },
      0,
    ),
    build(
      saryanStair,
      'Սարյանի աստիճաններ',
      () => drawSteps(new Stone(stone, false, 0, local).frame(0, 0)),
      0,
    ),
    ...pyunikGrounds(build, stone),
    build(
      training,
      'Խորեն Հովհաննիսյանի ֆուտբոլի ակադեմիա',
      () => trainingPitch(new Stone(stone, false, 0, local).frame(0, 0)),
      0,
    ),
    ...ringDetails(build, stone),
    ...charentsBuildings(build, stone, sights),
    governorCorner(build, stone),
    build(yard76, 'Հանրապետության 76', furnishGarden, 0),
    ...rustaveliDetails(build),
    ...moskovyanDetails(build, stone),
    ...artsDetails(build),
  ]
  const aramYards = aramCourtDetails(build, stone)
  const summerHall = buildSummerHall(build, stone)
  const updateShop = marketLife(build)
  return (p, t) => {
    for (const obj of closeDetails) obj.visible = Math.hypot(p.x - obj.position.x, p.z - obj.position.z) < 219
    paintedHall.visible = Math.abs(p.x - mansion.origin.x) < 32 && Math.abs(p.z - mansion.origin.z) < 32
    cafeDetails.visible = Math.abs(p.x - hayat.origin.x) < 62 && Math.abs(p.z - hayat.origin.z) < 70
    if (cafeDetails.visible) brew(t)
    updateRing(p, t)
    updateWest(p, t)
    updateShop(p, t)
    summerHall(p)
    aramYards(p)
    // A phone builds these as they come near, so it doesn't reach further than they are drawn.
    const reach = phone ? Math.min(830, view.reach + 110) : 830
    for (const group of sights)
      group.visible = Math.hypot(p.x - group.position.x, p.z - group.position.z) < reach
  }
}

function flight(f, w, z, base, top, n, depth = 0.38, color = 0xbaaa98) {
  for (let i = 0; i < n; i++) {
    const y = top - ((top - base) * i) / n
    f.box(color, 0, (y + base - 1) / 2, z + depth * (i + 0.5), w, y - base + 1, depth + 0.014)
    f.box(0xe1cfb5, 0, y - 0.035, z + depth * (i + 1), w + 0.02, 0.07, 0.08, 0, false)
  }
}
function pediment(f, w, y, rise, tint = limestone) {
  const a = Math.atan2(rise, w / 2)
  f.quad(
    [
      [-w / 2, y, 0],
      [w / 2, y, 0],
      [0, y + rise, 0],
      [0, y + rise, 0],
    ],
    1,
    tint,
  )
  f.cornice(w, y, 0.8, tint)
  for (const s of pair) {
    f.box(tint, s * w * 0.25, y + rise * 0.5, 0.06, Math.hypot(w / 2, rise) + 0.3, 0.38, 0.57, -s * a)
    f.box(
      basalt,
      s * w * 0.25,
      y + rise * 0.5 + 0.18,
      0.07,
      Math.hypot(w / 2, rise) + 0.52,
      0.115,
      0.68,
      -s * a,
    )
  }
}
function arch(f, x, lo, spring, r, depth = 0.15, tint = limestone, glass = 0x26313a) {
  const n = 16
  const point = (a, d) => [x + Math.cos(a) * d, spring + Math.sin(a) * d, depth]
  // 'pane' is the glass of a lived-in house with its curtains and reflections.
  const pane = glass === 'pane'
  const fill = (...pts) =>
    pane
      ? f.quad(pts, 8, 0x9eacb6, pts.map(([u, y]) => [0.06 + (0.44 * (u - x + r)) / r, 0.06 + (0.88 * (y - lo)) / (spring + r - lo)]), 0.81)
      : f.quad(pts, 21, glass)
  if (pane) fill([x - r, lo, depth], [x + r, lo, depth], [x + r, spring, depth], [x - r, spring, depth])
  else f.panel(x, lo, spring, depth, 2 * r, glass, 21)
  const thickness = Math.min(0.29, r * 0.23)
  for (let i = 0; i < n; i++) {
    const a = (PI * i) / n,
      b = (PI * (i + 1)) / n
    fill(point(a, r), point(b, r), point(b, 0), point(a, 0))
    f.quad(
      [point(a, r - 0.007), point(a, r + thickness), point(b, r + thickness), point(b, r - 0.007)],
      1,
      tint,
    )
  }
  for (const s of pair)
    f.box(tint, x + s * (r + thickness / 2), (lo + spring) / 2, depth, thickness, spring - lo, 0.21)
  f.box(iron, x, spring, depth + 0.04, r * 2, 0.116, 0.066, 0, false)
  f.box(iron, x, (lo + spring + r) / 2, depth + 0.04, 0.082, spring + r - lo, 0.075, 0, false)
}
// Fanlight mullions, paired carved doors and a lintel in the deep arches.
function portal(f, x, base, spring, r, z, trim = 0x9e7451, religious = true) {
  const d = Math.min(r * 0.87, 1.81),
    h = Math.min(spring - base - 0.07, d * 2.1 + 1.25)
  const e = f.shift(x, z)
  e.panel(0, base, spring, 0.018, 2 * r - 0.09, 0x838683, 7, 0.68)
  for (let j = -2; j <= 2; j++) {
    const a = (j * PI) / 6
    e.box(trim, r * 0.49 * Math.sin(a), spring + r * 0.49 * Math.cos(a), 0.056, 0.065, r, 0.082, -a)
  }
  for (const k of pair) {
    const u = k * d * 0.5
    e.panel(u, base + 0.03, base + h, 0.048, d - 0.025, 0x734328, 21)
    for (let i = 0; i < 5; i++)
      e.panel(u + (i - 2) * d * 0.16, base + 0.12, base + h - 0.1, 0.061, 0.026, 0x552f20, 21)
    for (const l of pair) e.box(0xac7545, u + l * d * 0.416, base + h * 0.5, 0.09, 0.061, h - 0.13, 0.071)
    for (const t of [0.08, 0.32, 0.92]) e.box(0xa47143, u, base + t * h, 0.09, 0.84 * d, 0.078, 0.068)
    if (religious) {
      e.box(bronze, u, base + 0.624 * h, 0.102, 0.089, h * 0.36, 0.092)
      e.box(bronze, u, base + 0.676 * h, 0.105, d * 0.46, 0.085, 0.096)
    }
    e.box(0xe9b96d, k * 0.139, base + 1.15, 0.139, 0.057, 0.349, 0.088)
    e.box(trim, k * (d + 0.085), base + h / 2, 0.133, 0.19, h, 0.24)
  }
  e.box(trim, 0, base + h + 0.072, 0.13, 2 * d + 0.45, 0.166, 0.32)
  e.panel(0, base + h + 0.18, base + h + 0.46, 0.078, 2 * d + 0.24, 0xdbad76, 2)
}
function rosette(f, x, y, z, r) {
  for (let i = 0; i < 16; i++) {
    const a = arc(i, 16)
    f.box(
      i % 2 ? 0xc18c4f : 0xe7c47a,
      x + r * 0.6 * Math.sin(a),
      y + r * 0.6 * Math.cos(a),
      z,
      r * 0.12,
      r * 0.61,
      0.08,
      -a,
    )
  }
  f.box(0x805836, x, y, z + 0.021, r * 0.64, r * 0.64, 0.084, PI / 4)
}
function tricolor(f, x, y, z, w, start = 0) {
  const [X, Z] = f.point(x, z)
  cyl(iron, X, (start + y) / 2, Z, 0.047, y - start + 0.24)
  orb(bronze, X, y + 0.18, Z, 0.16)
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 10; k++) {
      const z0 = z + Math.sin(k * 0.74) * 0.079 * w,
        z1 = z + Math.sin((k + 1) * 0.74) * 0.079 * w
      const y0 = y - (i * w) / 6 - 0.019 * w * k,
        y1 = y0 - w / 6
      const a = x + (k * w) / 10,
        b = a + w / 10
      f.quad(
        [
          [a, y1, z0],
          [b, y1 - 0.019 * w, z1],
          [b, y0 - 0.019 * w, z1],
          [a, y0, z0],
        ],
        21,
        [0xdb2329, 0x173f9e, 0xf7a723][i],
      )
    }
}
function rail(f, x, y, z, w, tint = iron) {
  f.box(tint, x, y + 0.9, z, w, 0.071, 0.082)
  f.box(tint, x, y + 0.17, z, w, 0.05, 0.057)
  const n = Math.ceil(w / 0.255)
  for (let j = 0; j <= n; j++) f.box(tint, x + w * (j / n - 0.5), y + 0.45, z, 0.036, 0.9, 0.045, 0, false)
}
function assembly(f, outline, level) {
  const tint = 0xe2c8ad
  outline(19, tint, (e, w, h) => {
    e.panel(0, -6, 3.96, 0.031, w, 0x746d69)
    e.cornice(w, 19, 0.6, tint)
    e.box(0xa1988d, 0, 4, 0.04, w, 0.24, 0.44)
    const front = e.z > -0.6 && Math.cos(e.dir) > 0.96
    if (front && e.z > 7) return
    const n = Math.floor(w / 3.85)
    for (let j = 0; j < n; j++) {
      const x = centered(j, n, w)
      for (let k = 0; k < 4; k++) {
        const y = k * 4.31 + 0.93
        e.window(x, y, y + (k ? 2.47 : 1.66), k ? 1.72 : 1.12, 0.059, k + j, w < 26)
      }
    }
  })
  for (const side of pair) {
    const wing = f.shift(side < 0 ? -27.25 : 28.44, 19.32)
    wing.panel(0, -5, 4, 0.16, 15.57, 0x787577)
    wing.panel(0, 4, 19, 0.16, 15.57, 0xf8e5d0)
    pediment(wing.shift(0, 0.24), 15.96, 19.43, 2.94, tint)
    for (const x of [-5.95, -3.08, 3.08, 5.95]) {
      wing.box(tint, x, 11.28, 0.32, 0.94, 14.36, 0.56)
      for (const k of pair) wing.box(0xf1d9bb, x + k * 0.361, 11.2, 0.651, 0.144, 13.53, 0.108)
      for (const v of [4.21, 17.93, 18.74]) wing.box(tint, x, v, 0.48, 1.36, 0.294, 0.78)
      wing.panel(x - 0.02, 17.99, 18.7, 0.68, 1.48, 0xf5e4c8, 3)
    }
    for (const x of [-4.57, 4.57]) wing.window(x, 0.68, 2.48, 1.61, 0.27)
    for (let k = 0; k < 4; k++) wing.window(0, k * 4.28 + 0.55, k * 4.28 + 3.15, 1.81, 0.25, k)
    wing.box(tint, 0, 13.24, 0.57, 3.35, 0.31, 1.28)
    rail(wing, 0, 13.32, 1.16, 3.3)
    wing.box(0xa08870, 0, 4.18, 0.37, 15.63, 0.34, 0.68)
    for (const y of [8.26, 12.56, 17.12]) wing.panel(0, y, y + 0.39, 0.29, 5.18, 0xf5dfbc, 4)
    for (let k = -15; k <= 15; k++) wing.box(tint, k * 0.49, 18.86, 0.58, 0.192, 0.269, 0.37)
    // Segmented borders follow the grade down from the forecourt. Keep the path open.
    for (let j = 0; j < 23; j++) {
      const z = 30 + j * 3.21,
        x = side * (10.69 + 0.094 * j),
        y = level(x, z)
      f.box(0xa29784, x, y + 0.032, z, 1.55, 0.308, 3.21)
      f.box(0x4b612f, x, y + 0.346, z, 1.21, 0.554, 3.217)
      if (j % 3 === 1) {
        for (let k = -4; k <= 4; k++)
          orb(
            k % 3 ? 0xc64e45 : 0xe89d79,
            x + 0.33 * Math.cos(k * 3.71),
            y + 0.648,
            z + 0.326 * k,
            0.223,
            0.17,
            0.259,
          )
      }
      solid(x, z, 1.28, 3.21, y - 0.21, 0.83)
    }
  }
  const entrance = f.shift(0.84, 10.4)
  entrance.panel(0, -3, 21, 0.05, 24.4, 0xffedd7)
  entrance.panel(0, -3, 4.1, 0.096, 24.4, 0x766d65)
  for (const i of [-2, -1, 1, 2])
    for (let k = 0; k < 3; k++) {
      const y = 4.3 + k * 4.65
      entrance.window(4.29 * i, y, y + (k ? 2.57 : 3.78), 1.92, 0.17, i + k)
    }
  arch(entrance, 0, 4, 7.04, 1.4, 0.35, tint, 0x292322)
  portal(entrance, 0, 4, 7.04, 1.4, 0.39, bronze, false)
  // The centre bay breaks the upper frieze. Its arched window has a shallow
  // balcony and metal tracery, with a row of smaller windows either side.
  arch(entrance, 0, 12.17, 16.67, 1.259, 0.35, tint, 0x353f4a)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.313,
      high = 16.67 + Math.sqrt(1.26 ** 2 - x ** 2)
    entrance.box(0x9b8a73, x, (high + 12.17) / 2, 0.477, 0.041, high - 12.17, 0.084)
  }
  for (const y of [13, 14.18, 15.33, 16.65]) entrance.box(0x9b8a73, 0, y, 0.476, 2.51, 0.047, 0.084)
  entrance.box(tint, 0, 12, 0.839, 3.27, 0.271, 1.66)
  rail(entrance, 0, 12.13, 1.62, 3.21, 0x7c6c52)
  for (const i of [-2, -1, 1, 2]) {
    const x = i * 4.29
    arch(entrance, x, 17.54, 17.68, 0.858, 0.31, tint, 0x565552)
    for (const k of [8.93, 13.18, 17.01]) entrance.box(tint, x, k, 0.231, 4.24, 0.257, 0.36)
    entrance.panel(x, 16.56, 16.91, 0.261, 3.74, 0xf9dfbc, 4)
  }
  for (const x of [-10.68, -6.4, -2.14, 2.14, 6.4, 10.68]) {
    entrance.pillar(x, 1.53, 3.91, 19.82, 0.69, tint)
    entrance.box(tint, x, 19.61, 1.53, 2.18, 0.29, 2.24)
    // Acanthus and paired volutes on each capital.
    for (let j = -3; j <= 3; j++) {
      entrance.box(j % 2 ? 0xc8af90 : 0xf8dbaf, x + j * 0.23, 19.044, 2.239, 0.137, 0.85, 0.197, -0.13 * j)
    }
    for (const side of pair) {
      const X = x + 0.84 + side * 0.767
      cyl(0x906f4c, X, 19.25, 12.778, 0.243, 0.19, PI / 2)
      cyl(0xf0d4b1, X, 19.25, 12.922, 0.143, 0.14, PI / 2)
    }
    solid(x + 0.84, 11.93, 1.22, 1.22, 3.94, 15.96)
  }
  entrance.box(tint, 0, 20.44, 1.16, 24.44, 1.62, 3)
  entrance.panel(0, 19.97, 21.13, 2.72, 24.62, 0xedceb2, 3)
  pediment(entrance.shift(0, 2.84), 25, 21.46, 4.09, tint)
  const roof = entrance.shift(0, 2.913)
  roof.quad(
    [
      [-10.43, 21.74, 0],
      [10.43, 21.74, 0],
      [0, 25.13, 0],
      [0, 25.13, 0],
    ],
    21,
    0x322a27,
  )
  for (const side of pair)
    for (let i = 0; i < 19; i++) {
      const x = 0.31 + i * 0.543
      roof.box(0xd7b58a, x * side, 25.08 - x * 0.328, 0.062, 0.164, 0.246, 0.23, -side * 0.31)
    }
  for (const y of [10.35, 21.58]) {
    const high = y > 20,
      r = high ? 1.23 : 0.74,
      z = high ? 13.79 : 11.15
    cyl(0xe5c194, 0.84, y, z - 0.115, r * 1.23, 0.396, PI / 2)
    cyl(0x473c33, 0.84, y, z + 0.11, r, 0.233, PI / 2)
    rosette(entrance, 0, y, z - 10.4 + 0.265, r * 0.936)
  }
  for (let i = 0; i <= 28; i++) {
    const a = (i * PI) / 28
    entrance.box(
      i % 2 ? 0xf2d6b5 : tint,
      2.211 * Math.cos(a),
      21.45 + 2.211 * Math.sin(a),
      3.166,
      0.243,
      0.724,
      0.572,
      a - PI / 2,
    )
  }
  for (let i = -21; i <= 21; i++)
    if (Math.abs(i) > 3) entrance.box(tint, i * 0.549, 21.037, 2.93, 0.196, 0.337, 0.41)
  entrance.box(0xa8998b, 0, 1.61, 1.32, 22.12, 4.94, 2.86)
  flight(entrance, 22.1, 2.73, -1.48, 4.1, 32, 0.43, 0x9e9184)
  tricolor(entrance, -9.72, 19, 7.32, 3.7)
  // Checkerboard insets on the rising central walk. Sample both ends
  // of each band to avoid steps through the slopes of the garden.
  for (let i = 0; i < 53; i++) {
    const z = 29 + i * 1.46
    for (let j = -3; j <= 3; j++) {
      const x = 0.84 + 1.46 * j,
        y = level(x, z)
      const tilt = -Math.atan((level(x, z + 0.73) - level(x, z - 0.73)) / 1.46)
      const roll = Math.atan((level(x + 0.73, z) - level(x - 0.73, z)) / 1.46)
      const edge = Math.abs(j) === 3
      box(
        edge ? 0xb09e8f : (i + j) % 2 ? 0xe1d8ca : 0x938483,
        x,
        y + 0.039,
        z,
        1.458,
        0.047,
        1.458,
        null,
        tilt,
        0,
        roll,
        false,
      )
    }
  }
  for (const s of pair) {
    const x = s * 7.56,
      h = level(x, 111)
    for (let i = 0; i < 8; i++) {
      f.box(i % 2 ? 0x77665a : 0x857466, x, h + 0.207 + i * 0.425, 111, 1.12, 0.42, 0.94)
    }
    f.box(tint, x, h + 3.412, 111, 1.371, 0.196, 1.18)
    f.box(basalt, x, h + 3.587, 111, 1.142, 0.178, 1.02)
    f.box(iron, x, h + 3.822, 111, 0.475, 0.393, 0.53)
    orb(0xfff0d8, x, h + 4.218, 111, 0.638)
    f.box(bronze, x, h + 1.774, 111.477, 1.02, 0.689, 0.066)
    f.sign(
      label(s < 0 ? 'NATIONAL ASSEMBLY' : 'ԱԶԳԱՅԻՆ ԺՈՂՈՎ', '#493927', '#ffe4a7', 5),
      x,
      h + 1.8,
      111.516,
      0.966,
      0.208,
    )
    // The two leaves stand open against the inside of the fence.
    for (const y of [0.5, 2.6, 2.83]) f.box(iron, x, h + y, 107.76, 0.122, 0.073, 5.68)
    for (let i = 0; i < 24; i++) {
      const z = 105.11 + 0.231 * i
      f.box(iron, x, h + 1.62, z, 0.066, 2.76, 0.054)
      if (i % 2) f.box(bronze, x, h + 3.03, z, 0.091, 0.17, 0.091)
    }
    for (let k = 0; k < 6; k++) {
      const z = 42 + 10 * k,
        x = s * (15.8 + 1.7 * (k % 2)),
        y = level(x, z)
      cyl(0x503a28, x, y + 1.32, z, 0.164, 2.9)
      for (let i = 0; i < 4; i++)
        orb(
          [0x263c24, 0x314d28, 0x385930, 0x476338][i],
          x,
          y + 2.11 + i * 1.73,
          z,
          3.37 - i * 0.56,
          4.34,
          3.16 - i * 0.52,
        )
    }
  }
  // The approach climbs from Baghramyan. Follow the local relief all the way to the fence.
  for (const side of pair) {
    for (let i = 0; i < 10; i++) {
      const x = side * (10 + i * 5),
        z = 111
      const gate = f.shift(x, z),
        h = level(x, z)
      gate.box(0x73685d, 0, h + 0.14, 0, 5, 0.77, 0.54)
      gate.box(iron, 0, h + 2.66, 0, 5, 0.11, 0.11)
      for (let k = -9; k <= 9; k++) gate.box(iron, k * 0.255, h + 1.66, 0, 0.047, 2.78, 0.07, 0, false)
      gate.box(basalt, -2.5 * side, h + 1.42, 0, 0.49, 3.38, 0.6)
      gate.box(tint, -2.5 * side, h + 3.1, 0, 0.75, 0.23, 0.8)
      solid(x, z, 5, 0.56, h - 1, 4)
    }
    for (let i = 0; i < 4; i++) {
      const z = 34 + i * 20,
        x = side * 8.36,
        y = level(x, z)
      cyl(iron, x, y + 2.1, z, 0.076, 4.2)
      cyl(iron, x, y + 0.44, z, 0.155, 0.88)
      for (const h of [0.24, 0.84, 3.43, 3.79]) cyl(bronze, x, y + h, z, 0.137, 0.087)
      for (const k of pair) cyl(iron, x + k * 0.197, y + 3.747, z, 0.046, 0.73, 0, 0, -k * 0.602)
      solid(x, z, 0.32, 0.32, y, 4.48)
      for (const k of [-1, 0, 1]) orb(0xffedcf, x + k * 0.39, y + 4.21 + (k ? 0 : 0.38), z, 0.48)
    }
  }
}

// Each bay faces the centre of the concave screen. The side wings continue
// along the two diagonals of the mapped auditorium.
// Seen on "Abovyan street, Yerevan 49, 50, 55, 57" (23artashes, 2019, CC BY-SA 4.0): the
// screen, the towers, the frames and the whole ground floor are grey basalt, the walls
// between are pale yellow stone without a window, with one big diamond in every bay.
const cinemaGrey = 0x8c867d,
  cinemaDark = 0x65605a,
  cinemaPale = 0xe2cba2
function cinemaDiamond(e, x, y, size, z) {
  e.box(cinemaDark, x, y, z, size, size, 0.17, PI / 4)
  e.box(0x61443a, x, y, z + 0.06, size * 0.72, size * 0.72, 0.11, PI / 4)
}
function cinemaCrown(e, w, y, z = 0) {
  e.box(cinemaGrey, 0, y - 0.63, z + 0.08, w + 0.06, 0.72, 0.3)
  e.panel(0, y - 0.93, y - 0.4, z + 0.26, w + 0.06, cinemaDark, 44)
  e.box(cinemaDark, 0, y - 0.13, z + 0.17, w + 0.2, 0.28, 0.62)
  e.box(cinemaGrey, 0, y + 0.15, z + 0.22, w + 0.34, 0.28, 0.9)
}
// The ground floor: piers of hewn basalt, between them deep doors with a sign above.
function cinemaShops(e, x0, n, step) {
  for (let j = 0; j <= n; j++) {
    e.box(cinemaDark, x0 + j * step, 2.62, 0.18, 0.96, 5.44, 0.42)
    e.box(0x514f4e, x0 + j * step, 0.42, 0.2, 1.12, 1.24, 0.5)
  }
  for (let j = 0; j < n; j++) {
    const x = x0 + (j + 0.5) * step
    e.panel(x, 0.06, 3.98, 0.075, step - 0.98, 0x2b2c2e, 55)
    e.panel(x, 4.04, 4.76, 0.16, step - 0.98, [0x1e2f57, 0x24272b, 0x1f4a40][j % 3], 21)
  }
}
function cinema(f, outline) {
  outline(
    19.8,
    0xcfc5bc,
    (e, w) => {
      const front = e.z > 0 && Math.cos(e.dir) > 0.4
      if (Math.cos(e.dir) > 0.45 && Math.abs(e.x) > 27 && w > 30) {
        // At the end towards the square a plain block with three long reliefs.
        const s = -Math.sign(e.x),
          block = 9.3,
          n = 8,
          step = (w - block) / n,
          x0 = s > 0 ? -w / 2 : block - w / 2,
          m = s * (w - block) * 0.5
        e.panel(0, -0.27, 5.72, 0.026, w, cinemaDark, 34)
        e.panel(0, 5.72, 19.7, 0.026, w, cinemaPale, 34)
        e.box(cinemaGrey, 0, 5.86, 0.2, w + 0.1, 0.46, 0.5)
        cinemaShops(e, x0, n, step)
        for (let j = 0; j <= n; j++) e.box(cinemaGrey, x0 + j * step, 12.45, 0.12, 0.66, 12.8, 0.36)
        for (let j = 0; j < n; j++) {
          const x = x0 + (j + 0.5) * step
          e.panel(x, 6.1, 7.28, 0.075, step - 0.66, cinemaGrey, 45)
          e.box(cinemaGrey, x, 7.37, 0.12, step - 0.6, 0.2, 0.26)
          // The field lies a little deeper than its border.
          e.panel(x, 7.86, 18.2, 0.055, step - 1.34, 0xe7d3ad, 34)
          cinemaDiamond(e, x, 15.86, 1.83, 0.12)
        }
        for (const y of [8.6, 12.1, 15.6]) {
          e.box(cinemaDark, m, y, 0.09, 6.9, 2.24, 0.22)
          e.panel(m, y - 0.86, y + 0.86, 0.225, 6.44, 0x4a4745, 33)
        }
        for (let j = -1; j <= 1; j++) {
          e.panel(m + j * 2.62, 0.86, 3.86, 0.09, 2.2, 0x33343a, 50)
          e.box(0x8f8a7c, m + j * 2.62, 4.72, 0.06, 0.96, 0.9, 0.1)
        }
        cinemaCrown(e, w, 19.72)
        return
      }
      if (front) {
        // Beside the towers the wing shows its end: slim posts, a blank wall, small diamonds.
        const out = Math.sign(e.x)
        e.panel(0, -0.27, 5.72, 0.026, w, cinemaDark, 34)
        e.panel(0, 5.72, 19.7, 0.026, w, cinemaPale, 34)
        if (Math.abs(e.x) < 14) return
        const x0 = out * (w / 2 - 0.85)
        e.box(cinemaGrey, 0, 5.86, 0.2, w, 0.46, 0.5)
        for (let j = 0; j < 4; j++) {
          const x = x0 - out * j * 1.24
          cinemaDiamond(e, x, 16.9, 0.62, 0.1)
          e.panel(x - out * 0.62, 6.5, 9.5, 0.07, 0.72, 0x3a3b3d, 21)
          e.box(0xc9c1a6, x, 8, 0.14, 0.4, 3, 0.3)
        }
        cinemaCrown(e, w, 19.72)
        return
      }
      const street = e.x < -40
      e.panel(0, -0.27, 5.72, 0.026, w, cinemaDark, 34)
      e.panel(0, 5.72, 19.7, 0.026, w, street ? 0x8d8b85 : 0xb7b1a1, street ? 34 : 36)
      const n = Math.max(1, Math.floor(w / 3.57))
      if (street) {
        // Tumanyan Street sees no window at all, only tall ribs of grey stone.
        e.box(cinemaDark, 0, 5.86, 0.2, w + 0.1, 0.46, 0.5)
        for (let i = 0; i < 11; i++) e.box(i % 2 ? 0x7a7874 : 0x9b9892, centered(i, 11, w - 0.4), 12.5, 0.15, 0.98, 12.9, 0.44)
        for (let i = 0; i < n; i++) e.panel(centered(i, n, w), 0.5, 4.3, 0.08, 1.9, 0x2b2c2e, 55)
        cinemaCrown(e, w, 19.72)
        return
      }
      if (w > 6) for (let i = 0; i < n; i++) e.window(centered(i, n, w), 7.9, 10.4, 1.5, 0.06, i, false)
      e.box(cinemaGrey, 0, 19.66, 0.12, w, 0.3, 0.44)
    },
    31623414,
  )
  // The open summer hall has its own elevated deck and undercroft.
  const art = ['ԱՐԱՐԱՏ', 'ԵՐԵՎԱՆ', 'ԵՐԱԶ'].map((title, i) => {
    const map = paintNow(320, 672, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, ['#ffcc73', '#30446a', '#8b1935'][i])
      g.addColorStop(0.7, ['#9a3931', '#1472a1', '#211936'][i])
      g.addColorStop(1, '#191925')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffdda4'
      c.beginPath()
      c.arc(166, 268, 107, 0, TAU)
      c.fill()
      c.fillStyle = '#20202c'
      for (let j = 0; j < 17; j++) {
        if (i === 1) c.fillRect(j * 20, 274 + Math.sin(j * 3) * 42, 20, 237)
        else {
          c.beginPath()
          c.lineTo(-20, 458)
          c.lineTo(110 + 124 * (j % 2), 207 + j * 18)
          c.lineTo(367, 515)
          c.fill()
        }
      }
      c.fillStyle = '#fff4db'
      c.textAlign = 'center'
      c.font = 'bold 51px sans-serif'
      c.fillText(title, 160, 107, 282)
      c.font = 'bold 18px sans-serif'
      c.fillText('ՄՈՍԿՎԱ   •   ԵՐԵՎԱՆ', 160, 553)
      c.font = 'bold 33px sans-serif'
      c.fillText('19:30   /   21:00', 160, 608)
    })
    return std(0xffffff, { map })
  })
  for (const { j, a, x, z } of cinemaBays) {
    const w = 4.59
    const e = f.shift(x, z, a)
    e.box(cinemaGrey, 0, 11.21, -0.75, w + 0.08, 18.55, 1.5)
    e.panel(0, 1.37, 20.26, 0.021, w + 0.03, cinemaPale, 34)
    e.panel(0, 1.52, 7.11, 0.045, w - 0.1, 0x3f3f40, 21)
    for (const k of pair) {
      e.window(k * 0.81, 8.22, 13.33, 1.36, 0.14, k + j)
      e.box(cinemaGrey, k * 1.99, 12.67, 0.32, 0.5, 11.87, 0.81)
      e.box(0xcfc7a9, k * 0.81, 10.75, 0.24, 0.3, 5.1, 0.2)
      e.box(0xcfc7a9, k * 0.81, 10.92, 0.32, 1.49, 0.23, 0.321)
      e.box(cinemaGrey, k * 1.91, 3.754, 3.06, 0.491, 5.87, 0.614)
      const edge = e.shift(k * 1.91, 3.06)
      const sill = 1.6 - (Math.min(9, Math.max(0, Math.floor((edge.z - 2.367) / 0.338))) * 1.63) / 9
      edge.box(basalt, 0, (sill + 1.96) / 2 - 0.11, 0, 0.598, 2.18 - sill, 0.717)
      edge.box(cinemaDark, 0, 1.97, 0, 0.647, 0.18, 0.78)
      edge.box(cinemaDark, 0, 6.49, 0, 0.735, 0.28, 0.812)
    }
    e.box(cinemaDark, 0, 13.58, 0.28, w, 0.261, 0.55)
    e.box(cinemaDark, 0, 17.98, 0.28, w, 0.218, 0.571)
    for (let d = -3; d <= 3; d++) e.box(cinemaGrey, d * 0.532, 13.24, 0.482, 0.241, 0.391, 0.354)
    cinemaDiamond(e, 0, 15.88, 1.69, 0.13)
    e.box(cinemaDark, 0, 20.36, 0.3, w + 0.2, 0.34, 1.1)
    e.box(cinemaGrey, 0, 20.68, 0.36, w + 0.26, 0.3, 1.36)
    e.box(0x60605d, 0, 19.24, 0.33, w + 0.1, 1.79, 0.52)
    e.box(0x615f5b, 0, 7.34, 1.74, w + 0.13, 1.37, 3.98)
    e.panel(0, 7.02, 7.81, 3.762, w - 1.08, 0x3d3e40, 47)
    e.box(cinemaGrey, 0, 6.64, 1.83, w + 0.2, 0.2, 4.13)
    if (Math.abs(j) > 1) e.sign(art[(j + 4) % 3], 0, 4.07, 3.45, 2.68, 4.37)
    else for (const k of pair) e.window(k * 0.82, 1.52, 5.64, 1.46, 0.16, j + k)
  }
  for (const [k, t] of [
    [-1, 'ԿԻՆՈԹԱՏՐՈՆ  ՄՈՍԿՎԱ'],
    [1, 'МОСКВА  КИНОТЕАТР'],
  ]) {
    const e = f.shift(k * 7.84, 2.82, k * 0.257)
    e.sign(label(t, '#54524b', '#fff2be', 9), 0, 19.18, 0.51, 14.6, 1.44)
    const tower = f.shift(k * 17.9, 8, k * 0.681)
    tower.box(0x918f8a, 0, 11.4, -2.16, 7.29, 23, 5.62)
    tower.panel(0, 0, 22.85, 0.7, 7.33, 0x9a9892, 34)
    tower.sign(art[k === 1 ? 2 : 1], 0, 15.53, 0.759, 5.01, 11.7)
    cinemaCrown(tower, 7.49, 22.72, 0.6)
    tower.sign(art[0], 0, 4.27, 0.75, 3.3, 5.4)
    for (const s of pair) {
      tower.box(cinemaGrey, s * 3.39, 11.24, 0.82, 0.32, 22.56, 0.32)
      for (let j = 0; j < 9; j++) tower.box(basalt, s * 3.02, 8.42 + j * 1.495, 0.77, 0.414, 0.49, 0.165)
    }
  }
  f.box(0x928c87, 0, 0.76, 0.57, 29.71, 1.63, 3.61)
  flight(f, 29.71, 2.367, -0.03, 1.6, 9, 0.338, 0x928c87)
}
function theatre(f, outline) {
  outline(18.3, 0xe1ba87, (e, w) => {
    if (e.z > -1) return
    const n = Math.floor(w / 3.64)
    for (let i = 0; i < n; i++) {
      const x = centered(i, n, w)
      e.window(x, 7.22, 13.85, 2.12, 0.06, i)
      e.window(x, 0.44, 4.3, 2.48, 0.06, i)
    }
    e.cornice(w, 18.3)
  })
  f.cornice(32, 18.42)
  f.panel(0, -0.37, 5.48, 0.062, 31.75, 0x685952, 27.25)
  for (const s of pair) {
    const x = 10.46 * s
    f.box(0x372c23, x, 2.35, 0.388, 1.249, 3.574, 0.238)
    f.sign(
      label(s === 1 ? 'ԹԱՏՐՈՆ' : 'ԱՖԻՇԱ', s === 1 ? '#7f2416' : '#18465b', '#f9d885', 3),
      x,
      3.615,
      0.522,
      1.11,
      0.382,
    )
    for (let i = 0; i < 3; i++)
      f.panel(x, 0.763 + i * 0.861, 1.52 + i * 0.861, 0.522, 1.091, 0xffdeae, 12 + i)
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 4.18
    arch(f, x, 7.59, 13.72, 1.37)
    f.window(x, 0.27, 4.13, 2.84, 0.12, j)
    f.box(0xbd8d73, x, 6.12, 0.24, 4.19, 1.51, 0.7)
  }
  f.sign(label('ՍՏԱՆԻՍԼԱՎՍԿՈՒ ԱՆՎԱՆ ԹԱՏՐՈՆ', '#754432', '#fbe4ae', 16), 0, 6.19, 0.65, 21.9, 1.39)
}

function balcony(e, x, y, w, stone = 0xcbb097, depth = 1.04) {
  e.box(stone, x, y, depth / 2, w, 0.19, depth + 0.15)
  rail(e, x, y, depth, w)
  for (const k of pair) e.box(iron, x + k * (w / 2 - 0.05), y + 0.86, depth / 2, 0.078, 0.08, depth)
}
// The dark historic frontages stay on their separate Abovyan footprints.
// The long pale block sits behind them with a recessed roof pavilion.
function ibis(f, outline) {
  // Dark tuff, not black: the wall towards Pushkin Street lies in the shade all day.
  const ash = 0x857a70,
    honey = 0xd6b894,
    cream = 0xefddbb
  const logo = label('ibis', '#b81823', '#fff7ee', 1)
  outline(42.99, cream, (e, w) => {
    e.panel(0, -0.42, 10.42, 0.038, w, ash, 34.2)
    e.box(ash, 0, 10.44, 0.165, w + 0.074, 0.56, 0.51)
    if (w < 4) return
    // Above the shops the old fronts had an upper floor with windows of its own.
    const more = w > 10 && w <= 19.3 ? pair : []
    for (const s of more) {
      for (const y of [1.1, 6.95]) e.window(s * w * 0.33, y, y + 2.2, 1.55, 0.09, s + 2, false)
    }
    const long = w > 19.3,
      n = long ? Math.max(3, Math.round(w / 6.72)) : 1
    const span = long ? w - 1.34 : 3.41,
      bay = span / n
    for (let j = 0; j < n; j++) {
      const x = centered(j, n, span)
      const size = Math.min(3.72, bay * 0.711)
      e.panel(x, 0.13, 6.055, 0.085, size, 0xb08772, 12 + (j % 9))
      e.window(x, 7.211, 9.14, size * 0.717, 0.11, j, false)
      e.panel(x, 11.206, 38.12, 0.068, size + 0.277, honey)
      for (let k = 0; k < 8; k++) {
        const y = 11.749 + 3.289 * k
        e.window(x, y, y + 2.35, size - 0.26, 0.167, k + j, false)
        e.box(0x8d795d, x, y - 0.11, 0.29, size + 0.36, 0.22, 0.64)
        e.box(0xf0dfc3, x, y + 1.172, 0.291, 0.125, 2.348, 0.194)
      }
      for (const s of pair) e.box(cream, x + s * (size / 2 + 0.114), 24.57, 0.199, 0.312, 27.26, 0.514)
      e.box(0xc2a583, x, 38.32, 0.318, size + 0.711, 0.466, 0.759)
    }
    e.box(honey, 0, 38.75, 0.115, w, 0.27, 0.682)
    const count = Math.max(1, Math.round(w / 3.4))
    for (let j = 0; j < count; j++) e.window(centered(j, count, w), 39.33, 42.01, 1.778, 0.116, j)
    e.cornice(w, 42.99, 0.521, honey)
    if (!long) e.sign(logo, -w / 2 + 1.961, 38.85, 0.612, 3.531, 3.985)
    if (w > 50) {
      e.sign(logo, w / 2 - 1.985, 38.865, 0.93, 3.545, 3.97)
      e.sign(label('ibis   HOTEL  ԻԲԻՍ', '#c9b28f', '#bd1126', 9), -19.06, 42.26, 0.898, 18.441, 1.861)
    }
  })
  f.box(honey, 11, 43.753, -7.55, 20.43, 1.577, 9.986)
  for (let j = 0; j < 8; j++) f.window(2.75 + 2.355 * j, 43.13, 44.39, 1.295, -2.472, j)
  f.box(cream, 11, 44.594, -7.55, 20.841, 0.32, 10.323)
}
function grand(f, outline) {
  // Photos of 2015 to 2025: orange plaster, everything else on it dark basalt, the
  // ground floor of grey basalt blocks with glazed arches.
  const plaster = 0xad5230,
    blocks = 0x5f5e5c,
    trim = 0x4a4847
  outline(20.39, plaster, (e, w) => {
    if (e.z > -1.85) return
    for (const side of pair) e.box(trim, side * (w / 2 - 0.19), 11, 0.138, 0.42, 11.51, 0.39)
    e.panel(0, 5.5, 20.39, 0.02, w, plaster, 36)
    e.panel(0, -0.42, 5.55, 0.052, w, blocks, 40)
    e.cornice(w, 16.73, 0.7, trim)
    const n = Math.floor(w / 3.82)
    for (let j = 0; j < n; j++) {
      const x = centered(j, n, w)
      arch(e, x, 0.3, 3.11, 1.36, 0.097, basalt, 0x66757c)
      e.panel(x, 0.34, 3.05, 0.112, 2.68, 0x4c3a30, 55)
      for (let k = 0; k < 2; k++) {
        const y = 6.18 + k * 5.06
        e.window(x, y, y + 3.34, 1.81, 0.117, j + k)
        if ((j + k) % 2 === 0) balcony(e, x, y - 0.21, 2.59, basalt)
        if (k === 1) pediment(e.shift(x, 0.139), 2.38, y + 3.83, 0.48, basalt)
      }
      e.window(x, 17.43, 19.76, 1.35, 0.07, j)
    }
  })
  for (let j = -3; j <= 3; j++) {
    const a = -0.172 * j,
      e = f.shift(-Math.sin(a) * 16.84, 1.41 - 16.84 * (1 - Math.cos(a)), a)
    e.box(0x9a5236, 0, 10, -0.95, 3.1, 20.1, 1.94)
    e.panel(0, -0.65, 6.49, 0.123, 2.97, blocks, 40)
    e.panel(0, 6.48, 20.61, 0.112, 2.97, plaster, 36)
    if (j % 2 !== 0) {
      for (const x of [-0.715, 0.715]) {
        e.pillar(x, 1.095, 6.45, 15.37, 0.394, 0xfff9ec)
        e.box(0xfbedd8, x, 15.18, 1.095, 1.173, 0.252, 1.284)
        e.box(0x765b48, x, 15.01, 1.095, 1.074, 0.081, 1.185)
      }
      e.window(0, 17.38, 19.54, 1.44, 0.21, j)
    } else {
      e.window(0, 6.83, 12.37, 2.171, 0.187, j)
      for (const k of pair) e.box(0xd9c4a5, k * 0.342, 9.59, 0.465, 0.087, 5.56, 0.168)
      for (const y of [10.61, 11.72, 12.56]) e.box(basalt, 0, y, 0.461, 2.499, 0.119, 0.188)
      for (let i = 0; i < 22; i++) {
        const a = (i * TAU) / 22
        e.box(
          0xf4cf9f,
          0.952 * Math.cos(a),
          13.806 + 0.577 * Math.sin(a),
          0.334,
          0.311,
          0.13,
          0.19,
          Math.atan2(0.577 * Math.cos(a), -0.952 * Math.sin(a)),
        )
      }
      e.box(iron, 0, 13.8, 0.252, 1.42, 0.824, 0.106)
      e.box(0xefdec4, 0, 13.8, 0.356, 0.096, 1.091, 0.17)
      arch(e, 0, 0.2, 3.37, 1.162, 0.284, 0x897667, 0x66757c)
      portal(e, 0, 0.2, 3.37, 1.162, 0.373, basalt, false)
    }
    e.box(basalt, 0, 6.46, 0.53, 3.33, 0.39, 2.28)
    e.box(basalt, 0, 15.98, 0.53, 3.33, 1.49, 2.28)
    e.box(0xd6c3ae, 0, 20.58, 0.14, 3.21, 0.28, 0.76)
    rail(e, 0, 16.63, 1.49, 3.14)
  }
  for (const k of pair) {
    const a = -k * 0.241
    const side = f.shift(-Math.sin(a) * 18.717, 3.302 - 18.717 * (1 - Math.cos(a)), a)
    side.sign(
      label(k === 1 ? 'GRAND HOTEL YEREVAN' : 'ԳՐԱՆԴ ՀՈԹԵԼ ԵՐԵՎԱՆ', '#49362f', '#ffedc5', 10),
      0,
      15.966,
      0.103,
      8.93,
      1.101,
    )
  }
  f.panel(0, 0.065, 3.336, 1.777, 3.21, 0xd4c094, 17)
  for (const x of [-1.44, 0, 1.44]) f.box(0x8f704a, x, 1.632, 1.841, 0.091, 3.26, 0.093)
  // The hotel portico has a rounded street canopy and a second rail
  // immediately above the entrance, between the paired white columns.
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.093,
      e = f.shift(6.7 * Math.sin(a), -2.3 + 6.7 * Math.cos(a), -a)
    e.box(0x524f4a, 0, 3.43, -1.05, 0.671, 0.39, 2.33)
    e.box(0xbbab88, 0, 3.641, 0.121, 0.671, 0.088, 0.073)
    e.box(0xffe7aa, 0, 3.22, -0.146, 0.237, 0.061, 0.152)
  }
  f.sign(label('GRAND HOTEL YEREVAN', '#3c3935', '#fffef6', 11), 0, 3.505, 4.54, 4.96, 0.424)
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.172,
      e = f.shift(18.62 * Math.sin(a), 3.01 - 18.62 * (1 - Math.cos(a)), -a)
    rail(e, 0, 6.61, 0.018, 3.23)
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.54 - 0.394
    f.box(iron, x, 7.438, 3.29, 0.046, 3.08, 0.061)
    for (let k = 0; k < 3; k++) {
      const colour =
        i === 0 ? [0xd3272c, 0x114aaf, 0xf98722][k] : i < 0 ? [0x208545, 0xffffff, 0xb6243a][k] : 0x1c5185
      f.box(colour, x + 0.42, 8.722 - k * 0.345, 3.347 + 0.03 * k, 0.84, 0.352, 0.063)
    }
  }
  for (const side of pair) {
    for (const [u, z, r] of [
      [2.39, 3.44, 0.41],
      [4.59, 2.45, 0.624],
      [6.06, 2.41, 0.73],
      [7.52, 1.78, 0.69],
    ]) {
      const x = u * side
      cyl(0x453c39, x, 0.317, z, r * 0.79, 0.643)
      cyl(0x867460, x, 0.59, z, r * 0.91, 0.13)
      for (let j = 0; j < 3; j++)
        orb(
          [0x25422a, 0x304c27, 0x445d2b][j],
          x,
          0.92 + j * r * 0.83,
          z,
          r * (2.11 - 0.22 * j),
          r * 2.48,
          r * (2 - 0.28 * j),
        )
    }
  }
}
function ani(f, outline) {
  const pearl = 0xffedc8,
    jade = 0x364b48,
    amber = 0xd49339
  outline(45.9, 0xc69a61, (e, w) => {
    e.panel(0, -0.55, 5.28, 0.069, w, 0x39373a, 21)
    const n = Math.max(1, Math.round(w / 3.38)),
      bay = w / n
    const long = w > 40
    for (let i = 0; i < n; i++) {
      const x = centered(i, n, w)
      e.window(x, 0.24, 4.72, bay - 0.213, 0.15, i, false)
      for (let j = 0; j < 13; j++) {
        const y = 5.38 + 3.07 * j
        e.window(x, y + 0.09, y + 2.79, bay - 0.4, 0.065, i + j, false)
        if (!long) continue
        e.panel(x, y + 0.13, y + 0.499, 1.042, bay - 0.142, 0xae9879, 21)
        for (let a = 0; a < 3; a++)
          e.panel(x, y + 0.535 + a * 0.204, y + 0.574 + a * 0.204, 1.087, bay, pearl, 21)
        for (let a = -1; a <= 1; a++)
          e.panel(x + bay * a * 0.341, y + 0.11, y + 0.978, 1.082, 0.047, pearl, 21)
        // Amber wash follows the ribs after sunset. No additional light sources.
        e.panel(x - bay / 2, y + 0.135, y + 2.87, 1.099, 0.133, amber, 31)
        e.panel(x - bay / 2, y + 0.161, y + 0.431, 1.112, 0.164, pearl, 31)
      }
      if (long) e.box(pearl, x - bay / 2, 25.26, 0.52, 0.19, 39.96, 1.077)
    }
    for (let i = 0; i < 14; i++) {
      e.box(0xf0d9ae, 0, 5.25 + i * 3.07, 0.46, w + 0.28, 0.19, 1.34)
      if (long) e.panel(0, 5.167 + i * 3.07, 5.216 + i * 3.07, 1.144, w, 0xe1a759, 31)
    }
  })
  // Keep the mapped door. The street photo resolves the stone piers and
  // lettering but the panorama's camera origin is several metres along the wall.
  const entry = f.shift(0.39, 0)
  entry.box(0xead8c2, 0, 3.969, 1.464, 10.61, 0.246, 2.792)
  entry.panel(0, 0.382, 3.895, 0.428, 9.21, 0x9eb6ba, 8)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      entry.box(
        j % 2 ? 0x526866 : jade,
        s * (4.007 + j * 0.335),
        2.28,
        0.557 + j * 0.221,
        0.402,
        4.516,
        1.038 + j * 0.434,
      )
    for (let j = 0; j < 4; j++)
      entry.box(0xbdac93, s * (0.936 + j * 0.812), 1.996, 0.526, 0.056, 3.135, 0.109)
    entry.box(0xd8bb83, s * 1.74, 1.648, 0.601, 0.052, 0.72, 0.096)
    for (let j = 0; j < 3; j++) entry.panel(s * (0.834 + 1.059 * j), 3.439, 3.73, 0.602, 0.677, 0xe3b669, 31)
  }
  entry.box(jade, 0, 2.07, 0.615, 0.55, 3.797, 0.729)
  entry.box(jade, 0, 4.343, 2.723, 11.06, 1.356, 0.441)
  for (let i = 0; i < 3; i++)
    entry.box(0xc29480, 0, 0.078 + i * 0.157, 1.506, 8.7 - 0.62 * i, 0.155, 3.99 - 0.62 * i)
  entry.sign(label('ԱՆԻ  ՊԼԱԶԱ  ՀՈԹԵԼ', '#364b48', '#ffdf9a', 12), 0, 4.607, 2.966, 8.56, 0.638)
  entry.sign(label('A N I   P L A Z A   H O T E L', '#364b48', '#ffdf9a', 14), 0, 4.085, 2.973, 7.603, 0.441)
  f.box(0x84786b, 12.4, 47.96, -9.06, 15.72, 5.7, 12.2)
}
function alexander(f, outline) {
  outline(39.7, 0xdbc2b3, (e, w) => {
    const n = Math.max(1, Math.round(w / 3.86))
    for (let i = 0; i < n; i++) {
      const x = centered(i, n, w)
      for (let j = 0; j < 10; j++) {
        const y = 4.22 + j * 3.48
        e.window(x, y, y + 2.74, 2.19, 0.118, j + i, j < 4)
        if (j < 4) balcony(e, x, y - 0.15, 2.7, basalt, 0.52)
      }
      e.window(x, 0.26, 3.88, 2.34, 0.065, i)
    }
  })
  f.box(0x3b3736, 0, 6.25, 0.31, 18, 12.62, 0.7)
  for (let k = 0; k < 37; k++) f.box(0x4e4846, 0, 0.16 + k * 0.34, 0.69, 18.2, 0.25, 0.14, 0, false)
  for (let j = -3; j <= 3; j++) {
    f.window(j * 2.48, 8.96, 11.21, 1.53, 0.81, j)
    arch(f, j * 2.48, 4.83, 7.17, 0.81, 0.85, basalt)
    f.window(j * 2.48, 0.21, 3.78, 1.71, 0.84, j)
  }
  f.panel(0, 0, 4.14, 0.97, 9.72, 0xffddad, 14)
  balcony(f, 0, 4.29, 11.16, iron, 2.94)
  f.sign(label('THE  ALEXANDER', '#272324', '#ffe0ad', 10), 0, 4.12, 3.16, 8.86, 0.76)
}
function cross(f, y, h) {
  f.box(0x473e38, 0, y + h * 0.5, 0, h * 0.056, h, h * 0.068)
  f.box(0x473e38, 0, y + h * 0.68, 0, h * 0.56, h * 0.055, h * 0.068)
  for (const k of pair) f.box(bronze, k * h * 0.267, y + 0.68 * h, 0, h * 0.057, h * 0.167, h * 0.09)
}
// A folded stone roof over a polygonal drum. Open lanterns have actual
// spaces between the columns, with narrow arched lights on closed drums.
function drum(f, y, r, h, rise, tint, open = false, n = 12, roof = tint) {
  const w = 2 * r * Math.tan(PI / n),
    fold = Math.min(r * 0.45, rise * 0.53)
  for (let k = 0; k < n; k++) {
    const a = arc(k, n)
    const e = f.shift(-Math.sin(a) * r, Math.cos(a) * r, a)
    if (!open) {
      e.panel(0, y, y + h, 0.002, w + 0.01, tint)
      arch(e, 0, y + h * 0.25, y + h * 0.74, w * 0.137, 0.026, tint, 0x393736)
      e.panel(0, y + 0.17, y + h * 0.16, 0.027, w + 0.03, tint, 3)
      e.box(tint, -w * 0.477, y + h * 0.51, 0.063, 0.126, h * 0.98, 0.126)
    } else {
      e.pillar(-w / 2, 0, y, y + h, w * 0.107, tint)
      e.box(tint, 0, y + h - 0.13, 0, w + 0.1, 0.29, 0.39)
    }
    const A = [-w / 2, y + h, 0],
      B = [w / 2, y + h, 0],
      C = [0, y + h + fold, 0.03],
      D = [0, y + h + rise, -r]
    e.quad([A, B, C, C], 1, tint)
    e.quad([A, C, D, D], 1, roof, null, 0.78)
    e.quad([C, B, D, D], 1, roof, null, 0.84)
    for (const s of pair)
      e.box(
        roof,
        (s * w) / 4,
        y + h + fold / 2,
        0.05,
        Math.hypot(w / 2, fold) + 0.063,
        0.159,
        0.32,
        -s * Math.atan2(fold, w / 2),
      )
  }
  cross(f, y + h + rise, Math.min(3.4, 1.32 + r * 0.23))
}

function nave(f, w, d, h, rise, tint, roof = tint) {
  f.box(tint, 0, (h - 2) / 2, -d / 2, w, h + 2, d)
  for (const side of pair) {
    const wall = f.shift((side * w) / 2, -d / 2, (-side * PI) / 2)
    wall.panel(0, -0.25, h, 0.02, d, tint)
    wall.panel(0, -0.15, 0.65, 0.035, d, basalt)
    wall.panel(0, h - 0.95, h - 0.24, 0.04, d, tint, 2)
    wall.box(roof, 0, h, 0.09, d + 0.45, 0.24, 0.42)
    const roofEdge = (side * w) / 2
    f.quad(
      [
        [roofEdge, h, 0.01],
        [roofEdge, h, -d],
        [0, h + rise, -d],
        [0, h + rise, 0.01],
      ],
      1,
      roof,
    )
    const e = side < 0 ? f : f.shift(0, -d, PI)
    e.panel(0, -0.21, h, 0.013, w, tint)
    pediment(e.shift(0, 0.08), w + 0.15, h, rise, tint)
  }
}

function anna(f) {
  const pink = 0xf7cfaa,
    red = 0xb37157
  nave(f, 8.08, 25.1, 10.62, 4.03, pink)
  nave(f.shift(-11.58, -16.58, PI / 2), 9.18, 23.2, 10.53, 3.86, pink)
  drum(f.shift(0, -16.73), 13.3, 5.29, 7.32, 7.28, pink)
  drum(f.shift(0, -3.25), 13.21, 2.44, 3.54, 3.72, pink, true, 8)
  arch(f, 0, 0.09, 6.55, 2.62, 0.24, pink)
  portal(f, 0, 0.09, 6.55, 2.62, 0.31)
  const right = f.shift(11.72, -16.7, -PI / 2)
  arch(right, 0, 0.09, 6.55, 2.34, 0.24, pink)
  portal(right, 0, 0.09, 6.55, 2.34, 0.31)
  for (const k of pair) {
    const e = f.shift(k * 4.09, -7.91, (-k * PI) / 2)
    e.panel(0, 8.41, 9.22, 0.078, 8.33, 0xdeaf85, 3)
    for (const x of [-2.35, 1.8]) arch(e, x, 3.32, 6.89, 0.5, 0.17, pink)
  }
  for (const s of pair) arch(f, s * 3.41, 1.37, 8.43, 0.32, 0.11, pink)
  // Contrasting strips cross the paved approach to both sanctuaries.
  for (let j = 0; j < 7; j++) {
    const z = 1.08 + j * 2.14
    f.box(0xcfc7b8, 2.9, 0.022, z, 20.56, 0.058, 2.136)
    f.box(0x736b68, 2.9, 0.052, z, 20.56, 0.017, 0.327)
    for (const x of [-4.67, 4.66, 11.29]) f.box(0x867e72, x, 0.05, z, 0.29, 0.017, 2.12)
  }
  const kt = f.shift(8.66, -0.12)
  nave(kt, 4.78, 6.97, 4.77, 1.88, red, 0x846454)
  nave(kt.shift(-2.88, -3.26, PI / 2), 2.9, 5.74, 4.72, 1.74, red, 0x846454)
  arch(kt, 0, 0, 2.85, 1.01, 0.12, red)
  portal(kt, 0, 0, 2.85, 1.01, 0.18)
  cross(kt.shift(2.97, -3.11, -PI / 2), 1.66, 2.11)
  drum(kt.shift(0, -3.55), 5.96, 1.61, 2.68, 2.41, red, false, 8, 0x926952)
}
function sarkis(f) {
  belfry(f.shift(10.62, -2.31))
  const t = 0xefae78
  nave(f, 13.13, 24.58, 13, 3.04, t)
  drum(f.shift(0, -14.27), 15.52, 3.67, 5.55, 4.49, t, false, 8, 0x998270)
  for (const s of pair) {
    const side = f.shift(s * 6.09, -2.33)
    drum(side, 13, 1.47, 2.39, 2.35, t, true, 6, 0x8e6658)
    arch(f, s * 4.23, 1.96, 11.24, 0.72, 0.16, t)
    f.panel(s * 2.49, 9.48, 10.28, 0.16, 1.82, t, 3)
  }
  for (let i = -1; i <= 1; i++) arch(f, i * 1.09, 9.52, 10.64, 0.38, 0.16, t)
  for (let k = 0; k < 3; k++)
    arch(f, 0, 0.44, 2.88, 2.35 - k * 0.32, 0.17 + k * 0.066, t, [0x955a39, 0x71422c, 0x31231b][k])
  portal(f, 0, 0.44, 2.88, 1.71, 0.38)
  rosette(f, 0, 6.58, 0.21, 0.82)
  for (const k of pair) {
    for (let j = 0; j < 7; j++) f.box(bronze, k * 4.23, 2.67 + 1.24 * j, 0.24, 1.27, 0.061, 0.086)
    f.box(t, k * 6.08, 10.09, -1.99, 2.82, 5.91, 3.59)
  }
  flight(f, 11.26, 0, 0, 0.44, 3)
}
// Kond. Cross arms, a shallow side door under a circular light, arched
// openings on both storeys of the bell porch and plain faceted stone caps.
function hovhannes(f) {
  const t = 0xbe7350,
    m = 0xe5a878,
    r = 0xa66646
  const axis = f.shift(0, -1.42)
  nave(axis, 18.52, 26.21, 8.46, 3.89, t, r)
  nave(f.shift(-11.72, -12.81, PI / 2), 7.61, 23.74, 10.09, 3.19, t, r)
  for (const s of pair) {
    const wing = f.shift(s * (s > 0 ? 12.02 : 11.72), -12.81, (-s * PI) / 2)
    arch(wing, 0, 0, 2.76, 1.06, 0.175, m)
    portal(wing, 0, 0, 2.76, 1.06, 0.215, 0x854931)
    rosette(wing, 0, 4.73, 0.269, 0.552)
    arch(wing, 0, 6.1, 8.632, 0.417, 0.119, m, 0x29262a)
    for (let x of [-3.51, 3.51]) wing.box(r, x, 5.06, 0.103, 0.303, 10.12, 0.329)
    for (let x of [-7.19, 7.19]) {
      const side = axis.shift(s * 9.26, x - 13.12, (-s * PI) / 2)
      arch(side, 0, 2.99, 5.112, 0.49, 0.089, m)
    }
    for (let x of [4.39, 6.72]) {
      arch(axis, s * x, 1.83, 5.89, 0.444, 0.156, m, 0x3b3030)
      axis.box(r, s * x, 1.79, 0.143, 1.283, 0.17, 0.249)
    }
    axis.box(r, s * 8.94, 4.234, 0.135, 0.427, 8.479, 0.384)
  }
  function openArc(e, y, rad, spring, w, depth) {
    for (let j = 0; j < 18; j++) {
      const x = (j * 2 * rad) / 18 - rad,
        z = x + (2 * rad) / 18
      const height = (x) => spring + Math.sqrt(Math.max(0, rad * rad - x * x))
      const a = height(x),
        b = height(z)
      e.quad(
        [
          [x, a, depth],
          [z, b, depth],
          [z, y, depth],
          [x, y, depth],
        ],
        1,
        t,
      )
      e.quad(
        [
          [x, a, depth],
          [z, b, depth],
          [z, b, -depth],
          [x, a, -depth],
        ],
        1,
        r,
      )
      const angle = ((j + 0.5) * PI) / 18
      e.box(
        j % 4 ? m : t,
        (rad + 0.073) * Math.cos(angle),
        spring + (rad + 0.073) * Math.sin(angle),
        depth + 0.032,
        ((rad + 0.07) * PI) / 18,
        0.146,
        0.116,
        angle - PI / 2,
      )
    }
    for (let side of pair) {
      let l = w / 2 - rad
      e.box(t, side * (rad + l / 2), 0.5 * (y + spring), 0, l, y - spring, 2 * depth)
    }
  }
  function lantern(f, y, rad, h, rise, open = false) {
    const w = 2 * rad * Math.tan(PI / 8)
    for (let i = 0; i < 8; i++) {
      let a = arc(i, 8)
      const e = f.shift(-Math.sin(a) * rad, Math.cos(a) * rad, a)
      if (open) {
        e.pillar(-w / 2, 0, y, y + h - 0.837, 0.209, t)
        openArc(e, y + h, w * 0.36, y + h - 1.179, w, 0.135)
      } else {
        e.panel(0, y, y + h, 0, w + 0.01, t)
        arch(e, 0, y + 1.358, y + h - 1.35, 0.394, 0.082, m)
        e.box(r, -w * 0.48, y + h * 0.51, 0.048, 0.143, h * 0.98, 0.192)
      }
      e.box(r, 0, y + h - 0.251, 0, w + 0.061, 0.152, 0.401)
      e.box(m, 0, y + h - 0.11, 0, w + 0.151, 0.11, 0.463)
      const apex = [0, y + h + rise, -rad]
      e.quad(
        [[-w * 0.529, y + h, 0.137], [w * 0.529, y + h, 0.137], apex, apex],
        1,
        i % 2 ? 0xc57e48 : 0xd78c4c,
      )
    }
    cross(f, y + h + rise, open ? 1.35 : 1.72)
  }
  lantern(f.shift(0, -13.012), 10.798, 4.419, 6.633, 4.882)
  arch(axis, 0, 0, 3.957, 1.71, 0.15, m)
  portal(axis, 0, 0, 3.957, 1.71, 0.18)
  const bell = f.shift(-0.294, 4.68)
  for (let s of pair)
    for (let x of [-2.295, 2.295]) {
      bell.box(t, x, 3.235, s * 2.264, 0.919, 6.68, 0.953)
      bell.box(r, x, 0.374, s * 2.264, 1.104, 0.753, 1.093)
      bell.box(m, x, 5.477, s * 2.264, 1.078, 0.262, 1.106)
    }
  for (let i = 0; i < 4; i++) {
    const a = arc(i, 4)
    const e = bell.shift(-Math.sin(a) * 2.264, Math.cos(a) * 2.264, a)
    openArc(e, 7.692, 1.863, 5.536, 5.5, 0.474)
    pediment(e.shift(0, 0.478), 5.677, 7.683, 1.82, t)
    e.box(m, 0, 7.637, 0, 5.743, 0.231, 1.133)
  }
  bell.box(t, 0, 8.009, 0, 4.68, 0.784, 4.68)
  bell.box(r, 0, 8.77, 0, 3.992, 0.835, 3.992)
  lantern(bell, 9.096, 2.013, 3.284, 3.075, true)
  const [x, z] = bell.point(0, 0)
  cyl(bronze, x, 11.404, z, 0.326, 0.605)
  cyl(bronze, x, 11.077, z, 0.481, 0.103)
}
function cityHall(f, outline) {
  const t = 0xe0b384
  outline(23.8, t, (e, w) => {
    if (e.z > -1 && w > 30) {
      const n = Math.round(w / 5.4)
      for (let j = 0; j < n; j++) {
        const x = centered(j, n, w)
        arch(e, x, 1.11, 20.8, 0.86, 0.27, t)
        e.box(t, x - w / n / 2, 11.74, 0.57, 1.33, 23.86, 1.34)
        for (let k = 0; k < 6; k++) {
          const alpha = (PI * (k + 0.5)) / 6
          e.box(
            0xc99869,
            x + 2.61 * Math.cos(alpha),
            20.96 + 2.61 * Math.sin(alpha),
            0.58,
            1.53,
            0.31,
            1.36,
            alpha + PI / 2,
          )
        }
      }
    } else {
      const n = Math.floor(w / 3.14)
      for (let i = 0; i < n; i++) e.window(centered(i, n, w), 2.63, 21.13, 1.23, 0.087, i, false)
    }
  })
  f.box(t, 0, 11.73, -2.36, 10.77, 24.66, 6.43)
  f.panel(0, 0.05, 22.58, 0.91, 10.69, 0xefd0a6)
  f.window(0, 0.09, 5.18, 5.22, 0.96, 4)
  f.sign(label('ԵՐԵՎԱՆԻ ՔԱՂԱՔԱՊԵՏԱՐԱՆ', '#855436', '#ffebbd', 12), 0, 6.34, 1.06, 9.47, 0.87)
  for (let i = 0; i < 9; i++) f.panel(0, 9 + i * 1.45, 10.39 + i * 1.45, 0.975, 6.81, 0xd59c62, 2 + (i % 3))
  tricolor(f, 0, 29, -2, 3.76)
  const tower = f.shift(36.72, -9.44)
  tower.box(t, 0, 22.94, 0, 9.47, 46.67, 9.26)
  tower.box(0x527581, 0, 48.94, 0, 9.33, 5.66, 9.02)
  for (let i = 0; i < 4; i++) {
    const a = arc(i, 4),
      e = tower.shift(-4.77 * Math.sin(a), 4.77 * Math.cos(a), a)
    e.panel(0, -0.18, 46, 0.069, 9.57, 0xf0d2a9)
    for (let j = -1; j < 2; j++)
      arch(e, j * 2.48, 5 + Math.abs(j) * 6, 28 - 3.86 * Math.abs(j), 0.43, 0.13, t)
    for (let j = 0; j < 12; j++) {
      const a = arc(j, 12)
      e.box(basalt, 3.63 * Math.sin(a), 39.22 + 3.63 * Math.cos(a), 0.156, 0.19, 0.56, 0.13, -a)
    }
    e.box(iron, 0.54, 39.94, 0.23, 0.21, 2.19, 0.16, -0.61)
    e.box(iron, 0, 38.03, 0.27, 0.18, 2.51, 0.14)
    for (let j = 0; j < 4; j++) e.box(0x365660, 0, 46.68 + j * 1.49, 0.02, 9.53, 0.13, 0.22)
  }
}
function market(f, outline) {
  coveredMarket(f, outline, arch)
}
function gallery(e, w, h) {
  e.cornice(w, h, 0.54, basalt)
  const n = Math.floor(w / 3.85)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 3; i++) {
      const x = centered(j, n, w),
        y = 1.07 + (i * (h - 1.35)) / 3
      e.window(x, y, y + (h - 1.35) / 3 - 1.16, 1.49, 0.09, j)
    }
}
function residence(f, outline, level) {
  const tint = 0xf0debc
  outline(12.21, tint, (e, w) => {
    e.cornice(w, 12.17, 0.68, tint)
    const n = Math.floor(w / 4.22)
    for (let j = 0; j < n; j++) {
      const x = centered(j, n, w)
      arch(e, x, 1.27, 4.33, 1, 0.123, tint)
      e.window(x, 7.48, 10.18, 1.91, 0.23, j)
    }
  })
  const portico = f.shift(0, -16.95)
  portico.box(tint, 0, 6.07, -3.7, 26.37, 13.81, 7.36)
  portico.panel(0, -2, 13.48, 0.13, 26.37, tint)
  pediment(portico.shift(0, 2.73), 18.79, 14.37, 3.04, tint)
  portico.box(tint, 0, 13.53, 1.86, 18.46, 1.29, 2.41)
  for (const k of [-7.88, -3.46, 3.46, 7.88]) portico.pillar(k, 2.26, 1.46, 13.29, 0.63, tint)
  arch(portico, 0, 1.04, 9.64, 3, 0.22, tint, 0x756558)
  portico.panel(0, 1.35, 5.68, 0.29, 3.09, 0x543e2f, 21)
  rail(portico, 0, 6.71, 1.64, 13.91, basalt)
  cyl(0x997348, 0, 15.498, -13.83, 0.86, 0.29, PI / 2)
  rosette(portico, 0, 15.498, 3.326, 0.811)
  for (const k of pair) {
    portico.window(k * 5.61, 1.75, 5.44, 1.79, 0.363)
    arch(portico, k * 5.61, 7.39, 10.66, 1.021, 0.366, tint)
    for (const x of [3.46, 7.88]) {
      portico.box(tint, k * x, 12.977, 2.27, 2.05, 0.324, 2.22)
      for (let j = -2; j <= 2; j++)
        portico.box(0xe3c596, k * x + j * 0.281, 12.59, 2.94, 0.143, 0.752, 0.239, -0.126 * j)
    }
  }
  portico.box(tint, 0, 6.57, 1.11, 14.16, 0.41, 2.27)
  portico.box(tint, 0, 5.44, 0.743, 3.75, 0.239, 1.061)
  for (let i = -17; i <= 17; i++) portico.box(tint, i * 0.519, 13.871, 3.145, 0.181, 0.24, 0.274)
  flight(portico, 13.35, 2.43, 0.32, 1.72, 9)
  for (let i = -6; i <= 6; i++) {
    const x = i * 5.24,
      z = 10.18,
      y = level(x, z)
    const fence = f.shift(x, z)
    fence.box(basalt, 0, y + 0.18, 0, 5.24, 0.48, 0.53)
    fence.box(0xb07655, 2.41, y + 1.36, 0, 0.68, 3.06, 0.77)
    for (let k = -9; k <= 8; k++) fence.box(iron, k * 0.27, y + 1.55, 0, 0.057, 2.76, 0.08, 0, false)
    fence.box(iron, 0, y + 2.34, 0, 5.23, 0.11, 0.12)
    fence.box(0xe3ba8e, 2.41, y + 2.973, 0, 0.89, 0.215, 0.998)
    for (let j = 0; j < 8; j++) fence.box(0x87583d, 2.41, y + 0.278 + j * 0.322, 0, 0.717, 0.042, 0.796)
    if (Math.abs(i + 0.46) < 2.22) orb(0xffefce, x + 2.41, y + 3.509, z, 0.796)
    solid(x, z, 5.24, 0.61, y - 1, 4)
  }
  solid(0, -20.65, 26.3, 7.39, 0, 13)
}
