// What a shop sells. The map only knows nine groups and seven roles, the rest is
// read from the name itself: "Հայկ Օպտիկա" sells glasses, "Yankee Pub" pours beer.
// The place in this list is the place of its room in shopPictures.js.
export const kinds = [
  'coffee', 'bakery', 'sweets', 'snack', 'restaurant', 'pub', 'wine', 'grocery',
  'produce', 'pharmacy', 'clothes', 'menswear', 'shoes', 'bags', 'books', 'jewellery',
  'electronics', 'phones', 'optics', 'beauty', 'bank', 'flowers', 'souvenirs', 'exchange',
]
const instead = { post: 'bank', atm: 'bank', bike: 'bank', other: 'bank' }
export const cellOf = (kind) => kinds.indexOf(instead[kind] ?? kind)
// No picture shows what they sell: their glass stays dim, and says nothing wrong.
export const unseen = new Set(['bike', 'other'])

// Plain words that are true for every shop of the kind: Armenian, English, Russian.
export const words = {
  coffee: ['ՍՐՃԱՐԱՆ', 'COFFEE', 'КОФЕ'],
  bakery: ['ՀԱՑ', 'BAKERY', 'ХЛЕБ'],
  sweets: ['ՀՐՈՒՇԱԿԵՂԵՆ', 'SWEETS', 'СЛАДОСТИ'],
  snack: ['ԱՐԱԳ ՍՆՈՒՆԴ', 'FOOD', 'ЕДА'],
  restaurant: ['ՌԵՍՏՈՐԱՆ', 'RESTAURANT', 'РЕСТОРАН'],
  pub: ['ԲԱՐ', 'BAR', 'БАР'],
  wine: ['ԳԻՆԻ', 'WINE', 'ВИНО'],
  grocery: ['ՄԹԵՐՔ', 'MARKET', 'ПРОДУКТЫ'],
  produce: ['ՄՐԳԵՐ', 'FRUIT', 'ФРУКТЫ'],
  pharmacy: ['ԴԵՂԱՏՈՒՆ', 'PHARMACY', 'АПТЕКА'],
  clothes: ['ՀԱԳՈՒՍՏ', 'FASHION', 'ОДЕЖДА'],
  menswear: ['ՀԱԳՈՒՍՏ', 'MENSWEAR', 'ОДЕЖДА'],
  shoes: ['ԿՈՇԻԿ', 'SHOES', 'ОБУВЬ'],
  bags: ['ՊԱՅՈՒՍԱԿՆԵՐ', 'BAGS', 'СУМКИ'],
  books: ['ԳՐԱԽԱՆՈՒԹ', 'BOOKS', 'КНИГИ'],
  jewellery: ['ՈՍԿԻ', 'JEWELLERY', 'ЗОЛОТО'],
  electronics: ['ԷԼԵԿՏՐՈՆԻԿԱ', 'ELECTRONICS', 'ТЕХНИКА'],
  phones: ['ՀԵՌԱԽՈՍՆԵՐ', 'MOBILE', 'ТЕЛЕФОНЫ'],
  optics: ['ՕՊՏԻԿԱ', 'OPTICS', 'ОПТИКА'],
  beauty: ['ԳԵՂԵՑԿՈՒԹՅԱՆ ՍՐԱՀ', 'BEAUTY SALON', 'САЛОН КРАСОТЫ'],
  bank: ['ԲԱՆԿ', 'BANK', 'БАНК'],
  flowers: ['ԾԱՂԻԿՆԵՐ', 'FLOWERS', 'ЦВЕТЫ'],
  souvenirs: ['ՀՈՒՇԱՆՎԵՐՆԵՐ', 'SOUVENIRS', 'СУВЕНИРЫ'],
  exchange: ['ՓՈԽԱՆԱԿՈՒՄ', 'EXCHANGE', 'ОБМЕН ВАЛЮТЫ'],
  post: ['ՓՈՍՏ', 'POST', 'ПОЧТА'],
  bike: ['ՀԵԾԱՆԻՎՆԵՐ', 'BICYCLES', 'ВЕЛОСИПЕДЫ'],
  atm: ['ԲԱՆԿՈՄԱՏ', 'ATM', 'БАНКОМАТ'],
  other: ['ԽԱՆՈՒԹ', 'SHOP', 'МАГАЗИН'],
}

