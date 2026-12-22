// Use the game's actual split footprints. One way can have multiple addresses in the renderer.
import needs from '../community/streets.json' with { type: 'json' }
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
import { courtVisit } from '../src/courtAccess.js'

const input = process.argv[2] || ''
if (!/^\d+$/.test(input)) {
  const subset = needs.filter(q => q.street.toLowerCase().includes(input.toLowerCase()))
  for (const {street, number, id} of subset) console.log(id, street, number)
  const summary = subset.length === 1 ? '1 building still needs' : subset.length + ' buildings still need'
  console.log(summary + ' a street view. Try npm run building -- ' + (subset[0]?.id || 82550810))
  process.exit(subset.length ? 0 : 1)
}
const net = makeNetwork(data)
const targets = net.blocks.filter(b => b.id === Number(input) && b.type !== 'underground')
if (!targets.length) throw new Error('No matching above-ground building in this extract')
for (const block of targets) {
  const key = plotId(block, east, south)
  const row = needs.find(q => q.id === block.id)
  const known = row?.rings.some(pair => [block.id, ...pair].join(',') === key)
  const visit = courtVisit(block, key, east, south) ?? plotVisit(net, block)
  console.log(row ? row.street+' '+row.number : 'Building', key)
  console.log('https://www.openstreetmap.org/way/' + block.id)
  if (visit || known)
    console.log('http://localhost:5173/?start=plot&plot=' + key)
  else console.log('No automatic curb visit for this part. Check for a custom arrival in src/game.js.')
  console.log('Height',block.h,'m. Wall numbers follow the outline in metres relative to the Kentron origin.')
  console.table(block.pts.map((pt, k) => {
    const d = block.pts[(k+1)%block.pts.length]
    return {wall:k, x:+(pt.x-east).toFixed(2), z:+(pt.z-south).toFixed(2), length:+Math.hypot(pt.x-d.x,pt.z-d.z).toFixed(2)}
  }))
}
