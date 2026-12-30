// The end wall of Marshal Baghramyan: white plaster like a crumpled cloth. Long folds are
// drawn from the sides and from above to the middle, where the head stands, and in them
// lie faint figures. After V. Petrosyan, 1981, by hand after photographs.
// 1 unit = 5.42 mm; the middle of the wall is x 0, its foot y 0, up is negative.
import { Clay, smooth } from './clay.mjs'

const { sin, cos, PI, atan2, hypot, floor, max, min, sqrt, abs } = Math
export const size = { x: -490, y: -890, w: 980, h: 900, metre: 0.00542 }

let seed = 7
const roll = () => {
  const v = sin(++seed * 91.7) * 43758.5
  return v - floor(v)
}
// From the photograph's own places to mine.
const at = (x, y) => [x - 795, y - 985]

// Which way the folds run at a place of the photograph. Every rule has its own patch; the
// patches melt into each other. As double angles, because a fold has no front and back.
function flow(x, y) {
  let c = 0, s = 0
  const add = (w, a) => ((c += w * cos(2 * a)), (s += w * sin(2 * a)))
  const patch = (px, py, rx, ry) => Math.exp(-(((x - px) / rx) ** 2) - ((y - py) / ry) ** 2)
  // Above: around the middle, like a sky.
  add(patch(800, 170, 420, 150), atan2(x - 800, -(y - 1080)))
  // From the winged figure on the right the folds fall to the left.
  add(1.5 * patch(960, 340, 120, 80), 2.0)
  add(1.2 * patch(1130, 370, 110, 90), 0.75)
  // Left and right of the head they lie.
  add(patch(560, 480, 260, 110), 0.12 * sin(x / 60))
  add(patch(1050, 490, 260, 100), 0.26 + 0.1 * sin(x / 50))
  // Left below: held in one point, thrown to the right, flat at the end.
  const fan = atan2(y - 560, x - 440), far = smooth(150, 380, hypot(x - 440, y - 560))
  add(2.2 * patch(590, 790, 190, 190), fan * (1 - 0.72 * far))
  add(1.4 * patch(400, 800, 70, 200), 1.4)
  // Right below they cross before the bodies, and hang straight at the rim.
  add(1.6 * patch(960, 830, 130, 130), 0.18 + 0.35 * sin(y / 34))
  add(1.7 * patch(1190, 800, 80, 190), 1.25)
  return atan2(s, c) / 2
}

