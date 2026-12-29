import { regionalIndex } from './cityRecords.js'
import { extraMeals } from './pushkinFood.js'
import { ai9Frame } from './campusNinePlan.js'
import { southwestStops } from './southwestPlan.js'
import { downtownStops } from './downtownPlan.js'
import { gardenStops } from './aygestanPlan.js'
import { isakovStops } from './noragyughPlan.js'
import { plazaVisits } from './plazaPlan.js'
import { southVisits } from './southPlan.js'
import { campusVisits } from './campusPlan.js'
import { streetExtras } from './shopPlan.js'
import { avenueVisits } from './prospectPlan.js'
import { hillCards } from './cascadePlots.js'
import { addressGuide } from './addressGuide.js'
import { Vector3 } from 'three'
import { cityPoint } from './republicPlan.js'
import { frame, hill, lavash } from './sites.js'
import { avenuePoint } from './northPlan.js'
import { sarian, postOffice } from './saryanPlan.js'
import { schoolYard, pondCounter } from './moskovyanWalk.js'
import { hall } from './summerPlan.js'
import { shopCourt } from './abovyanCourt.js'
import { dolmama, tamanyan, zoravor } from './pushkinPlan.js'
import { aramSites, aramCounters } from './aramPlan.js'
import { hotelWing, foyer } from './kingPapPlan.js'
import { centreShops, centreSites } from './centrePlan.js'
import { hillLookouts } from './paronyanPlan.js'
import { westShops } from './kondPlan.js'
import { church } from './cathedralPlan.js'
import { gerdaCard, gerdaSite } from './gerdaMemorialPlan.js'
import { muralCards } from './muralGuide.js'
import { matenadaranCards } from './matenadaranVisits.js'
import { ground } from './terrain.js'

