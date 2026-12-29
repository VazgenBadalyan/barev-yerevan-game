import test from 'node:test'
import assert from 'node:assert/strict'
import { graphData } from '../tools/atlas.mjs'
import { sourceCity } from '../tools/split-city.mjs'
import { routeGraph } from '../src/routeGraph.js'
import { makeNetwork } from '../src/streets.js'
import { districtCourse } from '../tools/district-route.mjs'

const original = makeNetwork(sourceCity().data)
const graph = routeGraph(JSON.parse(JSON.stringify(graphData(original))))
const line = path => path.map(({x,z})=>[x,z])

test('The independent map preserves every drivable edge, direction and name', () => {
  assert.equal(graph.count,original.edges.length)
  assert.equal(graph.nodes,original.vertices.size)
  assert.ok(graph.bytes<=2*1048576)
  let i=0
  for(const street of graph.roads(-Infinity,-Infinity,Infinity,Infinity)) {
    const expected=original.edges[i].street
    for(const key of ['en','hy','w','cost']) assert.equal(street[key],expected[key])
    assert.equal(!!street.one,!!expected.one)
    assert.deepEqual(line(street.pts),line(expected.pts))
    while(original.edges[i]?.street===expected) i++
  }
  assert.equal(i,graph.count)
})

test('The recorded drives and a sample of cross-city walking and driving routes match', () => {
  const pairs=[]
  for (const {points} of districtCourse()) {
    for(let i=0;i<points.length-1;i+=5) {
      const [x,z]=points[i], [X,Z]=points[Math.min(i+5,points.length-1)]
      pairs.push([{x,z},{x:X,z:Z}])
    }
  }
  for(let i=0;i<33;i++) pairs.push([original.edges[i*619].a,original.edges[(i*3347+786)%graph.count].b])
  for(const [start,end] of pairs) for(const walking of [true,false]) {
    const expected=line(original.route(start,end,walking))
    const actual=line(graph.route(start,end,walking))
    assert.deepEqual(actual,expected)
  }
})

test('Upper and lower roads snap to the same lane around all three bridges',()=>{
  for (const e of original.edges) {
    if (!/Kievyan bridge|Davtashen bridge|Victory Bridge/.test(e.street.en)) continue
    const x=(e.a.x+e.b.x)/2, z=(e.a.z+e.b.z)/2
    for(const y of [-70,0,100]) {
      const a=original.nearest(x,z,false,y), b=graph.nearest(x,z,false,y)
      assert.deepEqual([b.x,b.z,b.edge.street.en],[a.x,a.z,a.edge.street.en])
    }
  }
})

test('A pavement shift smaller than half a decimetre survives atlas packing exactly',()=>{
  const a={x:-6271.034,z:3421.012,id:0}, b={x:-6235,z:3446,id:1}
  const street={en:'',hy:'',w:7,one:0,cost:1,pts:[a,b]}
  const data=graphData({vertices:new Map([[0,a],[1,b]]),edges:[{street}]})
  assert.deepEqual(data.adjusted,[0,a.x,a.z])
  const local=routeGraph(JSON.parse(JSON.stringify(data)))
  const [lane]=local.roads(-Infinity,-Infinity,Infinity,Infinity)
  assert.deepEqual(lane.pts,[a,b])
})

test('Junction links widen before vertex IDs and every index can grow past 65535', () => {
  // A short directed street after a disconnected group of roads. Its high
  // IDs must survive both adjacency lookup and route reconstruction.
  for (const count of [32767, 32768, 65537]) {
    const nodes = count + 1, last = nodes - 1
    const points = new Array(nodes * 2).fill(0)
    points[2] = 20
    const names = new Array(nodes).fill(['', ''])
    names[last] = ['Last road', '']
    const ways = new Array(count - 3).fill([0, 4, 0, 1, [0, 1]])
    for (let n = last - 3; n <= last; n++) {
      points[2*n] = 50000 + (n - last + 3) * 100
      if (n < last) ways.push([last, 5, 1, 1, [n, n+1]])
    }
    const city = routeGraph({ names, points, ways, count })
    const a = { x: -999, z: 3000 }, b = { x: -971, z: 3000 }
    const path = city.route(a, b)
    assert.equal(path.at(-1).edge.id, count - 1)
    assert.equal(path.at(-1).edge.street.en, 'Last road')
    assert.deepEqual(path.slice(1,-1).map(p => p.id), [last - 2, last - 1])
    assert.deepEqual(city.route(b, a), [])
    assert.deepEqual(line(city.route(b, a, true)), line(path).reverse())
  }
})

test('More than 256 widths and fractional costs survive packing in either direction', () => {
  const points = [], ways = []
  for (let i=0; i<300; i++) {
    points.push(10*i,-10*i)
    if (i) ways.push([0,4+i/70,0,1+i/900,[i-1,i]])
  }
  const g = routeGraph({names:[['lane','']],points,ways,count:ways.length})
  const roads = [...g.roads(-Infinity,-Infinity,Infinity,Infinity)]
  assert.deepEqual(roads.map(r=>[r.w,r.cost]),ways.map(w=>[w[1],w[3]]))
  assert.throws(()=>routeGraph({names:[['lane','']],points:[0,0,0,300000],ways:[ways[0]],count:1}),/outside the city/)
})

test('A repeated junction at the beginning, middle or end does not shift later streets',()=>{
  const g=routeGraph({
    names:[['One',''],['Two','']],points:[0,0,100,0,200,0,300,0,400,0],
    ways:[[0,5,0,1,[0,0,1,1,2,2]],[1,6,1,1,[2,2,3,4,4]]],count:4,
  })
  const lines=[...g.roads(-Infinity,-Infinity,Infinity,Infinity)]
  assert.deepEqual(lines.map(l=>l.pts.map(p=>p.id)),[[0,1,2],[2,3,4]])
  const west={x:-5999,z:3000},east={x:-5961,z:3000}
  for(let i=0;i<3;i++) {
    assert.deepEqual(g.route(west,east).slice(1,-1).map(p=>p.id),[1,2,3])
    assert.deepEqual(g.route(east,west),[])
    assert.equal(g.route(east,west,true).at(-1).edge.id,0)
  }
})
