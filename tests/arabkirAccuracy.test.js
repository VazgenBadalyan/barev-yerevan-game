import original from '../tools/map-source/kentron.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import map from '../public/map/kentron.json' with {type:'json'}
import atlas from '../public/map/districts.json' with {type:'json'}
import pilot from '../tools/map-source/arabkir.json' with {type:'json'}
import { Faces, farHouse } from '../src/farShapes.js'
import { komitasTowers } from '../src/komitasTowers.js'
import { makeNetwork } from '../src/streets.js'
import { doubled, houseAt } from '../src/yerazPlan.js'
import { arrivalSite } from '../src/arrival.js'
import { storyHome } from '../src/storyHome.js'
import { districtAt } from '../src/districtMap.js'
import { inCentre } from '../src/sites.js'
import { elevation } from '../src/elevation.js'

const net = makeNetwork(map)
test('The 18.064 m² shop has one floor, an accessible front and a clear approach for cars',()=>{
  const blocks=net.blocks.filter(b=>b.id===pilot.shop[0])
  assert.equal(blocks.length,1)
  const {profile:p}=blocks[0]
  assert.equal(p.floors,1)
  assert.equal(p.use,'retail')
  assert.equal(p.estimate,0)
  const {x,z,nx,nz}=p.door
  const y=elevation(x,z)
  assert.ok(net.solid(x-nx,z-nz,y))
  assert.ok(net.contact(x+nx*.2,z+nz*.2,.57,y))
  assert.ok(net.contact(x+nx*.6,z+nz*.6,.93,y))
  assert.ok(!net.contact(x+nx,z+nz,.57,y))
  const q=net.nearest(x,z)
  assert.ok(q.d>q.edge.street.w/2+.9 && q.d<5)
  assert.ok(!net.solid(q.x,q.z,y) && !net.contact(q.x,q.z,1.4,y))
})

test('A same-street tower must not give a house sixteen floors',()=>{
  for (const id of [648386422,647827988,647827991,647827992,647827995]) {
    const b=net.blocks.find(b=>b.id===id)
    assert.equal(b.profile.floors,0)
    assert.equal(b.profile.estimate,2)
    assert.equal(b.h,7.33)
  }
})

test('Every Arabkir fallback is provisional and original tagged profiles survive',()=>{
  const assumptions=new Set(Object.keys(pilot.estimates).map(Number))
  assert.equal(assumptions.size,4452)
  for (const {id,profile:p,curb,fact,pts,h} of net.blocks) {
    if (!pilot.estimates[id]) continue
    assumptions.delete(id)
    if (fact?.floors) {
      assert.equal(p.floors, fact.floors, String(id))
      assert.equal(p.estimate, 0, String(id))
      continue
    }
    assert.ok(!p.floors && !p.measured, String(id))
    if ((p.use === 'industrial' || fact?.type) && !p.estimate) {
      const source = original.blocks.find(([n,,c]) => n === id && c[0] === Math.round((pts[0].x+6000)*10) && c[1] === Math.round((pts[0].z-3000)*10))
      assert.equal(h, source[1], String(id))
    } else assert.ok(p.estimate || curb || p.court, String(id))
  }
  assert.equal(assumptions.size,0)
  for (const [alias,owner] of [[1451403212,19850174],[1451403214,19850175]]) {
    assert.ok(doubled.has(alias) && houseAt.has(owner))
    assert.equal(net.blocks.find(b=>b.id===alias).profile.floors,net.blocks.find(b=>b.id===owner).profile.floors)
  }
})

test('District names follow the municipal outline and leave the story world unlabelled',()=>{
  const regions=atlas.districts.map(([,name,,,,rings])=>[name,rings])
  for(const [,name,,x,z] of atlas.districts) assert.equal(districtAt(regions,{x,z}),name)
  const place=start=>districtAt(regions,arrivalSite({search:'?start='+start},{}))
  assert.equal(place('square'),'Kentron')
  for (const site of ['adonts','komitas','yeraz']) assert.equal(place(site),'Arabkir')
  assert.equal(districtAt(regions,{x:20000,z:-10000}),undefined)
})