const front = (q) => frame(q.x - 6000, q.z + 3000, q.angle)
const entries = [
  [foyer.world(4.92,.72),5.01,'Sos Sargsyan Theatre','Համազգային թատրոն',
    'Sos Sargsyan founded Hamazgayin in 1991. Follow the slope of the stone above the dark lobby to its highest point. That’s where you’ll find the entrance on Henri Verneuil Street.'],
  ...extraMeals.map(q=>[q.entrance,3.45,q.name,q.hy,q.story]),
  [
    ai9Frame.world(1.92,1.61),
    6.72,
    'AI9 Startup Campus',
    'Իսահակյան 9',
    'The old Triumph restaurant in Circular Park became a startup campus. Look for the perforated red corner and the terrace on the park side. Try BOXX coffee by the main doors.',
  ],
  [
    hall.world(0, 21.6),
    3.36,
    'Moscow Cinema · Summer Hall',
    'Կինո Մոսկվա · Ամառային դահլիճ',
    'The 1966 open-air hall tucked its seats between the old cinema wings. This is an imagined reopening. Walk beneath the seats, climb the middle stair and turn along either aisle.',
  ],
  [
    pondCounter.world(-2.8, 0.77),
    3.71,
    '202°F by the pond',
    'Մոսկովյան 6/10',
    'The front door faces the water. Walk between the striped chairs and press E for coffee. From the terrace you can see the blue roof of Poplavok across the pond.',
  ],
  [
    schoolYard.world(4.73, 0.61),
    5.183,
    'Pushkin School',
    'Մոսկովյան 17 · Թիվ 8 դպրոց',
    'The school and the bust in its courtyard honour Alexander Pushkin. Find the three white doors, then look up. Nine pale panels stand out from the dark red stone around them.',
  ],
  [
    { x: -6205.54, z: 2916.82 },
    9.462,
    'The curved glass stair',
    'Թումանյան 31/3',
    'Look between the school and the long rows of apartment windows. The stair fills a gap barely four metres wide. Its windows turn the corner under a curved roof.',
  ],
  [
    { x: -5368.39, z: 3666.61 },
    7.304,
    'The yellow balconies',
    'Թումանյան 6',
    'Find the pair of pale rails above the shops. One floor higher, the balcony stretches across several windows under a deep yellow canopy.',
  ],
  [
    { x: -6375.23, z: 3105.13 },
    7.165,
    'The stairwell on Pushkin',
    'Պուշկինի 37',
    'The tall, narrow windows light the landings between floors. Look at how the balcony rails and window frames change from one flat to the next.',
  ],
  [
    hotelWing.world(454, -2.34),
    22.18,
    'The tower at No. 15',
    'Ամիրյան 15',
    'Look for the deeper stack of balconies in the middle. Count the windows enclosing some of them. Then look down at the narrow tile band over the shops.',
  ],
  [
    hotelWing.world(448.825, 1.691),
    5.822,
    'The tile band',
    'Ամիրյան 15',
    'Look for the ribbon of colored tiles above the storefronts. A second building rises just behind it. The balconies get wider toward the middle.',
  ],
  [
    hotelWing.world(562.03, 20.414),
    7.847,
    'Under Amiryan 20',
    'Ամիրյան 20',
    'The red awnings are next to a vaulted passage. Walk in and look back at the street through the arch.',
  ],
  [
    hotelWing.world(511.067, -10.212),
    6.467,
    'The courtyard at No. 23',
    'Ամիրյան 23',
    'The two wings step toward the street. Walk between them to see the stonework behind the trees.',
  ],
  [
    hotelWing.world(562.522, -2.415),
    14.824,
    'The blue glass bank',
    'Ամիրյան 23/1',
    'The narrow end of the building faces the street. Follow the side of the bank to see how far the building continues back into the block.',
  ],
  [
    hotelWing.world(578.835, 19.436),
    5.023,
    'Amiryan 22',
    'Ամիրյան 22',
    'This low apartment house sits beside a fifteen-storey tower. Look for the striped shades above two stone balconies and ironwork on the top floor.',
  ],
  [
    hotelWing.world(218.455, -11.93),
    6.415,
    'Yeghishe Charents School No. 67',
    'Եղիշե Չարենցի անվան թիվ 67 դպրոց',
    'Look past the flower stalls at No. 9. A row of round windows runs under the gable. The school bears the name of the poet Yeghishe Charents.',
  ],
  [
    hotelWing.world(244.195, 26.891),
    7.872,
    'Amiryan courtyard arch',
    'Ամիրյան 8–10',
    'Between Nos. 8 and 10 the apartments continue above an arched passage. Walk under the vault to see the buildings behind the shops.',
  ],
  [
    hotelWing.world(330.11, 24.377),
    11.15,
    'Amiryan 12',
    'Ամիրյան 12',
    'Follow the perforated panels up from the shops. They move sideways on each floor. Some families have enclosed their balconies with glass. Others still have an open view of the street.',
  ],
  [
    hotelWing.world(319.54, -2.917),
    8.628,
    'The balconies of Amiryan 13',
    'Ամիրյան 13',
    'Look to the right for three stone balconies under the small gable. The ochre building next door is just two floors high.',
  ],
  [
    hotelWing.world(375.68, -3.445),
    5.46,
    'Mashtots 18',
    'Մաշտոցի 18',
    'Look for the tall staircase window and the dark corner shop. Turn the corner to follow the long side of the building along Mashtots Avenue.',
  ],
  [
    hotelWing.world(51.08, -6.53),
    6.489,
    'King Pap 3',
    'Պապ թագավորի 3',
    'Step into the recess between the apartment wings. Three arches span the upper balconies. The shops continue around both sides of the courtyard.',
  ],
  [
    hotelWing.world(177.243, -0.83),
    6.19,
    'King Pap 7',
    'Պապ թագավորի 7',
    'Follow the long stone balustrade above the shops. Turn around to see the dormer windows on the old school across the road.',
  ],
  ...[...southwestStops, ...downtownStops, ...gardenStops].map((q) => [
    q.card,
    q.card.height,
    q.name,
    q.hy,
    q.card.caption,
  ]),
  ...isakovStops.map((q) => [q.card, q.card.height, q.name, q.hy, q.card.caption]),
  ...plazaVisits.map((q) => [{ x: q.x - 6000, z: q.z + 3000 }, q.height, q.name, q.hy, q.caption]),
  ...southVisits.map((q) => [{ x: q.x - 6000, z: q.z + 3000 }, q.height, q.name, q.hy, q.caption]),
  ...campusVisits.map((q) => [{ x: q.x - 6000, z: q.z + 3000 }, q.height, q.name, q.hy, q.caption]),
  ...avenueVisits.map((q) => [q.anchor, q.height, q.name, q.hy, q.caption]),
  ...hillCards,
  ...hillLookouts.map(({ card, name, hy }) => [card, card.height, name, hy, card.caption]),
  [
    { x: -6534.3, z: 1919.2 },
    12,
    'Gevorg Emin 8',
    'Գևորգ Էմինի 8',
    'Look for the deep green glazing, white frames and rust-colored planter boxes. Across the road, the Cascade Hills apartments climb the slope.',
  ],
  [
    cityPoint(7, -135),
    12,
    'History Museum & National Gallery',
    'Հանրապետության հրապարակ',
    'The History Museum of Armenia and the National Gallery share this building. Look above the central arch for the upper galleries. Press Y by the pool to see the fountain show.',
  ],
  [
    cityPoint(74, -71),
    15,
    'Government House',
    'Հանրապետության հրապարակ',
    'The clock tower marks a gateway through Government House. Follow the arches around the square and look back at the clock from the fountains.',
  ],
  [
    cityPoint(-57, 46),
    8,
    'Armenia Marriott',
    'Հանրապետության հրապարակ',
    'The hotel faces the oval at Republic Square. Follow the façade around the corner onto Amiryan for Sherep.',
  ],
  [
    avenuePoint(0, -55),
    9,
    'Yerevan Opera',
    'Ազատության հրապարակ',
    'The Opera and Philharmonic halls share this rounded building. Walk toward Swan Lake to find Arno Babajanyan at the piano.',
  ],
  [
    hill.world(0, 2),
    6,
    'Cascade',
    'Կասկադ',
    'The sculpture garden leads to five terraced stair flights. Climb either side and hold Q to look back toward Ararat. Turn left at the last landing and follow the fenced path to Monument.',
  ],
  [
    { x: -5930, z: 1928 },
    10,
    'The obelisk',
    'Մոնումենտ',
    'The obelisk rises above the terrace spanning Saralanj Highway. Face south for the city and Ararat, or take the north steps toward Azatutyan Avenue.',
  ],
  [
    church.world(0, 26),
    17,
    'Saint Gregory the Illuminator',
    'Սուրբ Գրիգոր Լուսավորիչ',
    'A central cathedral and two smaller chapels rise above the long approach. Follow the stairs down toward the park.',
  ],
  [
    lavash.world(0, 1.3),
    3.65,
    'Lavash',
    'Թումանյան 21',
    'Look for the planters along the terrace. Enter and follow the aisle through the dining room to find Armen and his khinkali.',
  ],
  [gerdaSite.world(0, 0), 1.45, gerdaCard.name, gerdaCard.hy, gerdaCard.story, gerdaCard.more],
  ...muralCards,
  ...matenadaranCards,
  [
    sarian.world(-3.49, 1),
    5.5,
    'Martiros Saryan House-Museum',
    'Սարյան 3',
    'The rounded stair window marks the house-museum of painter Martiros Saryan. Walk through the stone arch to see the gallery in the game.',
  ],
  [
    shopCourt.world(0, 0.83),
    10,
    'Abovyan 8/1',
    'Աբովյան 8/1',
    'Count thirteen floors from the garden. The lowest two were designed for businesses, with 33 apartments above. Look beside the path for the pink stone pulpulak.',
  ],
  [
    postOffice.world(0, 10.11),
    8,
    'Former HayPost tower',
    'Սարյան փողոց',
    'In October 2026 the old tower still stood above the fence at 22 Saryan. The towers on the board show the proposed World Trade Center.',
  ],
  [
    tamanyan.world(0, 1.85),
    6,
    '25 Pushkin',
    'Պուշկինի 25',
    'Look for three projecting bays. The stone uprights frame recessed windows and open balustrades.',
  ],
  [
    zoravor.world(0, 3),
    6,
    'Zoravor Church',
    'Զորավոր Սուրբ Աստվածածին',
    'This church sits inside the block. Walk through the passage and look back to see how the courtyard is tucked between apartment buildings.',
  ],
  [
    dolmama.world(-5.73, 1),
    4.2,
    'Dolmama',
    'Պուշկինի 10',
    'Look for green shutters, the hanging sign and the vine over the doorway. Above them are narrow iron balconies.',
  ],
]
const notes = {
  afro: 'Afrolab is the coffee end of Collective on Pushkin. Find the little takeout window beside the striped terrace and press E to order.',
  dargett:
    'Look for the orange chairs under the dark canopy. Press E at the entrance for the menu, or follow the passage on the right into the courtyard.',
  zero: 'Look above the café for the half-round window in the little gable. Press E by the door for espresso and cheesecake.',
  coffeehouse: 'A small iron balcony hangs above the tan awning. Press E by the door for coffee or cocoa.',
  republica:
    'Follow the lane between the apartments at No. 7 and the school gate. The hotel entrance is set back behind the shops, between a slatted terrace and a glass stair wall.',
  manukyan:
    'Built in 1910, this was the home of Aram Manukyan, a founder of the First Republic of Armenia. The arch led to the courtyard. Look for his memorial plaque beside it.',
  mansion: 'At 44 Aram, look up at the corner turret and the iron balcony on the dark stone façade.',
  sogh: 'At 7 Aram, look for a low stone house among much taller neighbours. White window frames stand out against the red and charcoal tuff.',
  bank: 'This dark tuff bank building dates to 1902. Follow the arches around the corner to Koghbatsi. The drive by the pink kiosk leads through the clinic to a second yard.',
  holiday:
    'Look above the bookshop. A low, dark stone façade stands in front of the hotel’s blue glass. An open passage on the right leads into the block.',
  national:
    'Look for the brass canopy and the line of red awnings. Across the street, the apartment balconies sit inside double-height arches.',
  hrip: 'The former Hripsime Girls’ School has a raised central hall. Look for the small rounded dormers in the metal roof on either side.',
  sherep:
    'Sherep means ladle in Armenian. Look for a little ladle over the Armenian and English signs beside the glass door. Press E by the door to order from the game menu.',
  vino: 'This wine bar faces Saryan Street. Look under the awning for the bottle shelves and barrel tables. Come back in the evening for the street crowd.',
  tapas:
    'Tapastan is a neighbour of In Vino on Saryan. Look for the pavement seating and walk over to the door to see the menu.',
}
for (const q of [...aramSites, ...centreSites, ...centreShops, ...westShops, ...aramCounters]) {
  if (q.key === 'dolma') continue
  const line =
    notes[q.key] ||
    (q.items && q.items[0]
      ? 'On the game menu at ' +
        q.name +
        ' — ' +
        q.items[0][0] +
        ' for ֏' +
        q.items[0][1].toLocaleString('en-US') +
        '. Approach the entrance and press E to see the other choices.'
      : null)
  if (!line) continue
  entries.push([
    q.key === 'republica' ? front(q).world(4.433, 1.779) : front(q).world(0, q.items ? 1.1 : 1.35),
    q.items ? 3.95 : Math.min(6, q.height * 0.73),
    q.name,
    q.hy,
    line,
  ])
}

