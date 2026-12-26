import { Color } from 'three'

const skyDay = new Color(0xb9d4f0)
const skyGolden = new Color(0xa9c8fa)
const skyNight = new Color(0xaebee3)
const groundDay = new Color(0xecc6ae)
const groundSunlit = new Color(0xf7d4af)
const groundGolden = new Color(0xffbc84)
const groundNight = new Color(0xb1a4ad)
const snowDay = new Color(0xd2e0ec)
const snowGolden = new Color(0xf9dbc2)
const snowNight = new Color(0x91a0b8)
const neutral = new Color(1, 1, 1)
const goldReflection = new Color(1.15, 0.98, 0.77)
const nightReflection = new Color(0.83, 0.91, 1.04)
const winterReflection = new Color(0.95, 1.01, 1.08)

export class CityBounceLight {
  #snow = new Color()
  #winterTint = new Color()
  #reflections = new Color(1, 1, 1)
  #tint = { value: neutral }
  #passes = 0

  update(hemisphere, golden, night, snow, clearDay = 0) {
    hemisphere.color.copy(skyDay).lerp(skyGolden, golden).lerp(skyNight, night)
    hemisphere.groundColor.copy(groundDay).lerp(groundGolden, golden).lerp(groundNight, night)
    if (snow > 0) {
      this.#snow.copy(snowDay).lerp(snowGolden, golden).lerp(snowNight, night)
      hemisphere.groundColor.lerp(this.#snow, snow)
    }
    hemisphere.groundColor.lerp(groundSunlit, clearDay * (1 - snow))
    hemisphere.intensity = 1.42 - 0.18 * golden - 0.05 * night + 0.19 * snow + 0.13 * clearDay

    // Keep the reflection texture and tint the existing specular light.
    this.#winterTint.copy(neutral).lerp(winterReflection, snow)
    this.#reflections.copy(neutral).lerp(goldReflection, golden).lerp(nightReflection, night).multiply(this.#winterTint)
  }

  begin() {
    this.#passes++
    this.#tint.value = this.#reflections
  }

  end() {
    if (--this.#passes === 0) this.#tint.value = neutral
  }

  shadeReflections(shader) {
    shader.uniforms.cityReflectionTint = this.#tint
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 cityReflectionTint;')
      .replace('#include <lights_fragment_maps>', `
        #include <lights_fragment_maps>
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          radiance *= cityReflectionTint;
          clearcoatRadiance *= cityReflectionTint;
        #endif
      `)
  }
}
