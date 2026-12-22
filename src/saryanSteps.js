import { runs, halfStair } from './saryanPlan.js'
import { orb, cyl, label } from './engine.js'

// Build the handrails from the same run endpoints used by feet and tyres.
export function drawSteps(f) {
  const zinc = 0x919391,
    curb = 0x807a71,
    charcoal = 0x383333
  for (const [j, r] of runs.entries()) {
    for (let i = 0; i < r.count; i++) {
      const z = r.z - (i + 0.5) * r.step,
        y = r.y + (i + (r.delta > 0 ? 1 : 0)) * r.delta
      f.box(i % 3 ? 0xb6aa98 : 0xb9ae9d, 0, y / 2 - 0.04, z, 2 * halfStair, y + 0.08, r.step)
      // Worn granite treads, each with a separate nosing and joint.
      const front = z + r.step / 2,
        back = z - r.step / 2
      for (let m = 0; m < 5; m++) {
        const l = -halfStair + ((2 * halfStair) / 5) * m,
          right = l + (2 * halfStair) / 5 - 0.006
        f.quad(
          [
            [l, y + 0.004, front],
            [right, y + 0.004, front],
            [right, y + 0.004, back],
            [l, y + 0.004, back],
          ],
          1,
          (m + i) % 3 ? 0xc3b7a7 : 0xb7ad9f,
          [
            [0, 0.141],
            [0.517, 0.141],
            [0.517, 0],
            [0, 0],
          ],
          0.91,
        )
      }
      if (r.delta)
        f.box(
          0x92887e,
          0,
          y - 0.037,
          z + Math.sign(r.delta) * (r.step / 2 + 0.006),
          2 * halfStair - 0.01,
          0.052,
          0.026,
          0,
          false,
        )
      for (const s of [-1, 1]) {
        f.box(curb, s * halfStair, (y + 0.13) / 2, z, 0.28, y + 0.21, r.step)
        f.box(0xc4bbaa, s * halfStair, y + 0.18, z, 0.31, 0.065, r.step)
      }
    }
    for (const x of j < 3 ? [-halfStair, 0, halfStair] : [-halfStair, halfStair]) {
      const span = r.z - r.end,
        rise = r.top - r.y,
        n = Math.ceil(span / 1.27)
      const g = f.shift(x, (r.z + r.end) / 2, Math.PI / 2)
      for (const y of [0.5, 0.94])
        g.box(
          zinc,
          0,
          (r.top + r.y) / 2 + y,
          0,
          Math.hypot(span, rise) + 0.034,
          y > 0.8 ? 0.064 : 0.033,
          0.058,
          -Math.atan2(rise, span),
          false,
        )
      for (let i = 0; i <= n; i++) {
        if (!i && j) continue
        f.box(zinc, x, r.y + (rise * i) / n + 0.43, r.z - (span * i) / n, 0.059, 1.02, 0.059, 0, false)
      }
    }
  }

  // A single tree set between the stair and the garage, above the retaining wall.
  f.box(0x817462, 3.94, 1.48, -6.36, 1.14, 2.96, 2.91)
  f.box(0x514737, 3.94, 2.97, -6.36, 1.07, 0.091, 2.79)
  f.b.finish('Saryan · stone treads')
  // Recessed garage alongside the first flight.
  f.box(0x867b71, 6.81, 2, -1.39, 4.11, 4.12, 1.24)
  f.box(0x151519, 6.81, 1.24, -0.729, 3.83, 2.53, 0.099)
  f.box(0x4f4c4e, 6.81, 2.6, -0.67, 4.24, 0.23, 0.44)
  f.box(0xa09990, 6.81, 4.04, -0.71, 4.34, 0.13, 0.51)
  for (let i = 0; i < 4; i++) f.box(0x272425, 6.81, 2.44 - i * 0.13, -0.658, 3.86, 0.098, 0.07)
  f.sign(label('NOVA', '#b2251f', '#fffcf2', 5.7), 6.81, 3.62, -0.653, 3.6, 0.65)
  f.sign(label('Ամեն օր !', '#fff2de', '#a0271a', 6.1), 6.81, 3.01, -0.653, 3.6, 0.57)

  // The tiny shop has an orange shade, a round seal and flowers along the street.
  f.box(0xda7726, -6, 2.59, 3.03, 4.43, 0.088, 1.39)
  f.box(0xb84b22, -6, 2.47, 3.7, 4.42, 0.227, 0.06)
  const [x, z] = f.point(-6, 2.71)
  cyl(0x3b3231, x, 3.43, z, 0.466, 0.098, Math.PI / 2)
  f.sign(label('Ս', '#3b3231', '#f2d290', 1), -6, 3.42, 2.78, 0.54, 0.54)
  f.box(charcoal, -6, 0.335, 3.32, 4.21, 0.67, 0.54)
  for (let i = 0; i < 31; i++) {
    const [a, b] = f.point(-7.91 + i * 0.127, 3.3 + Math.sin(i * 12.2) * 0.11)
    orb(i % 3 ? 0x56692b : 0x768339, a, 0.713, b, 0.34, 0.36, 0.36)
    if (i % 4 !== 0) orb(i % 3 ? 0xd43940 : 0xf39676, a, 0.867 + Math.cos(i) * 0.059, b, 0.129, 0.144, 0.132)
  }
}
