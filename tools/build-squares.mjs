import { roadPacket } from './road-packet.mjs'
import { gzipSync } from 'node:zlib'
import {readGroundWindow} from './read-ground.mjs'
import { buildGround } from './build-ground.mjs'
import { streetPages } from './detail-pages.mjs'
import { startPlaces } from './start-places.mjs'
import { transitSegments } from './transit.mjs'
import { buildVistas } from './build-vistas.mjs'
import { historicOutlines } from './city-outlines.mjs'
import { roughGround } from './rough-ground.mjs'
import { oldSurvey } from './old-survey.mjs'
import { signedPages } from './signed-pages.mjs'
import { terrain } from '../src/surveyedTerrain.js'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cityCues } from '../src/cityCues.js'
import { workSites } from '../src/missingHouses.js'
import { squareSide } from '../src/citySquares.js'
import { makeNetwork } from '../src/streets.js'
import { stringify } from './build-map.mjs'
import { openSquares, splitCity, sourceCity, writeCity } from './split-city.mjs'

const side = Number(process.argv[2] || squareSide)
const dir = resolve('public/map/city')
const temp = resolve('work','prepare-squares-'+process.pid)
const source=sourceCity()
const net=makeNetwork(source.data)
const {rails,lines,assembly,approaches,walks,passages,labels,yards}=cityCues(net)
const {parking,...details}=await streetPages(net)
const cues={walks,passages,labels,yards,parking,
  // Two centimetres are fine enough for a crane that is seen from the Cascade.
  works:JSON.parse(JSON.stringify(workSites,(_,v)=>typeof v==='number' ? +v.toFixed(2) : v))}
const city=splitCity(source,side,details)
city.index.starts=startPlaces()
// A hillside without a road or a house is still a place to walk and drive.
const added=openSquares(city.index,net.contains,net.outline)
console.log('Open land without a road or a house:',added,'squares')
// Keep the downtown landmarks out of the Arabkir startup. Store the original
// outlines of the pools together with the code that uses them.
const {pool,lovers,poplavok,stationPool,hallPools,lake}=net
const water = {pool,lovers,poplavok,stationPool,hallPools,lake}
const prepare = {outlines:historicOutlines(net.blocks),rails,lines,assembly,approaches,water}
const save = (name,data)=>writeFileSync(resolve(temp,name+'.json'),stringify(data))
mkdirSync(temp,{recursive:true})
oldSurvey()
save('river',terrain.grade)
signedPages(city,readGroundWindow())
roughGround(city)
save('centre',prepare)
await buildGround(temp,net,city)
const {views,quarryOf}=await buildVistas(temp)
cues.views=views
let dealt=0
// The far houses have just been painted. Close by they are of the same stone.
for (const page of city.files.values())
  for (const [kind,at] of [['blocks',4],['supplements',3]]) for (const row of page[kind] ?? []) {
    const quarry=quarryOf(row[2][0])
    if (quarry===undefined) continue
    row[at]={...(row[at] || {}),quarry}
    dealt++
  }
if (!dealt) throw Error('No house got its stone')
console.log('Stone for',dealt,'houses')
const atlas = JSON.parse(readFileSync('public/map/districts.json'))
const regions = atlas.districts.map(([,name,,,,rings])=>[name,rings])
save('shared',{...cues,regions,transit:transitSegments(net),parks:net.gardens.map(({ring,...park})=>park)})
// A distinct filename keeps cached JSON graphs out of the binary decoder.
writeFileSync(resolve(temp,'links.bin'),roadPacket(JSON.parse(readFileSync('public/map/routes.json'))))
writeFileSync(resolve(temp,'shared.bin'),gzipSync(readFileSync(resolve(temp,'shared.json')),{level:9}))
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
