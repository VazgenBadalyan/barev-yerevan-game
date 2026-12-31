// Compare the local pilot with a clean checkout of its upstream main.
// node tools/compare-buildings.mjs /path/to/main
// Use the normal full-map build conditions for both checkouts.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { plotId } from '../src/plotVisit.js'
import sources from './map-source/arabkir.json' with {type:'json'}

async function city(root) {
  const {makeNetwork, east, south} = await import(pathToFileURL(resolve(root,'src/streets.js')))
  const data = JSON.parse(readFileSync(resolve(root,'public/map/kentron.json')))
  const net = makeNetwork(data)
  net.addRoofs(JSON.parse(readFileSync(resolve(root,'public/map/roofs.json'))))
  const rows = new Map()
  for (const block of net.blocks) {
    const key = plotId(block,east,south)
    assert(!rows.has(key),'Duplicate building '+key)
    rows.set(key,block)
  }
  return rows
}

// Maps and sets contain real openings and walls. Compare their contents,
// excluding implementation-specific closures. Movement and collision
// behavior are tested independently by check-crossings.mjs.
function record(b) {
  return JSON.parse(JSON.stringify(b, (_,v) => (v instanceof Set || v instanceof Map) ? [...v] : v))
}

if (!process.argv[2]) throw Error('Supply a separate checkout of main')
const reference=await city(process.argv[2]), pilot=await city('.')
const summary={reference:reference.size,pilot:pilot.size,heights:0,estimates:0,levels:0,entrances:0,wings:0,courts:0}
for (const [key, original] of reference) {
  assert(pilot.has(key),'Lost building '+key)
  const a=record(original), b=record(pilot.get(key))
  pilot.delete(key)
  const id=b.id, checked=sources.checked[id]
  if (Math.abs(a.h-b.h)<1e-7) a.h=b.h
  if (a.h!==b.h && (checked || sources.estimates[id] || sources.wings[id])) {
    summary.heights++
    a.h=b.h
  }
  if (a.profile?.estimate!==b.profile?.estimate && (checked || sources.estimates[id])) {
    summary.estimates++
    a.profile.estimate=b.profile.estimate
  }
  if (checked && a.profile.floors!==b.profile.floors) {
    assert.equal(b.profile.floors,checked,key)
    summary.levels++
    a.profile.floors=b.profile.floors
  }
  if (sources.entries[key] && b.profile.entrances?.length) {
    summary.entrances++
    a.profile.entrances=b.profile.entrances
  }
  if (sources.wings[id] && b.upperWing) {
    summary.wings++
    a.upperWing=b.upperWing
  }
  if (sources.courts[key] && b.courts?.length) {
    summary.courts++
    a.courts=b.courts
  }
  assert.deepEqual(a,b,'Unexplained change to '+key)
}
const [shop,ring]=sources.shop
assert.deepEqual([...pilot.keys()],[[shop,ring[0],ring[1]].join(',')])
console.log(JSON.stringify({...summary,added:[...pilot.keys()]}))
