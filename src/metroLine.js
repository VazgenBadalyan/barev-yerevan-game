// The Yerevan metro as a line: where it runs, what it runs through, where it stops and how
// a train moves along it. No pictures here, so tests can ride from end to end.
import line from './metroLine.json' with { type: 'json' }

const { hypot, atan2, abs, min, max, sqrt, sin, cos } = Math

// at: a point of the platform in the numbers of the city, or past its edge.
// gate: true when you can walk out into the city of the game there.
export const stops = [
  { id: 'barekamutyun', name: 'Barekamutyun', hy: 'Բարեկամություն', ru: 'Барекамутюн', at: [-7701, 1674], gate: true },
  { id: 'baghramyan', name: 'Marshal Baghramyan', hy: 'Մարշալ Բաղրամյան', ru: 'Маршал Баграмян', at: [-6605, 2279], gate: true },
  { id: 'yeritasardakan', name: 'Yeritasardakan', hy: 'Երիտասարդական', ru: 'Еритасардакан', at: [-5584, 2865], gate: true },
  { id: 'republic', name: 'Republic Square', hy: 'Հանրապետության Հրապարակ', ru: 'Площадь Республики', at: [-5954, 3824], gate: true },
  { id: 'andranik', name: 'Zoravar Andranik', hy: 'Զորավար Անդրանիկ', ru: 'Зоравар Андраник', at: [-6239, 4527], gate: true },
  { id: 'david', name: 'Sasuntsi David', hy: 'Սասունցի Դավիթ', ru: 'Сасунци Давид', at: [-6668, 6375], gate: true, open: true },
  { id: 'gortsaranain', name: 'Gortsaranain', hy: 'Գործարանային', ru: 'Горцаранаин', at: [-7392, 7878], open: true },
  { id: 'shengavit', name: 'Shengavit', hy: 'Շենգավիթ', ru: 'Шенгавит', at: [-8482, 7451] },
  { id: 'nzhdeh', name: 'Garegin Nzhdeh Square', hy: 'Գարեգին Նժդեհի Հրապարակ', ru: 'Площадь Гарегина Нжде', at: [-8702, 6801] },
  { id: 'charbakh', name: 'Charbakh', hy: 'Չարբախ', ru: 'Чарбах', at: [-9766, 7916], open: true, branch: true },
]
export const stopOf = (id) => stops.findIndex((q) => q.id === id)

// A way with its length: at(s) says where it is after s metres, which way it goes
// (0 north, PI / 2 east) and what it runs through.
export function track(points) {
  const s = [0]
  for (let i = 1; i < points.length; i++) s.push(s[i - 1] + hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  const length = s.at(-1)
  const step = length / (points.length - 1)
  function piece(d) {
    let i = min(points.length - 2, max(0, Math.floor(d / step)))
    while (i > 0 && s[i] > d) i--
    while (i < points.length - 2 && s[i + 1] < d) i++
    return i
  }
  const heading = (i) => {
    const a = points[max(0, i - 1)], b = points[min(points.length - 1, i + 1)]
    return atan2(b[0] - a[0], a[1] - b[1])
  }
  return {
    points, length,
    at(d) {
      const i = piece(d), a = points[i], b = points[i + 1], t = (d - s[i]) / (s[i + 1] - s[i] || 1)
      const from = heading(i), turn = atan2(sin(heading(i + 1) - from), cos(heading(i + 1) - from))
      return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: from + turn * max(0, min(1, t)), kind: line.kinds[(t > 0.5 ? b : a)[2]] }
    },
    nearest(x, z) {
      let best = 0, d = Infinity
      for (let i = 1; i < points.length; i++) {
        const [a, b] = points[i - 1], [c, e] = points[i], l = (c - a) ** 2 + (e - b) ** 2 || 1, t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l))
        const far = hypot(a + (c - a) * t - x, b + (e - b) * t - z)
        if (far < d) [best, d] = [s[i - 1] + (s[i] - s[i - 1]) * t, far]
      }
      return { s: best, d }
    },
  }
}

// Shengavit is where the line parts: one arm goes to Nzhdeh Square, a shuttle to Charbakh.
const main = line.main, join = (() => {
  const [x, z] = line.branch[0]
  let best = 0
  main.forEach((p, i) => hypot(p[0] - x, p[1] - z) < hypot(main[best][0] - x, main[best][1] - z) && (best = i))
  return best
})()
// The points of the switch lie on a soft curve, as rails do.
function soft(points, middle, wide = 8, times = 30) {
  const p = points.map((q) => [...q])
  for (let n = 0; n < times; n++)
    for (let i = max(1, middle - wide); i < min(p.length - 1, middle + wide); i++) for (const k of [0, 1]) p[i][k] = (p[i - 1][k] + 2 * p[i][k] + p[i + 1][k]) / 4
  return p
}
// Each way ends some metres behind its last station, or a train would stop at the very end.
export const ways = { main: track(main), branch: track(soft([...main.slice(0, join), ...line.branch], join)) }
export const routes = {
  main: { way: ways.main, calls: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  // The shuttle turns at Shengavit.
  shuttle: { way: ways.branch, calls: [7, 9] },
}
for (const route of Object.values(routes)) route.stops = route.calls.map((i) => ({ i, s: route.way.nearest(...stops[i].at).s }))
export const between = (route, a, b) => abs(routes[route].stops[b].s - routes[route].stops[a].s)

// A train leaves gently, runs at up to 70 km/h, slower in the open, and brakes evenly.
export const motion = { speed: 19.5, start: 0.95, brake: 0.95 }
// How far a train is after t seconds on a way of "far" metres, how fast, and whether it is there.
export function ride(far, t, { speed, start, brake } = motion) {
  const top = min(speed, sqrt((2 * far * start * brake) / (start + brake)))
  const a = top / start, b = top / brake, cruise = (far - (top * (a + b)) / 2) / top, whole = a + cruise + b
  if (t <= 0) return { s: 0, v: 0, whole, done: false }
  if (t >= whole) return { s: far, v: 0, whole, done: true }
  if (t < a) return { s: (start * t * t) / 2, v: start * t, whole, done: false }
  if (t < a + cruise) return { s: (top * a) / 2 + top * (t - a), v: top, whole, done: false }
  const left = whole - t
  return { s: far - (brake * left * left) / 2, v: brake * left, whole, done: false }
}
export const lineCredit = line.credit
