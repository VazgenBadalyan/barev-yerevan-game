// Read exactly what the simulation receives, including the second roof pass,
// custom roadside buildings and suppressed duplicate outlines.
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
import { doubled, houseAt } from '../src/yerazPlan.js'
import { courtVisit } from '../src/courtAccess.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
const map = name => JSON.parse(readFileSync(new URL('../public/map/'+name+'.json',import.meta.url)))
const city = makeNetwork(map('kentron'))
city.addRoofs(map('roofs'))
const ids = new Set(JSON.parse(readFileSync(0)))
const records = city.blocks.filter(b=>ids.has(b.id)).map(b=>{
  const p=b.profile ?? {}
  const house=houseAt.get(b.id)
  const plot=plotId(b,east,south)
  const visit=!doubled.has(b.id) && !!(courtVisit(b,plot,east,south) ?? plotVisit(city,b))
  return {
    sections:house?.roof?.sections?.map(s=>[s.id,s.floors,s.h]),
    study:p.court?.floors, id:b.id, plot, visit, height:b.h, floors:p.floors, estimate:p.estimate,
    street:p.en || p.hy, number:p.number, entrance:!!(p.pin || p.entrances?.length || house?.portals.length),
    roof:p.roof || (b.earlierRoof || b.roofSurvey ? 'survey' : ''),
    model:doubled.has(b.id)?'alias':house?'Yeraz':b.curb?'kerb site':'block',
    points:b.pts.map(p=>[+(p.x-east).toFixed(3),+(p.z-south).toFixed(3)]),
    courts:b.courts?.length || (house?.garden ? 1 : 0)
  }
})
process.stdout.write(JSON.stringify(records))
