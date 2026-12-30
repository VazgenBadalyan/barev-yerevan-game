// node tools/reliefs/lookhead.mjs out.png : the head from the front, half left and from the side.
import sharp from 'sharp'
import { head, turn, levels } from './head.mjs'
const { rows, cols, far, open } = head(), f = Buffer.from(far, 'base64'), o = Buffer.from(open, 'base64'), W = 1200, H = 520, pic = Buffer.alloc(W * H * 3, 40), deep = new Float32Array(W * H).fill(-9)
const at = (i, j) => { const n = j * (cols + 1) + i, r = (f.readUInt16LE(n * 2) / 65535) * 0.5, a = turn(i / cols); return [Math.sin(a) * r, levels[j], Math.cos(a) * r, o[n] / 255] }
;[0, 0.7, 1.57].forEach((yaw, k) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), see = ([x, y, z, q]) => [200 + k * 400 + (x * c - z * s) * 500, 490 - y * 500, x * s + z * c, q]
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (const t of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) {
    const [A, B, C] = t.map(see), ux = B[0] - A[0], uy = B[1] - A[1], vx = C[0] - A[0], vy = C[1] - A[1], area = ux * vy - uy * vx
    if (!area) continue
    const uz = (B[2] - A[2]) * 500, vz = (C[2] - A[2]) * 500, n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1, sg = n[2] < 0 ? -1 : 1
    const e = Math.max(0, (sg * (n[0] * 0.5 - n[1] * 0.55 + n[2] * 0.65)) / l) * 0.8 + Math.max(0, (sg * (-n[0] * 0.8 - n[1] * 0.3 + n[2] * 0.4)) / l) * 0.35 + 0.18
    for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))); y <= Math.min(H - 1, Math.max(A[1], B[1], C[1])); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); x <= Math.min(W - 1, Math.max(A[0], B[0], C[0])); x++) {
      const p = ((x - A[0]) * vy - (y - A[1]) * vx) / area, q = (ux * (y - A[1]) - uy * (x - A[0])) / area
      if (p < -0.01 || q < -0.01 || p + q > 1.01) continue
      const z = A[2] + p * (B[2] - A[2]) + q * (C[2] - A[2]), m = y * W + x
      if (z < deep[m]) continue
      deep[m] = z
      const v = Math.min(255, 215 * e * (A[3] + p * (B[3] - A[3]) + q * (C[3] - A[3])))
      pic[m * 3] = v; pic[m * 3 + 1] = v * 0.95; pic[m * 3 + 2] = v * 0.86
    }
  }
})
await sharp(pic, { raw: { width: W, height: H, channels: 3 } }).png().toFile(process.argv[2])
