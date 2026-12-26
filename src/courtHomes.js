import survey from './courtSurvey.json' with { type: 'json' }
import { enclosed, condenser } from './livedIn.js'
import { dress } from './frontDress.js'

// Building names from OSM ways, separate from the existing shop node atlas.
const signs = [
  [[1174041842, 1300700540, 1303472476], 'COFFEE HOUSE  prime', '#252728', '#eee1c8'],
  [[31822890], 'QUEEN BURGER', '#9c2920', '#ffdc80'],
  [[307055083], 'ԱԿՈՌԻ', '#393021', '#fae7bf'],
  [[382347591], 'GETAP', '#0e3c31', '#ffefc1'],
  [[485551782], '88  ՍՈՒՊԵՐՄԱՐԿԵՏ', '#b5261e', '#ffffff'],
  [[1032904026], 'ԹԵՅԻ ՏՆԱԿ', '#265041', '#fff5da'],
  [[1119122383], 'AMAR', '#453123', '#efc998'],
  [[1161383134], 'Accent', '#282929', '#efcd98'],
  [[1161386543], 'BEER KEG', '#623820', '#ffdc9c'],
  [[1227579985], 'ART LUNCH', '#993721', '#ffffff'],
  [[1237628782], 'PARADE', '#657657', '#fff6dc'],
  [[1268253892], 'WILDBERRIES', '#a92391', '#ffffff'],
  [[1268253893], 'Թ Ա Ջ', '#292727', '#ffde9b'],
  [[1279448214], 'Chirch shop', '#693938', '#ffecd2'],
  [[1297896680], 'FEIN', '#4b4542', '#f4ebe5'],
  [[1346290390], 'M O N T A L E', '#383828', '#f5deab'],
  [[1455272710], 'Telcell', '#dd550e', '#ffffff'],
  [[49173260], 'ՀԱՊՀ   •   17', '#224065', '#ffffff'],
  [[49304653], 'ՀԱՊՀ   •   13', '#224065', '#ffffff'],
  [[56071054], 'ՀԱՊՀ   •   14', '#224065', '#ffffff'],
]
const menu = signs.length
export const yardLabels = {
  bus: menu + 2,
  wash: menu + 3,
  carRoof: menu + 4,
  hobbyHy: menu + 5,
  hobby: menu + 6,
  hotel: menu + 7,
  araratBank: menu + 8,
  evoca: menu + 9,
  vardClinic: menu + 10,
  vardLight: menu + 11,
  vardSale: menu + 12,
  vardTour: menu + 13,
  academyTop: menu + 14,
  academyBottom: menu + 15,
  zigzag: menu + 16,
  zigLatin: menu + 17,
  unibank: menu + 18,
  aniv: menu + 19,
  material: menu + 20,
  service: menu + 21,
  wineWindow: menu + 22,
  bluePharmacy: menu + 23,
  ineco: menu + 24,
  coffeeman: menu + 25,
  proshyan42: menu + 26,
  taxiOffice: menu + 27,
  proshyanRx: menu + 28,
  supermarket: menu + 29,
  demirShop: menu + 30,
  edu: menu + 31,
  forum: menu + 32,
  miniMarket: menu + 33,
  oilBays: menu + 34,
  bank21: menu + 35,
  works: menu + 36,
  phygital: menu + 37,
  urartu: menu + 38,
  dzoraberd: menu + 39,
  canali: menu + 40,
  brioni: menu + 41,
  sportPoint: menu + 42,
  aviatrans: menu + 43,
  aviatransHotel: menu + 44,
  market88: menu + 45,
  courtyardBread: menu + 46,
  courtyardHy: menu + 47,
  vella: menu + 48,
  sos: menu + 49,
  theatreHy: menu + 50,
  tawouk: menu + 51,
  sport: menu + 52,
  ringo: menu + 53,
  ringoMenu: menu + 54,
  autoWash: menu + 55,
  sonax: menu + 56,
  washHy: menu + 57,
  lanBar: menu + 58,
  lanCoffee: menu + 59,
  lanSide: menu + 60,
  haous: menu + 61,
  thaiPlace: menu + 62,
  medAkra: menu + 63,
  imac: menu + 64,
  bayHy: menu + 65,
  bayRu: menu + 66,
  dar: menu + 67,
  translations: menu + 68,
  land301: menu + 69,
  decant: menu + 70,
  apothecary: menu + 71,
  apteka: menu + 72,
  drinks: menu + 73,
  inadentHy: menu + 74,
  inadent: menu + 75,
  clinicPlate: menu + 76,
  clinicID: menu + 77,
  modernCafe: menu + 78,
  salsaViva: menu + 79,
  medUni: menu + 80,
  heratsi: menu + 81,
  bloom: menu + 82,
}
export const courtTitles = [
  ...signs.map(([, ...row]) => row),
  ['', '#eee4d4', '#251d16'],
  ['ՊԱՏՎԻՐԵԼ   •   ՍՏԱՆԱԼ', '#231f1f', '#fff2d9'],
  ['ԽԱՉԱՏՈՒՐ ԱԲՈՎՅԱՆԻ ՀՐԱՊԱՐԱԿ', '#18384b', '#fffcf2'],
  ['ԱՎՏՈԼՎԱՑՈՒՄ', '#1b506d', '#f1eeea'],
  ['А В Т О   М О Й К А', '#672e25', '#ffd372'],
  ['Հ Ո Բ Բ Ի', '#bd9767', '#811d15'],
  ['H O B B Y', '#be9868', '#861910'],
  ['H O T E L', '#bf9969', '#861910'],
  ['AraratBank', '#cfb897', '#343942'],
  ['evocaBANK', '#454448', '#f6f5ee'],
  ['ՎԱՐԴԱՆԱՆՑ   ԲԺՇԿԱԿԱՆ   ԿԵՆՏՐՈՆ', '#b99363', '#fff1ce'],
  ['ԼՈՒՄԻՆԱՐԻՈՒՄ   LUMINARIUM', '#e2d1af', '#5a4c39'],
  ['ԶԵՂՉ', '#b02632', '#fff5e7'],
  ['T O U R', '#ece1cb', '#123953'],
  ['ԽՈՐԵՆ ՀՈՎՀԱՆՆԻՍՅԱՆԻ ԱՆՎԱՆ', '#e2e0d8', '#595b51'],
  ['ՖՈՒՏԲՈԼԻ ԱԿԱԴԵՄԻԱ', '#e2e0d8', '#55594f'],
  ['ԶԻԳԶԱԳ', '#def1ea', '#193864'],
  ['ZIGZAG', '#def1ea', '#193864'],
  ['ՅՈՒՆԻԲԱՆԿ    ЮНИБАНК    UNIBANK', '#1b3582', '#fff4dc'],
  ['ՆՈՐ   ▲   ԱՆԻՎ', '#393036', '#f7ce4b'],
  ['ՇԻՆ  ՄԱՏԵՐԻԱԼ', '#d6bc90', '#ae251c'],
  ['ԱՎՏՈՍԵՐՎԻՍ', '#23554e', '#dae1c8'],
  ['W I N E   B A R', '#292627', '#fff8e4'],
  ['ԴԵՂԱՏՈՒՆ   ✚   АПТЕКА', '#143b8f', '#aee365'],
  ['I N E C O B A N K', '#d5c7a8', '#007054'],
  ['●   C O F F E E M A N   ●', '#811427', '#fff0da'],
  ['Պ Ռ Ո Շ Յ Ա Ն    ◆    4 2', '#d5b784', '#3c3738'],
  ['Yandex Go', '#e2d9be', '#2c2827'],
  ['✚     ԴԵՂԱՏՈՒՆ', '#176c53', '#fffcf1'],
  ['ՍՈՒՊԵՐՄԱՐԿԵՏ', '#a33822', '#ffefd2'],
  ['ԷՎՐԻԿԱ', '#53292b', '#fff3d8'],
  ['E D U X', '#c2ab91', '#167383'],
  ['F O R U M', '#452625', '#fff8dc'],
  ['ՄԱՐԿԵՏ', '#7c5d4d', '#fff6df'],
  ['ՅՈՒՂՄԱՆ ԿԵՏ', '#226691', '#ffe66f'],
  ['▰ AraratBank', '#c5836a', '#fff7e5'],
  ['OnlyOne', '#234575', '#d1f0ff'],
  ['ՖԻՋԻԹԱԼ  ՍՓԵՅՍ  |  PHYGITAL SPACE', '#323a32', '#ece7da'],
  ['ՈՒՐԱՐՏՈՒ', '#a58451', '#f7e7c9'],
  ['ՆՈՐ  ՁՈՐԱԲԵՐԴ', '#494543', '#fdd468'],
  ['C A N A L I', '#632f27', '#ffeed1'],
  ['Brioni', '#652d22', '#ffdfb3'],
  ['SPORT  ◎  POINT', '#212027', '#fff5ea'],
  ['A V I A T R A N S', '#e1e1da', '#342c2c'],
  ['H O T E L', '#514944', '#fffad9'],
  ['88  SUPERMARKET', '#22232a', '#c3fa9a'],
  ['GLUTEN  FREE  BAKERY', '#322f30', '#f8f3e9'],
  ['ԳԼՅՈՒՏԵՆ ՖՐԻ ԲԵՅՔՐԻ', '#483c39', '#fbf5e4'],
  ['vélla', '#e1ccac', '#57341d'],
  ['ՍՈՍ ՍԱՐԳՍՅԱՆԻ ԱՆՎԱՆ', '#e0d1c4', '#3a3031'],
  ['ՀԱՄԱԶԳԱՅԻՆ ԹԱՏՐՈՆ', '#e0d1c4', '#3a3031'],
  ['ԹԱՈՒԿ  ·  TAWOUK', '#d88840', '#382315'],
  ['#SPORT', '#e5dac2', '#b72437'],
  ['RINGO', '#b41533', '#fff9ed'],
  ['ՌԻՆԳՈ', '#312621', '#fff9ed'],
  ['AUTO WASH', '#302830', '#fffdf6'],
  ['SONAX', '#fff7e3', '#cc141d'],
  ['ԱՎՏՈԼՎԱՑՄԱՆ ԿԵՏ', '#282934', '#fbeed5'],
  ['LAN   •   GARDEN BAR', '#184d40', '#fff3ce'],
  ['ՍՈՒՐՃ   /   ԼԻՄՈՆԱԴ', '#184d40', '#ffdc92'],
  ['LETTERS AND NUMBERS  →', '#194f5a', '#fff4de'],
  ['H A O U S    S P A', '#432d26', '#ffe6b2'],
  ['THAI   PLACE', '#50301e', '#ffdc86'],
  ['MED  AKRA  LUXE', '#295b5e', '#fcf9ed'],
  ['IMAC    •    BUSINESS CENTER', '#253237', '#f4deaf'],
  ['ԱՎՏՈԼՎԱՑՈՒՄ', '#f4d943', '#302d2a'],
  ['Мойка', '#355454', '#ffe77d'],
  ['ՆՈՐ   ԴԱՐ', '#f1eddf', '#ad3240'],
  ['ԹԱՐԳՄԱՆՈՒԹՅՈՒՆՆԵՐ', '#2b79a1', '#fffbe9'],
  ['301  •  LAND OF WISDOM', '#312f2b', '#fff0d4'],
  ['D E C A N T', '#302828', '#fff6de'],
  ['ԴԵՂԱՏՈՒՆ', '#c8cac6', '#1a3476'],
  ['АПТЕКА', '#c8cac6', '#1a3476'],
  ['DRINK BOX', '#303130', '#f5e6c8'],
  ['ԻՆԱԴԵՆՏ', '#806e62', '#f3f4f3'],
  ['INADENT', '#806e62', '#f3f4f3'],
  ['ԱԲՈՎՅԱՆ   35/1', '#f2ede7', '#24262c'],
  ['ID', '#525453', '#f1f3f2'],
  ['▼   MODERN', '#252937', '#fff9f3'],
  ['SALSAVIVA', '#aaa99c', '#28292e'],
  ['ԵՐԵՎԱՆԻ ՊԵՏԱԿԱՆ ԲԺՇԿԱԿԱՆ', '#574f48', '#ece4d7'],
  ['ՀԱՄԱԼՍԱՐԱՆ', '#574f48', '#ede4d3'],
  ['brew & bloom', '#302521', '#ffe9b2'],
]
export function drawCoffeeMenu(c, x, y) {
  c.save()
  c.translate(x, y)
  for (let j = 0; j < 12; j++) {
    const u = j * 42 + 25
    c.fillStyle = ['#9e5029', '#cc9959', '#69361b', '#3c2522'][j % 4]
    c.fillRect(u - 9, 21, 18, 31)
    c.fillStyle = '#fff3dc'
    c.fillRect(u - 8, 26, 16, 6)
    c.fillStyle = '#3b312d'
    c.fillRect(u - 11, 18, 22, 4)
    c.font = 'bold 10px sans-serif'
    c.fillText(['LATTE', 'MOCHA', 'TEA', 'CACAO'][j % 4], u, 64, 38)
  }
  c.restore()
}
export function isCoffeeMenu(index) {
  return index === menu
}

