// Which cars there are in Yerevan, how often, where, and what they look like. The
// shares and the rules are the ones of the team's own specification of December 2026
// (27 kinds in five groups, buses and services extra). No browser code here.
//
//   A  popular and older cars     25     more in the outer districts, a third of them worn
//   B  saloons from the USA       22     the traffic of the avenues, some with a panel of another car
//   C  electric and Chinese cars  20     in the centre, green plates
//   D  taxis                      15     yellow plates and foils
//   E  jeeps and cars to be seen  10
//   F  buses, police, ambulance    8     see carBuses.js and serviceFleet.js

// A number between 0 and 1 of its own for each car, the same in every game.
export const chance = (a, b = 0) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function draw(list, at) {
  const all = list.reduce((sum, [, n]) => sum + n, 0)
  let left = at * all
  for (const [what, n] of list) if ((left -= n) < 0) return what
  return list.at(-1)[0]
}

export const groups = { A: 25, B: 22, C: 20, D: 15, E: 10 }
// How the cars of a group share it among themselves: by eye, only the taxis are given.
export const members = {
  A: [['astra', 6], ['zafira', 2.5], ['w211', 5], ['w203', 4], ['tiida', 3.5], ['lada07', 2.5], ['priora', 1.5]],
  B: [['camry', 6], ['elantra', 4.5], ['forte', 3], ['k5', 2.5], ['fusion', 3], ['malibu', 3]],
  C: [['song', 3.5], ['qin', 3.5], ['id4', 3], ['model3', 3], ['modely', 3], ['zeekr', 2], ['l9', 2]],
  // Given were Qin 40, Forte and K5 35, Camry 15, Astra 10. The white Hongqi of the
  // photos takes three of ten, the others keep their proportions.
  D: [['hongqi', 30], ['qin', 28], ['forte', 14], ['k5', 10], ['camry', 11], ['astra', 7]],
  E: [['rav4', 2.6], ['rx', 2.2], ['cx5', 2], ['niva', 2], ['gclass', 1.2]],
}
const groupOf = new Map(['A', 'B', 'C', 'E'].flatMap((g) => members[g].map(([name]) => [name, g])))
const electric = new Set([...members.C.map(([name]) => name), 'hongqi', 'cyber'])
const soviet = new Set(['lada07', 'priora', 'niva'])

// ------------------------------------------------------------- number plates

// Plates begin with 00: no real car of the country has such a number. Black on white
// with a small flag, green letters for electric cars, yellow ground for taxis and buses.
// The last ones are the wishes of their owners: twice the same letter, three times the
// same digit.
export const plates = { civil: [0, 24], electric: [24, 8], yellow: [32, 8], wish: [40, 4], wishElectric: [44, 4] }
export const plateFor = (kind, at) => plates[kind][0] + Math.min(plates[kind][1] - 1, Math.floor(at * plates[kind][1]))
const letters = ['AB', 'LO', 'SU', 'OV', 'TA', 'UL', 'DV', 'NO', 'PL', 'ZA', 'VO', 'LU', 'SA', 'BO', 'OL', 'AT', 'DA', 'SO', 'LA', 'TU', 'VA', 'PO', 'ST', 'LV']
export function plateText(k) {
  if (k >= 40) return '00 ' + ['OO', 'AA', 'RR', 'LL', 'OO', 'VV', 'AA', 'TT'][k - 40] + ' ' + ['777', '000', '888', '555', '888', '777', '000', '111'][k - 40]
  return '00 ' + letters[(k * 7) % 24] + ' ' + String((k * 373 + 127) % 1000).padStart(3, '0')
}
export const boards = [5, 9, 13, 14, 26, 38, 46, 62]

// Which foil a car wears. 0 none, then what the shader knows by number.
export const skins = { none: 0, taxi: 1, yellowTaxi: 2, go: 3, goNight: 4, patrol: 5, matte: 6, steel: 7 }

// ------------------------------------------------------------- where