test('Cold play and photo checks do not build the separate apartment before a visit',()=>{
  let made=0,visits=0
  const home=storyHome(()=>{
    made++
    return {use(){visits++;return true},arrive(){visits++},resetVisit(){},update(){}}
  },inCentre)
  home.capture({})
  home.resetVisit()
  assert.ok(!home.busy)
  for (const x of [-6100,-5290]) {
    home.update(.016,{x})
    assert.equal(home.use({x}),false)
  }
  assert.equal(made,0)
  assert.ok(home.use({x:208}))
  home.update(.016,{x:208})
  home.resetVisit()
  home.arrive()
  assert.equal(made,1)
  assert.equal(visits,2)
})

test('The taller part of Vardanyan 6 and the low roof share the same collision step',()=>{
  const b=net.blocks.find(b=>b.id===1518979268)
  assert.equal(b.profile.floors,3)
  assert.equal(b.profile.estimate,0)
  assert.equal(b.upperWing.floors,2)
  assert.equal(b.h,10.57)
  const grade=Math.max(...b.pts.map(p=>elevation(p.x,p.z)))
  const {pts,base}=b.upperWing
  assert.equal(base,7.33)
  assert.ok(Math.abs(b.upperWing.rise-3.24)<1e-6)
  for (const a of pts) assert.ok(net.contact(a.x,a.z,.1,grade+base+1))
  assert.ok(!net.contact(-6200.7,1145,.2,grade+base+1))
})

test('No. 4 on Malkhasyants has thirteen residential floors and a public floor',()=>{
  const [b,...duplicates]=net.blocks.filter(b=>b.id===1147935287)
  assert.equal(duplicates.length,0)
  assert.equal(b.profile.number,'4')
  assert.equal(b.profile.floors,14)
  assert.equal(b.profile.estimate,0)
  assert.equal(b.h,46.21)
  assert.ok(!pilot.estimates[b.id])
  // Do not apply the residential tower to the car park with a shared address.
  assert.notEqual(pilot.checked[1231075952],b.profile.floors)
})

test('The Malkhasyants car park excludes its basement and the nearby tower stays provisional',()=>{
  const [garage,...duplicates]=net.blocks.filter(b=>b.id===1231075952)
  assert.equal(duplicates.length,0)
  assert.equal(garage.profile.number,'6/1')
  assert.equal(garage.profile.floors,5)
  assert.equal(garage.profile.estimate,0)
  assert.equal(garage.h,17.05)
  assert.ok(!pilot.estimates[garage.id])
  const tower=net.blocks.find(b=>b.id===1147936319)
  assert.equal(tower.profile.number,'12/2')
  assert.ok(pilot.estimates[tower.id])
  assert.equal(tower.profile.floors,0)
})

test('municipal floor records apply only to the matching houses and keep the tagged neighbours', () => {
  for (const [id, number] of [[168360056, '17/4'], [82690532, '8Ա']]) {
    const blocks = net.blocks.filter(b => b.id === id)
    assert.equal(blocks.length, 1)
    const [{ profile, h }] = blocks
    assert.equal(profile.number, number)
    assert.equal(profile.floors, 9)
    assert.equal(profile.estimate, 0)
    assert.equal(h, 30.01)
    assert.ok(!pilot.estimates[id])
  }
  for (const [id, floors] of [[82690517, 3], [117953332, 16], [48719562, 12]]) {
    assert.ok(!pilot.checked[id])
    assert.equal(net.blocks.find(b => b.id === id).profile.floors, floors)
  }
})

test('the old street name in the three lift records resolves to Davit Hovhannes 6 only', () => {
  const houses = net.blocks.filter(b => b.id === 49858049)
  assert.equal(houses.length, 1)
  assert.equal(houses[0].profile.number, '6')
  assert.equal(pilot.checked[49858049], 13)
  assert.equal(net.blocks.find(b => b.id === 49858050).profile.floors, 9)
  assert.equal(pilot.checked[49858050], undefined) // No. 4
  assert.equal(pilot.checked[1002676479], undefined) // No. 12
})

test('independently corroborated corrections retain their source counts in the audit', () => {
  const changes = [[168360034, 14, 16], [82681408, 9, 14], [82690537, 9, 14],
    [48561244, 16, 14], [48561247, 16, 14], [82681503, 5, 9],
    [136323012, 16, 9], [50931380, 10, 9], [223145465, 5, 9], [83704777, 12, 9],
    [83704766, 12, 9], [114397458, 9, 7], [82681453, 12, 10], [48483758, 10, 9],
    [49858049, 14, 13]]
  assert.equal(Object.keys(pilot.original).length, changes.length)
  for (const [id, from, to] of changes) {
    assert.equal(pilot.original[id], from)
    const b = net.blocks.find(b => b.id === id)
    assert.equal(b.profile.floors, to)
    assert.equal(b.profile.estimate, 0)
    assert.equal(b.h, +(3.24 * to + 0.85).toFixed(2))
  }
})

