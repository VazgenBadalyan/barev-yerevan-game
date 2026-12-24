// While the city loads, the picture of the first view comes alive: little scenes
// with what there is to do. Nothing to press. The pictures in web/scenes were cut
// out of the game at the first view, so every one of them has its own place in it.
//
// The game keeps the page busy for seconds at a time, so everything here is a CSS
// animation of "transform" and "opacity", which browsers run on the side. Safari
// does not do that for steps(), so the film strips jump between keyframes instead.

// One round through all scenes, in seconds. A message takes a little longer to read.
export const round = 16
export const scenes = { drive: [0, 3], vardavar: [3, 6], cake: [6, 9], highlights: [9, 12], message: [12, 16] }
const captions = {
  drive: 'Drive around Yerevan',
  vardavar: 'Play Vardavar',
  cake: 'Deliver a wedding cake',
  highlights: 'Find the 2026 highlights',
  message: 'Leave a message',
}
// Where the pictures belong, in 1200ths of the height of the first view and from
// its middle: x, y, width, height, and the number of frames next to each other.
const places = {
  man: [-351, -41, 361, 507],
  car: [-324, 124, 649, 199],
  wheel: [130, 199, 72, 72],
  cake1: [-65, 59, 130, 62],
  cake2: [-47, 28, 94, 46],
  cake3: [-33, -17, 66, 61],
  run: [68, 0, 240, 396, 8],
  throw: [45, -12, 264, 408, 10],
  arc: [-233, -57, 320, 224, 9],
  burst: [-507, -300, 800, 740, 8],
}
const stars = [[100, -118], [-236, -58], [226, 34], [-545, -62], [520, -84], [-820, 48], [800, 30]]

const p = (n) => `calc(var(--p) * ${n})`
const pc = (t, whole = round) => +((t / whole) * 100).toFixed(3) + '%'
const at = ([x, y, w, h]) => `left: calc(50% + var(--p) * ${x}); top: calc(50% + var(--p) * ${y}); width: ${p(w)}; height: ${p(h)}`
// rows: [second, what, how it goes on from there]
const frames = (name, rows, whole = round) =>
  `@keyframes ${name} {\n${rows.map(([t, what, ease]) => `  ${pc(t, whole)} { ${what}${ease ? `; animation-timing-function: ${ease}` : ''} }`).join('\n')}\n}`
// There from one second to another, with a soft or a hard edge.
const shown = (name, from, till, soft = 0.12, more = ['', '', '']) =>
  frames(name, [
    [0, 'opacity: 0' + more[0]],
    [from, 'opacity: 0' + more[0]],
    [from + soft, 'opacity: 1' + more[1]],
    [till - soft, 'opacity: 1' + more[1]],
    [till, 'opacity: 0' + more[2]],
    [round, 'opacity: 0' + more[2]],
  ])
// A film strip: every frame stays until the next one is due.
function film(name, times, count, whole = round) {
  const rows = []
  times.forEach((t, i) => {
    const place = `transform: translate3d(${+((-100 * i) / count).toFixed(3)}%, 0, 0)`
    rows.push([i ? t : 0, place], [i < times.length - 1 ? times[i + 1] - 0.001 : whole, place])
  })
  return frames(name, rows, whole)
}
const slide = (x) => `transform: translate3d(${x}, 0, 0)`
const turn = (deg) => `transform: rotate(${deg}deg)`
const outside = (side) => `calc(${side < 0 ? '-50vw - ' : '50vw + '}var(--p) * 345)`

const throwing = 3.95,
  thrown = throwing + 0.4,
  wet = thrown + 0.45
