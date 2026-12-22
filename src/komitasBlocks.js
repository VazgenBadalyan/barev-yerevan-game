// Selected avenue walls in walking order. Distances follow each split OSM
// ring. These signs belong only on these walls, never in the shared pool.
import { band, ledge, row, casement, opening, sides, linen, iron } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'
import { curtain, doors, topRail } from './assemblyFronts.js'

export const addressSigns = [
  ['YEREVAN   CITY', '#242a31', '#ff413a'],
  ['AMIO', '#383c42', '#f7ffff'],
  ['РОСГОССТРАХ', '#e8dfd0', '#9f2337'],
  ['Pizza Hut', '#191716', '#fff3ec'],
  ['NISSAN', '#c1c6c8', '#a83239'],
  ['Converse Bank', '#075fa2', '#fffafa'],
  ['EXTERIOR', '#b92632', '#fff3e4'],
]
const slate = 0x49474a,
  pale = 0xead5b9,
  granite = 0x83756e

function backing(f, top, grade, color) {
  const w = f.width
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.36, top, 0.034, w, color, 27.185)
  ledge(f, 0, top - 0.09, 0.389, w + 0.068, 0.192, 0.371, slate)
}

// Unbroken black shopfront at the supermarket. The actual map entrance
// occupies a reserved bay. The game draws it once after the wall is built.
function market(f, grade, busy, sign) {
  const w = f.width
  const high = grade(w / 2) + 3.941
  ledge(f, 0, high - 0.53, 1.036, w, 1.057, 1.014, 0x25262c)
  band(f, 0, high - 1.031, 1.047, w, 0.056, 0xd6cbb2)
  row(15, w, (x, i) => {
    const span = w / 15,
      y = grade(x)
    if (busy(x, span / 2 - 0.08)) return
    f.panel(x, y - 0.145, high - 1.035, 0.08, span, iron, 21)
    f.panel(x, y + 0.182, high - 1.174, 0.115, span - 0.114, i % 3 ? 0xdad4bb : 0xc19c87, i % 2 ? 13 : 14)
    band(f, x, y + 0.733, 0.132, span - 0.129, 0.072, 0xbd3631)
    if (i === 4 || i === 5 || i === 9) {
      ledge(f, x, y + 0.883, 0.486, 1.002, 1.854, 0.431, i === 4 ? 0xe58022 : 0x43735e)
      band(f, x, y + 1.147, 0.503, 0.756, 0.572, 0x243137)
      band(f, x, y + 0.681, 0.504, 0.462, 0.042, 0xddd8cc)
    }
  })
  if (!busy(-6.95, 5.87)) sign(0, -6.95, high - 0.477, 11.51, 1.807, 1.074)
}

