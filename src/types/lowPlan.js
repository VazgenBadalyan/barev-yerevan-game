import { surfaceOf } from '../houseFacts/index.js'
import { dealt, dice, quarterDesign, quarterOf, quarterSkin, rust } from './lowQuarter.js'
export { dice }

// What a private house looks like: its design, stone, paint, windows and roof.
// All of it comes from the building's number, so a house never changes, and
// neighbours, whose numbers often follow one another, never look the same.
export const choose = (list, id, n) => list[Math.floor(dice(id, n) * list.length)]

// Surfaces, see src/stonework.js.
export const rubble = 22,
  tuff = 32,
  rough = 33,
  slabs = 34,
  plaster = 36,
  concrete = 37,
  basalt = 38,
  blocks = 39,
  dressed = 40,
  brick = 41,
  sheet = 42,
  boards = 43

const stones = [0xcfa892, 0xd3b18e, 0xbd8d6c, 0xc6ae8c, 0xa28c80, 0xd5c2a4, 0xb08a7a, 0x8d7a70, 0x6a5f5b]
// Half of the plaster in the lanes is bare grey cement that nobody painted.
const paints = [
  0xe0d8c4, 0xe6e2d8, 0xd2c4a8, 0xcfb683, 0xd8bda0, 0xc2c6b4, 0xaaa59a, 0xa09b91, 0xb7b1a5, 0xc7b8a6, 0x9b968d,
]
// Limewash of the old lanes: pigment in thin coats, faded by the sun.
const limewash = [0xd2ccbe, 0xbfc7c4, 0xc6b390, 0xbfc0a9, 0xc6ab98, 0xaca79c, 0xa39d92]
const greys = [0x9d9a94, 0xa8a49b, 0x949390]
// Steel of gates and doors, repainted every ten years and bleached in between.
const metals = [
  0x46634f, 0x64806c, 0x496273, 0x71889a, 0x97a5a8, 0x84908f, 0x5b4533, 0x70553f, 0x7b5b47, 0x63393a, 0x34363a, 0x767a7a,
]
const tins = [0xa3a5a3, 0x8d9090, 0x8a4c3e, 0x94584a, 0x80604c, 0x75594a, 0x5d463d, 0x53655a, 0x9a978f, 0x55585b, 0x6f665e]
const wood = [0x6b4630, 0x7a5a42, 0xc9c4b7, 0x67807a, 0x85694e]

// Two floors, one floor, and the old quarters. The numbers are shares.
const tall = [
  ['villa', 23],
  ['raw', 19],
  ['clad', 18],
  ['plaster', 17],
  ['gallery', 13],
  ['lane', 10],
]
const flat = [
  ['old', 34],
  ['lane', 24],
  ['raw', 16],
  ['cottage', 16],
  ['merchant', 10],
]
const quarter = [
  ['old', 42],
  ['gallery', 28],
  ['lane', 22],
  ['merchant', 8],
]
export const designs = ['villa', 'raw', 'clad', 'plaster', 'gallery', 'lane', 'old', 'cottage', 'merchant']
export function lowDesign(id, style, p) {
  const quarterHere = quarterOf(p)
  if (quarterHere) return quarterDesign(quarterHere, style.floors, id)
  // The house with the number before this one often stands next door.
  const name = dealt(style.kond ? quarter : style.floors < 2 ? flat : tall, id)
  return name === 'gallery' && style.floors < 2 ? 'old' : name
}

