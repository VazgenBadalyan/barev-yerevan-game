// Check in anchors on the two different carriageways. Routing via Barekamutyun
// prevents a shorter detour through Saralanj. Use this same line for load tests.
import data from '../public/map/kentron.json' with {type:'json'}
import {makeNetwork} from '../src/streets.js'

export function districtCourse(route = 'boundary') {
  const net = makeNetwork(data)
  const leg = (name,anchors) => {
    const nodes = anchors.map(([x,z]) => net.nearest(x,z,true))
    const points = []
    for(let i=1; i<nodes.length; i++) {
      const path = net.route(nodes[i-1],nodes[i])
      if(path.length < 2) throw Error('Disconnected drive through '+name)
      for(const {x,z} of path) {
        if(!points.length || Math.hypot(points.at(-1)[0]-x,points.at(-1)[1]-z)>.01)
          points.push([+x.toFixed(3),+z.toFixed(3)])
      }
    }
    return {name,points}
  }
  // Keep the original long route identical across revisions. These shorter
  // legs pass the fitted garage, the cut corners and the Kochar roofline.
  if (route === 'arabkir' || route === 'addresses') {
    const original = [
      leg('Barbyus Street', [[-8736.2,2066.6],[-8709,2119],[-8682,2148],[-8668,2166]]),
      leg('Aram Khachatryan Street', [[-7923.3,1009.7],[-7881,987],[-7834,963]]),
      leg('Hrachya Kochar Street', [[-7519,1394],[-7439,1351.9],[-7303.5,1280.4],[-7041.5,1140.8]]),
    ]
    // Keep the three original streets comparable. Add the new buildings
    // at the end, with the same local network for all five sections.
    if (route === 'arabkir') return original
    return [
      ...original,
      { ...leg('Davit Hovhannes Street', [[-6721,1164.8],[-6619.8,1143.7]]), building: 49858049 },
      { ...leg('Nikoghayos Tigranyan Street', [[-5548.4,615.6],[-5534.5,422.3]]), building: 1312655673 },
    ]
  }
  if (route === 'nubarashen') {
    const museum=[-4291,7883], village=[-1914,8104], church=[-3176,13707], school=[-3351,14081]
    return [
      leg('From Erebuni through Jrashen to central Nubarashen', [museum,village,church,school]),
      leg('Back from School 175 via the Nubarashen highway', [school,[-2805,13083],museum]),
    ]
  }
  if (route === 'shengavit') {
    const station=[-6593,6353], mall=[-7310,6371], junction=[-8075,6611], south=[-7663,13255]
    return [
      leg('Station to Noragavit via Yerevan Mall and Arshakuniats Avenue', [station,mall,junction,south]),
      leg('Return via Shirak Street and the Komitas Museum', [south,[-9560,11300],[-9769,8171],[-7095,5532],station]),
    ]
  }
  if (route === 'erebuni') {
    const station=[-6593,6353], mall=[-5556,7754], museum=[-4291,7883], school=[-1914,8104]
    return [
      leg('Railway station via Erebuni Mall to the museum and the eastern slopes', [station,mall,museum,school]),
      leg('Return through Erebuni to the railway station', [school,[-4138,6381],[-5356,6367],station]),
    ]
  }
  if (route === 'malatia') {
    if (!data.blocks.some(([id]) => id === 26374409)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const approach=[-9050,1713], market=[-11176,4203], airport=[-15923,6761]
    return [
      leg('TUMO via the Malatia market to the airport', [approach,[-10630,2955],market,[-13012,5990],airport]),
      leg('Return via Admiral Isakov Avenue and Malatia Mall', [airport,[-12867,5990],[-10972,4609],approach]),
    ]
  }
  if (route === 'ajapnyak') {
    if (!data.blocks.some(([id]) => id === 425327581)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const approach=[-7881,987], tumo=[-9033,1735], edge=[-12410,103]
    return [
      leg('Kievyan Bridge to the western workshops', [approach,tumo,[-9700,2203],[-11100,1310],edge]),
      leg('Return via the northern industrial area and medical centre', [edge,[-11190,-1092],[-10416,286],[-9202,604],approach]),
    ]
  }
  if (route === 'avan') {
    if (!data.blocks.some(([id]) => id === 1425208985)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const approach=[-3174,978.5], north=[-1130,-2020], east=[-64,-282]
    return [
      leg('Botanical Garden to northern Avan', [approach,[-2378,67],[-2125,-920],north]),
      leg('Return through the eastern streets and the cathedral', [north,[-389,-640],east,[-1159,-344],approach]),
    ]
  }
  if (route === 'nor-nork') {
    if (!data.blocks.some(([id]) => id === 212251220)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const approach=[-3174,978.5], gai=[-1615,1354], mayak=[986,2863]
    return [
      leg('Gai Avenue via Moldovakan to Mayak', [approach,gai,[-1127,1706],[-1009,2914],mayak]),
      leg('Return via Bagrevand and Nansen', [mayak,[-947,643],[-1934,1267],approach]),
    ]
  }
  if (route === 'nork') {
    if (!data.blocks.some(([id]) => id === 33837634)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const lower=[-4474.8,2161.7], south=[-4141.4,4800.7]
    return [
      leg('From Myasnikyan up Sero Khanzadyan to Garegin Hovsepyan',[
        lower,[-4144.2,2295.8],[-3413.9,2290.4],[-3034.4,2878.1],[-3445.8,3077.5],south]),
      leg('Back down via Arpenik Nalbandyan and Armenak Armenakyan',[
        south,[-3780.1,4306.1],[-3425.8,2898.8],[-4063.8,2873.6],lower]),
    ]
  }
  if (route === 'davtashen') {
    const komitas=[-7580,943], highway=[-10056,-1174]
    return [
      leg('Komitas across Davtashen Bridge to Ashtarak highway',[
        komitas,[-7707.1,459.5],[-7906.1,163.1],[-8118,-763],[-8908,-1071],highway]),
      leg('Return through the residential streets and the opposite deck',[
        highway,[-9670,-646],[-9116,-767],[-8358,-500],[-7840,260],komitas]),
    ]
  }
  if (route === 'kanaker') {
    // Use a connected round trip through both sides of the extension.
    // Fail loudly if the two-district map is selected by mistake.
    if (!data.blocks.some(([id]) => id === 136362742)) throw Error('Rebuild the current survey with npm run map or extract all districts with npm run map:nubarashen')
    const kochar = [-6908,1058], sarkavag = [-2889.4,-2015.1]
    return [
      leg('Kochar to Sarkavag', [kochar,[-4927.6,880.4],[-3174,978.5],[-3293.8,371.9],sarkavag]),
      leg('Return via Fanarjian', [sarkavag,[-3675.4,-656.2],[-4322.6,718],kochar]),
    ]
  }
  if (route !== 'boundary') throw Error('Unknown district route '+route)
  return [
    leg('Baghramyan to Komitas', [[-6845.1,2202.5],[-7829.6,1685.8],[-7544.6,1110.1],[-7097.7,869.3]]),
    leg('Komitas to Baghramyan', [[-7414.7,1027.8],[-7807.6,1222.8],[-7842.1,1686.9],[-6298.4,2337.3]]),
    leg('Davtashen bridge', [[-7707.1,459.5],[-7906.1,163.1],[-7980,54]]),
  ]
}