// Borders of the districts from OpenStreetMap, in the metres of the game, x east and
// z south. All that lies around them on the map are Arabkir, Zeytun, Nork, Shengavit,
// Malatia and Erebuni: the districts where people live.
const kentron = [[-9050, 2752], [-8775, 3387], [-8353, 3440], [-8662, 4287], [-8345, 4878], [-8680, 5035], [-8235, 5199], [-8379, 5814], [-7518, 5988], [-7082, 5279], [-6195, 5440], [-5876, 5815], [-5582, 5690], [-4938, 4655], [-4823, 3835], [-4576, 3482], [-4867, 2727], [-4511, 2168], [-4130, 1868], [-4555, 2029], [-5457, 2032], [-6494, 1529], [-6844, 1651], [-6881, 2733], [-8760, 2284]]
const kond = [[-7345, 3462], [-7131, 3620], [-6883, 3429], [-6841, 2813], [-7292, 3214]]
const sariTagh = [[-5788, 5798], [-5536, 6172], [-5131, 6372], [-4661, 6115], [-4567, 5926], [-4237, 6007], [-3846, 5908], [-4002, 5508], [-4500, 5487], [-4349, 5181], [-4717, 5089], [-4918, 5401], [-5122, 5331], [-5007, 5067], [-5222, 5017], [-5582, 5690]]
const within = (poly, x, z) => {
  let on = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i],
      [bx, bz] = poly[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) on = !on
  }
  return on
}
export const zoneAt = (x, z) => (within(kond, x, z) || within(sariTagh, x, z) ? 'narrow' : within(kentron, x, z) ? 'centre' : 'outer')

// How much more or less often a car is seen there than on average.
const compact = new Set(['tiida', 'astra', 'niva', 'lada07', 'priora', 'w203', 'elantra', 'forte'])
export function factor(zone, group, body) {
  if (zone === 'narrow') return group !== 'D' && compact.has(body) ? 1 : 0
  if (zone === 'centre') {
    if (group === 'C') return 2
    if (group === 'D') return 1.5
    if (['lada07', 'priora', 'zafira'].includes(body) || (body === 'astra' && group === 'A')) return 0.1
    return group === 'E' ? 1.5 : 1
  }
  return group === 'A' ? 1.8 : group === 'B' ? 1.2 : 1
}
// Every kind of car with its share for one kind of place. parked: taxis rarely stand at
// a kerb, they earn. avenue: a wide main street, where the saloons drive.
const tables = new Map()
export function shares(zone, { avenue = false, parked = false } = {}) {
  const key = zone + avenue + parked
  if (!tables.has(key)) {
    const list = []
    for (const [group, weight] of Object.entries(groups)) {
      const all = members[group].reduce((sum, [, n]) => sum + n, 0)
      for (const [body, n] of members[group]) {
        const share = ((weight * n) / all) * factor(zone, group, body) * (group === 'B' && avenue ? 1.25 : 1) * (group === 'D' && parked ? 0.3 : 1)
        if (share > 0) list.push([[group, body], share])
      }
    }
    tables.set(key, list)
  }
  return tables.get(key)
}

// ------------------------------------------------------------- how they look

// Paint as sRGB. Four of five cars have no colour: 35 white, 25 black, 20 silver and
// grey of a hundred, the last 20 are red, blue, green and brown.
export const tones = {
  white: [[0xdcddda, 7], [0xd6d5cd, 3]],
  black: [[0x141518, 7], [0x1c1e22, 3]],
  grey: [[0xa2a6aa, 9], [0x7d8287, 5], [0x53585d, 6]],
  colour: [[0x1d2a44, 5], [0x2c4f7c, 4], [0x5d1a20, 4], [0x8f2a24, 3], [0x24382f, 3], [0x5a4a3a, 2], [0x6f6552, 2]],
}
// The lacquers of the old factories: cream, beige, dull blue, cherry, green.
const older = {
  white: [[0xd8d5c8, 7], [0xdcddda, 3]],
  black: [[0x22262b, 1]],
  grey: [[0x9b9d9c, 6], [0x7d7f80, 4]],
  colour: [[0xcbbf9d, 4], [0x26456b, 4], [0x6b1f22, 4], [0x3b5a45, 3], [0x8fa3ad, 3], [0x9d3a22, 1]],
}
const palette = [['white', 35], ['black', 25], ['grey', 20], ['colour', 20]]
export function paintOf(body, at, own = at) {
  // Nearly every G class is black.
  const tone = draw(body === 'gclass' ? [['black', 84], ['white', 8], ['grey', 8]] : palette, at)
  return draw((soviet.has(body) ? older : tones)[tone], (own * 7.31) % 1)
}
// Dust: a third was just washed, most cars are a little dusty, a few very.
export const dustOf = (at) => (at < 0.35 ? 0.06 : 0.12 + 0.55 * ((at - 0.35) / 0.65) ** 2.4)

