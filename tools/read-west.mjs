// A static import also works when the house preview is bundled in a temp directory.
import snapshot from './map-source/davtashen-ground.json' with {type:'json'}
import {decodeWest} from './west-ground.mjs'
export const readWest=()=>decodeWest(snapshot)
