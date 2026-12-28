import { arch, sash, rail, glassBalcony, aircon } from './prospectWalls.js'
import { drawEntries, wallEntries } from './entrances.js'
import { dressWall } from './frontDress.js'

const iron = 0x373336,
  limestone = 0xdac5a8,
  enamel = 0xe8e1d3
const gates = [0x556e71, 0x7b5944, 0x8d5143, 0x414444, 0x737778, 0x516558, 0x563c35]

// The entrance plane follows the pavement while the upstairs sill line stays level.
export function yardGate(f, add, x, y, bay, height, seed) {
  const w = Math.min(bay - 0.19, 3.85),
    h = Math.max(1.88, Math.min(height - 0.39, 2.66))
  const paint = gates[seed % gates.length]
  f.panel(x, y - 0.12, y + h + 0.1, 0.045, w + 0.16, 0x352e2b, 21)
  for (const dir of [-1, 1]) {
    const a = x + dir * w * 0.248
    f.panel(a, y, y + h, 0.072, w * 0.483, paint, 21)
    const rib = seed % 3
    if (rib === 1) {
      for (let i = 1; i < 5; i++)
        f.panel(a, y + (h * i) / 5, y + (h * i) / 5 + 0.052, 0.088, w * 0.48, iron, 21, 0.76)
    } else {
      for (let i = -2; i <= 2; i++)
        f.panel(a + w * i * 0.087, y + 0.11, y + h - 0.1, 0.088, 0.038, rib ? 0x393331 : 0x998673, 21)
      for (const dy of [0.27, h - 0.28]) f.panel(a, y + dy, y + dy + 0.065, 0.097, 0.477 * w, paint, 21, 0.56)
    }
    add(x + dir * (w * 0.5 + 0.04), y + h * 0.48, 0.118, 0.102, h * 1.1, 0.24, 0x907761)
  }
  if (w > 2.52 && seed % 2 === 0) {
    f.panel(x + w * 0.21, y + 0.09, y + h - 0.14, 0.112, 0.91, iron, 21)
    f.panel(x + w * 0.21, y + 0.135, y + h - 0.19, 0.135, 0.83, paint, 21)
  }
  add(x + 0.18, y + 1.09, 0.175, 0.185, 0.055, 0.094, 0xc4ad7f)
  add(x, y + h + 0.11, 0.194, w + 0.21, 0.138, 0.474, seed % 3 ? 0x68574e : 0x753e32)
}

function marketGlass(f, x, foot, bay, head, slot, frame, arched, lit) {
  const w = bay * 0.882,
    rise = arched ? Math.min(0.88, w * 0.345) : 0
  const y = Math.max(foot + 1.54, head - rise)
  f.panel(x, foot - 0.073, y, 0.07, w + 0.112, frame, 21)
  f.panel(
    x,
    foot + 0.124,
    y - 0.076,
    0.095,
    w - 0.155,
    lit ? 0xffd594 : 0xd4c4b4,
    [16, 19, 18, 20, 15][slot % 5],
    lit ? 1 : 0.86,
  )
  f.panel(x, foot + 0.07, y, 0.117, 0.075, frame, 21)
  f.panel(x, y - 0.41, y - 0.35, 0.119, w, frame, 21)
  if (arched) arch(f, x, y, w * 0.5, rise, 0.128, 0, 0.131, frame)
}

