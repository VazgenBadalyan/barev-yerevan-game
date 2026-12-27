// Before a type is asked, housefronts.js has drawn the wall as one plain panel
// and a darker foot. When both are still the last thing drawn they are taken
// back, so that a type can use a surface of its own at no extra cost.
export function takeBack({ b, f, top }) {
  const o = b.writer
  if (!o || o.count < 8) return false
  const i = (o.count - 8) * 3,
    [x, z] = f.point(-f.width / 2, 0)
  if (Math.abs(o.pos[i] - x) > 1e-6 || Math.abs(o.pos[i + 2] - z) > 1e-6 || o.pos[i + 7] !== top) return false
  o.count -= 8
  return true
}
