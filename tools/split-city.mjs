import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { squareAt, squareSide, squaresInBounds, wallRows } from '../src/citySquares.js'
import { east, south } from '../src/streets.js'
import { stringify } from './build-map.mjs'
import { districtAt } from '../src/districtMap.js'
import atlas from '../public/map/districts.json' with {type:'json'}

const districts = atlas.districts.map(([id,,,,,rings])=>[id,rings])

const read = path => JSON.parse(readFileSync(new URL('../'+path, import.meta.url)))
export function sourceCity() {
  return {
    data: read('public/map/kentron.json'), roofs: read('public/map/roofs.json'),
    walls: read('src/carWalls.json'), surfaces: read('src/hardscape.json'),
  }
}

function bounds(coords, pad) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
  for (let k=0; k<coords.length; k+=2) {
    const x = east + coords[k] * .1, z = south + coords[k+1] * .1
    left = Math.min(left,x)
    top = Math.min(top,z)
    right = Math.max(right,x)
    bottom = Math.max(bottom,z)
  }
  return [left-pad,top-pad,right+pad,bottom+pad]
}

export function splitCity({data, roofs, walls, surfaces}, side = squareSide, detailsByStreet = {}) {
  if (![288,576].includes(side)) throw Error('Use two or four rendering tiles per square')
  const { blocks, supplements, profiles, details, roads, markings, roadClass,
    paths, parks, gardens, shops, fixtures, ...common } = data
  const squares = {}, files = new Map(), late = new Map()
  const entry = id => squares[id] ??= {local:false,shared:[]}
  const catalog = new Map()
  const parcels = {}
  function put(kind, i, box, ...fields) {
    const [x0,z0,x1,z1] = box
    const owner = squareAt((x0+x1)/2, (z0+z1)/2, side)
    const touches = squaresInBounds(box,side)
    // Long roads can reach a neighbouring region. They must not bring
    // unrelated houses along. One file per district within an owner square
    // contains its local and border buildings, including every split part.
    const building = kind === 'blocks' || kind === 'supplements'
    const shared = building || touches.length > 1
    let file = owner + (shared ? '-edge' : '')
    if (building) {
      const [u,v] = fields[0][2]
      const id = districtAt(districts, {x:east+.1*u,z:south+.1*v}) ?? 0
      file = owner + '-d' + id
      const r = parcels[file] ??= box.slice()
      r[0]=Math.min(r[0],x0)
      r[1]=Math.min(r[1],z0)
      r[2]=Math.max(r[2],x1)
      r[3]=Math.max(r[3],z1)
    }
    if (shared) {
      for (const id of touches) {
        const peers = entry(id).shared
        if (!peers.includes(file)) peers.push(file)
      }
    } else entry(owner).local = true
    if (!files.has(file)) files.set(file,{})
    const page = files.get(file)
    ;(page[kind] ??= []).push([i, shared ? touches : 0, ...fields])
    return file
  }
  for (const [kind, rows] of Object.entries({blocks, supplements})) {
    for (const [i, row] of rows.entries()) {
      const [id,,coords] = row
      const key = [id,coords[0],coords[1]].join(',')
      const detail = details[kind === 'blocks' ? i : i + blocks.length]
      const box = bounds(coords,6)
      for (const {x,z} of detail?.outline || []) {
        box[0] = Math.min(box[0],x-6)
        box[1] = Math.min(box[1],z-6)
        box[2] = Math.max(box[2],x+6)
        box[3] = Math.max(box[3],z+6)
      }
      const file = kind === 'blocks' ? put(kind,i,box,row,profiles[i],detail) : put(kind,i,box,row,detail)
      if (catalog.has(key)) throw Error('Duplicate owner for '+key)
      catalog.set(key,file)
    }
  }
  for (const [key,value] of Object.entries(roofs)) {
    const owner = catalog.get(key)
    if (!owner) throw Error('Missing roof owner '+key)
    if (!late.has(owner)) late.set(owner,{})
    late.get(owner)[key] = value
  }
  // Keep an entire road including its junction vertices and markings together.
  for (const [i, row] of roads.entries()) put('roads',i,bounds(row[3],23),row,markings[i],roadClass[i])
  for (const [kind,rows] of Object.entries({parks,paths,surfaces}))
    for (const [i,row] of rows.entries()) put(kind,i,bounds(row[1],8),row)
  for (const [i,row] of fixtures.entries()) put('fixtures',i,bounds(row.slice(1,3),row[0] === 'crossing' ? 10 : 0),row)
  for (const [i,row] of shops.entries()) put('shops',i,bounds(row.slice(1,3),Math.max(10,row[5])),row)
  for (const [kind,rows] of Object.entries(detailsByStreet)) {
    for (const [i,row] of rows.entries()) {
      if (kind === 'living' || kind === 'works') put(kind,i,row.box,row.row)
      else {
        const {x,z} = row.shop ?? row
        put(kind,i,[x-8,z-8,x+8,z+8],row)
      }
    }
  }
  for (const [kind,columns] of Object.entries(walls)) {
    for (const [i,row] of wallRows(columns).entries()) {
      const [x,z] = row.map(v=>v/100)
      const r = 1 + (kind === 'boxes' ? Math.hypot(row[2],row[3])/100 : 0)
      put(kind,i,[x-r,z-r,x+r,z+r],row)
    }
  }
  const index = { side, common, gardens, squares, parcels, roofs:[...late.keys()] }
  return { index, files, late }
}

// Every square the player may enter needs an entry, or the road ends there for good.
export function openSquares(index, contains, outline, step = 12) {
  const { side, squares } = index
  const xs = outline.map(p => p.x), zs = outline.map(p => p.z)
  const least = v => v.reduce((a, b) => Math.min(a, b)), most = v => v.reduce((a, b) => Math.max(a, b))
  let added = 0
  for (const key of squaresInBounds([least(xs), least(zs), most(xs), most(zs)], side)) {
    if (squares[key]) continue
    const [i, j] = key.split('_').map(Number)
    search: for (let x = i * side + step / 2; x < (i + 1) * side; x += step)
      for (let z = j * side + step / 2; z < (j + 1) * side; z += step)
        if (contains(x, z)) {
          squares[key] = { local: false, shared: [] }
          added++
          break search
        }
  }
  return added
}

export function writeCity(dir, city) {
  mkdirSync(dir,{recursive:true})
  const write = (name,data) => writeFileSync(resolve(dir,name+'.bin'), gzipSync(stringify(data),{level:9}))
  for (const [name,records] of city.files) write(name,records)
  for (const [name,records] of city.late) write(name+'-roofs',records)
  writeFileSync(resolve(dir,'index.json'),stringify(city.index))
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const city = splitCity(sourceCity(),Number(process.argv[3] || squareSide))
  writeCity(process.argv[2] || 'work/city',city)
  console.log(Object.keys(city.index.squares).length,'squares,',city.files.size,'city files and',city.late.size,'roof files')
}
