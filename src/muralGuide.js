// What the map and the "i" buttons say about the painted walls of muralPlan.js: who, when
// and where to stand. No browser code. Sources are in CREDITS.md. What nobody has written
// down is said to be unknown, see the first one.
import { paintedWalk } from './hayatPlan.js'
import { stairVisit } from './saryanPlan.js'

const both = 'Garegin Harutyunyan and Harutyun Aghabalyan'
// key as in muralPlan.js, stand: [x, z, direction in degrees, tilt], pin: [x, z, height]
export const works = [
  {
    key: 'carpet',
    name: 'Carpet on Abovyan Street',
    hy: 'Աբովյանի գորգը',
    artist: 'Harutyun Mesropyan and team',
    year: '2026',
    address: 'Abovyan and Pushkin',
    stand: [-5964.1, 3480.5, 326, -14],
    pin: [-5964.6, 3478.6, 1.3],
    story: 'The pattern follows an Armenian carpet of 1828 and was made with the History Museum of Armenia. Cars drive over it every day, so in August it was cleaned.',
    link: ['https://yerevan.am/en/news/ays-shabat-gortsakargavarakani-ent-ats-k-owm-k-nnarkvats-tsragrer-14/', 'yerevan.am'],
    aliases: ['Painted carpet', 'Carpet', 'Գորգ'],
  },
  {
    key: 'ermine',
    name: 'Lady with an Ermine',
    hy: 'Կնգումով տիկինը',
    artist: both,
    year: '2025–2026',
    address: 'Teryan 25',
    stand: [-6033.5, 3196, 222, 19],
    pin: [-6050.4, 3205.6, 5.4],
    story: 'Leonardo’s lady in the world of Sergei Parajanov. The walls of three houses here are one painting, named after his film “The Color of Pomegranates”. A young musician plays on the wall around the corner.',
    link: ['https://www.yerevan.am/en/news/p-arajanovi-arveste-erewani-srtowm/', 'yerevan.am'],
    aliases: ['Ermine', 'The Color of Pomegranates', 'Նռան գույնը', 'Hin Yerevantsi 37'],
  },
  {
    key: 'gioconda',
    name: 'Gioconda',
    hy: 'Ջոկոնդա',
    artist: both,
    year: '2025–2026',
    address: 'Teryan 25',
    stand: [-6027, 3237, 300, 19],
    pin: [-6045.2, 3227.1, 5.4],
    story: 'Sergei Parajanov made a series of collages with the Mona Lisa. Here she fills the long side of the house, as a part of “The Color of Pomegranates”.',
    link: ['https://www.yerevan.am/en/news/p-arajanovi-arveste-erewani-srtowm/', 'yerevan.am'],
    aliases: ['Mona Lisa', 'Teryan 25'],
  },
  {
    key: 'parajanov',
    name: 'Sergei Parajanov',
    hy: 'Սերգեյ Փարաջանով',
    artist: both,
    year: '2025–2026',
    address: 'Teryan 23',
    stand: [-6050.5, 3243.2, 311, 26],
    pin: [-6058.7, 3241.5, 5.4],
    story: 'The film maker himself, the last part of “The Color of Pomegranates”. He made the film in Armenia at the end of the 1960s. His collages are in his museum above the Hrazdan.',
    link: ['https://www.yerevan.am/en/news/p-arajanovi-arveste-erewani-srtowm/', 'yerevan.am'],
    aliases: ['Parajanov mural', 'Փարաջանով'],
  },
  {
    key: 'woman',
    name: 'Woman with purple hair',
    hy: 'Մանուշակագույն մազերով կինը',
    address: 'Koghbatsi 20',
    stand: [-6417.6, 3457.6, 197, 21],
    pin: [-6419.2, 3478.7, 4],
    story: 'She smiles down Koghbatsi Street from the end wall of No. 20. If you know who painted her and when, leave a message here.',
    aliases: ['Smiling woman', 'Koghbatsi mural'],
  },
  {
    key: 'mother',
    name: 'Motherhood',
    hy: 'Մայրություն',
    artist: both,
    year: '2025',
    address: 'Saryan 6',
    stand: [-6500, 2756, 239, 20],
    pin: [-6515.4, 2763.2, 5],
    story: 'A face in broken pieces of colour on a yellow wall. It was the first big wall of the two painters in Yerevan.',
    link: ['https://novayagazeta.ru/articles/2026/05/16/eto-risunki-malchishek', 'novayagazeta.ru'],
    aliases: ['Yellow wall', 'Motherhood mural'],
  },
  {
    key: 'narekatsi',
    name: 'Grigor Narekatsi',
    hy: 'Գրիգոր Նարեկացի',
    artist: both,
    year: '2026',
    address: 'Israyelyan 21',
    stand: [-7157.6, 3820.6, 122, 19],
    pin: [-7142.8, 3824.7, 5],
    story: 'The poet and monk of the tenth century writes at his desk, as in old Armenian books. The wall is fourteen metres high and stands near Saint Sarkis church.',
    link: ['https://commons.wikimedia.org/wiki/File:Grigor_Narekatsi_mural,_Yerevan.jpg', 'commons.wikimedia.org'],
    aliases: ['Narekatsi mural', 'Narek', 'Նարեկացի'],
  },
]
const by = (q) => (q.artist ? `${q.artist}, ${q.year}` : 'Painter not known for sure')
const stops = works.map((q) => {
  const [x, z, look, tilt] = q.stand,
    lookout = { x, z, yaw: (look * Math.PI) / 180, pitch: (tilt * Math.PI) / 180, visit: true }
  return { x, z, name: q.name, hy: q.hy, aliases: q.aliases, guide: `${by(q)} · ${q.address}`, walk: [lookout], lookout }
})
// The tab "Street art" of the map, with the tiles of the Saryan steps and the lanes of Kond.
export const streetArt = [...stops.slice(0, 6), stairVisit, paintedWalk, stops[6]]
// For buildingGuide.js.
export const muralCards = works.map((q) => {
  const [x, z, h] = q.pin
  return [{ x, z }, h, q.name, q.hy, `${by(q)}. ${q.story}`, q.link && { text: 'More about the real one', link: q.link[0], site: q.link[1] }]
})
