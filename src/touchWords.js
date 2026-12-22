// The game's hints name keyboard keys. A phone has a few buttons instead, so
// this keeps what still makes sense there and drops the rest.
const keyOnly = /^(Hold )?([A-DF-Z]|Shift|Space|\d)( {2,}.*| (to|for) .*)?$/

export function touchWords(text) {
  const parts = text
    .replace(/\bHold Q\b/g, 'Hold View')
    .replace(/\bHold W to\b/g, 'Push the stick up to')
    .replace(/\bHold right mouse to aim\b/g, 'Tap Spray')
    .replace(/\bwith the mouse or arrow keys\b/g, 'by dragging')
    .replace(/\bClick\b/g, 'Tap')
    .replace(/\bPress E\b/g, 'Tap')
    .replace(/\bpress E\b/g, 'tap')
    .split(/\s+·\s+/)
  const kept = parts
    .filter((q) => q !== 'E' && !keyOnly.test(q))
    .map((q) => q.replace(/^E {2,}/, '').replace(/^E (?=[a-z])/, 'Tap '))
  // "R   Return to the nearest street" still says what to do without its key.
  return kept.length ? kept.join('  ·  ') : parts[0].match(/^[A-Z] {2,}(\S.*)$/)?.[1] || ''
}
