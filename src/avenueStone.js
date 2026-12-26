// The two ends of Northern Avenue as they really are: red-brown granite with bands of black
// glass at Tumanyan Street, grey basalt with a tall corner at Abovyan Street.
// Followed, only looked at: "Tumanyan Street, Yerevan 04 2" and "08 2" (23artashes, CC BY-SA 4.0),
// "Yerevan, 20190106 134634" (Bogdanov-62, 2019, CC BY-SA 4.0) for the granite house,
// "Abovyan street, Yerevan 11" to "14" (23artashes, 2019, CC BY-SA 4.0) for the basalt house.
export const graniteHouse = 49771700
export const basaltHouse = 532583284
export const granite = 0x8a6155
const deep = 0x5d3f3a,
  night = 0x1b2027
const basalt = 0x8f8a80,
  joint = 0x747068,
  shade = 0x5d5a54
const middle = (i, n, w) => w * ((i + 0.5) / n - 0.5)

// Every wall but the one along the avenue: seven ribbons of glass, seven of stone, and
// below them two dark floors between polished piers.
export function graniteWall(f, h, w) {
  const base = 6.18,
    step = (h - base) / 7
  f.panel(0, 0, base, 0, w + 0.03, deep, 47)
  f.panel(0, base, h, 0, w + 0.03, night, 21)
  for (let j = 0; j < 7; j++) {
    const y = base + step * j
    f.box(granite, 0, y + 0.52, 0.1, w + 0.2, 1.04, 0.3)
    f.panel(0, y, y + 1.05, 0.27, w + 0.2, granite, 34)
    f.panel(0, y + 1.05, y + step, 0.045, w, night, 51)
  }
  f.box(granite, 0, h + 0.12, 0.05, w + 0.24, 0.5, 0.5)
  if (w < 4) return
  const n = Math.max(1, Math.round(w / 5.2)),
    bay = w / n
  for (let i = 0; i < n; i++) {
    const x = middle(i, n, w)
    f.panel(x, 0.24, 3.5, 0.05, bay - 1.35, 0x23272c, 55)
    f.panel(x, 3.86, 5.7, 0.05, bay - 1.35, 0x2b3036, 50)
    f.box(deep, x - bay / 2, base / 2, 0.16, 0.86, base, 0.5)
  }
}

// Four floors along the street: shop, tall window, three small ones, open attic.
function wing(f, from, to, h) {
  const w = to - from,
    m = (from + to) / 2,
    n = Math.max(1, Math.round(w / 3.7)),
    bay = w / n
  for (let i = 0; i < n; i++) {
    const x = m + middle(i, n, w)
    f.panel(x, 0.26, 3.62, 0.06, bay - 0.9, 0x34373a, 55)
    f.panel(x, 4.62, 7.7, 0.06, bay - 1.2, 0x3b3f42, 50)
    f.panel(x, 8.72, 10.1, 0.06, bay - 0.8, 0x3b3f42, 50)
    for (const s of [-1, 1]) f.box(basalt, x + s * (bay - 0.8) * 0.17, 9.41, 0.1, 0.3, 1.4, 0.2)
    f.panel(x, 11.66, h - 0.62, 0.06, bay - 0.5, 0x2e3032, 21)
    f.box(basalt, x - bay / 2, 5.4, 0.13, 0.56, 10.4, 0.36)
    f.box(basalt, x - bay / 2, h - 1.5, 0.1, 0.44, 2.2, 0.3)
  }
  f.box(basalt, m + w / 2, 5.4, 0.13, 0.56, 10.4, 0.36)
  for (const [y, t, d] of [[4.12, 0.62, 0.5], [8.26, 0.34, 0.36], [10.84, 0.5, 0.62], [11.28, 0.3, 0.94], [h - 0.28, 0.56, 0.72]])
    f.box(joint, m, y, d * 0.3, w + 0.1, t, d)
}

// One face of the corner tower with half of the shoulder beside it. s says on which side of the
// face the open corner is.
const size = 13.4,
  top = 23.2,
  shoulder = 6.2,
  crest = 16.2