// Tried from top to bottom, in Armenian, Latin and Russian spelling.
const signs = [
  ['optics', /օպտիկ|ոպտիկ|optic/iu],
  ['pub', /փաբ|\bpub\b|\bbar\b|\bbeer|beer\b|գարեջ|պաուլանէր|pivo|brew|snooker|բիլիարդ|billiard|hooka|kalyan|աֆթեր էյթ|lounge|լաունջ|\bkeg\b|1883|taps?\b|čes|microbar|vegas|voodoo/iu],
  ['wine', /գինետուն|վինո|\bvino|\bwine|էնոտեկա|gini\b|bakhus|vedi alco|կոնյակ|pernod|խաղող|\bկարաս\b|vintage/iu],
  ['bakery', /հացի|տաք հաց|տաք-տաք|փուռ|bake(ry|d)?\b|bakery|գրտնակ|թոնրատուն|լավաշ|bagel|gntunik|arevahats|ժինգյալով|zhingyalov|bread|\bպանո\b/iu],
  ['sweets', /քենդի|candy|cake|քեյկ|խմորեղեն|հրուշակ|շոկոլադ|chocolat|pastry|dessert|դեսերտ|donut|cinna|ice lava|ջելատո|gelato|churros|beze|jeff de bruges|creperie|sweet|պոնչիկ|smile|քաղցր|marush|մառուշ|nata\b|mimino|արթ սվիթ|crumbs|քրամբս|bisquit/iu],
  ['coffee', /coffe|սրճ|cafe\b|caffe|սեգաֆրեդո|չայկո|chaico|tea\b|\bchay|cofix|coff|kaf|կաֆե|cup\b|espresso|nero/iu],
  ['snack', /շաուրմա|shawarma|sha[uw]?rma|քեյ էֆ սի|kfc|burger|բուրգեր|բուրգըր|գիրոս|gyros|falafel|hot dog|լանչ|lunch|լահմաջո|lahmaj|lamadjo|grill|գրիլ|pizz|պիցց|wings/iu],
  ['phones', /mobil|մոբ|վիվա|ucom|յուքոմ|թիմ տելեկոմ|telecom|iphone|icell|allcell|ollcell|case|cover|բջջ|cell\b|life net|հայֆոն|samsung|imobi|mobi/iu],
  ['menswear', /\bmen\b|for men|man in town|henderson|brioni|canali|կորրնել|gerruti|bugatti|lufian|bossini|frank|roberto|carlo|poletto|galetti|torino|menswear/iu],
  ['bags', /\bbag|suitcase|պայուս/iu],
]
const groups = { 12: 'coffee', 13: 'snack', 14: 'restaurant', 16: 'clothes', 17: 'shoes', 18: 'books', 19: 'jewellery', 20: 'electronics' }
// Only words that fit the group of the map count: a shoe shop named "Bar" sells shoes.
const allowed = {
  12: ['bakery', 'sweets', 'snack', 'wine', 'coffee'],
  13: ['bakery', 'sweets', 'coffee', 'snack'],
  14: ['pub', 'wine', 'snack', 'restaurant'],
  16: ['menswear', 'bags'],
  17: ['bags'],
  20: ['optics', 'phones'],
}
const roles = { market: 'grocery', florist: 'flowers' }
export function shopKind(kind, role, name) {
  if (role) {
    // Shops that sell nothing but fruit, bread or cheese are still marked "market".
    if (role === 'market' && /ծիրան|այգեձոր|օրգանիկ/iu.test(name)) return 'produce'
    if (role === 'market' && /չայկոֆ/iu.test(name)) return 'coffee'
    return roles[role] ?? role
  }
  const list = allowed[kind]
  if (list) for (const [what, sign] of signs) if (list.includes(what) && sign.test(name)) return what
  return groups[kind] ?? 'other'
}

// The name as a sign maker paints it. The register of companies is no sign: a
// person's own name with the legal form gives way to the plain word for the shop.
export function signText(name, kind) {
  if (/(^|[\s"«])(ԱՁ|Ա\/Ձ)$/u.test(name)) return words[kind][0]
  return name
    .replace(/,? made in armenia$/iu, '')
    .replace(/\s+(ՍՊԸ|LTD)$/iu, '')
    .replace(/^["«]+|["»]+$/gu, '')
    .replace(/"/g, '')
    .replace(/\s+(ՍՊԸ|LTD)$/iu, '')
    .replace(/\s+/g, ' ')
    .replace(/ (00\d\d)$/, '')
    .trim()
}
