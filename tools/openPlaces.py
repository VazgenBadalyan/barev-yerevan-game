"""Real shops and cafes for the centre, from Overture Maps.

Run from the project root: OPEN_PLACES=<folder> python3 -I tools/openPlaces.py
The folder holds the Overture extract of the centre and the scripts that match
places to street walls. It is not in the repository. This script asks the game
itself, with node, which walls, signs, doors and drives it has. Writes
src/openPlaces.json and prints every row with the reasons for what was left out.
Run it again when a new living street takes a wall. No packages, no network.

A place needs a trade with a shop front, a confidence of 0.7, and an address that
agrees with the house, or a pin within a few metres of exactly one street wall.
OpenStreetMap and the rows the game already has always win, also when they show the
one shop of that name at another house. A place that only Foursquare knows is left
out, and so is a business that the data has under two names. The last field of a row
names its source.

--walls prints the walls that a place may use, as JSON, and writes nothing. That is
how BUSY was made: a script looked at those walls in the running game.
"""
import json
import math
import os
import re
import subprocess
import sys
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
PLACES = Path(os.environ.get('OPEN_PLACES', ROOT / 'places')).resolve()
if not (PLACES / 'overture-places.geojson').exists():
    sys.exit(f'No overture-places.geojson in {PLACES}, name its folder in OPEN_PLACES. src/openPlaces.json stays as it is.')
sys.path.insert(0, str(PLACES))
import streets as S  # noqa: E402
import build as B  # noqa: E402
from names import GENERIC, latin, same  # noqa: E402

BOX = S.BOX = (-7700, -4730, 1340, 5220)
OUT = ROOT / 'src/openPlaces.json'

# --- what a trade looks like ---------------------------------------------------
# Either a role with a front of its own in dailyShops.js, or one of the pictures
# 12 to 20 of storefronts.js. A trade that fits none of them is left out.
CAFE, BAKERY, DINING, SUITS, CLOTHES, SHOES, BOOKS, JEWELS, TECH = range(12, 21)
LOOKS = {
    'cafe': CAFE, 'coffee_shop': CAFE, 'coffee_roastery': CAFE, 'tea_room': CAFE, 'bubble_tea_shop': CAFE,
    'smoothie_juice_bar': CAFE, 'breakfast_and_brunch_restaurant': CAFE,
    'bakery': BAKERY, 'dessert_shop': BAKERY, 'ice_cream_shop': BAKERY, 'candy_store': BAKERY,
    'chocolatier': BAKERY, 'cupcake_shop': BAKERY, 'donut_shop': BAKERY, 'bagel_shop': BAKERY,
    'sandwich_shop': BAKERY, 'fast_food_restaurant': BAKERY, 'burger_restaurant': BAKERY,
    'tapas_bar': DINING, 'gastropub': DINING, 'diner': DINING, 'lounge': DINING, 'liquor_store': DINING,
    'clothing_store': CLOTHES, 'womens_clothing_store': CLOTHES, 'mens_clothing_store': SUITS,
    'bridal_shop': CLOTHES, 'fashion_boutique': CLOTHES, 'fashion_and_apparel_store': CLOTHES,
    'childrens_clothing_store': CLOTHES, 'lingerie_store': CLOTHES, 'sportswear_store': CLOTHES,
    'shoe_store': SHOES, 'fashion_accessories_store': SHOES, 'eyewear_store': TECH, 'jewelry_store': JEWELS,
    'bookstore': BOOKS, 'electronics_store': TECH, 'mobile_phone_store': TECH, 'computer_store': TECH,
    'camera_and_photography_store': TECH,
    'grocery_store': 'market', 'organic_grocery_store': 'market', 'convenience_store': 'market',
    'produce_store': 'market', 'supermarket': 'market', 'health_food_store': 'market',
    'florist': 'florist', 'flowers_and_gifts_store': 'florist', 'bike_store': 'bike',
    'pharmacy': 'pharmacy', 'pharmacy_and_drug_store': 'pharmacy', 'bank': 'bank', 'bank_or_credit_union': 'bank',
}
BROAD = {'restaurant': DINING, 'bar': DINING, 'cafe': CAFE, 'coffee_shop': CAFE, 'casual_eatery': CAFE}
# The game shows a counter with food for these, also when the data only says restaurant.
COUNTER = re.compile(r'sha\w*rma|gyros|burger')