test('Charagayt handover applies to houses 1–4 and preserves the three later tower heights', () => {
  const towers = [
    [952750302, 14], [952750304, 14], [952750301, 14], [952750303, 14],
    [1534972810, 18], [1247598845, 16], [1247598846, 14]
  ]
  for (const [index, [id, floors]] of towers.entries()) {
    const blocks = net.blocks.filter(b => b.id === id)
    assert.equal(blocks.length, 1)
    const [{ profile, h }] = blocks
    assert.equal(profile.number, '19/8-' + (index + 1))
    assert.equal(profile.floors, floors)
    assert.equal(profile.estimate, 0)
    assert.ok(!pilot.estimates[id])
    assert.equal(pilot.checked[id], index < 4 ? 14 : undefined)
    if (index < 4) assert.equal(h, 46.21)
  }
})

test('Griboyedov 1/1 uses the building count on the address point, leaving Park Avenue open', () => {
  const hotel = net.blocks.find(b => b.id === 558534706)
  assert.equal(hotel.profile.number, '1/1')
  assert.equal(hotel.profile.floors, 5)
  assert.equal(hotel.profile.estimate, 0)
  assert.equal(hotel.h, 17.05)
  assert.ok(!pilot.estimates[hotel.id])
  const park = net.blocks.find(b => b.id === 1492612857)
  assert.equal(park.profile.number, '48/6')
  assert.equal(park.profile.floors, 0)
  assert.ok(pilot.estimates[park.id])
})

test('The 2024–26 records cover both pieces of Komitas 45/1 and distinguish entrance suffixes', () => {
  for (const [id, number, floors] of [
    [56995031, '45/1', 9], [48473167, '26/1', 9], [440311043, '4', 9],
    [52345376, '16', 6], [117953345, '3Ա', 9]
  ]) {
    const parts = net.blocks.filter(b => b.id === id)
    assert.equal(parts.length, id === 56995031 ? 2 : 1)
    for (const { profile, h } of parts) {
      assert.equal(profile.number, number)
      assert.equal(profile.floors, floors)
      assert.equal(profile.estimate, 0)
      assert.equal(h, +(3.24 * floors + 0.85).toFixed(2))
    }
    assert.ok(!pilot.estimates[id])
  }
})

test('Disputed city records retain the prior source count or an explicit estimate', () => {
  for (const [id, floors] of [
    [50897609, 0], [173647574, 7], [117960765, 7], [117960769, 10], [117960777, 10],
    [50931378, 10], [55728481, 9], [50003564, 12]
  ]) {
    const { profile } = net.blocks.find(b => b.id === id)
    assert.equal(profile.floors, floors)
    assert.ok(!pilot.checked[id])
    if (!floors) {
      // The seven-storey neighbourhood estimate is still recorded. The
      // reviewed frontage keeps its original 16 m until the dispute is settled.
      assert.equal(pilot.estimates[id], 7)
      assert.equal(profile.estimate, 0)
      const b = net.blocks.find(b => b.id === id)
      assert.equal(b.fact.type, 'soviet')
      assert.equal(b.h, 16)
    }
  }
})

test('Aram Khachatryan 3 keeps its open question and only the tower rises above ten floors',()=>{
  const [b,copy]=net.blocks.filter(b=>b.id===52345378)
  assert.ok(!copy)
  assert.equal(b.profile.floors,0)
  assert.equal(b.profile.estimate,10)
  assert.equal(b.h,46.21)
  assert.equal(b.upperWing.base,33.25)
  const grade=Math.max(...b.pts.map(p=>elevation(p.x,p.z)))
  for (const a of b.upperWing.pts) {
    assert.ok(net.contact(a.x,a.z,.1,grade+43))
    assert.ok(!net.contact(a.x,a.z,.1,grade+47))
  }
  // At this altitude a ray traverses the low wing and stops at the tower.
  const [a,d]=b.upperWing.pts
  const length=Math.hypot(a.x-d.x,a.z-d.z)
  const dir={x:(d.z-a.z)/length,y:0,z:(a.x-d.x)/length}
  const eye={x:(a.x+d.x)/2-6*dir.x,z:(a.z+d.z)/2-6*dir.z,y:grade+40}
  assert.ok(!net.contact(eye.x,eye.z,1,eye.y))
  assert.ok(Math.abs(net.rayDistance(eye,dir,10)-6)<.001)
  assert.equal(net.rayDistance({...eye,y:grade+47},dir,10),10)
})

