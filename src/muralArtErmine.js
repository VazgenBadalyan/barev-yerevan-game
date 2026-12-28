// The lady with the ermine, Teryan Street 25: a whole front of four floors as one picture.
// Units: 100 = the 17.63 m of the front, 0 at the eaves. What lies under a window is never
// seen, the windows stay windows. The lady is in muralArtErmineLady.js, the birds, hands,
// flowers and jewels around the lady in muralArtErmineThings.js.
import { chance, weather } from './muralBrush.js'
import { feathers, lady } from './muralArtErmineLady.js'
import { cloth, crowd, flower, hand, jewels, lace, pearls, ribbon, swallow } from './muralArtErmineThings.js'

const red = '#c92a2d',
  hot = '#d8392f',
  crimson = '#8f1d43',
  wine = '#6d1736',
  purple = '#55245f',
  violet = '#7a3a8c',
  pink = '#cd6078',
  ink = '#1c1822',
  plaster = '#8a7e8b'

function fields(b) {
  b.box(-1, -1, 102, 84, [0, 0, 100, 0, plaster, '#877b89@0.45', '#887e80@0.7', '#8c8280'])
  // left: red on top, crimson waves below it, bare plaster under them
  b.fill('-1,8! 20,8! 30,30 31,46.4! 28.6,45.4 24.6,44.4 21,42.8 19.2,40.4 18.8,36.6 16.8,33.6 14.4,31.4 10,29 5,27.2 -1,25!', [0, 12, 26, 44, '#9a2149', crimson + '@0.5', '#821a40'])
  b.softLine('-1,24.4 5,26.6 10,28.4 14.4,30.8 16.8,33 18.6,36 19,40 21,42.2 24.6,43.8 30,45.6', 0.7, '#4d1030', 0.4, 0.5)
  b.fill('6.4,18.4 9,17! 19,17! 19,27.4! 17.6,24.6 15.4,23.2 11,23.4 8.6,23.8 6.8,21.4', [8, 18, 16, 24, wine, '#7c1a30'])
  b.fill('-1,-1! 56,-1! 55.2,3 54,7 51.6,10.2 48.4,12.8 46.4,13.9! 47,16! 47.4,33! 38,34! 30,36.4! 18.9,36.4! 18.9,26.8 17.6,23.4 15,20.4 12,18! 7,18! 6.4,18.9 4.6,15.6 2.6,12.2 -1,9.8!', [0, 0, 40, 30, '#cb2f33', red + '@0.4', '#bd2529'])
  b.softLine('-1,10.2 2.6,12.6 4.6,16 6.6,19.4', 0.8, '#5c1230', 0.35, 0.65)
  b.softLine('12,18 15,20.4 17.4,23.4 18.7,26.8', 0.7, '#5d1424', 0.35, 0.55)
  b.softLine('6.8,19 8.6,23.6 12,23.4 16,23.6', 0.7, '#5a1130', 0.4, 0.5)
  // the round shade behind the upper balcony
  b.inside('-1,-1! 20,-1! 20,18.4! 6.6,18.9! 4.6,15.6 2.6,12.2 -1,9.8!', () => {
    b.soft('7,2 3.4,4.6 1.6,8.6 2.2,13 5,17.2 12,19 19,18 19,2', '#a51f2b', 0.8, 0.55)
    // bare plaster behind the balcony, red again beside the cooler
    b.fill('7,3.2! 15.3,3.2! 15.3,19.4! 7,19.4!', [0, 3, 0, 19, '#6f646e', '#857a82@0.4', '#7a6f78'])
    b.box(6.9, 3, 8.6, 1.6, 'rgba(30,18,24,.35)').fill('15.3,3! 20,3! 20,19! 15.3,19!', '#ba272b')
    b.fill('7,8 8.2,9 8,10.8 7,11.4!', hot, 0.8).fill('7,11.6 8.2,12.4 8,14 7,14.6!', hot, 0.7)
  })
  b.fill('12.4,18! 19,17! 19,26.6! 17.8,23.6 15.2,20.6', [14, 18, 19, 26, '#df5237', '#cf3a30'])
  b.fill('27.6,44.2! 30.8,46! 27.7,49!', '#cf7a9c')
}

