import { Box3, Frustum, Matrix4, PerspectiveCamera, Vector2, Vector3 } from 'three'
import { CSM } from 'three/addons/csm/CSM.js'
import { addSunShadowHistory } from './sunShadowHistory.js'

const range = 160
const normalSizes = [1536, 1280]
const smoothSizes = [1024, 768]
const updateIntervals = [72, 108]
// For walking, for driving fast, and for the few wider views. A wider lens draws
// more of the city into the maps, so take the smallest that holds the picture.
const lenses = [64, 76, 90]
// Metres around the view that the near map still holds while the camera turns slowly.
const turnRoom = 8
// The far map covers a little more than the picture, so it lasts while people move.
const spare = 1.1

export class CitySunShadows extends CSM {
  constructor(camera, scene) {
    // Use a fixed lens a little wider than the street camera's. Zooming then
    // changes the view without rescaling the shadow maps under the player.
    super({
      camera: new PerspectiveCamera(lenses[0], camera.aspect, camera.near, camera.far),
      parent: scene,
      cascades: 2,
      maxFar: range,
      mode: 'custom',
      customSplitsCallback: (_count, _near, far, splits) => splits.push(44 / far, 1),
      shadowBias: -0.000025,
      lightDirection: new Vector3(-0.3, -0.85, -0.42).normalize(),
    })
    this.fade = true
    this.updateFrustums()
    this.history = this.lights.map(() => ({ target: null, matrix: new Matrix4(), lastCapture: -Infinity }))
    this.previousMaps = this.lights.map(() => null)
    this.blends = this.lights.map(() => 1)
    this.setMapSizes(false)
    // The near map is drawn on every step. Leave out what cannot shade anything in view.
    this.lights[0].shadow.getFrustum = () => this.casters
    // The split distances are fixed. Every shader can use the same uniforms
    // without a registry that keeps streamed materials and their textures alive.
    this.uniforms = {
      CSM_cascades: { value: this.breaks.map((end, index) => new Vector2(this.breaks[index - 1] ?? 0, end)) },
      cameraNear: { value: this.camera.near },
      shadowFar: { value: range },
      cityPreviousShadowMap: { value: this.previousMaps },
      cityPreviousShadowMatrix: { value: this.history.map(({ matrix }) => matrix) },
      cityShadowBlend: { value: this.blends },
    }
  }

  shade(shader) {
    Object.assign(shader.uniforms, this.uniforms)
    addSunShadowHistory(shader, this.cascades)
  }

  setMapSizes(smooth) {
    const sizes = smooth ? smoothSizes : normalSizes
    for (const [index, { shadow }] of this.lights.entries()) {
      const side = sizes[index]
      if (shadow.mapSize.x === side) continue
      shadow.map?.dispose()
      shadow.map = null
      const prior = this.history[index]
      prior.target?.dispose()
      prior.target = null
      prior.lastCapture = -Infinity
      this.previousMaps[index] = null
      this.blends[index] = 1
      shadow.mapSize.set(side, side)
    }
  }

  // Whether the maps still have the shape this view needs.
  fits({ aspect, fov }) {
    const { camera } = this
    // Come back from a wide lens a little later, so it never flickers between two.
    const lens = lenses.find((angle) => fov <= angle - (angle < camera.fov ? 4 : 0)) ?? lenses.at(-1)
    if (camera.aspect === aspect && camera.fov === lens) return true
    Object.assign(camera, { aspect, fov: lens })
    this.updateFrustums()
    return false
  }

  updateFrustums() {
    super.updateFrustums()
    const { camera } = this.lights.at(-1).shadow
    for (const side of ['left', 'right', 'top', 'bottom']) camera[side] *= spare
    camera.updateProjectionMatrix()
  }

  // Whether the map drawn earlier still holds everything this view shows of it.
  covers(index, view) {
    const { position, shadow } = this.lights[index]
    this.viewToMap.copy(this.lightToWorld).setPosition(position).invert().multiply(view.matrixWorld)
    const { near, far } = this.frustums[index].vertices
    return [near, far].every((corners) => corners.every((corner) => {
      const { x, y } = this.corner.copy(corner).applyMatrix4(this.viewToMap)
      return Math.max(Math.abs(x), Math.abs(y)) <= shadow.camera.right
    }))
  }

