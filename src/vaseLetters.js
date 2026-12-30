// The pen hand of the round vases: every letter is a handful of brush strokes, drawn anew
// by this code after the look of the real ones. Short upright bars stand close together
// like a fence, a hair of ink joins them, and now and then one stroke runs far up or down.
// Layout is plain arithmetic, so that tests can read what is on a vase.
const { PI, sin, cos, max, min, abs, floor, hypot } = Math
const TAU = PI * 2

function dice(seed) {
  let s = (seed * 2654435761) | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Three texts, all free of rights, spelled as in Armenian Wikisource. The first is the one
// on her own vases, in the spelling that is painted on them.
export const texts = [
  {
    id: 'krunk',
    name: 'Krunk, the crane',
    hy: 'Կռունկ',
    by: 'A pilgrim’s song',
    lines: [
      'կռունկ ուստի կուգաս ծառա եմ ձայնիդ', 'կռունկ մեր աշխարհեն խապրիկ մը չունիս', 'մի վազեր երամիդ շուտով կու հասնիս', 'կռունկ մեր աշխարհեն խապրիկ մը չունիս',
      'թողել եմ ու եկել մլքերս ու այգիս', 'քանի որ ախ կանեմ կու քաղվի հոգիս', 'կռունկ պահ մի կացիր ձայնիկդ ի հոգիս', 'կռունկ մեր աշխարհեն խապրիկ մը չունիս',
      'քեզ բան հարցնողին չես աներ տալապ', 'ձայնիկդ անուշ կուգա քան զջրի տոլապ', 'կռունկ պաղտատ կիջնուս կամ թե ի Հալապ', 'կռունկ մեր աշխարհեն խապրիկ մը չունիս',
      'սրտերնիս կամեցավ ելանք գնացանք', 'այս սուտ աստնվորիս բաներն իմացանք', 'աղուհացկեր մարդկանց կարոտ մնացանք', 'կռունկ մեր աշխարհեն խապրիկ մը չունիս',
      'աշունն է մոտեցեր գնալու ես թետպիր', 'երամ ես ժողվեր հազարներ ու բյուր', 'ինձ պատասխան չտվիր ելար գնացիր', 'կռունկ մեր աշխարհեն գնա հեռացիր',
    ],
  },
  {
    id: 'sayat',
    name: 'I went round the whole world',
    hy: 'Թամամ աշխարհ',
    by: 'A song by Sayat-Nova',
    lines: [
      'թամամ աշխարհ պտուտ էկա չթողի Հաբաշ նազանի', 'չտեսա քու դիդարի պես դուն դիփունեն բաշ նազանի',
      'թե խամ հագնիս թե զար հագնիս կու շինիս ղումաշ նազանի', 'էնդու համա քու տեսնողն ասում է վաշ վաշ նազանի',
      'դուն պատվական ջավահիր իս էրնեկ քու առնողին ըլի', 'ով կու գթնե ախ չի քաշի վայ քու կորցնողին ըլի',
      'ափսուս վուր շուտով միռիլ է լուսն քու ծնողին ըլի', 'ապրիլ էր մեկ էլ էր բերի քիզի պես նաղաշ նազանի',
    ],
  },
  {
    id: 'charents',
    name: 'Of my sweet Armenia',
    hy: 'Ես իմ անուշ Հայաստանի',
    by: 'A poem by Yeghishe Charents',
    lines: [
      'ես իմ անուշ Հայաստանի արևահամ բարն եմ սիրում', 'մեր հին սազի ողբանվագ լացակումած լարն եմ սիրում', 'արնանման ծաղիկների ու վարդերի բույրը վառման', 'ու նաիրյան աղջիկների հեզաճկուն պարն եմ սիրում',
      'սիրում եմ մեր երկինքը մուգ ջրերը ջինջ լիճը լուսե', 'արևն ամռան ու ձմեռվա վիշապաձայն բուքը վսեմ', 'մթում կորած խրճիթների անհյուրընկալ պատերը սև', 'ու հնամյա քաղաքների հազարամյա քարն եմ սիրում',
    ],
  },
]
export const textOf = (id) => texts.find((q) => q.id === id) ?? texts[0]

// ---- The letters. 1 is the height of a short bar, 0 the line they stand on. ----
// A stroke is a list of [x, y, width]; between the points the brush goes in a soft curve.
const P = 0.42
const bar = (x, top = 1, foot = 0, w = 0.21) => [[x, top, w * 0.82], [x, top - 0.24 * (top - foot), w], [x, foot + 0.3 * (top - foot), w * 0.96], [x, foot, w * 0.72]]
const long = (x, top, foot, w = 0.2) => [[x, top, w * 0.7], [x, top - 0.35, w * 1.06], [x, (top + foot) / 2, w * 0.86], [x, foot + 0.35, w * 0.62], [x, foot, w * 0.36]]
// The hair that joins two bars, below or above.
const low = (x) => [[x + 0.02, 0.05, 0.1], [x + 0.17, 0.08, 0.06], [x + P - 0.04, 0.36, 0.05]]
const high = (x) => [[x + 0.02, 0.6, 0.06], [x + 0.2, 0.9, 0.08], [x + P, 0.98, 0.1]]
// The tail far under the line, a wave from left to right.
const wave = (x, y = 0) => [[x - 0.36, y - 0.62, 0.15], [x - 0.08, y - 0.7, 0.17], [x + 0.2, y - 1.02, 0.14], [x + 0.5, y - 1.2, 0.1], [x + 0.86, y - 0.92, 0.045]]
const vee = (x, y = 0) => [[x - 0.3, y - 0.5, 0.13], [x - 0.12, y - 0.78, 0.13], [x + 0.16, y - 1.14, 0.12], [x + 0.36, y - 1.2, 0.09], [x + 0.62, y - 0.86, 0.04]]
const foot = (x) => [[x, 0.06, 0.1], [x + 0.2, 0.0, 0.09], [x + 0.36, 0.14, 0.05]]

// letter: [advance, strokes in the order of the hand]
const letters = {
  ա: [2 * P, bar(0), low(0), bar(P), low(P), bar(2 * P)],
  բ: [P + 0.08, long(0, 1, -0.98, 0.22), high(0), bar(P, 1, 0.42), [[0.02, 0.06, 0.09], [0.26, 0.04, 0.1], [0.58, 0.16, 0.05]]],
  գ: [P + 0.1, bar(0, 1, 0.12), high(0), long(P, 1, -0.92), [[-0.02, 0.1, 0.1], [0.4, 0.06, 0.1], [0.76, 0.18, 0.06]]],
  դ: [P + 0.12, bar(0), high(0), long(P, 1, -0.92), [[P + 0.02, 0.1, 0.09], [P + 0.2, 0.05, 0.09], [P + 0.36, 0.16, 0.05]]],
  ե: [P, bar(0, 1.86, 0, 0.22), [[0.04, 1.26, 0.08], [0.18, 1.32, 0.14], [0.4, 1.52, 0.07]], low(0), bar(P, 0.92)],
  զ: [P, bar(0, 1.04, 0.02, 0.24), low(0), long(P, 1, -0.95), wave(P, -0.32)],
  է: [P * 0.9, bar(0, 1.7, 0.02), [[0.02, 1.02, 0.08], [0.2, 1.08, 0.13], [0.4, 1.2, 0.06]], [[0.02, 0.04, 0.12], [0.24, -0.04, 0.12], [0.28, -0.32, 0.11], [0.12, -0.6, 0.05]]],
  ը: [P + 0.1, long(0, 1, -0.62), high(0), bar(P, 1, 0.08), [[-0.3, -0.52, 0.12], [-0.02, -0.62, 0.14], [0.24, -0.98, 0.12], [0.74, -0.86, 0.045]]],
  թ: [2 * P, long(0, 1, -1.05), high(0), bar(P), low(P), [[P + 0.02, 0.62, 0.08], [P + 0.24, 0.72, 0.12], [2 * P + 0.02, 0.4, 0.12], [2 * P - 0.12, 0.02, 0.09]]],
  ժ: [P + 0.16, [[0.12, 1.02, 0.09], [-0.04, 0.72, 0.17], [-0.02, 0.22, 0.17], [0.16, 0.02, 0.11], [0.36, 0.3, 0.05]], bar(P, 1.84, 0.02), [[P, 0.96, 0.08], [P + 0.17, 1.0, 0.12], [P + 0.34, 1.12, 0.05]]],
  ի: [P, long(0, 1.92, -1.0, 0.23), high(0), bar(P)],
  լ: [P * 0.62, long(0, 1, -0.7), vee(0.06)],
  խ: [2 * P, long(0, 1.92, -1.0, 0.23), high(0), bar(P), low(P), bar(2 * P)],
  ծ: [P + 0.14, [[0.3, 1.02, 0.1], [0.04, 0.82, 0.17], [0, 0.3, 0.17], [0.16, 0.0, 0.12], [0.4, 0.16, 0.14], [0.47, 0.66, 0.17], [0.3, 1.02, 0.12], [0.1, 1.32, 0.13], [0.34, 1.7, 0.08]], [[0.32, 1.0, 0.08], [0.56, 1.02, 0.12], [0.8, 1.14, 0.05]]],
  կ: [P, bar(0, 1.9, 0.02, 0.2), low(0), long(P, 1, -1.05, 0.22)],
  հ: [P, bar(0, 1.92, 0, 0.23), high(0), bar(P)],
  ձ: [P + 0.12, [[0.02, 1.78, 0.17], [0.08, 1.48, 0.14], [0.36, 1.3, 0.11], [0.5, 0.94, 0.17], [0.52, 0.02, 0.15]], [[0.46, 0.96, 0.07], [0.14, 0.8, 0.15], [0, 0.34, 0.18], [0.14, 0.02, 0.13], [0.46, 0.26, 0.06]]],
  ղ: [P, bar(0), high(0), long(P, 1, -0.74), vee(P - 0.02, -0.08)],
  ճ: [P + 0.1, [[0.52, 1.72, 0.08], [0.26, 1.74, 0.15], [0.06, 1.32, 0.17], [0.02, 0.5, 0.18], [0.04, 0.02, 0.15]], [[-0.16, 0.98, 0.07], [0.2, 1.02, 0.11], [0.48, 1.02, 0.1]], bar(P + 0.04, 1, 0.02), low(0.02)],
  մ: [P + 0.04, bar(0, 1, 0.02), low(0), bar(P + 0.02, 1.78, 0), [[P + 0.04, 1.34, 0.07], [P + 0.2, 1.48, 0.13], [P + 0.42, 1.78, 0.05]]],
  յ: [P * 0.56, long(0, 1, -0.62), [[-0.28, -0.62, 0.1], [-0.02, -0.56, 0.14], [0.1, -0.78, 0.12], [0.3, -1.22, 0.04]]],
  ն: [P + 0.1, [[-0.2, 1.86, 0.17], [-0.16, 1.58, 0.16], [0.02, 1.3, 0.12], [0.16, 1.2, 0.12], [0.18, 0.86, 0.18], [0.16, 0.02, 0.16]], low(0.15), bar(P + 0.14)],
  շ: [P + 0.16, [[0, 0.62, 0.12], [0.06, 0.94, 0.15], [0.28, 1.04, 0.13], [0.46, 0.76, 0.18], [0.4, 0.12, 0.17], [0.22, -0.5, 0.12], [0.02, -0.94, 0.05]], wave(0.12, -0.12)],
  ո: [P, bar(0), high(0), bar(P)],
  չ: [P + 0.06, [[-0.04, 0.86, 0.17], [0.16, 0.98, 0.17], [0.34, 0.74, 0.16], [0.24, 0.2, 0.15], [0.06, -0.38, 0.11], [-0.12, -0.8, 0.05]], wave(0.04, 0)],
  պ: [2 * P, bar(0), low(0), bar(P), low(P), long(2 * P, 1, -1.0)],
  ջ: [P + 0.1, bar(0, 0.98, 0.04), high(0), low(0), [[P, 1.02, 0.16], [P + 0.03, 0.5, 0.18], [P - 0.04, -0.2, 0.14], [P - 0.22, -0.9, 0.05]], vee(P - 0.16, -0.18)],
  ռ: [P + 0.2, bar(0), high(0), bar(P, 1, 0.1), foot(P)],
  ս: [P, bar(0), low(0), bar(P)],
  վ: [P + 0.1, bar(0, 1, 0.02), low(0), long(P, 1.86, -0.95, 0.22), [[P - 0.02, -0.72, 0.07], [P + 0.16, -0.74, 0.1], [P + 0.42, -0.98, 0.04]]],
  տ: [2 * P, bar(0), low(0), bar(P), high(P), bar(2 * P)],
  ր: [P, long(0, 1, -1.0, 0.21), high(0), bar(P, 0.98, 0.18, 0.18)],
  ց: [P, bar(0), low(0), long(P, 1, -0.6, 0.21), [[P - 0.42, -0.62, 0.15], [P - 0.14, -0.6, 0.15], [P + 0.06, -0.66, 0.11], [P + 0.02, -0.98, 0.1], [P + 0.16, -1.42, 0.04]]],
  ւ: [0.14, bar(0, 0.98, 0), [[0.02, 0.05, 0.08], [0.16, 0.16, 0.05]]],
  փ: [2 * P, bar(0), low(0), long(P, 1.9, -1.0, 0.22), high(P), bar(2 * P)],
  ք: [P + 0.14, long(0.24, 1.86, -1.1, 0.23), [[-0.1, 0.34, 0.14], [0, 0.06, 0.15], [0.28, 0.04, 0.12], [0.62, 0.24, 0.05]], [[0.26, 0.72, 0.07], [0.46, 0.96, 0.12], [0.58, 0.6, 0.1]]],
  օ: [P + 0.02, bar(0, 0.94, 0.06), high(0), low(0), bar(P)],
  ֆ: [2 * P, bar(0, 0.92, 0.1), high(0), long(P, 1.9, -1.0, 0.22), low(P), bar(2 * P, 0.92, 0.1)],
  և: [P + 0.12, bar(0, 1.86, 0), low(0), bar(P, 1, 0), foot(P)],
  Հ: [P + 0.62, [[0.2, 1.92, 0.12], [0.22, 1.66, 0.24], [-0.04, 1.42, 0.24], [-0.1, 1.2, 0.18], [0.1, 1.14, 0.18], [0.16, 0.62, 0.18], [0.34, 0.12, 0.17], [0.62, -0.06, 0.14], [0.9, 0.12, 0.06]]],
  ',': [0.16, [[0.04, 0.12, 0.16], [0, -0.22, 0.05]]],
}
export const knows = (c) => c === ' ' || c in letters
const next = 0.41, gap = 1.3
export const wide = (word) => [...word].reduce((x, c) => x + (letters[c]?.[0] ?? 0) + next, -next)

// One letter by itself, x-height size.
export const letterStrokes = (c, size, seed = 1) => {
  const roll = dice(seed)
  return letters[c].slice(1).map((points) => ({ letter: 0, ink: 0.45 + roll() * 0.5, pts: points.map(([x, y, w]) => [(x + 0.07 * y) * size, y * size, w * size]) }))
}

// ---- Rows on a vase ----
// outline: [[r, y], …] in metres from the foot to the mouth.
// A few measured points become a line without corners. Steps between them follow the
// distance, so that the short foot does not swing out.
export function rounded(outline, fine = 5) {
  const out = [], n = outline.length
  if (n < 3) return outline
  for (let i = 0; i + 1 < n; i++) {
    const p1 = outline[i], p2 = outline[i + 1], p0 = outline[i - 1] ?? p1.map((v, k) => 2 * v - p2[k]), p3 = outline[i + 2] ?? p2.map((v, k) => 2 * v - p1[k])
    const d = [[p0, p1], [p1, p2], [p2, p3]].map(([a, b]) => max(1e-5, Math.sqrt(hypot(b[0] - a[0], b[1] - a[1]))))
    const t1 = d[0], t2 = t1 + d[1], t3 = t2 + d[2]
    for (let k = 0; k < fine; k++) {
      const t = t1 + (k / fine) * d[1]
      out.push([0, 1].map((c) => {
        const a1 = p0[c] + ((p1[c] - p0[c]) * t) / t1, a2 = p1[c] + ((p2[c] - p1[c]) * (t - t1)) / d[1], a3 = p2[c] + ((p3[c] - p2[c]) * (t - t2)) / d[2]
        const b1 = a1 + ((a2 - a1) * t) / t2, b2 = a2 + ((a3 - a2) * (t - t1)) / (t3 - t1)
        return b1 + ((b2 - b1) * (t - t1)) / d[1]
      }))
    }
  }
  out.push(outline.at(-1))
  // Higher and higher, never back.
  for (let i = 1; i < out.length; i++) if (out[i][1] < out[i - 1][1]) out[i][1] = out[i - 1][1]
  return out
}
// The way along the wall, from the mouth (0) down to the foot, in metres.
export function wall(outline) {
  const pts = [...rounded(outline)].reverse(), way = [0]
  for (let i = 1; i < pts.length; i++) way.push(way[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const long = way.at(-1)
  function at(s) {
    s = max(0, min(long, s))
    let i = 1
    while (i < pts.length - 1 && way[i] < s) i++
    const t = (s - way[i - 1]) / (way[i] - way[i - 1] || 1), [r0, y0] = pts[i - 1], [r1, y1] = pts[i]
    return { r: r0 + (r1 - r0) * t, y: y0 + (y1 - y0) * t, dr: (r1 - r0) / (way[i] - way[i - 1] || 1), dy: (y1 - y0) / (way[i] - way[i - 1] || 1) }
  }
  return { long, at, pts }
}
// Every row of pencil: the first right under the mouth, the last above the foot.
export function rowsOn(outline, { size = 0.0055, pitch = 0.0163 } = {}) {
  const side = wall(outline), rows = []
  // The foot ring and the turn above it stay free.
  let end = side.long
  while (end > 0 && side.at(end).r < 0.0365) end -= 0.0005
  const first = size * 2.15, last = end - size * 0.35, count = max(3, Math.round((last - first) / pitch) + 1)
  for (let i = 0; i < count; i++) {
    const s = first + ((last - first) * i) / (count - 1)
    rows.push({ s, r: max(0.012, side.at(s).r) })
  }
  return { rows, size, side }
}

// How dark a stroke is, so many strokes after the cup.
export const inkAfter = (n) => 0.3 + 0.4 * Math.exp(-n / 13) + 0.34 * Math.exp(-n / 1.3)

// The whole vase as strokes, in the order they are written.
// Each: { row, word, letter, pts: [[x, up, width]…] metres round the place { turn, s },
//         ink: 0 pale … 1 dark, from, to: when, counted in letters }
export function written(text, seed = 1, outline = krunkOutline, options = {}) {
  const { rows, size, side } = rowsOn(outline, options), roll = dice(seed), words = textOf(text).lines.join(' ').split(' ')
  const strokes = [], lines = []
  let next1 = 0, count = 0, dry = 0, last = 14, wordCount = 0
  rows.forEach(({ s, r }, row) => {
    // The first row begins in front, the others a little further each time.
    const round = TAU * r, begin = -0.15 + row * 0.16 + (row ? (roll() - 0.5) * 0.5 : 0), list = []
    let used = 0
    while (list.length < 40) {
      const w = words[next1 % words.length], width = wide(w) * size
      if (used + width + gap * size * 0.8 > round && list.length) break
      list.push([w, width])
      used += width + gap * size
      next1++
    }
    const air = min(gap * size * 2.1, gap * size + (round - used) / list.length)
    const from = count
    let x = 0
    for (const [word, width] of list) {
      const turn = begin + (x + width / 2) / r, lift = (roll() - 0.5) * size * 0.34, climb = (roll() - 0.42) * 0.07, tall = 0.94 + roll() * 0.14, lean = 0.07 + (roll() - 0.5) * 0.16
      let at = -width / 2
      for (const c of word) {
        const [advance, ...parts] = letters[c]
        const sway = (roll() - 0.5) * 0.07, high = tall * (0.95 + roll() * 0.12), n = parts.length
        parts.forEach((points, k) => {
          const tilt = lean + sway + (roll() - 0.5) * 0.08, more = 1 + (roll() - 0.5) * 0.12, fat = 0.92 + roll() * 0.34, dx = (roll() - 0.5) * 0.05, dy = (roll() - 0.5) * 0.08
          const pts = points.map(([px, py, w]) => {
            const up = (py * more + dy) * high * size, along = at + (px + dx + tilt * py) * size
            return [along, up + lift + climb * along, w * fat * size]
          })
          // One or two strokes are nearly black, a dozen are blue and get paler, and then
          // the brush is in the cup again.
          const ink = max(0.1, min(1, inkAfter(dry) + (roll() - 0.5) * 0.16))
          if (hypot(pts.at(-1)[0] - pts[0][0], pts.at(-1)[1] - pts[0][1]) > size * 0.7) dry++
          if (dry > last) [dry, last] = [0, 9 + roll() * 13]
          strokes.push({ row, word: wordCount, letter: count, c, turn, s, r, pts, ink, from: count + k / n, to: count + (k + 0.86) / n })
        })
        at += (advance + next) * size
        count++
      }
      wordCount++
      count += 0.9
      x += width + air
    }
    lines.push({ row, s, r, begin, from, to: count, words: list.map(([w]) => w) })
  })
  return { strokes, lines, side, size, length: count }
}

// ---- Painting ----
// Points on the soft curve through the points of a stroke.
export function curve(pts, fine = 6) {
  const out = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(pts.length - 1, i + 2)]
    for (let k = 0; k < fine; k++) {
      const t = k / fine, t2 = t * t, t3 = t2 * t
      out.push(b.map((q, j) => 0.5 * (2 * q + (c[j] - a[j]) * t + (2 * a[j] - 5 * q + 4 * c[j] - d[j]) * t2 + (3 * q - a[j] - 3 * c[j] + d[j]) * t3)))
    }
  }
  out.push(pts.at(-1))
  return out
}

// A brush for a canvas that is laid round the vase: left to right once around, top to
// bottom from the mouth to the foot. colours: 'mask' keeps how much ink there is (red:
// ink, green: where, blue: free) for the material of the mission; otherwise a list of
// colours from pale to dark for a picture that is used as it is.
export function brushOn(canvas, side, colours = 'mask') {
  const g = canvas.getContext('2d'), { width: W, height: H } = canvas, mask = colours === 'mask'
  const mix = (d) => {
    if (mask) return (a) => `rgba(${Math.round(255 * d * a)},${Math.round(255 * a)},0,1)`
    const q = min(0.999, max(0, d)) * (colours.length - 1), i = floor(q), t = q - i, c = colours[i].map((v, k) => Math.round(v + (colours[i + 1][k] - v) * t))
    return (a) => `rgba(${c},${a})`
  }
  if (mask) g.globalCompositeOperation = 'lighten'
  g.lineCap = 'round'
  // Where a point of a letter lies on the canvas.
  const put = ({ turn, s }, x, up) => {
    const v = s - up
    return [((turn + x / max(0.008, side.at(v).r)) / TAU) * W, (v / side.long) * H]
  }
  return {
    g, put,
    // part: how much of the stroke is drawn already. Gives the box it lies in.
    stroke(q, part = 1, ink = q.ink, shift = 0) {
      const line = curve(q.pts), n = max(2, Math.ceil(line.length * part)), left = [], right = [], middle = []
      const box = [Infinity, Infinity, -Infinity, -Infinity]
      for (let i = 0; i < n; i++) {
        const [x, y, w] = line[i], a = line[max(0, i - 1)], b = line[min(line.length - 1, i + 1)]
        const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, k = (max(0.0001, w) / 2) * (0.84 + 0.2 * ink)
        const up = y + shift
        left.push(put(q, x - (dy / l) * k, up + (dx / l) * k))
        right.push(put(q, x + (dy / l) * k, up - (dx / l) * k))
        middle.push([...put(q, x, up), k])
      }
      for (const [x, y] of [...left, ...right]) {
        box[0] = min(box[0], x)
        box[1] = min(box[1], y)
        box[2] = max(box[2], x)
        box[3] = max(box[3], y)
      }
      const [x0, y0] = middle[0], [x1, y1] = middle.at(-1)
      // More ink gathers where the brush stops. A dry brush lets the white through.
      const cover = 0.72 + 0.28 * min(1, ink * 2.2), tone = mix(ink), end = mix(min(1, ink * 1.16 + 0.03)), start = mix(ink * 0.92)
      const fill = g.createLinearGradient(x0, y0, x1, y1 + 0.01)
      fill.addColorStop(0, start(cover))
      fill.addColorStop(0.45, tone(cover * (0.94 + 0.06 * ink)))
      fill.addColorStop(1, end(min(1, cover * 1.06)))
      const laps = [0]
      if (box[0] < 4) laps.push(W)
      if (box[2] > W - 4) laps.push(-W)
      if (box[0] < 4 - W) laps.push(2 * W)
      if (box[2] > 2 * W - 4) laps.push(-2 * W)
      const round = (e, i) => {
        const k = e[2], [ax] = put(q, 0, 0), [bx] = put(q, k, 0)
        g.ellipse(e[0], e[1], max(0.3, abs(bx - ax)), max(0.3, (k / side.long) * H), 0, 0, TAU)
      }
      for (const lap of laps) {
        g.save()
        g.translate(lap, 0)
        g.fillStyle = fill
        g.beginPath()
        left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
        for (let i = right.length - 1; i >= 0; i--) g.lineTo(...right[i])
        g.closePath()
        g.fill()
        // Round ends, as a full brush leaves them.
        g.fillStyle = start(cover)
        g.beginPath()
        round(middle[0])
        g.fill()
        g.fillStyle = end(min(1, cover * 1.06))
        g.beginPath()
        round(middle.at(-1))
        g.fill()
        // Fine lines of hairs in a dry stroke.
        if (ink < 0.5 && !mask && middle.length > 4) {
          g.globalAlpha = 0.35
          g.strokeStyle = 'rgba(243,239,232,.8)'
          g.lineWidth = max(0.5, W / 5200)
          g.beginPath()
          middle.forEach(([x, y, k], i) => {
            const o = ((q.letter * 7.3) % 1) - 0.5
            const px = x + o * k * (W / (TAU * q.r))
            i > 1 && i < middle.length - 1 ? g.lineTo(px, y) : g.moveTo(px, y)
          })
          g.stroke()
          g.globalAlpha = 1
        }
        g.restore()
      }
      return laps.map((lap) => [box[0] + lap - 3, box[1] - 3, box[2] + lap + 3, box[3] + 3])
    },
    clear() {
      g.save()
      g.globalCompositeOperation = 'source-over'
      if (mask) {
        g.fillStyle = '#000'
        g.fillRect(0, 0, W, H)
      } else g.clearRect(0, 0, W, H)
      g.restore()
    },
  }
}

// Cobalt under a clear glaze: a full brush is nearly black, an empty one a clear blue.
export const cobalt = [[112, 150, 204], [62, 104, 178], [36, 72, 154], [24, 46, 122], [18, 26, 84], [26, 17, 46]]
// Dark blue letters on nothing, laid round the vase, for shelves and pictures.
export function letterMap(text = 'krunk', seed = 1, { width = 1024, height = Math.round(width * 0.375), outline = krunkOutline, strokes, colours = cobalt } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const all = strokes ?? written(text, seed, outline), brush = brushOn(canvas, all.side ?? wall(outline), colours)
  for (const q of all.strokes) brush.stroke(q)
  return canvas
}

// The round vase of 15 centimetres, measured from photographs: [radius, height] in metres.
export const krunkOutline = [
  [0.0325, 0], [0.034, 0.001], [0.034, 0.0042], [0.0385, 0.0062], [0.055, 0.0138], [0.072, 0.0298], [0.083, 0.049], [0.0882, 0.07], [0.0868, 0.091], [0.0788, 0.111], [0.0648, 0.1292], [0.0456, 0.142], [0.0256, 0.149], [0.0215, 0.15],
]