function right(b) {
  // purple, with the violet and the pink that lie over it at the right
  const all = '54,-1! 101,-1! 101,38! 56,38! 56,20! 47,15.4! 46.4,14! 48.4,12.8 51.6,10.2 54,7 55.2,3'
  b.fill(all, [56, 0, 82, 26, '#5d2767', purple + '@0.4', '#4a1f55'])
  b.softLine('55.4,-1 55.1,3 53.9,7 51.5,10.4 48.4,13 46.4,14.2', 0.9, '#2a1033', 0.5, 0.75)
  b.inside(all, () => {
    b.soft('82,-1 94,-1 90,4 85,8 82,13 80,8', violet, 0.7, 0.9)
    b.soft('70,20 78,19 82,23 74,25', '#3a1746', 1.6, 0.7)
    b.fill('94.4,-1! 101,-1! 101,44! 84,44! 84,26 82.4,20.6 83.4,16 86,10 88.6,5 91.4,2.2', [88, 0, 96, 30, '#d26a7c', pink + '@0.5', '#c95c7c'])
    b.softLine('93.8,-1 91,2.4 88,5.4 85.4,10.4 83,16.2', 0.5, '#8c3a78', 0.5, 0.4)
    b.soft('86,18 91,18.6 91,20 86,20', '#8b3346', 0.5, 0.5)
  })
  // the pink that runs from the upper right down to the pavement, and bare plaster under it
  const band = '101,36! 84,36! 80,46! 66,52! 52,57! 46,58! 46,69! 47.6,72 47,76 45,83! 52,83! 55,74.4 58.4,71 60.4,66.4 65,63.6 69.6,60.6 74,58.6 79.6,55.4 82,51.4 85,47.6 90,44.8 101,42.8!'
  b.softLine('101,43.2 90,45.2 85.3,48 82.4,51.8 80,55.8 74.4,59 70,61 65.4,64 60.8,66.8 58.8,71.3 55.4,74.8 52,80', 0.8, '#3c2a36', 0.4, 0.6)
  b.fill(band, [92, 38, 52, 74, '#c4586a', '#c25a76@0.35', '#ca637c@0.7', '#d17a8c'])
  b.inside(band, () => {
    b.soft('50,67 58,66 57,72 50,74', '#dc8ea4', 1.8, 0.5)
  })
  // crimson with scrolls: under the hill and beside the balcony
  b.softLine('91.8,36.8 90.2,41 87.6,44.9 84.2,48.3 80.2,51.1 75.6,52.1 71.2,54.5 66.4,56.4 61,57.8 56,59.4 50,60.8', 0.8, '#5c1a36', 0.4, 0.6)
  b.fill('45.8,36! 70,36! 91.6,36! 90,40.6 87.4,44.4 84,47.8 80,50.6 75.4,51.6 71,54 66.4,55.8 61,57.2 56,58.8 51,60 46.4,60.4!', [50, 40, 80, 48, '#7c1838', '#84193b@0.4', '#6c1733@0.8', '#841d3a'])
  b.fill('45.8,36! 67,36! 66.4,40.6 62,42.4 56,43.6 52.6,42.6 51.6,46! 45.8,46!', ink, 0.9)
  b.soft('67,40 85,39 86,42 70,43', '#4c0f26', 1, 0.6)
  scrolls(b)
  // the red hill below the hand
  const hill = '45.8,14.4! 48,15.6 50.4,16 51,20! 57,20! 64,22 66.4,25 68.4,28.4 69.6,31 70.9,33.2 69.4,35 67,37 65.6,38.8 63,40.2 60,40.5 57.4,39.7 55,38.2 52.6,37.4 50.8,37 48.6,37 45.8,36.6! 45.8,31!'
  b.softLine('58,20.6 64.4,22.6 66.8,25.4 68.8,28.6 70,31 71.2,33.2 69.8,35.2 67.4,37.2 66,39 63,40.7 60,41 57.2,40.2 54.8,38.6 52.4,37.8 48,37.3', 1.1, '#1c0a1e', 0.5, 0.8)
  b.fill(hill, [50, 16, 64, 40, '#c4282b', '#d02f2e@0.5', '#c1262a'])
  b.fill('45.8,14! 47.2,15.2 48.6,15.7 50.4,16! 52,19! 52,21! 45.8,21!', '#bd2529')
  b.softLine('67.6,29 69.2,32 69.4,34 66.6,36.4', 0.7, '#e0503a', 0.5, 0.5)
}

