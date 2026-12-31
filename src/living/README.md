# Living streets: how to build a stretch

A stretch is one file, `src/living/streets/<name>.js`. The name is plain Latin letters
and digits without a hyphen, such as `abovyan1`. It says which house walls
it draws itself and builds them from a kit of parts, in metres. The game finds the
file by itself. You never touch the loader, the kit or another stretch.

This page is all you need.

## A complete example

`src/living/streets/tinySample.js`:

```js
const house = 217834442 // Abovyan 20

// Walls this file draws: [building, wall number, more wall numbers]
export const takes = [[house, 3]]

// Strips where the ordinary trees, lamps and benches are removed. Optional.
export const clear = [{ from: [-5733, 3231], to: [-5779, 3279], width: 10, keep: ['lamps'] }]

// The pieces. build() runs once for each.
export const places = [
  { name: 'Abovyan 20, left half', wall: [house, 3], half: 0 },
  { name: 'Abovyan 20, right half', wall: [house, 3], half: 1 },
  { name: 'corner', spot: [-5745, 3238], look: 133 },
]

export function build(at, place) {
  if (place.spot) {
    at.tree({ x: 2, h: 8 })
    at.bench({ x: -2 })
    return
  }
  const from = place.half ? at.length / 2 : 0,
    to = from + at.length / 2
  at.stone({ tone: 'cream', from, to })
  at.plinth({ from, to })
  at.cornice({ from, to })
  at.windows({ y: [5.4, 8.6, 11.8], count: 9, from, to, surround: 'lime' })
  at.display({ x: from + 4, w: 3.2, goods: 'books' })
  at.sign({ x: from + 4, y: 3.4, w: 3, text: 'ԳՐՔԵՐ', style: 'letters' })
  at.door({ x: from + 8, y: 0.34, style: 'wood', surround: 'lime' })
}
```

`streets/example.js` uses every part once. Look at it with `?living=example`.

## Steps

1. **Find your walls.** From the project root:
   `node src/living/near.mjs <x> <z> [radius] [least wall length]`
   It prints for every wall around a point: number, length, the direction to look
   at it, both ends, mapped entrances and shops with their x, drives, how far the
   road is, and whether the building can be taken.
2. Write the file. **Check it before you save it into `streets/`** with
   `node --check <file>`: a typing mistake there shows an error box on the pages of
   everybody who works at the same time.
3. `LIVING=<name> node --test tests/livingStreets.test.js` checks only your file.
   Its messages say what is wrong and where.
4. Photograph it, near and from 60 m, and compare with `living=0`:
   `node tools/photo.mjs <folder> '[["a", x, 1.7, z, direction]]' living=<name>`
   "page errors" must be 0. A stretch that was left out is reported there.
   The game starts in the golden hour, with a low sun from the west-south-west: walls
   whose `look` is between 0 and 110 are in the sun, the others in the shade.

## Coordinates

- Game coordinates are metres, x to the east, z to the **south**.
- `look` is the compass direction you face: 0 north, 90 east, 180 south, 270 west.
  It is the same number as the direction in `tools/photo.mjs`.
- Every `at` has its own frame, as you see it when you face it:
  **x to the right, y up, z towards you.**

| | wall: `wall: [id, number]` | ground: `spot: [x, z], look` |
|---|---|---|
| x = 0 | left end of the wall, seen from the street | the spot |
| y = 0 | highest ground around the building | ground at the spot |
| z = 0 | the wall face, z > 0 is the pavement, z < 0 the inside | the spot |
| size | `at.length`, `at.height` | |

- `at.at(x, z)` gives game coordinates `{ x, z }`. `at.grade(x, z)` is the height of
  the ground there above y = 0. Doors, displays and everything on the pavement
  follow the ground by themselves. Windows, signs and bands do not.
- To stand in front of a wall at x, d metres away, for a photograph:
  `at.at(x, d)`, and look in the direction `near.mjs` prints.
- `turn` turns a part clockwise, seen from above, in degrees. With `turn: 0` its
  front faces you.
- x of windows, doors and signs is their **middle**. y of windows, displays, signs
  and balconies is their **lower edge**.

## The file

| Export | |
|---|---|
| `places` | needed. A list of `{ name, wall: [id, number] }` or `{ name, spot: [x, z], look }`. Add any fields you like, `build` receives the place |
| `build(at, place, kit)` | needed. Draws one place. It runs several times (first dry, then for drawing, again when somebody comes back), so it must give the same result each time: no `Math.random`, no counters outside. Use `noise(n)` from `../kit.js` for variety |
| `takes` | `[[id, 0, 2], ['id,x,z', 1]]`. Without numbers: all walls of the building |
| `clear` | `[{ from: [x, z], to: [x, z], width, keep, pave }]`. `keep` may list `'trees'`, `'lamps'`, `'furniture'`. Kerbs, signals and zebra crossings always stay. `pave: true` turns the old lawns there into pavement |
| `covers` | `[[id, number, from, to]]`, metres along a wall that keeps its old look. The old doors, windows and canopies of the ground floor are left out there, for a new shop front with `kit.line` just before the wall. So far only houses drawn by `yard()` in `fourStreets.js` ask for it |

