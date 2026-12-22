// Named stops and info cards use the same footprint key as the
// building inspector. Keep the gallery and external URLs out of the game.
import extra from './facadeWalks.json' with { type: 'json' }
import views from './nalbandyanStops.json' with { type: 'json' }
import notes from './nalbandyanNotes.json' with { type: 'json' }

export function streetStudy(key) {
  const row = extra[key] || notes[key],
    view = row?.[2] || views[key]
  if (row && view) return { name: row[0], text: row[1], view }
}
export function streetWalks() {
  return [...Object.keys(notes), ...Object.keys(extra)].map((key) => {
    const {
      name,
      view: [x, z, angle, pitch],
    } = streetStudy(key)
    const pose = { x: x - 6000, z: z + 3000, yaw: (angle * Math.PI) / 180, pitch, visit: true }
    return { ...pose, name, id: parseInt(key, 10), shopFront: true, walk: [pose], guide: 'See the façade' }
  })
}