const mapped = {
  brick: [brick, [0xa8674f, 0x9a6048]],
  tuff: [tuff, stones],
  stone: [rough, [0x9c7a66, 0x8a7d72, 0xb08a70]],
  plaster: [plaster, paints],
  concrete: [concrete, [0xa9a69f, 0xb5b1a6]],
  metal: [sheet, tins],
  wood: [boards, [0x7a5238, 0x9c8a74]],
}
// The surface of the street wall and of the others. A family pays for the
// front first: behind it many houses still show their blocks.
function surface(design, id, p) {
  const real = mapped[p.material]
  if (real) {
    const wall = p.wallColor ?? choose(real[1], id, 2)
    return { kind: real[0], wall, backKind: real[0], back: wall }
  }
  const skin = quarterSkin(quarterOf(p), design, id)
  if (skin) return p.wallColor == null ? skin : { ...skin, wall: p.wallColor }
  const stone = choose(stones, id, 2),
    paint = p.wallColor ?? choose(paints, id, 2),
    grey = choose(greys, id, 3),
    poor = dice(id, 4)
  if (design === 'villa' || design === 'clad') {
    const wall = p.wallColor ?? stone
    return poor < 0.42
      ? { kind: tuff, wall, backKind: blocks, back: grey }
      : poor < 0.6
        ? { kind: tuff, wall, backKind: plaster, back: 0xc3bcae }
        : { kind: tuff, wall, backKind: tuff, back: wall }
  }
  if (design === 'raw') return { kind: blocks, wall: grey, backKind: blocks, back: grey }
  if (design === 'plaster' || design === 'cottage')
    return { kind: plaster, wall: paint, backKind: poor < 0.3 ? blocks : plaster, back: poor < 0.3 ? grey : paint }
  if (design === 'old') {
    const wall = p.wallColor ?? choose(limewash, id, 2)
    if (poor < 0.36) return { kind: rubble, wall: 0xa39080, backKind: rubble, back: 0x94836f }
    if (poor < 0.48) return { kind: rough, wall: 0x927768, backKind: rubble, back: 0x94836f }
    return { kind: plaster, wall, backKind: poor < 0.8 ? rubble : plaster, back: poor < 0.8 ? 0x94836f : wall }
  }
  // Shops and town houses of about 1900: dark dressed tuff between pilasters.
  if (design === 'merchant') {
    const wall = p.wallColor ?? choose([0x6b6159, 0x7a6c61, 0x8a6f60, 0x5c5551], id, 2)
    return { kind: dressed, wall, backKind: rubble, back: 0x948374 }
  }
  if (design === 'gallery') {
    const front = poor < 0.4 ? [plaster, paint] : poor < 0.7 ? [tuff, stone] : [rubble, 0xa39080]
    return { kind: front[0], wall: front[1], backKind: rubble, back: 0x94836f }
  }
  // lane: a closed wall of stone or blocks.
  return poor < 0.4
    ? { kind: rough, wall: choose([0x9c7a66, 0x7b6d65, 0xb08a70], id, 2), backKind: blocks, back: grey }
    : poor < 0.72
      ? { kind: tuff, wall: stone, backKind: blocks, back: grey }
      : { kind: plaster, wall: paint, backKind: plaster, back: paint }
}
export const lowTint = (id, style, p) => surface(lowDesign(id, style, p), id, p).wall

const frames = {
  villa: [48, 48, 49],
  raw: [48, 48, 48],
  clad: [49, 48, 50],
  plaster: [50, 48, 50],
  gallery: [49, 49, 48],
  lane: [48, 49, 48],
  old: [49, 49, 49],
  cottage: [48, 49, 48],
  merchant: [49, 49, 48],
}
let last = null,
  plan = null
export function lowPlan(building, style) {
  if (last === building) return plan
  const { id, profile: p } = building
  // What a photo showed, see houseFacts/. The far city takes style.tint as well.
  const fact = building.fact?.type === 'low' || building.fact?.wall != null ? building.fact : null
  const design = fact && (fact.design === 'hall' || designs.includes(fact.design)) ? fact.design : lowDesign(id, style, p)
  const skin = surface(design, id, p)
  if (fact) {
    if (style.tint != null) skin.wall = style.tint
    skin.kind = surfaceOf(fact) ?? skin.kind
    // In the old quarters the fact repeats the colour that the rule gives.
    if (fact.wall != null && fact.wall !== quarterSkin(quarterOf(p), design, id)?.wall) Object.assign(skin, { back: skin.wall, backKind: skin.kind })
  }
  const glass = choose(frames[design] ?? frames.clad, id, 5)
  const quarter = quarterOf(p)
  const old = design === 'old' || design === 'gallery' || design === 'merchant'
  last = building
  plan = {
    id,
    design,
    quarter,
    ...skin,
    base: fact?.base,
    glass,
    frame: glass === 48 ? 0xefefeb : glass === 50 ? 0x3a3a3c : choose(wood, id, 6),
    wood: choose(wood, id, 6),
    metal: choose(metals, id, 7),
    tin: p.roofColor ?? choose(quarter ? rust : old ? tins.slice(2, 9) : tins, id, 8),
    trim: fact?.trim ?? choose([0xb3a999, 0xc0b7a7, 0x978f86, 0xa5a29b], id, 9),
    pipe: choose([0xb8933f, 0xb8933f, 0x8b8e8e, 0x7d5a45], id, 10),
    flip: dice(id, 11) < 0.5 ? -1 : 1,
    // Old houses keep their wooden doors, new ones like glass.
    leaf: dice(id, 16) < (old ? 0.55 : 0.08) ? 'wood' : design === 'plaster' && !quarter && dice(id, 17) < 0.4 ? 'glass' : 'steel',
    roof: roofShape(building, style),
  }
  return plan
}