test('Mapped home, staircase, office and garage entrances fit the exported wall and face clear ground',()=>{
  const plots=Object.entries(pilot.entries)
  assert.equal(plots.length,35)
  assert.equal(plots.flatMap(([,q])=>q).length,47)
  assert.equal(plots.flatMap(([,q])=>q).filter(q=>q[2]===6).length,17)
  for (const [key,entries] of plots) {
    const [id,east,south]=key.split(',').map(Number)
    const b=net.blocks.find(b=>b.id===id && Math.round((b.pts[0].x+6000)*10)===east &&
      Math.round((b.pts[0].z-3000)*10)===south)
    assert.ok(b,key)
    for (const [edge,cm,type] of entries) {
      const a=b.pts[edge]
      const q=b.profile.entrances.find(p=>p.edge===edge && p.type===type &&
        Math.abs(Math.hypot(p.x-a.x,p.z-a.z)*100-cm)<.01)
      assert.ok(q,key)
      const {x,z,nx,nz}=q, y=elevation(x,z)
      assert.ok(net.solid(x-.25*nx,z-.25*nz,y),key)
      assert.ok(!net.solid(x+nx,z+nz,y),key)
      assert.ok(!net.contact(x+nx,z+nz,.37,y),key)
      for (const radius of [.37,.95]) assert.ok(net.contact(x+.2*nx,z+.2*nz,radius,y),key)
    }
  }
  for (const id of [82681401,57872907]) {
    const p=net.blocks.find(b=>b.id===id).profile
    assert.ok(p.entrances.some(e=>e.type===0))
    assert.ok(p.entrances.some(e=>e.type===2||e.type===3))
  }
})

test('Cut street corners keep one fitted entrance, clear of the adjacent building and carriageway', () => {
  for (const [id, type, sourceX, sourceZ, shift] of [
    [1136634539, 1, -8687.48, 2149.29, 2.44],
    [1136634542, 0, -8704.95, 2110.81, 4.03],
    [1295604909, 6, -7871.71, 1008.59, 2.53],
  ]) {
    const { profile, pts } = net.blocks.find(b => b.id === id)
    assert.equal(profile.entrances.length, 1)
    const [door] = profile.entrances
    const { edge, x, z, nx, nz } = door
    assert.equal(door.type, type)
    assert.equal(edge, profile.front)
    assert.ok(door.front)
    assert.ok(Math.abs(Math.hypot(x - sourceX, z - sourceZ) - shift) < .015)
    const a = pts[edge], b = pts[(edge + 1) % pts.length]
    const room = Math.min(Math.hypot(x - a.x, z - a.z), Math.hypot(x - b.x, z - b.z))
    assert.ok(Math.abs(room - (type === 6 ? 1.19 : 1.30)) < .01)
    for (const d of [.55, 1, 1.25, 1.5, 2]) {
      const u = x + nx * d, v = z + nz * d
      assert.ok(!net.contact(u, v, .4, elevation(u, v)))
      if (type === 6) {
        if (d >= 1) assert.ok(!net.contact(u, v, .95, elevation(u, v)))
      } else if (d <= 1.25) {
        // The southern approach reaches a junction. A farther centreline
        // can have the closer kerb. Check the full landing against both.
        for (const { a, dx, dz, street } of net.near(u, v)) {
          const t = Math.max(0, Math.min(1, ((u - a.x) * dx + (v - a.z) * dz) / (dx * dx + dz * dz)))
          assert.ok(Math.hypot(u - a.x - t * dx, v - a.z - t * dz) > street.w / 2 + .4)
        }
      }
    }
  }
})

test('Both halves of Kievyan 1 retain their own main entrance after the road cut', () => {
  const parts = net.blocks.filter(b => b.id === 117953300)
  assert.equal(parts.length, 2)
  for (const {profile} of parts) {
    assert.equal(profile.entrances.length, 1)
    const [entry] = profile.entrances
    assert.equal(entry.type, 1)
    assert.equal(entry.edge, profile.front)
    assert.ok(!net.contact(entry.x + entry.nx, entry.z + entry.nz, .4, elevation(entry.x,entry.z)))
  }
})

