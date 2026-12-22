import { hotelWing } from './kingPapPlan.js'

// Viewpoints used by the comparison page. Start on pavement, even if
// the original comparison was taken from the road or a parking bay.
const visits = new Map(
  Object.entries({
    Courtyard: [55.9, 23.7, 51.08, -7.53, 0.199],
    Portal: [-16, 24.4, -16, 1, 0.34],
    Sherep: [-1.927, 4.653, 0, 0, 0.122],
    Square: [-21, 3.34, -21, 29, 0.34],
    Holiday: [13, 4.77, 14, 29, 0.36],
    Glass: [36, 4.11, 29, 29, 0.33],
    Loggias: [31, 23, 35, 0, 0.25],
    Middle: [70, 23, 74, -1, 0.22],
    National: [88, 2.96, 82, 28, 0.41],
    Awnings: [57, 4.54, 57, 28, 0.461],
    Corner: [141, 2.87, 144, 27, 0.44],
    Six: [175, 1.89, 175, 27, 0.153],
    Stores: [169, 23.45, 168, -2, 0.19],
    School: [221, 21, 218, -12, 0.19],
    Gate: [215, 1.19, 218, -12, 0.25],
    Republica: [198.96, -7, 193.67, -24, 0.49],
    Eight: [216, 1.22, 218, 27, 0.25],
    Arch: [235, 1.3, 242, 27, 0.22],
    Ten: [263, -0.86, 261, 27, 0.257],
    Cafe: [255, 21.5, 259, -4, 0.24],
    Pass: [285, 21.4, 288, -5, 0.22],
    Thirteen: [319.6, 22.57, 316, -4, 0.213],
    Bay: [344.89, 22.57, 347, -4, 0.22],
    Court: [354.3, 22, 358, -4.6, 0.196],
    SAS: [375.5, 21.51, 376, -5, 0.242],
    Long: [306, -1.32, 325, 26, 0.46],
    Slab: [330, -0.895, 329, 26, 0.517],
    End: [371, -1.075, 372, 26, 0.26],
    LookingEast: [366, 21, 332, 22, 0.242],
    Melikyan: [425, 2.68, 422, 23, 0.245],
    Music: [444, 2.65, 444, 23, 0.27],
    Fifteen: [433, 19.93, 434, 1, 0.129],
    Ribbon: [451, 19, 459, 1, 0.173],
    HighRose: [468, 19.3, 454, -4, 0.723],
    Byblos: [470, 2, 470, 22, 0.36],
    Slab18: [498, 0.84, 502, 22, 0.483],
    Bay18: [530, 0.39, 528, 22, 0.28],
    Wing: [486, 19.38, 484, -3, 0.225],
    BackCourt: [505, 19.54, 508, -11, 0.127],
    WestWing: [538, 19.26, 536, -4, 0.15],
    Twenty: [548, -0.21, 555, 21, 0.49],
    Bank: [567, 19.8, 562, -3, 0.308],
    TwentyTwo: [577, 0.35, 578, 21, 0.18],
    Awning: [575, 16.96, 573, 21, 0.26],
    Arvasar: [602, 18.28, 595, -4, 0.182],
    BowTwin: [617, 17.33, 618, -5, 0.39],
    Film: [627, -1.82, 628, 20, 0.25],
    Portico: [640, -2, 639, 20, 0.125],
    InstituteEnd: [658, -3, 659, 20, 0.323],
    TwentyEight: [659, -4.48, 683, 20, 0.278],
    Bend: [676, 13.45, 674, -7, 0.419],
    Vault: [563, 0, 562.02, 21, 0.133],
    Recess: [514, 0, 511, -11, 0.224],
    Return: [659, -3.5, 626, -5, 0.187],
    Marriott: [-39, 3.54, -22, -2, 0.35],
  }),
)
export function amiryanVisit(name) {
  const [u, v, a, b, pitch] = visits.get(name) ?? visits.get('Courtyard')
  const p = hotelWing.world(u, v),
    target = hotelWing.world(a, b)
  return { ...p, yaw: Math.atan2(target.x - p.x, p.z - target.z), pitch, visit: true }
}

// The map gives Hotel National a single twelve-storey outline. The
// photographed street wall is lower. Keep the recorded height at the
// back of the parcel. The depth of the upper floor setback is estimated.
export const upperNational = {
  base: 25.54,
  ring(points) {
    const out = [],
      limit = -18.73
    for (const [i, p] of points.entries()) {
      const q = points[(i + 1) % points.length]
      if (p.z <= limit) out.push(p)
      if ((p.z < limit && q.z > limit) || (p.z > limit && q.z < limit)) {
        out.push({ x: p.x + ((q.x - p.x) * (limit - p.z)) / (q.z - p.z), z: limit })
      }
    }
    return out
  },
}

// Centre on the school gate. Coordinates are local to this frame.
export const schoolGate = 218.455
export const flowerStalls = [
  [-13.329, -2.756, 4.026, 2.698],
  [-10.537, -2.756, 1.558, 2.698],
  [-7.724, -2.756, 4.093, 2.698],
]

// Keep the projection in the collision grid too. Otherwise the chase camera
// can enter the masonry from the opposite pavement. Local V faces the street.
export const bookPiers = [-33.6, -25.7, -10, -2.1, 5.8, 13.7, 21.55, 29.43, 37.31]
export const pierWidth = 0.531,
  pierDepth = 1.056
const wall = (x, z, w, d, top, angle = 0) => ({ x, z, w: w / 2, d: d / 2, top, y: 0, angle })
const rotation = Math.atan2(26.62 - 25.57, 281.1 - 363.81)
export const amiryanWalls = [
  ...flowerStalls.map(([x, z, w, d]) => wall(schoolGate + x, z, w, d, 2.834)),
  ...[-1, 1].map((s) => wall(schoolGate + s * 9.754, -5.211, 15.82, 0.422, 1.935)),
  ...bookPiers.map((x) =>
    wall(
      322.455 + x * Math.cos(rotation) - (pierDepth / 2) * Math.sin(rotation),
      26.095 + x * Math.sin(rotation) + (pierDepth / 2) * Math.cos(rotation),
      pierWidth,
      pierDepth,
      4.63,
      rotation,
    ),
  ),
  wall(381.53, -4.196, 8.67, 0.84, 3.7),
  wall(197.96, -22.65, 4.286, 2.598, 3.315),
]
// Clear spans. The underside is represented by a low overhead deck
// for the camera and the water jet. Leave the full width open on the ground.
for (const [x, z, d, y] of [
  [244.2, 33.01, 11.62, 5.69],
  [278.26, 33.702, 14.16, 4.506],
  [289.09, -11.646, 15.52, 3.756],
  [561.992, 28.385, 14.782, 5.69],
  [544.614, 33.92, 14.9, 3.756],
])
  amiryanWalls.push({ ...wall(x, z, 5.66, d, y + 3.5), y, deck: true })
