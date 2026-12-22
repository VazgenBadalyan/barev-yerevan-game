import { solid, paint, std, orb, cyl, label, PI } from './engine.js'
const sides = [-1, 1]
const colours = [0xffaa2e, 0xed3972, 0x36b8ad, 0xef3a2f, 0x913688, 0xffcf49, 0x55a0de]
const wood = 0x6b4230,
  brass = 0xe6b668
const shops = {
  gyros: ['Mr. GYROS  •  Մր. Գիրոս', '#263a49', '#ffde6f', 0x364252, 13],
  bomboloni: ['BOMBOLONI   •   DONUTS', '#f7d2bc', '#623544', 0x894652, 12],
  cheburek: ['ՉԵԲՈՒՐԵԿՄԻ', '#862820', '#ffecbb', 0x933824, 13],
  borsch: ['Բ Ո Ր Շ    /    BORSCH', '#781d38', '#ffecca', 0x562432, 14],
  lahma: ['Էլիի  ԼԱՀՄԱՋՈ   •   ELIE’S', '#e8b96c', '#55281a', 0x674129, 13],
  yerevanTavern: ['ՊԱՆԴՈԿ ԵՐԵՎԱՆ', '#473025', '#f1d99e', 0x6f3624, 14],
  munich: ['M Ü N C H E N    •    ՄՅՈՒՆԽԵՆ', '#272b2d', '#f1cc88', 0x513a33, 14],
  southPizza: ['Տաշիր  Պիցցա     TASHIR PIZZA', '#bc2528', '#fff0d2', 0xb2291b, 13],
  coffeeDon: ['COFFEEDON', '#183331', '#fef1d6', 0x314441, 12],
  lava: ['Ի Ն Լ Ա Վ Ա Շ   •   INLAVASH', '#43312e', '#ffc871', 0xa55c3c, 13],
  coffeeStory: ['COFFEESTORY', '#e7bBA0', '#38211a', 0x533428, 12],
  bakery: ['ԲԵՅՔՐԻ   ԵՐԵՎԱՆ', '#f1e6cd', '#5b361e', 0xad7a4e, 13],
  eighteen: ['1 8 9 6', '#302a2c', '#ffd99e', 0x473734, 14],
  kamancha: ['ՔԱՄԱՆՉԱ   /   KAMANCHA', '#4e2620', '#ffd093', 0x6d4235, 14],
  karas: ['Կ Ա Ր Ա Ս   /   KARAS', '#84251e', '#ffe8aa', 0xab432b, 13],
  tospia: ['ՏՈՍՊԻԱ    •    TOSPIA', '#353532', '#f2dfb2', 0x384e45, 14],
  sayat: ['ՍԱՅԱԹ  ՆՈՎԱ   •   ՊԱՆԴՈԿ', '#59281f', '#ffe6ce', 0x763526, 14],
  dargett: ['D A R G E T T   •   C R A F T', '#282523', '#ffa632', 0x47362f, 14],
  zero: ['GROUND ZERO', '#182124', '#faf0dd', 0x2b373d, 13],
  boom: ['SIP  N’  GO', '#25332d', '#f3efe1', 0x322826, 13],
  coffeehouse: ['COFFEESHOP   COMPANY', '#562321', '#ffefc2', 0x732e33, 13],
  kaze: ['K A Z E    /    風', '#29282a', '#ebc587', 0x2a302e, 14],
  donut: ['Yum-Yum   DONUTS', '#821937', '#fff1d4', 0x721733, 13],
  roll: ['C I N N A B O N', '#173951', '#fff3dd', 0x154465, 13],
  juice: ['FRESH   BAR', '#123d2b', '#f8dc78', 0x306543, 14],
  prime: ['COFFEE HOUSE   /   PRIME', '#2c2624', '#efd496', 0x423129, 13],
  books: ['ԲՈՒԿԻՆԻՍՏ    /    bookinist', '#482819', '#ffc361', 0x754c33, 15],
  ponchik: ['ԳՐԱՆԴ ՔԵՆԴԻ', '#184093', '#fff1d3', 0xbe2932, 13],
  tavern: ['ՀԻՆ ԶԱՆԳԵԶՈՒՐ    •    HIN ZANGEZUR', '#442b23', '#edc27f', 0x593123, 14],
  coffee: ['C O F F E E M A N', '#1e2824', '#fff7d9', 0x343931, 13],
  crumbs: ['CRUMBS   /   ՔՐԱՄԲՍ', '#e8debc', '#3c2b24', 0x4a4039, 13],
}
function books(f, x, w, side) {
  const start = x - w / 2
  f.box(0x342019, x, 1.431, 0.291, w, 2.437, 0.15)
  for (let shelf = 0; shelf < 5; shelf++) {
    const base = 0.348 + shelf * 0.458
    f.box(wood, x, base, 0.42, w, 0.057, 0.33)
    const count = 18 + (shelf % 3)
    for (let j = 0; j < count; j++) {
      const a = start + ((j + 0.5) * w) / count,
        seed = (j * 11 + shelf * 7 + side + 1) % 23
      const t = 0.293 + 0.007 * seed
      const shade = [0x545f43, 0xea9d56, 0x813a32, 0x03434d, 0xe9c467, 0x5c2238, 0x1e2f53, 0xd7bd9a, 0x99433f]
      f.box(
        shade[seed % shade.length],
        a,
        base + 0.031 + t / 2,
        0.46,
        w / count - 0.011,
        t,
        0.192,
        seed === 3 ? 0.106 : 0,
        false,
      )
      f.box(brass, a, base + 0.115, 0.559, w / count - 0.032, 0.018, 0.015, 0, false)
    }
  }
  for (const k of sides) f.box(wood, x + k * w * 0.494, 1.458, 0.496, 0.084, 2.344, 0.22)
  f.box(wood, x, 2.644, 0.407, w + 0.086, 0.147, 0.37)
  if (side < 0) {
    // Small pavement chalkboard beside the display, leaving the centre clear.
    const sign = std(0xffffff, {
      map: paint(368, 512, (c, w, h) => {
        c.fillStyle = '#21312f'
        c.fillRect(0, 0, w, h)
        c.textAlign = 'center'
        c.font = 'bold 57px Georgia'
        c.fillStyle = '#edac55'
        c.fillText('bookinist', w / 2, 84)
        c.font = '500 35px "Noto Sans Armenian"'
        c.fillStyle = '#ffe8b8'
        c.fillText('ԵՐԵՎԱՆ', w / 2, 187)
        c.fillText('Բացիկներ', w / 2, 247)
        c.font = 'italic 41px Georgia'
        c.fillText('Postcards', w / 2, 348)
        c.fillText('✦', w / 2, 441)
      }),
    })
    f.box(wood, x, 0.713, 1.454, 0.817, 1.142, 0.097)
    for (const k of sides) f.box(wood, x + k * 0.329, 0.178, 1.46, 0.062, 0.37, 0.131)
    f.sign(sign, x, 0.726, 1.513, 0.728, 1.008)
    solid(x, 1.442, 0.822, 0.183, 0, 1.28)
  }
}
function sweets(f, x, w, side) {
  const depth = 0.527
  for (let j = 0; j < 3; j++) {
    const base = 0.565 + j * 0.557
    f.box(0xedcd9b, x, base, 0.389, w, 0.065, 0.371)
    for (let i = -2; i <= 2; i++) {
      const u = x + i * w * 0.18,
        color = colours[(j * 5 + i + 3 + side) % 7]
      if (j === 0) {
        orb(0xd69853, u, base + 0.123, 0.42, 0.249, 0.186, 0.241)
        orb(0xfff2d7, u, base + 0.189, 0.42, 0.223, 0.066, 0.192)
      } else {
        f.box(color, u, base + 0.185, 0.423, w * 0.162, 0.295, 0.171)
        f.box(0xffd168, u, base + 0.185, depth, 0.028, 0.29, 0.046)
        f.box(0xffd168, u, base + 0.151, depth, 0.269, 0.021, 0.028)
      }
    }
  }
  for (let k = -3; k <= 3; k++) {
    const u = x + k * w * 0.134
    const h = 2.27 + 0.138 * Math.sin(k * 2.33)
    f.box(0xf1d8c4, u, (2.91 + h) / 2, 0.329, 0.021, 2.91 - h, 0.022)
    orb(colours[k + 3], u, h, 0.348, 0.186, 0.213, 0.183)
  }
}
function canopy(f, x, w) {
  // Each cover curves from the wall to the street. Striped valance and
  // candy-coloured studs follow the same span as the opening below.
  for (let j = 0; j < 12; j++) {
    const point = (s, k) => {
      const a = (k * PI) / 24
      return [x + s * w * 0.5, 2.72 + 0.765 * Math.cos(a), 0.21 + 0.936 * Math.sin(a)]
    }
    f.quad([point(-1, j + 1), point(1, j + 1), point(1, j), point(-1, j)], 21, j === 0 ? 0xd92745 : 0x213c97)
    for (const s of sides)
      f.quad(
        [point(s, j), point(s, j + 1), [x + (s * w) / 2, 2.72, 0.21], [x + (s * w) / 2, 2.72, 0.21]],
        21,
        0xc3323f,
      )
  }
  f.box(0xb92749, x, 2.656, 1.116, w + 0.04, 0.198, 0.086)
  for (let i = 0; i < 13; i++) orb(colours[i % 7], x + ((i - 6) * w) / 13, 2.657, 1.172, 0.133, 0.138, 0.091)
}
export function shopFront(f, q) {
  const { width: w, key } = q,
    [text, bg, fg, frame, kind] = shops[key]
  const candy = key === 'ponchik',
    book = key === 'books',
    half = w / 2,
    span = half - 1.004,
    mid = (half + 0.851) / 2
  f.box(frame, 0, 1.519, 0.152, w, 3.274, 0.148)
  f.panel(0, -0.135, 2.87, 0.234, 1.584, 0x79899b, 7)
  for (const s of sides) {
    const x = s * mid
    f.box(frame, 0.787 * s, 1.369, 0.252, 0.094, 2.891, 0.227)
    f.panel(x, 0.331, 2.671, 0.249, span, 0xffe5cb, kind)
    f.box(frame, x, 0.128, 0.331, span + 0.221, 0.436, 0.354)
    if (book) books(f, x, span, s)
    else if (candy) sweets(f, x, span, s)
    else {
      f.box(frame, x, 0.355, 0.334, span + 0.12, 0.22, 0.37)
      for (const k of sides) f.box(frame, x + k * span * 0.322, 1.532, 0.281, 0.057, 2.29, 0.11)
      for (let i = -3; i <= 3; i++) {
        const u = x + (i * span) / 8
        if (key === 'donut' || key === 'roll' || key === 'bomboloni') {
          f.box(wood, u, 0.926, 0.498, span / 7, 0.063, 0.36)
          const glaze = key === 'roll' ? 0xeebc86 : colours[(i + 3) % 7]
          orb(0xbc6a32, u, 1.068, 0.47, 0.225, 0.219, 0.106)
          orb(glaze, u, 1.084, 0.514, 0.21, 0.187, 0.045)
          if (key === 'donut') orb(0x5a2e1e, u, 1.084, 0.54, 0.068, 0.071, 0.026)
        } else if (key === 'juice') {
          cyl(i % 2 ? 0xb83131 : 0xfba322, u, 0.711, 0.464, 0.093, 0.34)
          cyl(0xf1e4cf, u, 0.914, 0.464, 0.052, 0.073)
        } else if (
          [
            'karas',
            'kamancha',
            'tospia',
            'eighteen',
            'sayat',
            'tavern',
            'borsch',
            'lahma',
            'yerevanTavern',
            'munich',
            'southPizza',
            'lava',
            'cheburek',
            'gyros',
          ].includes(key)
        ) {
          f.box(0x396039, u, 0.563, 0.59, 0.248, 0.182, 0.27)
          orb(i % 2 ? 0xf3bb87 : 0xb42134, u, 0.684, 0.61, 0.147, 0.133, 0.141)
        } else if (
          ['coffeeStory', 'bakery', 'zero', 'coffeehouse', 'boom', 'crumbs', 'coffeeDon'].includes(key)
        ) {
          f.box(wood, u, 0.916, 0.492, span / 7, 0.082, 0.421)
          orb(0xd4944e, u, 1.033, 0.482, 0.348, 0.21, 0.297)
          for (const k of [-1, 0, 1]) f.box(0xffcb79, u + k * 0.067, 1.106, 0.532, 0.022, 0.04, 0.164, 0.14)
        }
      }
    }
    f.box(frame, s * 0.038, 1.365, 0.317, 0.066, 2.734, 0.117)
    f.box(brass, s * 0.159, 1.224, 0.393, 0.046, 0.497, 0.073)
    if (candy) canopy(f, x, span + 0.18)
    if (!book) {
      const u = (half - 0.174) * s
      f.box(0x38322c, u, 2.154, 0.452, 0.131, 0.129, 0.484)
      cyl(0x342e29, u, 2.348, 0.667, 0.129, 0.104)
      orb(0xffdf92, u, 2.153, 0.672, 0.224, 0.298, 0.214)
    }
  }
  f.box(frame, 0, 2.49, 0.292, 1.64, 0.086, 0.15)
  if (key === 'boom') {
    f.box(frame, 0, 3.149, 0.282, w, 0.694, 0.29)
    f.quad(
      [
        [-1.04, 3.064, 0.423],
        [1.04, 3.064, 0.423],
        [1.04, 2.791, 1.136],
        [-1.04, 2.791, 1.136],
      ],
      21,
      0x165145,
    )
    f.box(0x165145, 0, 2.707, 1.13, 2.082, 0.193, 0.106)
    f.sign(label(text, bg, fg, 6), 0, 2.702, 1.197, 1.917, 0.186)
    f.box(frame, half + 0.181, 3.117, 0.729, 0.071, 0.091, 0.87)
    orb(0x8db54a, half + 0.182, 2.934, 1.112, 0.789, 0.789, 0.139)
    orb(0x272425, half + 0.182, 2.934, 1.144, 0.729, 0.729, 0.141)
    f.sign(label('ՍՈՒՐՃ', '#272425', '#f6f2e4', 4), half + 0.182, 2.934, 1.225, 0.604, 0.165)
  } else if (candy) {
    canopy(f, 0, 1.79)
    f.sign(label('Grand Candy', '#243f93', '#fff0c7', 5), 0, 3.014, 1.137, 1.694, 0.394)
    f.sign(label(text, bg, fg, 6), 0, 3.715, 0.319, 3.957, 0.579)
    for (let i = 0; i < 12; i++) {
      const a = (PI * i) / 12,
        b = (PI * (i + 1)) / 12
      const at = (t, r) => [Math.cos(t) * r, 2.361 + 0.594 * Math.sin(t) * (r / 0.748), 0.401]
      f.quad([at(a, 0.625), at(a, 0.773), at(b, 0.773), at(b, 0.625)], 21, colours[i % 7])
    }
  } else {
    f.sign(label(text, bg, fg, 10), 0, 3.009, 0.412, w - 0.124, 0.662)
    f.box(frame, 0, 3.433, 0.337, w + 0.11, 0.13, 0.68)
    if (key === 'dargett' || key === 'zero' || key === 'coffeehouse') {
      const craft = key === 'dargett',
        cloth = key === 'coffeehouse',
        black = 0x292829
      const edge = craft ? 2.74 : cloth ? 1.901 : 1.64
      const tint = cloth ? 0xe3b977 : craft ? black : 0x362d31
      const low = craft ? 2.625 : 2.313
      f.quad(
        [
          [-half, 2.684, 0.392],
          [half, 2.684, 0.392],
          [half, low, edge],
          [-half, low, edge],
        ],
        21,
        tint,
      )
      f.box(tint, 0, low - 0.093, edge, w, 0.189, 0.084)
      for (const side of sides) {
        const x = side * (half - 0.15)
        f.box(black, x, low * 0.5, edge - 0.104, 0.068, low, 0.068)
        if (cloth) {
          for (let j = 0; j < 5; j++)
            f.box(0x855638, side * 1.89, 0.166, 0.616 + j * 0.289, 2.112, 0.127, 0.273)
          f.box(0xbd8c64, side * 1.89, 0.823, 0.989, 1.977, 0.077, 0.496)
          f.box(0x573f35, side * 1.89, 0.449, 0.969, 0.075, 0.773, 0.115)
        }
        if (!craft) continue
        f.box(black, side * (half - 0.069), 0.977, 1.579, 0.053, 0.068, 2.28)
        f.box(black, side * (half - 0.069), 0.247, 1.579, 0.053, 0.064, 2.28)
        for (let j = 0; j < 10; j++)
          f.box(black, side * (half - 0.069), 0.611, 0.534 + j * 0.228, 0.033, 0.717, 0.033)
        for (const m of [1.96, 3.532]) {
          f.box(0x9f643c, side * m, 0.749, 1.2, 1.089, 0.084, 0.626)
          f.box(black, side * m, 0.39, 1.2, 0.111, 0.76, 0.124)
          f.box(black, side * m, 0.071, 1.2, 0.513, 0.073, 0.431)
          for (const t of sides) {
            const u = side * m + t * 0.31
            f.box(0xdb7327, u, 0.465, 1.823, 0.414, 0.084, 0.415)
            // The two inner chairs face out towards Aram and the other guest.
            const turned = (m < 3 ? side : -side) === t
            if (turned) {
              const back = f.shift(u, 1.823, -t * 0.96)
              back.box(0xe57b24, 0, 0.754, -0.244, 0.406, 0.485, 0.062)
            } else f.box(0xe57b24, u, 0.754, 2.011, 0.406, 0.485, 0.062)
            for (const a of sides) f.box(black, u + a * 0.17, 0.265, 1.832, 0.045, 0.467, 0.107)
          }
        }
      }
      if (craft) {
        for (const x of [-2, 0, 2]) f.box(black, x, 2.57, 1.47, 0.063, 0.097, 2.287)
        f.sign(label('D A R G E T T', '#272526', '#ffc865', 9), 0, low - 0.089, edge + 0.052, 1.427, 0.194)
      }
    } else if (!book)
      for (let i = -7; i <= 7; i++) {
        const a = (w / 15) * i
        f.box(
          i % 2 === 0 ? frame : key === 'crumbs' ? 0xf4d9ac : 0x744638,
          a,
          2.609,
          0.708,
          w / 15 + 0.007,
          0.114,
          1.06,
        )
        f.box(frame, a, 2.478, 1.208, w / 15 + 0.007, 0.238, 0.078)
      }
  }
}
