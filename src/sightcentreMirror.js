// The water of the pool shows houses, columns, lanterns and people. Window bars
// and the curls of a lantern only cost time there: the ripples swallow them.
const fine = []
// Each entry simplifies something and returns how to undo it.
export function plainInWater(simplify) {
  fine.push(simplify)
}
export function inWater(draw) {
  const undo = fine.map((simplify) => simplify())
  try {
    draw()
  } finally {
    for (const back of undo) back()
  }
}
