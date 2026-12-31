import { late } from './lateCode.js'

// Which file builds which hall, and what the trains need to know before it is built.
// track: metres from the middle of the platform hall to the middle of a track.
// ends: metres from the middle to where the hall stops and the line takes over, [south, north].
// sides: the platforms lie outside of the tracks, so the doors open on the right.
export const halls = {
  barekamutyun: { track: 8.5, ends: [50, 50], load: late(() => import('./metroBarekamutyun.js')) },
  baghramyan: { track: 8.5, ends: [50, 50], load: late(() => import('./metroBaghramyan.js')) },
  yeritasardakan: { track: 9, ends: [50, 50], load: late(() => import('./metroYeritasardakan.js')) },
  republic: { track: 9, ends: [50, 50], load: late(() => import('./metroRepublic.js')) },
  andranik: { track: 9.8, ends: [50, 50], load: late(() => import('./metroAndranik.js')) },
  david: { track: 6.5, ends: [65, 67], load: late(() => import('./metroDavid.js')) },
  gortsaranain: { track: 6.2, ends: [52, 52], load: late(() => import('./metroGortsaranain.js')) },
  shengavit: { track: 6, ends: [84, 46], load: late(() => import('./metroShengavit.js')) },
  nzhdeh: { track: 10.45, ends: [50, 50], load: late(() => import('./metroNzhdeh.js')) },
  // One track only: the train goes back the way it came.
  charbakh: { track: 0, single: true, ends: [50, 46], load: late(() => import('./metroCharbakh.js')) },
}
