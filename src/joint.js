import { Bone } from 'three'

// Somebody has 22 joints, and a joint is never drawn. The library still walks through
// all of them for every picture and every shadow, which with a hundred people is half
// of the walk, unless they are hidden. So a joint is hidden until it carries something
// to draw, a head of hair, a bag or a cup. Then it shows itself and those above it.
// Where a joint stands is worked out either way.
export class Joint extends Bone {
  constructor() {
    super()
    this.visible = false
  }
  add(...parts) {
    super.add(...parts)
    if (parts.some((part) => !(part instanceof Joint) || part.visible))
      for (let j = this; j instanceof Joint && !j.visible; j = j.parent) j.visible = true
    return this
  }
}
