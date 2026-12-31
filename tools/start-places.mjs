import { mamikonyan, charentsPoet, hotelStop, facultyStop } from '../src/ringPlan.js'
import { charentsLunch, breakfast } from '../src/charentsPlan.js'
import { paintedRoom, hanraStops } from '../src/hanraPlan.js'
import { cafeView, paintedWalk } from '../src/hayatPlan.js'
import { rustaveliWalk, vineCourtStop, vineStop, schoolStop } from '../src/rustaveliPlan.js'
import { amiryanVisit } from '../src/amiryanPlan.js'
import { conductor, filmSchool } from '../src/kingPapPlan.js'
import { bellVisit, presidentVisit, hayasaVisit, hotelLift } from '../src/paronyanPlan.js'
import { waterside, schoolViewpoint, museumStart, powerHouse } from '../src/moskovyanWalk.js'
import { asue, myHotel } from '../src/nalbandyanPlan.js'
import { squareStops } from '../src/sakharovPlan.js'
import { albaStop } from '../src/albaPlan.js'
import { market } from '../src/vernissagePlan.js'
import { recital, youthView } from '../src/moskovyanPlan.js'
import { courtView } from '../src/abovyanCourt.js'
import { studioDoor, stairVisit, oldPost } from '../src/saryanPlan.js'
import { churchWalk, pushkin } from '../src/pushkinPlan.js'
import { khnko } from '../src/teryanPlan.js'
import { arnoStop } from '../src/babajanyanPlan.js'
import { shopVisit } from '../src/cityShopPlan.js'
import { narDos } from '../src/narDosPlan.js'
import { kogh } from '../src/koghPlan.js'
import { bankStart, courtStart } from '../src/aramCourts.js'
import { summerView } from '../src/summerPlan.js'
import { movieNight } from '../src/cinemaPlan.js'
import { railTour } from '../src/railwayPlan.js'
import { kozern } from '../src/kozernPlan.js'
import { westTour } from '../src/westPlan.js'
import { arshak } from '../src/printPlan.js'
import { here as tramView } from '../src/norkPlan.js'
import { kilikia } from '../src/kilikiaPlan.js'
import { stations } from '../src/metroPlan.js'
import { tumanyanLift } from '../src/tashirPlan.js'
import { lavash } from '../src/sites.js'
import { shahumyan, artsWalk, isahakyan, gorge, cathedral, aznavour } from '../src/streets.js'
import { northDining } from '../src/northPlan.js'
import { patioStop } from '../src/squarePatioPlan.js'
import { workViews } from '../src/kentronWorksPlan.js'
import { parliamentWalk } from '../src/cascadeRoute.js'

// The game still owns how each visit begins. Put just the coordinates of
// named shortcuts into the manifest, before any 3D requests. Use the actual
// plans at build time so no street renderer has to be imported to find them.
export function startPlaces() {
  const tours = {
    'parliament-walk':parliamentWalk, 'park-coffee':waterside, 'pushkin-school':schoolViewpoint,
    'pushkin-garden':courtView, haypost:oldPost, lesson:recital, theatre:youthView,
    zoravor:churchWalk, 'saryan-steps':stairVisit, saryan:studioDoor,
    pushkin:pushkin.find(q=>q.id===533016566), teryan:khnko, arno:arnoStop,
    cinema:movieNight, cityshop:shopVisit, nardos:narDos[1], kogh:kogh[0],
    mamikonyan, 'charents-monument':charentsPoet, messier:hotelStop, aspu:facultyStop,
    nuryan:breakfast, charents:charentsLunch, chess76:hanraStops.find(q=>q.name==='The chess table'),
    rosette:hanraStops[1], governor:hanraStops[3], hanra:paintedRoom, painted:paintedWalk,
    vinecourt:vineCourtStop, vines:vineStop, school23:schoolStop, rustaveli:rustaveliWalk,
    railway:railTour[0], conductor, filmSchool, sakharov:squareStops[0],
    bells:bellVisit, president:presidentVisit, hayasa:hayasaVisit, panorama:hotelLift,
    poet:museumStart, engineers:powerHouse, myhotel:myHotel, economics:asue, alba:albaStop,
    parliament:kozern[0], hamalir:westTour[0], arena:arshak[0], kilikia:kilikia[0],
    aznavour:aznavour[0], cathedral:cathedral[0], artists:artsWalk.find(q=>q.tour==='Walk to the easels'),
    garden:shahumyan.find(q=>q.tour==='Walk the garden')
  }
  const places = {
    ...workViews, metro:stations[2].door, youthMetro:stations[1].door, marshalMetro:stations[0].door,
    sorriso:northDining.find(q=>q.title==='SORRISO').walk.at(-1),
    'aram-courts':courtStart, 'aram-54':bankStart, 'summer-hall':summerView,
    'square-terrace':patioStop.walk[0], isahakyan:isahakyan.find(q=>q.id===31869252).walk[0],
    vernissage:market.world(5.62,22.68), rush:{x:-5760,z:3243}, hayat:cafeView,
    amiryan:amiryanVisit(), paronyanrow:{x:-6958.3,z:2896.2}, westgate:{x:-6632.3,z:2678},
    proshyan:{x:-6922.01,z:2341.7}, khorovats:kozern.find(q=>q.name==='Khorovats'),
    demirchyan:kozern.find(q=>q.name==='Parliament west gate'), cableway:tramView,
    river:gorge.find(q=>q.driveFrom).driveFrom, pavel:{x:-6023.34,z:3344.26},
    tashir:tumanyanLift.walk[0], lavash:lavash.world(0,6.51),
  }
  for (const [key,tour] of Object.entries(tours)) places[key]=tour.lookout
  return Object.fromEntries(Object.entries(places).map(([name,p])=>{
    if (!Number.isFinite(p?.x) || !Number.isFinite(p?.z)) throw Error('Missing arrival '+name)
    return [name,[+p.x.toFixed(2),+p.z.toFixed(2)]]
  }))
}
