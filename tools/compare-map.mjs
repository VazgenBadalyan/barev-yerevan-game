// Compare an untouched checkout to this one without publishing private debug
// fields in the browser. A zero difference includes ordering within each grid.
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

if (!process.argv[2]) throw Error('Pass the baseline checkout as the first argument')
const roots = [resolve(process.argv[2]), process.cwd()]
const files = roots.map(root => pathToFileURL(resolve(root,'src/streets.js')).href)
registerHooks({
  load(url, context, next) {
    if (!files.includes(url)) return next(url,context)
    const js = readFileSync(new URL(url),'utf8')
    const source = js.replace(/\n    registerSite,\s*\n    pool,/, '\n    audit: {walls, buildings, ceilings, features, roads, fixtures}, registerSite, pool,')
    if (js === source) throw Error('Cannot find street indexes in '+url)
    return {format:'module',source,shortCircuit:true}
  }
})
const load = (i,name) => JSON.parse(readFileSync(resolve(roots[i],'public/map/'+name+'.json')))
const nets = await Promise.all(files.map(async (file,i) => (await import(file)).makeNetwork(load(i,'kentron'))))
// Edges link back to themselves through vertices. Represent their directed
// links by endpoint IDs. Keep every other field, including undefined values.
function flatten(obj, seen = new WeakMap()) {
  if (typeof obj === 'function') return String(obj)
  if (obj === null || typeof obj !== 'object') return obj
  if (seen.has(obj)) return seen.get(obj)
  if (obj instanceof Map) return flatten([...obj],seen)
  if (obj instanceof Set) return flatten([...obj],seen)
  const result = Array.isArray(obj) ? [] : {}
  seen.set(obj,result)
  for(const key of Object.keys(obj)) {
    const v = obj[key]
    result[key] = key==='links' && Array.isArray(v) && v[0]?.edge
      ? v.map(l=>[l.to.id,l.sign,l.edge.a.id,l.edge.b.id]) : flatten(v,seen)
  }
  return result
}
function compare(a,b,where){
  assert.deepStrictEqual(flatten(a),flatten(b),where)
}
function check(stage) {
  const [original, built] = nets
  assert.equal(original.blocks.length,built.blocks.length)
  const left = new Map(), right = new Map()
  for(let i=0;i<original.blocks.length;i++) {
    const a=original.blocks[i], b=built.blocks[i]
    compare(a,b,'building '+a.id+' at '+i)
    left.set(a,i)
    right.set(b,i)
  }
  const summary={stage, blocks:original.blocks.length}
  for(const [name, grid] of Object.entries(original.audit)) {
    const other=built.audit[name]
    assert.deepStrictEqual([...grid.keys()],[...other.keys()],name+' cells')
    const pairs = new WeakMap()
    for(const [key,items] of grid) {
      const match=other.get(key)
      assert.equal(items.length,match.length,name+' cell '+key)
      for(let i=0;i<items.length;i++){
        const a=items[i],b=match[i]
        if (pairs.has(a)) {
          assert.equal(pairs.get(a),b,name+' shared record '+key)
          continue
        }
        pairs.set(a,b)
        if(left.has(a)||right.has(b)) assert.equal(left.get(a),right.get(b),name+' owner '+key)
        else compare(a,b,name+' '+key+' index '+i)
      }
    }
    summary[name]=grid.size
  }
  for (const field of ['passages','footways','gardens','outline','signals']) compare(original[field],built[field],field)
  console.log(JSON.stringify(summary))
}
check('start')
nets.forEach((city,i)=>city.addRoofs(load(i,'roofs')))
check('roofs')
