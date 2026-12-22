// The second lane behind Tumanyan 35. Each run is ordered left to right
// looking at the wall from the church yard. See TUMANYAN.md for the views.
import { wall, curtain, topRail } from './assemblyFronts.js'
import { band, ledge, casement, sides, row, iron } from './amiryanStone.js'
import { ac, dish } from './amiryanWest.js'

const chalk = 0xe1dbce,
  clay = 0xb78a75,
  lead = 0x615858,
  rust = 0x894d36,
  umber = 0x654c3c
const cream = 0xe3c4aa,
  putty = 0xd1b5a5,
  slate = 0x596265

function drain(f, x, h, z = 0.23) {
  ledge(f, x, h / 2, z, 0.114, h, 0.122, rust)
  band(f, x + 0.021, h / 2, z + 0.018, 0.032, h, 0xc3876a)
  for (let y = 0.61; y < h - 0.1; y += 2.164) band(f, x, y, z + 0.033, 0.157, 0.082, lead)
  ledge(f, x, 0.36, z + 0.159, 0.165, 0.221, 0.19, umber)
}

function security(f, x, y, w, h, z, paint = iron) {
  for (const t of [0.07, 0.33, 0.94]) band(f, x, y + t * h, z + 0.012, w + 0.052, 0.042, paint)
  row(Math.floor(w / 0.17), w, (u) => band(f, u, y + h / 2, z, 0.034, h, paint), x)
}

function pipeRun(f, w, y, z) {
  for (const u of [0.0, 0.179]) ledge(f, 0, y + u, z, w, 0.068, 0.075, umber)
  row(Math.ceil(w / 3.41), w, (x) => ledge(f, x, y + 0.091, z + 0.028, 0.051, 0.346, z + 0.018, lead))
}

// One bay per apartment. The open balconies retain a set-back pair of
// doors. Converted balconies have a solid apron and a run of metal frames.
function balcony(f, x, base, span, step, style, variant) {
  const depth = variant % 3 === 0 ? 0.936 : 1.066
  const sill = base + 0.975,
    timber = style === 't',
    tint = timber ? 0xaa8360 : style === 's' ? 0xb3aaa0 : chalk
  ledge(f, x, base, depth + 0.113, span + 0.068, 0.185, depth + 0.113, 0xab9080, 1)
  if (style === 'o') {
    f.panel(x, base + 0.08, base + step - 0.08, 0.074, span, 0x383030, 21)
    curtain(f, x, base + 0.143, span * 0.7, step - 0.62, 0.19, 3, 0x938374, umber)
    topRail(f, x, base + 0.071, depth + 0.05, span - 0.12, variant % 2 ? umber : slate)
    for (const s of sides)
      ledge(f, x + (s * (span - 0.155)) / 2, base + step / 2, depth, 0.153, step - 0.12, depth, clay, 1)
    return
  }
  ledge(f, x, (sill + base) / 2, depth, span, 0.963, depth, tint, timber ? 21 : 1)
  ledge(f, x, base + step - 0.232, depth, span, 0.331, depth, tint)
  for (const s of sides)
    ledge(f, x + (s * (span - 0.168)) / 2, base + step / 2, depth, 0.174, step - 0.12, depth, tint)
  const n = Math.round(span / (timber ? 0.7 : 0.891))
  curtain(
    f,
    x,
    sill,
    span - 0.314,
    step - 1.279,
    depth + 0.031,
    n,
    variant % 2 ? 0x969ba5 : 0x9b9293,
    timber ? umber : tint,
  )
  if (style === 's' || timber)
    row(
      n,
      span - 0.168,
      (u) => band(f, u, base + 0.51, depth + 0.014, 0.032, 0.812, timber ? umber : lead),
      x,
    )
  if (variant % 4 === 1)
    band(f, x - 0.12 * span, base + step - 0.432, depth + 0.162, 0.35 * span, 0.24, 0xb69c83)
}

function baseWall(f, w) {
  f.panel(0, -0.12, 2.83, 0.061, w, 0x928078, 27.2)
  ledge(f, 0, 0.339, 0.14, w, 0.66, 0.14, 0x665e59, 27.19)
  ledge(f, 0, 2.797, 0.205, w, 0.152, 0.205, putty, 1)
  pipeRun(f, w, 2.43, 0.26)
}

