// The capitals of the Matenadaran: thin round lines cut into the basalt, the same on the
// slab behind Mashtots, on the wall and on the pedestals of the scholars. Drawn after the
// slab, each letter as lines in a field that is 100 high; "w" is how wide the letter is.
const shapes = {
  Ա: [80, 'M6 0V68A24 31 0 0 0 54 68V0M48 84L80 105'],
  Բ: [60, 'M6 100V28A24 28 0 0 1 54 28M6 55H60'],
  Գ: [74, 'M50 100V26A22 25 0 0 0 6 26A22 23 0 0 0 28 48H74'],
  Դ: [76, 'M6 30A23 28 0 0 1 52 30V100M52 54H76'],
  Ե: [58, 'M8 0V74A22 26 0 0 0 54 72M8 36H58'],
  Զ: [100, 'M6 42A42 42 0 1 0 90 42A42 42 0 1 0 6 42M0 95H74C90 95 96 97 100 101'],
  Է: [66, 'M8 0V100H58M8 46H66'],
  Ը: [62, 'M8 100V28A23 28 0 0 1 54 30M8 100H62'],
  Թ: [80, 'M6 100V28A25 28 0 0 1 56 28V84A14 14 0 1 1 42 73H80'],
  Ժ: [78, 'M50 0V72A22 26 0 0 1 28 98A21 21 0 0 1 28 56H78'],
  Ի: [52, 'M6 0V100M6 18C32 12 54 26 50 52'],
  Լ: [50, 'M6 0V100H50'],
  Խ: [70, 'M6 0V100M6 26H34V48A17 20 0 0 0 68 48V28'],
  Ծ: [100, 'M2 0C10 8 24 6 100 4M6 58A42 42 0 1 0 90 58A42 42 0 1 0 6 58'],
  Կ: [52, 'M6 0V56A22 27 0 0 0 50 60M50 40V100'],
  Հ: [74, 'M60 0L4 62H62L74 103'],
  Ձ: [90, 'M4 38C8 12 26 0 48 0C76 0 90 20 88 46C86 72 62 96 40 96C26 96 26 78 42 78C58 78 68 92 84 104'],
  Ղ: [78, 'M4 34A24 31 0 0 1 52 31V100H78'],
  Ճ: [68, 'M8 10L66 98H2L60 0'],
  Մ: [84, 'M6 0V70A24 29 0 0 0 54 70V2H84'],
  Յ: [74, 'M6 20C14 0 58 -4 58 24C58 42 40 48 4 48M34 48C80 46 82 100 40 100C18 100 8 88 9 70'],
  Ն: [68, 'M0 2H28V74A20 25 0 0 0 67 72'],
  Շ: [90, 'M40 0L74 22C32 4 4 30 4 58C4 84 24 100 48 100C74 100 90 84 88 60'],
  Ո: [64, 'M6 100V30A26 30 0 0 1 58 30V100'],
  Չ: [90, 'M4 40C6 14 24 0 46 0C72 0 88 18 88 44C88 70 66 84 32 84H54L80 103'],
  Պ: [70, 'M4 36A30 36 0 0 1 64 34V100M34 2V60'],
  Ջ: [104, 'M0 96H18C50 90 66 40 62 14C60 -4 46 0 36 24C26 50 28 80 44 96H104'],
  Ռ: [84, 'M6 100V30A27 30 0 0 1 60 30V100M60 45H84'],
  Ս: [60, 'M6 0V70A24 29 0 0 0 54 70V0'],
  Վ: [56, 'M6 0V34A22 26 0 0 0 50 38M50 0V100'],
  Տ: [78, 'M4 74A19 25 0 0 0 42 74V28A18 27 0 0 1 76 26'],
  Ր: [54, 'M6 100V30A23 30 0 0 1 52 30'],
  Ց: [90, 'M0 38H40C72 36 90 50 88 74C86 94 66 101 48 100C24 100 10 86 8 66M52 12A8 8 0 1 0 68 12A8 8 0 1 0 52 12'],
  Ւ: [58, 'M8 0V100M8 38H58'],
  Փ: [80, 'M40 0V100M10 40A30 27 0 1 0 70 40A30 27 0 1 0 10 40'],
  Ք: [80, 'M34 100V24C34 2 72 0 72 24C72 42 54 47 34 47M0 74H80'],
  Ֆ: [78, 'M44 2V74A20 26 0 1 1 22 50H78M44 24C48 6 66 4 74 18'],
}
export const alphabet = Array.from({ length: 36 }, (_, i) => String.fromCharCode(0x531 + i))
const gap = 26, space = 62
export const lineWidth = (text) => [...text].reduce((sum, l) => sum + (l === ' ' ? space : shapes[l][0] + gap), -gap)
export const known = (text) => [...text].every((l) => l === ' ' || shapes[l])

// Cuts a line of letters into the picture of a stone: "x" is where it begins, "y" its
// upper edge, "h" its height in pixels. The groove is dark, its lower lip catches light.
export function cut(c, text, x, y, h, { deep = 0.8, line = 6.4 } = {}) {
  const k = h / 100
  for (const [shift, color] of [[0.42, `rgba(226,226,216,${0.5 * deep})`], [0, `rgba(38,39,38,${deep})`]]) {
    c.save()
    c.translate(x + shift * line * k, y + shift * line * k)
    c.scale(k, k)
    c.lineWidth = line
    c.lineCap = 'butt'
    c.lineJoin = 'round'
    c.strokeStyle = color
    for (const l of text) {
      if (l === ' ') {
        c.translate(space, 0)
        continue
      }
      c.stroke(new Path2D(shapes[l][1]))
      c.translate(shapes[l][0] + gap, 0)
    }
    c.restore()
  }
}