// Three individually shaped houses on the uphill bend. The stained glass fan
// and the upper loggia have different spans on the two levels at number 115.
function loggia(q, f, add, base, step, top) {
  const w = f.width
  if (q.kind === 'gallery') {
    const wide = w * 0.71
    f.panel(w * 0.11, base + step, top - 0.45, 0.054, wide, 0x52463b, 21)
    rail(add, w * 0.11, base + step + 0.18, wide, 0.82, true)
    for (const a of [-0.5, 0, 0.5])
      add(w * 0.11 + wide * a, base + step * 1.5, 0.59, 0.217, step, 0.229, limestone)
    const count = 18
    for (let i = 0; i < count; i++)
      add(
        -w * 0.383,
        base + (step * (i + 0.5)) / count,
        0.19 + (count - i) * 0.235,
        Math.min(w * 0.173, 1.19),
        step / count + 0.035,
        0.245,
        i % 2 ? 0x844334 : 0x995040,
      )
    return
  }
  const fan = q.kind === 'fan'
  if (fan) {
    add(0, base + step + 0.043, 0.24, w, 0.158, 0.51, 0x666163)
    for (const dir of [-1, 1]) {
      const wide = dir === -1 ? w * 0.528 : w * 0.237,
        x = dir === -1 ? -w * 0.142 : w * 0.312
      const floor = base + step + 0.29,
        spring = floor + 1.784,
        r = wide / 2
      sash(f, x, floor, wide, 1.785, 0.066, enamel, 0xbdbdc2, 8)
      arch(f, x, spring, r, 0.84, 0.15, 0, 0.11, enamel)
      for (let i = -1; i < 2; i++) {
        const dx = i * r * 0.71,
          dy = i === 0 ? 0.84 : 0.598
        add(x + dx / 2, spring + dy / 2, 0.183, 0.066, Math.hypot(dx, dy), 0.058, enamel, -Math.atan2(dx, dy))
      }
    }
  } else
    for (let i = -1; i < 2; i++)
      sash(
        f,
        w * i * 0.303,
        base + step + 0.68,
        Math.min(w * 0.182, 1.6),
        1.72,
        0.065,
        limestone,
        0xbcada1,
        8,
      )
  const floor = base + step * 2 + 0.055,
    spring = top - (fan ? 1.46 : 0.72)
  for (const [x, width] of fan
    ? [
        [-w * 0.139, w * 0.558],
        [w * 0.313, w * 0.23],
      ]
    : [
        [-w * 0.207, w * 0.37],
        [w * 0.207, w * 0.37],
      ]) {
    f.panel(x, floor, spring, 0.079, width, 0x393537, 21)
    if (fan) arch(f, x, spring, width / 2, 1.039, 0.145, 0, 0.148, 0x777475)
    sash(
      f,
      x,
      floor + 0.046,
      width * 0.63,
      Math.max(1.35, spring - floor - 0.18),
      0.089,
      0x736351,
      0x877d74,
      8,
    )
    rail(add, x, floor + 0.08, width, 0.449, true)
    add(x, floor + 1.007, 0.472, width + 0.08, 0.083, 0.154, enamel)
    const n = Math.ceil(width / 0.265)
    for (let i = 0; i <= n; i++)
      add(x + width * (i / n - 0.5), floor + 0.51, 0.449, 0.121, 0.485, 0.128, limestone)
  }
}

function shopTrim(q, f, add, sign, base, step, top) {
  const { kind, id } = q,
    w = f.width
  const fan = kind === 'fan',
    ochre = kind === 'ochre',
    trio = kind === 'trio'
  const red = trio || id === 569514473,
    blue = ochre || fan || id === 569514472
  const row =
    kind === 'kiosk'
      ? 1
      : blue
        ? 2
        : red
          ? 3
          : kind === 'showroom' || kind === 'arch'
            ? 4
            : id === 973240368 || id === 886612212
              ? 5
              : 0
  const color = red
    ? 0xaa352b
    : blue
      ? 0x296491
      : kind === 'spares'
        ? id === 973240368
          ? 0xdbb745
          : 0xd9d3bf
        : kind === 'kiosk'
          ? 0x438562
          : 0x504a47
  const length = trio ? w * 0.5 : w,
    center = trio ? -w * 0.25 : 0,
    y = base + step - 0.51
  add(center, y, 0.32, length, 0.71, 0.69, color)
  add(center, y + 0.39, 0.36, length + 0.065, 0.084, 0.78, 0xb6a693)
  const l = Math.min(5.48, length * 0.88)
  sign(row, center, y, 0.674, l, Math.min(0.594, l * 0.172))
  if (ochre || kind === 'gable') {
    const width = (ochre ? 0.91 : 1) * w
    for (const s of [-1, 1]) {
      const rise = ochre ? 0.826 : 1.62
      const end = width * (ochre ? 0.197 : 0.5) * s
      f.quad(
        [
          [0, top - 0.19, 0.082],
          [end, top - 0.19, 0.082],
          [end, top + 0.23, 0.082],
          [0, top + 0.23 + rise, 0.082],
        ],
        1,
        q.wall,
      )
      add(
        end / 2,
        top + 0.236 + rise / 2,
        0.088,
        Math.hypot(end, rise),
        0.12,
        0.255,
        0x763829,
        -s * Math.atan2(rise, Math.abs(end)),
      )
      if (ochre) add(s * width * 0.35, top + 0.066, 0.052, width * 0.305, 0.445, 0.173, q.wall)
    }
  }
  if (trio)
    for (const s of [-0.483, -0.31, -0.14, -0.014])
      add(w * s, base + 1.54, 0.129, 0.123, 3.16, 0.264, 0x982926)
}

