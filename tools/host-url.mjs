export function publicLink(source) {
  const url = new URL(source)
  const h = url.hostname.toLowerCase()
  if (
    url.protocol !== 'https:' ||
    !h.includes('.') ||
    /^(localhost|127\.|0\.|10\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(h) ||
    /\.(test|lan|local|internal|localhost)$/.test(h) ||
    url.username ||
    url.password
  )
    return ''
  url.search = ''
  url.hash = ''
  return url.href
}
