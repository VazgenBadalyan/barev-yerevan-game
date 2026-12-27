import { BoxGeometry, Color, CylinderGeometry, InstancedMesh, Object3D, PlaneGeometry } from 'three'

// The pole is wider than the board. End it inside the lower rim to keep
// it from cutting through the lettering on either side.
const boardY = 3.17
const board = new BoxGeometry(2.5, 0.54, 0.09)
const poleHeight = boardY - board.parameters.height / 2 + 0.01
const pole = new CylinderGeometry(0.055, 0.055, poleHeight, 12)
const face = new PlaneGeometry(2.41, 0.47)
const steel = new Color(0x374048), frame = new Color(0x253841)

export function streetBoards(plain, makeLabel, elevation) {
  const labels = new Map()
  const pose = new Object3D()
  function place(batch, i, x, y, z, angle, colour) {
    pose.position.set(x, y, z)
    pose.rotation.y = angle
    pose.updateMatrix()
    batch.setMatrixAt(i, pose.matrix)
    if (colour) batch.setColorAt(i, colour)
  }
  return (group, rows) => {
    if (!rows?.length) return
    function batch(geometry, material, count) {
      const mesh = new InstancedMesh(geometry, material, count)
      mesh.castShadow = geometry !== face
      mesh.receiveShadow = true
      group.add(mesh)
      return mesh
    }
    const poles = batch(pole, plain, rows.length)
    const boards = batch(board, plain, rows.length)
    const names = new Map()
    for (const [i, [en, hy, x, z, a]] of rows.entries()) {
      const y = elevation(x, z)
      place(poles, i, x, y + poleHeight / 2, z, 0, steel)
      place(boards, i, x, y + boardY, z, a, frame)
      const name = hy || en
      if (!names.has(name)) names.set(name, [])
      names.get(name).push([x, y + boardY, z, a])
    }
    for (const [name, positions] of names) {
      let label = labels.get(name)
      if (!label) {
        label = { material: makeLabel(name), users: 0 }
        labels.set(name, label)
      }
      label.users++
      const letters = batch(face, label.material, 2 * positions.length)
      let i = 0
      for (const [x, y, z, a] of positions) {
        const dx = Math.sin(a) * 0.052, dz = Math.cos(a) * 0.052
        place(letters, i++, x - dx, y, z - dz, a + Math.PI)
        place(letters, i++, x + dx, y, z + dz, a)
      }
      // Only the names are needed when the tile goes away.
      positions.length = 0
    }
    return () => {
      for (const name of names.keys()) {
        const label = labels.get(name)
        if (--label.users) continue
        label.material.map.dispose()
        label.material.dispose()
        labels.delete(name)
      }
      names.clear()
    }
  }
}