// Pink tuff, converted loggias and individual steel balconies. Strings
// read from west to east. A solid ground-floor bay is deliberately quiet.
const west = {
  // The first two lines are the recessed and projecting parts of No. 1.
  '50897607/0': [0xd4ac94, 'wwbbwwwwdwwggw', '..aa....'],
  '50897607/2': [0xd6b09a, 'gbwwbbwwdbww', 'city'],
  '49643693/1': [0xb98673, 'gwwbbw', '...'],
  '49643693/2': [0xb47f6b, 'bwwdbbwwwwbbwwbbwwbbwwbbwwb', '..b.....rr..ee..'],
  '49643704/3': [0xbf937e, 'wwbwgwbbwwgwwbw', '..d..ss.d'],
  '49643697/1': [0xaf7967, 'bwwwbwbwwbwwwbw', '..d..ss.d.'],
}
function stoneFlats(f, top, grade, busy, sign, [color, bays, units]) {
  backing(f, top, grade, color)
  const w = f.width,
    span = w / bays.length
  const rise = grade(w / 2) - grade(-w / 2)
  const first = grade(w / 2) + 4.014
  const dy = (top - first - 0.394) / 4
  ledge(f, 0, top - 0.341, 0.503, w + 0.108, 0.164, 0.47, 0x906455)
  row(Math.ceil(w / 0.68), w, (x) => ledge(f, x, top - 0.505, 0.341, 0.191, 0.187, 0.319, 0xa87762))
  row(bays.length, w, (x, i) => {
    const type = bays[i]
    // No. 3 climbs over four metres. The extra height below the sills
    // becomes a stone plinth with cellar lights at the downhill end.
    if (rise > 2 && x < -w * 0.14) {
      const y = grade(x)
      f.panel(x, y - 0.11, first, 0.057, span, 0xa47e68, 27.124)
      if (first - y > 5.54) casement(f, x, first - 1.377, 1.58, 0.721, 0.132, 5, slate)
    }
    for (let j = 0; j < 4; j++) {
      const y = first + j * dy,
        seed = i * 9 + j * 7
      const enclosed = type === 'g' || (type === 'b' && seed % 6 === 2)
      if (enclosed) {
        ledge(f, x, y + dy * 0.48, 0.806, span - 0.231, dy * 0.967, 0.78, seed % 3 ? 0xcab7a3 : 0x947761, 1)
        curtain(f, x, y + 0.704, span - 0.38, dy - 1.079, 0.898, 3, 0x89969c, seed % 3 ? linen : slate)
      } else if (type === 'b') {
        casement(f, x, y + 0.119, 1.824, dy - 0.672, 0.117, seed, seed % 3 ? linen : slate)
        ledge(f, x, y + 0.027, 1.036, span * 0.825, 0.14, 1.017, granite)
        topRail(f, x, y + 0.044, 0.995, span * 0.79, seed % 4 ? iron : 0x83503c)
        if (seed % 5 === 1) band(f, x, y + 0.501, 1.009, span * 0.77, 0.77, 0x895444)
        if (j === 3) ledge(f, x, y + dy - 0.086, 1.119, span * 0.875, 0.118, 1.091, slate)
      } else {
        casement(f, x, y + 0.789, 1.566, dy - 1.346, 0.104, seed, seed % 5 ? linen : 0x574130)
        if (seed % 11 === 2) ac(f, x - 1.204, y + 0.544)
        if (seed % 19 === 3) dish(f, x + 0.941, y + 1.051, 0.634)
      }
    }
    if (i % 6 === 3) {
      const bottom = grade(x)
      ledge(f, x - span * 0.473, (top + bottom) / 2, 0.235, 0.096, top - bottom, 0.122, slate)
    }
  })
  ledge(f, 0, first - 0.058, 0.241, w, 0.127, 0.207, 0x987567)
  if (units === 'city') return market(f, grade, busy, sign)
  row(units.length, w, (x, i) => {
    const t = units[i],
      wide = w / units.length - 0.413,
      y = grade(x)
    if (busy(x, wide / 2)) return
    if (t === '.') {
      casement(f, x, y + 0.933, 1.622, 1.919, 0.119, i, slate, 0x8f8c7e)
      row(8, 1.721, (u) => band(f, u, y + 1.911, 0.21, 0.036, 1.969, iron), x)
      return
    }
    if (t === 'd') {
      doors(f, x, y, y + 2.739, 1.647, iron, 9)
      ledge(f, x, y + 2.847, 0.857, 2.184, 0.142, 0.813, slate)
      return
    }
    const tint = t === 'e' ? 0xa52729 : t === 'a' ? 0x383c42 : 0x504a42
    doors(f, x, y, y + 2.865, wide, tint, t === 'b' ? 18 : t === 'r' ? 12 : t === 's' ? 15 : 10)
    ledge(f, x, y + 3.151, 0.433, wide + 0.394, 0.626, 0.41, tint)
    if (t === 'e' && units[i - 1] !== t) sign(6, x, y + 3.151, wide, 0.596, 0.452)
    if (t === 'a' && units[i + 1] !== t) sign(1, x, y + 3.151, 3.735, 0.624, 0.452)
  })
}

