// The green car of Scream of Soul with its boot open, the skates in it and the guide beside
// it. Comes when somebody is near, see sevanMeeting.js.
import * as T from 'three'
import { crewCar } from './sevanCar.js'
import { dressGuide } from './sevanBrand.js'
import { outingPeople } from './outingPeople.js'
import { bootGeometry, bootMaterial } from './skateBoots.js'

const { PI } = Math

export function meetingCar({ scene, ground, phone, at: { x, z, yaw }, guideAt }) {
  const group = new T.Group(), car = crewCar({ phone }), y = ground(x, z)
  car.group.position.set(x, y, z)
  car.group.rotation.y = PI - yaw
  car.boot(1)
  car.park()
  // Skates to borrow, side by side in the boot.
  const pair = [1, -1].map((side) => bootGeometry('rental', { side, fine: !phone })), bag = new T.Group()
  for (let i = 0; i < 5; i++) {
    const shoe = new T.Mesh(pair[i % 2], bootMaterial())
    shoe.position.set(-0.42 + i * 0.2, 0.74, -1.92 - 0.02 * (i % 2))
    shoe.rotation.set(0, PI + (i % 2 ? 0.1 : -0.08), 0)
    bag.add(shoe)
  }
  car.group.add(bag)
  group.add(car.group)
  const crowd = outingPeople(group, null), guide = crowd.add({ style: 3, face: 4, serial: 5, x: guideAt.x, y: ground(guideAt.x, guideAt.z), z: guideAt.z, yaw: 0.4, pose: 'chat', dress: (body) => dressGuide(body) })
  scene.add(group)
  return { group, crowd, guide }
}
