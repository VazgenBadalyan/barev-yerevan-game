// The roof seen from the air stays, unless the fact names another shape.
export function attachFact(building, fact) {
  building.fact = fact
  if (fact.roof) {
    delete building.roofSurvey
    delete building.earlierRoof
    delete building.profile.roofLevel
  }
  if (fact.roofColor == null) return
  for (const k of ['roofSurvey', 'earlierRoof'])
    if (building[k]) building[k] = building[k].map((v, i) => (i === 1 ? fact.roofColor : i === 8 ? [] : v))
}

// Numbers of the wall material, see facadeMaterial.js.
const surfaces = {
  tuff: 32, sandstone: 32, stone: 33, limestone: 34, concrete: 37, plaster: 36, cement_block: 39, brick: 41, bricks: 41,
  metal: 42, metal_plates: 42, wood: 43,
}
export const surfaceOf = (fact) => fact?.surface ?? surfaces[fact?.material]

// Plain words a shop may carry, and what stands behind its glass: 12 to 20 are
// the pictures of src/shopSheet.js, 57 to 63 the single trades of src/shopGlass.js,
// 0 is dark glass.
export const goods = {
  coffee: 12, bread: 13, restaurant: 14, menswear: 15, clothes: 16, bags: 17, books: 18, jewellery: 19, phones: 20, glass: 0,
  pharmacy: 57, flowers: 58, fruit: 59, optics: 60, beauty: 61, bank: 62, grocery: 63,
}
export const shopWords = {
  ՍՈՒՐՃ: 'coffee', COFFEE: 'coffee', ՍՐՃԱՐԱՆ: 'coffee', КАФЕ: 'restaurant', ՌԵՍՏՈՐԱՆ: 'restaurant', ՀԱՑ: 'bread',
  ՀԱԳՈՒՍՏ: 'clothes', ԿՈՇԻԿ: 'bags', ԳՐԱՏՈՒՆ: 'books', ՈՍԿԻ: 'jewellery', ՀԵՌԱԽՈՍ: 'phones', ԽԱՆՈՒԹ: 'grocery',
  ԴԵՂԱՏՈՒՆ: 'pharmacy', АПТЕКА: 'pharmacy', ՎԱՐՍԱՎԻՐԱՆՈՑ: 'beauty', ԾԱՂԻԿՆԵՐ: 'flowers', ՕՊՏԻԿԱ: 'optics', ՄՐԳԵՐ: 'fruit',
  ԲԱՆԿ: 'bank',
}
export const goodsOf = (shop) => goods[shop.goods] ?? goods[shopWords[shop.word]] ?? 0
// The shops a fact puts on wall k, or null when it says nothing about shops and
// the type may choose by itself. An empty list means: no shops here.
export const shopsOn = ({ fact, profile }, k) => fact?.shops?.filter((s) => (s.edge ?? profile.front) === k) ?? null
// Which of them takes a bay of the wall, both from 0 to 1, left to right.
export const shopAt = (list, from, to) =>
  list.find((s) => Math.min(to, s.to) - Math.max(from, s.from) >= Math.min(to - from, s.to - s.from) * 0.5)