# --- read by hand, one by one --------------------------------------------------
# The name as it stands on the sign: no slogan, no city, no trade that the window shows.
SIGNS = {
    'Baguette and Co': 'Baguette & Co', 'Sarojiani Սարոժիանի': 'Սարոժիանի',
    'LamadjoHouse': 'Lamadjo House', 'Coffee House Abovyan 42': 'Coffee House', 'Mimino Restaurant': 'Mimino',
    'The Green Bean Coffee Shop': 'The Green Bean', 'Le Cafe de Paris': 'Le Café de Paris', 'ENDS Cafe - Pub': 'ENDS',
    'Karma Indian Restaurant': 'Karma', 'Ajania flower salon': 'Ajania', 'Los Pueblos Mexican Restaurant': 'Los Pueblos',
    'Pulpulak Jazz Club & Restaurant': 'Pulpulak', 'Urban Gastro & Wine Bar': 'Urban', 'WHITE store': 'WHITE',
    'Harmony Yerevan': 'Harmony', 'Renommee Restaurant': 'Renommée', 'Vegas Armenia': 'Vegas',
    'YAN pandok / ՅԱՆ պանդոկ': 'Յան պանդոկ', 'Greenpoint Cafèbar': 'Greenpoint', 'Cali Yerevan': 'Cali',
    'Bardiner Restaurant': 'Bardiner', 'Бар "РелокантЪ"': 'РелокантЪ', 'Քավոր Ռեստորան Պանդոկ': 'Քավոր',
    'Studio N7 Yerevan': 'Studio N7', 'Indian Mehak Restaurant': 'Indian Mehak',
    "Prince Princess Children's Clothing Shop": 'Prince Princess', 'Բախի Մառան/ Bakhi Maran': 'Բախի Մառան',
    'Gioielli Boutique': 'Gioielli', 'Takri Restaurant': 'Takri', 'Storia Bar Restaurant': 'Storia',
    'Chobani Restaurant': 'Chobani', 'KafeKopa Garden': 'KafeKopa', 'Napoleon Cafe-Bar': 'Napoleon',
    'YANKEE PUB': 'Yankee Pub', 'Lavoo Hookah Gamezone': 'Lavoo', 'Pepela Lounge': 'Pepela',
    'Cataleya Flowers Art Studio': 'Cataleya Flowers', 'Կաթսա / Katsa': 'Կաթսա', 'Mos Lounge and Bar': 'Mos Lounge',
    'Bold Italic Restaurant Yerevan': 'Bold Italic',
    'World of Gold  Ոսկու Աշխարհ Мир Золота Vosku Ashxarh': 'Ոսկու աշխարհ', 'VAS Supermarket': 'VAS',
    'Why Not Evn': 'Why Not', 'Al Shadi (Restaurant)': 'Al Shadi', 'Luys optic': 'Luys Optic',
    'Yasmine Restaurant': 'Yasmine', 'DOP Hookah Lounge': 'DOP', 'Njoy Family Restaurant': 'Njoy',
    'Vidi Behind the Blue Door': 'Vidi', 'Villa Avenue Restaurant': 'Villa Avenue', 'Camilla Yerevan': 'Camilla',
    'Sorrento Pushkin 40': 'Sorrento', 'Ibrands Boutique': 'Ibrands', 'Dr.Veggie': 'Dr. Veggie',
    'Beatles Pub Yerevan': 'Beatles Pub', 'Mussa Restaurant & Cafe': 'Mussa', 'Nor Zovq': 'Նոր Զովք',
    'Lifefood.am': 'Lifefood', 'Alibi Yerevan': 'Alibi', 'Ohanyan Liquor Store': 'Ohanyan',
    'CULT Thematic Bar and Restaurant': 'CULT', 'YU cafe': 'YU Cafe', 'Almond Restaurant & Wine Bar': 'Almond',
    'PURI - neo bistro': 'PURI', 'Famous Kalyan Sayat-Nova St.': 'Famous Kalyan', 'Friends Bar Club': 'Friends Bar',
    'Origins Cocktail Bar': 'Origins', 'Aragil Caucasian Cuisine': 'Aragil', 'Monroe Cocktail House': 'Monroe',
    'Hookah Place Yerevan': 'Hookah Place', "Danny's Cafe and Bar": "Danny's", 'Aperitivo Italian Trattoria': 'Aperitivo',
    'BOHO by Status': 'BOHO', 'Mr. GYROS': 'Mr. Gyros', 'Pizzanini - Teryan': 'Pizzanini', 'Khmorjik Bakery': 'Khmorjik',
    'Brume by Xutorok': 'Brume', 'Rosiayi Shaurma': 'Ռոսիայի շաուրմա', 'My Cover Yerevan': 'My Cover',
    'Կանյոն Պանդոկ / Canyon Tavern': 'Կանյոն Պանդոկ', 'PEGAS Yerevan': 'PEGAS', 'Proshyan Shaurma Pizza': 'Proshyan Shaurma', 'Mobile group': 'Mobile Group', 'Libananyan Food Factory': 'Libananyan',
    'wolf lounge bar': 'Wolf Lounge Bar', 'Onanyan Restaurant': 'Onanyan', 'Zark Restaurant': 'Zark',
    'Pastrami Yerevan': 'Pastrami', 'IDBank Head office': 'IDBank', 'Viva Style Yerevan': 'Viva Style',
    'Picasso Yerevan': 'Picasso', 'Senat Restobar': 'Senat', 'Laziz Armenia': 'Laziz',
    'Tabbouleh Lebanese Restaurant': 'Tabbouleh', 'Coffee House Tumanyan': 'Coffee House',
    'Ameriabank': 'Ամերիաբանկ', 'snapp mobile': 'Snapp Mobile',
}
# The picture in the window, where the category in the data says something else.
SHOWS = {'YAN pandok / ՅԱՆ պանդոկ': DINING, 'Cataleya Flowers Art Studio': 'florist', 'Khmorjik Bakery': BAKERY,
         'Z-art Jewellery': JEWELS}
LEAVE = {
    'no shop front, or not clear what it is': '''
        Rock Four Food and Mood|Cyber Stars Internet Game Club|AMV LABS|3DWAX|Arhvestanots Cultural Centre|Yeraz Kids Center|
        Magnusmedical|MCS|GES|Shooter Game Zone|Secret Rooms|Premium Credit UCO|BeeForce VR Cafe|H. C. Andersen Club|
        CCC Yerevan|Award Gaming|Night-Bar-Erevan  charents 9|Calone Perfume|Old Yard bar & restaurant/ Հին Բակ''',
    'the name is only a trade or an address': 'Bakery|Fruit market|Boutique Fashion|Baxramyan 1|2 Hin Yerevantsi Street',
    'a stall inside a mall or the gold market': '''GUESS|Skechers Rio Mall|Major Jewellery|Deron Jewelry|
        Caprice Exclusive Jewellery|Z-art Jewellery|Mondo di Oro''',
    'the address means another place': 'Genacvale Pandok|CEO3',
    'two addresses at about the same confidence': 'Lavoo Hookah Gamezone|LaVoo Armenia',
    'a coffee brand, perhaps only its office': 'Cafes Richard',
    'an older name of a place that is there': 'Armbusinessbank Cjsc',
    'already in the game, in other letters or translated': '''
        Wine Time|Yasmine Restaurant|Station|Sweet Coast|KFC|Le Petit Paris|New York Bar|Tabbouleh Lebanese Restaurant''',
    'perhaps a shop that is already in the game next to it': '''
        Indian Mehak Restaurant|Karma Indian Restaurant|HOUL|Coffee House Abovyan 42|Smart Store|Libananyan Food Factory''',
    'hand-built in the game': '''Wine Republic|The Coast|Limone|gotcha boba bar|Melrose Avenue Cafe|J Space Yerevan|
        Sorriso Gelato|August|Pekin Cascade|Haleb1999|Anteb Restaurant''',
}
LEFT_OUT = {name.strip(): reason for reason, names in LEAVE.items() for name in names.split('|')}


def look_of(r):
    look = SHOWS.get(r['name']) or LOOKS.get(r['detail']) or BROAD.get(r['category'])
    return BAKERY if look == DINING and COUNTER.search(latin(r['name'])) else look


# --- written addresses ---------------------------------------------------------
PLAIN = set('''street avenue lane deadlock pass highway cul de sac poghots poghoc poghotsi poghota poghotayi nrbantsk
nrbantsq pakughi antsughi ulitsa prospekt prospect ave av st str pog pogh pogots lines line and the yerevan erevan
armenia hayastan am ul pr bldg building bld apt house h shop city center centre kentron near marshal mesrop
republic square hraparak area'''.split())
LANE = re.compile(r'\b(lane|nrbantsk|nrbantsq|nrb|deadlock|pakughi|antsughi|antsum|tupik|pereulok|pass|cul|'
                  r'backstreet|impasse|lines?|sharq|shark)\b')
# One street under two spellings in the map file.
ONE = {'Mesrop Mashtots Avenue': 'Mashtots', 'Nalbandyan Street': 'Nalbandyan', 'Sayat Nova avenu': 'Sayat-Nova',
       'Byuzand Street': 'Pavstos Buzand Street', 'Byusand Street': 'Pavstos Buzand Street',
       'Yeznik Koghbaci Street': 'Yeznik Koghbatsi Street', 'Melik Adamyan Street': 'Melik-Adamyan Street',
       'Hrachya Qochar Street': 'Hrachya Kochar Street', 'Alek Manukyan Street': 'Alek Manoukyan Street'}
