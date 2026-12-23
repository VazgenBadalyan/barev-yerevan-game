// A random word nobody can guess, and a fingerprint that does not tell what it was made from.
export const code = (length) => {
  const letters = '0123456789abcdefghijklmnopqrstuvwxyz'
  let word = ''
  while (word.length < length)
    // Skip the last few values, so every letter is equally likely.
    for (const n of crypto.getRandomValues(new Uint8Array(length))) if (n < 252 && word.length < length) word += letters[n % 36]
  return word
}
export async function digest(text) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
}
