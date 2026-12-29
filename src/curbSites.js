import { frame } from './sites.js'

// Eight footprints lost to the widened carriageways. Source centres and axes
// are from the 16 Dec 2026 extract, © OpenStreetMap contributors (ODbL).
// Each row gives the way, use, centre in metres from the projection origin,
// long-axis angle, translation along/across it, model width, depth and height.
// Keep the lane intact. The two tightest plots have shallower backs. Colours,
// fenestration, untagged heights and entrance positions are interpretations.
const plans = [
  [972572116, 'house', 748.65, 1821.67, 2.095, 0, -3.72, 9.1, 1.81, 3.79],
  [1195289075, 'garage', -899.6, -58.7, 1.85, 0.4, 1.6, 4.4, 2.2, 2.64],
  [1195289087, 'yes', -901.25, -39.55, -1.03, 0, 2.8, 6.86, 3.55, 3.21],
  [1353432483, 'garage', -1093.2, -1897.8, 2.68, -0.5, -2.2, 5.84, 3.18, 2.72],
  [1381292119, 'transportation', 851.7, -276.55, 0.89, 0, -4.4, 7.6, 2.84, 3.05],
  [1384189933, 'garage', -487.75, -2059.8, -0.498, 0.5, -4.8, 8.21, 3.54, 2.87],
  [1426460646, 'guardhouse', -932.07, 1700.7, -1.56, 0, 3, 6.49, 3.57, 3.33],
  // The actual service road carries layer=-1 beneath the garage. Preserve
  // both mouths and accommodate the game's 4.6 m lane under the same roof.
  [1511774955, 'garage', 267.47, 575.62, 1.583, 0, 0, 11.27, 6.46, 4.74],
]

export const stopId = 1381292119
export const spanId = 1511774955
// Way 1254738579 runs through the entire structure. Its two ends
// give the axis of the roof. Match the 4.6 m game road by setting
// the piers outside the carriageway on both sides.
export const gateId = 1254738580
export function serviceGate(east, south, heightAt) {
  const site = frame(east - 2843.35, south + 3427.45, Math.atan2(4.3, 4.1))
  const width = 6, depth = 5.96, clearance = 3.74
  const pts = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => site.world(x * width / 2, z * depth / 2))
  const level = Math.max(...pts.map(p => heightAt(p.x, p.z)))
  const walls = []
  for (const x of [-2.47, 2.47]) for (const z of [-2.8, 2.8]) {
    const p = site.world(x, z)
    walls.push({ x, z, w: 0.15, d: 0.12, y: heightAt(p.x, p.z) - 0.12, top: level + clearance })
  }
  return { site, level, width, depth, walls, clearance, pts }
}

export function curbSites(east, south, heightAt) {
  return plans.map(([id, use, x, z, heading, along, across, width, depth, h]) => {
    const source = frame(east + x, south + z, heading)
    const center = source.world(along, across)
    const site = frame(center.x, center.z, heading + (across > 0 ? Math.PI : 0))
    const w = width / 2,
      d = depth / 2
    const pts = [site.world(-w, d), site.world(w, d), site.world(w, -d), site.world(-w, -d)]
    const level = heightAt(center.x, center.z)
    const walls = []
    function wall(x, z, width, depth, height) {
      walls.push({ x, z, w: width / 2, d: depth / 2, y: level, top: level + height })
    }
    const profile = {
      use,
      en: '',
      hy: '',
      number: '',
      sign: 1,
      front: 0,
      pin: 0,
      floors: use === 'guardhouse' ? 1 : 0,
      measured: 0,
      estimate: 0,
      material: id === 1384189933 ? 'metal' : '',
      roof: use === 'guardhouse' ? 'flat' : '',
    }
    if (use === 'house') {
      const entry = site.world(-2.9, d)
      // Look diagonally along this narrow pavement. A normal frontal
      // approach would drop the visitor in a lane on Charents.
      const look = site.world(-0.35, d + 0.58)
      profile.curbVisit = { ...look, yaw: site.angle - Math.atan2(2.55, 0.58), pitch: 0.16, visit: true }
      Object.assign(profile, {
        en: 'Charents Street',
        hy: 'Չարենցի փողոց',
        number: '155',
        door: { ...entry, nx: -Math.sin(site.angle), nz: Math.cos(site.angle) },
      })
    }
    let clearance
    if (id === stopId) {
      clearance = 2.62
      wall(0, -1.06, 7.14, 0.14, clearance)
      wall(-3.5, -0.35, 0.14, 1.49, clearance)
      wall(3.5, -0.35, 0.14, 1.49, clearance)
      wall(-0.16, -0.66, 4.1, 0.54, 0.93)
      wall(3.98, 0.31, 0.44, 0.44, 0.94)
    } else if (id === spanId) {
      clearance = 3.74
      for (const side of [-1, 1]) wall(0.38, side * 3.04, 8.8, 0.3, clearance)
    } else wall(0, 0, width, depth, h)
    const curb = { site, level, width, depth, walls, clearance, lit: id === stopId }
    return { id, h, pts, profile, type: 'block', custom: true, curb }
  })
}

