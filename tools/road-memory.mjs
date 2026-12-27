import { routeGraph } from '../src/routeGraph.js'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const read = () => {
  global.gc()
  global.gc()
  global.gc()
  const { heapUsed, arrayBuffers } = process.memoryUsage()
  return {heapUsed,arrayBuffers}
}
if (process.argv[2] === 'sample') {
  const before=read()
  function load() { return routeGraph(JSON.parse(readFileSync('public/map/routes.json'))) }
  const graph=load()
  const after=read()
  const heap=(after.heapUsed-before.heapUsed)/1048576
  const buffers=(after.arrayBuffers-before.arrayBuffers)/1048576
  console.log(JSON.stringify({nodes:graph.nodes,edges:graph.count,heap,buffers,total:heap+buffers}))
} else {
  const samples=Array.from({length:5},()=>JSON.parse(execFileSync(process.execPath,[
    '--expose-gc',fileURLToPath(import.meta.url),'sample'])))
  samples.sort((a,b)=>a.total-b.total)
  console.log(JSON.stringify({samples,median:samples[2].total},null,2))
}
