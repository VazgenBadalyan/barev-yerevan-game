import { roofSheet } from './wallCode.js'
// Sloping roofs in Yerevan are grey slate or painted sheet steel. The paint tells which:
// grey keeps the picture of slate, a colour gets folds that run down the slope.
const slate = 25,
  fold = 0.36 // metres from fold to fold; the pattern of the sheet repeats every 0.15
export const roofKind = (tint) => {
  const r = (tint >> 16) & 255,
    g = (tint >> 8) & 255,
    b = tint & 255
  return Math.max(r, g, b) - Math.min(r, g, b) > 0.2 * Math.max(r, g, b) ? roofSheet : slate
}
// along is measured level, beside the slope, and down with the water. In metres.
export const sheetUv = (along, down) => [(along * 0.15) / fold / 6.9, down / 6.1]
