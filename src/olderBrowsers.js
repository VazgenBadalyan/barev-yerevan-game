// iPhones before iOS 16 cannot draw a rectangle with round corners, and without it the
// city stopped just before its first picture. Browsers that can do it keep their own.
export function roundCorners(Context) {
  if (!Context || Context.prototype.roundRect) return
  Context.prototype.roundRect = function (x, y, w, h, radius = 0) {
    const r = Math.min(radius, w / 2, h / 2)
    this.moveTo(x + r, y)
    this.arcTo(x + w, y, x + w, y + h, r)
    this.arcTo(x + w, y + h, x, y + h, r)
    this.arcTo(x, y + h, x, y, r)
    this.arcTo(x, y, x + w, y, r)
    this.closePath()
  }
}
roundCorners(globalThis.CanvasRenderingContext2D)
roundCorners(globalThis.OffscreenCanvasRenderingContext2D)
