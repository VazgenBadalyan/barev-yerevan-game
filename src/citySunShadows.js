import { Box3, Matrix4, PerspectiveCamera, Vector2, Vector3 } from 'three'
import { CSM } from 'three/addons/csm/CSM.js'

const range = 240
const normalSizes = [1536, 1280]
const smoothSizes = [1024, 768]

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
    this.setMapSizes(false)
    // The split distances are fixed. Every shader can use the same uniforms
    // without a registry that keeps streamed materials and their textures alive.
    this.uniforms = {
      CSM_cascades: { value: this.breaks.map((end, index) => new Vector2(this.breaks[index - 1] ?? 0, end)) },
      cameraNear: { value: this.camera.near },
      shadowFar: { value: range },
    }
  }

  setupMaterial(material) {
    material.defines ??= {}
    Object.assign(material.defines, { USE_CSM: 1, CSM_CASCADES: this.cascades, CSM_FADE: '' })
    material.onBeforeCompile = (shader) => Object.assign(shader.uniforms, this.uniforms)
  }

  setMapSizes(smooth) {
    const sizes = smooth ? smoothSizes : normalSizes
    for (const [index, { shadow }] of this.lights.entries()) {
      const side = sizes[index]
      if (shadow.mapSize.x === side) continue
      shadow.map?.dispose()
      shadow.map = null
      shadow.mapSize.set(side, side)
    }
  }

  aspect(value) {
    if (this.camera.aspect === value) return
    this.camera.aspect = value
    this.updateFrustums()
  }

  update(view) {
    this.aspect(view.aspect)
    this.lightToWorld.lookAt(this.origin, this.lightDirection, this.up)
    this.viewToLight.copy(this.lightToWorld).invert().multiply(view.matrixWorld)

    for (const [index, light] of this.lights.entries()) {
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
      light.target.position.copy(light.position).add(this.lightDirection)
      // onBeforeRender runs after the renderer has updated the scene graph.
      // The shadow pass and the light shader both need these transforms now.
      light.updateMatrixWorld()
      light.target.updateMatrixWorld()
    }
  }

  origin = new Vector3()
  up = new Vector3(0, 1, 0)
  lightToWorld = new Matrix4()
  viewToLight = new Matrix4()
  bounds = new Box3()
  corner = new Vector3()
}
