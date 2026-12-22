import { paint, std } from './engine.js'

// The tall S on the Tumanyan sign extends above and below the other letters.
function lettering(c, armenian) {
  c.save()
  c.fillStyle = c.strokeStyle = '#fffaf2'
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  if (armenian) {
    c.font = '600 191px "Noto Sans Armenian"'
    c.fillText('ԼԱՎԱՇ', 496, 226, 912)
  } else {
    c.lineWidth = 28
    c.lineCap = 'butt'
    c.lineJoin = 'miter'
    const logo = new Path2D(
      'M64 48 V217 H148 M193 231 L248 48 H257 L310 231 M211 173 H291 M343 48 L394 216 H403 L455 48 M488 231 L543 48 H552 L605 231 M503 173 H588 M768 15 C665 11 666 78 701 130 C752 204 737 267 639 267 M815 48 V231 M928 48 V231 M815 135 H928',
    )
    c.stroke(logo)
  }
  c.restore()
}
export function sign(armenian = false, format = 'wall') {
  const marquee = format === 'awning'
  const map = paint(marquee ? 2048 : 1024, marquee ? 256 : 388, (c) => {
    c.fillStyle = '#fffcf1'
    c.textAlign = 'center'
    if (marquee) {
      c.font = '600 43px "Barlow Condensed"'
      c.fillText('R  E  S  T  A  U  R  A  N  T', 379, 149, 577)
      c.font = '600 39px "Noto Sans Armenian"'
      c.fillText('Ռ  Ե  Ս  Տ  Ո  Ր  Ա  Ն', 1663, 150, 592)
      c.translate(756, 52)
      c.scale(0.537, 0.537)
    } else if (format === 'wall') {
      c.fillRect(51, 278, 893, 5)
      c.font = '600 53px "Noto Sans Armenian",sans-serif'
      c.fillText(
        armenian ? 'Ռ   Ե   Ս   Տ   Ո   Ր   Ա   Ն' : 'R   E   S   T   A   U   R   A   N   T',
        498,
        355,
        894,
      )
    }
    lettering(c, armenian)
  })
  return std(0xfffbf4, {
    map,
    emissiveMap: map,
    emissive: marquee ? 0xb4c4c1 : 0xbab8b2,
    alphaTest: 0.22,
    transparent: true,
  })
}