export function cloth(res = 1.4) {
  const c = new Clay(size.x, size.y, size.w, size.h, res), { w, h } = c
  seed = 7
  const angles = new Float32Array(w * h)
  const wander = (x, y) => 0.42 * sin(x / 37 + 2 * sin(y / 51)) * sin(y / 29 + 1.7) + 0.25 * sin(x / 17 - y / 23)
  c.each(-600, -999, 600, 99, (x, y, i) => (angles[i] = flow(x + 795, y + 985) + wander(x, y)))
  // Noise that is smeared along the folds. size: across a fold, long: along it.
  function folds(size, long, shape = 1) {
    const cells = new Float32Array(w * h), out = new Float32Array(w * h), hash = (i, j) => {
      const v = sin(i * 127.1 + j * 311.7 + size * 7.3) * 43758.5453
      return v - floor(v)
    }
    c.each(-600, -999, 600, 99, (x, y, i) => {
      const u = x / size, v = y / size, a = floor(u), b = floor(v), p = smooth(0, 1, u - a), q = smooth(0, 1, v - b)
      cells[i] = (hash(a, b) * (1 - p) + hash(a + 1, b) * p) * (1 - q) + (hash(a, b + 1) * (1 - p) + hash(a + 1, b + 1) * p) * q
    })
    const step = max(1.5, size * res * 0.35), n = Math.round((long * res) / step)
    let low = 9, high = -9
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let sum = cells[j * w + i], all = 1
      for (const dir of [1, -1]) {
        let x = i, y = j, a = angles[j * w + i]
        for (let k = 1; k <= n; k++) {
          x += cos(a) * step * dir
          y += sin(a) * step * dir
          const o = floor(max(0, min(h - 1, y))) * w + floor(max(0, min(w - 1, x))), next = angles[o]
          // The same line, not the way back.
          a = cos(next - a) < 0 ? next + PI : next
          const g = 1 - k / (n + 1)
          sum += cells[o] * g
          all += g
        }
      }
      const v = (out[j * w + i] = sum / all)
      low = min(low, v)
      high = max(high, v)
    }
    // Cloth has narrow crests and wide valleys.
    let mean = 0
    for (const v of out) mean += v
    mean /= out.length
    let spread = 0
    for (const v of out) spread += (v - mean) ** 2
    spread = sqrt(spread / out.length)
    for (let i = 0; i < out.length; i++) {
      const v = (out[i] - mean) / spread
      out[i] = shape > 1 ? (1 - min(1, abs(v) / 1.6)) ** shape : max(-2, min(2.4, v)) / 2
    }
    return out
  }
  const wide = folds(32, 90), middle = folds(14, 50), sharp = folds(17, 62, 2.6), small = folds(7, 26)
  // How much is going on: nearly nothing above left, most of all below.
  const much = (x, y) => {
    const calm = 1 - 0.86 * Math.exp(-(((x - 520) / 210) ** 2) - ((y - 300) / 90) ** 2)
    const plain = 1 - 0.8 * Math.exp(-(((x - 1010) / 130) ** 2) - ((y - 452) / 36) ** 2)
    return calm * plain * (0.42 + 0.58 * smooth(400, 640, y)) * smooth(985, 925, y)
  }
  c.each(-600, -999, 600, 99, (x, y, i) => {
    const m = much(x + 795, y + 985)
    c.f[i] = 7 * m * wide[i]
  })

  // Figures, half in the cloth: heads in profile, shoulders, arms. Below the waist they are
  // folds again. No faces.
  const skin = new Float32Array(w * h)
  const body = (parts, bare = 0.7, k = 16) => {
    const l = c.layer()
    for (const q of parts) c.limb(q.map(([x, y, r, z = 0]) => [...at(x, y), r, z - r * 0.3]), { into: l, flat: 0.46 })
    for (let i = 0; i < l.length; i++) if (l[i] > c.f[i]) skin[i] = max(skin[i], bare * smooth(0, 8, l[i] - c.f[i]))
    c.lay(l, { k })
  }
  const head = (x, y, s, side) => {
    const [px, py] = at(x, y), q = (i, j) => [px + i * s * side, py + j * s], l = [q(-13, -14), q(0, -21), q(12, -15), q(15, -6), q(18, 2), q(14, 5), q(13, 13), q(5, 20), q(-7, 14), q(-14, 2)]
    c.form(l, { z: 1, high: 9 * s, round: 15 * s, step: 3, k: 6 })
    c.each(px - 16 * s, py - 18 * s, px + 16 * s, py + 18 * s, (_, __, i) => (skin[i] = max(skin[i], 0.85)))
    c.furrow([[...q(7, -3), 2.6 * s], [...q(13, -3), 2 * s]], 2.4 * s, { fade: 0.05 })
    c.furrow([[...q(8, 10), 1.6 * s], [...q(14, 9), 1.4 * s]], 1.8 * s, { fade: 0.05 })
    // Hair, thrown back.
    for (let i = 0; i < 6; i++) c.furrow([[...q(1 + i * 0.6, -20 + i * 1.5), 2.2 * s], [...q(-13, -18 + i * 6), 2.4 * s], [...q(-25 - 3 * (i % 3), -14 + i * 7), 2 * s]], -2.6 * s, { fade: 0.3 })
  }
  // Left: one lies and stretches the arm to the middle, one sits below, a woman looks up.
  body([[[372, 540, 30, 0], [420, 560, 26, 3], [466, 566, 20, 5]], [[466, 566, 12, 9], [510, 584, 10, 9], [548, 580, 8, 7], [566, 572, 5, 5]]])
  head(498, 546, 0.95, 1)
  body([[[414, 792, 24, 4], [398, 840, 34, 3], [404, 900, 30, -6]], [[430, 796, 13, 9], [474, 824, 11, 9], [512, 856, 8, 7], [530, 860, 5, 6]]], 0.45)
  head(412, 762, 1, 1)
  body([[[618, 658, 10, 5], [616, 692, 25, 6], [622, 736, 21, 3], [634, 780, 20, -6]], [[598, 684, 9, 9], [576, 684, 8, 9], [572, 656, 6, 8], [580, 640, 5, 7]], [[636, 690, 9, 9], [646, 726, 8, 9], [616, 742, 7, 10], [600, 738, 5, 9]]])
  head(623, 630, 1, -1)
  // Right of the pillar: two close together, their arms cross.
  body([[[938, 642, 11, 5], [928, 682, 33, 6], [926, 734, 26, 4], [932, 790, 26, -8]], [[954, 676, 11, 10], [982, 712, 9, 10], [958, 744, 8, 10], [936, 748, 5, 9]]], 0.8)
  head(942, 612, 1.1, 1)
  body([[[1002, 688, 10, 5], [1014, 722, 27, 6], [1022, 768, 25, 2], [1030, 810, 22, -8]], [[994, 716, 10, 10], [972, 744, 8, 11], [1002, 756, 7, 11], [1020, 752, 5, 10]]], 0.8)
  head(999, 660, 0.95, -1)
  // At the rim: one in a long robe, one seen from the side.
  body([[[1158, 664, 10, 5], [1156, 704, 28, 5], [1168, 770, 28, 3], [1184, 850, 26, -4], [1190, 900, 24, -8]], [[1138, 700, 9, 9], [1116, 692, 7, 9], [1110, 672, 5, 8]]], 0.25)
  head(1156, 638, 0.9, -1)
  body([[[1232, 658, 10, 5], [1231, 700, 28, 6], [1226, 752, 21, 5], [1220, 800, 20, 4], [1208, 880, 14, 0], [1200, 920, 8, -3]], [[1252, 696, 9, 9], [1250, 742, 7, 9], [1236, 768, 5, 8]]], 0.8)
  head(1233, 632, 0.9, -1)
  // Above: an arm far out to the left, a wing of cloth to the right.
  body([[[1044, 290, 11, 5], [1060, 326, 32, 6], [1080, 374, 30, 3], [1110, 416, 26, -8]], [[1036, 312, 12, 6], [990, 302, 10, 3], [950, 290, 8, 2.5], [900, 286, 7, 2.5], [872, 276, 6, 2], [852, 272, 4, 1.5]], [[1088, 324, 11, 9], [1118, 356, 9, 9], [1096, 388, 7, 9]]], 0.6)
  head(1044, 260, 1.15, -1)

  // The crumples run over everything, less over skin.
  c.each(-600, -999, 600, 99, (x, y, i) => (c.f[i] += much(x + 795, y + 985) * (1 - skin[i]) * (4 * middle[i] + 4.6 * sharp[i] + 1.8 * small[i])))
  // A few long folds that everybody sees. A crest with one steep side.
  const crest = (points, wideness, high, side = 1, fade = 0.3) => {
    const q = points.map(([x, y]) => at(x, y))
    c.furrow(q.map(([x, y]) => [x, y, wideness * 1.7]), -high * 0.4, { fade })
    c.furrow(q.map(([x, y]) => [x, y + side * wideness * 0.35, wideness * 0.55]), -high * 0.42, { fade })
    c.furrow(q.map(([x, y]) => [x, y + side * wideness * 1.35, wideness * 0.7]), high * 0.45, { fade })
  }
  for (const [q, a, b] of [
    [[[505, 198], [650, 160], [800, 122], [950, 134], [1090, 190], [1200, 300], [1240, 400]], 5, 6],
    [[[520, 218], [670, 176], [800, 142], [930, 152], [1040, 200]], 4, 5],
    [[[560, 232], [700, 190], [830, 168], [930, 190]], 4, 4],
    [[[360, 362], [440, 344], [510, 338], [600, 350]], 6, 3.5],
    [[[372, 452], [460, 424], [560, 410], [690, 418]], 8, 6],
    [[[560, 500], [640, 478], [730, 486]], 9, 6], [[[430, 552], [530, 568], [650, 540], [740, 548]], 9, 7],
    [[[850, 446], [930, 424], [1010, 440], [1080, 500], [1160, 560], [1258, 570]], 9, 11], [[[1010, 440], [1110, 450], [1200, 470], [1262, 520]], 7, 8],
    [[[860, 520], [960, 512], [1060, 556], [1150, 576]], 8, 7], [[[860, 400], [960, 404], [1060, 426]], 7, 5],
    [[[446, 566], [500, 640], [570, 740], [690, 820]], 9, 9], [[[440, 570], [466, 680], [530, 800], [640, 900]], 9, 9], [[[438, 570], [440, 700], [470, 840], [540, 930]], 8, 8], [[[454, 562], [540, 624], [640, 690], [730, 716]], 8, 7],
  ]) crest(q, a, b)

  for (let i = 0; i < 7; i++) crest([[1080 + i * 9, 262 - i * 7], [1130 + i * 11, 250 + i * 5], [1190 + i * 6, 300 + i * 14]], 5, 3.4, i % 2 ? 1 : -1)
  for (let i = 0; i < 6; i++) crest([[1010 - i * 24, 306 + i], [990 - i * 28, 350 + i * 4], [960 - i * 30, 396]], 5, 3.4)

  c.grain(60, 3, 5, 1.8, -0.3)
  c.grain(9, 0.55, 9, 2, 0.6)
  c.grain(4, 0.3, 4)
  c.soften(1)
  // A flat strip at the foot, where the plaster meets the floor, chipped by brooms.
  let low = 1e9
  for (const v of c.f) low = min(low, v)
  c.each(-600, -999, 600, 100, (x, y, i) => (c.f[i] = max(0, (c.f[i] - low * 0.5) * smooth(-14, -58, y + 6 * sin(x / 31)) + 5)))
  return c
}
// The rows of tubes end left and right of it, a little in front.
export const lights = { lamps: [[-540, -640, 460, 0.6, 0.3], [540, -640, 460, 0.42, 0.3]], sky: 0.4, front: 0.35, corner: 0.9, reach: 26, dark: 0.3 }
