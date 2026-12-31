import { landSections } from '../src/openLandMap.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'

// Read regional street packets and the source JSON for bootstrap records.
export const readPacket = (dir, name) => readFileSync(resolve(dir, name + '.bin'))
export const decodePacket = bytes => JSON.parse(gunzipSync(bytes))
export const readCity = (dir, name) => /^-?\d+_/.test(name)
  ? decodePacket(readPacket(dir, name))
  : JSON.parse(readFileSync(resolve(dir, name + '.json')))

export function readSurvey(dir, spawn, previous) {
  return new Map(Array.from(landSections(spawn), ({name}) =>
    [name, previous?.get(name) ?? new Uint8Array(gunzipSync(readPacket(dir, name)))]))
}
