// Shows every part of the kit once. It is not a real street front: only
// ?living=example loads it. Koghbatsi 47, with a drive through the house.
const house = 82550763

export const takes = [[house, 0]]
export const clear = [{ from: [-6360, 3294], to: [-6335, 3317], width: 15 }]
export const places = [
  { name: 'front', wall: [house, 0] },
  { name: 'pavement', wall: [house, 0] },
]

export function build(at, place) {
  if (place.name === 'front') front(at)
  else pavement(at)
}

function front(w) {
  // Stone: a rough basalt foot, a darker ground floor, pink tuff above it.
  w.stone({ tone: 'sand', kind: 'ashlar', course: 0.46, top: 4.5 })
  w.stone({ tone: 'pink', kind: 'ashlar', course: 0.4, bottom: 4.5 })
  w.plinth({ tone: 'basalt', top: 0.85 })
  w.band({ y: 4.3, h: 0.34, out: 0.16, tone: 'lime' })
  w.band({ y: 8.05, h: 0.3, out: 0.07, tone: 'cream', carved: 'vine' })
  w.cornice({ h: 0.7, out: 0.7, tone: 'lime', teeth: true })
  for (const x of [0.35, 11.9, 17.45, w.length - 0.35]) w.pier({ x, w: 0.7, bottom: 0.85, top: 4.3, tone: 'sand', course: 0.46 })

  // Shops left of the drive
  w.display({ x: 2.9, w: 3.6, h: 2.5, y: 0.5, goods: 'wine', bays: 2, transom: 0.5 })
  w.door({ x: 5.7, w: 1.2, y: 0.02, style: 'glass', goods: 'wine', fanlight: 0.5 })
  w.sign({ x: 3.7, y: 3.45, z: 0.13, w: 5.4, h: 0.6, text: 'ԳԻՆԻ', style: 'board', bg: 'wine', font: 'serif' })
  w.awning({ x: 2.9, y: 3.35, w: 3.8, out: 1.3, tone: 'wine', stripe: 'white' })
  w.display({ x: 9.1, w: 3.4, h: 2.7, y: 0.35, goods: 'flowers', arch: 0.5, bays: 3, frame: 'green' })
  w.sign({ x: 9.1, y: 3.55, w: 3, h: 0.55, text: 'ԾԱՂԻԿՆԵՐ', style: 'letters', fg: '#fff0d0' })
  w.sign({ x: 7.1, y: 2.7, w: 0.75, h: 0.75, text: 'ԾԱՂԻԿ\nflowers', style: 'hanging', bg: 'green' })
  w.lamp({ x: 7.1, y: 1.95, style: 'lantern' })

  // Right of it: a house door with steps, an old arched window, a café
  w.door({ x: 19.4, w: 1.6, h: 2.3, y: 0.5, style: 'wood', arch: true, surround: 'lime' })
  w.sign({ x: 18.05, y: 2.1, w: 0.5, h: 0.32, text: '47', style: 'plate' })
  w.lamp({ x: 20.8, y: 2.5, style: 'globe' })
  w.window({ x: 22.4, y: 1.25, w: 1.4, h: 2.1, panes: 'cross', arch: true, surround: 'lime', grille: true })
  w.display({ x: 26, w: 4, h: 2.7, y: 0.3, goods: 'cafe', bays: 3, transom: 0.6, frame: 'walnut' })
  w.door({ x: 29, w: 1.5, y: 0.02, style: 'glass', frame: 'walnut', goods: 'cafe', fanlight: 0.5 })
  w.sign({ x: 27, y: 3.4, w: 4.6, h: 0.62, text: 'ՍՐՃԱՐԱՆ', style: 'lightbox', bg: 'cream', fg: '#4a3123' })
  w.awning({ x: 27, y: 3.3, w: 5.6, out: 1.4, tone: 'green', style: 'round' })
  w.door({ x: 31.7, w: 1.1, y: 0.18, style: 'iron' })
  for (const x of [24.4, 28.6]) w.lamp({ x, y: 4.05, style: 'spot' })

  // Three upper floors
  const xs = w.windows({ y: [5.4, 8.9, 12.4], count: 9, h: 2, w: 1.35, surround: 'lime', skip: (i, floor) => (i === 2 && floor === 1) || (i === 6 && floor === 2) })
  w.window({ x: xs[2], y: 8.45, h: 2.45, w: 1.5, panes: 'two', sill: null, hood: 'lime', surround: 'lime' })
  w.balcony({ x: xs[2], y: 8.45, w: 3, style: 'stone' })
  w.balcony({ x: xs[5], y: 5.3, w: 2.8, style: 'iron' })
  w.balcony({ x: xs[6], y: 12.2, w: 3.2, style: 'glazed', out: 1.2 })
  w.aircon({ x: xs[0] + 1.3, y: 5.5 })
  w.aircon({ x: xs[7] + 1.4, y: 9.2 })
  w.pipe({ x: 11.2 })
}

function pavement(w) {
  // x runs along the wall, z out from it. The kerb is 7.5 m away here.
  w.tree({ x: 1.6, z: 6.3, h: 9 })
  w.tree({ x: 24, z: 6.3, h: 8 })
  w.tree({ x: 31, z: 6.3, h: 9, kind: 'maple' })
  w.hedge({ x: 10.2, z: 6.3, w: 3 })
  w.bed({ x: 19.6, z: 6.1, w: 3.6, plants: 'flowers' })
  w.bed({ x: 27.3, z: 6.2, w: 2.6, plants: 'shrubs' })
  w.bed({ x: 33.6, z: 6.2, w: 2, plants: 'grass', kerb: 'granite' })
  w.bush({ x: 3, z: 5.1, r: 0.55 })
  w.lantern({ x: 12.4, z: 6.4 })
  w.advert({ x: 0.6, z: 4.2, turn: 90, text: 'ԹԱՏՐՈՆ', small: 'ամեն երեկո' })
  w.bench({ x: 5.6, z: 5.1, turn: 180 })
  w.bin({ x: 7.2, z: 5.1 })
  w.terrace({ x: 27, z: 2.6, columns: 2, umbrella: 'cream' })
  w.planter({ x: 23.6, z: 2.4, w: 1.2, turn: 90 })
  w.bollards({ x: 14.7, z: 6.7, count: 2, gap: 4.2 })
  w.car({ x: 29, z: 9, model: 'sedan', tone: 0x8f1d22 })
  w.car({ x: 22, z: 8.8, model: 'hatchback', tone: 'steel', turn: 180 })
}
