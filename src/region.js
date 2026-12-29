import { squaresInBounds } from './citySquares.js'

// Distance to the nearest point of each square, not its centre. Keep the
// rendering radius independent of the packaging experiment.
export function areaAt(index,x,z,range=610) {
  const side=index.side
  const keys=squaresInBounds([x-range,z-range,x+range,z+range],side)
  return keys.filter(key=>{
    if(!index.squares[key]) return false
    const [i,j]=key.split('_').map(Number)
    const u=Math.max(0,Math.abs((i+.5)*side-x)-side/2)
    const v=Math.max(0,Math.abs((j+.5)*side-z)-side/2)
    return u*u+v*v<=range*range
  })
}

// Hand-built central attractions and their water outlines have a separate
// lifetime from the generic streets. The northern approaches still overlap.
export function nearCentre(x,z) {
  // Keep Kievyan Bridge, Hamalir and the station visible on approach,
  // but avoid a central build on the airport road and southern outskirts.
  // Every hand-built civic outline stays at least 970 m inside these limits.
  if (x <= -10100 || z >= 7500 || (x <= -9500 && z >= 4600) ||
      (x <= -8700 && z >= 5400)) return false
  // South-east Nork-Marash is beyond the 830 m civic display radius.
  // The upper station, Nork church and their approaches still need the
  // central models. nextRegion checks the predicted path as well.
  if ((x>=-3880 && z>=4240) || (x>=-4010 && z>=4700)) return false
  return x < -2500 && z > 1460
}
