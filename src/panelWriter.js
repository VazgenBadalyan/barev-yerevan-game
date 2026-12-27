// Temporary space used while one streamed tile is being built. Positions
// stay double precision until panelIndex has classified the narrow strips.
// The final geometry always owns its arrays, even if the tile is evicted.
export class PanelWriter {
  constructor(capacity = 4096) {
    this.count = 0
    this.grow(capacity)
  }
  grow(capacity) {
    this.capacity = capacity
    for (const [name, stride] of [
      ['pos', 3],
      ['colors', 3],
      ['tex', 2],
      ['ids', 1],
    ]) {
      const array = name === 'pos' ? new Float64Array(stride * capacity) : new Float32Array(stride * capacity)
      if (this[name]) array.set(this[name])
      this[name] = array
    }
  }
  vertex(frame, x, y, z, kind, color, shade, u, v) {
    if (this.count === this.capacity) this.grow(this.capacity * 2)
    const n = this.count++,
      i = n * 3
    this.pos[i] = frame.X + x * frame.cos + z * frame.sin
    this.pos[i + 1] = y
    this.pos[i + 2] = frame.Z - x * frame.sin + z * frame.cos
    this.colors[i] = color.r * shade
    this.colors[i + 1] = color.g * shade
    this.colors[i + 2] = color.b * shade
    this.ids[n] = kind
    this.tex[n * 2] = u ?? (x + z + frame.x * 0.74 + frame.z * 0.34) / 6.9
    this.tex[n * 2 + 1] = v ?? y / 6.1
  }
  rectangle(frame, l, r, lo, hi, z, kind, color, shade, repeat, high = kind) {
    const tile = kind >= 22,
      atlas = kind >= 2
    const u0 = tile ? l / 4.8 : atlas ? 0.004 : undefined,
      u1 = tile ? r / 4.8 : atlas ? repeat - 0.004 : undefined
    const v0 = tile ? lo / 4.8 : atlas ? 0.006 : undefined,
      v1 = tile ? hi / 4.8 : atlas ? 0.994 : undefined
    this.vertex(frame, l, lo, z, kind, color, 1, u0, v0)
    this.vertex(frame, r, lo, z, kind, color, 1, u1, v0)
    this.vertex(frame, r, hi, z, high, color, shade, u1, v1)
    this.vertex(frame, l, hi, z, high, color, shade, u0, v1)
  }
}
let spare
export function acquireWriter() {
  const storage = spare ?? new PanelWriter()
  spare = undefined
  return storage
}
export function releaseWriter(storage) {
  storage.count = 0
  // Avoid retaining a very large one-off landmark in the pool.
  if (storage.capacity <= 262144) spare = storage
}
