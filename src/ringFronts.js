// Along the park, the long strips of the modern rectorate meet the
// shorter bays and arched upper storey of the older university block.
const basalt = 0x584840,
  edge = 0xbda58d,
  enamel = 0xd8d5c9,
  bronze = 0x49413d
export function ringFront(q, w, h, stores, t) {
  const { panel, block, strip, arch, sash, door } = t
  if (
    !['faculty', 'rector', 'institute', 'wellness', 'pavilion', 'karas'].includes(q.type) ||
    w < 2.45 ||
    h < 3.1
  )
    return false
  const span = w / q.bays,
    old = q.type === 'faculty',
    tower = q.type === 'rector',
    club = q.type === 'wellness'
  const trade = club || q.type === 'karas' || q.type === 'pavilion'
  const floors = old ? 4 : tower ? 10 : q.floors
  const pitch = (h - 0.35) / floors
  strip(basalt, 0.3, 0.74, 0.15)
  strip(old ? 0x7b5d51 : bronze, h - 0.11, 0.24, 0.55)
  strip(trade ? 0xb38d63 : edge, h - 0.325, 0.195, 0.41)
  if (old) {
    strip(0x83634f, h - 0.592, 0.22, 0.25)
    for (let x = -w / 2 + 0.28; x < w / 2; x += 0.52) block(edge, x, h - 0.553, 0.187, 0.184, 0.218, 0.224)
    strip(0x97755d, 8.79, 0.146, 0.236)
  }
  if (tower)
    for (let i = 1; i < floors; i++) {
      strip(0x4b3934, i * pitch + 0.33, 0.23, 0.43)
      strip(0x967560, i * pitch + 0.13, 0.367, 0.37)
      strip(0xcebaa3, i * pitch + 2.53, 0.161, 0.26)
    }
  const centre = old ? Math.floor(0.327 * q.bays) : q.pattern.indexOf('d')
  for (let i = 0; i < q.bays; i++) {
    const x = (i + 0.5 - q.bays / 2) * span,
      l = Math.min(span * 0.56, old ? 1.54 : 2.13),
      entry = q.primary && centre === i
    if (!(tower || trade) && i && q.clearance === 2 && (old || i % 3 === 0))
      block(old ? 0x96715e : edge, x - span / 2, h * 0.493, 0.058, 0.18, h - 0.69, 0.146)
    for (let j = 0; j < floors; j++) {
      const y = j * pitch,
        seed = (7 * i + 13 * j + q.id) % 113
      if (!j && stores(x, span * 0.45)) continue
      if (!j && old && q.primary && Math.abs(i - centre) <= 1) {
        arch(x, 0.38, 2.893, 1.082, 1.014, 0x805d4b, 8, 0.273)
        for (let s of [-1, 0, 1]) block(enamel, x + s * 0.85, 1.639, 0.16, 0.104, 2.516, 0.127)
        block(enamel, x, 2.864, 0.169, 1.84, 0.149, 0.126)
        for (let k = 0; k < 3; k++)
          block(0x8d7768, x, 0.068 + 0.13 * k, 0.6 - 0.172 * k, span, 0.134, 1.22 - 0.344 * k)
      } else if (!j && entry) {
        door(x, Math.min(span * 0.81, 2.64), Math.min(pitch * 0.86, 3.13), bronze)
        if (q.clearance === 2)
          block(trade ? 0x7a3531 : basalt, x, Math.min(pitch * 0.89, 3.25), 0.724, span * 1.27, 0.205, 1.56)
      } else if (tower || trade) {
        const height = pitch * (tower ? 0.601 : 0.84),
          y0 = y + (tower ? 0.55 : 0.21)
        panel(0x392f2a, x, y0 - 0.065, y0 + height + 0.074, 0.041, span)
        const width = span * (tower ? 0.927 : 0.967)
        panel(
          club ? 0x7fa5aa : 0xaca59d,
          x,
          y0,
          y0 + height,
          0.059,
          width,
          trade && !j && !club ? (i % 2 === 0 ? (i === 0 ? 12 : 14) : 13) : 6 + (seed % 5),
          0.79,
        )
        for (let k of [-0.49, 0, 0.49])
          block(
            club ? enamel : bronze,
            x + k * width,
            y0 + height / 2,
            0.089,
            club ? 0.105 : 0.069,
            height,
            0.09,
          )
        block(bronze, x, y0 + height * 0.74, 0.09, width, 0.063, 0.095)
        if (trade) block(club ? enamel : bronze, x, y0 - 0.12, 0.1, span, 0.17, 0.247)
      } else {
        const sill = y + 0.208 * pitch,
          head = y + 0.767 * pitch
        if (old && j === 3) {
          arch(x, sill, head - 0.527, l * 0.59, 0.84, 0x85634f, 7, 0.246)
          block(enamel, x, sill + 0.93, 0.136, 0.078, 1.98, 0.127)
          block(enamel, x, head - 0.52, 0.136, l, 0.092, 0.118)
        } else sash(x, sill, head, l, old ? 0x775344 : edge, seed)
        if (q.clearance === 2 && j > 0 && seed % 8 === 2 && span - l > 1.65) {
          block(enamel, x + l / 2 + 0.504, sill + 0.29, 0.222, 0.756, 0.57, 0.409)
          panel(0x74665c, x + l / 2 + 0.443, sill + 0.127, sill + 0.434, 0.435, 0.393)
        }
      }
    }
  }
  return true
}
