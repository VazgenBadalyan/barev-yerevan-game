// During expansion some rings were rotated, clipped or split. Resolve only
// exact URLs published by the pilot. Never guess a wing from a building ID
// when the old ring's first corner does not uniquely identify it.
export function plotKeys(before, after) {
  const key = ([id,, p]) => [id, p[0], p[1]].join(',')
  const current = new Set(after.map(key))
  const old = Map.groupBy(before, b => b[0])
  const parts = Map.groupBy(after, b => b[0])
  const aliases = {}
  for (const block of before) {
    const from = key(block)
    if (current.has(from)) continue
    const [id,, [x,z]] = block
    let choices = parts.get(id) ?? []
    if (choices.length > 1 || old.get(id).length > 1)
      choices = choices.filter(([,, ring]) => ring.some((u,i) => !(i%2) && u === x && ring[i+1] === z))
    if (choices.length === 1) aliases[from] = key(choices[0])
  }
  return aliases
}