test('The Adonts entrance node lies inside the two-storey footprint at street level', () => {
  const b = net.blocks.find(b => b.id === 403402406)
  assert.ok(!b.profile.entrances?.length)
  const x = -5452.92, z = -187.57
  assert.ok(net.solid(x + 1, z, elevation(x, z)))
})

test('Fitted doors join the original survey in order on both sides of the building', () => {
  for (const [id, expected] of [
    [117953371, [[0,130],[0,1268],[0,2697]]],
    [1296646242, [[1,175],[1,398]]],
    [56995024, [[2,1033],[2,2346],[2,4022],[2,5699],[2,7525],[2,9102]]],
    [50005042, [[0,1801],[0,3460],[2,941],[2,2538],[5,552],[5,2318],[5,3882]]],
    [82681422, [[2,614],[2,2722]]],
    [151533290, [[5,767],[9,1831]]],
    [119521901, [[0,1119],[3,905]]],
  ]) {
    const {profile,pts} = net.blocks.find(b => b.id === id)
    assert.deepEqual(profile.entrances.map(({edge,x,z}) =>
      [edge, Math.round(100 * Math.hypot(x - pts[edge].x, z - pts[edge].z))]), expected)
  }
})

test('Setback surveys position existing portals and three separate Kochar staircases', () => {
  for (const [id, edge, count] of [[49774743,0,1], [117953326,5,1], [82662790,3,3]]) {
    const { profile } = net.blocks.find(b => b.id === id)
    assert.equal(profile.entrances.length, count)
    for (const door of profile.entrances) {
      assert.equal(door.edge, edge)
      assert.equal(!!door.front, edge === profile.front)
      if (door.front) assert.ok(Math.abs(door.offset) < 1.4)
      else assert.equal(door.type, 2)
    }
  }
})

test('Kochar 14/1, 14/2 and 22 have independent records while 14/3 remains provisional', () => {
  for (const [id, number, verified] of [
    [82669095, '14/2', true], [82669135, '22', true],
    [82669130, '14/1', true], [82669109, '14/3', false],
  ]) {
    const [b, other] = net.blocks.filter(b => b.id === id)
    assert.ok(b && !other)
    assert.equal(b.profile.number, number)
    assert.equal(b.profile.floors, verified ? 5 : 0)
    assert.equal(b.profile.estimate, verified ? 0 : 5)
    assert.equal(pilot.checked[id], verified ? 5 : undefined)
    assert.equal(b.h, 17.05)
  }
  assert.equal(net.blocks.find(b => b.id === 82669126).profile.floors, 5)
  assert.equal(net.blocks.find(b => b.id === 82669139).profile.floors, 10)
})

test('Street references distinguish Mamikonyants 49 from 49/1 and keep the suffix at Hovsep Emin 2/1',()=>{
  for (const [id,number,floors] of [[50917396,'2/1',5],[48561253,'49',9],[48561245,'49/1',16]]) {
    const [b,other]=net.blocks.filter(b=>b.id===id)
    assert.ok(b && !other)
    assert.equal(b.profile.number,number)
    assert.equal(b.profile.floors,floors)
    assert.ok(!b.profile.estimate && !pilot.estimates[id])
    if (id===48561245) assert.ok(!pilot.checked[id])
    else assert.equal(b.h,+(floors*3.24+.85).toFixed(2))
  }
})

test('Sose 2 keeps one designed stair door on its own grade without moving the windows above', async () => {
  const { cliffFront } = await import('../src/cliffHomes.js')
  const { easternFace } = await import('../src/eastHomes.js')
  const { gateHomes } = await import('../src/gateHomes.js')
  const { profile, pts, id, h } = net.blocks.find(b => b.id === 117953326)
  const [entry] = profile.entrances
  const a = pts[entry.edge], d = pts[(entry.edge + 1) % pts.length]
  const w = Math.hypot(d.x - a.x, d.z - a.z)
  const face = easternFace({ ...gateHomes.get(id), id, floors:profile.floors }, true, w)
  const paint = doorX => {
    const doors = [], sashes = []
    const empty = () => {}
    cliffFront({ ...face, doorX, grade:x=>x*.01 }, w, h, () => false, {
      strip:empty, block:empty, panel:empty, boxOfFlowers:empty,
      sash:(...args)=>sashes.push(args), door:(...args)=>doors.push(args),
    })
    return {doors,sashes}
  }
  const old = paint(), moved = paint(entry.offset)
  assert.equal(moved.doors.length, 1)
  assert.equal(moved.doors[0][0], entry.offset)
  assert.equal(moved.doors[0].at(-1), entry.offset*.01)
  assert.deepEqual(old.doors[0].slice(1,-1), moved.doors[0].slice(1,-1))
  assert.deepEqual(old.sashes, moved.sashes)
})