ALSO = {'Amiryan': 'Amiryan;King Pap;Pap Tagavor', 'Mashtots': 'Mashtots;Mashtoc', 'Marshal Baghramyan Avenue': 'Baghramyan',
        'Northern Avenue': 'Northern;Hyusisayin;Severny;Северный;North', 'Pavstos Buzand Street': 'Buzand;Byuzand;Byuzanda',
        'Hin Yerevantsi Street': 'Hin Yerevantsi', 'Grigor Lusavorich Street': 'Lusavorich;Lusavorichi',
        'Hanrapetutyan Street': 'Hanrapetutyan;Hanrapetutyun', 'Tigran Mets Avenue': 'Tigran Mets;Tigran Metsi',
        'Aram Street': 'Aram;Arami', 'Yeznik Koghbatsi Street': 'Koghbatsi;Koghbaci;Кохбаци',
        'Vardanants Street': 'Vardanants;Vardananc', 'Khanjyan Street': 'Khanjyan;Khandjian;Ханджяна',
        'Zakian Street': 'Zakyan;Zaqyan', 'Yekmalyan Street': 'Yekmalyan;Ekmalyan', 'Tolstoy Street': 'Tolstoy;Толстого',
        'Movses Khorenatsi Street': 'Khorenatsi;Xorenaci'}
# First names that streets share with other streets, malls and people.
FIRST = {'aram', 'leo', 'gevorg', 'tigran', 'sose', 'frik', 'vahram', 'hrachy', 'arm', 'grigor', 'mher'}
# The third house of a number is Գ here, В in Russian and v or c in Latin letters.
LETTER = dict(zip('աբգդеабвгvc', 'abgdeabgdgg'))


def bare(word):
    """A street word without the letters that every spelling writes differently."""
    for old, new in (('ou', 'u'), ('iu', 'yu'), ('tch', 'ch'), ('dj', 'j'), ('w', 'v'), ('x', 'kh'), ('q', 'k'), ('ph', 'p'),
                     ('th', 't'), ('gh', 'g'), ('kh', 'h'), ('tz', 'ts'), ('ck', 'k')):
        word = word.replace(old, new)
    word = re.sub(r'c(?!h)', 'ts', word)
    word = re.sub(r'i?ya|ia', 'ya', word)
    word = re.sub(r'(.)\1+', r'\1', word)
    word = re.sub(r'(yan|yants)(i|u|its|in|s|a)?$', 'yan', word)
    return word.rstrip('aeiouy') or word


def core(text):
    return [bare(w) for w in latin(text).split() if w not in PLAIN and len(w) > 1 and not re.search(r'\d', w)]


def house_numbers(text):
    """[(number, letter, part), ...]. "12, 6 Alek Manukyan St" is number 12/6."""
    t = re.sub(r'\b(am\s*)?(00\d\d|37\d\d)\b', ' ', (text or '').lower())
    t = re.sub(r'^\s*(\d+[^\W\d_]?)\s*,\s*(\d+)(?!\d)(/\d+)?', r'\1/\2 ', t)
    t = re.sub(r'\b\d+\s*-?\s*(st|nd|rd|th|րդ|ին)\b(?!\s*\d)', ' ', t)
    found = re.findall(r'(?<![\d+])(\d{1,3})(?:\s?([աբգդեабвгabcd])(?![a-zа-яա-ֆ]))?(?!\d)(?:\s*[/\\-]\s*(\d{1,3}))?', t)
    return [(a.lstrip('0') or '0', LETTER.get(l, l), b) for a, l, b in found]


class Streets:
    """Every street of the centre in the spellings people use."""
    def __init__(self, city):
        self.all, self.cache = {}, {}
        for (oid, _, flat), profile in zip(city.map['blocks'], city.map['profiles']):
            x, z = flat[0] / 10 + S.EAST, flat[1] / 10 + S.SOUTH
            if profile[4] < 0 or not (BOX[0] < x < BOX[1] and BOX[2] < z < BOX[3]):
                continue
            en, hy = city.map['streetBook'][profile[4]]
            name = self.one(S.BY_ARMENIAN.get(hy) or S.tidy(en) or hy)
            if name == 'Republic Square':
                continue
            entry = self.all.setdefault(name, dict(lane=bool(LANE.search(latin(en + ' ' + hy))), forms=set()))
            entry['forms'].update(tuple(core(t)) for t in (en, hy) if core(t))
        for name, forms in ALSO.items():
            self.all[name]['forms'].update(tuple(core(t)) for t in forms.split(';'))

    @staticmethod
    def one(name):
        return ONE.get(name, name)

    def find(self, address):
        if address not in self.cache:
            self.cache[address] = self.search(re.sub(r'(?<=[^\W\d_])(?=\d{1,3}\b)|(?<=\d)(?=[^\W\d_]{4})', ' ', address or ''))
        return self.cache[address]

    def search(self, address):
        have, lane = core(address), bool(LANE.search(latin(address)))
        for near in (False, True):
            found = defaultdict(set)
            for name, entry in self.all.items():
                for form in entry['forms'] if entry['lane'] == lane else ():
                    fits = [w for w in have for f in form if w == f or near and len(f) > 4 and len(w) > 4
                            and SequenceMatcher(None, w, f).ratio() >= 0.86]
                    key = max(form, key=len)
                    if any(w == key or near and SequenceMatcher(None, w, key).ratio() >= 0.86 for w in fits):
                        # "Aram Khachatryan" is not Aram Street.
                        if len(form) == 1 and key in FIRST and any(w not in fits and w.endswith('yan') for w in have):
                            continue
                        found[len(set(fits))].add(name)
            if found:
                return found[max(found)]
        return set()


