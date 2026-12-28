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