const css = [
  // Both cars: in, a look at them in the middle, and away.
  frames('sceneDrive', [
    [0, slide(outside(-1))],
    [0.1, slide(outside(-1)), 'cubic-bezier(0.2, 0.6, 0.55, 0.92)'],
    [1.15, slide(p(15)), 'linear'],
    [1.85, slide(p(175)), 'cubic-bezier(0.5, 0.12, 0.8, 0.5)'],
    [2.85, slide(outside(1))],
    [round, slide(outside(1))],
  ]),
  frames('sceneDriveWheel', [
    [0, turn(0)],
    [0.1, turn(0), 'cubic-bezier(0.2, 0.6, 0.55, 0.92)'],
    [1.15, turn(1080), 'linear'],
    [1.85, turn(1284), 'cubic-bezier(0.5, 0.12, 0.8, 0.5)'],
    [2.85, turn(2520)],
    [round, turn(2520)],
  ]),
  frames('sceneDriveLean', [[0, turn(0)], [0.3, turn(0), 'ease-in-out'], [0.95, turn(0.9), 'ease-in-out'], [1.7, turn(0), 'ease-out'], [2.1, turn(-1.3), 'ease-in'], [2.85, turn(-0.5)], [round, turn(-0.5)]]),
  // The one with the cake brakes too late. It drives the other way, in a mirror.
  frames('sceneCake', [
    [0, slide(outside(1))],
    [6.05, slide(outside(1)), 'cubic-bezier(0.2, 0.6, 0.45, 0.98)'],
    [7.05, slide(p(125)), 'linear'],
    [7.85, slide(p(95)), 'cubic-bezier(0.55, 0.05, 0.85, 0.5)'],
    [8.95, slide(outside(-1))],
    [round, slide(outside(-1))],
  ]),
  frames('sceneCakeWheel', [
    [0, turn(0)],
    [6.05, turn(0), 'cubic-bezier(0.2, 0.6, 0.45, 0.98)'],
    [7.05, turn(1080), 'linear'],
    [7.85, turn(1118), 'cubic-bezier(0.55, 0.05, 0.85, 0.5)'],
    [8.95, turn(2300)],
    [round, turn(2300)],
  ]),
  frames('sceneCakeLean', [[0, turn(0)], [6.4, turn(0), 'ease-in-out'], [6.95, turn(1.5), 'ease-in-out'], [7.3, turn(-0.5), 'ease-in-out'], [7.6, turn(0), 'linear'], [7.85, turn(0), 'ease-out'], [8.2, turn(-1.4), 'ease-in'], [8.95, turn(-0.5)], [round, turn(-0.5)]]),
  ...[1, 2, 3].map((n) =>
    frames(
      'sceneTier' + n,
      [[0, 0], [6.5, 0], [6.98, 3.4], [7.24, -3.6], [7.48, 2.8], [7.7, -1.6], [7.9, 0.4], [8.3, -3.2], [8.95, -1.4], [round - 0.2, -1.4]].map(([t, deg]) => [
        t && t + 0.045 * n,
        turn(+(deg * (0.7 + 0.24 * n)).toFixed(2)),
        'ease-in-out',
      ]).concat([[round, turn(0)]]),
    ),
  ),
  // Someone runs up with a bucket.
  frames('sceneRun', [
    [0, 'opacity: 0; ' + slide('50vw')],
    [3.049, 'opacity: 0; ' + slide('50vw')],
    [3.05, 'opacity: 1; ' + slide('50vw'), 'linear'],
    [throwing, 'opacity: 1; ' + slide('0')],
    [throwing + 0.001, 'opacity: 0; ' + slide('0')],
    [round, 'opacity: 0; ' + slide('0')],
  ]),
  film('sceneSteps', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => i * 0.072), 8, 0.576),
  frames('sceneThrow', [[0, 'opacity: 0'], [throwing - 0.001, 'opacity: 0'], [throwing, 'opacity: 1'], [5.6, 'opacity: 1'], [5.85, 'opacity: 0'], [round, 'opacity: 0']]),
  film('sceneSwing', [0, 2, 3, 4, 5, 6, 7, 8, 10, 13].map((i) => throwing + i / 15), 10),
  frames('sceneArc', [[0, 'opacity: 0'], [thrown + 0.049, 'opacity: 0'], [thrown + 0.05, 'opacity: 1'], [wet, 'opacity: 1'], [wet + 0.001, 'opacity: 0'], [round, 'opacity: 0']]),
  film('sceneFlight', [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => thrown + 0.05 + i * 0.045), 9),
  frames('sceneBurst', [[0, 'opacity: 0'], [wet - 0.001, 'opacity: 0'], [wet, 'opacity: 1'], [wet + 0.25, 'opacity: 1'], [wet + 0.42, 'opacity: 0'], [round, 'opacity: 0']]),
  film('sceneDrops', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => wet + i * 0.05), 8),
  // The highlights drop in one after another.
  ...stars.map((_, i) => {
    const t = 9.12 + i * 0.15,
      up = (y) => `transform: translate3d(0, ${p(y)}, 0)`
    return frames('sceneStar' + i, [
      [0, 'opacity: 0; ' + up(-300)],
      [t, 'opacity: 0; ' + up(-300), 'cubic-bezier(0.5, 0, 0.9, 0.6)'],
      [t + 0.34, 'opacity: 1; ' + up(0), 'ease-out'],
      [t + 0.46, 'opacity: 1; ' + up(-26), 'ease-in'],
      [t + 0.58, 'opacity: 1; ' + up(0)],
      [11.7, 'opacity: 1; ' + up(0)],
      [11.95, 'opacity: 0; ' + up(0)],
      [round, 'opacity: 0; ' + up(-300)],
    ])
  }),
  // What somebody left in the city. In winter nobody throws water, so it comes twice.
  frames('sceneSaid', [[0, 'opacity: 0; transform: scale(0.7)'], [12.1, 'opacity: 0; transform: scale(0.7)', 'ease-out'], [12.32, 'opacity: 1; transform: scale(1.04)', 'ease-in-out'], [12.46, 'opacity: 1; transform: none'], [15.7, 'opacity: 1; transform: none'], [15.95, 'opacity: 0; transform: none'], [round, 'opacity: 0; transform: scale(0.7)']]),
  frames('sceneSaidTwice', [3, 12].flatMap((t, i) => [[i ? t : 0, 'opacity: 0; transform: scale(0.7)'], [t + 0.1, 'opacity: 0; transform: scale(0.7)', 'ease-out'], [t + 0.32, 'opacity: 1; transform: scale(1.04)', 'ease-in-out'], [t + 0.46, 'opacity: 1; transform: none'], [i ? 15.7 : 5.75, 'opacity: 1; transform: none'], [i ? 15.95 : 5.95, 'opacity: 0; transform: none'], [i ? round : 6, 'opacity: 0; transform: scale(0.7)']])),
  // A link to another place shows only the messages.
  frames('sceneSaidAlone', [[0, 'opacity: 0; transform: scale(0.7)', 'ease-out'], [0.25, 'opacity: 1; transform: none'], [4.9, 'opacity: 1; transform: none'], [5.2, 'opacity: 0; transform: none'], [6, 'opacity: 0; transform: scale(0.7)']], 6),
  // The captions, and what is left of the scenes for people who asked for less motion.
  ...Object.entries(scenes).map(([name, [from, till]]) => shown('caption-' + name, from + 0.05, till, 0.22, ['; transform: translateY(8px)', '; transform: none', '; transform: none'])),
  frames('caption-messageTwice', [3, 12].flatMap((t, i) => [[i ? t : 0, 'opacity: 0'], [t + 0.05, 'opacity: 0'], [t + 0.27, 'opacity: 1'], [i ? 15.78 : 5.78, 'opacity: 1'], [i ? round : 6, 'opacity: 0']])),
  ...Object.entries(scenes).map(([name, [from, till]]) => shown('still-' + name, from + 0.05, till, 0.3)),

  `#scenes, #scenes div, #stars { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none }
#scenes, #stars { overflow: hidden; visibility: hidden }
#scenes { z-index: -2 }
/* Not under the shade that the words need. */
#stars { z-index: -1 }
.scenes #scenes, .scenes #stars { visibility: visible }
#scenes * { will-change: auto }
#scenes img { position: absolute; display: block; max-width: none }
#loading .move, #scenes .move * { animation-duration: ${round}s; animation-iteration-count: infinite; animation-timing-function: linear; animation-delay: var(--from, 0s); animation-play-state: paused }
#loading.scenes .move, .scenes #scenes .move *, .scenes #doing span { animation-play-state: running }`,
  ...['man', 'car', 'cake1', 'cake2', 'cake3'].map((name) => `#scenes .${name} { ${at(places[name])} }`),
  `#scenes .wheel { ${at(places.wheel)} }
#scenes .wheel.rear { left: calc(50% + var(--p) * -204.5) }
#scenes .mirror { transform: scaleX(-1) }
#scenes .drive { animation-name: sceneDrive }
#scenes .drive .wheel { animation-name: sceneDriveWheel }
#scenes .drive .lean { animation-name: sceneDriveLean }
#scenes .cake { animation-name: sceneCake }
#scenes .cake .wheel { animation-name: sceneCakeWheel }
#scenes .cake .lean { animation-name: sceneCakeLean }
#scenes .lean { transform-origin: 50% calc(50% + var(--p) * 279) }`,
  ...[[1, 112], [2, 72], [3, 42]].map(([n, y]) => `#scenes .tier${n} { animation-name: sceneTier${n}; transform-origin: 50% calc(50% + var(--p) * ${y}) }`),
  ...[['run', 'sceneRun', 'sceneSteps'], ['throw', 'sceneThrow', 'sceneSwing'], ['arc', 'sceneArc', 'sceneFlight'], ['burst', 'sceneBurst', 'sceneDrops']].map(
    ([name, there, strip]) => `#scenes .${name} { ${at(places[name])}; overflow: hidden; animation-name: ${there} }
#scenes .${name} img { left: 0; top: 0; width: ${places[name][4] * 100}%; height: 100%; animation-name: ${strip} }`,
  ),
  '#scenes .run img { animation-duration: 0.576s; animation-delay: 0s }',
  // The same gold cards that stand in the city.
  `#stars .star { position: absolute; width: 38px; height: 49px; margin: -49px 0 0 -19px; display: grid; place-items: center; align-content: center; gap: 1px; box-sizing: border-box; border: 2px solid #fffaf0; border-radius: 6px; color: #111d2b; background: #ffcf50; box-shadow: 0 3px 13px #000a }
#stars svg { width: 21px; height: 21px }
#stars b { font: 850 12px/1 'Inter Variable', Inter, system-ui, sans-serif; font-variant-numeric: tabular-nums; text-shadow: none }`,
  ...stars.map(([x, y], i) => `#stars .s${i} { left: calc(50% + var(--p) * ${x}); top: calc(50% + var(--p) * ${y}); animation-name: sceneStar${i} }`),
  `#doing { grid-row: 5; display: grid; justify-items: center; margin: 0 0 16px; text-align: center }
#loading:not(.scenes) #doing, #loading #bar[hidden] ~ #doing, #loading #bar[hidden] ~ #scenes, #loading #bar[hidden] ~ #stars { display: none }
#doing span { grid-area: 1 / 1; font-size: clamp(21px, 2.4vw, 28px); font-weight: 750; line-height: 1.25; color: #fffaf0; text-shadow: 0 2px 12px #0d1a28e6, 0 1px 3px #0d1a28b0; text-wrap: balance; opacity: 0; animation: ${round}s linear var(--from, 0s) infinite paused }`,
  ...Object.keys(scenes).map((name) => `#doing .${name} { animation-name: caption-${name} }`),
  // Without messages there is no word about them.
  `#loading:not(.talks) #doing .message { visibility: hidden }
#loading.winter .run, #loading.winter .throw, #loading.winter .arc, #loading.winter .burst, #loading.winter #doing .vardavar { display: none }
#loading.winter.talks #doing .message { animation-name: caption-messageTwice }
#loading #said { position: relative; transform-origin: 50% 100% }
#loading #said::after { content: ''; position: absolute; left: calc(50% - 11px); top: calc(100% - 1px); width: 22px; height: 12px; background: inherit; clip-path: polygon(0 0, 100% 0, 36% 100%) }
#loading.scenes.talks #said { animation: sceneSaid ${round}s linear var(--from, 0s) infinite }
#loading.scenes.talks.winter #said { animation-name: sceneSaidTwice }
#loading.words.talks #said { animation: sceneSaidAlone 6s linear infinite }
@media (prefers-reduced-motion: reduce) {
  #loading .move, #scenes .move * { animation-name: none }
  #scenes .run, #scenes .arc, #scenes .burst { display: none }
  #scenes .drive { animation-name: still-drive; opacity: 0 }
  #scenes .cake { animation-name: still-cake; opacity: 0 }
  #scenes .throw { animation-name: still-vardavar; opacity: 0 }
  #scenes .throw img { transform: translate3d(-10%, 0, 0) }
  #loading .star { animation-name: still-highlights; opacity: 0 }
  #loading.scenes.talks #said { animation-name: still-message }
  #loading.scenes.talks.winter #said { animation-name: caption-messageTwice }
}
@media (max-height: 520px) {
  #doing { margin-bottom: 8px }
  #doing span { font-size: 18px }
}`,
].join('\n')