# --- the game's own houses -----------------------------------------------------
FACTS = '''
import { readFileSync, readdirSync } from 'node:fs'
const root = process.argv[1]
const from = (f) => import('file://' + root + '/src/' + f)
const { makeNetwork, east, south } = await from('streets.js')
const { streetSigns } = await from('shopPlan.js')
const { fixed, survey } = await from('living/plan.js')
const { bakeryRow } = await from('moskovyanLane.js')
const { elevation } = await from('elevation.js')
const data = JSON.parse(readFileSync(root + '/public/map/kentron.json'))
const ask = JSON.parse(readFileSync(0))
const net = makeNetwork(data)
const key = (b) => [b.id, Math.round((b.pts[0].x - east) * 10), Math.round((b.pts[0].z - south) * 10)].join()
const blocks = new Map(net.blocks.map((b) => [key(b), b]))
// Walls that a living street builds, or covers in part. Somebody has studied them.
const living = []
for (const file of readdirSync(root + '/src/living/streets').filter((f) => f.endsWith('.js') && f !== 'example.js')) {
  let s
  try {
    s = survey(file, await from('living/streets/' + file), net)
  } catch (e) {
    console.error(file + ' does not load, its walls are not known: ' + e.message)
    continue
  }
  for (const { b, k } of s.walls.values()) living.push([key(b), k])
  for (const [id, k] of s.module.covers ?? []) for (const b of net.blocks) if (b.id === id) living.push([key(b), k])
}
const onRoad = (x, z) => net.near(x, z).some((e) => {
  const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
  return Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w / 2
})
// Shops with walls of their own in housefronts.js, storefronts.js and tumanyanFronts.js
// (32850119, whose sign tests/shopAlignment.test.js measures to the centimetre).
const own = new Set([532973770, 464941052, 1193176060, 168367696, 32850119, bakeryRow])
const probe = [900000000, 0, 0, 0, 1, 5, 0.3, 14, 'x']
const walls = ask.map(([name, k]) => {
  const b = blocks.get(name)
  if (!b) return { no: 'footprint changed by the game' }
  const p = b.profile, a = b.pts[k], d = b.pts[(k + 1) % b.pts.length]
  const l = Math.hypot(d.x - a.x, d.z - a.z), dx = (d.x - a.x) / l, dz = (d.z - a.z) / l
  const nx = -dz * p.sign, nz = dx * p.sign
  const no = fixed(b) || (own.has(b.id) || !streetSigns([[b.id, ...probe.slice(1)]]).length) && 'a house with fronts of its own'
    || b.passageWalls?.has(k) && 'inside of a drive' || b.h < 4.1 && 'too low for a sign'
  const at = (s, out) => [a.x + dx * s + nx * out, a.z + dz * s + nz * out]
  const spots = []
  for (let s = 0; s <= l; s += 0.5) {
    const [x, z] = at(s, 0), y = elevation(x, z)
    let free = !net.solid(...at(s, 0.25), y + 1) && !net.solid(...at(s, 0.8), y + 1) && !net.solid(...at(s, 1.6), y + 1)
      && !net.contact(...at(s, 1.35), 0.75, y + 0.5) && Math.abs(elevation(...at(s, 1.2)) - y) < 0.25
    let kerb = 0
    while (kerb < 12 && !onRoad(...at(s, kerb))) kerb += 0.25
    spots.push([free && kerb > 1.2 ? 1 : 0, Math.round(y * 100) / 100, kerb])
  }
  const doors = (p.entrances ?? []).map((q) => [(q.x - a.x) * dx + (q.z - a.z) * dz, Math.abs((q.x - a.x) * nx + (q.z - a.z) * nz), 1])
  if (p.door && p.pin) doors.push([(p.door.x - a.x) * dx + (p.door.z - a.z) * dz, Math.abs((p.door.x - a.x) * nx + (p.door.z - a.z) * nz), 0])
  return { no: no || '', first: [Math.round((b.pts[0].x - east) * 10), Math.round((b.pts[0].z - south) * 10)], nx, nz, h: b.h, floors: p.floors, spots, doors: doors.filter((q) => q[1] < 1).map((q) => [q[0], q[2]]),
    gaps: [...(b.footway?.openings.get(k) ?? [])],
    living: living.some((q) => q[0] === name && q[1] === k) ? [[0, l]] : [] }
})
console.log(JSON.stringify(walls))
'''


def ask_game(walls):
    run = subprocess.run(['node', '--input-type=module', '-e', FACTS, str(ROOT)], input=json.dumps(walls),
                         check=True, stdout=subprocess.PIPE, text=True)
    return json.loads(run.stdout)


# --- from a place to a wall ----------------------------------------------------
class Centre:
    def __init__(self):
        self.city = S.City()
        self.streets = Streets(self.city)
        self.houses, self.walls_of, self.grid = defaultdict(list), defaultdict(list), S.Grid()
        for i, b in self.city.buildings.items():
            b['street'] = self.streets.one(b['street'])
            # "9/2" and "9-11" both stand for number 9.
            b['said'] = house_numbers(b['number'])[:1]
            for n in b['said']:
                self.houses[b['street'], n[0]].append(i)
        for i, w in enumerate(self.city.walls):
            w['street'] = self.streets.one(w['street'])
            if w['setback'] < 30:
                self.walls_of[w['building']].append(i)
                self.grid.add(i, [w['a'], w['b']])

    def off(self, p, i):
        ring = self.city.buildings[i]['ring']
        return 0 if S.inside(p, ring) else min(S.nearest_on(p, a, b)[0] for a, b in zip(ring, ring[1:] + ring[:1]))

    def settle(self, r):
        """(level, walls in order of trust) or the reason why there is no wall."""
        p, walls = (r['x'], r['z']), self.city.walls
        streets = self.streets.find(r['address'])
        said = house_numbers(r['address'])
        far = lambda i: S.nearest_on(p, walls[i]['a'], walls[i]['b'])[0]
        near = sorted((far(i), i) for i in self.grid.near([p], 12) if far(i) < 12)
        if streets and said:
            found = [(self.off(p, i), n, i) for n in said[:1] for s in streets for i in self.houses[s, n[0]]]
            exact = [(d, i) for d, n, i in found if self.city.buildings[i]['said'][0] == n]
            close = [(d, i) for d, n, i in found]
            for level, limit, houses in ((4, 30, exact), (3, 12, close)):
                d, i = min(houses, default=(99, 0))
                if d > limit:
                    continue
                own = [w for w in self.walls_of[i] if walls[w]['street'] in streets]
                if not own:
                    # A corner house, or one behind the front row: only the wall right at the pin.
                    level, own = 2, [w for w in self.walls_of[i] if far(w) < 8]
                if not own:
                    return None, 'the written house has no wall on its street'
                return level, sorted(own, key=far)
            if found:
                return None, 'the pin is far from the written house'
            if near and any(self.city.buildings[walls[i]['building']]['number'] for d, i in near if d < 5):
                return None, 'the written number is not on the map'
        elif not streets and core(r['address']):
            return None, 'address names something we do not know'
        if r['shared'] > 1 or r['default']:
            return None, 'only a pin, and other places share it'
        if not near or near[0][0] > 4.5:
            return None, 'only a pin, and no wall within a few metres'
        first = walls[near[0][1]]
        if streets and first['street'] not in streets:
            return None, 'only a pin, and it is on another street'
        for d, i in near:
            w = walls[i]
            level = abs(w['nx'] * first['nz'] - w['nz'] * first['nx']) < 0.2 and w['building'] == first['building']
            if d < near[0][0] + 4 and not level:
                return None, 'only a pin, between two walls'
        return 1, [near[0][1]]


def key_of(b, flat):
    return f"{b['id']},{flat[0]},{flat[1]}"


