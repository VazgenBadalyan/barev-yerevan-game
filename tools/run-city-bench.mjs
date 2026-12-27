// Run from the game checkout. Supply the CLI wrapper in PWCLI and open a named
// session beforehand. Results and temporary scripts stay outside the bundle.
import { measureCity } from './city-bench.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const [base,folder,variant='cold',count='5',device='both'] = process.argv.slice(2)
if(!base || !folder || !process.env.PWCLI) throw Error('Set PWCLI and supply the local URL and output directory')
const out=resolve(folder)
mkdirSync(out,{recursive:true})
const course = ['drive','quick'].includes(variant) ? (await import('./district-route.mjs')).districtCourse() : undefined
const starts = variant === 'pilot' ? ['square','adonts','yeraz','komitas'] : variant === 'cold' ? ['square','adonts'] : ['square']
for(const phone of (device==='both'?[false,true]:[device==='phone'])) for(let i=1;i<=+count;i++) for(const place of starts) {
  const name=[variant,phone?'phone':'desktop',place,i].join('-')
  const options={url:new URL('?start='+place,base).href, phone, course, speed:variant==='quick'?148:34, jumps:variant==='repeat'?20:variant==='jumps'?10:0,
    shot:i===1?out+'/'+name+'.png':null}
  const file=out+'/run.js'
  writeFileSync(file,'async page => ('+measureCity.toString()+')(page,'+JSON.stringify(options)+')')
  const result=execFileSync(process.env.PWCLI,['run-code','--filename='+file],{encoding:'utf8',maxBuffer:16*1024*1024})
  const line=result.split('### Result')[1]?.trim().split('\n')[0]
  if(!line) throw Error(result.slice(0,420))
  const data=JSON.parse(line)
  writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2)+'\n')
  console.log(name,data.start.ms,data.settled.heap,data.trips.map(t=>[t.name,t.frames,t.p95]),data.errors)
  if(data.errors.length || [data.start,data.settled,...data.trips.map(t=>t.end),...data.travel].some(r=>r.lost))
    throw Error('Browser check failed in '+name)
}