// Dark foil on the windows: on three of ten cars, mostly old ones, Nivas and the
// expensive ones. 0 is clear glass, 1 is black.
const foils = { lada07: 0.5, priora: 0.5, astra: 0.32, zafira: 0.32, w211: 0.45, w203: 0.42, tiida: 0.28, niva: 0.45, gclass: 0.85, rx: 0.5, l9: 0.6, zeekr: 0.45, cyber: 1 }
const foilOf = (body, a, b) => (a < (foils[body] ?? 0.24) ? (b < 0.35 ? 1 : 0.62 + 0.3 * b) : 0)

// The look of one car. n: its number, everything about it follows from that.
// What comes out is what CarStand and cityCar take.
export function dress(group, body, n) {
  const at = (k) => chance(n, k)
  const seed = at(3)
  if (group === 'D') return cab(body, n)
  const look = { body, color: paintOf(body, at(7), at(8)), seed, dust: dustOf(at(9)), plate: plateFor(electric.has(body) ? 'electric' : 'civil', at(11)), foil: foilOf(body, at(12), at(13)) }
  // Paint that many summers have bleached, on three of ten old cars.
  if (group === 'A' && at(14) < 0.3) Object.assign(look, { wear: 0.55 + 0.45 * at(15), dust: Math.max(look.dust, 0.3) })
  // Bought at an auction in America and repaired here: a bumper of another colour or
  // one that is still grey, or dents, on 15 of 100.
  if (group === 'B' && at(14) < 0.15) {
    if (at(15) < 0.65) Object.assign(look, { odd: at(16) < 0.55 ? 2 : at(16) < 0.75 ? 3 : 7, tone: Math.floor(at(17) * 4) })
    else look.dent = 1
  }
  if (body === 'niva' && at(18) < 0.3) return tuned(look, n)
  if (body === 'gclass') {
    const matte = look.color < 0x202428 && at(19) < 0.4
    Object.assign(look, { dust: Math.min(look.dust, 0.15), plate: plateFor('wish', at(11)), skin: matte ? skins.matte : 0 })
  }
  if (body === 'rx' && at(19) < 0.5) look.plate = plateFor('wish', at(11))
  return look
}
// The Niva of the young: lifted, black windows, alloys. Every fourth of them is black or
// white and plays its music for the whole street.
export function tuned(look, n) {
  const at = (k) => chance(n, k),
    loud = at(21) < 0.25
  return { ...look, body: 'nivaUp', foil: 1, wear: 0, dust: Math.min(look.dust, 0.3), color: loud ? (at(22) < 0.6 ? 0x141518 : 0xdcddda) : look.color, music: loud ? 1 + Math.floor(at(23) * 3) : 0 }
}
export function cab(body, n) {
  const at = (k) => chance(n, k),
    look = { body, cab: true, seed: at(3), dust: 0.12 + 0.2 * at(9), plate: plateFor('yellow', at(11)), foil: at(12) < 0.12 ? 0.7 : 0 }
  if (body === 'hongqi') return { ...look, color: 0xdcddda, skin: at(20) < 0.5 ? skins.go : skins.goNight }
  // One of ten is yellow all over. The Hongqi never is, so it is one of seven of the others.
  const yellow = at(20) < 1 / 7
  return { ...look, color: yellow ? 0xe5ac14 : 0xdcddda, skin: yellow ? skins.yellowTaxi : skins.taxi, sign: true }
}

// The whole choice for a car at a place.
export function pickCar(n, zone, options) {
  const [group, body] = draw(shares(zone, options), chance(n, 2))
  return dress(group, body, n)
}
export const pickCab = (n) => cab(draw(members.D, chance(n, 2)), n)
// A body somebody asked for, with everything else as usual.
export const lookOf = (body, n) => dress(groupOf.get(body) ?? 'C', body, n)

// The pickup of bare steel, one of five in matt black. Never part of the draws above:
// cyberWatch.js keeps count of them.
export const cyberLook = (n) => {
  const matte = n % 5 === 3
  return { body: 'cyber', color: matte ? 0x141518 : 0xb4b8bb, skin: matte ? skins.matte : skins.steel, seed: chance(n, 3), dust: 0.05, plate: plateFor(n % 2 ? 'wishElectric' : 'electric', chance(n, 11)), foil: 1 }
}
export const isElectric = (body) => electric.has(body)
