import { gunzipSync } from 'three/addons/libs/fflate.module.js'

// The street files travel packed. Safari unpacks them itself only since iOS 16.4 and
// Firefox since 113, so older ones get the slower way instead of no city at all.
export async function gunzip(bytes) {
  if (typeof DecompressionStream === 'undefined') return gunzipSync(new Uint8Array(bytes)).slice().buffer
  return new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