// The taller block at 5 has a pair of round-headed loggias at the crown.
// The separate block behind this one is not another copy of the street wall.
function archedFlats(f, top, g, busy, sign) {
  backing(f, top, g, 0xeab567)
  const first = g(0) + 4.013,
    dy = (top - first - 0.428) / 7
  for (const s of sides) {
    const x = s * 2.166
    ledge(f, s * 5.073, (top + first) / 2, 0.328, 1.037, top - first, 0.302, 0xca924b, 1)
    ledge(f, s * 12.51, (top + first) / 2, 0.194, 3.39, top - first, 0.182, 0xf1c387, 1)
    for (let j = 0; j < 7; j++) {
      const y = first + j * dy
      if (j === 6) opening(f, x, y, top - 1.898, 1.872, 1.489, 0.931, 0.307, pale, 0.692, 0x4c3734)
      else band(f, x, y + dy / 2, 0.237, 3.774, dy, 0x543d34)
      if (j === 0 || j === 2) curtain(f, x, y + 0.122, 3.69, dy - 0.214, 0.595, 4, 0x958779, pale)
      else topRail(f, x, y + 0.022, 0.884, 3.694, 0x6c5141)
      ledge(f, x, y + 0.04, 0.952, 4.423, 0.192, 0.91, pale)
      curtain(f, s * 6.832, y + 0.096, 2.256, dy - 0.186, 0.155, 3, 0x8d8e85, 0x845936)
      casement(f, s * 12.51, y + 0.57, 1.607, dy - 1.044, 0.239, j, 0x895c39, 0x909197)
      const side = s * 9.692
      if (j === 6 || j === 0) casement(f, side, y + 0.773, 1.762, dy - 1.203, 0.159, j, slate)
      else {
        band(f, side, y + dy / 2, 0.109, 2.851, dy, 0x513a2f)
        ledge(f, side, y + 0.49, 1.115, 3.028, 0.981, 1.095, 0xe7bd82, 1)
        band(f, side, y + 0.961, 1.14, 3.054, 0.075, linen)
        if ((j + s) % 3 !== 0) ac(f, side + 0.32 * s, y + 0.474, 1.52)
      }
    }
    const u = s * 6.661
    if (!busy(u, 4.52)) {
      doors(f, u, g(u), first - 0.72, 9.087, iron, s > 0 ? 12 : 8)
      ledge(f, u, first - 0.314, 0.751, 9.421, 0.941, 0.716, s > 0 ? iron : pale)
      sign(s > 0 ? 3 : 2, u, first - 0.294, s > 0 ? 6.296 : 8.294, 0.902, 0.787)
      if (s > 0) band(f, u, first + 0.099, 0.812, 9.507, 0.128, 0xd51824)
    }
  }
  if (!busy(0, 1.211)) doors(f, 0, g(0), first - 0.462, 2.301, iron, 10)
  for (const x of [-4.303, 0, 4.303])
    ledge(f, x, (top + first) / 2, 0.944, 0.452, top - first, 0.916, pale, 1)
}

function showroom(f, top, g, busy, sign) {
  const w = f.width,
    sill = g(0) + 0.421
  backing(f, top, g, 0x97745e)
  curtain(f, -w * 0.078, sill, 0.809 * w, top - sill - 1.874, 0.311, 12, 0x707c8b, 0x363943)
  for (let j = 1; j < 5; j++)
    band(f, -w * 0.078, sill + (j * (top - sill - 1.874)) / 5, 0.377, w * 0.808, 0.079, slate)
  if (!busy(0, 4.22)) {
    ledge(f, 0, g(0) + 2.042, 0.522, 8.868, 4.247, 0.504, 0xadb3b5)
    // Keep the showroom doors in front of the glass curtain wall.
    curtain(f, 0, g(0) + 0.075, 7.511, 3.367, 0.671, 5, 0x51545b, slate)
  }
  ledge(f, 0, top - 1.017, 1.676, w, 1.924, 1.651, 0xb7bdc2)
  if (!busy(2.908, 5.188)) sign(4, 2.908, top - 0.911, 10.154, 1.669, 1.704)
  for (let j = 0; j < 6; j++) band(f, w * 0.408, sill + 1.144 + j * 1.277, 0.07, w * 0.163, 0.042, 0x735444)
}