const image = (name, more = '') => `<img class="${name}${more}" data-src="${name.split(' ')[0]}" alt="">`
const wheels = image('wheel') + image('wheel rear')
const strip = (name) => `<div class="${name} move">${`<img data-src="${name}" alt="">`}</div>`
const star =
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.6 6.900L22 9.300l-5.700 4.600 1.900 7.100L12 17l-6.200 4 1.900-7.100L2 9.300l7.400-.4z"/></svg><b>2026</b>'
const html =
  '<div id="scenes" aria-hidden="true" translate="no">' +
  `<div class="drive move"><div class="lean">${image('car')}${wheels}</div></div>` +
  `<div class="cake move"><div class="mirror"><div class="lean">${image('car')}${wheels}<div class="tier1">${image('cake1')}<div class="tier2">${image('cake2')}<div class="tier3">${image('cake3')}</div></div></div></div></div></div>` +
  strip('run') +
  strip('throw') +
  image('man') +
  strip('arc') +
  strip('burst') +
  '</div><div id="stars" aria-hidden="true" translate="no">' +
  stars.map((_, i) => `<div class="star s${i} move">${star}</div>`).join('') +
  '</div><p id="doing" aria-hidden="true">' +
  Object.entries(captions).map(([name, words]) => `<span class="${name}">${words}</span>`).join('') +
  '</p>'
// Two spaces and line ends are only for people who read this file.
export const waitingScenes = { html, css: css.replace(/\n\s*/g, ''), captions: Object.values(captions), pictures: Object.keys(places) }
