import { Matrix4, Vector3 } from 'three'

// Solve the five handholds in dance-floor coordinates, even when the line
// bends or the dancers dip at slightly different times. Each arm solver
// expects the target in the bind pose of its own chest.
export function linkKochari(dancers) {
  const line = dancers.filter(d => !d.drum).sort((a, b) => a.x - b.x)
  const point = new Vector3()
  for (const d of line) d.fromFloor = new Matrix4()
  function grip(d, reach, x, y, z) {
    point.set(x, y, z).applyMatrix4(d.fromFloor)
    reach(point.x, point.y + .35, point.z - .024)
  }
  return () => {
    for (const d of line) {
      const chest = d.rig.bones.Chest
      chest.updateWorldMatrix(true, false)
      d.fromFloor.copy(chest.matrixWorld).invert().multiply(d.rig.group.parent.matrixWorld)
    }
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i]
      const p = a.rig.group.position, q = b.rig.group.position
      const x = (p.x + q.x) / 2
      const z = (p.z + q.z) / 2 + .139
      const y = (a.height + b.height) / 2
      // Let one palm rest on the other without collapsing both hands together.
      grip(a, a.left, x - .011, y + .014, z)
      grip(b, b.right, x + .011, y - .014, z)
    }
  }
}