test('Registered thresholds have a ground-level panel on the actual rendered frontage', async () => {
  const {city} = await import('./typeBench.js')
  const {houses, draw, elevation} = await city()
  const plots = new Map(houses.map(row => {
    const {id, pts:[a]} = row[0]
    return [[id,Math.round((a.x+6000)*10),Math.round((a.z-3000)*10)].join(','),row]
  }))
  for (const [key,entries] of Object.entries(pilot.entries)) {
    const [b,style] = plots.get(key)
    // The stair at Sose 2 is checked above with its custom cliff front.
    if (b.id === 117953326) continue
    for (const [edge,cm,,design] of entries) {
      const a = b.pts[edge]
      const {x,z,nx,nz} = b.profile.entrances.find(q =>
        q.edge === edge && Math.round(Math.hypot(q.x-a.x,q.z-a.z)*100) === cm)
      const y = elevation(x,z)
      const {panels} = draw(b,style,[edge])
      if (b.id === 1296646242) {
        assert.equal(b.profile.estimate, 1)
        // The 32 cm gas meter is on the free left jamb, outside both gates.
        const meter = panels.find(({pts}) => {
          const y = pts.map(p => p[1] - elevation(x,z))
          return Math.abs(Math.max(...y) - Math.min(...y) - .35) < .01 &&
            Math.abs(Math.hypot(pts[1][0]-pts[0][0], pts[1][2]-pts[0][2]) - .32) < .01
        })
        assert.ok(meter)
        for (const [u,,v] of meter.pts) assert.ok((u-a.x)*nz-(v-a.z)*nx < .55)
      }
      if (design === 'shop') {
        // Preserve every original shop opening on this section of Komitas.
        // The four generic doors farther down the same wall still render.
        const glass = panels.filter(p => p.kind === 51 && Math.min(...p.pts.map(q=>q[1]-y)) < .5)
        const centres = glass.map(p=>Math.round(25*p.pts.reduce((sum,[u,,v])=>
          sum+Math.hypot(u-a.x,v-a.z),0))).filter(n=>n<3500).sort((a,b)=>a-b)
        assert.deepEqual(centres,[470,1033,1220,1783,2346,2910])
      }
      // A registered point alone cannot catch a shop, trim or a different
      // façade generator suppressing the entire door at render time.
      assert.ok(panels.some(({pts}) => {
        const u = pts.reduce((sum,p) => sum+p[0]-x,0)/4
        const v = pts.reduce((sum,p) => sum+p[2]-z,0)/4
        const depth = nx*u+nz*v
        if (depth <= 0 || depth > .5 || Math.abs(u*nz-v*nx) > .03) return false
        const heights = pts.map(p => p[1]-y)
        const along = pts.map(([a,,c]) => (a-x)*nz-(c-z)*nx)
        const width = Math.max(...along)-Math.min(...along)
        return width > .7 && width < 3.5 && Math.min(...heights) < .3 && Math.max(...heights) > 1.75
      }), key+' edge '+edge+' at '+cm+' cm')
    }
  }
})

test('Street checks apply to one apartment outline per exact address and survive the build', () => {
  for (const [id, number, floors] of [
    [50897612, '1', 9], [389558415, '27/1', 5], [56995034, '41/1', 5],
    [559850683, '30', 6], [1002676434, '9', 8], [685199206, '65', 5], [81647414, '50', 16],
    [110777283, '54/1', 5], [140419352, '4', 5], [49643679, '40', 5],
  ]) {
    const matches = net.blocks.filter(b => b.id === id)
    assert.equal(matches.length, 1)
    const [b] = matches
    assert.equal(b.profile.number, number)
    assert.equal(b.profile.floors, floors)
    assert.equal(pilot.checked[id], floors)
    assert.ok(!b.profile.estimate && !pilot.estimates[id])
    assert.equal(b.h, +(floors * 3.24 + .85).toFixed(2))
  }
  // Komitas 27 and 41 keep their own mapped floors, as does the shop at 27/3.
  for (const [id, number, floors] of [[49205980, '27', 5], [56995007, '41', 5], [49205981, '27/3', 1]]) {
    const { profile } = net.blocks.find(b => b.id === id)
    assert.equal(profile.number, number)
    assert.equal(profile.floors, floors)
    assert.ok(!pilot.checked[id])
  }
  const adjacent = net.blocks.find(b => b.id === 110777281)
  assert.equal(adjacent.profile.floors, 4)
  assert.equal(adjacent.profile.number, '54')
  // 29 has two outlines. Neither may inherit the six storeys from 30.
  assert.ok(!pilot.checked[559850676] && !pilot.checked[774929012])
})

