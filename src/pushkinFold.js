// Pushkin 3A. The plan is a 17-vertex survey of a nearly circular plot.
// Keep that outline for the plinth and collision. The photographed canopy
// is separate, with alternating high and low points over triangular lights.
export const lanternTop = 4.5
const bays = 14
const point = (theta, radius, y) => [Math.sin(theta) * radius, y, Math.cos(theta) * radius]
const stone = 0xccc5bb,
  lead = 0x514743
const inset = ([x, y, z], scale, dy = 0) => [x * scale, y + dy, z * scale]
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export function foldedLantern(f, outline) {
  outline(0.949, 0x795f50, (e, w) => {
    e.panel(0, 0.291, 0.798, 0.04, w, 0x988779, 22)
    e.box(0x8c7c68, 0, 0.926, 0.067, w + 0.066, 0.104, 0.289)
  })
  const g = f.shift(-0.166, -8.236)
  const top = [0, lanternTop, 0]
  const tri = (a, b, c, color, kind = 21) => g.quad([a, b, c, c], kind, color)
  for (let i = 0; i < bays; i++) {
    const angle = (i * 2 * Math.PI) / bays,
      delta = Math.PI / bays
    const left = point(angle - delta, 6.669, 1.226),
      right = point(angle + delta, 6.669, 1.226),
      tip = point(angle, 6.617, 2.837)
    const lowLeft = inset(left, 0.97, -0.214),
      lowRight = inset(right, 0.97, -0.214),
      high = inset(tip, 0.97, -0.214)
    const baseL = inset(lowLeft, 1, -0.113),
      baseR = inset(lowRight, 1, -0.113)
    g.quad([baseL, baseR, lowRight, lowLeft], 21, lead)
    tri(lowLeft, lowRight, high, 0x3b3435)
    const frameL = mix(lowLeft, high, 0.089),
      frameR = mix(lowRight, high, 0.089)
    const peak = inset(high, 1.005, -0.15)
    tri(inset(frameL, 1.004), inset(frameR, 1.004), peak, i % 3 ? 0x79767b : 0x746564, 9)
    const mid = mix(frameL, frameR, 0.5)
    tri(
      inset(mix(mid, frameL, 0.033), 1.009),
      inset(mix(mid, frameR, 0.033), 1.009),
      inset(peak, 1.005),
      lead,
    )
    g.quad([lowLeft, high, tip, left], 21, stone)
    g.quad([high, lowRight, right, tip], 21, 0xada79c)
    tri(left, tip, top, 0xcac4ba, 22)
    tri(tip, right, top, 0xb2ada6, 22)
    // The broad apron steps down towards the street. A seam follows
    // each valley in the folded plates.
    const outerL = point(angle - delta, 8.118, 0.973),
      outerR = point(angle + delta, 8.118, 0.973)
    g.quad([outerL, outerR, baseR, baseL], 21, 0x739590)
    const e = mix(left, tip, 0.028)
    tri(inset(left, 1, 0.007), inset(e, 1, 0.007), inset(top, 1, 0.007), 0x79756c)
  }
}
