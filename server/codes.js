// A random word nobody can guess, and a fingerprint that does not tell what it was made from.
export const code = (length) => {
  const letters = '0123456789abcdefghijklmnopqrstuvwxyz'
  let word = ''
  while (word.length < length)
    // Skip the last few values, so every letter is equally likely.
    for (const n of crypto.getRandomValues(new Uint8Array(length))) if (n < 252 && word.length < length) word += letters[n % 36]
  return word
}
const hex = (buffer) => Array.from(new Uint8Array(buffer), (n) => n.toString(16).padStart(2, '0')).join('')
const bytes = (text) => new TextEncoder().encode(text)
export const digest = async (text) => hex(await crypto.subtle.digest('SHA-256', bytes(text)))
// A mark only this server can make. It shows later that nobody changed the text.
const sealing = (secret) => crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
export const seal = async (secret, text) => hex(await crypto.subtle.sign('HMAC', await sealing(secret), bytes(text)))