# Metres along a wall, from its first map point, where the running game already shows something a
# new front would hide or be hidden by: a hand-built counter or sign, a balcony at the height of
# the lettering, a canopy, a pier, a trunk close to the wall, a step. Seen every half metre at five heights
# with the rows switched off, and again behind them switched on, 25 December 2026. "house,x,z/wall from-to from-to; ..."
# Tumanyan 40 (168367694) keeps the feet of its arches when a shop moves in, and they hang over the
# letters. One place there is free of them.
BUSY = {name: [tuple(map(float, q.split('-'))) for q in spans] for name, *spans in (
    entry.split() for entry in '''
    1011241618,-4296,6647/4 4.8-5.2; 1011241619,-4007,6908/10 6.8-8.8; 1011241619,-4007,6908/8 0-0.2 24.2-25.8;
    1011241620,-4728,7071/5 59.2-59.8; 1011874368,-2654,-1063/1 36.8-39.2 61.2-63.8; 1011874376,-869,2518/1 0.8-6.8 7.8-9.2
    10.8-14.2 31.2-37.8; 1013315283,-6274,1210/0 0.2-6.8; 1050741365,-6255,-1317/1 0.2-4.2; 1050758065,-5254,3268/0 5.2-5.8;
    1167111143,-15905,-5733/5 8.2-11.2 14.8-17.2 18.8-19.8; 1174041842,4942,-3000/2 0.2-4.8; 119521902,-7290,251/7 2.8-3.2 6.2-7.8
    30.2-31.8 34.2-37.2 38.2-39.8; 1252633288,2763,-5605/0 11.8-12.2 14.8-15.2 16.2-18.2 23.2-24.8; 132952131,6458,-4930/0 33.2-35.2
    62.2-62.8; 133000073,5333,-3689/3 0.2-6.2 9.8-11.2; 133008184,4980,-4150/3 61.8-78.2; 133142441,-846,718/1 0-60;
    133144295,-2290,4856/0 0.2-8.8; 133144310,-2383,4735/0 6.8-15.2; 133369748,3650,475/1 3.8-7.8 23.2-27.2; 133369749,3992,112/1
    11.8-15.2 31.2-33.8; 133369754,4716,-724/1 6.2-7.8 10.3-11.2; 133369754,4716,-724/2 6.2-8.2 9.8-10.2; 1373178222,-2211,-696/2
    0.2-3.8; 1565320083,-2439,4712/3 0-24; 167997247,-1241,892/1 0.2-7.2 14.8-21.8; 168367661,715,2022/2 12.2-15.2 24.2-27.2;
    168367663,-2369,-2307/3 29.8-30.2; 168367685,-1428,2965/0 3.2-9.8 22.8-29.2; 168367687,1217,2455/2 0.2-2.8 18.2-24.8;
    168367694,-2889,-1941/0 0.2-24.3 28.8-44.2; 173300297,-7514,20506/1 0.2-16.8; 173303002,-4734,-154/6 37.8-38.2; 173656547,-7769,1798/5 0-38;
    173656556,-6810,2379/2 4.2-4.7 18.7-19.1 19.5-19.9; 18715073,-2384,-1552/1 0.2-5.8 13.8-17.8 19.2-21.8 25.8-27.2 30.2-31.8
    36.8-38.2 43.2-45.8 50.2-52.2 58.8-61.8 63.8-65.8 71.8-73.8 77.8-79.8 81.8-85.2; 216061423,-1182,11934/0 13.8-15.2 18.2-19.8
    22.2-24.2 25.2-25.8 26.8-27.2 29.8-31.2 44.2-44.8; 217630834,-3106,-1081/3 13.3-14.1 14.2-14.8; 217630845,-3201,-1649/15 4.2-4.8
    19.8-21.2 37.2-39.2; 217630847,-3558,-1990/4 0-39; 217689342,-6259,-1234/5 39.8-42.8 59.8-65.8; 217783927,5546,6924/16 11.2-12.8
    29.8-31.2; 217803565,-8493,22211/3 30.8-31.6; 217810451,6423,4471/0 0-60; 217810455,6746,6427/2 0.2-3.8 6.8-7.2 10.2-11.2
    13.8-14.2 38.2-38.8; 217810459,7049,3594/2 0.2-2.8 9.8-11.2 21.8-24.2; 217810463,6366,6304/9 0-30.2; 217811696,4560,542/5
    18.8-20.2 30.2-31.8; 217834430,1985,2355/1 15.2-27.2; 217834438,4300,3012/2 15.8-18.8 27.2-33.8 34.8-37.8 38.8-45.2 46.2-48.2;
    217834446,2656,3229/0 0.2-2.8; 217834453,2758,5425/4 57.8-58.2; 217836307,7050,-1255/0 0.2-3.2; 217836309,6929,-2954/0 0.2-1.8
    11.4-15.8 20.2-23.8; 217838523,3767,-5752/2 29.2-30.8 37.8-38.2; 217839593,9137,-703/4 14.8-15.8; 217841332,2480,8481/4
    22.2-30.2; 217848033,-207,-4032/1 1.2-15.2; 217848034,-821,-4302/0 16.2-17.8 19.8-21.2 23.2-23.8 26.8-27.2 37.8-40.8;
    217848037,-228,-4960/1 0-0.8 3.8-14.8 17.2-38.2; 217848038,1141,-4903/5 16.8-18.8; 217848039,-1023,-4609/0 0.2-0.8 2.8-3.2
    16.8-17.2 19.2-20.8 22.8-23.2 33.2-36.2; 217848042,-3006,1488/0 0.2-6.2 9.2-12.2 13.2-16.2 18.8-27.8 30.2-36.2;
    217850619,-1226,-2726/3 0-1.8; 217850623,776,-3825/1 22.8-24.2 46.2-47.8 52.8-54.2; 217850628,3663,-1654/11 0.2-2.8 7.2-8.8
    15.2-16.2; 218222196,-4418,678/2 0.2-3.2 14.2-17.2; 218276874,2003,8865/3 9.8-13.8; 218635811,-10035,8025/5 44.8-47.8;
    218635824,-10623,5485/5 0.2-2.8; 218664806,-5571,5500/1 57.8-58.2; 218697573,-7331,7398/4 16.8-17.2 20.8-21.2 25.2-27.2
    31.2-32.2; 218703436,-3325,1908/5 10.6-10.9 19.2-20.8; 218703437,-6292,8117/2 44.8-46.8 58.2-63.8; 218703439,3997,7385/0
    11.2-11.8; 220513119,-697,11867/1 29.8-30.2; 222273302,-1288,10809/2 23.8-24.2 26.8-27.2; 223182203,8968,-1094/10 7.8-9.2
    29.2-31.2 34.2-35.8; 31663183,91,9386/1 14.8-19.2 22.2-23.8 30.8-32.2; 31664263,-8097,12460/10 0-0.2 4.2-4.8 8.2-8.8 12.2-12.8;
    31664263,-8097,12460/9 4.2-4.8 8.2-8.8 12.2-12.8 16.2-16.8 20.4-21.2 24.8-25.2; 31667080,1321,9767/14 1.2-3.8;
    31667080,1321,9767/15 1.2-5.2; 31667080,1321,9767/16 0-4.8; 31667080,1321,9767/17 0-0.2 1.8-4.2; 31853526,6284,7167/11 0.2-2.8;
    31855159,960,6574/14 0-59; 31856527,3469,7681/0 0.2-3.2 14.2-20.8 23.8-24.2; 31856603,3194,8210/18 0-0.2; 31869260,2666,3811/2
    0.2-2.8 20.2-20.8; 31916121,2363,2940/0 0-60; 32804176,1670,2289/0 10.6-11.4; 32850010,5815,-2641/0 1.2-2.8 18.2-19;
    32850119,4951,5367/0 54.2-56.8; 32851910,-4857,6208/6 39.8-40.8; 32861154,4119,5270/7 0.2-2.8; 330130545,-6799,5456/11 10.8-12.8
    29.2-31.2; 330130545,-6799,5456/9 0-0.2 7.2-7.8; 33045813,-8194,9275/3 24.8-26.8; 33045813,-8194,9275/5 0.2-2.8 13.2-14.8;
    33075062,751,-4128/14 0.8-16.2 17.8-29.2 35.2-47.8 49.2-60.8; 33075064,660,-4954/6 2.8-28.2 33.2-41.2; 33230613,-1456,-1502/4
    0-60; 33230616,-385,-4784/4 24.8-44.2 45.8-59.2 60.2-60.8; 33291484,-5909,4467/6 0.2-2.8 7.8-14.8; 33292763,-2987,3596/19
    19.2-25.8 26.8-34.8; 380061643,-9913,4956/2 0.2-7.8; 411563343,-4026,5454/12 7.8-9.2 11.8-12.2; 416536432,-4884,5491/0
    42.2-42.8; 424287701,-13166,5332/0 1.2-2.8; 424583556,7519,8672/8 0.2-3.2 4.2-6.8 9.8-10.2; 463557810,-5500,5563/6 6.2-13.8
    26.3-27.1 31.8-32.8; 464791035,-4443,5025/3 0.2-0.8 19.8-22.2; 467714683,-10615,-8294/0 10.2-13.2; 470727771,-2087,2326/0
    0.2-6.8 20.8-23.8 26.2-49.2 51.8-58.2 62.2-65.2; 472037956,-507,6336/0 11.2-12.2 17.2-17.8 23.2-23.8 29.2-29.8 34.8-35.8
    39.8-41.2; 472038311,-137,6676/0 0.2-3.8 5.2-17.2 18.8-21.2; 472396560,8429,7701/2 0.2-8.2; 472676588,3944,10553/7 0.2-2.8;
    472698226,4259,10129/0 0.2-4.8 10.2-18.8 20.2-28.8 30.2-36.8; 474442403,-11514,6654/2 38.8-39.2 64.2-65.2;
    475922702,1401,12453/11 0.2-2.8 13.8-34.8; 476041075,-4006,380/10 22.2-22.8 86.2-86.8; 476047383,-3489,1015/1 22.8-26.8
    40.8-41.2; 476047385,-3055,764/0 50-50.5 55.2-56.8; 476054435,-5331,2031/3 2.2-3.2 7.2-7.8 11.8-12.8 16.8-17.2;
    476292790,5419,-398/23 0.2-7.8 18.2-19.2 20.2-22.2 23.2-24.2; 482805046,-5420,-2059/2 0.2-8.2 10.2-16.2 19.8-28.8;
    482805048,-5760,-2021/4 0.2-16.2 18.8-25.8; 482805050,-6236,-1542/2 0.2-2.8; 49840580,-464,-5009/0 3.2-11.8 13.8-14.2;
    530859278,-1676,-10746/2 1.2-3.8; 530859278,-1676,-10746/4 0-0.2; 532546020,-4828,4068/2 0.2-2.8 5.2-5.8 10.8-11.2 15.8-16.8
    21.2-21.8; 543673138,-9117,6874/1 0.8-2.8; 543695164,-6064,1414/7 0.2-9.8 14.2-19.8; 631060830,-2113,356/5 2.2-17.8;
    631060830,-2113,356/7 0-0.2 0.7-5; 636293801,4083,4519/0 0-6.8; 636293801,4083,4519/2 11.8-12.2; 636293803,4450,4808/2 0-8.8;
    678756165,2060,-83/7 0-0.2; 678756166,2266,-131/4 4.8-6.2 7.8-16.2 20.2-24.8 27.2-28.8 29.8-43.8; 742876570,8273,6316/1
    33.8-34.2; 785697911,-9402,-5048/3 0-2.8; 799142434,8245,2792/2 0.2-3.2 10.8-17.2 19.2-19.8; 800469024,-7981,1295/11 1.2-3.8;
    801961275,-8194,844/5 0.2-6.8 7.8-12.8; 801961275,-8477,1149/3 0.2-8.2 10.2-16.2 33.2-35.8; 801961275,-9177,1695/2 0.2-6.8
    10.8-17.2 20.8-22.8; 801991980,-7668,6712/2 12.2-13.8 32.2-33.8; 820106663,3230,-1998/1 20.8-23.8 26.2-27.8 41.8-44.8 46.2-47.8
    51.8-58.2; 820109582,2700,-2541/0 23.8-25.2 37.2-38.8; 820116224,1427,-970/0 0-44; 82072432,-2804,14648/2 23.8-25.8 52.2-52.8;
    821217182,4716,160/10 0-0.8 2.8-4.2; 821217182,4716,160/6 0-2.2 3.8-4.2; 821217182,4716,160/8 0.2-8.2; 821217184,5334,-245/3
    0.2-2.8 5.2-6.8; 82550747,-7735,-173/1 28.8-31.8; 82550775,-2526,729/10 11.8-14.2 25.2-25.8; 82550802,-4788,-2520/0 5.8-6.2
    20.2-23.2 30.2-33.2 43.2-44.2; 82550815,-3230,1815/2 35.8-37.8; 82681522,-5012,-412/3 0.2-2.8; 82681537,-11246,-8391/0 6.8-13.2
    17.2-20.2; 82683581,4259,10129/8 6.2-8.2; 83704773,9908,8219/0 15.8-19.2 20.2-22.8 29.8-35.2; 945981875,-3541,-13419/1
    13.8-14.2; 948004931,-4082,12484/12 10.2-13.2 17.8-20.8 25.8-28.8 33.2-36.2 41.2-44.2; 98621044,3697,-4635/1 11.2-11.8;
    98621058,-4680,-2301/3 0.2-11.8; 98621063,-6293,-832/5 0.8-6.8 10.8-17.2 18.8-19.2 21.2-27.8; 98621064,-4415,-2467/3 0-3.8
    10.8-17.2; 98621071,-3826,1353/1 9.8-16.8; 993972873,-1296,20241/5 6.2-6.8 9.2-10.8
'''.split(';'))}


