import { Box3, Frustum, Matrix4, Vector3 } from 'three'

// Whole bounds including buildings that cross a sector edge and the crowns
// of the trees. Compute these once, when writing the compressed sectors.
export function vistaBounds(x, base, z, positions, forest) {
  const bounds = new Box3(), point = new Vector3()
  for (let i = 0; i < positions.length; i += 4) {
    bounds.expandByPoint(point.set(x + positions[i] / 10, base + positions[i+1] / 10, z + positions[i+2] / 10))
  }
  for (let i = 0; i < forest.length; i += 7) {
    const h = forest[i+2] / 100
    point.set(x + forest[i] / 100, base + forest[i+6] / 100, z + forest[i+1] / 100)
    bounds.expandByPoint(point)
    point.y += h
    bounds.expandByPoint(point)
  }
  bounds.expandByScalar(12)
  return [...bounds.min.toArray().map(Math.floor), ...bounds.max.toArray().map(Math.ceil)]
}

// Look beyond the frame to cover turns. Also keep the player surrounded
// and fetch off-screen buildings that can cast a shadow into the scene.
// Once fetched, sectors stay in the normal distance cache on a U-turn.
export function vistaLens() {
  const view = new Frustum(), shade = new Frustum(), matrix = new Matrix4()
  let sunny = false
  return {
    look(camera, light) {
      camera.updateMatrixWorld()
      matrix.copy(camera.projectionMatrix)
      matrix.elements[0] *= .67
      matrix.elements[5] *= .67
      view.setFromProjectionMatrix(matrix.multiply(camera.matrixWorldInverse))
      sunny = !!light?.userData.dir
      if (sunny) {
        const sun = light.shadow.camera
        shade.setFromProjectionMatrix(matrix.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse))
      }
    },
    wanted(box, distance) {
      return distance < 450 || view.intersectsBox(box) || (sunny && shade.intersectsBox(box))
    },
  }
}
