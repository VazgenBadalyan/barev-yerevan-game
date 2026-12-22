import { box, cyl, decal, label, orb, PI, shade } from './engine.js'
import { vineCourt } from './vineCourtPlan.js'
import { vineYardDetails } from './vineCourtDetails.js'
import { elevation } from './elevation.js'
import { vineLeaves } from './marketDetails.js'
import { schoolPorch, columns, vines, fence } from './rustaveliPlan.js'

const limestone = 0xe2cda8,
  blue = 0x34626e,
  iron = 0x453932,
  wood = 0x68432f
function schoolEntrance() {
  const span = 9.18
  for (const x of columns) {
    box(0x746050, x, 0.226, 2.08, 0.722, 0.544, 0.719)
    box(limestone, x, 2.038, 2.08, 0.443, 3.262, 0.472)
    for (const [y, w, h] of [
      [0.521, 0.656, 0.168],
      [0.663, 0.563, 0.092],
      [3.359, 0.53, 0.138],
      [3.497, 0.614, 0.128],
      [3.586, 0.688, 0.092],
    ])
      box(limestone, x, y, 2.08, w, h, w)
    for (let j = -1; j <= 1; j++) box(0xb5a287, x + j * 0.1, 2, 2.322, 0.032, 2.51, 0.013)
    box(limestone, x, 1.937, 0.159, 0.59, 3.81, 0.327)
  }
  box(0x857369, 0, 3.678, 1.238, span, 0.243, 2.651)
  box(limestone, 0, 3.889, 1.21, span - 0.14, 0.261, 2.731)
  box(0x715f51, 0, 4.079, 1.21, span + 0.06, 0.131, 2.847)
  for (const s of [-1, 1]) {
    box(0xb5a284, 3.029 * s, 4.359, 2.379, 3.01, 0.521, 0.306)
    for (let i = 0; i < 11; i++) {
      const x = s * (1.762 + i * 0.253)
      box(limestone, x, 4.363, 2.552, 0.126, 0.326, 0.068, null, 0, 0, 0.61)
      box(limestone, x + 0.077 * s, 4.363, 2.562, 0.126, 0.326, 0.061, null, 0, 0, -0.61)
    }
    box(limestone, 3.029 * s, 4.656, 2.379, 3.069, 0.082, 0.455)
    box(iron, 3 * s, 1.526, 0.111, 0.62, 0.771, 0.169)
    decal(label(s < 0 ? '№ 23' : '17', '#174966', '#fff4d8', 1.4), 3 * s, 1.526, 0.204, 0.596, 0.51)
  }
  decal(label('ՇՈԹԱ ՌՈՒՍԹԱՎԵԼՈՒ ԱՆՎԱՆ Հ. 23 ԴՊՐՈՑ', '#634c3e', '#fff0cf', 12), 0, 3.887, 2.59, 5.112, 0.287)
  shade(0, 0.144, 1.32, 9.3, 3.23)
  for (let i = 0; i <= 4; i++) {
    const x = 8 + i * 2.19

    const z = fence.z
    const p = schoolPorch.world(x, z)
    const y = elevation(p.x, p.z) - elevation(schoolPorch.origin.x, schoolPorch.origin.z)
    box(0x52614a, x, y + 0.48, z, 0.061, 1.11, 0.061)
    for (let j = 0; j < 11; j++) {
      const u = x + 0.199 * j
      box(0x5a6447, u, y + 0.475, z, 0.027, 0.903, 0.026)
    }
    for (const v of [0.12, 0.94]) box(0x52614a, x + 1.095, y + v, z, 2.216, 0.048, 0.054)
  }
}

