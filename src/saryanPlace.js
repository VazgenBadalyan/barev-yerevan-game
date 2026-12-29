// Puts the Saryan steps and the houses around them into the city.
import { saryanStair } from './saryanStairPlan.js'
import { drawDetails, drawSteps, mosaic, updateMosaic } from './saryanSteps.js'
import { snow } from './saryanSnow.js'
import { composers, drawHouses, plant, redAttic } from './saryanHouses.js'

export function saryanPlace(build, stone, sights) {
  let fall
  const part = (name, draw) =>
    build(saryanStair, name, () => {
      const b = stone()
      draw(b.frame(0, 0))
      if (b.vertexCount) b.finish(name)
    }, 0)
  sights.push(
    part('Սարյանի աստիճաններ', (f) => {
      drawSteps(f)
      mosaic()
      fall = snow()
    }),
    part('Պիցցա Ռիա և ավտոտնակներ', drawHouses),
    part('Կոմպոզիտորների տուն', composers),
    part('Դեմիրճյան 27/1', redAttic),
  )
  const close = part('Սարյանի աստիճաններ, մոտից', drawDetails)
  plant()
  return (p) => {
    const d = Math.hypot(p.x - saryanStair.origin.x, p.z - saryanStair.origin.z)
    close.visible = d < 190
    updateMosaic(p)
    // Phones draw the steps later than the first frame.
    fall?.()
  }
}
