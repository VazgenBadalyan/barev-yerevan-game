// Run against a folder of browser traces and a browser-memory.py sample log.
// RSS is a comparison on this machine, not a total of unique physical pages.
import { readFileSync,readdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { drivePauses, driveSpeed } from './drive-pauses.mjs'
const stats=values=>{
  const v=values.filter(Number.isFinite).sort((a,b)=>a-b)
  if(!v.length)return null
  const middle=Math.floor(v.length/2)
  return {runs:v.length,median:v.length%2?v[middle]:(v[middle-1]+v[middle])/2,min:v[0],max:v.at(-1)}
}
for(const folder of process.argv.slice(2)) {
  const read=name=>readFileSync(resolve(folder,name),'utf8')
  const rss=read('browser-rss.jsonl').trim().split('\n').filter(Boolean).map(row=>JSON.parse(row))
  const tests={}, pauses={}
  for(const name of readdirSync(folder)) {
    const match = /^([a-z-]+)-(desktop|phone)-[a-z-]+-\d+\.json$/.exec(name)
    if (!match) continue
    const data=JSON.parse(read(name))
    const {start,settled,trips,travel}=data
    const end=travel.at(-1)??trips.at(-1)?.end??settled
    const samples=rss.filter(r=>r.time*1e3>=start.time-start.ms && r.time*1e3<=end.time)
    const last=samples.at(-1)
    const gpu=end.gpuBytes
    const metrics={
      controlsMs:settled.download?.control ?? start.ms,
      controlJsBytes:settled.download?.js, controlMapBytes:settled.download?.initial,
      observedMapBytes:settled.download?.full, requests:start.maps.length,mapBytes:start.mapBytes,totalBytes:start.bytes,
      settledMiB:last?.rssKiB/1024,peakMiB:Math.max(...samples.map(r=>r.rssKiB))/1024,
      heapMiB:end.heap/1048576, gpuProcessMiB:last?.gpu/1024,rendererMiB:last?.renderer/1024,
      geometryMiB:gpu?.geometry/1048576,textureMiB:gpu?.textures/1048576,
      objects:end.objects||undefined,geometries:end.gpu?.geometries,textures:end.gpu?.textures,
      lost:Number(end.lost),errors:data.errors.length
    }
    if(trips.length) {
      const speed=data.speed ?? driveSpeed(match[1])
      pauses[name]=trips.flatMap(leg=>drivePauses(leg,speed,samples))
    }
    for(const [i,trip] of trips.entries()){
      metrics['p95ms'+i]=trip.p95
      metrics['worstMs'+i]=trip.worst
      metrics['stalls'+i]=trip.stalls
      metrics['blocked'+i]=trip.blocked
      metrics['drawCalls'+i]=trip.draw?.calls
      metrics['triangles'+i]=trip.draw?.triangles
    }
    const key=name.replace(/-\d+\.json$/,'')
    const rows=tests[key]??={}
    for(const [k,v] of Object.entries(metrics))(rows[k]??=[]).push(v)
  }
  for(const [key,rows] of Object.entries(tests)) {
    for(const [k,v] of Object.entries(rows))rows[k]=stats(v)
    const p95=Object.keys(rows).filter(k=>k.startsWith('p95ms'))
    console.log(key,...['controlsMs','peakMiB','settledMiB','heapMiB','requests','mapBytes',...p95].map(k=>rows[k]?.median?.toFixed(1)??'-'))
  }
  writeFileSync(resolve(folder,'pauses.json'),JSON.stringify(pauses,null,2)+'\n')
  writeFileSync(resolve(folder,'measurements.json'),JSON.stringify(tests,null,2)+'\n')
}