// housefronts.js covers a house before its walls are drawn. This names the
// shape it chose, so that eaves, gables and chimneys fit to it.
const sheetTints = [0x894635, 0x787c78, 0x75554e, 0x55636d, 0xa95b49, 0x887974, 0x9c9893]
const long = (pts, i) => {
  const a = pts[i % pts.length],
    b = pts[(i + 1) % pts.length]
  return Math.hypot(a.x - b.x, a.z - b.z)
}
// Four walls, the opposite ones of about the same length: room for a hip.
const square = (pts) => pts.length === 4 && [0, 1].every((i) => Math.abs(long(pts, i) - long(pts, i + 2)) <= 2.3)
export function roofShape({ id, h, pts, profile: p, roofSurvey, earlierRoof, fact }, style) {
  if (roofSurvey || earlierRoof || p.roofLevel) return { shape: 'other' }
  // A roof seen on a photo over a house with more than four corners.
  const ridged = fact?.roof && fact.roof !== 'flat' && !square(pts)
  const sheeted =
    ridged || (!p.roof && !style.formal && !style.util && !style.shop && style.floors <= 6 && h < 22 &&
    ((style.small && pts.length > 4) || (style.floors >= 2 && id % 5 < 2)))
  if (sheeted) {
    // One ridge along the longest wall, see sheetRoof in noragyugh.js.
    let k = 0
    for (let i = 1; i < pts.length; i++) if (long(pts, i) > long(pts, k)) k = i
    const w = long(pts, k),
      q = pts[(k + 1) % pts.length],
      nx = -(q.z - pts[k].z) / w,
      nz = (q.x - pts[k].x) / w
    const across = pts.map((a) => a.x * nx + a.z * nz),
      lo = Math.min(...across),
      hi = Math.max(...across)
    if (w < 1 || hi - lo < 1.38) return { shape: 'flat' }
    const rise = Math.min(2.56, (hi - lo) * 0.194)
    return {
      shape: 'sheet',
      ridge: (lo + hi) / 2,
      tint: p.roofColor ?? sheetTints[id % 7],
      across: (x, z) => x * nx + z * nz,
      height: (v) => 0.053 + rise * (1 - (Math.abs(v - (lo + hi) / 2) * 2) / (hi - lo)),
    }
  }
  if (style.roof === 'flat' || pts.length !== 4) return { shape: 'flat' }
  const sides = pts.map((_, i) => long(pts, i)),
    k = sides.indexOf(Math.max(...sides))
  if (Math.abs(sides[k] - sides[(k + 2) % 4]) > 2.3 || Math.abs(sides[(k + 1) % 4] - sides[(k + 3) % 4]) > 2.3)
    return { shape: 'flat' }
  const pitch = Math.min(2.55, sides[(k + 1) % 4] * 0.245)
  const t = style.roof === 'pyramidal' ? 0.5 : style.roof === 'gabled' ? 0 : Math.min(0.42, (pitch * 1.3) / sides[k])
  const a = pts.map((_, i) => pts[(k + i) % 4])
  const end = (i, j) => ({
    x: ((a[i].x + a[j].x) * (1 - t)) / 2 + ((a[(i + 2) % 4].x + a[(j + 2) % 4].x) * t) / 2,
    z: ((a[i].z + a[j].z) * (1 - t)) / 2 + ((a[(i + 2) % 4].z + a[(j + 2) % 4].z) * t) / 2,
  })
  // Ridge ends, the first next to wall k + 3, the second next to wall k + 1.
  return { shape: t ? 'hip' : 'gable', first: k, pitch, ends: [end(0, 3), end(1, 2)] }
}
