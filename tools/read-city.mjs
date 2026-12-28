import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'

// Read exactly the same files as the browser. Only the repeated street
// pages are gzip packets. The bootstrap records are still ordinary JSON.
export const readPacket = (dir, name) => readFileSync(resolve(dir, name + '.bin'))
export const decodePacket = bytes => JSON.parse(gunzipSync(bytes))
export const readCity = (dir, name) => /^-?\d+_/.test(name)
  ? decodePacket(readPacket(dir, name))
  : JSON.parse(readFileSync(resolve(dir, name + '.json')))
