// The colour of the board over a shop for every day. What stands in its window
// is in shopPictures.js, its front in shopFronts.js.
const colors = {
  market: '#843626',
  pharmacy: '#117157',
  bank: '#21476e',
  post: '#244583',
  florist: '#743349',
  bike: '#273335',
  atm: '#12623c',
}
export function shopColor(role, name) {
  if (/Carrefour|Քարֆուր/i.test(name)) return '#09428a'
  if (/Զովք|Zovq|Ինեկո|Ամերիա|Ameria|Ակբա/iu.test(name)) return '#296136'
  if (/Ալֆա|Նատալի|Alfa|Natali/iu.test(name)) return '#00865e'
  if (/Երևան Սիթի|Yerevan City|IDBank|ՍԱՍ/iu.test(name)) return '#ae3925'
  if (/Արդշին|VTB|ՎՏԲ/iu.test(name)) return '#174b91'
  if (name === 'LK FOOD') return '#4c2722'
  return colors[role]
}