# How sure the house is: 4 street and number, 3 the number but another part of the house, 2 the
# house but none of its walls is on the written street, 1 only the pin. And how many metres along
# the wall the front may stand from the pin.
REACH = {4: 16, 3: 9, 2: 5, 1: 3}
GAP = 0.5       # bare wall between two fronts, and at the ends of a wall
SMALL = 3.8


class Wall:
    """One wall of the map with the stretches that are still free."""
    def __init__(self, centre, w, facts, signs):
        ring = centre.city.buildings[w['building']]['ring']
        self.a, d = ring[w['wall']], ring[(w['wall'] + 1) % len(ring)]
        self.length = math.dist(self.a, d)
        self.dx, self.dz = (d[0] - self.a[0]) / self.length, (d[1] - self.a[1]) / self.length
        self.nx, self.nz, self.facts = facts['nx'], facts['nz'], facts
        self.taken, self.fronts = [(-9, 0), (self.length, self.length + 9)], 0
        for s in signs:
            u, out = self.along((s['x'], s['z']))
            if abs(out) < 2.5 and -s['width'] < u < self.length + s['width']:
                half = s['width'] / 2 if s['nx'] * self.nx + s['nz'] * self.nz > 0.5 else 0.5
                self.taken.append((u - half, u + half))
                self.fronts += 1
        for u, surveyed in facts['doors']:
            self.taken.append((u - 0.65, u + 0.65) if surveyed or self.length > 12 else (0, 0))
        self.taken += [tuple(q) for q in facts['gaps'] + facts['living']]
        # The spans of BUSY are up to a quarter of a metre too long at both ends.
        self.taken += [(min(lo + 0.2, (lo + hi) / 2 - 0.1), max(hi - 0.2, (lo + hi) / 2 + 0.1)) for lo, hi in BUSY.get(facts['name'], ())]
        for i, (free, _, _) in enumerate(facts['spots']):
            if not free and GAP < i / 2 < self.length - GAP:
                self.taken.append((i / 2 - 0.25, i / 2 + 0.25))
        self.seen = sorted(self.along(q)[0] for q in (w['a'], w['b']))

    def along(self, p):
        x, z = p[0] - self.a[0], p[1] - self.a[1]
        return x * self.dx + z * self.dz, x * self.nx + z * self.nz

    def room(self, u, reach, wide):
        """The best free place for a front near u: (middle, width, start and end of the free stretch)."""
        cuts = sorted((lo - GAP, hi + GAP) for lo, hi in self.taken if hi > lo)
        cuts += [(-99, self.seen[0]), (self.seen[1], self.length + 99)]
        free, at = [], -99
        for lo, hi in sorted(cuts):
            if lo - at >= SMALL:
                free.append((at, lo))
            at = max(at, hi)
        options = []
        for lo, hi in free:
            width = min(wide, hi - lo)
            middle = min(hi - width / 2, max(lo + width / 2, u))
            # On a steep street the front would lean like a parallelogram.
            if abs(self.grade(middle - width / 2) - self.grade(middle + width / 2)) < 0.16:
                options.append((abs(middle - u), middle, round(width - 0.05, 1), lo, hi))
        best = min(options, default=None)
        return best[1:] if best and best[0] <= reach else None

    def grade(self, u):
        i = min(len(self.facts['spots']) - 1, max(0, u * 2))
        lo, hi = self.facts['spots'][int(i)][1], self.facts['spots'][min(len(self.facts['spots']) - 1, int(i) + 1)][1]
        return lo + (hi - lo) * (i - int(i))

    def pin(self, middle, width, lo, hi):
        """Whole decimetres on or just before the wall, so that nothing has to be moved later."""
        best = None
        for step in range(-60, 61):
            u = middle + step / 100
            x = self.a[0] + u * self.dx - S.EAST
            z = self.a[1] + u * self.dz - S.SOUTH
            for X in (math.floor(x * 10), math.ceil(x * 10)):
                for Z in (math.floor(z * 10), math.ceil(z * 10)):
                    v, out = self.along((X / 10 + S.EAST, Z / 10 + S.SOUTH))
                    if 0.001 < out < 0.05 and lo - 0.1 < v - width / 2 and v + width / 2 < hi + 0.1:
                        best = min(best or (9,), (abs(v - middle), X, Z, v))
        return best


