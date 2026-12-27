// The shape table is shared by all squares. It stores the names of fields
// once per façade style. A split OSM way keeps a separate row per part.
export function finishProfile(profile, detail, layouts, id) {
  if (detail.profile) Object.assign(profile, detail.profile)
  const row = detail.facade
  if (!row) return
  const [name, keys, missing] = layouts[row[0]]
  const face = { id }
  for (let i = 0; i < keys.length; ++i) face[keys[i]] = row[i + 1]
  for (const field of missing) face[field] = undefined
  profile[name] = face
}
