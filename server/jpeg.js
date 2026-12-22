// Photos arrive as text inside a message. Keep only the parts a picture needs:
// where and when it was taken, the phone and any notes are thrown away.
const kept = new Set([0xdb, 0xc4, 0xdd, 0xe0, 0xe2, 0xee, 0xc0, 0xc1, 0xc2])

export function cleanJpeg(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  const parts = [bytes.subarray(0, 2)]
  let i = 2,
    wide = 0,
    tall = 0
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) return null
    const mark = bytes[i + 1]
    if (mark === 0xff) {
      i++
      continue
    }
    if (mark === 0xda) {
      // The picture itself, up to its end mark. Anything after it is not a picture.
      let end = bytes.length - 2
      while (end > i && !(bytes[end] === 0xff && bytes[end + 1] === 0xd9)) end--
      if (end <= i || !wide || !tall) return null
      parts.push(bytes.subarray(i, end + 2))
      const clean = new Uint8Array(parts.reduce((n, q) => n + q.length, 0))
      let at = 0
      for (const q of parts) {
        clean.set(q, at)
        at += q.length
      }
      return { bytes: clean, wide, tall }
    }
    const size = bytes[i + 2] * 256 + bytes[i + 3]
    if (size < 2 || i + 2 + size > bytes.length) return null
    if (mark >= 0xc0 && mark <= 0xc2) {
      tall = bytes[i + 5] * 256 + bytes[i + 6]
      wide = bytes[i + 7] * 256 + bytes[i + 8]
    }
    if (kept.has(mark)) parts.push(bytes.subarray(i, i + 2 + size))
    i += 2 + size
  }
  return null
}
export function fromText(text) {
  try {
    return Uint8Array.from(atob(text), (q) => q.charCodeAt(0))
  } catch {
    return new Uint8Array()
  }
}
export function toText(bytes) {
  let raw = ''
  for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(raw)
}