function arbor(leaves, site, w, h, index) {
  const half = w / 2
  function level(x) {
    const p = site.world(x, 0.21)
    return elevation(p.x, p.z) - elevation(site.origin.x, site.origin.z)
  }
  const reach = index === 0 ? 2.87 : 1.05
  // Heavy vine on one corner, thin arms trained on an old metal frame.
  const foot = -half + 0.21,
    base = level(foot),
    height = h - base
  cyl(wood, foot, base + height * 0.31, 0.25, 0.073, height * 0.72, 0, 0, -0.104)
  cyl(wood, foot + 0.25, h - height * 0.18, 0.271, 0.062, height * 0.48, 0, 0, -0.32)
  const n = Math.ceil(w / 1.3)
  for (let i = 0; i <= n; i++) {
    const x = w * (i / n - 0.5)
    box(iron, x, h, reach / 2, 0.044, 0.058, reach)
    box(iron, x, h - 0.235, 0.425, 0.05, 0.051, 0.836, null, -0.631)
  }
  for (const z of [0.34, reach]) box(iron, 0, h, z, w, 0.055, 0.048)
  for (let j = 0; j < w * 3.48; j++) {
    const x = -half + j * 0.29,
      z = reach * 0.52 + Math.sin(j * 1.86) * reach * 0.428,
      y = h + 0.112 + Math.sin(j * 4.63) * 0.088
    decal(leaves, x, y, z, 1.35, 1.17, j * 0.882, -PI / 2 + Math.sin(j * 2.456) * 0.444)
    if (index === 0)
      decal(leaves, x, y + 0.082, reach * 0.96 - z, 1.34, 1.411, j * 0.737, -PI / 2 + Math.cos(j) * 0.56)
    if (j % 2 === 0)
      decal(
        leaves,
        x,
        y - 0.134,
        reach + 0.012,
        1.01,
        0.61 + 0.36 * Math.cos(j * 0.78),
        0.36 * Math.sin(j),
        0.02,
      )
    if (j % 5 !== 2) continue
    const X = x - 0.19,
      Z = reach * 0.932,
      ripe = j % 3 === 1
    cyl(0x76512a, X, h - 0.125, Z, 0.014, 0.303)
    for (let b = 0; b < 12; b++) {
      const r = 0.068 * (1 - b / 15)
      orb(
        ripe ? 0x513257 : 0xabc24a,
        X + r * Math.cos(b * 2.4),
        h - 0.229 - b * 0.021,
        Z + r * Math.sin(b * 2.4),
        0.077,
        0.091,
        0.079,
      )
    }
  }
  for (let i = 0; i < 6; i++)
    decal(
      leaves,
      foot + 0.512 * Math.sin(i) + 0.27,
      h - 0.298 * i,
      0.388,
      0.954 - i * 0.085,
      0.707,
      0.083,
      0.017,
    )
  if (index !== 0) return
  // Pegged linen and a patterned red runner above the entrance to the passage.
  box(iron, 0, 3.866, 2.92, w + 0.66, 0.019, 0.018, null, 0, 0, 0.027)
  for (const [x, col, width, len] of [
    [-5.82, 0xf4ecdb, 0.76, 0.82],
    [-4.91, 0x5599b1, 0.81, 0.756],
    [-3.89, 0xf8f5ed, 0.9, 0.617],
    [2.58, 0x9b332c, 1.105, 1.45],
    [4.06, 0xf4e5bd, 1.43, 1.145],
  ]) {
    const y = 3.866 + 0.027 * x
    box(col, x, y - len / 2, 2.932, width, len, 0.029, null, 0.072, 0, 0.027)
    for (const s of [-1, 1]) {
      box(wood, x + width * s * 0.408, y + 0.011 * s, 2.967, 0.041, 0.126, 0.052)
      if (x === 2.58) {
        box(0xe0a456, x + s * 0.44, y - 0.714, 2.965, 0.047, 1.389, 0.031)
        for (const dy of [0.128, 1.294]) box(0xe0a456, x, y - dy, 2.965, 0.934, 0.055, 0.031)
      }
    }
    if (x === 2.58)
      for (const dy of [0.43, 0.745, 1.06]) {
        box(0xf2d293, x, y - dy, 2.963, 0.226, 0.226, 0.02, null, 0, 0, PI / 4)
        box(0x2e5564, x, y - dy, 2.99, 0.133, 0.133, 0.029, null, 0, 0, PI / 4)
      }
  }
}
export function rustaveliDetails(build) {
  const leaf = vineLeaves()
  return [
    build(vineCourt, 'Կոնդի խաղողի բակ', () => vineYardDetails(leaf)),
    build(schoolPorch, 'Դպրոց 23', schoolEntrance),
    ...vines.map(([site, w, h], i) => build(site, 'Կոնդ · խաղողի որթ', () => arbor(leaf, site, w, h, i))),
  ]
}
