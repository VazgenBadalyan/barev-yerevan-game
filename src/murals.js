// Hangs the painted walls on their houses, see muralPlan.js. A picture is only painted
// when the player comes near, a few thousandths of a second in each frame, and it goes
// again when the player is far away.
import * as T from 'three'
import { phone, renderer, scene, std } from './engine.js'
import { onRegion } from './cityStream.js'
import { painting } from './muralArt.js'
import { murals } from './muralPlan.js'
import { paintedRoad } from './muralRoad.js'
import { ahead, choose, lineFrame, muralHere, roadShape, wallFrame, wallShape } from './muralShape.js'
import { evening } from './squareShow.js'

const slice = 3.5 // milliseconds in a frame

// Painted plaster in the light of living/materials.js, so that it gets dark with the wall.
function paintedWall(map, tint = 0xffffff) {
  const m = std(tint, { map, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  m.customProgramCacheKey = () => 'mural'
  m.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader = 'varying float above;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n above=position.y;')
    s.fragmentShader =
      'uniform float dusk; varying float above;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        diffuseColor.rgb*=1.-.5*dusk;
        totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(1.6,1.2,.8)*(.11+.15*exp(-abs(above-2.9)*.32));`,
      )
  }
  return m
}

class Mural {
  constructor(plan) {
    this.plan = plan
    const { position, normal, uv, index } = plan.ground ? roadShape(plan.ground) : wallShape(plan)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    g.setIndex(index)
    this.mesh = new T.Mesh(g)
    this.mesh.name = 'mural ' + plan.key
    this.mesh.receiveShadow = true
    if (plan.ground) this.lay(plan.ground)
    else this.hang(plan)
    this.mesh.visible = false
    this.mesh.updateMatrix()
    this.mesh.matrixAutoUpdate = false
    scene.add(this.mesh)
    this.material = null
    this.work = null
  }
  // z of the mesh looks out of the wall.
  hang({ wall, line, from, to }) {
    const f = line ? lineFrame(...line) : wallFrame(...wall),
      middle = (from + to) / 2
    this.mesh.position.set(f.x - f.dz * ahead, f.y, f.z + f.dx * ahead)
    this.mesh.rotation.y = -Math.atan2(f.dz, f.dx)
    this.x = f.x + f.dx * middle
    this.z = f.z + f.dz * middle
  }
  // On the road: after the white lines, before glass and smoke.
  lay({ x, z }) {
    this.mesh.position.set(x, 0, z)
    this.mesh.renderOrder = -0.5
    this.x = x
    this.z = z
  }
  away(p) {
    return Math.hypot(p.x - this.x, p.z - this.z)
  }
  // Paints on until the time is up. Gives back whether the picture is there.
  step(until) {
    this.work ??= painting(this.plan.key, Math.min(this.plan.side ?? 1024, phone ? 1024 : 2048))
    for (;;) {
      const { done, value } = this.work.next()
      if (done) {
        this.show(value)
        return true
      }
      if (performance.now() >= until) return false
    }
  }
  show(canvas) {
    this.work = null
    const t = new T.CanvasTexture(canvas)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = phone ? 2 : 8
    // The graphics card has it now, the canvas is no longer needed.
    t.onUpdate = () => {
      t.onUpdate = null
      canvas.width = canvas.height = 0
    }
    this.material = this.dress(t)
    this.mesh.material = this.material
    this.mesh.visible = true
  }
  dress(map) {
    return this.plan.ground ? paintedRoad(map, this.plan.ground) : paintedWall(map, this.plan.tint)
  }
  letGo() {
    this.work = null
    if (!this.material) return
    this.material.map.dispose()
    this.material.dispose()
    this.material = null
    this.mesh.visible = false
  }
}

// Gives back what has to run every frame.
export function paintedWalls() {
  const all = []
  onRegion(net => {
    for (const plan of murals) {
      const index = all.findIndex(m => m.plan === plan)
      if (!muralHere(plan, net)) {
        if (index < 0) continue
        const [m] = all.splice(index, 1)
        m.letGo()
        m.mesh.geometry.dispose()
        scene.remove(m.mesh)
      } else if (index < 0) {
        try {
          all.push(new Mural(plan))
        } catch (e) {
          console.error('The mural "' + plan.key + '" is left out:', e)
        }
      }
    }
  })
  // A graphics card that lost everything gets the pictures painted again.
  renderer.domElement.addEventListener('webglcontextrestored', () => all.forEach((m) => m.letGo()))
  return (p) => {
    const { next, best, gone } = choose(all, p)
    for (const m of gone) m.letGo()
    if (next) next.step(performance.now() + (best < 60 ? slice * 2 : slice))
  }
}