- One place is one step of building and one unit for "near or far". Make a place no
  longer than about 40 m. Give a long wall two places, each with its own `from` and
  `to`; both name the same wall.
- Several buildings can share an id (Abovyan 13 and 22 do). Then use the longer
  name that `near.mjs` prints in quotes, for example `'217834435,2428,2068'`.
- No code outside the functions may do anything. Import only from `../kit.js`.

## Taking a wall

For a taken wall the game draws neither its generic face nor its generic shop
fronts. The footprint, its collisions, the roof, the courtyard and the view from
the hills stay. **Every taken wall needs `stone()` over its whole length and
height**, or the house has a hole. Take only what you rebuild: the walls towards
your street. A side or back wall you do not touch keeps its old look.

How it works with buildings that already have code of their own:

- **Custom elevations** (all files with names like `...Homes.js`, `...Fronts.js`,
  `housefronts.js`): they draw through the same place in `kentron.js`, so they
  disappear with the wall. Nothing to do.
- **Landmarks** (Republic Square, lower Abovyan, Northern Avenue, civic buildings
  and a few others) are built once by their own files. `near.mjs` prints
  `CANNOT BE TAKEN`, and a stretch that tries is left out with a message. You can
  still put things in front of them.
- **Extra pieces** that other files put on the pavement or on a wall as meshes of
  their own (some signs, terraces, statues, the frames of drives) stay.
  `near.mjs` lists the files that mention the building. If such a piece is in your
  way, build around it and write it in your report under "Wanted in shared files".
- **Drives through a house** stay open. The kit leaves the hole in your stone,
  see `at.passages`: `[{ from, to, top }]`. Do not put anything in front of them.
  The walls inside a drive cannot be taken.

## Parts on a wall

Defaults are in brackets. `tone` is always a colour, see below.

| Part | Options |
|---|---|
| `stone` | `tone ('cream'), kind ('ashlar'), course (0.42) height of a row, from, to, bottom, top, out (0)`. Give two with different `bottom`/`top` for a ground floor of its own |
| `plinth` | `tone ('basalt'), kind ('rough'), top (0.9), out (0.07), course (0.5), from, to` |
| `window` | `x, y, w (1.3), h (1.9), panes ('two'): one two three cross vent, frame ('white'), sill ('lime') or null, surround (null) colour, hood (null) colour, arch (0) height of a curved top or true for a half circle, grille (false), depth (0.2), goods ('home'), seed` |
| `windows` | like `window`, with `y` one height or a list of floors, `count` or `at: [x, ...]`, `from, to, skip: (column, floor) => true`. Returns the x of the columns |
| `display` | shop window with a room behind it: `x, w (3), y (0.45) above the pavement, h (2.4), goods ('clothes'), frame ('iron'), bays (1), transom (0) height of the upper panes, arch, room (3.2) depth, depth (0.24), sill` |
| `door` | `x, w (1.1), h (2.35), y (0.02) threshold, style ('glass'): glass wood iron, leaves, frame, goods ('lobby'), fanlight (0) height, arch, surround, steps ('basalt')`. Steps appear when y is above 0.1 |
| `sign` | `text, x, y, w (3), h (0.55), z (0), style ('board'): board letters lightbox hanging plate, bg, fg, font: plain light serif script narrow, lit`. `\n` starts a smaller second line. `hanging` sticks out from the wall, about 0.7 by 0.7. `plate` is the blue house number, about 0.5 by 0.32 |
| `awning` | `x, y where it meets the wall, w (3), out (1.2), drop (0.55), tone ('wine'), stripe (null) second colour, style ('straight'): straight round` |
| `balcony` | `x, y floor, w (2.6), out (1.1), h (1), style ('iron'): stone iron glazed, tone ('lime'), rail ('iron')`. Put a tall window behind it |
| `cornice` | `y (top of the wall) its upper edge, h (0.5), out (0.55), tone ('lime'), teeth (false), from, to` |
| `band` | `y lower edge, h (0.22), out (0.08), tone ('lime'), carved (null): braid flower vine fan, from, to` |
| `pier` | flat pillar: `x, w (0.6), bottom, top, out (0.12), tone, cap (true)` |
| `lamp` | `x, y, style ('lantern'): lantern globe spot` |
| `aircon` | `x, y` |
| `pipe` | rain pipe: `x, from, to, tone` |
| `hole` | an opening without anything in it: `x, y, w, h, depth, arch` |

`goods`: home cafe bakery restaurant bar menswear clothes shoes books jewellery phones
grocery pharmacy wine flowers salon bank souvenirs carpets toys optics office lobby
papered (closed shop) gallery sweets fastfood tableware machines (cleaning machines).
Each brings its back wall, its side walls and what stands in the window. Give every shop
front a sign, also one without a known name, and do not use the same goods twice in sight.

A wall that is not on the map: `kit.line([x, z], [x, z], height)`, left end first as
seen from its front. It returns the same kind of `at`. It has no collision: add
`solid`.

## Parts on the pavement

