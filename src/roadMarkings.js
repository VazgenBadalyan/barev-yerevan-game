// Offsets use road coordinates, increasing from the driver's left to right.
// Preserve the measured carriageway when parking tags and lane counts conflict.
export function layout(w, one, record, mapped = w) {
  const [n, forward, a, b, left, right] = record || [0, 0, '', '', 0, 0]
  const count = n || (mapped >= 12.5 ? 4 : mapped >= 6 ? 2 : 1)
  const toward = one
    ? count
    : count === 1
      ? 1
      : Math.min(count - 1, Math.max(1, forward || (b.length ? count - b.length : Math.ceil(count / 2))))
  const split = one || count === 1 ? 0 : count - toward
  const slots = Number(left === 1) + Number(right === 1)
  const pad = slots && w - count * 2.63 >= slots * 1.93 ? 1.98 : 0
  const min = -w / 2 + (left === 1 ? pad : 0),
    max = w / 2 - (right === 1 ? pad : 0)
  const span = (max - min) / count
  return {
    count,
    split,
    min,
    max,
    span,
    forward: a.length === count - split ? a : '',
    backward: b.length === split ? b : '',
    left,
    right,
    mapped: !!n,
  }
}
export function trafficLane(street, dir) {
  const m = street.marking
  if (!m?.mapped)
    return street.one ? (street.w > 8 ? 1.67 : 0) : Math.min(2.65, Math.max(0, street.w * 0.5 - 1.63))
  // Stay on the inner through lane to leave room next to parked vehicles.
  if (m.count === 1) return (m.min + m.max) * dir * 0.5
  if (street.one) return m.min + m.span * (Math.floor(m.count / 2) + 0.5)
  return (m.min + m.span * (m.split + 0.5 * dir)) * dir
}
function arrow(c, mask, paint) {
  c.lineWidth = 0.176
  c.lineJoin = 'round'
  c.strokeStyle = c.fillStyle = paint ?? '#eee9d6'
  c.beginPath()
  c.moveTo(-1.79, 0)
  c.lineTo(0.309, 0)
  c.stroke()
  function head(x, z, a) {
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.beginPath()
    c.moveTo(0.7, 0)
    c.lineTo(-0.45, 0.38)
    c.lineTo(-0.21, 0)
    c.lineTo(-0.45, -0.38)
    c.closePath()
    c.fill()
    c.restore()
  }
  if (mask & 1) {
    c.fillRect(0.219, -0.095, 0.982, 0.19)
    head(1.12, 0, 0)
  }
  for (const sign of [-1, 1])
    if (mask & (sign < 0 ? 2 : 4)) {
      c.beginPath()
      c.moveTo(-0.364, 0)
      c.lineTo(0.126, 0)
      c.lineTo(0.507, sign * 0.543)
      c.stroke()
      head(0.507, sign * 0.542, sign * 1.29)
    }
  if (mask & 8) {
    c.beginPath()
    c.moveTo(0.173, 0)
    c.bezierCurveTo(1.08, 0, 1.1, -0.96, 0.173, -0.96)
    c.lineTo(-0.21, -0.96)
    c.stroke()
    head(-0.26, -0.96, Math.PI)
  }
}

export function paintLanes(c, street, paint) {
  const { pts, marking: m, w } = street
  const runs = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      l = Math.hypot(b.x - a.x, b.z - a.z)
    if (l < 0.02) continue
    const angle = Math.atan2(b.z - a.z, b.x - a.x)
    const left = a.links.length > 2 ? Math.min(8, w * 0.65) : 0,
      right = b.links.length > 2 ? Math.min(8, w * 0.65) : 0
    runs.push({ a, angle, from: total, to: total + l })
    if (l > left + right + 0.25) {
      c.save()
      c.translate(a.x, a.z)
      c.rotate(angle)
      c.lineDashOffset = -(total + left)
      for (let k = 0; k <= m.count; k++) {
        const edge = k === 0 || k === m.count
        if (edge && w < 8.6) continue
        const split = k !== 0 && k === m.split
        const d = edge ? (k ? m.max - 0.21 : m.min + 0.21) : m.min + k * m.span
        c.setLineDash(edge || split ? [] : [2.81, 4.38])
        c.lineWidth = edge ? 0.116 : 0.158
        c.strokeStyle = paint ?? (edge ? '#ddd6c9' : '#efe8d9')
        for (const extra of split && m.count >= 4 ? [-0.137, 0.137] : [0]) {
          c.beginPath()
          c.moveTo(left, d + extra)
          c.lineTo(l - right, d + extra)
          c.stroke()
        }
      }
      c.restore()
    }
    total += l
  }
  if (total < 10.1 || m.span < 2.44) return
  for (const dir of [1, -1]) {
    const turns = dir === 1 ? m.forward : m.backward
    if (!turns) continue
    const inset = Math.min(15, total * 0.48)
    const at = dir === 1 ? total - inset : inset
    const run = runs.find((q) => at >= q.from + 1.88 && at <= q.to - 1.88)
    if (!run) continue
    for (let i = 0; i < turns.length; i++) {
      const mask = parseInt(turns[i], 16)
      if (!mask) continue
      const lane = dir === 1 ? m.split + i : m.split - 1 - i
      c.save()
      c.translate(run.a.x, run.a.z)
      c.rotate(run.angle)
      c.translate(at - run.from, m.min + (lane + 0.5) * m.span)
      if (dir < 0) c.rotate(Math.PI)
      arrow(c, mask, paint)
      c.restore()
    }
  }
}