function endWall(q, f, add, base, step, top, grade, free, sign) {
  const w = f.width,
    red = q.id === 31822904
  for (let i = 1; i < q.floors; i++) {
    const y = base + i * step
    f.panel(0, y, y + 0.042, 0.024, w, 0x756457, 21)
    if (red && i !== 3) continue
    const x = w * (red ? 0.049 : -0.221)
    sash(f, x, y + 0.87, 1.086, 1.44, 0.045, 0x796458, 0xb69f99)
    if (i % 3 === 1) aircon(f, add, x + 0.883, y + 1.17, 0.052)
  }
  for (let i = -2; i <= 2; i++) f.panel((i * w) / 5, base + step, top, 0.026, 0.045, 0x896d5c, 21)
  for (let i = -2; i <= 2; i++) {
    const x = (i * w) / 5
    if (!free(x, w * 0.088)) continue
    if (red) marketGlass(f, x, grade(x), w * 0.2, base + step - 0.44, i + 2, enamel, false, false)
    else yardGate(f, add, x, grade(x), w * 0.2, step, 5 + i)
  }
  add(0, base + step - 0.192, 0.469, w + 0.19, 0.464, 1.025, red ? 0xbc352b : 0x676967)
  if (red) sign(3, 0, base + step - 0.18, 0.999, Math.min(w * 0.71, 4.3), 0.432)
}