export function buildingGuide(camera, streets, open) {
  const root = document.getElementById('buildingGuide')
  const view = new Vector3(),
    dir = new Vector3()
  const places = entries.map(([p, h, name, hy, story, more]) => {
    const pin = document.createElement('button')
    pin.textContent = 'i'
    pin.title = name + ' · N for the central marker'
    pin.setAttribute('aria-label', 'About ' + name)
    pin.setAttribute('aria-haspopup', 'dialog')
    pin.hidden = true
    const entry = {
      pos: new Vector3(p.x, ground(p.x, p.z) + h, p.z),
      pin,
      name,
      hy,
      story,
      more,
      range: h >= 8 ? 124 : h >= 5 ? 66 : 36,
    }
    pin.onclick = () => open(entry)
    root.append(pin)
    return entry
  })
  const addresses = regionalIndex(streets, net => addressGuide(net.blocks, streetExtras, true))
  const badge = document.createElement('button')
  badge.textContent = 'i'
  badge.hidden = true
  badge.setAttribute('aria-haspopup', 'dialog')
  root.append(badge)
  // Keep the marker clear of Aram's head when looking straight at a door.
  function screenY() {
    const y = (1 - view.y) * 0.5
    return Math.round(innerHeight * (Math.abs(view.x) < 0.117 && y > 0.34 ? 0.34 : y))
  }
  let primary = null
  badge.onclick = () => {
    if (primary) open(primary)
  }
  return {
    get addresses() { return addresses().count },
    nearest: () => primary,
    update(hidden, walker) {
      primary = null
      if (root.hidden !== hidden) root.hidden = hidden
      if (hidden) return
      const visible = []
      let best = Infinity
      for (const q of places) {
        const d = q.pos.distanceTo(camera.position)
        q.visible = false
        if (d > q.range || d < 2.3) continue
        view.copy(q.pos).project(camera)
        if (view.z >= 1 || view.z < 0 || Math.abs(view.x) > 0.94 || view.y > 0.72 || view.y < -0.64) continue
        dir.subVectors(q.pos, camera.position).normalize()
        if (streets.rayDistance(camera.position, dir, d) < d - 1.7) continue
        const x = Math.round(((view.x + 1) * innerWidth) / 2),
          y = screenY()
        const cost = Math.abs(view.x) + d * 0.002
        visible.push({ q, x, y, cost })
      }
      const shown = []
      for (const item of visible.sort((a, b) => a.cost - b.cost)) {
        const { q, x, y, cost } = item
        if (shown.some((m) => Math.abs(m.x - x) < 50 && Math.abs(m.y - y) < 48)) continue
        if (cost < best) {
          best = cost
          primary = q
        }
        q.pin.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
        q.visible = true
        shown.push(item)
        if (shown.length === 2) break
      }
      // Landmark pins stay visible unless a marker at a walking stop
      // would overlap one. Reuse the same address button across all blocks.
      const landmark = primary
      let marker
      if (!landmark || walker)
        addresses().nearby(walker?.x ?? camera.position.x, walker?.z ?? camera.position.z, (q) => {
          const atStop =
            walker && q.stop && (walker.x - q.stop.x) ** 2 + (walker.z - q.stop.z) ** 2 < 1.62 ** 2
          if (landmark && !atStop) return
          q.pos ??= new Vector3(q.x, ground(q.x, q.z) + q.h, q.z)
          view.copy(q.pos).project(camera)
          if (view.z >= 1 || view.z < 0 || Math.abs(view.x) > 0.71 || Math.abs(view.y) > 0.59) return
          const d = q.pos.distanceTo(camera.position)
          // A menu, ATM or café directly below a façade can steal the only
          // address marker. Favour this wall only at its exact walking stop
          // and only if the player is facing it. Turning away still selects shops.
          const visiting = atStop && Math.abs(view.x) < 0.285
          if (landmark && !visiting) return
          const cost = Math.abs(view.x) + d * 0.018 - (q.named ? 0.132 : 0) - (visiting ? 1.1 : 0)
          if (cost >= best) return
          dir.subVectors(q.pos, camera.position).normalize()
          if (streets.rayDistance(camera.position, dir, d) < d - 0.55) return
          const x = Math.round(((1 + view.x) * innerWidth) / 2),
            y = screenY()
          marker = { x, y }
          badge.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
          badge.title = q.name
          badge.setAttribute('aria-label', 'About ' + q.name)
          primary = q
          best = cost
        })
      if (marker)
        for (const p of shown)
          if (Math.abs(marker.x - p.x) < 50 && Math.abs(marker.y - p.y) < 48) p.q.visible = false
      for (const q of places) if (q.pin.hidden === q.visible) q.pin.hidden = !q.visible
      badge.hidden = !primary || !!primary.pin
    },
  }
}
