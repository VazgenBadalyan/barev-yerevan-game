// PersonBody draws the loose hair of somebody with a surface of its own, see there.
// What prepares the city ahead of time only sees the material of a thing. This is the
// same body once more, wearing the surface of its hair.
export const hairOf = (q) => {
  const strands = q.material?.userData?.strands
  return strands ? Object.create(q, { material: { value: strands }, children: { value: [] } }) : null
}
