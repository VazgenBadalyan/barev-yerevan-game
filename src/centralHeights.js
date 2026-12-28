import { wingHeight } from './brusovWing.js'
import { galleryId, galleryShoulder } from './galleryCrown.js'

// The arc at Abovyan Square runs into a taller block at the avenue.
export const squareHospital = 132997169
export const hospitalEaves = 10.87
export const hospitalTop = 15.94
// The renderer and collisions share these estimates. Sources in CENTRAL.md and ABOVYAN.md.
export const centralHeights = new Map([
  [32805745, 16.72], // 26A. Basement garages, four mapped floors and enclosed upper level.
  [squareHospital, hospitalEaves],
  [626651840, 13.16], // Beglaryan. Three storeys including the upper band of the rotunda.
  [98621046, 11.67], // First Hospital. The entrance court sits 4 m below the high corner.
  [132997168, 9.37], // Heratsi wing. Two storeys over a sloping foundation.
  [168367696, 9.53], // Pushkin 38, raised street level and balcony door transoms
  [1430212881, 3.38], // one glazed counter on the pond, not a two-level restaurant
  [1077986484, 3.14], // small park kiosk
  [1077986485, 3.62], // service pavilion next to the bank
  [32861125, 16.28], // Moskovyan 17, three tall levels and the lower roof storey
  [galleryId, galleryShoulder], // upper lantern drawn with the museum
  [375365229, 4.06], // Abovyan 23/2, glass bank
  [375365230, 4.32], // Moskovyan 17/3, single-storey restaurant
  [133142441, 8.9], // Tumanyan 25, worked out from photos with the 24.4 m wall as the scale
  [1271641554, 15.19], // lower link between the two wings
  [1278603831, wingHeight - 0.06], // inset under the university roof
])
