import { late } from './lateCode.js'

// The places of their own, and what the loading page says about them. Only the words are
// here; the code of a place comes when you go there.

// Scream of Soul and Brutents Ceramics are real companies. false takes a mission out of the
// game everywhere: the list of missions, the car in the city, the way from the metro.
export const agreed = { sevan: true, brutents: true }

// The game itself had to be asked for twice, so it runs under such an address, see
// web/load.js. The places know only the plain one and would bring a second game along.
export const askedTwice = (running = import.meta.url) => /\/index-[\w-]+\.js\?/.test(running)

export const outingPlaces = {
  metro: {
    name: 'Yerevan Metro',
    hy: 'ԵՐԵՎԱՆԻ ՄԵՏՐՈՊՈԼԻՏԵՆ',
    colours: ['#10151c', '#26313d'],
    quick: true,
    map: true,
    load: late(() => import('./metroVisit.js')),
  },
  sevan: {
    name: 'Lake Sevan',
    hy: 'ՍԵՎԱՆԱ ԼԻՃ',
    colours: ['#8fb2cc', '#28455f'],
    lines: [
      ['Wild ice', 'Skate where nobody has polished it'],
      ['Three turns, one spin', 'Every clean move brings points'],
      ['Tea from the thermos', 'And mountains all around'],
    ],
    missions: ['sevan'],
    load: late(() => import('./sevanVisit.js')),
  },
  brutents: {
    name: 'Brutents Ceramics',
    hy: 'ԲՐՈՒՏԵՆՑ',
    colours: ['#d9c6b0', '#6b4a38'],
    lines: [
      ['Clay remembers', 'Every touch stays in it'],
      ['From clay to kiln', 'A vase takes days, here a few minutes'],
      ['A song in blue', 'Painted by hand, letter by letter'],
    ],
    missions: ['brutents'],
    load: late(() => import('./brutentsVisit.js')),
  },
}
// Which place a mission belongs to.
export const placeOf = (mission) => Object.keys(outingPlaces).find((id) => outingPlaces[id].missions?.includes(mission)) ?? null
