// Local businesses share the existing street atlas. The strip to the right
// of the hanging signs holds seven displays, including a recessed cashpoint.
const colors = {
  market: '#843626',
  pharmacy: '#117157',
  bank: '#21476e',
  post: '#244583',
  florist: '#743349',
  bike: '#273335',
  atm: '#12623c',
}
const roles = Object.keys(colors)
export function shopColor(role, name) {
  if (/Carrefour|Քարֆուր/i.test(name)) return '#09428a'
  if (/Զովք|Zovq|Ինեկո|Ամերիա|Ameria|Ակբա/iu.test(name)) return '#296136'
  if (/Ալֆա|Նատալի|Alfa|Natali/iu.test(name)) return '#00865e'
  if (/Երևան Սիթի|Yerevan City|IDBank|ՍԱՍ/iu.test(name)) return '#ae3925'
  if (/Արդշին|VTB|ՎՏԲ/iu.test(name)) return '#174b91'
  if (name === 'LK FOOD') return '#4c2722'
  return colors[role]
}
const column = (role) => 1500 + roles.indexOf(role) * 216
export function paintInteriors(c) {
  const box = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  for (const role of roles) {
    c.save()
    c.translate(column(role), 346)
    c.beginPath()
    c.rect(0, 0, 208, 140)
    c.clip()
    const gradient = c.createLinearGradient(0, 0, 0, 140)
    gradient.addColorStop(0, '#716857')
    gradient.addColorStop(0.44, '#3d3c33')
    gradient.addColorStop(1, '#282829')
    box(0, 0, 208, 140, gradient)
    for (let x = 2; x < 208; x += 48) box(x, 8, 41, 3, '#ffffd6')
    if (role === 'market' || role === 'pharmacy') {
      const pharmacy = role === 'pharmacy'
      const shades = pharmacy
        ? ['#86cbb7', '#eaeeed', '#ccbdcc', '#879fd9', '#fcf9cd']
        : ['#c78c3d', '#ada655', '#859744', '#b9432a', '#ebd697', '#7e3427']
      for (let j = 0; j < 5; j++) {
        const y = 40 + j * 21
        for (let i = 0; i < 23; i++) {
          const h = 12 + ((i * 3 + j) % 7)
          box(2 + i * 9, y - h, 7, h, shades[(Math.floor(i / 4) + 3 * j) % shades.length])
          box(2 + i * 9, y - h + 3, 7, 3, pharmacy ? '#ffffff' : '#ead7ae')
        }
        box(0, y, 208, 2, '#cfbea0')
      }
      for (const x of [0, 64, 142, 205]) box(x, 20, 4, 112, '#443d35')
      if (pharmacy) {
        box(81, 55, 46, 14, '#56e69c')
        box(97, 40, 14, 44, '#56e69c')
      } else
        for (let i = 0; i < 4; i++) {
          box(i * 52, 109, 51, 29, '#785338')
          for (let j = 0; j < 20; j++) {
            c.fillStyle = ['#db5034', '#96b445', '#efaf33', '#d26231'][i]
            c.beginPath()
            c.arc(
              i * 52 + 5 + (j % 5) * 10,
              108 - Math.floor(j / 5) * 6 + Math.sin(j) * 3,
              4.8,
              0,
              Math.PI * 2,
            )
            c.fill()
          }
          box(i * 52, 110, 52, 5, '#b88852')
          box(i * 52 + 17, 108, 17, 10, '#f6e3bd')
        }
    } else if (role === 'bank' || role === 'post') {
      box(0, 21, 208, 116, '#acb1aa')
      for (let x = 6; x < 208; x += 70) {
        box(x, 32, 59, 27, colors[role])
        box(x + 6, 37, 42, 2, '#fff4dc')
        box(x + 8, 69, 31, 22, '#222836')
        box(x + 22, 91, 4, 6, '#30353d')
        box(x, 96, 64, 37, '#80644c')
        box(x, 94, 64, 4, '#fbe7ca')
      }
      box(0, 82, 208, 8, '#ccd4cd')
    } else if (role === 'atm') {
      box(0, 0, 208, 140, '#424848')
      box(14, 0, 180, 140, '#808889')
      box(32, 7, 143, 69, '#242628')
      box(39, 12, 129, 58, '#68bfaf')
      box(47, 17, 86, 4, '#eaffee')
      box(47, 23, 64, 2, '#eaeeee')
      for (let i = 0; i < 4; i++) box(50 + 27 * i, 48, 23, 12, '#186662')
      box(35, 81, 69, 18, '#babcbc')
      box(115, 83, 56, 6, '#1a2525')
      box(51, 109, 112, 8, '#1f2826')
    } else if (role === 'florist') {
      for (let j = 0; j < 6; j++) {
        box(j * 35 + 3, 96, 29, 39, '#8e7a65')
        for (let i = 0; i < 36; i++) {
          const x = j * 35 + 17 + 15 * Math.cos(4 * i),
            y = 49 + (j % 3) * 10 + 22 * Math.sin(i * 5)
          box(x, y, 2, 97 - y, '#578048')
          box(x - 2, y, 6, 6, ['#e8bcad', '#e04047', '#f7eebb'][j % 3])
        }
      }
    } else {
      c.lineWidth = 4
      c.strokeStyle = '#181f21'
      for (const x of [54, 151]) {
        c.beginPath()
        c.arc(x, 90, 36, 0, Math.PI * 2)
        c.stroke()
      }
      c.strokeStyle = '#ee914a'
      c.beginPath()
      for (const [x, y] of [
        [54, 90],
        [90, 45],
        [102, 90],
        [54, 90],
        [90, 45],
        [134, 45],
        [102, 90],
        [134, 45],
        [151, 90],
      ])
        c.lineTo(x, y)
      c.stroke()
    }
    box(0, 0, 208, 140, 'rgba(25,48,62,.25)')
    c.transform(1, 0, -0.6, 1, 0, 0)
    for (const x of [55, 82, 189]) box(x, 0, 21, 140, 'rgba(211,231,250,.108)')
    c.restore()
  }
}