  positionLight(index, light, view) {
    const { near, far } = this.frustums[index].vertices
    this.bounds.makeEmpty()
    for (const corners of [near, far]) {
      for (const corner of corners) this.bounds.expandByPoint(this.corner.copy(corner).applyMatrix4(this.viewToLight))
    }
    if (index === 0) this.findCasters(view)
    this.bounds.getCenter(light.position)
    // Keep a continuous light space origin. Snapping a rotating grid can
    // move a shadow edge backwards even when the sun only moves forward.
    light.position.z = this.bounds.max.z + this.lightMargin
    light.position.applyMatrix4(this.lightToWorld)
    light.updateMatrixWorld()
    this.updateDirection(light)
  }

  updateDirection(light) {
    light.target.position.copy(light.position).add(this.lightDirection)
    // onBeforeRender runs after the renderer has updated the scene graph.
    light.target.updateMatrixWorld()
  }

  prepare(view, now, intensity) {
    const fitting = this.fits(view)
    this.eye.setFromMatrixPosition(view.matrixWorld)
    this.forward.setFromMatrixColumn(view.matrixWorld, 2)
    const lasting = fitting && this.lastView === view && now - this.lastFrame < 200 &&
      this.lastSun.dot(this.lightDirection) > 0.9997
    // A walking step moves the eye only a few centimetres per picture. That already counts
    // as moving, or people walk through their own old shadow and their clothes flicker.
    const still = this.lastEye.distanceToSquared(this.eye) < 1e-6 && this.lastForward.dot(this.forward) > 0.99985
    this.lastFrame = now
    this.lastView = view
    this.lastEye.copy(this.eye)
    this.lastForward.copy(this.forward)
    this.lastSun.copy(this.lightDirection)
    this.lightToWorld.lookAt(this.origin, this.lightDirection, this.up)
    this.viewToLight.copy(this.lightToWorld).invert().multiply(view.matrixWorld)

    for (const [index, light] of this.lights.entries()) {
      const { shadow } = light
      const history = this.history[index]
      const age = now - history.lastCapture
      const interval = updateIntervals[index]
      // Shadows at the player's feet follow every step. The distant ones cost the
      // most and hardly change, so they are drawn again only now and then.
      const steady = lasting && (index === 0 ? still : this.covers(index, view))
      const capture = intensity > 0 && (!shadow.map || !steady || age >= interval)
      shadow.intensity = intensity
      shadow.needsUpdate = capture
      if (!capture) {
        this.blends[index] = steady && this.previousMaps[index] ? Math.min(1, age / interval) : 1
        this.updateDirection(light)
        continue
      }

      if (steady && shadow.map) {
        // Render into the spare target while the previous map remains available
        // to the shader. The maps are reused at the next update.
        const previous = shadow.map
        shadow.map = history.target
        history.target = previous
        history.matrix.copy(shadow.matrix)
        this.previousMaps[index] = previous.texture
        this.blends[index] = 0
      } else {
        this.previousMaps[index] = null
        this.blends[index] = 1
      }
      history.lastCapture = now
      this.positionLight(index, light, view)
    }
  }

  // The map is a square that holds the view from any side, so much of it is out of sight.
  // Seen from the sun, only what stands over the view itself throws a shadow into it.
  findCasters(view) {
    const [across, along, sun] = this.axes
    sun.setFromMatrixColumn(this.lightToWorld, 2)
    // A box that turns with the view holds it closely.
    across.setFromMatrixColumn(view.matrixWorld, 0).addScaledVector(sun, -across.dot(sun))
    if (across.lengthSq() < 0.01) across.setFromMatrixColumn(this.lightToWorld, 0)
    across.normalize()
    along.crossVectors(sun, across)
    const { near, far } = this.frustums[0].vertices
    for (const [i, axis] of this.axes.entries()) {
      let low = Infinity, high = -Infinity
      for (const corners of [near, far])
        for (const corner of corners) {
          const at = this.corner.copy(corner).applyMatrix4(view.matrixWorld).dot(axis)
          low = Math.min(low, at)
          high = Math.max(high, at)
        }
      const [under, over] = this.casters.planes.slice(i * 2, i * 2 + 2)
      under.normal.copy(axis)
      under.constant = turnRoom - low
      over.normal.copy(axis).negate()
      over.constant = high + (axis === sun ? this.lightMargin : turnRoom)
    }
  }

  casters = new Frustum()
  axes = [new Vector3(), new Vector3(), new Vector3()]
  origin = new Vector3()
  up = new Vector3(0, 1, 0)
  lightToWorld = new Matrix4()
  viewToLight = new Matrix4()
  viewToMap = new Matrix4()
  bounds = new Box3()
  corner = new Vector3()
  eye = new Vector3()
  forward = new Vector3()
  lastEye = new Vector3()
  lastForward = new Vector3()
  lastSun = new Vector3()
  lastView = null
  lastFrame = -Infinity
}
