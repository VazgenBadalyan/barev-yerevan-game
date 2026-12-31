import { plotId } from './plotVisit.js'

// A new region has a new blocks array. Index it lazily. Weak keys keep this
// lookup from retaining the previous neighbourhood after a jump.
const indexes = new WeakMap()
export function buildingParts(net, id) {
  let lookup = indexes.get(net.blocks)
  if (!lookup) {
    lookup = new Map()
    for (const block of net.blocks) {
      const list = lookup.get(block.id)
      if (list) list.push(block)
      else lookup.set(block.id,[block])
    }
    indexes.set(net.blocks, lookup)
  }
  return lookup.get(id) ?? net.cues?.outlines?.filter(q=>q.id===id) ?? []
}
export function buildingPart(net, key, east, south) {
  if (!key) return
  const id = Number(key.split(',', 1)[0])
  return buildingParts(net, id).find(block => plotId(block, east, south) === key)
}

// Rebuild regional indexes only on activation, never while a replacement
// is in flight. The factory must consume the current network synchronously.
export function regionalIndex(net, factory) {
  let key, current
  return () => {
    if (key !== net.blocks) {
      current = factory(net)
      key = net.blocks
    }
    return current
  }
}

export function plateLabels(blocks) {
  const rows = new Set(), numbers = new Set()
  for (const { profile: p } of blocks) {
    if (!p?.number || !p.door) continue
    const street = p.hy || p.en
    if (street) rows.add(street)
    numbers.add(p.number)
  }
  return [[...rows],[...numbers]]
}

// Preserve drawing order for adjoining special frontages. Only the current
// region contributes geometry, even if the plan covers several neighbourhoods.
export function* frontages(net, plans) {
  for (const block of net.cues?.outlines ?? net.blocks) if (plans.has(block.id)) yield block
}