def clash(x, z, nx, nz, w, others):
    """Fronts on two walls of one corner can meet in the air."""
    for q in others:
        for s in (-w / 2, 0, w / 2):
            for out in (0.05, 0.35):
                dx, dz = x + nz * s + nx * out - q[0], z - nx * s + nz * out - q[1]
                if abs(dx * q[3] - dz * q[2]) < q[4] / 2 + 0.3 and -0.3 < dx * q[2] + dz * q[3] < 0.7:
                    return True
    return False


def fits_look(r):
    look = look_of(r)
    name = latin(r['name'])
    if look == 'florist' and r['name'] not in SHOWS and not re.search(r'flor|flow|tsaghi|rose|buket|bouquet|cvet|tsvet|bloom', name):
        return None
    return look


def main():
    centre = Centre()
    B.add_streets(centre.city.map['streetBook'])
    shops, built = B.signs_in_game()
    texts = B.hand_made_names()
    rows = B.overture(centre.city)
    kept, merged = B.merge(rows, [s for s in shops if BOX[0] < s['x'] < BOX[1] and BOX[2] < s['z'] < BOX[3]])
    why, good = Counter(), []
    for r in kept:
        if r['confidence'] < B.SURE or not look_of(r):
            continue
        if r['datasets'] == ['Foursquare']:
            why['only source is Foursquare'] += 1
        elif r['status'] and r['status'] != 'open' or B.CLOSED.search(r['name']):
            why['closed'] += 1
        elif B.UPSTAIRS.search(r['address']) or B.LOFTY.search(r['name']) or B.ONLINE.search(r['name']):
            why['upper floor, office or online'] += 1
        elif r['name'] in LEFT_OUT:
            why[LEFT_OUT[r['name']]] += 1
        elif not fits_look(r):
            why['no front of the game fits'] += 1
        elif any(t['confidence'] > r['confidence'] - 0.1 and not same(r['name'], t['name'], True) for t in r['twins']):
            why['one business under two names, and one of them is old'] += 1
        else:
            level, walls = centre.settle(r)
            if level:
                good.append((level, walls, r))
            else:
                why[walls] += 1
    good.sort(key=lambda q: (-q[0], -q[2]['confidence']))
    facts, drawn, put = {}, [s for s in shops if s['sign']], []
    ring0 = {i: flat[:2] for i, (_, _, flat) in enumerate(centre.city.map['blocks']) if i in centre.city.buildings}
    ask = sorted({(centre.city.walls[w]['building'], centre.city.walls[w]['wall']) for _, walls, _ in good for w in walls})
    for (i, k), fact in zip(ask, ask_game([[key_of(centre.city.buildings[i], ring0[i]), k] for i, k in ask])):
        facts[i, k] = dict(fact, name=f"{key_of(centre.city.buildings[i], ring0[i])}/{k}")
    if '--walls' in sys.argv:
        return look_list(centre, facts, good)
    fronts, standing = {}, [(s['x'], s['z'], s['nx'], s['nz'], s['width']) for s in drawn]
    for level, walls, r in good:
        trouble = known(r, centre, walls, shops, built, texts, put)
        if trouble:
            why[trouble] += 1
            continue
        trouble = 'no room left on the wall'
        for w in walls:
            wall = centre.city.walls[w]
            fact = facts[wall['building'], wall['wall']]
            if fact['no']:
                trouble = fact['no']
                continue
            spot = (wall['building'], wall['wall'], wall['street'])
            if spot not in fronts:
                same_wall = [q for q in fronts if q[:2] == spot[:2]]
                fronts[spot] = Wall(centre, wall, fact, drawn)
                if same_wall:
                    fronts[spot].taken = fronts[same_wall[0]].taken
            front = fronts[spot]
            u, out = front.along((r['x'], r['z']))
            if not -17 < out < 17:
                trouble = 'the pin is in the yard, or across the street'
                continue
            # Not every shop has the same width.
            wide = 4.4 + int(r['overture'][:4], 16) % 3 * 0.4 + 0.05
            room = front.room(u, REACH[level], wide)
            pin = room and front.pin(*room)
            if not pin:
                continue
            _, X, Z, v = pin
            width = room[1]
            here = X / 10 + S.EAST, Z / 10 + S.SOUTH, front.nx, front.nz, width
            if clash(*here, standing):
                continue
            standing.append(here)
            front.taken.append((v - width / 2, v + width / 2))
            r.update(level=level, X=X, Z=Z, width=width, wall=wall, front=front, home=centre.city.buildings[wall['building']],
                     px=X / 10 + S.EAST, pz=Z / 10 + S.SOUTH, moved=round(abs(v - u), 1), out=round(out, 1), at=v)
            put.append(r)
            break
        else:
            why[trouble] += 1
    return centre, shops, built, texts, put, why


