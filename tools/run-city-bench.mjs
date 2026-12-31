// Run from the game checkout. Supply the CLI wrapper in PWCLI and open a named
// session beforehand. Results and temporary scripts stay outside the bundle.
import { driveSpeed } from './drive-pauses.mjs'
import { measureCity, textureStorage } from './city-bench.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const [base,folder,variant='cold',count='5',device='both',roundTrips] = process.argv.slice(2)
if(!base || !folder || !process.env.PWCLI) throw Error('Set PWCLI and supply the local URL and output directory')
const jumps=['repeat','retained'].includes(variant) ? Number(roundTrips??20) : variant==='jumps'?10:0
if (roundTrips!==undefined && (!['repeat','retained'].includes(variant) || !Number.isSafeInteger(jumps) || jumps<1))
  throw Error('Use a positive round-trip count with repeat or retained')
const out=resolve(folder)
mkdirSync(out,{recursive:true})
const route = variant.replace(/^(kanaker|davtashen|nubarashen|shengavit|erebuni|malatia|ajapnyak|avan|nor-nork|nork)-fast$/, '$1')
const course = ['drive','quick','arabkir','addresses','kanaker','davtashen','nubarashen','shengavit','erebuni','malatia','ajapnyak','avan','nor-nork','nork'].includes(route)
  ? (await import('./district-route.mjs')).districtCourse(['arabkir','addresses','kanaker','davtashen','nubarashen','shengavit','erebuni','malatia','ajapnyak','avan','nor-nork','nork'].includes(route) ? route : 'boundary')
  : undefined
// For a packaged web build, use the local play.html URL served with
// compression. 'transfer' records both first-use and background map bytes.
const transfer = variant === 'transfer'
const starts = ['kanaker','davtashen','nubarashen','shengavit','erebuni','malatia','ajapnyak','avan','nor-nork','nork','komitas'].includes(route) ? ['komitas'] : variant === 'pilot' || transfer ? ['square','adonts','yeraz','komitas'] : variant === 'cold' ? ['square','adonts'] : ['square']
for(const phone of (device==='both'?[false,true]:[device==='phone'])) for(let i=1;i<=+count;i++) for(const place of starts) {
  const name=[variant,phone?'phone':'desktop',place,i].join('-')
  const options={url:new URL('?start='+place,base).href, phone, course, speed:driveSpeed(variant), jumps,
    transfer, collect:variant==='retained',
    shot:i===1?out+'/'+name+'.png':null}
  const file=out+'/run.js'
  writeFileSync(file,'async page => ('+measureCity.toString()+')(page,'+JSON.stringify(options)+','+textureStorage.toString()+')')
  const result=execFileSync(process.env.PWCLI,['run-code','--filename='+file],{encoding:'utf8',maxBuffer:16*1024*1024})
  const line=result.split('### Result')[1]?.trim().split('\n')[0]
  if(!line) throw Error(result.slice(0,420))
  const data=JSON.parse(line)
  data.speed=options.speed
  if(transfer||variant==='pilot'||variant==='komitas') {
    const all=data.settled.maps
    const square=place==='square'
    const foreign=square?'-d13404297':'-d13404218'
    const own=square?'-d13404218':'-d13404297'
    if(all.some(k=>k.includes(foreign)||k.endsWith('/kentron.json')||k.endsWith('/roofs.json')) ||
        !all.some(k=>k.includes(own)) || all.includes('/map/city/centre.json')!==square)
      data.errors.push('Unexpected city files at '+place)
  }
  if(data.trips.some(t=>t.blocked))data.errors.push('Unprepared road on recorded drive')
  writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2)+'\n')
  if (transfer) {
    const {control, js, initial, full, ground, views} = data.settled.download
    console.log(name,control,js,initial,full,ground,views,data.errors)
  } else console.log(name,data.start.ms,data.settled.heap,data.trips.map(t=>[t.name,t.frames,t.p95]),data.errors)
  if(data.errors.length || [data.start,data.settled,...data.trips.map(t=>t.end),...data.travel].some(r=>r.lost))
    throw Error('Browser check failed in '+name)
}
