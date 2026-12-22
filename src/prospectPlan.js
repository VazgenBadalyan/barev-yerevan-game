import records from './prospectPlans.json' with { type: 'json' }

// A shared address or way can have different elevations on either side
// of an arch. Bind records only to the original ring in the extract.
export function prospectKey(id, c) {
  return [id, c[0], c[1]].join(',')
}
export function hasProspect(id, c) {
  return Object.hasOwn(records, prospectKey(id, c))
}
export function fitProspect(p, id, c, pts) {
  if (!p || (p.en !== 'Tigran Mets Avenue' && p.en !== 'Movses Khorenatsi Street')) return
  const row = records[prospectKey(id, c)]
  if (!row || pts.length !== row[5].length) return
  const [floors, wall, roof, kind, front, sides, height, passage] = row
  const material = kind === 'heritage' ? 27 : kind === 'yard' || kind === 'lane' ? 23 : 1
  const depth = kind === 'heritage' ? 16.68 : 14.5
  p.prospect = { floors, wall, material, roof, kind, front, sides, passage, id, depth }
  if (passage) {
    const a = pts[front],
      b = pts[(front + 1) % pts.length]
    const dx = p.sign * (b.x - a.x),
      dz = p.sign * (b.z - a.z),
      w = Math.hypot(dx, dz)
    const offset = Math.sign(passage) * 0.5 * (1 + Math.abs(passage) / w)
    p.prospect.arch = {
      x: (a.x + b.x) / 2 + offset * dx,
      z: (a.z + b.z) / 2 + offset * dz,
      angle: Math.atan2(dz, dx),
    }
  }
  if (!p.measured && height > 0) return height
}
// Painted once into the same ground tiles as each adjoining property.
export function paveArch(c, q) {
  const { x, z, angle } = q.arch,
    depth = q.depth,
    width = Math.abs(q.passage) - 0.24
  c.save()
  c.translate(x, z)
  c.rotate(angle)
  c.fillStyle = '#93887d'
  c.fillRect(-width / 2, -depth, width, depth + 0.72)
  c.fillStyle = '#786f66'
  for (let d = 0.27; d < depth; d += 1.41) c.fillRect(-width / 2, -d, width, 0.067)
  const wash = c.createLinearGradient(0, 1.5, 0, -depth - 0.6)
  for (const [stop, tint] of [
    [0, '#24191700'],
    [0.14, '#24191754'],
    [0.38, '#241917a3'],
    [0.72, '#241917a3'],
    [1, '#24191700'],
  ])
    wash.addColorStop(stop, tint)
  c.fillStyle = wash
  c.fillRect(-width / 2, -depth - 0.6, width, depth + 2.1)
  c.restore()
}

export const avenueSigns = [
  ['S I L', '#8f5b47', '#ffdb5c'],
  ...[...'BUILDING'].map((ch) => [ch, '#8f5b47', '#fddb65']),
  ['ՈՍԿՈՒ ԱՇԽԱՐՀ', '#45332a', '#ffe19b'],
  ['ՈՍԿԵՐՉԱԿԱՆ ՍՐԱՀ', '#593838', '#ffdfa1'],
  ['ՀԱԳՈՒՍՏ', '#302c2c', '#eae4d1'],
  ['ՍՐԱՀ', '#66382e', '#eee7de'],
  ['ԿՈՇԻԿ', '#3d4346', '#f8f1de'],
]

// Camera and plaque locations in the local map frame, in metres. For joined
// houses the target is deliberately offset towards the courtyard arch.
export const avenueVisits = [
  [
    'tm1',
    220513126,
    'Tigran Mets 1',
    'Տիգրան Մեծի 1',
    -109,
    1053,
    -81.65,
    1057.24,
    0.156,
    '1 Tigran Mets',
    6.5,
    'Count the seven windows across the top floor. Three small balconies project from alternate windows. The two dormers sit to the left on the metal roof.',
  ],
  [
    'tm4',
    531981203,
    'Tigran Mets 4',
    'Տիգրան Մեծի 4',
    -84,
    1006,
    -112.72,
    1005.73,
    0.258,
    '4 Tigran Mets',
    9,
    'The arch above the wooden entrance runs almost to the roof. Follow the stone piers up past the two narrow balconies.',
  ],
  [
    'tm8',
    222273304,
    'Tigran Mets 8',
    'Տիգրան Մեծի 8',
    -88,
    1129,
    -114.91,
    1134,
    0.232,
    '8 Tigran Mets',
    7,
    'The street opens into a courtyard below the projecting bay. The residential entrances face the other side of the building.',
  ],
  [
    'tm9',
    220513117,
    'Tigran Mets 9',
    'Տիգրան Մեծի 9',
    -112,
    1124,
    -83.9,
    1124.08,
    0.105,
    '9 Tigran Mets',
    4.7,
    'Look for the little peaked canopy above the middle door. The dark stone and low roof set this house apart from its taller neighbors.',
  ],
  [
    'tm13',
    220513115,
    'Tigran Mets 13',
    'Տիգրան Մեծի 13',
    -113,
    1173,
    -86.7,
    1173,
    0.103,
    '13 Tigran Mets',
    5.7,
    'The balcony at the right end spans the passage into the courtyard. Look back at the arch from inside the block.',
  ],
  [
    'tm15',
    220513119,
    'Tigran Mets 15',
    'Տիգրան Մեծի 15',
    -115,
    1208,
    -88.78,
    1210,
    0.089,
    '15 Tigran Mets',
    5.2,
    'Follow the continuous ledge over the shop windows to the arch at the far end. A second row of windows runs above the passage.',
  ],
  [
    'sil',
    495458853,
    'SIL Building',
    'Տիգրան Մեծի 49',
    -188,
    2338,
    -155.1,
    2342.57,
    0.236,
    '49 Tigran Mets|Tigran Mets 49',
    9.7,
    'Four projecting window bays flank the vertical gold lettering. Watch the glass turn from green to blue as you look up.',
  ],
  [
    'mk5',
    218664819,
    'Khorenatsi 5',
    'Խորենացու 5',
    -730,
    694,
    -715.43,
    679.43,
    0.218,
    '5 Khorenatsi|Movses Khorenatsi 5',
    6.4,
    'Follow the stacks of balconies to the top floor. The windows under the cornice have small arched heads.',
  ],
  [
    'mk11',
    218697577,
    'Khorenatsi 11',
    'Խորենացու 11',
    -672,
    788,
    -652.74,
    777,
    0.204,
    '11 Khorenatsi|Movses Khorenatsi 11',
    7.2,
    'The apartments continue over the arched courtyard entrance at the end of the shop row. You can pass through beneath them.',
  ],
  [
    'worldGold',
    948004931,
    'World of Gold',
    'Ոսկու աշխարհ • Խորենացու 24',
    -359,
    1254.5,
    -379.91,
    1271.94,
    0.187,
    '24 Khorenatsi|Khorenatsi 24|Movses Khorenatsi 24|Ոսկու աշխարհ',
    8.3,
    'The gold glass runs the length of the jewelry market. Look for small vents tilted out of the grid and the reflection of the opposite block.',
  ],
].map(([key, id, name, hy, u, v, x, z, pitch, aliases, height, caption]) => ({
  key,
  id,
  name,
  hy,
  u,
  v,
  x,
  z,
  pitch,
  // Move the SIL marker one window bay away from the vertical lettering.
  anchor: { x: x - 6000 - (key === 'sil' ? 0.95 : 0), z: z + 3000 + (key === 'sil' ? 4.53 : 0) },
  aliases: aliases.split('|'),
  height,
  caption,
}))
