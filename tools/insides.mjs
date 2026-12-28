// Lays out public/textures/insides.jpg, what one sees behind glass: nine shops in three
// rows, and on the right six window panes of homes. Both pictures were drawn for the
// first version of the game. node tools/insides.mjs <shops.png> <republic.png>
import sharp from 'sharp'

const [shops, republic] = process.argv.slice(2),
  n = 418
const parts = [{ input: await sharp(shops).resize(n * 3, n * 3).removeAlpha().toBuffer(), left: 0, top: 0 }]
// Panes without their frames: left, top, and whether the picture is turned over.
const panes = [
  [18, 21], [437, 21],
  [18, 328], [227, 328],
  [437, 328], [18, 21, true],
]
for (const [i, [x, y, turned]] of panes.entries()) {
  const pane = sharp(republic).extract({ left: 627 + x, top: 627 + y, width: 172, height: 273 }).resize(n / 2, n, { fit: 'fill' }).removeAlpha()
  if (turned) pane.flop()
  parts.push({ input: await pane.toBuffer(), left: n * 3 + (i % 2) * (n / 2), top: Math.floor(i / 2) * n })
}
const { size } = await sharp({ create: { width: n * 4, height: n * 3, channels: 3, background: '#222' } })
  .composite(parts)
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile('public/textures/insides.jpg')
console.log(size)
