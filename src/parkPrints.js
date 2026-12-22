// Three original small-format landscapes for the easels in Saryan Park.
// Repeatable broken colour keeps the gallery, shop preview and home identical.
export function parkPrint(c, w, h, index) {
  c.save()
  c.scale(w / 824, h / 562)
  let seed = 108 + index
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const rect = (tone, x, y, u, v) => {
    c.fillStyle = tone
    c.fillRect(x, y, u, v)
  }
  const spot = (tone, x, y, u, v = u, a = 0) => {
    c.fillStyle = tone
    c.beginPath()
    c.ellipse(x, y, u, v, a, 0, Math.PI * 2)
    c.fill()
  }
  const shape = (tone, ...ps) => {
    c.beginPath()
    for (const [x, y] of ps) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = tone
    c.fill()
  }
  const wine = '#622649',
    navy = '#1f3355',
    sun = '#ffda82',
    rose = '#ed845e',
    white = '#fff1c5'
  const sky = c.createLinearGradient(0, 0, 0, 410)
  sky.addColorStop(0, ['#2279aa', '#3e5f9b', '#833d72'][index])
  sky.addColorStop(0.94, ['#f0c876', '#fcad6b', '#f45b48'][index])
  rect(sky, 0, 0, 824, 562)
  spot(sun, index === 1 ? 122 : 609, 101, 60)
  for (let j = 0; j < 82; j++) rect('#ffe1a740', rnd() * 824, rnd() * 245, 23 + 95 * rnd(), 1 + rnd() * 7)
  const tree = (x, y, r, shade) => {
    rect(wine, x - 4, y - 6, 8, 1.21 * r)
    for (let k = 0; k < 48; k++) {
      const t = rnd() * 6.283,
        u = rnd() * r
      spot(
        [navy, shade, shade, '#bc3740', '#f38839', '#fba940'][k % 6],
        x + Math.cos(t) * u * 0.71,
        y + Math.sin(t) * u,
        r * (0.136 + 0.22 * rnd()),
        r * 0.197,
        t,
      )
    }
  }
  if (index === 0) {
    // Cascade at late afternoon
    shape('#695376', [0, 280], [350, 107], [572, 111], [824, 233], [824, 405], [0, 405])
    for (let i = 0; i < 5; i++) {
      const y = 131 + i * 56,
        l = 115 + 43 * i
      shape('#cc8c6c', [410 - l, y], [410 + l, y], [458 + l, y + 57], [355 - l, y + 57])
      rect(white, 410 - l, y, 2 * l, 9)
      for (let s of [-1, 1]) {
        const a = 410 + s * l
        for (let k = 0; k < 10; k++) rect(sun, a - 17 + s * k * 4, y + 7 + k * 5, 37, 3.7)
      }
      for (let j = 0; j < 5; j++) spot(wine, 410 + (j - 2) * 0.287 * l, y + 42, l * 0.103, 16)
    }
    rect('#834243', 0, 414, 824, 148)
    shape(sun, [279, 414], [540, 414], [682, 562], [144, 562])
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++) tree(410 + s * (141 + 55 * j), 266 + j * 25, 78 + j * 15, '#3e7555')
    for (let i = 0; i < 270; i++)
      spot(rnd() > 0.4 ? '#c42637' : '#fa7643', rnd() * 824, 471 + rnd() * 96, 5 + rnd() * 9, 5)
  } else if (index === 1) {
    // Music hall across the trees
    rect('#462f56', 0, 301, 824, 261)
    for (let j = 0; j < 3; j++) {
      const y = 144 + j * 79,
        r = 178 + j * 59
      spot(navy, 428, y, r + 11, 40)
      rect(j % 2 ? '#c96456' : '#d68865', 428 - r, y, r * 2, 93)
      spot(white, 428, y, r + 9, 31)
      spot(navy, 428, y - 6, r - 13, 26)
      for (let k = -7; k <= 7; k++) {
        const a = k * 0.192
        rect(wine, 422 + Math.sin(a) * r, y + 22 + Math.cos(a) * 18, 10 * Math.cos(a) + 4, 61)
      }
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) tree(420 + s * (186 + 68 * j), 360 - j * 43, 81 + j * 18, '#24777a')
    for (let i = 0; i < 320; i++)
      rect([rose, navy, sun, '#41699a'][i % 4], rnd() * 824, 448 + rnd() * 114, 19 + rnd() * 119, 4)
  } else {
    // The city framed by the two summits.
    shape('#832952', [0, 275], [226, 152], [311, 225], [522, 44], [824, 285])
    shape('#e7b196', [145, 277], [522, 44], [737, 276])
    shape('#92577a', [522, 44], [469, 253], [658, 262])
    shape(white, [346, 153], [522, 44], [668, 159], [542, 108], [502, 164], [497, 106])
    shape(white, [159, 190], [226, 152], [264, 188], [223, 170])
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 13; i++) {
        const x = i * 72 + rnd() * 34 - 47,
          y = 261 + j * 55 + rnd() * 31
        rect([rose, '#f8b658', '#c74139', '#a74756'][Math.floor(rnd() * 4)], x, y, 86, 107)
        shape(wine, [x - 6, y], [x + 39, y - 31], [x + 88, y])
        for (let k = 0; k < 3; k++) rect(k === 1 ? sun : navy, x + 12 + 23 * k, y + 11, 11, 21)
      }
    for (let i = 0; i < 6; i++) tree(i * 168 - 15, 552, 56 + rnd() * 43, '#11555a')
  }
  for (let i = 0; i < 27020; i++) {
    const tone = ['#ffedbd25', '#0c103722', '#fd652735', '#fffecc31'][i % 4]
    spot(tone, rnd() * 824, rnd() * 562, 1 + rnd() * 6, 1 + rnd() * 1.3, (rnd() - 0.5) * 1.815)
  }
  c.restore()
}
