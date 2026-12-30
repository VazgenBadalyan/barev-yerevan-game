// Puts the sculptures of the metro into the game: node tools/reliefs/make.mjs [friendship|cloth|head]
// Pictures go to public/textures (how the surface looks and how light it is), heights to src.
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { develop, net, plate } from './clay.mjs'
import { cloth, lights as clothLights, size as clothSize } from './cloth.mjs'
import { friendship, lights, size } from './friendship.mjs'
import { head } from './head.mjs'

const root = new URL('../../', import.meta.url).pathname, only = process.argv[2]
const metres = (s) => ({ x: s.x * s.metre, y: s.y * s.metre, w: s.w * s.metre, h: s.h * s.metre })
async function relief(name, clay, s, light, cols, top, W = 1024) {
  const H = Math.round((W * clay.h) / clay.w), photo = develop(clay, W, H, light)
  await sharp(plate(photo), { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 84, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(`${root}public/textures/metro-${name}.jpg`)
  return { ...metres(s), deep: top * s.metre, ...net(clay, cols, Math.round((cols * clay.h) / clay.w), top) }
}
if (!only || only === 'friendship') writeFileSync(`${root}src/metroFriendship.json`, JSON.stringify(await relief('friendship', friendship(1), size, lights, 132, 176)) + '\n')
if (!only || only === 'cloth' || only === 'head') writeFileSync(`${root}src/metroCloth.json`, JSON.stringify({ wall: await relief('cloth', cloth(1.4), clothSize, clothLights, 72, 60), head: head() }) + '\n')