// Fine scrolls in light red, as on old book covers.
function scrolls(b) {
  const curl = (x, y, s, turn, tone, flip, kind) =>
    b.at(x, y, turn, [s * flip, s], () => {
      const w = 0.12 / s
      if (kind === 0) {
        b.stroke('-2.4,1.6 -1.2,-0.4 0.6,-1 1.9,-0.1 1.7,1.2 0.6,1.5 0,0.7 0.6,0.2 1,0.6', w * 1.5, tone, { full: 0.3, tail: 0.7 })
        b.stroke('-1.4,0 -2.2,-0.8 -2,-1.8 -1.2,-1.6', w, tone, { tail: 0.7 }).stroke('0.4,-1 0.9,-1.9 1.9,-1.9', w, tone)
        b.stroke('-2.4,1.6 -1.2,1.4 -0.4,2.1', w * 1.3, tone)
      } else if (kind === 1) {
        b.stroke('0.4,0.2 -0.2,0.4 -0.5,-0.2 0,-0.8 0.9,-0.6 1.2,0.4 0.4,1.4 -1.2,1.4 -2.6,0.4', w * 1.4, tone, { head: 0.6, full: 0.6 })
        for (const leaf of ['-1.6,1.2 -2.2,2 -1.6,2.6 -1.2,1.9', '-0.4,1.5 -0.4,2.4 0.3,2.7 0.4,1.9', '0.9,1 1.7,1.5 2.2,1 1.6,0.7']) b.fill(leaf, tone, 0.7)
      } else {
        b.stroke('-2.6,0.8 -1.2,-0.2 0.4,0.2 1.4,1 2.2,0.4 1.8,-0.5 1.1,-0.2', w * 1.4, tone, { tail: 0.7 })
        b.stroke('-1.4,-0.1 -1,-1.2 0,-1.5 0.5,-0.8 0,-0.5', w * 1.2, tone, { tail: 0.7 })
        b.fill('0.2,0.2 0.8,-0.6 1.3,-1.6 0.4,-1', tone, 0.7)
      }
    })
  const r = chance(143), done = []
  // [left, top, right, bottom], which part of it is on the crimson, colour, size, how many
  const lots = [
    [46.8, 45.8, 56.2, 59.6, (x, y) => y < 60.4 - (x - 46) * 0.16 && !(x < 51 && y < 52) && !(x < 53 && y < 46) && !(x > 51 && y > 49.6 && y < 56 && x < 56.4), 'rgba(228,146,152,.55)', 0.36, 0.62, 900],
    [47, 45.9, 51, 48.5, () => true, 'rgba(232,150,158,.72)', 0.4, 0.6, 60],
    [51.6, 40.4, 54.4, 42.8, () => true, 'rgba(226,142,150,.6)', 0.3, 0.42, 60],
    [65, 38.4, 91, 53.6, (x, y) => (x > 68.8 || y < 44) && x > 65.4 && y < 38 + (91.4 - x) * 0.66 && y < 52.4 && y > 38.8 - (x - 86) * 0.1, 'rgba(208,112,124,.45)', 0.34, 0.6, 1500],
    [20.4, 37.2, 29.4, 44.4, (x, y) => y < 41.4 + (x - 20) * 0.33, 'rgba(232,150,172,.5)', 0.28, 0.48, 700],
  ]
  for (const [x0, y0, x1, y1, on, tone, small, big, tries] of lots)
    for (let i = 0; i < tries; i++) {
      const x = r(x0, x1), y = r(y0, y1), s = r(small, big)
      if (!on(x, y) || done.some(([u, v, d]) => (u - x) ** 2 + (v - y) ** 2 < ((d + s) * 1.42) ** 2)) continue
      done.push([x, y, s])
      curl(x, y, s, r(0, 6.3), tone, r() > 0.5 ? 1 : -1, Math.floor(r(0, 2.99)))
    }
}

// Little white marks: plaster ornaments of the old house that were picked out in cream.
function marks(b) {
  const cream = '#f1d8c6', r = chance(31)
  let zig = ''
  for (let i = 0; i < 17; i++) zig += `${19.5 + i * 0.5},${(i % 2 ? 24.9 : 25.7) + r(-0.1, 0.1)}! `
  b.line(zig.trim(), 0.16, cream, { alpha: 0.85 })
  // two hearts and leaves over the balcony door
  for (const s of [-1, 1]) {
    b.at(13.1, 25, 0, [s, 1], () => {
      b.stroke('0,0.7 0.3,-0.5 1.1,-0.8 1.3,0 0.6,0.5', 0.16, cream, { head: 0.6, tail: 0.6 })
      b.stroke('1.4,0 2,-0.6 2.8,-0.4 2.6,0.2', 0.14, cream).stroke('1.6,0.5 2.3,0.5 3,0', 0.12, cream)
      for (let y = 0; y < 7; y++) b.stroke(`${2.9 + r(-0.2, 0.2)},${0.6 + y * 0.85} ${3.4 + r(-0.2, 0.3)},${0.9 + y * 0.85} ${3 + r(-0.2, 0.2)},${1.4 + y * 0.85}`, 0.14, cream, { alpha: 0.8 })
    })
  }
  // rings and small stars of plaster beside it
  for (const [x, y] of [[18.8, 42.4], [19.9, 43.6], [21.2, 43.4], [21.4, 44.8], [20.2, 45.4], [21.2, 46.6], [19.3, 47.4], [21, 48.7], [18.4, 44]]) {
    b.ring(x, y + 0.08, 0.42, 0.2, 'rgba(48,38,50,.55)').ring(x, y, 0.42, 0.13, '#a3949f')
    b.dot(x, y, 0.13, '#7d6f7e')
  }
}

export const ermine = {
  units: [0, 0, 100, 81.16],
  *draw(b, box) {
    fields(b)
    yield
    right(b)
    yield
    marks(b)
    yield* feathers(b)
    flower(b)
    yield
    pearls(b, 'top')
    swallow(b)
    ribbon(b)
    yield
    yield* crowd(b)
    cloth(b)
    yield
    yield* lady(b)
    yield* lace(b)
    hand(b)
    yield
    pearls(b, 'hanging')
    jewels(b)
    yield
    weather(b, box, { seed: 25, streaks: 22, spots: 420, grain: 0.9, tops: [[6, 18, 13], [20, 15.6, 9], [57, 15.8, 10], [68, 20, 16], [84, 15.6, 10], [57, 37.2, 10], [57, 56, 12], [7, 59.8, 12], [0, 0.4, 100]] })
  },
}
