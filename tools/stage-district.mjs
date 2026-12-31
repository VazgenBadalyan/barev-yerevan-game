// Compare historical extracts under work/. Only the full twelve-district
// survey has all the keys needed by the current hand-built city.
import { readFileSync, cpSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../',import.meta.url))
const expansion = resolve(root,'work/kentron/expansion')
const districts = new Map([
  ['nork-marash','Nork-Marash'], ['nor-nork','Nor Nork'], ['avan','Avan'],
  ['ajapnyak','Ajapnyak'], ['malatia','Malatia-Sebastia'], ['erebuni','Erebuni'],
  ['shengavit','Shengavit'], ['nubarashen','Nubarashen'],
])

// Rename on the same volume. Leave a complete set in place if an
// individual output cannot be replaced. Never replace a source directory.
export function installSet(base, stage, names) {
  for (const name of names) {
    if (!['public/map/search','public/map/city'].includes(name)) continue
    const directory = resolve(base,name)
    if (!existsSync(directory)) continue
    const index = JSON.parse(readFileSync(resolve(directory,'index.json')))
    const known = name.endsWith('/city') ? index?.squares && index?.side :
      Array.isArray(index) && index.length && index.every(id => /^[0-9a-f]+$/.test(id))
    if (!known) throw Error('Unrecognised generated directory ' + name)
  }
  const moved = [], prior = resolve(stage,'prior')
  mkdirSync(prior)
  try {
    for (const name of names) {
      const dest = resolve(base,name), backup = resolve(prior,String(moved.length))
      const previous = existsSync(dest)
      if (previous) renameSync(dest,backup)
      const item = {dest,backup,previous,installed:false}
      moved.push(item)
      renameSync(resolve(stage,name),dest)
      item.installed = true
    }
  } catch (error) {
    for (const {dest,backup,previous,installed} of moved.reverse()) {
      if (installed) rmSync(dest,{recursive:true})
      if (previous) renameSync(backup,dest)
    }
    throw error
  }
}

function compile() {
  const stage = mkdtempSync(resolve(root,'work/city-candidate-'))
  const ground = 'tools/map-source/regional-ground.json'
  const walls = 'src/norkWalls.json'
  const source = 'tools/map-source/city.json'
  const doors = 'tools/map-source/city-entrances.json'
  for (const name of ['src','tools','package.json','public/map/roofs.json','public/map/districts.json'])
    cpSync(resolve(root,name),resolve(stage,name),{recursive:true})
  for (const [name,dest] of [['reconciled.json',source],['entrances.json',doors],
      ['regional-ground.json',ground],['norkWalls.json',walls]])
    copyFileSync(resolve(expansion,name),resolve(stage,dest))
  for (const tool of ['build-map.mjs','pulpulaks.js','atlas.mjs','build-squares.mjs'])
    execFileSync(process.execPath,['tools/'+tool],{cwd:stage,stdio:'inherit'})
  installSet(root,stage,[source,doors,ground,walls,'src/streetFurnitureWires.json','src/pulpulakPlan.json',
    'public/map/kentron.json','public/map/routes.json','public/map/plotKeys.json','public/map/search','public/map/city'])
  rmSync(stage,{recursive:true})
}

// All historical survey tools share a scratch directory. Lock the entire
// pipeline, including extraction, so the terrain always matches its houses.
export function withSurveyLock(work, build) {
  mkdirSync(work,{recursive:true})
  const lock = resolve(work,'.extracting')
  mkdirSync(lock)
  try { return build() } finally { rmSync(lock,{recursive:true}) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv[2], district = districts.get(id)
  if (!district) throw Error('Unknown district')
  withSurveyLock(resolve(root,'work/kentron'), () => {
    const options = { cwd:root, stdio:'inherit' }
    execFileSync('uv',['run','--offline','tools/kentron.py','--district',district],options)
    execFileSync('uv',['run','--offline','tools/entrances.py','--extension'],options)
    execFileSync(process.execPath,['tools/regional-ground.mjs','--'+id],options)
    if (id === 'nubarashen') compile()
    else console.log('Historical comparison saved under work/kentron/expansion. The playable map is unchanged.')
  })
}
