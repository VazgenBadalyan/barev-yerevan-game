import parcels from './kondLanesData.json' with { type: 'json' }
export function kondParcel(id, x, z) {
  if (x <= -14000 || x >= -7700 || z <= -1800 || z >= 13400) return null
  return parcels[id + ':' + x + ':' + z] || null
}

// Follow the contiguous rows of tuff apartments, later towers and small
// courtyard houses separately. No addresses are inferred from proximity.
const rows = new Map()
function row(style, wall, spacing, ids) {
  for (const id of ids) rows.set(id, { style, wall, spacing })
}
row('corbel', 0xd1957b, 3.58, [98621058, 98621064, 82550802, 82550768, 482805046, 482805048, 482805049])
row('loggia', 0xdaa689, 3.849, [482805050, 82681446, 217689342, 217689343, 82550747])
row('institution', 0xa16a53, 3.422, [475314039, 475314041, 218665875, 543673143])
row('slabs', 0xcda98f, 3.745, [49773081, 18199617, 801961275])
row('screens', 0xe0c6a9, 3.525, [49735105, 49735113, 49735110, 49735108, 49735102, 49735120])
row('bayTower', 0xceaf97, 3.624, [543673142, 543673141, 543673140, 603463835])
row('rust', 0xa86954, 3.543, [137377149, 119521895, 168367664, 168367653, 850604684, 133144304])
row('terraces', 0xc3a996, 3.743, [32853594, 173656557, 168367685, 405987050, 470727771, 173303001, 173303008])
row('rose', 0xe19a82, 3.982, [217848036, 218703435, 82550815, 220625974, 224541705, 218222196])
row(
  'corbel',
  0xc28a75,
  3.817,
  [168367680, 218703438, 1013678617, 217848042, 476047394, 476047396, 217630850, 82683487, 82683558],
)
row('ochre', 0xd4ac82, 3.63, [82681426, 173303002, 173656566])
row('screens', 0xc4aa94, 3.711, [82681404, 82681522, 173302991])
row(
  'arcades',
  0xd09e86,
  3.917,
  [133142431, 173656565, 133142429, 173656559, 218664821, 218635821, 1009503965, 1009131140],
)
row('studio', 0xe8d3b6, 3.463, [32851898, 173301841, 48360255, 1303482091, 1344566110])
row(
  'slabs',
  0xbb9381,
  3.768,
  [218635829, 218635816, 218635832, 98621080, 796484668, 473598282, 1133992197, 424289182],
)
row('basalt', 0x986a59, 3.477, [380061646, 380061645, 1010866047, 218635824, 1010865543])
row('yard', 0xc48f76, 3.614, [380546380, 218664807, 1042654404, 1042654403, 1181116177])
export const westLabel = (en) =>
  /^(Kond( 1st)?( Street)?|Rustaveli Street|Saryan Street|Pushkin Street|Hakob Paronyan Street|Leo Street|Dzorapi Street|Dzoragyugh Street|Amiryan Street)$/i.test(
    en,
  )
export function oldLane(x, z) {
  if (z < 76 || z > 527 || x < -1259 || x > -886) return false
  return x > -1068 - Math.min(z - 77, 185) && x < -884 - Math.max(0, (z - 389) * 1.05, 147 - z)
}
const lowLane = (p) => /^(Kond|Rustaveli)/i.test(p.en)
export function laneHeight(p, h, pts) {
  if (!p || p.floors || p.measured) return h
  if (p.laneParcel && !p.estimate && ['yes', 'detached', 'house'].includes(p.use)) {
    const area = p.laneParcel[2]
    if (area < 46) return Math.min(h, 3.26 + area * 0.014)
    if (area < 156 && oldLane(pts[0].x + 6000, pts[0].z - 3000)) return Math.min(h, 6.84)
  }
  if (h <= 7.33) return h
  if (!lowLane(p) && !(!p.en && oldLane(pts[0].x + 6000, pts[0].z - 3000))) return h
  if (p.use === 'house' || p.use === 'yes' || p.use === 'detached') return p.estimate === 1 ? 3.751 : 6.92
  return h
}

export function westHouse(id, p, h, pts) {
  const known = rows.get(id)
  const old = lowLane(p) || (!p.en && oldLane(pts[0].x + 6000, pts[0].z - 3000))
  if (!p.laneParcel && !old && !known && !westLabel(p.en)) return null
  const floors = p.floors || Math.max(1, Math.round(h / 3.4))
  const [edges, front, area] = p.laneParcel || []
  const utility = !!edges && /garage|service/.test(p.use)
  let style = known?.style
  if (edges && !known && (utility || h <= 8 || (old && floors <= 3))) style = 'lane'
  if (!style) {
    if ((old || h < 8 || p.use === 'house') && !/retail|commercial|office|hotel|school/.test(p.use))
      style = 'lane'
    else if (/garage|service/.test(p.use)) style = 'workshop'
    else if (p.use === 'retail' || floors === 1) style = 'kiosk'
    else if (/^(hotel|office|commercial)$/.test(p.use)) style = 'studio'
    else if (floors >= 8) style = id % 2 ? 'bayTower' : 'slabs'
    else style = ['yard', 'corbel', 'terraces', 'rose'][id % 4]
  }
  const wall = known?.wall ?? [0xffdfbf, 0xd0b297, 0xd0a189, 0xbeb6ac, 0xd99674, 0xd8b393, 0xc89f89][id % 7]
  return {
    id,
    style,
    wall,
    edges,
    front,
    area,
    utility,
    roof: [0x8c8a83, 0x91614a, 0x826660, 0x8c9192, 0x756555, 0x905044][id % 6],
    material: p.material === 'brick' ? 23 : [22, 22, 24, 23, 22, 24][id % 6],
    floors,
    spacing: known?.spacing ?? 3.63,
    pin: p.pin ? (p.sign === 1 ? p.pin / 100 : 1 - p.pin / 100) : null,
  }
}
export function westFace(plan, primary, w, k) {
  if (!plan || w < 1.78) return null
  if (!primary && w < 5.45 && plan.style !== 'lane') return null
  const bays = Math.max(1, Math.round(w / plan.spacing))
  const doorBay = Math.floor(bays * (plan.pin ?? (plan.style === 'lane' ? ((plan.id % 3) + 1) / 4 : 0.5)))
  return {
    ...plan,
    bays,
    doorBay: Math.min(bays - 1, doorBay),
    primary,
    clear: Number(plan.edges?.[k] ?? 3),
    prospect: true,
  }
}
