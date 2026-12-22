import { Matrix4, Vector2, Vector4 } from 'three'

// A horizontal mirror reverses the camera's right axis. Bound the reflected
// frustum in that coordinate system. Retain the full texture and enough
// margin for ripples and movement between successive 30 Hz updates.
export function reflectionWindow(rim, height) {
  const vp = new Matrix4(),
    point = new Vector4()
  const window = { projectionMatrix: new Matrix4() }
  const scale = new Vector2(1, 1)
  const fallback = (c) => {
    scale.set(1, 1)
    return c
  }
  function fit(camera) {
    const m = camera.projectionMatrix.elements
    if (!camera.isPerspectiveCamera || m[8] !== 0 || m[9] !== 0 || camera.viewport) return fallback(camera)
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    let left = Infinity,
      right = -Infinity,
      bottom = Infinity,
      top = -Infinity
    for (const p of rim) {
      point.set(p.x, height, p.z, 1).applyMatrix4(vp)
      // The near plane intersects the lake. Its edges can span the whole frame.
      if (point.w <= camera.near) return fallback(camera)
      const x = -point.x / point.w,
        y = point.y / point.w
      left = Math.min(left, x)
      right = Math.max(right, x)
      bottom = Math.min(bottom, y)
      top = Math.max(top, y)
    }
    if (right < -1 || left > 1 || bottom > 1 || top < -1) return null
    left = Math.max(left - 0.13, -1)
    right = Math.min(right + 0.13, 1)
    bottom = Math.max(bottom - 0.09, -1)
    top = Math.min(top + 0.09, 1)
    const u = 2 / (right - left),
      v = 2 / (top - bottom)
    scale.set(u, v)
    // Clip-space offset and zoom without modifying the active camera.
    window.matrixWorld = camera.matrixWorld
    window.far = camera.far
    const clipped = window.projectionMatrix.copy(camera.projectionMatrix).elements
    clipped[0] *= u
    clipped[5] *= v
    clipped[8] = (left + right) * u * 0.5
    clipped[9] = (bottom + top) * v * 0.5
    return window
  }
  return { fit, scale }
}
