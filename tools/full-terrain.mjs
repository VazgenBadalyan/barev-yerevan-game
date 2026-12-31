// Offline builds and tests use the same height decoder as regional play.
// Only the affected squares are sent to the browser, as part of the street.
import {installTerrain,extendedElevation} from '../src/expandedTerrain.js'
import {signedPages} from './signed-pages.mjs'
import {readGroundWindow} from './read-ground.mjs'
export * from '../src/surveyedTerrain.js'
export {extendedElevation}

function installSurvey(){
  const grid=readGroundWindow(), side=576, squares={}, files=new Map()
  const {x0,z0,width,height,pad,step}=grid
  for(let x=x0+pad*step;x<x0+(width-1-pad)*step;x+=side)
    for(let z=z0+pad*step;z<z0+(height-1-pad)*step;z+=side)
      squares[x/side+'_'+z/side]={}
  signedPages({index:{side,squares},files},grid)
  installTerrain([...files.values()].map(f=>f.ground))
}
installSurvey()