export function drawShop(face, role, w, u, v, accent, seed, node) {
  const half = w / 2
  const atm = role === 'atm',
    metal = atm ? '#40504b' : '#302f2d'
  const top = atm ? 2.25 : 2.883,
    lintel = atm ? 1.91 : 2.284
  face(-half, half, -0.105, top, 0.212, metal)
  const count = atm ? 1 : Math.max(2, Math.ceil(w / 2.65))
  const door = seed % 2 ? Math.floor((count - 1) / 2) : Math.floor(count / 2)
  for (let i = 0; i < count; i++) {
    const x = -half + (i * w) / count,
      r = x + w / count,
      mid = (r + x) / 2
    face(
      x + 0.063,
      r - 0.063,
      atm ? 0.57 : 0.13,
      lintel - 0.048,
      0.232,
      '#ffffff',
      column(role) + 1,
      347,
      206,
      138,
    )
    if (atm) continue
    // LK Food has a separate mapped entrance on its short corner wall.
    if (i === door && node !== 12745724114) {
      const l = mid - 0.587
      face(l, mid + 0.587, 0.035, 2.204, 0.246, '#323536')
      face(l + 0.06, mid + 0.527, 0.122, 2.137, 0.259, '#556369')
      face(l + 0.163, mid + 0.424, 1.49, 1.698, 0.27, '#ffffff', 1323, 365, 142, 48)
      face(mid + 0.366, mid + 0.41, 0.81, 1.415, 0.288, '#e0ddcf')
    } else face(mid - 0.028, mid + 0.028, 0.06, lintel, 0.244, metal)
    face(x, r, 2.126, 2.17, 0.278, metal)
  }
  face(-half, half, lintel, top, 0.318, accent)
  const span = Math.min(w - 0.084, atm ? 1.31 : 4.54) / 2
  face(-span, span, lintel + 0.02, top - 0.029, 0.331, '#ffffff', u + 2, v + 2, 188, 28)
  face(-half, half, top - 0.022, top + 0.031, 0.343, '#d0c5ac')
  face(-half, half, lintel - 0.039, lintel, 0.34, '#d7c9a9')
  for (const x of [-half, half]) face(x, x, -0.06, top, 0.018, metal, 3042, 3, 1, 1, 0.018, 0.315)
}