test('Komitas 59/12 keeps one street footprint under three separate towers', () => {
  const complex = net.blocks.filter(b => b.id === 1312655673)
  assert.equal(complex.length, 1)
  const [b] = complex
  assert.equal(b.profile.number, '59/12')
  assert.equal(b.profile.floors, 20)
  assert.equal(b.profile.estimate, 0)
  assert.equal(b.h, 65.65)
  const { towers, base } = b.upperWing
  assert.equal(base, 7.33)
  assert.deepEqual(towers.map(t => [t.name, t.levels, t.height]), [
    ['A', 18, 59.17], ['B', 20, 65.65], ['C', 18, 59.17],
  ])
  const grade = Math.max(...b.pts.map(p => elevation(p.x, p.z)))
  for (const tower of towers) {
    const [a, d] = tower.pts
    const length = Math.hypot(a.x - d.x, a.z - d.z)
    const dir = { x: (d.z - a.z) / length, y: 0, z: (a.x - d.x) / length }
    const eye = { x: (a.x + d.x) / 2 - 5 * dir.x, z: (a.z + d.z) / 2 - 5 * dir.z }
    const ray = h => net.rayDistance({ ...eye, y: grade + h }, dir, 10)
    assert.ok(Math.abs(ray(57) - 5) < .001)
    assert.ok(Math.abs(ray(62) - (tower.name === 'B' ? 5 : 10)) < .001)
    assert.equal(ray(66), 10)
  }
  const [a,d] = b.pts
  const x = (a.x+d.x)/2, z = (a.z+d.z)/2
  assert.ok(net.contact(x, z, .05, grade + base - .1))
  assert.ok(!net.contact(x, z, .05, grade + base + .1))
  // A camera over the middle of the deck sees through to the other side.
  assert.equal(net.rayDistance({ x: -5429, z: 490, y: grade + 22 }, { x: 0, y: 0, z: 1 }, 43), 43)
})

test('Komitas uses the same roof steps and storey counts at street and skyline distances', () => {
  const b = net.blocks.find(q => q.id === 1312655673)
  const grade = Math.max(...b.pts.map(p => elevation(p.x, p.z)))
  const far = new Faces(-5400, grade, 490)
  farHouse(far, b, { floors: 20 }, 'tower')
  const roofs = new Set(), rows = new Set()
  for (let i = 0; i < far.count * 4; i += 4) {
    if (far.normal[i + 1] === 127) roofs.add(far.position[i + 1])
    else rows.add(far.normal[i + 3])
  }
  assert.deepEqual([...roofs].sort((a,b) => a-b), [73, 592, 657])
  assert.deepEqual([...rows].sort((a,b) => a-b), [2, 16, 18])
  assert.ok(far.indices < 250)
  const sides = []
  let panels = 0
  komitasTowers({
    edge(a, d) {
      const width = Math.hypot(a[0]-d[0], a[1]-d[1])
      const levels = new Set()
      sides.push(levels)
      return { width, quad(points) {
        assert.ok(points.flat().every(Number.isFinite))
        panels++
      }, panel(x, y, hi, z, w, color, kind) {
        assert.ok(hi > y && w > 0 && Math.abs(x) + w / 2 <= width / 2 + .001)
        if (kind === 50 || kind === 51) levels.add(Math.floor((y - b.upperWing.base) / 3.24))
        panels++
      } }
    },
  }, b.upperWing, b.upperWing.base)
  assert.deepEqual(sides.map(s => s.size), b.upperWing.towers.flatMap(t => t.pts.map(() => t.levels - 2)))
  assert.ok(panels > 0 && panels < 6000, String(panels))
})