function offices(f, top, g, busy, sign) {
  const w = f.width,
    left = -w / 2,
    strip = w - 16.115,
    mid = left + strip / 2,
    end = left + strip
  backing(f, top, g, 0xaa7866)
  // Four long bands of glazing, then two rows of punched openings.
  const floor = g(0) + 4.903,
    dy = (top - floor - 0.852) / 6
  for (let j = 0; j < 4; j++) {
    const low = floor + j * dy + 0.863
    const width = strip - 0.52
    band(f, mid, low + (dy - 1.163) / 2, 0.122, width, dy - 1.163, 0x68584f)
    row(
      51,
      width,
      (x, i) =>
        f.panel(
          x,
          low + 0.066,
          low + dy - 1.21,
          0.151,
          width / 51 - 0.079,
          i % 7 === 1 ? 0x637583 : 0x7d8992,
          29.16,
        ),
      mid,
    )
    band(f, mid, low + dy - 1.577, 0.184, width, 0.055, 0xaea394)
    ledge(f, mid, low - 0.04, 0.236, width, 0.125, 0.211, 0x9a7260)
    for (const i of [7, 21, 34, 47]) if ((i + j) % 3) ac(f, left + (strip * i) / 51, low - 0.463, 0.491)
  }
  ledge(f, mid, floor + 4 * dy, 0.382, strip, 0.241, 0.364, 0x896055)
  for (let j = 4; j < 6; j++)
    row(
      17,
      strip,
      (x, i) => {
        const y = floor + j * dy
        casement(f, x, y + 0.866, 1.994, dy - 1.439, 0.121, i + 2 * j, slate, 0x8f817e)
        if ((i + j) % 4 === 2) ac(f, x + 1.364, y + 0.713)
      },
      mid,
    )
  row(4, strip, (x) => ledge(f, x, (top + floor) / 2, 0.277, 0.131, top - floor, 0.251, 0x736356), mid)
  for (let i = 0; i < 2; i++) {
    const x = end + 1.243 + 2.287 * i
    f.panel(x, floor - 0.631, top - 0.631, 0.127, 2.247, 0x557c98, 29.1)
  }
  for (let j = 0; j < 12; j++)
    ledge(
      f,
      end + 2.392,
      floor - 0.461 + (j * (top - floor - 0.527)) / 12,
      0.271,
      4.867,
      0.182,
      0.241,
      0x916957,
    )
  // Roof deck over the stair return.
  ledge(f, end + 8.045, top - 0.168, 0.81, 16.08, 0.29, 0.777, granite)
  for (const s of sides) {
    const x = end + 10.71 + 0.487 * s
    band(f, x, top - 2.388, 0.147, 0.669, 1.354, 0x82baca)
    band(f, x + s * 0.384, top - 1.904, 0.166, 0.77, 0.358, linen)
  }
  // A raised, open-sided plant screen sits on steel struts.
  const crown = end + 8.035
  row(9, 15.81, (x) => ledge(f, x, top + 1.249, 0.363, 0.118, 2.69, 0.236, slate), crown)
  ledge(f, crown, top + 2.639, 1.702, 16.394, 0.276, 2.042, 0x97877a)
  row(7, 15.68, (x) => band(f, x, top + 3.694, 0.704, 2.114, 1.967, 0x637e94), crown)
  for (let j = 0; j < 6; j++) band(f, crown, top + 2.946 + j * 0.322, 0.758, 15.704, 0.08, 0x9fabb0)
  const bank = left + 11.227
  ledge(f, bank, floor - 0.473, 1.385, 22.454, 1.146, 1.353, 0x075fa2)
  if (!busy(bank, 5.8)) sign(5, bank, floor - 0.462, 11.541, 1.103, 1.403)
  const width = strip / 15
  row(
    15,
    strip,
    (x, i) => {
      if (busy(x, width / 2 - 0.053)) return
      const y = g(x)
      if (i < 5 && i !== 2) {
        band(f, x, (floor + y) / 2, 0.055, width - 0.15, floor - y, 0x754a43)
        band(f, x, y + 1.358, 0.103, width - 0.075, 2.669, 0xad7c69)
      } else doors(f, x, y, floor - 1.033, width - 0.175, 0x5f635f, 8)
      ledge(f, x - width / 2 + 0.14, (floor + y) / 2, 0.508, 0.296, floor - y, 0.483, 0x937366, 1)
    },
    mid,
  )
  ledge(f, end - (strip - 22.454) / 2, floor - 0.527, 1.331, strip - 22.454, 0.914, 1.301, 0x729590)
}

export function avenueBlock(b, k, f, top, g, busy, sign) {
  const profile = west[b.id + '/' + k]
  if (profile && f.width > 18) stoneFlats(f, top, g, busy, sign, profile)
  else if (b.id === 49863560 && k === 0) archedFlats(f, top, g, busy, sign)
  else if (b.id === 401842306 && k === 9) showroom(f, top, g, busy, sign)
  else if (b.id === 32401034 && k === 0) offices(f, top, g, busy, sign)
  else return false
  return true
}
