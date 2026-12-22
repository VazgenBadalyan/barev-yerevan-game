import { box, cone, cyl, orb } from './engine.js'
import { khanBridge, porch } from './khanjyanBridge.js'
import { crossingSteel } from './bridgeSteel.js'
import { Stone } from './stonework.js'
import { plate, letters } from './stationBuildings.js'
import { plant, table } from './charentsBuildings.js'
import { messierGarden, abovyanCourt, karas, rector, shant, wellness, terraceWalls } from './ringPlan.js'

function university(f) {
  const bronze = 0x56493c,
    x = -11.93,
    z = 8.94
  for (let j = 0; j < 3; j++)
    f.box(0x876a59, x, 0.093 + j * 0.182, z, 1.99 - 0.246 * j, 0.184, 1.99 - 0.246 * j)
  f.box(0xb58a72, x, 1.296, z, 1.239, 1.593, 1.251)
  f.box(0x604237, x, 2.112, z, 1.308, 0.136, 1.342)
  letters(f, x, 1.34, z + 0.64, 1.07, 0.136, 'Խ․ ԱԲՈՎՅԱՆ', '#5e3c32')
  orb(bronze, x, 2.532, z, 1.417, 0.757, 0.78)
  cyl(bronze, x, 2.911, z, 0.184, 0.44)
  orb(bronze, x, 3.171, z + 0.037, 0.531, 0.759, 0.593, null, -0.073, 0.185)
  orb(0x433a30, x, 3.392, z - 0.051, 0.61, 0.418, 0.601)
  for (let s of [-1, 1]) {
    orb(0x2b2823, x + 0.102 * s, 3.195, z + 0.328, 0.081, 0.029, 0.021)
    box(0x77604b, x + 0.161 * s, 2.602, z + 0.382, 0.174, 0.526, 0.072, null, 0, 0, -s * 0.48)
    for (let i = 0; i < 5; i++)
      orb(0x4d4030, x + s * 0.231, 3.091 + 0.079 * i, z - 0.092 + 0.051 * i, 0.157, 0.143, 0.294)
    plant(x + s * 1.525, z, 1.166)
  }
  orb(bronze, x, 3.102, z + 0.331, 0.103, 0.184, 0.126)
  for (let s of [-1, 1]) plate(f, x + s * 5.691, 2.12, 0.22, 0.85, 1.076, 'ՀՊՄՀ', '#553832')
}
function garden(f) {
  for (const { x, z } of terraceWalls) {
    table(x, z, true)
    cyl(0x5e4533, x, 1.44, z - 0.638, 0.042, 2.83)
    cone(0xeacdad, x, 2.806, z, 1.868, 0.629)
    cyl(0xa28160, x, 2.487, z, 1.86, 0.111)
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI * k) / 4
      box(
        0xd6b696,
        x + 0.886 * Math.sin(a),
        2.813,
        z + 0.886 * Math.cos(a),
        0.038,
        0.051,
        1.897,
        null,
        0.316,
        a,
      )
    }
    plant(x + Math.sign(x) * 1.681, z - 0.489, 0.98)
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 3; j++) plant(s * (3.37 + 0.845 * j), 3.85, 1.745 - 0.272 * j)
    plate(f, s * 3.421, 1.68, 0.439, 1.011, 0.663, '★★★★', '#3b3331')
  }
}
export function ringDetails(build, stone) {
  const entry = (site, label, draw) =>
    build(
      site,
      label,
      () => {
        const b = new Stone(stone, true, 0, (x, z) => ({ x, z })),
          f = b.frame(0, 0)
        draw(f)
        if (b.pos.length) b.finish(label)
      },
      0,
    )
  return [
    entry(khanBridge, 'Խանջյանի հետիոտնային կամուրջ', (f) => {
      crossingSteel(f)
      plate(f, porch.center, 4.688, -10.352, 3.643, 0.381, 'Մ․ ԱԲԵՂՅԱՆ  •  3', '#274363')
    }),
    entry(abovyanCourt, 'Խաչատուր Աբովյան', university),
    entry(messierGarden, 'Messier garden', garden),
    entry(karas, 'Կարաս', (f) => {
      plate(f, 0, 3.271, 0.385, 5.728, 0.801, 'ԿԱՐԱՍ    KARAS', '#702825')
      for (let s of [-1, 1]) plant(s * 2.729, 1.32, 1.327)
    }),
    entry(rector, 'Մանկավարժական համալսարան', (f) => {
      letters(f, 0, 3.431, 2.064, 14.492, 0.426, 'ՀԱՅԿԱԿԱՆ ՊԵՏԱԿԱՆ ՄԱՆԿԱՎԱՐԺԱԿԱՆ ՀԱՄԱԼՍԱՐԱՆ', '#903724')
    }),
    entry(shant, 'Լևոն Շանթ', (f) =>
      plate(f, 0, 3.897, 0.284, 7.314, 0.756, 'ԼԵՎՈՆ ՇԱՆԹԻ ԱՆՎԱՆ ԴՊՐՈՑ', '#54413a'),
    ),
    entry(wellness, 'Multi Wellness', (f) =>
      plate(f, 0, 4.677, 0.349, 7.581, 0.943, 'MULTI   WELLNESS', '#243a41'),
    ),
  ]
}
