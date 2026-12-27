// The first drawing of a material takes long, for that is when the graphics card
// gets its program and its pictures. A square full of new things, or the first
// look into a mirror, held the game up for half a second. So behind the title
// everything may come at once, and after that a few new materials per picture:
// first what can be seen, then something hidden, before it comes around a corner.
// Most materials share a program with others and cost little. How many programs
// were really new is known after the picture, the time is not: the card works on
// them later and the game only waits for it at some other place.
const most = 8

export class Welcome {
  // "program" tells which program a material was drawn with, "room" how many new
  // materials the first picture may have.
  constructor(program, room = 4) {
    this.program = program
    this.known = new WeakSet()
    this.used = new WeakSet()
    this.fresh = [] // new materials in this picture
    this.room = room
    this.all = false
  }
  // Around each picture.
  begin(all) {
    this.all = all
    this.fresh.length = 0
  }
  end() {
    let news = 0
    for (const m of this.fresh) {
      const p = this.program(m)
      if (!p || this.used.has(p)) continue
      this.used.add(p)
      news++
    }
    this.room = news ? 1 : Math.min(most, this.room * 2 || 1)
  }
  // May it be drawn now? "must" is for things close by, "hidden" for those that
  // nobody sees and that only need to be drawn once.
  ask(material, must, hidden) {
    const m = Array.isArray(material) ? material[0] : material
    if (this.known.has(m)) return !hidden
    const n = this.fresh.length
    if (!must && !this.all && (hidden ? n > 1 || this.room < most : n >= this.room)) return false
    this.known.add(m)
    this.fresh.push(m)
    return true
  }
}
