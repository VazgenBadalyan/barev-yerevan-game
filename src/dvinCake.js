import * as T from 'three'
import { std } from './engine.js'

const white = 0xfff2db,
  berry = 0x9a1236,
  gold = 0xc78d37
const smooth = T.MathUtils.smoothstep
export const cakePosition = [2.52, 0.925, 1.26]
const wedge = 0.36,
  circle = Math.PI * 2

// The same number of tiers Arsen delivered. Split the lowest tier into two
// sectors, including their layers of sponge and filling, so a slice can move.
export function pastry(group) {
  const stand = new T.Group(),
    slice = new T.Group(),
    knife = new T.Group()
  stand.position.set(...cakePosition)
  group.add(stand)
  stand.add(knife, slice)
  const material = new Map()
  function piece(parent, geo, color, x = 0, y = 0, z = 0) {
    const m =
      material.get(color) ??
      std(color, { roughness: color === gold ? 0.26 : 0.51, metalness: color === gold ? 0.52 : 0 })
    material.set(color, m)
    const mesh = new T.Mesh(geo, m)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const ring = (parent, r, y, h, color, start = 0, length = circle) =>
    piece(parent, new T.CylinderGeometry(r, r, h, 48, 1, false, start, length), color, 0, y)
  ring(stand, 0.566, -0.496, 0.853, 0xbda289)
  ring(stand, 0.589, -0.053, 0.075, white)
  ring(stand, 0.59, -0.074, 0.016, gold)
  ring(stand, 0.37, -0.006, 0.02, gold)
  const round = new T.SphereGeometry(1, 10, 7)
  const layers = []
  for (let tier = -1; tier < 3; tier++) {
    const gata = tier < 0
    const r = gata ? 0.294 : 0.289 - 0.065 * tier,
      h = gata ? 0.066 : 0.163
    const base = new T.Group(),
      cut = new T.Group()
    layers.push({ base, cut })
    base.position.y = Math.max(0, tier) * 0.164
    stand.add(base)
    slice.add(cut)
    for (const parent of tier > 0 ? [base] : [base, cut]) {
      const a = parent === cut ? -wedge : wedge,
        len = parent === cut ? wedge * 2 : circle - wedge * 2
      const sector = (rad, y, b, c) => ring(parent, rad, y, b, c, ...(tier > 0 ? [] : [a, len]))
      sector(r, h / 2, h, gata ? 0xe9a541 : white)
      if (!gata) {
        sector(r + 0.002, 0.036, 0.038, berry)
        sector(r + 0.004, 0.061, 0.008, gold)
      }
      if (tier <= 0)
        for (const side of [-1, 1]) {
          for (let i = 0; i < 7; i++) {
            const angle = side * wedge
            const color = gata
              ? i === 3
                ? 0xa66832
                : 0xffda89
              : i % 2 === 0
                ? white
                : i === 3
                  ? berry
                  : 0xbe7833
            piece(
              parent,
              new T.BoxGeometry(0.0018, h / 7 + 0.0002, r),
              color,
              Math.sin(angle) * r * 0.5,
              ((i + 0.5) * h) / 7,
              Math.cos(angle) * r * 0.5,
            ).rotation.y = angle
          }
        }
    }
    const count = 32 - 6 * Math.max(0, tier)
    for (let j = 0; j < count; j++) {
      const a = (j * circle) / count,
        x = Math.sin(a),
        z = Math.cos(a)
      const parent = tier <= 0 && Math.cos(a) > Math.cos(wedge) ? cut : base
      if (gata) {
        piece(parent, round, 0xb76528, x * r * 0.823, h + 0.001, z * r * 0.823).scale.set(0.008, 0.003, 0.008)
        piece(
          parent,
          new T.BoxGeometry(0.006, 0.003, 0.205),
          0xc6782d,
          x * 0.123,
          h + 0.002,
          z * 0.123,
        ).rotation.y = a
      } else {
        piece(parent, round, white, x * (r - 0.019), h + 0.003, z * (r - 0.019)).scale.set(
          0.029,
          0.023,
          0.025,
        )
        if (j % 3 === 0)
          piece(parent, round, berry, x * (r - 0.026), h + 0.023, z * (r - 0.026)).scale.set(
            0.016,
            0.019,
            0.016,
          )
      }
    }
    if (tier === 2)
      for (const s of [-1, 1])
        piece(base, new T.TorusGeometry(0.052, 0.009, 8, 32), gold, s * 0.033, 0.232, 0).rotation.y = 0.52 * s
  }
  const steel = std(0xe7f0fb, { roughness: 0.24, metalness: 0.64 })
  const blade = piece(knife, new T.BoxGeometry(0.009, 0.054, 0.477), 0xeae8df, 0, 0, 0.026)
  blade.material = steel
  piece(knife, new T.BoxGeometry(0.021, 0.028, 0.231), 0x43292a, 0, 0, 0.364)
  piece(knife, new T.BoxGeometry(0.023, 0.043, 0.018), gold, 0, 0, 0.271)
  return (s) => {
    const active = s.phase === 'cake' || s.phase === 'slice'
    const f = s.phase === 'slice' ? s.age : 0
    const drop = smooth(f, 0, 0.48) - smooth(f, 0.55, 0.99)
    const h = s.tiers ? 0.164 * s.tiers : 0.072
    layers.forEach(({ base, cut }, i) => {
      base.visible = i === 0 ? s.tiers === 0 : i <= s.tiers
      cut.visible = base.visible && i <= 1
    })
    stand.rotation.y = active ? -0.31 : 0
    knife.visible = active && f < 0.94
    knife.position.set(f ? 0 : (s.marker - 0.5) * 0.53, h + 0.101 - (h + 0.074) * drop, 0.137)
    knife.rotation.x = -0.107
    const carry = s.complete ? 1 : smooth(f, 0.68, 1.62)
    slice.position.set(-0.132 * carry, 0.016 * carry + 0.017 * Math.sin(Math.PI * carry), 0.202 * carry)
    slice.rotation.y = -0.51 * carry
  }
}
