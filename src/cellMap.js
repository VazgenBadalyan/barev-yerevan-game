// A Map from whole numbers to values, for the grids of the street network. Safari
// spends about 80 bytes on every entry of a real Map, and the grids have 120,000. Here
// the keys lie in one typed list, next to a plain list of the values. Nothing is ever
// taken out, only everything at once.
export class CellMap {
  constructor() {
    this.clear()
  }
  clear() {
    this.size = 0
    this.keys = new Float64Array(64).fill(NaN)
    this.values = new Array(64)
  }
  // Where a key lies, or the free place where it would.
  at(key, keys = this.keys) {
    const last = keys.length - 1
    let i = Math.imul(key, 0x9e3779b1) >>> (Math.clz32(last))
    while (keys[i] !== key && keys[i] === keys[i]) i = (i + 1) & last
    return i
  }
  has(key) {
    return this.keys[this.at(key)] === key
  }
  get(key) {
    return this.values[this.at(key)]
  }
  set(key, value) {
    let i = this.at(key)
    if (this.keys[i] !== key) {
      if (++this.size * 3 > this.keys.length * 2) {
        const { keys, values } = this
        this.keys = new Float64Array(keys.length * 2).fill(NaN)
        this.values = new Array(keys.length * 2)
        for (let k = 0; k < keys.length; k++)
          if (keys[k] === keys[k]) {
            const to = this.at(keys[k])
            this.keys[to] = keys[k]
            this.values[to] = values[k]
          }
        i = this.at(key)
      }
      this.keys[i] = key
    }
    this.values[i] = value
    return this
  }
  // Lists grown one by one keep empty places at their end. A copy has none.
  trim() {
    const { keys, values } = this
    for (let k = 0; k < keys.length; k++) if (keys[k] === keys[k]) values[k] = values[k].slice()
  }
  *[Symbol.iterator]() {
    for (let k = 0; k < this.keys.length; k++) if (this.keys[k] === this.keys[k]) yield [this.keys[k], this.values[k]]
  }
}
