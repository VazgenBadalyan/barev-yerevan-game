// What the map and the "i" buttons say at the Matenadaran and at the wall with the letters
// on the way up to it: [place, metres over the ground there, name, Armenian name, story,
// link]. No browser code. Sources are in CREDITS.md.
import { court } from './matenadaranPlan.js'
import { eagle, koryun, mashtots, pedestal, scholars, wallFront } from './matenadaranStatuesPlan.js'
import { wallName } from './alphabetWallPlan.js'

const maker = (q) => `Sculptor: ${q.by[0]}.`
const stories = {
  roslin: 'He painted books in the 13th century and is the best known of all Armenian manuscript painters. Look for the round buckle on his belt and the book on his knee.',
  tatevatsi: 'A philosopher and theologian of the 14th century. Both of his hands rest on a book.',
  shirakatsi: 'In the 7th century he wrote about numbers, the calendar and the stars. He holds a globe in his hand and thinks.',
  khorenatsi: 'He wrote the “History of the Armenians” and is called the father of Armenian history.',
  gosh: 'He wrote a book of laws in the 12th century. It was used in Armenia and in Cilicia.',
  frik: 'A poet of the 13th century. He wrote about injustice, and he holds out two empty hands.',
}
export const museumCards = [
  [court.world(0, -2.2), 8, 'Matenadaran', 'Մատենադարան', 'The museum of old manuscripts, built between 1945 and 1958 after the plans of the architect Mark Grigorian. Look at the carved stone round the door and at the shells above it.', { text: 'More about the museum', link: 'https://en.wikipedia.org/wiki/Matenadaran', site: 'en.wikipedia.org' }],
  [court.world(mashtots.u, wallFront + mashtots.v + 1.6), 5.2, 'Mashtots & Koryun', 'Մեսրոպ Մաշտոց և Կորյուն', `Mesrop Mashtots made the Armenian letters around the year 405. His pupil Koryun kneels beside him and later wrote the story of his life. All the letters are cut into the slab behind them. ${maker(koryun)}`],
  [court.world(eagle.u, wallFront + 0.6), 4.6, eagle.name[0], eagle.name[1], 'The eagle holds a sword and a shield. On the other side of Mashtots is the first sentence that was written in Armenian letters: “To know wisdom and instruction; to perceive the words of understanding.”'],
  ...scholars.map((q) => [court.world(q.u, pedestal.front + 0.5), 4.6, q.name[0], q.name[1], `${stories[q.figure]} ${maker(q)}`]),
]
// The wall is long, so it gets two cards.
const wallStory = 'The letters of the Armenian alphabet in steel and brass, made for the year 2015. Vahan Balasanyan drew them. The wall runs up Mashtots Avenue from Sarmen Street to the Matenadaran, and some fields carry two letters.'
const wallMore = { text: 'More about the real one', link: 'https://spring.am/node/41', site: 'spring.am' }
export const wallCards = [
  [{ x: -5676.4, z: 2392.6 }, 2.3, wallName[0], wallName[1], wallStory, wallMore],
  [{ x: -5649.4, z: 2369.4 }, 2.3, wallName[0], wallName[1], wallStory, wallMore],
]
export const matenadaranCards = [...museumCards, ...wallCards]

// The wall as a place of the map: one stands on the pavement and looks up along the letters.
const lookout = { x: -5674, z: 2394.5, yaw: (315 * Math.PI) / 180, pitch: (4 * Math.PI) / 180, visit: true }
export const letterVisit = {
  x: lookout.x, z: lookout.z, name: wallName[0], hy: wallName[1],
  aliases: ['Alphabet Wall', 'Eternal Alphabet Wall', 'Armenian letters', 'Հավերժական այբուբեն'],
  guide: 'Vahan Balasanyan, 2015 · Mashtots Avenue', walk: [lookout], lookout,
}
