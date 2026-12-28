import { Mason } from './matenadaranMason.js'
import { lay } from './matenadaranStone.js'
import { body, front } from './matenadaranHall.js'
import { arms } from './matenadaranArms.js'
import { annexStones } from './matenadaranAnnex.js'
import { forecourt } from './matenadaranCourt.js'
import { green } from './matenadaranGarden.js'
import { monument, scholars } from './matenadaranStatues.js'

// The Matenadaran by Mark Grigoryan: the tall hall of basalt between its arcades, the
// terrace with the six scholars, the lanes round the wall with the letters and the court
// of Mesrop Mashtots. What stands here is measured in matenadaranPlan.js and worked in
// stone by matenadaranHall.js, matenadaranArms.js and matenadaranCourt.js.
export function repository(f) {
  const museum = new Mason()
  front(museum)
  body(museum)
  arms(museum)
  lay(museum, 'The Matenadaran')
  // The research building shares the number of the museum on the map.
  lay(annexStones(), 'Research building of the Matenadaran')
  const ground = new Mason()
  forecourt(ground)
  lay(ground, 'Terrace and lanes of the Matenadaran')
  green()
  monument(f)
  scholars(f)
}