They work on both kinds of `at`. x and z are the middle of the part.

| Part | Options |
|---|---|
| `tree` | `h (8.5), kind ('street'): street plane poplar spruce maple, wide (0.31) crown radius as a share of h, tone, grate (true)`. `street` has the dark forked trunk and dense crown of the centre. The others are the game's own models |
| `hedge` | `w, d (0.6), h (0.85), tone` |
| `bush` | `r (0.5), h, tone` |
| `bed` | `w, d (1.2), plants ('flowers'): flowers shrubs grass, kerb ('basalt') or null, tone` |
| `planter` | `w (1), d (0.45), h (0.5), tone` |
| `lantern` | black Yerevan post, lit at night: `style ('arms'): arms wheel`. `wheel` is the old one of lower Abovyan, an iron ring with hanging lamps, `lamps ([0, 3, 6, 9])`: 0 right, 3 street, 6 left, 9 house |
| `advert` | lit poster box: `text, small, bg, fg` |
| `bench`, `bin` | `tone` |
| `terrace` | tables with two chairs each: `columns (2), rows (1), gap (2.6), umbrella ('lime') or null, top, chair` |
| `umbrella` | `r (1.45), h (2.35), tone` |
| `bollards` | `count (5), gap (1.6), tone` |
| `car` | `model ('sedan'): sedan hatchback suv gt, tone, drive (false)`. Nose to the right at `turn: 0` |

Basic shapes, for what the kit does not have: `box({ x, y, z, w, h, d, tone, kind,
level })` (x middle, y underside, z back, it grows forward), `post({ x, y, z, r, top,
h, tone, sides })`, `quad([lowerLeft, lowerRight, upperRight, upperLeft], tone,
{ kind, level })`, `limb(from, to, r, top)`, `solid({ x, z, w, d, h })`.
`kind`: paint ashlar rough plaster metal glow wood carved cloth bark.

`level` decides from where a part is drawn. `kit.levels`: `ALWAYS`, `MIDDLE` (to
120 m), `NEAR` (to 45 m, no shadow), `CAST` (to 45 m, with shadow), `FAR` (stand-in
from 45 m on). Parts of the kit do this already. Give your own small boxes
`MIDDLE` or `NEAR`.

## Colours

Tuff: `cream sand pink rose orange ochre red brown grey black`. Dark stone: `basalt
darkBasalt granite`. Plaster and limestone: `white lime plaster`. Metal, wood,
paint: `iron graphite steel aluminium brass bronze oak walnut green navy wine`.
Any `0xrrggbb` works too. The evening sun makes everything warmer and brighter, so
take a colour a little greyer and darker than in the picture. Never pure white or
pure black.

## Collisions

Trees, hedges, beds with shrubs, lanterns, tables, cars and all other solid parts
block people and cars by themselves (`solid: false` switches it off for `tree`,
`hedge`, `bush`, `bed`). Things on the wall do not. Add `solid` for large boxes of
your own. The test makes sure that nothing stands on the road, in a building, in
front of a door or a drive or on a place the game brings people to, and that one
can still walk along every wall.

## Cost

The whole game must stay as fast as it was. The test enforces:

| | near | far |
|---|---|---|
| one place | 12,000 triangles | 2,500 |
| one city tile (144 m) | 60,000 | 14,000 |

For orientation, near and far: a 33 m front with 27 windows, 3 shop windows, 4
doors and 3 balconies 4,900 and 630. A window 22 to 44, a stone balcony 750, an iron
one 430, a street tree 490 and 160, a hedge of 5 m 64, a table with umbrella 180. A
parked car is 3,500 (suv) to 10,500 (hatchback) at any distance up to 120 m, so at
most 8 cars in sight and mostly `suv` and `sedan`.
Players can drive any parked car. By default it uses a shared vehicle slot only
when someone gets in. Use `drive: true` to reserve a garage car from the start.
That costs 50 draw calls close by, so keep it to at most 2 per stretch.

All stretches on a tile share four draw calls (stone, glass, signs, leaves), and
all parked cars one for each model. Check with `tools/photo.mjs` that calls and triangles
stay within 10% of `living=0`.

## When something fails

- `?living=0` shows the city without any stretch, `?living=<name>` only yours.
- A file that does not load or has a mistake is left out as a whole. The old street
  stays and the console says why.
- A mistake that shows only while drawing (a wrong colour or `goods` name) gives a
  plain stone wall and a message. The test finds these, so run it.
- In the finished game all files are part of the one HTML file. There a mistake
  outside the functions would stop the game, so the test must pass before a commit.
- The city looks a stretch over once, when the page loads. After a change load the
  page again.
- No person, no logo artwork, no number plate. Shop names only as the brief allows.

## The rest of this folder

`kit.js` parts, `pen.js` collects faces, `plan.js` takeover and checks, `tiles.js`
meshes near and far, `materials.js` shaders, `rooms.js` and `leaves.js` painted
pictures, `cars.js` parked cars, `load/` finds the files, `index.js` starts it all.
Hooks: five lines in `kentron.js`, one in `storefronts.js`, one in `fourStreets.js`.
