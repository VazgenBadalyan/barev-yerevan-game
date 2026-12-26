import { Material, MeshStandardMaterial } from 'three'

// The city's light belongs to every standard material, whichever way it joins the
// scene: inside a group, as a copy, or in exchange for another one. So it is added
// to the kind of material and not to the ones somebody remembers to register.
// A material's own shader edits come first and keep working as before.
export function lightEveryMaterial(edit, name, kind = MeshStandardMaterial) {
  const plain = Material.prototype.onBeforeCompile
  const edits = new WeakMap(),
    keys = new WeakMap(),
    lit = new WeakMap(),
    own = new WeakMap(),
    done = new WeakSet()
  function withLight(custom) {
    if (!lit.has(custom)) {
      const both = function (shader, renderer) {
        custom.call(this, shader, renderer)
        // Some materials call the edits of the one they were copied from, which
        // brings the light along already. It must go into a shader only once.
        if (done.has(shader)) return
        done.add(shader)
        edit(shader)
      }
      lit.set(custom, both)
      own.set(both, custom)
    }
    return lit.get(custom)
  }
  Object.defineProperties(kind.prototype, {
    onBeforeCompile: {
      configurable: true,
      get() {
        return withLight(edits.get(this) ?? plain)
      },
      set(custom) {
        edits.set(this, own.get(custom) ?? custom)
      },
    },
    customProgramCacheKey: {
      configurable: true,
      get() {
        const key = keys.get(this),
          text = edits.get(this) ?? plain
        return function () {
          return (key ? key.call(this) : text.toString()) + '|' + name
        }
      },
      set(key) {
        keys.set(this, key)
      },
    },
  })
}