const plates = new Map(signs.flatMap(([ids], i) => ids.map((id) => [id, i])))
export function courtCode(id, x, z) {
  return survey[id + ',' + x + ',' + z] || null
}
const metals = [0x506766, 0x915747, 0x5c6f79, 0x75786a, 0x76635b, 0x51625a, 0x965e4b, 0x676968]
const doors = [0x285854, 0x364644, 0x6f392c, 0x344b5a, 0x72452f, 0x415749]
const stone = [0xc79376, 0x997c6e, 0xd0a47d, 0xb6816b, 0xc8a386, 0xc7a999]
const trim = [0xe6c8a5, 0xe2d2b7, 0xce9876, 0xa27363]
const shadow = 0x362d2b,
  iron = 0x312d29,
  milk = 0xece1cd
export function courtHome(id, p, h) {
  if (!p?.court) return null
  const [edges, front, usage, capacity, entries] = p.court
  const floors = p.floors || Math.max(1, Math.round(h / 3.42))
  const util = ['garage', 'power', 'wash', 'annex', 'works', 'closed'].includes(usage)
  const cottage = usage === 'home' && floors <= 2
  const seed = (id * 37) % 1367
  const wall =
    id === 1015255224
      ? 0x746763
      : p.material === 'metal' || p.material === 'metal_plates'
        ? 0x939390
        : p.material === 'plaster'
          ? 0xf3e8d7
          : p.material === 'wood'
            ? 0xbd8b65
            : util
              ? [0x998478, 0x93867b, 0xba9d85, 0x8e8174][seed % 4]
              : cottage
                ? stone[seed % stone.length]
                : null
  const kind = /^bricks?$/.test(p.material)
    ? 23
    : p.material === 'tuff' || id === 1015255224
      ? 0
      : p.material === 'stone' || (util && p.material !== 'metal')
        ? 22
        : cottage
          ? [22, 0, 1, 24][seed % 4]
          : null
  return {
    id,
    front,
    edges,
    usage,
    capacity,
    entries,
    floors,
    seed,
    util,
    cottage,
    wall,
    kind,
    plate: plates.get(id),
  }
}