def look_list(centre, facts, good):
    """The walls that a place may use, for looking at them in the running game."""
    spans = defaultdict(lambda: [1e9, -1e9])
    for level, walls, r in good:
        for w in walls:
            wall = centre.city.walls[w]
            at = wall['building'], wall['wall']
            if facts[at]['no']:
                continue
            front = Wall(centre, wall, facts[at], [])
            u, out = front.along((r['x'], r['z']))
            if -17 < out < 17:
                lo, hi = max(0, u - 19), min(front.length, u + 19)
                if hi - lo > SMALL:
                    spans[at] = [min(spans[at][0], lo), max(spans[at][1], hi)]
                    spans[at][2:] = [front]
    return [dict(key=','.join(map(str, [centre.city.buildings[i]['id'], *facts[i, k]['first']])), k=k, a=f.a, nx=f.nx, nz=f.nz,
                 end=(f.a[0] + f.dx * f.length, f.a[1] + f.dz * f.length), **{'from': round(lo * 2) / 2, 'to': round(hi * 2) / 2})
            for (i, k), (lo, hi, f) in sorted(spans.items())]


def plain(name):
    """The words that make a name, in the letters every spelling shares: Yankee Pub and Յանկի Փաբ are "yank"."""
    every = latin(name).split()
    return ' '.join(bare(w) for w in [w for w in every if w not in GENERIC and w != 'pab'] or every)


def elsewhere(r, shops, built):
    """The map has one shop of this name, of the same trade, at another house. Two or more would be a chain."""
    mine, near = SIGNS.get(r['name'], r['name']), {}
    trade = lambda kind: 'food' if kind == 'market' else B.family(kind)
    for q in shops + built:
        for m in filter(None, (q['name'], q.get('english') or q.get('hy'))):
            a, b = latin(mine), latin(m)
            # FEMME and Famme, one letter apart and one street away.
            slip = len(a) == len(b) > 4 and a[0] == b[0] and sum(x != y for x, y in zip(a, b)) == 1 \
                and math.dist((r['x'], r['z']), (q['x'], q['z'])) < 250
            if slip or plain(mine) == plain(m):
                near.setdefault((round(q['x'] / 30), round(q['z'] / 30)), set()).add(trade(q.get('kind', B.group_of(r))))
    return len(near) == 1 and trade(B.group_of(r)) in [*near.values()][0]


def known(r, centre, walls, shops, built, texts, put):
    """The place is in the game already, perhaps in another alphabet or trade."""
    p, names = (r['x'], r['z']), [r['name'], SIGNS.get(r['name'], r['name'])] + [t['name'] for t in r['twins']]
    flat = lambda t: latin(t).replace(' ', '')
    for q in shops + built + put:
        d = math.dist(p, (q['x'], q['z']))
        for n in names:
            for m in (q['name'], q.get('english') or q.get('hy')):
                if m and (d < 60 and same(n, m, d < 25) or d < 150 and flat(n) == flat(m)):
                    return 'already in the game under this or a similar name'
    home = centre.city.buildings[centre.city.walls[walls[0]]['building']]['id']
    if B.verdict(texts, [], names, home, p)[0] == 'yes':
        return 'already in the game under this or a similar name'
    if elsewhere(r, shops, built):
        return 'in the game at another house, perhaps it has moved'


def line(r):
    """One row in the format of dailyShops.json. The last field names the source of the place."""
    look, home = look_of(r), r['home']
    role = look if isinstance(look, str) else ''
    kerb = r['front'].facts['spots'][min(len(r['front'].facts['spots']) - 1, round(r['at'] * 2))][2]
    # Food gets a small awning where the pavement is wide enough for one.
    depth = 0.9 if look in (CAFE, BAKERY, DINING) and kerb > 3 else 0.34
    first = r['front'].facts['first']
    return [home['id'], r['X'], r['Z'], round(r['front'].nx, 4), round(r['front'].nz, 4), r['width'], depth, 15 if role else look,
            r['sign'], role, r['overture'], '', *first, '+'.join(r['datasets'])]


def write(put):
    rows = sorted((line(r) for r in put), key=lambda q: (q[1] // 1000, q[2], q[1]))
    body = ',\n'.join('  ' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in rows)
    OUT.write_text('[\n' + body + '\n]\n')


if __name__ == '__main__' and '--walls' in sys.argv:
    print(json.dumps(main()))
elif __name__ == '__main__':
    centre, shops, built, texts, put, why = main()
    for r in put:
        r['sign'] = SIGNS.get(r['name'], r['name'])
    write(put)
    print(len(put), dict(why))
    print(Counter(look_of(r) for r in put), Counter(r['level'] for r in put), Counter(tuple(r['datasets']) for r in put))
    for r in sorted(put, key=lambda r: (r['wall']['street'], r['home']['number'], r['home']['index'])):
        print(r['level'], r['confidence'], '|', r['name'], '|', look_of(r), r['detail'], '|', r['address'], '|', r['wall']['street'], r['home']['number'],
              '| moved', r['moved'], 'out', r['out'], 'w', r['width'], '|', B.shown_in(texts, [r['name']])[:3] or '', '|', '; '.join(t['name'] for t in r['twins'])[:80])
