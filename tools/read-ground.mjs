// A static import also works when the house preview is bundled in a temp directory.
import snapshot from './map-source/regional-ground.json' with {type:'json'}
import {decodeGroundWindow} from './regional-ground.mjs'
export const readGroundWindow=()=>decodeGroundWindow(snapshot)
