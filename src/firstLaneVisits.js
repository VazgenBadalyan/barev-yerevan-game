import paths from './firstLanePaths.json' with { type: 'json' }

// Saved approaches start at a roadside footway. Some houses share a
// courtyard, others are best viewed across the lane from the opposite kerb.
export function laneVisit(id) {
  const path = paths[id]
  if (!path) return
  const [yaw, pitch, ...points] = path
  const walk = points.map(([x, z]) => ({ x: x - 6000, z: z + 3000 }))
  const end = walk.at(-1)
  Object.assign(end, { yaw, pitch, visit: true })
  return { id, ...end, curb: walk[0], walk }
}
export const laneStops = [
  [168365220, 'First lane north', '20/14'],
  [991084179, 'West fork', '52/2'],
  [464776534, 'Villa bend', '60/5'],
  [991084224, 'Lower bend', '72'],
  [478895637, 'First lane south', '74'],
].map(([id, name, number]) => ({
  ...laneVisit(id),
  name,
  hy: 'Պռոշյան 1-ին նրբանցք ' + number,
  aliases: ['Proshyan 1st lane ' + number],
}))
