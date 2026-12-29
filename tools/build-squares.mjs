import { gzipSync } from 'node:zlib'
import {readGroundWindow} from './read-ground.mjs'
import { buildGround } from './build-ground.mjs'
import { streetPages } from './detail-pages.mjs'
import { startPlaces } from './start-places.mjs'
import { transitSegments } from './transit.mjs'
import { buildVistas } from './build-vistas.mjs'
import { historicOutlines } from './city-outlines.mjs'
import { terrainPages } from './terrain-pages.mjs'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cityCues } from '../src/cityCues.js'
import { squareSide } from '../src/citySquares.js'
import { makeNetwork } from '../src/streets.js'
import { stringify } from './build-map.mjs'
import { splitCity, sourceCity, writeCity } from './split-city.mjs'

const side = Number(process.argv[2] || squareSide)
const dir = resolve('public/map/city')
const temp = resolve('work','prepare-squares-'+process.pid)
const source=sourceCity()
const net=makeNetwork(source.data)
const {rails,lines,assembly,approaches,walks,passages,labels,yards}=cityCues(net)
const {letters,parking,...details}=await streetPages(net)
const cues={walks,passages,labels,yards,letters,parking}
const city=splitCity(source,side,details)
city.index.starts=startPlaces()
// Keep the downtown landmarks out of the Arabkir startup. Store the original
// outlines of the pools together with the code that uses them.
const {pool,lovers,poplavok,stationPool,hallPools,lake}=net
const water = {pool,lovers,poplavok,stationPool,hallPools,lake}
const prepare = {outlines:historicOutlines(net.blocks),rails,lines,assembly,approaches,water}
const save = (name,data)=>writeFileSync(resolve(temp,name+'.json'),stringify(data))
mkdirSync(temp,{recursive:true})
terrainPages(city, save, true, readGroundWindow())
save('centre',prepare)
await buildGround(temp,net,city)
cues.views=await buildVistas(temp)
const atlas = JSON.parse(readFileSync('public/map/districts.json'))
const regions = atlas.districts.map(([,name,,,,rings])=>[name,rings])
save('shared',{...cues,regions,transit:transitSegments(net),parks:net.gardens.map(({ring,...park})=>park)})
// Keep the exact JSON, including the extra precision of corrected road
// junctions. Browsers and offline bundles can reuse the street inflater.
for(const [name,file] of [['routes','public/map/routes.json'],['shared',resolve(temp,'shared.json')]])
  writeFileSync(resolve(temp,name+'.bin'),gzipSync(readFileSync(file),{level:9}))
writeCity(temp,city)
// A previous build can have a different grid size. Never leave stale pages
// behind in a release or overwrite a directory that isn't generated here.
if (existsSync(dir)) {
  const previous = JSON.parse(readFileSync(resolve(dir,'index.json')))
  if (!previous.squares || !previous.side) throw Error('Unrecognised city directory')
  rmSync(dir,{recursive:true})
}
renameSync(temp,dir)
console.log('Prepared',Object.keys(city.index.squares).length,'squares of',side,'m')
