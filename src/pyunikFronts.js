import { row, band, casement, ledge, sides } from './amiryanStone.js'
const glass = 0x415968,
  iron = 0x34353a
export function sportsWall(b) {
  switch (b.id) {
    case 1329716798:
    case 1329716799:
      return hall
    case 456091965:
    case 456091966:
      return store
    case 1136904890:
      return service
  }
}
function hall(b, k, f, w, h) {
  const dark = 0x315837,
    green = 0x497843
  f.panel(0, -0.18, h, 0.043, w, green, 21)
  f.panel(0, 0.184, h - 0.554, 0.068, w, green, 24)
  row(Math.ceil(w / 0.348), w, (x) => band(f, x, (h - 0.37) * 0.5, 0.096, 0.036, h - 0.393, dark))
  if (w > 34) {
    const width = w / 14
    row(14, w, (x, i) => {
      f.panel(x, h - 1.33, h - 0.315, 0.113, width - 0.116, glass, 29.25, 0.626)
      band(f, x, h - 0.769, 0.127, 0.049, 1.011, 0xcccbb4)
      band(f, x - width * 0.5, h - 0.736, 0.121, 0.114, 1.257, green)
      if (i % 4 === 2) ledge(f, x, 3.339, 0.156, 0.123, 6.816, 0.112, dark)
    })
  }
  if ((b.id === 1329716799 && k === 1) || (b.id === 1329716798 && k === 0)) {
    ledge(f, 0, 1.645, 0.145, 3.491, 3.305, 0.106, dark)
    for (let s of sides) band(f, s * 0.84, 1.511, 0.189, 1.528, 2.976, 0x51804c)
    ledge(f, 0, 3.271, 0.517, 3.796, 0.176, 0.495, 0xabb858)
  }
  ledge(f, 0, h - 0.112, 0.294, w + 0.184, 0.219, 0.264, 0xbcd36e)
  band(f, 0, 0.146, 0.097, w, 0.326, 0x8d8673)
}
function store(b, k, f, w, h) {
  f.panel(0, -0.46, h, 0.034, w, 0xbb9481, 1)
  band(f, 0, 0.436, 0.08, w, 0.889, 0x958073)
  if (w > 16)
    row(Math.round(w / 5.421), w, (x, i) => {
      if (i === 1 && k === 0) ledge(f, x, 1.84, 0.151, 3.42, 3.719, 0.144, 0x6f5642)
      else casement(f, x, h - 1.941, 2.31, 0.828, 0.104, i, iron)
      ledge(f, x + 2.336, h / 2, 0.182, 0.239, h, 0.158, 0xaf8c74, 1)
    })
  else if (k === 1) {
    ledge(f, 0, 1.982, 0.159, 4.046, 4.101, 0.128, 0x724335)
    band(f, 0, 1.985, 0.182, 0.049, 3.897, iron)
  }
  ledge(f, 0, h - 0.076, 0.276, w + 0.384, 0.185, 0.27, 0x57453f)
}
function service(b, k, f, w, h) {
  f.panel(0, -0.152, h, 0.052, w, 0xbeb29e, 24)
  if (w > 6.4)
    row(Math.round(w / 3.639), w - 0.255, (x, i) => casement(f, x, 0.667, 2.226, 2.549, 0.119, i, iron))
  band(f, 0, h - 0.497, 0.126, w, 0.473, 0x756452)
}
