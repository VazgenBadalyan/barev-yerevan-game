import { wedding } from './wedding.js'
import { feastRoom } from './feastRoom.js'
import './invitation.css'

// Only the Dvin reception uses a seated cast now.
export function gathering({ id, tiers }, leave) {
  if (id !== 'wedding') throw new Error('Unknown reception')
  return wedding(feastRoom(tiers), tiers, leave)
}
