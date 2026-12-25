import { Box3, Matrix4, PerspectiveCamera, Vector2, Vector3 } from 'three'
import { CSM } from 'three/addons/csm/CSM.js'
import { addSunShadowHistory } from './sunShadowHistory.js'

const range = 240
const normalSizes = [1536, 1280]
const smoothSizes = [1024, 768]
const updateIntervals = [72, 108]

export class CitySunShadows extends CSM {
  constructor(camera, scene) {
    // Use a fixed lens wide enough for the street camera's widest FOV. Zooming
    // then changes the view without rescaling the shadow maps under the player.
    super({
      camera: new PerspectiveCamera(88, camera.aspect, camera.near, camera.far),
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

  setupMaterial(material) {
    material.defines ??= {}
    Object.assign(material.defines, { USE_CSM: 1, CSM_CASCADES: this.cascades, CSM_FADE: '' })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      addSunShadowHistory(shader)
    }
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

  aspect(value) {
    if (this.camera.aspect === value) return
    this.camera.aspect = value
    this.updateFrustums()
  }

  positionLight(index, light) {
    const { near, far } = this.frustums[index].vertices
    this.bounds.makeEmpty()
    for (const corners of [near, far]) {
      for (const corner of corners) this.bounds.expandByPoint(this.corner.copy(corner).applyMatrix4(this.viewToLight))
    }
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
    const sameAspect = this.camera.aspect === view.aspect
    this.aspect(view.aspect)
    this.eye.setFromMatrixPosition(view.matrixWorld)
    this.forward.setFromMatrixColumn(view.matrixWorld, 2)
    const steady = sameAspect && this.lastView === view && now - this.lastFrame < 200 &&
      this.lastEye.distanceToSquared(this.eye) < 0.0144 && this.lastForward.dot(this.forward) > 0.99985 &&
      this.lastSun.dot(this.lightDirection) > 0.9997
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
      this.positionLight(index, light)
    }
  }

  origin = new Vector3()
  up = new Vector3(0, 1, 0)
  lightToWorld = new Matrix4()
  viewToLight = new Matrix4()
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