// Use the existing scenery batch. Keep the roof and windows level above the
// sloping pavement and extend the foundations down to the street.
export function curbDetails(b, list, heightAt, sign, glass, masonry) {
  const { id, h, profile, curb } = b
  const { site, level, width: W, depth: D, walls, clearance } = curb
  const d = D / 2,
    w = W / 2
  const iron = 0x333638,
    lintel = 0xe2c9af,
    slate = 0x50595b,
    brass = 0xc29859
  function add(u, y, v, width, height, depth, color, roll = 0, batch = list) {
    const p = site.world(u, v)
    batch.push([p.x, level + y - heightAt(p.x, p.z), p.z, width, height, depth, -site.angle, color, roll])
  }
  function stone(u, y, v, width, height, depth, color) {
    add(u, y, v, width, height, depth, color, 0, masonry)
  }
  function pane(x, y, v, width, height) {
    add(x, y, v, width, height, 0.087, iron)
    add(x, y, v + 0.052, width - 0.12, height - 0.12, 0.04, 0x273644)
    if (profile.use !== 'guardhouse') {
      // Parted curtains, set behind the grille.
      for (const side of [-1, 1])
        for (let k = 0; k < 4; k++)
          add(
            x + side * (width / 2 - 0.106 - k * 0.058),
            y - height * 0.16,
            v + 0.076,
            0.057,
            height * 0.57,
            0.016,
            [0x645851, 0x877e73, 0x716355, 0x918474][k],
          )
    }
    add(x, y + height * 0.31, v + 0.079, width - 0.15, height * 0.25, 0.019, 0x51616b)
    add(x, y + height * 0.17, v + 0.091, width, 0.052, 0.056, iron)
    add(x, y - height * 0.16, v + 0.091, 0.044, height * 0.66, 0.056, iron)
    add(x, y - height / 2, v + 0.05, width + 0.17, 0.095, 0.22, lintel)
  }
  if (id === stopId) {
    // The mapped bench, waste bin, roof and light share one stop. Leave
    // an opening beside the bench on both sides and keep the front open.
    const metal = 0x2d4249,
      oak = 0xa56637
    add(0, 2.79, 0, W, 0.21, D, metal)
    add(0, 2.948, 0, W - 0.18, 0.11, D - 0.16, slate)
    add(0, 2.653, 0, 6.58, 0.061, 0.14, 0xffefcf)
    for (const u of [-3.5, -2.28, 0, 2.28, 3.5]) add(u, 1.13, -1.06, 0.087, 3.11, 0.122, metal)
    for (const y of [0.24, 1.04, 2.57]) add(0, y, -1.06, 7.04, 0.054, 0.11, metal)
    glass(0, 1.43, -1.06, 6.98, 2.32, 0)
    for (const s of [-1, 1]) {
      add(s * 3.5, 1.13, 0.36, 0.08, 3.11, 0.108, metal)
      for (const y of [0.24, 1.04, 2.57]) add(s * 3.5, y, -0.35, 0.08, 0.059, 1.42, metal)
      glass(s * 3.5, 1.43, -0.35, 1.41, 2.32, Math.PI / 2)
      add(s * 1.77 - 0.16, 0.17, -0.66, 0.097, 0.63, 0.4, metal)
      add(s * 1.87, 2.64, 0.13, 0.09, 0.106, 2.48, metal)
    }
    for (let k = 0; k < 4; k++) {
      add(-0.16, 0.48, -0.85 + k * 0.132, 4.1, 0.069, 0.116, oak)
      add(-0.16, 0.615 + k * 0.108, -0.91, 4.1, 0.085, 0.067, oak)
    }
    for (const x of [-2.2, -0.16, 1.88]) add(x, 0.608, -0.68, 0.045, 0.063, 0.54, metal)
    const bin = walls[4]
    const p = site.world(bin.x, bin.z)
    const base = heightAt(p.x, p.z) - level
    add(bin.x, base + 0.42, bin.z, 0.43, 0.84, 0.43, metal)
    add(bin.x, base + 0.86, bin.z, 0.46, 0.067, 0.46, slate)
    add(bin.x, base + 0.9, bin.z, 0.33, 0.026, 0.33, 0x131815)
    add(0, 2.79, d, 4.36, 0.455, 0.095, metal)
    sign('Բժշկական համալսարան', 0, 2.79, d + 0.055, 4.26, 0.41, '#203947')
    add(2.88, 1.48, -0.95, 1.08, 1.96, 0.105, metal)
    sign('ԵՐԵՎԱՆ', 2.88, 2.23, -0.887, 0.94, 0.23, '#26669c')
    add(2.88, 1.38, -0.89, 0.94, 1.41, 0.06, 0xe2ded1)
    for (let k = 0; k < 8; k++) {
      add(2.61, 1.94 - k * 0.154, -0.844, 0.17, 0.089, 0.025, [0x27547b, 0x984337, 0x3f6757][k % 3])
      add(3, 1.94 - k * 0.154, -0.844, 0.46, 0.025, 0.025, slate)
    }
    return
  }
  if (id === gateId) {
    for (const p of walls) {
      const height = p.top - p.y
      stone(p.x, clearance - height / 2, p.z, p.w * 2, height, p.d * 2, 0xb6a397)
      add(p.x, 0.42, p.z, p.w * 2 + 0.04, 1.1, p.d * 2 + 0.04, slate)
    }
    stone(0, (h + clearance) / 2, 0, W, h - clearance, D, 0xafa49c)
    add(0, h - 0.09, 0, W + 0.08, 0.18, D + 0.08, slate)
    for (const u of [-2.47, 2.47]) {
      add(u, clearance - 0.04, 0, 0.3, 0.08, D, iron)
      add(u, clearance - 0.09, 0, 0.13, 0.025, 1.4, 0xffe9bc)
    }
    return
  }
  if (id === spanId) {
    for (const side of walls) {
      stone(side.x, clearance / 2, side.z, side.w * 2, clearance, side.d * 2, 0x968c84)
      for (const u of [-3.9, -1.2, 1.5, 4.66]) add(u, 1.84, side.z, 0.23, 3.68, 0.35, 0xb8afa2)
      add(side.x, 0.39, side.z, side.w * 2, 0.78, 0.33, slate)
    }
    stone(0, (h + clearance) / 2, 0, W, h - clearance, D, 0x988780)
    add(0, h - 0.11, 0, W + 0.09, 0.22, D + 0.09, slate)
    for (const u of [-4.08, 0.1, 4.28]) {
      add(u, clearance - 0.015, 0, 0.32, 0.051, 5.88, iron)
      add(u, clearance - 0.048, 0, 0.14, 0.03, 1.65, 0xffe9bc)
    }
    return
  }

  const garage = profile.use === 'garage'
  const house = profile.use === 'house'
  const booth = profile.use === 'guardhouse'
  const wall = garage
    ? id === 1384189933
      ? 0x637574
      : 0x8c8179
    : booth
      ? 0xe2d4c7
      : house
        ? 0xe69f8d
        : 0xb69c92
  const shell = profile.material === 'metal' ? add : stone
  shell(0, h / 2 - 0.34, 0, W, h + 0.32, D, wall)
  stone(0, 0.01, 0, W + 0.04, 0.78, D + 0.04, 0x745f60)
  add(0, h - 0.146, 0, W + 0.12, 0.125, D + 0.16, slate)
  add(0, h - 0.058, 0, W + 0.24, 0.086, D + 0.26, garage ? 0x545356 : 0x76655e)
  if (garage) {
    const color = id === 1384189933 ? 0x4c6968 : id === 1353432483 ? 0x596678 : 0x753f32
    const center = id === 1384189933 ? -1.46 : -0.4
    const top = h - 0.36
    add(center, top / 2, d, 3.37, top, 0.11, iron)
    for (const side of [-1, 1]) {
      const u = center + side * 0.819
      add(u, top / 2, d + 0.071, 1.609, top - 0.11, 0.063, color)
      for (let k = -4; k <= 4; k++)
        add(u + 0.173 * k, top / 2, d + 0.109, 0.027, top - 0.18, 0.025, color - 0x131010)
      for (const y of [0.35, top - 0.35]) add(center + side * 1.594, y, d + 0.112, 0.16, 0.084, 0.05, iron)
      for (const y of [0.19, top - 0.19]) add(u, y, d + 0.126, 1.57, 0.057, 0.049, color - 0x0a0d0e)
      add(center + side * 0.092, 0.97, d + 0.148, 0.057, 0.26, 0.066, iron)
    }
    for (let k = 0; k < 4; k++) add(w - 0.57, top - 0.15 - k * 0.088, d + 0.055, 0.56, 0.036, 0.05, iron)
    if (profile.material === 'metal') {
      for (let i = 0; i < 22; i++) add(0.32 + i * 0.173, top / 2, d + 0.011, 0.037, top, 0.038, 0x455855)
      for (let i = 0; i < 12; i++) add(0, h - 0.01, (i - 5.5) * 0.29, W, 0.053, 0.039, slate)
    }
    return
  }
  const door = house ? -2.9 : -1.98
  add(door, 1.27, d, 1.4, 2.55, 0.118, iron)
  add(door, 1.2, d + 0.083, 1.2, 2.36, 0.082, booth ? slate : 0x4a3935)
  for (const s of [-1, 1]) {
    add(door + s * 0.27, 0.56, d + 0.138, 0.414, 0.81, 0.061, booth ? iron : 0x594338)
    add(door + s * 0.27, 0.56, d + 0.174, 0.339, 0.72, 0.026, booth ? slate : 0x3f2e29)
  }
  add(door, 1.77, d + 0.135, 1.014, 0.84, 0.034, 0x31414c)
  for (let i = -2; i <= 2; i++) add(door + i * 0.18, 1.77, d + 0.17, 0.022, 0.83, 0.043, iron)
  add(door + 0.47, 1.073, d + 0.155, 0.073, 0.27, 0.072, brass)
  if (booth) {
    for (const u of [-0.42, 0.89, 2.2]) pane(u, 1.73, d + 0.046, 1.3, 1.48)
    for (const s of [-1, 1]) {
      add(s * w, 1.74, 0, 0.055, 1.48, 2.88, iron)
      for (const z of [-0.69, 0.69]) add(s * (w + 0.04), 1.74, z, 0.047, 1.36, 1.31, 0x344751)
    }
    add(0, h - 0.37, 0, W + 0.52, 0.19, D + 0.61, lintel)
  } else {
    const windows = house ? [-0.67, 1.29, 3.16] : [0.38, 2.1]
    for (const u of windows) {
      add(u, 1.66, d, 1.55, 2.14, 0.091, house ? 0xd3a88b : 0xab988d)
      pane(u, 1.67, d + 0.07, 1.28, 1.89)
      for (let i = -2; i <= 2; i++) add(u + 0.202 * i, 1.33, d + 0.196, 0.026, 1.12, 0.038, iron)
      add(u, 1.87, d + 0.195, 1.31, 0.035, 0.044, iron)
    }
    for (const y of [h - 0.39, h - 0.64]) add(0, y, d + 0.05, W, 0.104, 0.102, lintel)
    add(door, 2.69, d + 0.21, 1.79, 0.119, 0.48, slate)
    add(w - 0.186, h * 0.44, d + 0.104, 0.086, h * 0.91, 0.086, slate)
    if (house) {
      for (const x of [-4.38, 4.17])
        for (let i = 0; i < 8; i++) stone(x, 0.561 + i * 0.356, d + 0.019, 0.32, 0.344, 0.118, 0xe3b798)
      add(2.28, 2.99, d + 0.065, 4.19, 0.022, 0.13, iron)
      add(1.87, 3.01, d + 0.223, 0.53, 0.115, 0.42, slate)
      add(1.87, 2.948, d + 0.31, 0.42, 0.043, 0.18, 0xffeed9)
    }
    if (house) sign('155', -1.91, 2.13, d + 0.094, 0.48, 0.312, '#203450')
  }
}
