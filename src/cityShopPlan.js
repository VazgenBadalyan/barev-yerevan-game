import { frame } from './sites.js'
export const storeId = 33073774
// Local zero is the door on the long survey edge. +Z points to Nar-Dos.
const origin = frame(-5551.7, 4999.35, -0.299).world(16.2, 0)
export const storeFrame = frame(origin.x, origin.z, -0.299)
const half = 12.2,
  door = 1.9,
  length = 12.6
export const shopSize = { half, door, length }
export const shopSteps = { rise: 0.145, count: 5, depth: 2.41, run: 0.344 }
export const shopLevel = shopSteps.rise * shopSteps.count
const at = (x, z, pitch) => ({ ...storeFrame.world(x, z), yaw: storeFrame.angle, pitch, visit: true })
export const storeLook = at(0, 10.35, 0.082)
export const shopVisit = {
  id: storeId,
  name: 'Yerevan City',
  hy: 'Երևան Սիթի',
  aliases: ['Nar-Dos 75', 'Supermarket', 'Groceries', 'Երևան Սիթի 75'],
  ...storeLook,
  lookout: storeLook,
  walk: [storeLook, at(0, -1.35, -0.061)],
  tour: 'Walk into the shop',
  guide: 'Up the steps · E to fill your basket',
}
export function storeFootprint(pts) {
  // Keep the three outside walls intact. Recess the street edge around the shop.
  return [
    ...pts.slice(0, 2),
    ...[
      [-door, 0],
      [-door, -0.4],
      [-half, -0.4],
      [-half, -length],
      [half, -length],
      [half, -0.4],
      [door, -0.4],
      [door, 0],
    ].map(([x, z]) => storeFrame.world(x, z)),
    ...pts.slice(2),
  ]
}
export const nearStore = (x, z) => Math.abs(x - origin.x) < 19 && Math.abs(z - origin.z) < 18
export function shopGround(x, z) {
  if (!nearStore(x, z)) return
  const p = storeFrame.local(x, z)
  if (p.z <= 0 && p.z >= -length && Math.abs(p.x) <= half) return shopLevel
  const { rise, count, depth, run } = shopSteps
  if (p.z > 0 && p.z < depth && Math.abs(p.x) < 3.79)
    return Math.min(count, 1 + Math.floor((depth - p.z) / run)) * rise
}
const wall = (x, z, w, d, h = 1.3) => ({ x, z, w: w / 2, d: d / 2, y: 0, top: shopLevel + h })
export const groceries = [
  { x: -3.05, z: -3.9, name: 'Apricots', hy: 'ԾԻՐԱՆ', price: 450, seconds: 19 },
  { x: 3.05, z: -3.9, name: 'Pomegranates', hy: 'ՆՈՒՌ', price: 550, seconds: 24 },
  { x: -7.25, z: -7.3, name: 'Lavash', hy: 'ԼԱՎԱՇ', price: 300, seconds: 12 },
  { x: 7.25, z: -7.3, name: 'Gata', hy: 'ԳԱԹԱ', price: 400, seconds: 16 },
]
export const till = { x: 0, z: -9.85 }
export const cashier = { x: 0.42, z: till.z - 1.18 }
export const shopWalls = [
  { ...wall(0, 0, 3.87, 0.226, 2.92), carsOnly: true },
  wall(0, till.z, 3.48, 1.166, 1.013),
  wall(cashier.x, cashier.z, 1.12, 1.066, 1.843),
  ...groceries.map((q) => wall(q.x, q.z, 1.646, 2.506, 1.071)),
  ...[-1, 1].flatMap((s) => [
    wall(s * 11.67, -6.32, 1.21, 11.88, 2.51),
    wall(s * 7.17, -12, 9.6, 1.22, 2.206),
  ]),
]
export function storePoint(p) {
  if (!nearStore(p.x, p.z)) return null
  const { x, z } = storeFrame.local(p.x, p.z)
  if (z > 0 || z < -length || Math.abs(x) >= half) return null
  return { x, z }
}
export function shoppingBasket() {
  const items = new Set()
  const sum = (key) => [...items].reduce((n, q) => n + q[key], 0)
  function target(p) {
    const local = storePoint(p)
    if (!local) return null
    const distance = (q) => Math.hypot(q.x - local.x, q.z - local.z)
    if (distance(till) < 2.426) return till
    // The middle of the fruit aisle is within reach of both stands.
    // Prefer the left basket on the centre line, even with floating point drift.
    const fruit = groceries[local.x > 0.025 ? 1 : 0]
    if (distance(fruit) < 3.23) return fruit
    return groceries.find((q) => distance(q) < 2.807) || null
  }
  function hint(p) {
    const q = target(p)
    if (!q) return ''
    if (q === till)
      return items.size
        ? 'Pay ֏' + sum('price') + ' · ' + items.size + (items.size === 1 ? ' item' : ' items')
        : 'Ask about groceries'
    return (items.has(q) ? 'Put back ' : 'Take ') + q.name + ' · ֏' + q.price
  }
  function act(p, cash) {
    const q = target(p)
    if (!q) return null
    if (q !== till) {
      const remove = items.delete(q)
      if (!remove) items.add(q)
      return {
        text: items.size ? 'Basket · ' + sum('price') + ' ֏   /   Pay at the red till' : 'Basket empty',
      }
    }
    if (!items.size) return { text: 'Fruit by the entrance · Lavash and gata in the side aisles' }
    const price = sum('price')
    if (price > cash) return { text: 'Short by ' + (price - cash) + ' ֏ · E by an item to put it back' }
    const boost = sum('seconds')
    items.clear()
    return { text: 'Շնորհակալություն  ·  ' + boost + ' s sprint boost', price, boost }
  }
  return {
    hint,
    act,
    clear: () => items.clear(),
    get size() {
      return items.size
    },
    get total() {
      return sum('price')
    },
  }
}