function towerFace(f, x, s) {
  const n = 5,
    w = size,
    bay = w / n
  f.panel(x, 0, top, 0.42, w + 0.02, basalt, 32)
  // The low colonnade in front, with a balustrade on it.
  f.panel(x, 0.3, 4.9, 0.47, w - 1.1, 0x2c3033, 55)
  f.box(joint, x, 0.16, 0.85, w + 0.9, 0.32, 1.1)
  f.box(basalt, x, 5.62, 0.85, w + 0.9, 1.1, 1.1)
  f.box(joint, x, 6.24, 0.9, w + 1.2, 0.18, 1.3)
  f.panel(x, 6.34, 7.12, 1.24, w + 0.6, basalt, 45)
  f.box(basalt, x, 7.2, 1.16, w + 0.8, 0.2, 0.36)
  // Glass from the terrace to the fourth floor, one more floor, then the open gallery.
  for (let i = 0; i < n; i++) {
    const u = x + middle(i, n, w)
    f.panel(u, 7.0, 15.5, 0.47, bay - 0.95, 0x54626b, 51)
    f.panel(u, 16.25, 18.9, 0.47, bay - 0.95, 0x54626b, 50)
    f.panel(u, 19.95, 22.1, 0.47, bay - 0.55, 0x2b2c2e, 21)
    f.panel(u, 19.95, 20.72, 0.62, bay - 0.5, basalt, 45)
  }
  for (let i = 0; i <= n; i++) {
    const u = x + (i / n - 0.5) * (w - 0.6)
    f.box(basalt, u, 2.7, 1.05, 0.62, 4.8, 0.62)
    f.box(basalt, u, 13.1, 0.55, 0.72, 12.1, 0.5)
    f.box(basalt, u, 21, 0.58, 0.46, 2.3, 0.36)
  }
  for (const [y, t, d] of [[19.36, 0.5, 0.7], [19.74, 0.24, 1], [22.5, 0.6, 0.8], [22.98, 0.36, 1.3]])
    f.box(joint, x, y, 0.42 + d * 0.3, w + d * 0.6, t, d)
  // The shoulder: a blind block of stone, on its far side a slit of glass from bottom to top.
  const m = x - s * (w + shoulder) * 0.5
  f.box(basalt, m, crest / 2, -1.2, shoulder, crest, 3)
  f.panel(m, 0, crest, 0.33, shoulder, basalt, 32)
  f.panel(m - s * 1.5, 1.4, crest - 1.7, 0.36, 1.15, 0x54626b, 51)
  for (const k of [-1, 1]) f.box(basalt, m - s * 1.5 + k * 0.86, crest / 2 - 0.2, 0.42, 0.46, crest - 1.2, 0.36)
  f.box(joint, m, crest - 0.5, 0.36, shoulder + 0.4, 0.5, 0.6)
  f.box(joint, m, crest - 0.12, 0.42, shoulder + 0.7, 0.3, 1)
}
export function basaltWall(f, h, w, edge) {
  f.panel(0, 0, h, 0.021, w + 0.03, basalt, 32)
  if (edge > 2) {
    f.box(joint, 0, h - 0.28, 0.2, w, 0.56, 0.72)
    if (w < 5) return
    const n = Math.max(1, Math.round(w / 4))
    for (let i = 0; i < n; i++) for (const [lo, hi] of [[0.5, 3.4], [4.7, 7.5], [8.7, 11]]) f.panel(middle(i, n, w), lo, hi, 0.06, 1.7, 0x3b3f42, lo < 1 ? 55 : 50)
    return
  }
  // The tower stands where wall 1 ends and wall 2 begins.
  const s = edge === 1 ? 1 : edge === 2 ? -1 : 0
  if (!s) return wing(f, -w / 2, w / 2, h)
  const cut = w / 2 - size - shoulder
  s > 0 ? wing(f, -w / 2, cut, h) : wing(f, -cut, w / 2, h)
  towerFace(f, s * (w / 2 - size / 2), s)
  if (s > 0) f.box(basalt, w / 2 - size / 2, top / 2 + 5, -size / 2, size, top - 10, size)
}