function entry(f, x, color) {
  ledge(f, x, 1.15, 0.159, 1.935, 2.3, 0.152, 0x473e37)
  for (const s of sides) {
    const u = x + 0.434 * s
    band(f, u, 1.1, 0.187, 0.841, 2.115, color)
    f.panel(u, 1.06, 1.965, 0.212, 0.687, 0x687079, 8)
    security(f, u, 1.056, 0.682, 0.921, 0.239, lead)
    band(f, u - 0.326 * s, 0.96, 0.279, 0.071, 0.335, chalk)
  }
  ledge(f, x, 0.073, 0.668, 2.391, 0.149, 0.665, lead)
  ledge(f, x, 2.353, 0.945, 2.581, 0.125, 0.941, slate)
  ledge(f, x, 2.328, 0.968, 2.602, 0.052, 0.096, putty)
}

function longHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xb7a49f, 1)
  baseWall(f, w)
  // The northeast return is tucked in beside 35B.
  if (k === 2) {
    for (let j = 0; j < 9; j++) casement(f, w * 0.251, 3.968 + j * 3.31, 1.29, 1.728, 0.129, j, chalk)
    drain(f, w * 0.453, h)
    return
  }
  const step = (h - 3.324) / 9
  let start = -w / 2
  for (const [i, part] of ['swtowwswo', 'ostwtwoow', 'wotwsotww', 'otsowwwsw'].entries()) {
    const span = w * [0.194, 0.181, 0.182, 0.187][i]
    const x = start + span / 2
    for (let j = 0; j < 9; j++) {
      const y = 3.01 + step * j
      balcony(f, x, y, span - 0.149, step, part[j], j + 3 * i)
      if ((j * 3 + i) % 8 === 4) ac(f, x + span * 0.315, y + 0.536, 1.452)
      if ((j + 5 * i) % 13 === 0) dish(f, x - span * 0.299, y + 0.877, 1.245)
    }
    if (i === 1 || i === 3) entry(f, x, i === 1 ? 0x365457 : 0x495567)
    else
      for (const s of sides) {
        const u = x + s * 1.145
        casement(f, u, 1.11, 1.57, 0.962, 0.153, i, slate)
        security(f, u, 1.06, 1.62, 1.089, 0.25)
      }
    ledge(f, x, h - 0.32, 1.301, span + 0.02, 0.219, 1.301, putty, 1)
    start += span
    if (i === 3) continue
    const width = w * [0.069, 0.126, 0.061][i],
      cx = start + width / 2
    ledge(f, cx, h / 2, 0.203, width, h - 0.182, 0.209, i === 1 ? 0x9a7664 : 0xb58570, 1)
    if (i === 1)
      for (let j = 0; j < 9; j++) {
        const lo = 2.916 + step * j
        curtain(f, cx, lo, width * 0.557, 1.773, 0.293, 2, 0x65707b, lead)
        ledge(f, cx, lo + 2.014, 0.39, width, 0.13, 0.225, clay)
      }
    drain(f, start + 0.275, h - 0.174, 0.322)
    start += width
  }
}

// The five-storey block. The slight change of wall colour and the
// off-centre drain divide the narrower stair windows from the flats.
function roseHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xc09482, 1)
  ledge(f, 0, 0.543, 0.142, w, 1.123, 0.131, 0x927869, 27.16)
  ledge(f, 0, 1.084, 0.215, w, 0.134, 0.227, cream)
  const step = (h - 1.437) / 5
  const xs = k === 0 ? [-0.411, -0.266, 0.082, 0.374] : [-0.381, -0.106, 0.121, 0.395]
  for (const [i, frac] of xs.entries()) {
    const x = w * frac,
      block = k === 0 ? i === 1 || i === 3 : i === 0
    for (let j = 0; j < 5; j++) {
      const y = 1.012 + j * step
      if (j === 0 && i === (k === 0 ? 2 : 1)) {
        entry(f, x, k === 0 ? 0x476763 : slate)
        curtain(f, x, 2.685, 1.62, 0.682, 0.139, 3, 0x70737b, slate)
      } else if (block && j > 0) {
        balcony(f, x, y, i === 1 ? 3.187 : 4.071, step, (i === 1 ? ' osto' : ' owtt')[j], i + j)
        if (i === 3 && j === 2) dish(f, x + 1.196, y + 1.14, 1.256)
      } else {
        const sy = y + (i === 2 && k === 0 ? -0.261 : 0.415)
        casement(f, x, sy, i === 2 ? 1.491 : 1.68, 1.804, 0.138, i + j, j === 3 ? umber : chalk)
        if (j === 0) security(f, x, sy - 0.041, 1.806, 1.911, 0.218, umber)
        if ((i * 5 + j) % 7 === 4) ac(f, x, sy - 0.364)
      }
    }
  }
  if (!k) for (let j = 0; j < 5; j++) casement(f, w * 0.208, 1.427 + j * step, 1.53, 1.805, 0.138, j, chalk)
  const seam = w * (k === 0 ? -0.089 : -0.204)
  ledge(f, seam, h / 2, 0.233, 0.279, h - 0.201, 0.215, 0xa77662, 1)
  drain(f, seam - 0.211, h - 0.163, 0.278)
  ledge(f, 0, h - 0.236, 0.47, w + 0.09, 0.22, 0.471, putty, 1)
  ledge(f, 0, h - 0.077, 0.526, w + 0.174, 0.079, 0.527, lead)
}

