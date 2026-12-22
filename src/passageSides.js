// The paired cuts also identify the short return from the opening to each
// real street corner. These treatments apply to those two edges only.
// wall, ground, number of upper rows, window spacing, upper / ground finish.
import { ac, shop } from './amiryanWest.js'
import { band, ledge, balustrade, opening, casement, linen, iron, row, sides } from './amiryanStone.js'
const studies = new Map([
  // Abovyan and the route past the universities
  [133369753, [0xd5a460, 0x746c6a, 4, 3.84, 'stone', 'raised']],
  [217834444, [0xe3cca3, 0xc2ac89, 4, 3.1, 'lintel', 'strip']],
  [217834435, [0xe7d4ac, 0xc7b38d, 5, 3.46, 'lintel', 'strip']],
  [136620288, [0xdaca9c, 0xc8b697, 4, 3.26, 'band', 'strip']],
  [133369750, [0xe1c996, 0xb49a79, 4, 3.07, 'band', 'strip']],
  [821217184, [0xbe9177, 0x976855, 4, 3.55, 'metal', 'shops']],
  [472396560, [0xb08c75, 0x9a735f, 5, 3.854, 'stone', 'raised']],
  [544115992, [0xb4866c, 0xad795d, 4, 3.69, 'relief', 'raised']],
  [463798169, [0x937365, 0x896453, 4, 3.26, 'stone', 'raised']],
  [217839595, [0xca9460, 0xb96b43, 3, 3.97, 'relief', 'arcade']],
  // Tumanyan, Mashtots and Spendiarian
  [168367687, [0xdbbc9c, 0x925b63, 6, 4.52, 'recess', 'strip']],
  [32804446, [0xb78871, 0xa3725a, 5, 3.72, 'metal', 'shops']],
  [217834457, [0xba7252, 0x534c4b, 3, 3.21, 'stone', 'shops']],
  [33045821, [0xb58471, 0xa77d6b, 4, 3.41, 'metal', 'arcade']],
  [33045819, [0xb7806d, 0xaf7564, 4, 4.62, 'metal', 'arcade']],
  [168367663, [0xb48670, 0xa37b66, 3, 3.54, 'metal', 'arcade']],
  [32804449, [0xb28662, 0xa37e58, 4, 3.75, 'metal', 'shops']],
  [636293807, [0xb18278, 0x926158, 4, 3.37, 'metal', 'shops']],
  [218703439, [0xb49275, 0xac7d60, 4, 3.18, 'metal', 'shops']],
  // The route through the south and east of Kentron
  [173301314, [0x9b6b5c, 0x935f51, 3, 3.21, 'metal', 'raised']],
  [822275854, [0xb18263, 0xa3755a, 5, 3.65, 'stone', 'raised']],
  [822275852, [0xb67d63, 0xa67660, 5, 3.52, 'stone', 'raised']],
  [218276874, [0xb28872, 0xab7662, 4, 3.34, 'lintel', 'shops']],
  [31856603, [0xe3dcd0, 0xdcd3bf, 4, 3.01, 'lintel', 'shops']],
  [474450621, [0xaf7e69, 0xa1735a, 4, 3.8, 'metal', 'shops']],
  [404829461, [0xeee8d7, 0xdadacf, 2, 4.32, 'ribbon', 'strip']],
  [896197839, [0xeddcc7, 0xe7d7bf, 3, 2.02, 'fins', 'fins']],
  [31728454, [0xb58263, 0xaa795c, 4, 3.78, 'lintel', 'arcade']],
  [32389462, [0xb78160, 0x955e52, 4, 3.2, 'metal', 'raised']],
])
export const passageStyle = (id) => studies.get(id)
export function sideStudy(b, k) {
  if (!b.passageWalls || !studies.has(b.id)) return
  const n = b.pts.length
  for (const [j, wall] of b.passageWalls) {
    const delta = wall.owner !== !!wall.plan.face ? -1 : 1
    if ((n + j + delta) % n === k) return wall.plan
  }
}
function shopfront(f, u, y, w, seed, style, paint, cap) {
  const r = Math.min(0.384 * w, 1.74)
  if (style === 'raised') {
    const pane = Math.min(1.44, w * 0.5)
    casement(f, u, y + 1.053, pane, Math.min(1.81, cap - y - 1.343), 0.109, seed, 0x775349)
    if (w > 2.56) for (const s of [-0.38, 0, 0.38]) band(f, u + s, y + 0.47, 0.134, 0.28, 0.37, 0x3f3430)
  } else {
    const face = f.shift(u, 0)
    const at = {
      panel: (x, lo, hi, ...a) => face.panel(x, y + lo, y + hi, ...a),
      quad: (pts, ...a) =>
        face.quad(
          pts.map(([x, h, z]) => [x, y + h, z]),
          ...a,
        ),
    }
    const arched = style === 'arcade'
    shop(at, 0, r, 12 + (seed % 9), arched, paint)
    if (!arched) {
      const c = style === 'strip' ? paint : [0x583c31, 0x223b37, 0x553136][seed % 3]
      ledge(f, u, y + 2.912, 0.297, r * 2 + 0.172, 0.442, 0.212, c)
    }
  }
}
function balcony(f, u, y, span, stone, c) {
  const d = stone ? 0.763 : 0.689
  ledge(f, u, y, d, span + 0.195, 0.166, d + 0.052, c, 1)
  if (stone) balustrade(f, u, y + 0.061, d - 0.092, span, c)
  else {
    for (const h of [0.177, 0.838, 0.971]) band(f, u, y + h, d, span, 0.052, iron)
    row(Math.ceil(span / 0.181), span, (x) => band(f, u + x, y + 0.557, d, 0.026, 0.806, iron))
  }
  for (const s of sides) {
    const x = u + s * (span * 0.5 - 0.036)
    f.quad(
      [
        [x, y, d],
        [x, y, 0.083],
        [x, y + 0.911, 0.083],
        [x, y + 0.911, d],
      ],
      21,
      stone ? c : iron,
      null,
      0.856,
    )
    ledge(f, u + s * span * 0.331, y - 0.247, 0.446, 0.237, 0.35, 0.434, c, 1)
  }
}
export function passageSide(q, f, base, h, grade, occupied) {
  const [paint, foot, n, pitch, upper, street] = studies.get(q.id)
  const w = f.width,
    top = base + h,
    banded = upper === 'band',
    metal = upper === 'metal',
    stone = upper === 'stone'
  const slots = Math.max(1, Math.round(w / pitch)),
    step = w / slots
  const cream = 0xf1dfbf,
    lintel = upper === 'lintel'
  const slab = street === 'fins' || upper === 'ribbon'
  const plinth =
    base +
    Math.max(
      3.38,
      Math.min(
        h * 0.403,
        street === 'arcade'
          ? 4.285
          : q.form === 'ochre' || q.form === 'slate'
            ? q.peak - base + 0.35
            : h / (n + 1) + 0.488,
      ),
    )
  const spacing = (top - plinth - 0.34) / n
  f.panel(0, base - 0.83, plinth, 0.037, w + 0.01, foot, 1, 0.94)
  f.panel(0, plinth, top, 0.037, w + 0.01, paint, 1)
  ledge(f, 0, plinth - 0.083, 0.224, w, 0.163, 0.216, foot, 1)
  ledge(f, 0, top - 0.134, 0.327, w, 0.224, 0.321, paint, 1)
  band(f, 0, top - 0.335, 0.131, w, 0.129, 0x86624e)
  if (slab) {
    const strips = upper === 'ribbon'
    const m = strips ? Math.max(1, Math.round(w / 1.84)) : slots
    row(m, w, (x, i) => {
      const y = grade(x)
      const l = w / m
      if (!occupied(x, l * 0.47)) f.panel(x, y + 0.25, plinth - 0.29, 0.087, l * 0.762, 0x466473, 29)
      if (strips) {
        for (let j = 0; j < n; j++)
          f.panel(
            x,
            plinth + j * spacing + 0.29,
            plinth + (j + 1) * spacing - 0.383,
            0.1,
            l - 0.051,
            0x59858e,
            29,
          )
      } else {
        f.panel(x, plinth + 0.266, top - 0.741, 0.121, l * 0.567, 0x34506a, 29)
        ledge(f, x - l * 0.389, (top + plinth) / 2, 0.296, 0.312, top - plinth, 0.291, paint)
        for (let j = 1; j < n; j++) band(f, x, plinth + j * spacing, 0.153, l * 0.567, 0.092, iron)
      }
    })
    return
  }
  const count = street === 'raised' ? slots : Math.max(1, Math.round(w / (street === 'arcade' ? 4.66 : 4.04)))
  row(count, w, (x, i) => {
    const y = grade(x),
      pitch = w / count
    if (pitch > 2.115 && !occupied(x, pitch * 0.44) && plinth - y > 3.18)
      shopfront(f, x, y, pitch, i + q.id, street, foot, plinth)
  })
  if (banded) for (let j = 0; j < n; j++) band(f, 0, plinth + j * spacing + 0.193, 0.07, w, 0.646, 0xcdaf79)
  if ((metal || stone) && w > 6)
    for (const side of sides) {
      const x = side * (w / 2 - 0.322)
      if (!occupied(x, 0.17)) band(f, x, (top + base) / 2, 0.205, 0.092, h - 0.56, 0x837264)
    }
  row(slots, w, (x, i) => {
    const seed = q.id + i * 77
    for (let j = 0; j < n; j++) {
      const y = plinth + j * spacing
      const hasRail =
        (stone || metal) && (((i + q.id) % 3 === 0 && j % 3 !== 1) || ((i + q.id) % 4 === 1 && j % 2 === 1))
      const pane = Math.min(step * (lintel ? 0.45 : banded ? 0.818 : 0.483), banded ? 2.804 : 1.774)
      const bottom = y + (hasRail ? 0.236 : 0.217 * spacing)
      const height = Math.min(2.326, spacing * (hasRail ? 0.728 : 0.593))
      const trim = seed % 9 === 0 ? 0x6c4e43 : banded || seed % 3 ? linen : 0x977463
      if (upper === 'recess' && (i + (j % 2)) % 2) {
        f.panel(x, y + 0.1, y + spacing - 0.056, 0.087, step * 0.78, 0x51382e, 21)
        for (const s of sides) {
          const u = x + s * step * 0.158
          f.panel(
            u,
            y + 0.656,
            y + spacing - 0.298,
            0.102,
            step * 0.289,
            0x928779,
            6 + ((seed + j) % 6),
            0.648,
          )
          band(f, u, y + spacing - 0.671, 0.127, step * 0.318, 0.042, 0xc39b7c)
        }
        for (const s of [-1, 0, 1])
          band(f, x + s * step * 0.319, y + spacing * 0.51, 0.132, 0.064, spacing - 0.289, 0xab8568)
        ledge(f, x, y + 0.452, 0.327, step * 0.782, 0.906, 0.309, paint, 1)
        band(f, x, y + 1.065, 0.32, step * 0.766, 0.048, iron)
        continue
      }
      if ((stone || upper === 'relief') && j === n - 1 && step > 2.16) {
        const half = pane * 0.43
        opening(
          f,
          x,
          bottom,
          bottom + height * 0.68,
          half,
          height * 0.322,
          0.196,
          0.11,
          paint,
          0.11,
          0x6b5954,
        )
        casement(f, x, bottom, half * 1.83, height * 0.674, 0.121, seed + j, trim)
      } else if (step > 1.62) {
        casement(f, x, bottom, pane, height, 0.119, seed + j, trim)
      }
      if (hasRail && step > 2.45) balcony(f, x, y + 0.116, Math.min(2.64, step * 0.71), stone, paint)
      else if (!banded && (seed + j * 7) % 9 === 2 && step > 2.976)
        ac(f, x + step * 0.32, y + spacing * 0.36, 0.295)
      if (upper === 'relief' && !j && step > 3.15)
        ledge(f, x, y + 0.211, 0.263, step * 0.707, 0.263, 0.238, paint, 1)
    }
  })
}
