// Numbers shared by the pictures, the shader and the drawing of the shops.
// No browser needed here.

// The picture of shopPictures.js: fields across and down, pixels of a field.
export const across = 8,
  down = 6.5,
  cell = 320
// Its last field holds papers, 4 by 4: [column, row, columns, rows]
export const papers = {
  hours: [0, 0, 1, 1], cards: [1, 0, 1, 1], poster0: [2, 0, 1, 1], poster1: [3, 0, 1, 1],
  poster2: [0, 1, 1, 1], menu: [1, 1, 1, 1], atm: [2, 1, 1, 2], notes: [3, 1, 1, 1],
  prices: [0, 2, 1, 1], rates: [1, 2, 1, 1], fruit: [3, 2, 1, 1], poster3: [0, 3, 1, 1],
  poster4: [1, 3, 1, 1], fridge: [2, 3, 2, 1],
}
// Where a paper lies on the picture: left, bottom, right, top from 0 to 1.
export function paperSpot(name) {
  const [x, y, w, h] = papers[name],
    m = 0.6 / 80,
    u = 7 + (x + m) / 4,
    v = 5 + (y + m) / 4
  return [u / across, 1 - (v + (h - 2 * m) / 4) / down, (u + (w - 2 * m) / 4) / across, 1 - v / down]
}
// A part of what is on show in the window of a trade, from its lower left corner.
export function goodsSpot(n, l, b, r, t) {
  const row = 3 + Math.floor(n / across)
  return [((n % across) + l) / across, 1 - (row + 1 - b) / down, ((n % across) + r) / across, 1 - (row + 1 - t) / down]
}

// What a piece of a shop is made of, see shopMaterial.js.
export const parts = {
  paint: 0, // detail: see skins. y light in the evening
  board: 1, // letters on a board. detail 1: raised. y colour of the letters, z light of the board, w of the letters
  letters: 2, // the letters alone, y and w as above
  window: 3, // detail: kind. y seed, z and w size in metres
  door: 4, // the same
  cloth: 5, // detail 1: stripes, 2: scallops. y second colour
  paper: 6, // y light in the evening, z brightness by day
  cutout: 7, // goods of the picture without what is around them
  cross: 8, // the green cross of a pharmacy
}
export const skins = { plain: 0, wood: 1, metal: 2, shutter: 3, fabric: 4, stone: 5, deck: 6, leaves: 7, flat: 8 }