// The short house to the left of 35B. The green recess faces the fork.
// The side elevations in the tight gap are estimates.
function gardenHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xab8070, 1)
  ledge(f, 0, 0.403, 0.102, w, 0.825, 0.102, 0x857870, 27.11)
  if (k === 3) {
    for (let j = 0; j < 2; j++) {
      row(2, w - 0.966, (u, i) => {
        casement(f, u, 1.17 + 3.29 * j, 1.425, 1.858, 0.152, i + j, cream)
        if (!j) security(f, u, 1.1, 1.604, 1.995, 0.257)
      })
    }
    ledge(f, -0.773, 8.831, 0.151, 3.76, 2.145, 0.131, 0x5f816f)
    curtain(f, -0.504, 7.91, 2.914, 1.811, 0.223, 3, 0x5f7273, 0x4a5747)
    topRail(f, -0.614, 7.715, 0.386, 3.184, 0x353934)
    ac(f, 1.898, 6.594)
  } else {
    row(4, w - 1.648, (u, i) => {
      for (let j = 0; j < 3; j++) casement(f, u, 1.222 + 3.24 * j, 1.542, 1.784, 0.139, i + j, cream)
    })
  }
  drain(f, -w / 2 + 0.159, h - 0.19)
}

// Small grey house between the church and the utility yard.
function greyHouse(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xaaa39b, 27.14)
  ledge(f, 0, 0.329, 0.152, w, 0.662, 0.149, slate, 27.16)
  const side = k === 1
  const upper = h - 2.648
  row(side ? 2 : 3, w - 0.784, (x, i) => {
    if (side || i === 2) {
      casement(f, x, 1.094, 1.049, 1.842, 0.14, i, umber)
      security(f, x, 1.059, 1.19, 1.92, 0.224)
    }
    casement(f, x, 4.469, 1.196, 1.932, 0.14, i + 3, umber, 0x737478)
    security(f, x, 4.456, 1.206, 1.995, 0.24, umber)
    if (side || i !== 1) casement(f, x, upper + 0.211, 1.121, 1.708, 0.139, i, lead)
  })
  if (!side) {
    ledge(f, 0, upper + 1.164, 0.107, 2.651, 2.31, 0.07, 0x463c35)
    topRail(f, 0, upper, 0.266, 2.736, 0x847662)
    // White enamel seven on a blue field above the side entry.
    ledge(f, -1.67, 2.828, 0.125, 0.54, 0.396, 0.11, 0x254173)
    band(f, -1.67, 2.929, 0.143, 0.141, 0.032, chalk)
    f.quad(
      [
        [-1.634, 2.922, 0.143],
        [-1.596, 2.922, 0.143],
        [-1.699, 2.715, 0.143],
        [-1.738, 2.715, 0.143],
      ],
      21,
      chalk,
    )
    ledge(f, -2.341, 1.189, 0.133, 3.704, 2.368, 0.114, lead)
    for (const s of sides) {
      const x = -2.341 + s * 0.851
      ledge(f, x, 1.148, 0.182, 1.663, 2.281, 0.066, 0x404f61)
      band(f, x - 0.681 * s, 1.25, 0.21, 0.047, 0.309, iron)
    }
    ledge(f, 0.249, 1.209, 0.159, 1.105, 2.431, 0.091, 0x535a62)
    for (const x of [-0.174, 0.668]) band(f, x, 1.207, 0.182, 0.075, 2.394, 0x38414b)
    ledge(f, -1.631, 2.44, 0.722, 5.245, 0.094, 0.716, slate)
    row(34, 5.221, (x) => ledge(f, x, 2.501, 0.72, 0.034, 0.046, 0.703, 0x929594), -1.631)
  }
  pipeRun(f, w, 3.15, 0.228)
  ledge(f, 0, h - 0.102, 0.411, w + 0.14, 0.11, 0.413, 0x45403c)
}

export function laneStudy({ id }, k) {
  if (id === 217630848 && (k === 2 || k === 3)) return longHouse
  if (id === 412858069 && (k === 0 || k === 1)) return roseHouse
  if (id === 412858072 && (k === 3 || k === 4)) return gardenHouse
  if (id === 694821957 && (k === 1 || k === 2)) return greyHouse
}