// Everything goes into the existing masonry, sign and close trim batches.
export function courtFront(q, k, f, add, plate, base, top, grade, occupied) {
  const house = { id: q.id ?? q.seed, front: k === q.front, floors: q.floors, grade }
  return dress(f, add, house, (list) => drawCourt(q, k, f, list, plate, base, top, grade, occupied))
}
function drawCourt(q, k, f, add, plate, base, top, grade, occupied) {
  const reach = +q.edges[k],
    w = f.width,
    primary = k === q.front
  if (!reach || w < 1.78 || top - base < 2.2) return
  const { usage, seed, capacity } = q
  const span = top - base,
    step = span / q.floors
  const rim = trim[seed % 4],
    paint = doors[seed % 6]
  const box = (x, y, z, l, h, d, col) => add(x, y, z, l, h, d, col)
  const pane = (x, b, t, z, l, c, m = 21, d = 1) => f.panel(x, b, t, z, l, c, m, d)
  const at = (i, n) => ((i + 0.5) / n - 0.5) * w
  const shop = usage === 'shop',
    service = usage === 'garage' || usage === 'wash'
  const closed = usage === 'closed'
  const coffee = q.plate === 0
  const edge = reach > 1 ? 0.32 : 0.11
  if (w > 2.35) box(0, top - 0.077, edge * 0.37, w, 0.17, edge, q.util ? 0x675751 : coffee ? iron : rim)
  const hasTitle = primary && q.plate != null
  const title = (y, z) => {
    const width = Math.min(w - 0.28, 5.42)
    const h = Math.min(width * 0.185, 0.635)
    if (occupied(0, width * 0.5)) return
    box(0, y, z - 0.059, width + 0.11, h + 0.073, 0.112, iron)
    plate(q.plate, 0, y, z + 0.012, width, h)
  }
  if (coffee) {
    // Black brick plinth, projecting red fascia and a street-facing order hatch.
    const red = 0xbe211b,
      coal = 0x292728,
      white = 0xfff1da
    pane(0, base - 0.32, top, 0.029, w, 0x625a58, 23)
    box(0, top - 0.097, 0.094, w, 0.184, reach > 1 ? 0.42 : 0.114, red)
    if (!primary) {
      if (reach > 1 && w > 2.7 && k === (q.front + Math.floor(q.edges.length / 2)) % q.edges.length) {
        pane(0, base - 0.06, base + 2.3, 0.064, 1.06, coal)
        pane(0, base + 0.95, base + 2.18, 0.078, 0.81, 0x89989b, 9)
        pane(0.41, base + 0.82, base + 1.23, 0.09, 0.036, white)
      }
      return
    }
    const width = Math.min(w - 0.56, 4.93),
      y = grade(0),
      d = reach > 1 ? 0.38 : 0.1
    const bar = y + 1.054,
      high = Math.min(top - 0.77, y + 2.87)
    pane(0, bar, high, 0.057, width, coal)
    for (const s of [-1, 1]) {
      pane(s * width * 0.25, bar, high - 0.53, 0.07, width * 0.48, 0xe4d5cc, s === 1 ? 15 : 19, 0.71)
      box(s * (width / 2 + 0.055), (bar + high) / 2, 0.081, 0.126, high - bar, 0.146, coal)
    }
    box(0, bar, d * 0.46, width + 0.31, 0.094, d, 0xcb935c)
    box(0, high + 0.07, d * 0.47, width + 0.37, 0.157, d + 0.12, coal)
    box(0, high + 0.12, d, width + 0.39, 0.086, 0.071, red)
    const m = Math.min(width - 0.076, 3.6)
    plate(menu, 0, high - 0.185, 0.102, m, 0.351)
    plate(menu + 1, 0, high - 0.452, 0.119, Math.min(m, 2.23), 0.174)
    const l = Math.min(w - 0.23, 2.45)
    const signY = (high + top) / 2
    box(0, signY, 0.062, l + 0.1, 0.434, 0.115, white)
    plate(0, 0, signY, 0.13, l, 0.374)
    box(0, y + 0.26, 0.05, w - 0.12, 0.1, 0.106, red)
    for (let i = 0; i < 7; i++) {
      const x = width * (0.39 - 0.039 * i)
      box(x, bar + 0.144, 0.146, 0.085, 0.192, 0.082, i % 2 ? white : 0x8d4c2a)
      box(x, bar + 0.246, 0.146, 0.1, 0.027, 0.101, coal)
    }
    return
  }
  if (q.util) {
    if (!primary && !q.entries?.[k]) {
      if (w > 5.6 && usage === 'works') {
        const n = Math.max(1, Math.floor(w / 4.5))
        for (let i = 0; i < n; i++)
          pane(at(i, n), top - 1.55, top - 0.58, 0.034, w / n - 0.74, 0xa8b4ad, 9, 0.68)
      }
      return
    }
    const n = service
      ? Math.max(1, Math.min(capacity || Infinity, Math.floor(w / 2.56), Math.round(w / 3.44)))
      : usage === 'works'
        ? Math.max(1, Math.floor(w / 6.7))
        : 1
    const l = Math.min(w / n - 0.22, service ? 4.4 : usage === 'power' ? 2.11 : 3.1)
    for (let i = 0; i < n; i++) {
      const x = at(i, n),
        y = grade(x),
        h = Math.min(top - y - 0.28, usage === 'wash' ? 3.42 : service ? 2.45 : 2.32)
      if (h < 1.55 || occupied(x, l * 0.5)) continue
      const metal = closed ? 0x786152 : metals[(seed + i * 3) % metals.length]
      pane(x, y - 0.15, y + h + 0.103, 0.033, l + 0.15, shadow)
      pane(x, y - 0.09, y + h, 0.049, l, metal, 21, 0.69)
      pane(x, y - 0.06, y + h, 0.067, 0.045, iron)
      if (usage === 'power' || usage === 'works' || closed) {
        for (let j = 0; j < 7; j++)
          pane(x, y + h - 0.24 - 0.085 * j, y + h - 0.202 - 0.085 * j, 0.079, l * 0.78, shadow)
        if (usage === 'power') pane(x + 0.21, y + 0.83, y + 1.12, 0.08, 0.213, 0xe4bd39)
      } else {
        for (const s of [-1, 1]) {
          for (const dy of [0.22, h - 0.29])
            pane(x + s * l * 0.46, y + dy, y + dy + 0.065, 0.075, 0.14, shadow)
          pane(x + s * 0.105, y + 0.9, y + 0.951, 0.073, 0.156, iron)
        }
      }
      if (reach > 1) box(x, y + h + 0.124, 0.1, l + 0.23, 0.093, 0.31, 0x6a625c)
    }
    return
  }
  const marked = q.entries?.[k]
  const pins = marked || (primary && !q.entries ? [50] : [])
  const entry = []
  for (const u of pins) {
    const l = Math.min(w - 0.46, q.cottage ? 1.07 : 1.51)
    const x = Math.max(-w * 0.5 + l * 0.5 + 0.16, Math.min(w * 0.5 - l * 0.5 - 0.16, (u / 100 - 0.5) * w))
    if (occupied(x, l * 0.5) || entry.some((t) => Math.abs(t - x) < l + 0.17)) continue
    const y = grade(x),
      h = Math.min(2.42, base + step - y - 0.38)
    if (h < 1.76) continue
    entry.push(x)
    pane(x, y - 0.156, y + h + 0.09, 0.044, l + 0.17, shadow)
    pane(x, y - 0.071, y + h, 0.072, l, paint, 21, 0.71)
    pane(x, y + 0.75, y + h - 0.14, 0.084, l - 0.2, 0xb4bcb1, 9, 0.61)
    pane(x, y + 0.72, y + h - 0.1, 0.099, 0.054, paint)
    pane(x + l * 0.36, y + 0.84, y + 1.21, 0.115, 0.04, milk)
    if (reach > 1 && !hasTitle) box(x, y + h + 0.126, 0.18, l + 0.39, 0.107, 0.48, rim)
  }
  if (hasTitle) title(Math.min(top - 0.54, base + 3.05), reach > 1 ? 0.294 : 0.128)
  const n = Math.max(1, Math.round(w / (q.cottage ? 3.13 : usage === 'public' ? 3.22 : 3.67))),
    bay = w / n
  const capital = usage === 'public'
  const count = shop && q.floors === 1 ? Math.max(1, Math.round(w / 3.5)) : n
  for (let j = 0; j < q.floors; j++) {
    const y = base + j * step
    if (j && capital && w > 4) box(0, y, 0.058, w, 0.14, 0.197, rim)
    for (let i = 0; i < count; i++) {
      const x = at(i, count),
        v = seed + 31 * i + j * 13 + k * 7
      const b = j ? y : grade(x)
      const l = Math.min(w / count - 0.36, shop && !j ? 3.42 : capital ? 2.06 : q.cottage ? 1.45 : 1.71)
      if (!j && (entry.some((t) => Math.abs(t - x) < 0.94 + l * 0.5) || occupied(x, l * 0.54))) continue
      if (!j && shop) {
        const hi = Math.min(
          b + 2.59,
          y + step - 0.36,
          hasTitle ? Math.min(top - 0.54, base + 3.05) - 0.396 : Infinity,
        )
        const lo = b + 0.29
        if (hi - lo < 0.43) continue
        pane(x, lo - 0.068, hi + 0.071, 0.044, l + 0.134, iron)
        pane(x, lo, hi, 0.062, l, 0xf7e4c9, 12 + (v % 9), 0.81)
        pane(x, lo, hi, 0.079, 0.054, iron)
        if (reach > 1) box(x, lo, 0.109, l + 0.13, 0.112, 0.38, rim)
        continue
      }
      const h = y + step - 0.53
      const lo = Math.max(b + 0.59, h - (capital ? 2.03 : 1.64))
      if (h - lo < 0.43) continue
      if (
        j &&
        usage === 'home' &&
        reach >= 3 &&
        bay > 2.8 &&
        step > 2.67 &&
        (i + seed) % 3 === 0 &&
        v % 4 !== 1
      ) {
        enclosed(f, add, x, y + 0.09, Math.min(bay - 0.3, 3.05), 0.804, h, v)
        continue
      }
      pane(x, lo - 0.071, h + 0.082, 0.035, l + 0.148, shadow)
      pane(x, lo, h, 0.05, l, 0xdddeda, 6 + (v % 6), 0.74)
      if (q.cottage || capital || v % 3 === 0) pane(x, lo, h, 0.066, 0.062, v % 2 ? milk : paint)
      if (reach > 1 && (primary || q.cottage)) box(x, lo - 0.076, 0.071, l + 0.23, 0.109, 0.209, rim)
      if (reach > 1 && j && usage === 'home' && bay > 3.25 && v % 13 === 1)
        condenser(f, add, x, h - 1.998, 0.08)
    }
  }
}