// Use the compiled per-wall mask on the near mesh. A dash is a shared wall.
// Tight bays admit flush openings, never a balcony or an air conditioner.
export function southeastWall(...args) {
  return dressWall(drawSoutheastWall, args)
}
function drawSoutheastWall(q, p, k, f, add, sign, top, base, grade, occupied) {
  const { kind, front, floors, id } = q,
    main = k === front,
    plan = q.sides[k]
  const entries = wallEntries(p, k, occupied)
  drawEntries(entries, f, add, grade, top)
  if (!plan?.match(/[^-]/)) return
  const w = f.width,
    n = plan.length,
    bay = w / n,
    step = (top - base) / floors
  const free = (x, r) => !occupied(x, r) && !entries.some((e) => Math.abs(x - e.offset) < r + 1)
  const low = ['yard', 'lane', 'shed'].includes(kind)
  const arcade = kind === 'courtTower',
    panel = kind === 'panel' || kind === 'tower' || kind === 'flank'
  const special = main && ['fan', 'cream', 'gallery'].includes(kind)
  const retail =
    main &&
    [
      'citrus',
      'kiosk',
      'parts',
      'arch',
      'workshop',
      'trio',
      'ochre',
      'showroom',
      'gable',
      'spares',
      'fan',
      'gallery',
      'cream',
      'bands',
    ].includes(kind)
  const supermarket = main && [31822902, 31822901].includes(id)
  if (main || panel || arcade)
    add(0, top - 0.065, 0.113, w + 0.062, 0.154, 0.324, arcade ? limestone : (q.roof ?? 0x685952))
  if (kind === 'flank' && k === 1) {
    endWall(q, f, add, base, step, top, grade, free, sign)
    return
  }
  if (special) loggia(q, f, add, base, step, top)
  if (retail && !occupied(0, w * 0.46) && !['gallery', 'cream'].includes(kind))
    shopTrim(q, f, add, sign, base, step, top)
  if (supermarket) {
    add(0, base + step - 0.34, 0.178, w, 0.688, 0.45, 0x333232)
    if (!occupied(0, w * 0.25)) sign(4, 0, base + step - 0.32, 0.424, Math.min(4, w * 0.5), 0.55)
  }
  if (panel || arcade || kind === 'school') {
    for (let j = 1; j < floors; j++) {
      const y = base + step * j
      f.panel(
        0,
        y - 0.079,
        y + 0.05,
        0.021,
        w,
        arcade ? enamel : kind === 'school' ? limestone : 0x78675b,
        21,
      )
      if (arcade) add(0, y, 0.066, w, 0.123, 0.21, 0xe8d9bd)
    }
    if (arcade || (id === 82072426 && main))
      f.panel(0, base - 0.08, base + step - 0.095, 0.034, w, 0x4d4542, 22)
  }
  if (main && low && w > 4.5) {
    const y = base + Math.min(2.97, step - 0.22)
    if (floors > 1) {
      add(0, base + step - 0.07, 0.105, w, 0.146, 0.218, q.material === 27 ? 0xa89989 : 0x82604e)
      if (q.material === 1 || q.material === 0)
        f.panel(0, base + 0.412, base + step - 0.165, 0.024, w, 0xc5aea0, q.material === 1 ? 27 : 22)
    }
    if (id % 3) {
      add(0, y, 0.209, w, 0.058, 0.073, 0xa57b3c)
      add(-w * 0.455, y - 0.76, 0.211, 0.069, 1.55, 0.072, 0xa48249)
    }
    if (q.roof && id % 4 === 1) {
      add(w * 0.223, top + 0.25, -0.58, 0.534, 1.302, 0.542, 0x8a6a56)
      add(w * 0.223, top + 0.91, -0.58, 0.661, 0.13, 0.66, 0x64564d)
    }
  }
  for (let i = 0; i < n; i++) {
    const code = plan[i]
    if (code === '-') continue
    const x = (i + 0.5 - n / 2) * bay,
      foot = grade(x),
      seed = id + 17 * k + 31 * i
    const tight = code === 's'
    if (panel || arcade)
      f.panel(
        x - bay / 2 + 0.051,
        base + step,
        top + 0.001,
        0.035,
        arcade ? 0.161 : 0.043,
        arcade ? enamel : 0x8a7062,
        21,
      )
    if (code === 't') f.panel(x, base + step - 0.07, top, 0.041, bay * 0.655, 0x73655b, 22)
    for (let j = 0; j < floors; j++) {
      const y = base + step * j,
        variant = (seed + 7 * j) % 13
      if (j === 0) {
        if (!free(x, bay * 0.44)) continue
        if (code === 'g' || code === 'm') {
          yardGate(f, add, x, foot, bay, y + step - foot, seed)
          continue
        }
        if (
          supermarket ||
          code === 'v' ||
          code === 'a' ||
          (special && kind === 'cream') ||
          (id === 32389039 && main)
        ) {
          const frame =
            id === 973240368
              ? 0xe4ba43
              : kind === 'spares' || id === 569514472
                ? enamel
                : kind === 'fan'
                  ? 0x3564a5
                  : kind === 'trio' && code === 'v'
                    ? 0xa33126
                    : iron
          const arch = code === 'a' && kind !== 'fan'
          marketGlass(
            f,
            x,
            foot,
            bay,
            base + step - (kind === 'trio' && arch ? 0.47 : 0.947),
            seed,
            frame,
            arch,
            supermarket,
          )
          continue
        }
        if ((id === 82072426 && main) || arcade) {
          f.panel(x, foot - 0.12, y + step - 0.13, 0.068, bay * 0.817, i % 3 ? 0x35424b : 0x365f79, 21)
          add(x - bay * 0.45, y + step * 0.48, 0.138, bay * 0.12, step, 0.37, arcade ? limestone : 0x86705b)
          continue
        }
      } else if (special) continue
      if (j > 0 && tight && panel && i % 3 !== 0) {
        // Glass inside the existing wall plane along very narrow service lanes.
        const fw = bay * 0.919
        f.panel(x, y + 0.051, y + step - 0.053, 0.04, fw, variant % 2 ? 0x896858 : 0xc4bbae, 21)
        f.panel(x, y + 0.799, y + step - 0.214, 0.058, fw - 0.175, 0x938d83, variant % 2 ? 7 : 9)
        for (const s of [-1, 0, 1])
          f.panel(
            x + s * fw * 0.228,
            y + 0.735,
            y + step - 0.121,
            0.091,
            0.067,
            variant < 7 ? enamel : iron,
            21,
          )
        f.panel(x, y + 0.727, y + 0.823, 0.089, fw, 0x655950, 21)
        continue
      }
      const frame = arcade || variant < 6 ? enamel : variant === 6 ? 0x543f33 : 0xa99884
      const height = Math.min(2.28, step * 0.547)
      const glazing = variant % 2 ? 0xb9ae9e : 0x9ea7ad
      const sill = y + Math.min(0.877, step * 0.261)
      const width = Math.min(bay * 0.613, low ? 1.53 : 1.98)
      if (code === 't') {
        sash(f, x, y + 0.35, Math.min(1.21, bay * 0.446), step * 0.705, 0.066, frame, 0x83868a, 9)
      } else if (j > 0 && 'blc'.includes(code)) {
        const bw = Math.min(bay * 0.89, 4.133)
        const closed = !arcade && (code === 'c' || (code === 'l' && variant < 9))
        if (!closed) sash(f, x, y + 0.19, width, step * 0.714, 0.053, frame, glazing)
        if (code === 'b' || arcade) rail(add, x, y + 0.061, bw, 0.883, arcade)
        else glassBalcony(f, add, x, y + 0.07, bw, step - 0.192, closed)
        if (closed && variant % 3 === 1)
          f.panel(x, y + 0.176, y + 0.737, 0.906, bw - 0.06, variant < 6 ? 0xa4806d : 0x806556, 22)
        if (closed && variant === 3) aircon(f, add, x - bw * 0.29, y + 0.405, 0.93)
      } else if (code === 'p' || (kind === 'school' && bay > 3.26)) {
        for (const dir of [-1, 1])
          sash(f, x + dir * bay * 0.22, sill, bay * 0.366, height, 0.041, frame, glazing, 8)
      } else if (!main && low) {
        f.panel(x, sill, sill + height, 0.047, width, glazing, 7 + (variant % 3), 0.83)
      } else {
        const broad = kind === 'showroom' || kind === 'bands'
        const ww = broad ? bay * 0.798 : width
        sash(f, x, sill, ww, height, 0.052, frame, glazing, 7 + (variant % 3))
        if (broad) f.panel(x, y + 0.272, sill - 0.04, 0.028, bay, 0x715e4f, 21)
        if (!tight && main && low) {
          add(x, sill - 0.048, 0.115, ww + 0.195, 0.097, 0.282, 0xbfaa8c)
          if (j === 1 && variant % 3 === 0) {
            add(x, sill + 0.024, 0.25, ww * 0.796, 0.215, 0.35, 0x925139)
            for (let a = -2; a <= 2; a++) {
              add(
                x + a * ww * 0.147,
                sill + 0.184,
                0.271,
                0.246,
                0.162 + 0.088 * Math.cos(a + seed),
                0.236,
                a % 2 ? 0x476035 : 0x597340,
              )
              if (a % 2)
                add(x + a * ww * 0.148, sill + 0.232, 0.388, 0.12, 0.106, 0.122, id % 2 ? 0xc84531 : 0xe3ae5e)
            }
          }
          if (j === 0 && variant % 2)
            for (let s = -2; s <= 2; s++)
              f.panel(x + ww * s * 0.163, sill - 0.06, sill + height + 0.08, 0.131, 0.033, iron, 21)
        }
        if (
          j > 0 &&
          !tight &&
          !arcade &&
          bay >= 2.567 &&
          (variant === 2 || (kind === 'arch' && main && i % 2 === 1) || (panel && variant === 5))
        )
          aircon(f, add, x + bay * 0.315, sill + height + 0.23, 0.111)
      }
    }
  }
}
