import { slab } from './types/lowParts.js'

// Komitas 59/12. The light piers on A, dark balcony bands on C and
// glazed chamfer on B follow the developer's view from Komitas.
// https://www.capitalbuild.am/en/projects/project/project-1
// The existing street mesh owns the podium, thresholds and addresses.
// Keep the upper walls in the same batch, with no extra texture or light.
export function komitasTowers(builder, wing, base) {
  for (const { name, pts, levels, height } of wing.towers) {
    const rows = levels - wing.floors, top = base + height - wing.base
    const step = (top - base) / rows
    for (const [edge, a] of pts.entries()) {
      const d = pts[(edge + 1) % pts.length]
      const face = builder.edge([a.x, a.z], [d.x, d.z])
      const w = face.width, corner = name === 'B' && edge === pts.length - 1
      const n = Math.max(1, Math.round(w / (corner ? 2.4 : 3.6)))
      const bay = w / n
      face.panel(0, base - .02, top, 0, w, name === 'C' ? 0x82776d : 0xd8d2c6, 34)
      slab(face, 0, top - .46, top, -.05, .25, w, 0xe6e0d5, 'ftb', 34)
      for (let i = 0; i < n; i++) {
        const x = (i + .5 - n / 2) * bay
        const side = Math.min(i, n - i - 1)
        const balcony = !corner && (name === 'C' ? side % 3 === 0 : name === 'A' ? side % 5 === 1 : side === 2)
        const width = bay - (corner ? .04 : balcony ? .28 : .65)
        if (balcony || corner) face.panel(x, base, top - .75, .03, width, 0x393b3b, 47)
        for (let j = 0; j < rows; j++) {
          const y = base + j * step
          face.panel(x, y + (balcony || corner ? .15 : .62), y + step - .35, .08, width, 0x363a3f, corner ? 51 : 50)
          if (balcony) {
            slab(face, x, y - .13, y + .04, 0, .87, width, 0x776f65, 'ftb')
            face.panel(x, y + .04, y + 1, .83, width, 0x8496a3, 29)
          }
        }
      }
    }
  }
}
